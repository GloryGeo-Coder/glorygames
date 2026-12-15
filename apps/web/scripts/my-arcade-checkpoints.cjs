const assert = require("node:assert/strict");
const chapters = require("../src/lib/academyChapters.json");
const {
  keys,
} = require("../public/games/cyber-shield-academy/cyber-progress.js");
const neon = require("../public/games/neon-hover-runner/checkpoint.js");
module.exports = async function checkpoints(browser, base) {
  for (const width of [1440, 390]) {
    const touch = width === 390,
      ctx = await browser.newContext({
        viewport: { width, height: 844 },
        isMobile: touch,
        hasTouch: touch,
      });
    const errors = [],
      ads = [];
    try {
      await ctx.route("**/*", (r) => {
        const u = new URL(r.request().url());
        if (/googlesyndication|doubleclick/.test(u.hostname))
          ads.push(u.hostname);
        if (u.origin !== base || r.request().method() !== "GET")
          return r.abort();
        if (u.pathname.startsWith("/api/"))
          return r.fulfill({ json: { user: null, messages: [], scores: [] } });
        return r.continue();
      });
      ctx.on("page", (p) => {
        p.setDefaultTimeout(20000);
        p.on("pageerror", (e) => errors.push(e.message));
      });
      const shelf = await ctx.newPage(),
        p = await ctx.newPage();
      const hit = async (l) => {
        if (touch) return l.tap();
        await l.focus();
        await l.press("Enter");
      };
      const visit = async (page, path) => {
        const response = await page.goto(base + path, {
          waitUntil: "domcontentloaded",
        });
        if (response) assert.equal(response.status(), 200);
        const b = page.getByRole("button", {
          name: "Continue without analytics",
        });
        if (await b.isVisible()) await b.click();
      };
      const launch = async (slug) => {
        await visit(p, "/play/" + slug);
        const a = p
          .locator('main a[data-arcade-launch="' + slug + '"]')
          .first();
        await a.waitFor();
        const b = p.getByRole("button", { name: "Continue without analytics" });
        if (await b.isVisible()) await b.click();
        const [g] = await Promise.all([p.waitForEvent("popup"), hit(a)]);
        await g.waitForLoadState("load");
        return g;
      };
      const card = (s) =>
        shelf.locator('#saves a[data-arcade-launch="' + s + '"]');
      const read = (page, k) =>
        page.evaluate((k) => JSON.parse(localStorage.getItem(k)), k);
      const write = (page, k, v) =>
        page.evaluate(
          ([k, v]) => localStorage.setItem(k, JSON.stringify(v)),
          [k, v],
        );
      const n = "neon-hover-runner",
        a = "cyber-shield-academy";
      await visit(shelf, "/my-arcade#saves");
      await shelf.locator("#saves").waitFor();
      assert.equal(await card(n).count(), 0);
      assert.equal(await card(a).count(), 0);
      let g = await launch(n);
      const start = g.locator("#btnStart");
      await g
        .locator("#panelText")
        .filter({ hasText: /blackout/i })
        .waitFor();
      await g.bringToFront();
      await hit(start);
      // Play the opening district in the centre lane with the real simulation.
      const deadline = Date.now() + 120000;
      for (let step = 0; Date.now() < deadline; step++) {
        if (await read(g, neon.key)) break;
        if (step % 10 === 0)
          console.log(
            "Opening district",
            width,
            await g.evaluate(() => [
              document.visibilityState,
              ...["panelTitle", "score", "lives", "zoneName"].map(
                (id) => document.getElementById(id)?.textContent,
              ),
            ]),
          );
        if (
          await g
            .getByRole("button", { name: "Start Run", exact: true })
            .isVisible()
        )
          await hit(start);
        if (touch) {
          // A briefing or run-over panel may appear between reading the save and tapping.
          try {
            // Software rendering can take over a second to dispatch a touch.
            // Keep the overall district deadline and checkpoint assertions unchanged.
            await g.locator("#c").tap({ timeout: 3000 });
          } catch (e) {
            if (!(await g.locator("#panel").isVisible())) throw e;
          }
        } else await g.keyboard.press("Space");
        await g.waitForTimeout(380);
      }
      await g
        .locator("#panelTitle")
        .filter({ hasText: "Metro Surge" })
        .waitFor({ state: "attached", timeout: 3000 });
      const entry = await read(g, neon.key);
      assert.equal(entry.zone, 1);
      await g.close();
      await card(n).waitFor();
      assert.match(await card(n).innerText(), /Metro Surge/);
      await visit(p, "/");
      await p
        .locator('.resumeSection a[data-arcade-launch="' + n + '"]')
        .waitFor();
      await visit(p, "/my-arcade");
      await p
        .getByRole("link", { name: /Continue Neon Hover Runner/ })
        .waitFor();
      await hit(p.locator(".dashPlay"));
      await p.getByRole("button", { name: "Resume Metro Surge" }).waitFor();
      assert.deepEqual(await read(p, neon.key), entry);
      const staleRide = await ctx.newPage();
      await visit(staleRide, "/games/" + n + "/index.html");
      await staleRide
        .getByRole("button", { name: "Resume Metro Surge" })
        .waitFor();
      await p.bringToFront();
      await hit(p.locator("#btnStart"));
      await p.locator("#zoneName").filter({ hasText: "Metro Surge" }).waitFor();
      p.once("dialog", (d) => d.dismiss());
      await hit(p.locator("#uiRestart"));
      assert.deepEqual(await read(p, neon.key), entry);
      p.once("dialog", (d) => d.accept());
      await hit(p.locator("#uiRestart"));
      await card(n).waitFor({ state: "detached" });
      assert.equal(await read(p, neon.key), null);
      await write(shelf, neon.key, { ...entry, zone: 4 });
      await staleRide.bringToFront();
      staleRide.once("dialog", (d) => d.accept());
      await hit(staleRide.locator("#restartCampaign"));
      await staleRide.close();
      assert.equal((await read(shelf, neon.key)).zone, 4);
      await shelf.evaluate((k) => localStorage.removeItem(k), neon.key);
      await visit(p, "/games");
      console.log(
        "PASS first district, close, home, My Arcade, resume and restart",
        width,
      );
      g = await launch(a);
      await hit(g.locator("#overlayStartBtn"));
      await g.close();
      assert.equal(await card(a).count(), 0);
      // Synthetic progress exercises the save UI without publishing scores or using personal data.
      const completed = Object.fromEntries(
        chapters[0].keys.map((k) => [k, true]),
      );
      const beginning = { levelIndex: 1, completed };
      const campaign = {
        version: 1,
        state: {
          levelIndex: 1,
          completed: {
            ...completed,
            ...Object.fromEntries(
              chapters[1].keys.slice(0, 2).map((k) => [k, true]),
            ),
          },
        },
        checkpoints: { 1: beginning },
      };
      await write(p, keys.campaign, campaign);
      await card(a).waitFor();
      assert.match(await card(a).innerText(), /2 of 4 objectives/);
      await visit(p, "/games");
      if (touch)
        await hit(p.getByRole("button", { name: "Filters and sorting" }));
      await p
        .getByRole("combobox", { name: "My Arcade filter" })
        .selectOption("saved");
      await p
        .locator('.resumeSection a[data-arcade-launch="' + a + '"]')
        .waitFor();
      await hit(card(a));
      await shelf
        .locator("#resumeSummary")
        .filter({ hasText: "2 of 4 objectives" })
        .waitFor();
      await hit(shelf.locator("#overlayStartBtn"));
      assert.equal(await shelf.locator("#levelValue").textContent(), "2");
      await shelf.reload();
      await shelf
        .locator("#resumeSummary")
        .filter({ hasText: "2 of 4 objectives" })
        .waitFor();
      await hit(shelf.locator("#overlayStartBtn"));
      await hit(shelf.locator("#caseActions summary"));
      shelf.once("dialog", (d) => d.accept());
      await hit(shelf.locator("#retryBtn"));
      assert.deepEqual(
        (await read(shelf, keys.campaign)).state.completed,
        completed,
      );
      await visit(shelf, "/my-arcade#saves");
      await card(a).filter({ hasText: "0 of 4 objectives" }).waitFor();
      const practice = {
        version: 1,
        state: { levelIndex: 0, completed: { [chapters[0].keys[0]]: true } },
      };
      await write(p, keys.practice, practice);
      await write(p, keys.preferences, { mode: "practice" });
      await card(a).filter({ hasText: "Practice / Chapter 1" }).waitFor();
      await hit(card(a));
      await shelf
        .locator("#resumeSummary")
        .filter({ hasText: "Untimed practice" })
        .waitFor();
      await hit(shelf.locator("#overlayStartBtn"));
      await visit(shelf, "/my-arcade#saves");
      await write(p, keys.practice, {
        ...practice,
        state: { ...practice.state, practiceComplete: true },
      });
      await card(a).filter({ hasText: "Campaign / Chapter 2" }).waitFor();
      await hit(card(a));
      await shelf
        .locator("#resumeSummary")
        .filter({ hasText: "Campaign" })
        .waitFor();
      await hit(shelf.locator("#overlayStartBtn"));

      // Reset from the most recent writer, then close an older active case.
      await shelf.reload();
      await hit(shelf.locator("#overlayStartBtn"));
      const older = await ctx.newPage();
      await visit(older, "/games/" + a + "/index.html?resume=campaign");
      await hit(older.locator("#overlayStartBtn"));
      // A stale tab can still see pre-reset storage during close. Check the
      // lifecycle event itself never writes, independent of cross-tab timing.
      const writes = await older.evaluate(() => {
        const original = Storage.prototype.setItem;
        let count = 0;
        Storage.prototype.setItem = function (...args) {
          if (String(args[0]).startsWith("wga_cyber_shield_")) count++;
          return original.apply(this, args);
        };
        try {
          window.dispatchEvent(new PageTransitionEvent("pagehide"));
          return count;
        } finally {
          Storage.prototype.setItem = original;
        }
      });
      assert.equal(writes, 0, "closing a tab must never save a stale case");
      await shelf.reload();
      await hit(shelf.locator("#overlayStartBtn"));
      await hit(shelf.locator("#caseActions summary"));
      shelf.once("dialog", (d) => d.accept());
      await hit(shelf.locator("#resetBtn"));
      await older.close();
      await visit(shelf, "/my-arcade#saves");
      await shelf.locator("#saves").waitFor();
      assert.equal(await card(a).count(), 0);
      assert.equal(await read(p, keys.practice), null);
      assert.equal((await read(p, keys.campaign)).state.levelIndex, 0);
      const finished = {
        version: 1,
        state: {
          levelIndex: 15,
          completed: Object.fromEntries(
            chapters.flatMap((c) => c.keys).map((k) => [k, true]),
          ),
        },
      };
      await write(p, keys.campaign, finished);
      await shelf.reload();
      await shelf.locator("#saves").waitFor();
      assert.equal(await card(a).count(), 0);
      assert.deepEqual(errors, []);
      assert.deepEqual(ads, []);
      console.log(
        "PASS chapter reopen, retry, separate practice, fallback, reset and saved filter",
        width,
      );
    } finally {
      await ctx.close();
    }
  }
};
