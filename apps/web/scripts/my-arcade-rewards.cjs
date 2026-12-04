const assert = require("node:assert/strict");
const {
  stamps,
  prefix,
} = require("../public/games/_shared/arcade-passport.js");

module.exports = async function rewards(browser, base, mobile, live = false) {
  const ctx = await browser.newContext({
    viewport: mobile
      ? { width: 320, height: 640 }
      : { width: 1440, height: 900 },
    isMobile: mobile,
    hasTouch: mobile,
    serviceWorkers: "block",
    reducedMotion: mobile ? "reduce" : "no-preference",
  });
  const hit = (l) => (mobile ? l.tap() : l.click());
  const ads = [];
  try {
    await ctx.route("**/*", (r) => {
      const u = new URL(r.request().url());
      if (/doubleclick|googlesyndication|googleadservices/.test(u.hostname))
        ads.push(u.hostname);
      if (u.origin !== base || r.request().method() !== "GET") return r.abort();
      if (u.pathname.startsWith("/api/"))
        return r.fulfill({ json: { user: null, scores: [], messages: [] } });
      return r.continue();
    });
    const p = await ctx.newPage();
    p.setDefaultTimeout(12000);
    const choose = (name) =>
      p.getByRole("button", { name: "Choose " + name, exact: true });
    const identity = (name) =>
      p.getByRole("link", { name: "Change avatar, currently " + name });
    const checkWidth = async () =>
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    const shot = async (selector, label) => {
      if (!process.env.REWARD_SHOTS) return;
      await p.evaluate(async () => {
        const i = new Image();
        i.src = "/future-play/arcade-avatars.webp";
        await i.decode();
        await document.fonts.ready;
      });
      await p
        .locator(selector)
        .screenshot({
          animations: "disabled",
          path:
            process.env.REWARD_SHOTS +
            "/rewards-" +
            (live ? "live" : "local") +
            "-" +
            (mobile ? "phone" : "desktop") +
            "-" +
            label +
            ".png",
        });
    };
    await p.goto(base + "/my-arcade", { waitUntil: "domcontentloaded" });
    await identity("Pixel").waitFor();
    const decline = p.getByRole("button", {
      name: "Continue without analytics",
    });
    if (await decline.isVisible()) await hit(decline);
    await hit(identity("Pixel"));
    await p.locator("#avatars").waitFor();
    assert.equal(new URL(p.url()).hash, "#avatars");
    assert.equal(await p.locator("#avatars button:disabled").count(), 8);
    await checkWidth();
    const g = await ctx.newPage();
    await g.goto(base + "/games/word-dash/index.html", {
      waitUntil: "domcontentloaded",
    });
    await hit(g.getByRole("button", { name: "Launch flight", exact: true }));
    for (const letter of await g
      .locator(".contact:not(.single)")
      .first()
      .textContent()) {
      if (mobile)
        await hit(
          g.locator(".key").filter({ hasText: new RegExp("^" + letter + "$") }),
        );
      else await g.keyboard.press(letter.toLowerCase());
    }
    await g.locator(".arcadeStampNotice").waitFor();
    await g.close();
    await p
      .locator(".rewardMedals strong", { hasText: "First steps" })
      .waitFor();
    await p.getByText("1 week in a row", { exact: true }).waitFor();
    if (mobile) await hit(choose("Ember"));
    else {
      await choose("Ember").focus();
      await p.keyboard.press("Enter");
    }
    await identity("Ember").waitFor();
    await p.reload({ waitUntil: "domcontentloaded" });
    await identity("Ember").waitFor();
    assert.equal(await choose("Ember").getAttribute("aria-pressed"), "true");
    assert(await choose("Atlas").isDisabled());
    await shot("#avatars", "first");
    // The remaining weeks and milestones are fixtures in this disposable browser only.
    const day = await p.evaluate(() => Math.floor(Date.now() / 86400000));
    const monday = 20787 + 7 * Math.floor((day - 20787) / 7);
    const seed = (entries) =>
      p.evaluate(
        ({ prefix, entries }) => {
          for (const [k, v] of entries)
            localStorage.setItem(prefix + k, String(v));
          window.dispatchEvent(new Event("pageshow"));
        },
        { prefix, entries },
      );
    await seed([
      ["avatar", "sol"],
      ...[1, 2, 3].map((i) => ["week:" + (monday - 7 * i), 1]),
    ]);
    await identity("Pixel").waitFor();
    await p.locator(".rewardRun").getByText("4 weeks in a row", { exact: true }).waitFor();
    await hit(choose("Violet"));
    await identity("Violet").waitFor();
    await shot(".rewardRun", "run");
    for (const count of [3, 6, 12, 24]) {
      const slugs = [
        "word-dash",
        ...stamps.map((s) => s.slug).filter((s) => s !== "word-dash"),
      ].slice(0, count);
      await seed(slugs.map((s) => [s, day]));
      await p
        .locator(
          "#avatars button[aria-label='Choose " +
            { 3: "Atlas", 6: "Zip", 12: "Nova", 24: "Sol" }[count] +
            "']:enabled",
        )
        .waitFor();
      if (count < 24) assert(await choose("Sol").isDisabled());
    }
    await p
      .locator("#avatars button[aria-label='Choose Blaze']:enabled")
      .waitFor();
    assert.equal(await p.locator(".rewardMedals li").count(), 8);
    assert.equal(await p.locator(".rewardCups li").count(), 1);
    assert.equal(await p.locator("#avatars button:disabled").count(), 0);
    if (mobile)
      assert.equal(
        await p
          .locator(".rewardMedal")
          .first()
          .evaluate((e) => getComputedStyle(e).animationName),
        "none",
      );
    await checkWidth();
    // Check the actual anchor landing with the sticky navigation in place.
    await hit(p.locator(".maNav a[href='#cabinet']"));
    await p.waitForFunction(() => {
      const h = document.querySelector("#cabinet-title");
      const r = h.getBoundingClientRect();
      return h.contains(document.elementFromPoint(r.left+10, r.top+r.height/2));
    });
    if (process.env.REWARD_SHOTS) {
      await p.screenshot({
        path: process.env.REWARD_SHOTS + "/cabinet-" +
          (live ? "live" : "local") + (mobile ? "-phone" : "-desktop") + ".png",
      });
    }
    await shot("#cabinet", "cabinet");
    await shot("#avatars", "all");
    await p.evaluate((d) => {
      Date.now = () => d * 86400000;
      window.dispatchEvent(new Event("pageshow"));
    }, monday + 14);
    await p.getByText("0 weeks in a row", { exact: true }).waitFor();
    await identity("Violet").waitFor();
    assert.equal(await p.locator(".rewardMedals li").count(), 8);
    assert.equal(await p.locator(".rewardCups li").count(), 1);
    await p.addInitScript(() =>
      Object.defineProperty(window, "localStorage", {
        get() {
          throw Error("Storage unavailable");
        },
      }),
    );
    await p.reload({ waitUntil: "domcontentloaded" });
    await identity("Pixel").waitFor();
    await p.getByText(/Some rewards may be unavailable/).waitFor();
    assert(await choose("Ember").isDisabled());
    assert.deepEqual(ads, []);
    console.log(
      "PASS Word Dash, avatar choice and reload, simulated streaks, all medals, cup, missed week, blocked storage, layout and no ads",
      mobile ? "touch" : "desktop",
    );
  } finally {
    await ctx.close();
  }
};
