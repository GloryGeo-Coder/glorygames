const assert = require("node:assert/strict");
const passport = require("../public/games/_shared/arcade-passport.js");

// Only browser-local guest fixtures. Never submit scores or send analytics.
module.exports = async function checkRanks(browser, base, width, capture) {
  const phone = width < 500,
    prefix = passport.prefix,
    day = 20787;
  const ctx = await browser.newContext({
    viewport: { width, height: phone ? 844 : 900 },
    hasTouch: phone,
    isMobile: phone,
    serviceWorkers: "block",
  });
  try {
    await ctx.route("**/*", (r) => {
      const u = new URL(r.request().url());
      if (u.origin !== base || r.request().method() !== "GET") return r.abort();
      if (u.pathname.startsWith("/api/"))
        return r.fulfill({ json: { user: null, scores: [], messages: [] } });
      return r.continue();
    });
    // Pin a published season for deterministic bonuses. Keep game timers running.
    await ctx.addInitScript((d) => {
      const start = Date.now();
      const clock = Date.now.bind(Date);
      const today = Number(localStorage.testRankDay) || d;
      Date.now = () => today * 86400000 + 43200000 + clock() - start;
    }, day);
    const hit = (l) => (phone ? l.tap() : l.click());
    let p = await ctx.newPage();
    const visit = async () => {
      await p.goto(base + "/my-arcade", { waitUntil: "domcontentloaded" });
      await p.locator(".rankPanel").waitFor();
      const decline = p.getByRole("button", {
        name: "Continue without analytics",
        exact: true,
      });
      if (await decline.isVisible()) await hit(decline);
    };
    const total = async (n) => {
      const label = n.toLocaleString("en-US") + " XP";
      const badge = p.locator(".wgaNavXp");
      await badge.filter({ hasText: label }).waitFor();
      assert.equal((await badge.innerText()).trim(), label);
      assert.equal(await badge.getAttribute("href"), "/my-arcade#rank");
      assert.ok(await badge.evaluate(el => {
        const box = el.getBoundingClientRect();
        return box.left >= 0 && box.right <= innerWidth && box.height >= 44;
      }));
      await p
        .locator(".rankIdentity strong")
        .filter({ hasText: n.toLocaleString("en-US") + " XP earned" })
        .waitFor();
      assert.equal(
        await p.locator(".rankIdentity strong").innerText(),
        n.toLocaleString("en-US") + " XP earned",
      );
    };
    await visit();
    await total(0);
    await p.goto(base + "/my-arcade#library");
    await p.locator('a[aria-current="page"][href="#library"]').waitFor({state:"attached"});
    const badge = p.locator(".wgaNavXp");
    if (phone) await hit(badge);
    else await badge.press("Enter");
    await p.waitForFunction(() => location.hash === "#rank" && document.activeElement.id === "rank");
    await total(0);
    const game = await ctx.newPage();
    await game.goto(base + "/games/word-dash/index.html", {
      waitUntil: "domcontentloaded",
    });
    await game.evaluate(
      ({ prefix, day }) => {
        // A legacy save, an undated stamp and two invalid records.
        localStorage.gg_brick_blaster_campaign_v1 = JSON.stringify({
          unlocked: 2,
          stars: [2],
        });
        localStorage[prefix + "math-sprint-arena"] = "0";
        localStorage[prefix + "stack-tower"] = String(day + 1);
        localStorage[prefix + "fruit-slice"] = "bad";
        localStorage[prefix + "avatar"] = "ember";
        localStorage[prefix + "profile"] = JSON.stringify({
          frame: "ember",
          title: "ember",
        });
        localStorage.arenaXp = "1000000";
      },
      { prefix, day },
    );
    await total(300);
    await hit(game.locator("#btnStart"));
    for (let i = 0; i < 4; i++) {
      const target = game.locator("#contacts button").first();
      await target.waitFor();
      const letters = await target.textContent();
      for (const l of letters) {
        if (phone)
          await hit(
            game
              .locator("button.key")
              .filter({ hasText: new RegExp("^" + l + "$") }),
          );
        else await game.keyboard.press(l);
      }
      await game.waitForFunction(
        (i) => JSON.parse(localStorage["wga.word-dash.salvage.v1"]).done > i,
        i,
      );
      if (letters.length > 1) break;
    }
    // Word Dash earned one stamp and one opening-season goal.
    await total(500);
    await game.evaluate(() => {
      window.WgaPassport.award("word-dash");
      window.WgaPassport.award("word-dash");
    });
    await game.close();
    await p.close();
    p = await ctx.newPage();
    await visit();
    await total(500);
    assert.equal(await p.locator(".rankIdentity h2").innerText(), "Explorer");
    assert.match(await p.locator(".rankTrack").innerText(), /750 XP to go/);
    assert.match(await p.locator(".rankPanel").innerText(), /Your XP carries over/);
    assert.deepEqual(
      await p.evaluate(
        (k) => [
          localStorage[k + "avatar"],
          JSON.parse(localStorage[k + "profile"]).frame,
        ],
        prefix,
      ),
      ["ember", "ember"],
    );
    await hit(p.locator(".rankPanel>details>summary"));
    assert.equal(await p.locator(".rankLedger li").count(), 5);
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      false,
    );
    if (capture) await capture(p, width);
    await hit(p.locator(".rankWear"));
    const button = (name) => p.getByRole("button", { name, exact: true });
    await button("Wear Polar Flare frame").waitFor();
    assert.ok(await button("Wear Champion title").isDisabled());
    await hit(button("Wear Polar Flare frame"));
    await hit(button("Wear Challenger title"));
    await p.reload();
    await button("Wear Challenger title").waitFor();
    for (const name of ["Wear Polar Flare frame", "Wear Challenger title"])
      assert.equal(await button(name).getAttribute("aria-pressed"), "true");
    // Replay after the transition. The latest stamp date changes, but the
    // original frame and title should remain wearable on the same evidence.
    await p.evaluate(({prefix, day}) => {
      // Remove the deliberately future-dated fixture before moving the clock.
      localStorage.removeItem(prefix + "stack-tower");
      localStorage.testRankDay = String(day + 14);
    }, {prefix, day});
    await p.goto(base + "/games/word-dash/index.html");
    await p.evaluate(() => window.WgaPassport.award("word-dash"));
    await visit();
    await total(500);
    await hit(p.locator(".rankWear"));
    assert.equal(await button("Wear Challenger title").getAttribute("aria-pressed"), "true");
    // Full historic Passport plus 21 genuine-format weekly trophy markers.
    // Move the test clock forward only in this browser context.

    await p.evaluate(
      ({ prefix, day, slugs }) => {
        localStorage.testRankDay = String(day + 147);
        for (const slug of slugs) localStorage[prefix + slug] = "0";
        for (let i = 0; i < 21; i++)
          localStorage[prefix + "cup:" + (day + i * 7)] = "1";
      },
      { prefix, day, slugs: passport.stamps.map((s) => s.slug).filter(slug => slug !== "planet-builders") },
    );
    await visit();
    await total(7250); // 3,700 Passport + 100 goal + two old and 19 revised Cups.
    assert.equal(await p.locator(".rankIdentity h2").innerText(), "Champion");
    await p.evaluate(({prefix, day}) => {
      localStorage.testRankDay = String(day + 140 * 7);
      for (let i = 21; i < 140; i++)
        localStorage[prefix + "cup:" + (day + i * 7)] = "1";
    }, {prefix, day});
    await visit();
    await total(25100);
    assert.equal(
      await p.locator(".rankIdentity h2").innerText(),
      "Arena Legend",
    );
    assert.equal(
      await p.locator(".rankBar").getAttribute("aria-valuenow"),
      "100",
    );
    await p.reload();
    await total(25100);
    // The shared header can read legacy evidence without writing a stamp
    // when browsing a page that has no Passport or dashboard of its own.
    await p.goto(base + "/about", { waitUntil: "domcontentloaded" });
    await p.locator(".wgaNavXp").filter({ hasText: "25,100 XP" }).waitFor();
    await p.evaluate(prefix => {
      localStorage.clear();
      localStorage.gg_brick_blaster_campaign_v1 = JSON.stringify({ stars: [2] });
      window.dispatchEvent(new Event("wga:passport"));
    }, prefix);
    await p.locator(".wgaNavXp").filter({ hasText: "100 XP" }).waitFor();
    assert.equal(await p.evaluate(key => localStorage.getItem(key), prefix + "brick-blaster"), null);
    await hit(p.locator(".wgaNavXp"));
    await total(100);
    // A fresh player after the transition earns the revised rank only.
    await p.evaluate(({prefix, day}) => {
      localStorage.clear();
      // Use five games outside the opening round of season two.
      localStorage.testRankDay = String(day + 28);
      for (const slug of ["brick-blaster", "kasi-quest", "swipe-racer", "word-dash", "bubble-pop-arena"])
        localStorage[prefix + slug] = String(day + 28);
    }, {prefix, day});
    await visit();
    await total(500);
    assert.equal(await p.locator(".rankIdentity h2").innerText(), "Explorer");
    await hit(p.locator(".rankWear"));
    assert.ok(await button("Wear Challenger title").isDisabled());
    assert.ok(await button("Wear Polar Flare frame").isDisabled());
    console.log(
      "PASS earned ranks, replay, legacy credit, profile persistence and maximum",
      width,
    );
  } finally {
    await ctx.close();
  }
};
