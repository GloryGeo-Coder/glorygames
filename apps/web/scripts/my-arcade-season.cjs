const assert = require("node:assert/strict");
const {
  prefix,
  championship,
} = require("../public/games/_shared/arcade-passport.js");
module.exports = async function seasonTest(
  browser,
  base,
  mobile,
  live = false,
) {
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
    process.env.SEASON_SHOTS &&
    process.env.SEASON_SHOTS +
      "/season-" +
      (live ? "live" : "local") +
      (mobile ? "-touch" : "-desktop");
  const ads = [];
  try {
    await c.route("**/*", (r) => {
      const u = new URL(r.request().url());
      if (/doubleclick|googlesyndication|googleadservices/.test(u.hostname))
        ads.push(u.hostname);
      if (u.origin !== base || r.request().method() !== "GET") return r.abort();
      if (u.pathname.startsWith("/api/"))
        return r.fulfill({ json: { user: null, scores: [], messages: [] } });
      return r.continue();
    });
    // Pin the guest calendar to the first season, preserving real gameplay timers.
    await c.addInitScript(() => {
      const now = Date.now;
      const delta = Date.UTC(2026, 11, 3, 12) - now();
      Date.now = () => now() + delta;
    });
    const p = await c.newPage();
    p.setDefaultTimeout(16000);
    const season = p.locator("#championship"),
      rounds = season.locator(".roundSwitch button");
    const b = (name) => p.getByRole("button", { name });
    const fit = async () =>
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    const count = async (n) =>
      season.locator('progress[value="' + n + '"]').waitFor();
    const jump = async (day, keys = []) =>
      p.evaluate(
        ({ day, prefix, keys }) => {
          Date.now = () => day * 86400000 + 3600000;
          for (const [key, value] of keys)
            localStorage.setItem(prefix + key, String(value));
          window.dispatchEvent(new Event("pageshow"));
        },
        { day, prefix, keys },
      );
    await p.goto(base + "/", { waitUntil: "domcontentloaded" });
    const entry = p.locator('a[href="/my-arcade#championship"]').first();
    await entry.waitFor();
    const decline = b("Continue without analytics");
    if (await decline.isVisible()) await hit(decline);
    await hit(entry);
    await count(0);
    assert.equal(await rounds.count(), 4);
    assert.equal(await season.locator(".seasonGames li").count(), 6);
    assert(await rounds.nth(1).isDisabled());
    await fit();
    await hit(season.locator(".seasonJump"));
    assert.equal(new URL(p.url()).hash, "#season-rounds");
    const play = season.locator('a[data-arcade-launch="word-dash"]');
    const [g] = await Promise.all([p.waitForEvent("popup"), hit(play)]);
    await g.bringToFront();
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
    await g
      .locator(".arcadeStampNotice")
      .filter({ hasText: "Season 1/24" })
      .waitFor();
    await g.close();
    await count(1);
    await p.reload({ waitUntil: "domcontentloaded" });
    await count(1);
    assert.match(await play.innerText(), /Replay/);
    if (out) {
      await season.evaluate((el) => el.scrollIntoView());
      await p.screenshot({ path: out + ".png" });
    }
    // Advance the clock and supply only local dated fixtures for the longer run.
    const games = championship(20787, false)
      .now.rounds.flatMap((r) => r.games)
      .filter((g) => g.slug !== "word-dash");
    const seed = (n) => games.slice(0, n - 1).map((g) => [g.slug, 20814]);
    await jump(20794);
    await season.getByText(/Round 2 .*This week/).waitFor();
    if (mobile) await hit(rounds.first());
    else {
      await rounds.first().focus();
      await p.keyboard.press("Enter");
    }
    await season.getByText(/Round 1 .*Catch up/).waitFor();
    assert.match(await play.innerText(), /Replay/);
    await jump(20814, seed(2));
    await count(2);
    assert.equal(
      await season.locator(".seasonPrizes [data-won=true]").count(),
      0,
    );
    for (const [i, n] of [3, 9, 16, 24].entries()) {
      await jump(20814, seed(n));
      await count(n);
      assert.equal(
        await season.locator(".seasonPrizes [data-won=true]").count(),
        i + 1,
      );
    }
    await fit();
    await hit(p.locator(".dashTabs a[href='#profile']"));
    await hit(p.locator(".playerEditor summary"));
    await hit(b(/^Wear Solar Crown .*S1 frame/));
    await hit(b(/^Wear Solar Grandmaster .*S1 title/));
    await hit(b(/^Pin Season Solar Grandmaster/));
    await hit(p.locator(".dashTabs a[href='#compete']"));
    await hit(p.locator(".maNav a[href='#championship']"));
    await jump(20815);
    await count(0);
    await season.getByText("Aurora Run", { exact: true }).waitFor();
    assert(await rounds.nth(1).isDisabled());
    await p
      .locator("#season-history")
      .getByText(/Solar Circuit .*24\/24/)
      .waitFor();
    await hit(p.locator(".dashTabs a[href='#profile']"));
    assert.match(
      await p.locator(".playerName strong").innerText(),
      /Solar Grandmaster/,
    );
    assert.match(
      await p.locator(".playerStage img").getAttribute("alt"),
      /Solar Crown/,
    );
    assert.match(
      await p.locator(".playerShowcase").innerText(),
      /Solar Grandmaster/,
    );
    assert(await b(/^Wear Aurora Crown .*S2 frame/).isDisabled());
    await hit(b("Preview & share card"));
    const dialog = p.locator(".playerDialog");
    await dialog.locator("img").evaluate((i) => i.decode());
    assert.match(
      await dialog.locator("textarea").inputValue(),
      /Solar Grandmaster/,
    );
    if (out) {
      const [d] = await Promise.all([
        p.waitForEvent("download"),
        hit(dialog.getByText("Save player PNG")),
      ]);
      await d.saveAs(out + "-card.png");
    }
    await hit(dialog.getByRole("button", { name: "Close" }));
    await hit(p.locator(".dashTabs a[href='#compete']"));
    await hit(p.locator(".maNav a[href='#championship']"));
    await p.reload({ waitUntil: "domcontentloaded" });
    await jump(20815);
    await count(0);
    await hit(p.locator(".dashTabs a[href='#profile']"));
    await p
      .locator(".playerShowcase")
      .getByText("Solar Grandmaster", { exact: true })
      .waitFor();
    await fit();
    assert.deepEqual(ads, []);
    console.log(
      "PASS homepage, real Word Dash goal, reload, simulated catch-up and four tiers, season rollover, retained frame, title, pin and card",
      mobile ? "touch" : "desktop",
    );
  } finally {
    await c.close();
  }
};
