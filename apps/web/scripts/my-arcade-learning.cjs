const assert = require("node:assert/strict");
const A = require("../public/games/science-lab-dash/chemistry-data.js");
module.exports = async function learning(browser, base) {
  for (const width of [1440, 390, 320]) {
    const touch = width < 500,
      ctx = await browser.newContext({
        viewport: { width, height: width === 320 ? 568 : 844 },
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
        p.setDefaultTimeout(60000);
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
      async function moveTo(p, label) {
        const cd = await p.context().newCDPSession(p),
          b = await p.locator("#rightBtn").boundingBox();
        await cd.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [{ x: b.x + b.width / 2, y: b.y + b.height / 2, id: 1 }],
        });
        try {
          await p.waitForFunction(
            (s) => document.getElementById("prompt").textContent.includes(s),
            label,
            { timeout: 16000 },
          );
        } finally {
          await cd.send("Input.dispatchTouchEvent", {
            type: "touchEnd",
            touchPoints: [],
          });
          await cd.detach();
        }
        await p.waitForTimeout(50);
      }
      const math = "math-sprint-arena",
        science = "science-lab-dash";
      const fresh = async () => {
        if (shelf.url() !== base + "/my-arcade#saves")
          await visit(shelf, "/my-arcade#saves");
        await shelf.locator("#saves").waitFor();
      };
      const resume = async (slug) => {
        await fresh();
        await card(slug).waitFor();
        assert.equal(await card(slug).count(), 1);
        const b = await card(slug).boundingBox();
        assert.ok(b.x >= 0 && b.x + b.width <= width + 1);
        await hit(card(slug));
        await shelf.waitForURL("**/" + slug + "/index.html?resume=1");
        await shelf.waitForLoadState("load");
        return shelf;
      };
      await fresh();
      for (const slug of [math, science])
        assert.equal(await card(slug).count(), 0);
      let g = await launch(math);
      const press = (sel) => hit(g.locator(sel));
      await press("#adventureStart");
      await press("#learningHint");
      await press(".place-column:nth-child(1) button:first-of-type");
      await g.close();
      await card(math).waitFor();
      assert.doesNotMatch(await card(math).innerText(), /1000/);
      g = await resume(math);
      assert.equal(await g.locator("#entryValue").textContent(), "1000");
      assert.match(await g.locator("#feedbackText").textContent(), /Hint 1\/3/);
      const target = await g.evaluate(
        () =>
          MathLearning.current(MathArenaApp.profile.sessions.adventure).value,
      );
      for (const [i, d] of [...String(target).padStart(4, "0")].entries()) {
        const delta = (Number(d) - (i === 0 ? 1 : 0) + 10) % 10;
        for (let n = 0; n < Math.min(delta, 10 - delta); n++)
          await press(
            ".place-column:nth-child(" +
              (i + 1) +
              ") button:nth-of-type(" +
              (delta <= 5 ? 1 : 2) +
              ")",
          );
      }
      await press("#learningCheck");
      await press("#learningNext");
      await resume(math);
      assert.equal(await g.locator("#taskCount").textContent(), "2 / 5");
      console.log(width, "Math draft, hint and next puzzle restored");
      await fresh();
      g = await launch(math);
      await g.locator("#resumeLearning").waitFor();
      await press("#sprintStart");
      await g.locator('body[data-view="sprint"]').waitFor();
      await g.locator("#startBtn:enabled").waitFor({ timeout: 60000 });
      await press("#startBtn");
      const key = "wga_math_sprint_arena_v4_sprint";
      await g.waitForFunction((k) => localStorage.getItem(k), key);
      await g.waitForFunction((k) => {
        const s = JSON.parse(localStorage.getItem(k));
        return s.timeLeft < s.maxTime;
      }, key);
      await g.close();
      const timed = await read(shelf, key);
      g = await resume(math);
      await g
        .locator("#startBtn")
        .filter({ hasText: "Continue" })
        .waitFor({ timeout: 60000 });
      const held = await read(g, key);
      assert.deepEqual(held.question, timed.question);
      assert.equal(held.timeLeft, timed.timeLeft);
      assert.ok(held.timeLeft < held.maxTime);
      await press("#startBtn");
      await fresh();
      console.log(width, "Timed Sprint paused and continued");
      g = await launch(science);
      await press("#overlayPrimary");
      await press("#storyContinue");
      const t = A.task(0, 0);
      if (touch) await moveTo(g, t.title);
      else {
        await g.keyboard.down("ArrowRight");
        try {
          await g.waitForFunction(
            (s) => document.querySelector("#prompt").textContent.includes(s),
            t.title,
          );
        } finally {
          await g.keyboard.up("ArrowRight");
        }
      }
      await press("#interactBtn");
      await hit(g.getByRole("button", { name: t.predictions[1], exact: true }));
      const sample = await g
        .locator("#equipmentChoice")
        .selectOption({ index: 1 });
      await press("#runTrial");
      const trials = await g.locator("#trialRows").innerText();
      assert.ok(trials.trim());
      await g.close();
      await card(science).waitFor();
      await fresh();
      await card(science).waitFor();
      if (process.env.DASH_SHOTS)
        await shelf.locator("#saves").screenshot({
          path: require("node:path").join(
            process.env.DASH_SHOTS,
            "learning-" + width + ".png",
          ),
        });
      g = await resume(science);
      await press("#overlayPrimary");
      await g.locator("#labTitle").waitFor();
      assert.equal(await g.locator("#labTitle").textContent(), t.title);
      assert.equal(await g.locator("#trialRows").innerText(), trials);
      assert.equal(await g.locator("#equipmentChoice").inputValue(), sample[0]);
      await press("#leaveLab");
      await press("#menuBtn");
      g.once("dialog", (d) => d.dismiss());
      await press("#retryBtn");
      assert.equal(
        (await read(g, A.SAVE_KEY)).checkpoints[A.missions[0].id].labs[0].trials
          .length,
        1,
      );
      g.once("dialog", (d) => d.accept());
      await press("#retryBtn");
      await g.locator("#storyContinue").waitFor();
      await fresh();
      await card(math).waitFor();
      assert.equal(await card(science).count(), 0);
      await visit(p, "/");
      await p
        .locator('.resumeSection a[data-arcade-launch="' + math + '"]')
        .waitFor();
      assert.deepEqual(errors, []);
      assert.deepEqual(ads, []);
      console.log(
        width,
        "Science trial, restart cancellation and confirmed reset passed",
      );
    } catch (error) {
      if (errors.length) console.error(errors);
      for (const page of ctx.pages())
        console.error(
          width,
          new URL(page.url()).pathname,
          await page.title(),
          await page
            .locator("body")
            .getAttribute("data-view", { timeout: 1500 })
            .catch(() => null),
        );
      throw error;
    } finally {
      await ctx.close();
    }
  }
};
