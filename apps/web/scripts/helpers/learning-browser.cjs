const assert = require("node:assert/strict");
module.exports = async function learning(browser, base, run, rasterScale = 1) {
  for (const width of [1440, 390, 320]) {
    const touch = width < 500,
      ctx = await browser.newContext({
        viewport: { width, height: width === 320 ? 568 : 844 },
        deviceScaleFactor: rasterScale,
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
      await run({
        width,
        touch,
        ctx,
        shelf,
        p,
        hit,
        visit,
        launch,
        card,
        read,
        fresh,
        resume,
      });
      assert.deepEqual(errors, []);
      assert.deepEqual(ads, []);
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
