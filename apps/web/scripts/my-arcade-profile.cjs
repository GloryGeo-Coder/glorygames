const assert = require("node:assert/strict");
const {
  prefix,
  stamps,
} = require("../public/games/_shared/arcade-passport.js");
module.exports = async function profiles(browser, base, mobile, live = false) {
  const c = await browser.newContext({
    viewport: mobile
      ? { width: 320, height: 640 }
      : { width: 1440, height: 900 },
    hasTouch: mobile,
    isMobile: mobile,
    serviceWorkers: "block",
  });
  const hit = (l) => (mobile ? l.tap() : l.click());
  const out =
    process.env.PROFILE_SHOTS &&
    process.env.PROFILE_SHOTS +
      "/profile-" +
      (live ? "live" : "local") +
      (mobile ? "-touch" : "-desktop");
  const ads = [],
    leaks = [];
  try {
    await c.route("**/*", (r) => {
      const u = new URL(r.request().url());
      if (/doubleclick|googlesyndication|googleadservices/.test(u.hostname))
        ads.push(u.hostname);
      if (/Cosmic|player\.png/.test(u.href)) leaks.push(u.pathname);
      if (u.origin !== base || r.request().method() !== "GET") return r.abort();
      if (u.pathname.startsWith("/api/"))
        return r.fulfill({ json: { user: null, scores: [], messages: [] } });
      return r.continue();
    });
    await c.addInitScript((touch) => {
      Object.defineProperties(navigator, {
        canShare: { value: (data) => touch && data.files?.length === 1 },
        share: {
          value: async (data) => {
            window.sent = {
              keys: Object.keys(data),
              type: data.files[0].type,
              size: data.files[0].size,
            };
            throw new DOMException("Cancelled", "AbortError");
          },
        },
        clipboard: {
          value: {
            writeText: async (s) => {
              window.copied = s;
            },
          },
        },
      });
    }, mobile);
    let p = await c.newPage();
    const b = (name) =>
      p.getByRole("button", { name, exact: typeof name === "string" });
    const url = base + "/my-arcade#profile";
    const open = async () => {
      p.setDefaultTimeout(15000);
      await p.goto(url, { waitUntil: "domcontentloaded" });
      await p.locator("#player-heading").waitFor();
      const decline = b("Continue without analytics");
      if (await decline.isVisible()) await hit(decline);
    };
    const edit = () => hit(p.locator(".playerEditor summary"));
    const width = async () =>
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    await open();
    await edit();
    assert.equal(
      await p.locator("#player-heading").textContent(),
      "Lucky Comet",
    );
    assert(await b("Wear Sunflare frame").isDisabled());
    assert.equal(await p.locator(".playerPins button").count(), 0);
    await p.evaluate((k) => {
      localStorage.setItem(
        k,
        JSON.stringify({
          first: "private@example.com",
          title: "sol",
          frame: "blaze",
          pins: ["medal/sol"],
        }),
      );
      window.dispatchEvent(new Event("pageshow"));
    }, prefix + "profile");
    await hit(b("Preview & share card"));
    const dialog = () => p.locator(".playerDialog");
    await dialog().locator("img").waitFor();
    assert.doesNotMatch(
      await dialog().locator("textarea").inputValue(),
      /private|Legend|champion/i,
    );
    await hit(dialog().getByRole("button", { name: "Close" }));
    // Unlock a real first stamp in another guest tab.
    const game = await c.newPage();
    await game.goto(base + "/games/word-dash/index.html", {
      waitUntil: "domcontentloaded",
    });
    await hit(game.getByRole("button", { name: "Launch flight", exact: true }));
    for (const letter of await game
      .locator(".contact:not(.single)")
      .first()
      .textContent()) {
      if (mobile)
        await hit(
          game
            .locator(".key")
            .filter({ hasText: new RegExp("^" + letter + "$") }),
        );
      else await game.keyboard.press(letter.toLowerCase());
    }
    await game.locator(".arcadeStampNotice").waitFor();
    await game.close();
    await hit(p.locator(".rewardIdentity"));
    await hit(b("Choose Ember"));
    await hit(p.locator('.dashTabs a[href="#profile"]'));
    await p.locator(".playerNames select").first().selectOption("Cosmic");
    await p.locator(".playerNames select").last().selectOption("Fox");
    if (mobile) await hit(b("Wear Sunflare frame"));
    else {
      await b("Wear Sunflare frame").focus();
      await p.keyboard.press("Space");
    }
    await hit(p.getByRole("link", { name: /Jump to achievements/ }));
    assert.equal(new URL(p.url()).hash, "#profile-pins");
    await hit(b(/^Pin Stamp Signal Scribe/));
    await hit(b(/^Pin Medal First steps/));
    // Simulate a completed collection and an old cup to check mixing and limits.
    await p.evaluate(
      ({ prefix, slugs }) => {
        for (const slug of slugs) localStorage.setItem(prefix + slug, "0");
        localStorage.setItem(prefix + "cup:20787", "1");
        window.dispatchEvent(new Event("pageshow"));
      },
      {
        prefix,
        slugs: stamps.filter((s) => s.slug !== "word-dash").map((s) => s.slug),
      },
    );
    await hit(b("Wear Passport Legend title"));
    await hit(b(/^Pin Cup Signal Sprint/).first());
    assert(await b(/^Pin Medal Game scout/).isDisabled());
    await hit(b(/^Pin Medal First steps/));
    await hit(b(/^Pin Medal Game scout/));
    await width();
    await p.close();
    p = await c.newPage();
    await open();
    assert.equal(
      await p.locator("#player-heading").textContent(),
      "Cosmic Fox",
    );
    assert.equal(
      await p.locator(".playerName strong").textContent(),
      "Passport Legend",
    );
    assert.equal(
      await p.locator(".playerStage img").getAttribute("alt"),
      "Sunflare frame",
    );
    assert.deepEqual(
      await p.locator(".playerShowcase strong").allTextContents(),
      ["Signal Scribe", "Signal Sprint", "Game scout"],
    );
    await width();
    if (out) {
      await p.locator(".playerStage img").evaluate((i) => i.decode());
      await p.screenshot({ path: out + ".png" });
    }
    await hit(b("Preview & share card"));
    const img = dialog().locator("img");
    await img.evaluate((i) => i.decode());
    assert.deepEqual(
      await img.evaluate((i) => [i.naturalWidth, i.naturalHeight]),
      [1080, 1080],
    );
    assert(await dialog().evaluate((d) => d.scrollWidth <= d.clientWidth));
    const caption = await dialog().locator("textarea").inputValue();
    assert.match(
      caption,
      /Cosmic Fox.*Passport Legend[\s\S]*Signal Scribe[\s\S]*Signal Sprint[\s\S]*Game scout[\s\S]*my-arcade#profile$/,
    );
    assert.doesNotMatch(caption, /First steps|@|localStorage/);
    await hit(b("Copy player caption"));
    assert.equal(await p.evaluate(() => window.copied), caption);
    const [download] = await Promise.all([
      p.waitForEvent("download"),
      hit(dialog().getByText("Save player PNG")),
    ]);
    assert.equal(download.suggestedFilename(), "webgamearena-player.png");
    const bytes = require("node:fs").readFileSync(await download.path());
    assert.equal(bytes.readUInt32BE(16), 1080);
    assert.equal(bytes.readUInt32BE(20), 1080);
    assert.equal(
      bytes.toString("base64"),
      await img.evaluate(async (i) => {
        const a = new Uint8Array(await (await fetch(i.src)).arrayBuffer());
        let s = "";
        for (const x of a) s += String.fromCharCode(x);
        return btoa(s);
      }),
    );
    if (out) await download.saveAs(out + "-card.png");
    assert.equal(await p.evaluate(() => window.sent), undefined);
    if (mobile) {
      await hit(b("Share image"));
      await dialog().getByText("Sharing cancelled.").waitFor();
      assert.deepEqual(await p.evaluate(() => window.sent), {
        keys: ["files"],
        type: "image/png",
        size: bytes.length,
      });
    } else assert.equal(await b("Share image").count(), 0);
    await hit(dialog().getByRole("button", { name: "Close" }));
    await p.close();
    p = await c.newPage();
    await p.addInitScript(() =>
      Object.defineProperty(window, "localStorage", {
        get() {
          throw Error("Unavailable");
        },
      }),
    );
    await open();
    await edit();
    await p.locator(".playerNames select").first().selectOption("Solar");
    await p.getByText(/Couldn’t save your profile/).waitFor();
    assert.deepEqual(ads, []);
    assert.deepEqual(leaks, []);
    console.log(
      "PASS nickname, earned frame, independent title, three pins, reopen, PNG matches preview, caption, sharing fallback/cancel and storage errors",
      mobile ? "touch" : "desktop",
    );
  } finally {
    await c.close();
  }
};
