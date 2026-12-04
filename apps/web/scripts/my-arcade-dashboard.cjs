const assert = require("node:assert/strict");
module.exports = async (browser, base, live = false) => {
  for (const width of [390, 320, 1440]) {
    const mobile = width < 600,
      height = width === 320 ? 568 : 844;
    const ctx = await browser.newContext({
      viewport: { width, height },
      isMobile: mobile,
      hasTouch: mobile,
      reducedMotion: "reduce",
    });
    try {
      const errors = [],
        ads = [];
      await ctx.route("**/*", (r) => {
        const u = new URL(r.request().url());
        if (/doubleclick|googlesyndication/.test(u.hostname))
          ads.push(u.hostname);
        if (u.origin !== base || r.request().method() !== "GET")
          return r.abort();
        if (u.pathname.startsWith("/api/"))
          return r.fulfill({ json: { user: null, messages: [], scores: [] } });
        return r.continue();
      });
      const open = async () => {
        const p = await ctx.newPage();
        p.setDefaultTimeout(12000);
        p.on("pageerror", (e) => errors.push(e.message));
        return p;
      };
      let p = await open();
      const hit = async (selector) => {
        let el = p.locator(selector);
        if (mobile) return el.tap();
        await el.focus();
        return el.press("Enter");
      };
      const fit = async () =>
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          "overflow " + width + " " + p.url(),
        );
      const go = async (hash = "") => {
        await p.goto(base + "/my-arcade" + hash, {
          waitUntil: "domcontentloaded",
        });
        await p.locator(".dashTabs").waitFor();
        const b = p.getByRole("button", { name: "Continue without analytics" });
        if (await b.isVisible()) await b.click();
      };
      const check = async (state) => {
        await p
          .locator(".dashCover img")
          .first()
          .evaluate((i) => i.decode());
        await p.evaluate(() => document.fonts.ready);
        const box = await p.locator(".dashPlay").boundingBox();
        await fit();
        assert(box.y > 0 && box.y + box.height <= height, JSON.stringify(box));
        console.log(
          width,
          state,
          "CTA bottom",
          Math.ceil(box.y + box.height),
          "page height",
          await p.evaluate(() => document.documentElement.scrollHeight),
        );
        if (process.env.DASH_SHOTS)
          await p.screenshot({
            path:
              process.env.DASH_SHOTS +
              "/" +
              (live ? "live" : "local") +
              "-" +
              width +
              "-" +
              state +
              ".png",
          });
      };
      await go();
      assert.equal(await p.locator(".dashTabs a").count(), 5);
      assert.match(await p.locator(".dashPlay").innerText(), /Play now/);
      assert.deepEqual(await p.locator(".dashStats dd").allTextContents(), [
        "0",
        "0",
        "0",
        "0",
      ]);
      await check("fresh");
      await hit(".dashPlay");
      await p.waitForURL(/games\/.+index.html/);
      await go();
      assert.equal(await p.locator(".dashStats dd").first().textContent(), "0");
      await hit('.dashTabs a[href="#library"]');
      await p.getByLabel("Remember launches").uncheck();
      await p.evaluate(() => {
        localStorage.setItem(
          "gg_brick_blaster_campaign_v1",
          JSON.stringify({ unlocked: 2, stars: [2], best: [350] }),
        );
        localStorage.setItem(
          "wga.my-arcade.best.v1:word-dash",
          JSON.stringify({ score: 68, since: Date.now() }),
        );
      });
      await p.close();
      p = await open();
      await go();
      await p.getByRole("link", { name: /Continue Brick Blaster/ }).waitFor();
      await check("return");
      assert.equal(await p.locator(".dashStats dd").first().textContent(), "2");
      await hit(".dashStats summary");
      await p.getByText("350 pts").waitFor();
      if (mobile) await hit(".dashStats input");
      else await p.locator(".dashStats input").press("Space");
      p.once("dialog", (d) => d.accept());
      await hit(".dashStats button");
      await p.getByText(/Extra scores cleared/).waitFor();
      await p.getByText("350 pts").waitFor();
      await p.reload();
      await p.getByRole("link", { name: /Continue Brick Blaster/ }).waitFor();
      assert.equal(await p.locator(".dashStats dd").first().textContent(), "1");
      assert.equal(await p.locator(".dashStats input").isChecked(), false);
      await hit(".dashPlay");
      await p.waitForURL(/resume=1/);
      await p.locator("#missionName").filter({ hasText: "2/5" }).waitFor();
      await go("#saves");
      await p.locator("#saves li").first().waitFor();
      assert.equal(await p.getByLabel("Remember launches").isChecked(), false);
      for (const [hash, sel] of [
        ["compete", ".dashLinks"],
        ["clubs", ".dashLinks"],
        ["profile", "#profile"],
        ["passport", "#passport"],
        ["cabinet", "#cabinet"],
        ["weekly-cup", "#weekly-cup"],
        ["championship", "#championship"],
        ["friends", "#friends"],
      ]) {
        await go("#" + hash);
        await p.locator(sel).first().waitFor();
        await fit();
      }
      await p.goBack();
      await p.locator("#championship").waitFor();
      await go("#profile-pins");
      await p.locator("#profile-pins").waitFor();
      await go("#arcade");
      await p.locator(".dashPlay").waitFor();
      assert.deepEqual(ads, []);
      assert.deepEqual(errors, []);
      console.log("PASS dashboard, storage, resume and links", width);
    } finally {
      await ctx.close();
    }
  }
};
