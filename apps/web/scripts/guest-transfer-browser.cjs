// Two independent guest profiles. Only loopback requests and synthetic saves.
const assert = require("node:assert/strict"),
  fs = require("node:fs/promises");
module.exports = async function (browser, base, width, shots) {
  const phone = width < 600,
    errors = [],
    blocked = [],
    P = "wga_arcade_passport_v1:",
    brick = "gg_brick_blaster_campaign_v1";
  const contexts = [];
  async function page(w) {
    const ctx = await browser.newContext({
      viewport: { width: w, height: w < 600 ? 844 : 940 },
      isMobile: w < 600,
      hasTouch: w < 600,
      serviceWorkers: "block",
      acceptDownloads: true,
    });
    contexts.push(ctx);
    await ctx.route("**/*", (r) => {
      const u = new URL(r.request().url());
      if (u.origin !== base || r.request().method() !== "GET") {
        if (!u.pathname.startsWith("/__nextjs")) blocked.push(u.pathname);
        return r.abort();
      }
      if (u.pathname.startsWith("/api/"))
        return r.fulfill({ json: { user: null, scores: [] } });
      return r.continue();
    });
    const p = await ctx.newPage();
    p.setDefaultTimeout(13000);
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(base + "/my-arcade");
    await p.locator(".rankPanel").waitFor();
    const decline = p.getByRole("button", {
      name: "Continue without analytics",
      exact: true,
    });
    if (await decline.isVisible()) await decline.click();
    return p;
  }
  const hit = async (p, l) => {
    if (p.viewportSize().width < 600) await l.tap();
    else {
      await l.focus();
      await l.press("Enter");
    }
  };
  const click = (p, name) =>
    hit(p, p.getByRole("button", { name, exact: true }));
  const nav = async (p) => {
    await hit(p, p.locator(".maTransferLink"));
    await p.getByRole("button", { name: /Receive here/ }).waitFor();
  };
  const fits = async (p) =>
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      "horizontal overflow",
    );
  try {
    const a = await page(phone ? 1440 : 390),
      b = await page(width);
    await a.evaluate(
      ({ P, brick }) => {
        const day = Math.floor(Date.now() / 86400000);
        localStorage[brick] = JSON.stringify({
          unlocked: 2,
          stars: [3, 0, 0, 0, 0],
          best: [230, 0, 0, 0, 0],
        });
        localStorage["wga.word-dash.salvage.v1"] = JSON.stringify({
          sector: 1,
          done: 3,
          hull: 2,
          score: 85,
          base: 55,
        });
        localStorage[P + "brick-blaster"] = String(day);
        localStorage[P + "word-dash"] = String(day);
        localStorage[P + "avatar"] = "ember";
        localStorage[P + "profile"] = JSON.stringify({
          first: "Lucky",
          last: "Fox",
          frame: "ember",
          title: "ember",
          pins: ["stamp/word-dash"],
        });
        localStorage[P + "cup:20787"] = "1";
        localStorage[P + "week:20787"] = "1";
        localStorage["wga_hall_owner_v1"] = "secret";
        localStorage.arenaXp = "99000";
        localStorage["gg_player_name"] = "private";
      },
      { P, brick },
    );
    await a.reload();
    await a.locator(".rankPanel").waitFor();
    const xp = await a.locator(".rankIdentity strong").innerText();
    assert(!xp.startsWith("0 "));
    await nav(a);
    await click(a, "Select all");
    await click(a, "Create transfer file");
    const code = await a.locator("output").innerText();
    const [download] = await Promise.all([
      a.waitForEvent("download"),
      hit(a, a.getByText("Download file", { exact: true })),
    ]);
    const bytes = await fs.readFile(await download.path());
    assert(!bytes.includes(Buffer.from(brick)));
    await fits(a);
    const old = JSON.stringify({ unlocked: 1, stars: [0], best: [0] });
    await b.evaluate(
      ({ old, brick }) => {
        localStorage[brick] = old;
        localStorage.arenaXp = "17";
        localStorage.wga_rooms_v1 = "private-here";
      },
      { old, brick },
    );
    const localName = await b.evaluate(() => localStorage.gg_player_name);
    await nav(b);
    const preview = async (wrong = false) => {
      await hit(b, b.getByRole("button", { name: /Receive here/ }));
      await b
        .locator("input[type=file]")
        .setInputFiles({
          name: download.suggestedFilename(),
          mimeType: "application/octet-stream",
          buffer: bytes,
        });
      await b.locator("input[type=text]").fill(wrong ? "incorrect" : code);
      await click(b, "Preview progress");
      if (wrong) await b.getByText(/Cannot open this transfer/).waitFor();
      else await b.getByText("Compare your saves").waitFor();
    };
    await preview(true);
    await preview();
    await fits(b);
    assert.equal(await b.locator(".choice input:checked").count(), 0);
    await click(b, "Select new games");
    assert.equal(await b.locator(".choice input:checked").count(), 1);
    await click(b, "Cancel import");
    assert.equal(await b.evaluate((k) => localStorage[k], brick), old);
    const apply = async () => {
      await preview();
      await b.getByText(/From file .*Mission 2/).waitFor();
      for (const l of await b.locator(".choice input").all())
        phone ? await l.tap() : await l.check();
      const button = b.getByRole("button", { name: "Apply selected progress" });
      assert(await button.isDisabled());
      if (shots)
        await b.screenshot({
          path: shots + "/transfer-" + width + ".png",
          fullPage: true,
        });
      await fits(b);
      await b.locator(".consent input").check();
      await click(b, "Apply selected progress");
      await b.getByText("Progress copied", { exact: true }).waitFor();
    };
    await apply();
    await b.goto(base + "/my-arcade");
    await hit(b, b.getByText("Finish or undo your progress transfer"));
    await click(b, "Restore previous saves");
    await b.getByRole("button", { name: /Receive here/ }).waitFor();
    assert.equal(await b.evaluate((k) => localStorage[k], brick), old);
    await apply();
    await click(b, "Keep saves and finish");
    await b.locator(".rankPanel").waitFor();
    await b.reload();
    await b.locator(".rankPanel").waitFor();
    assert.equal(await b.locator(".rankIdentity strong").innerText(), xp);
    const result = await b.evaluate(
      ({ P, brick }) => [
        JSON.parse(localStorage[brick]).unlocked,
        localStorage[P + "avatar"],
        JSON.parse(localStorage[P + "profile"]).pins,
        localStorage.arenaXp,
        localStorage.wga_rooms_v1,
        localStorage.wga_hall_owner_v1,
        localStorage.gg_player_name,
        localStorage.getItem("wga.guest-transfer.undo.v1"),
      ],
      { P, brick },
    );
    assert.deepEqual(result, [
      2,
      "ember",
      ["stamp/word-dash"],
      "17",
      "private-here",
      undefined,
      localName,
      null,
    ]);
    assert(
      await b.locator('a[href*="brick-blaster/index.html?resume=1"]').count(),
    );
    await nav(b);
    await preview();
    for (const l of await b.locator(".choice input").all()) await l.check();
    await b.getByText("No changes selected.").waitFor();
    await b.goto(base + "/my-arcade");
    await hit(
      b,
      b.locator('a[href*="brick-blaster/index.html?resume=1"]').first(),
    );
    await b.waitForFunction(
      () =>
        document
          .querySelector("#missionName")
          ?.textContent.includes("Circuit Reroute") &&
        document.querySelector("#panel").hidden &&
        document.querySelector("#level").textContent === "2",
    );
    assert.deepEqual(errors, []);
    assert.deepEqual(blocked, []);
    console.log(
      "PASS transfer to " +
        width +
        "px, cancel, conflict, undo, reopen, " +
        xp +
        ", replay and game resume",
    );
  } finally {
    for (const ctx of contexts) await ctx.close();
  }
};
