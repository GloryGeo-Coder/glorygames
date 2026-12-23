const assert = require("node:assert/strict");

// Run against the local analytics-preview fixture, which intercepts the Google tag.
module.exports = async function popup(browser, base, fixture) {
  assert.equal(new URL(base).hostname, "127.0.0.1");
  for (const width of [320, 390, 1366]) {
    const touch = width < 600;
    const page = await browser.newPage({ viewport: { width, height: touch ? 568 : 800 }, hasTouch: touch, isMobile: touch });
    try {
      await page.route("**/*", async route => {
        const request = route.request(), url = new URL(request.url());
        if (url.origin !== base) return route.abort();
        if (request.method() !== "GET") return route.fulfill({ body: "ok" });
        const headers = {};
        await fixture({url:url.pathname}, {
          setHeader(name,value){headers[name]=value;},
          end(body){return route.fulfill({headers,body});},
        });
      });
      page.on("pageerror", err => console.error(err.message));
      page.setDefaultTimeout(4500);
      const button = name => page.getByRole("button", { name, exact: true });
      const dialog = page.getByRole("dialog", { name: "Optional analytics" });
      const hit = loc => touch ? loc.tap() : loc.click();
      const settings = page.locator("footer").getByRole("button", { name: "Analytics settings" });
      await page.goto(base + "/login");
      await page.getByText("Local report").waitFor();
      assert.equal(await settings.count(), 0);
      await page.goto(base + "/games");
      await dialog.waitFor();
      assert(await dialog.evaluate(el => el.matches(":modal") && el.scrollWidth <= el.clientWidth + 1));
      assert(await button("Allow analytics").isDisabled());
      if (touch) await hit(button("Close"));
      else await page.keyboard.press("Escape");
      await dialog.waitFor({state:"hidden"});
      await page.goto(base + "/");
      await settings.waitFor();
      assert.equal(await dialog.count(), 0);
      assert.equal(await page.evaluate(() => !!window.gtag), false);
      await hit(settings);
      await hit(button("Continue without analytics"));
      await page.reload();
      await settings.waitFor();
      assert.equal(await dialog.count(), 0);
      await hit(settings);
      await hit(page.getByRole("checkbox"));
      await hit(button("Allow analytics"));
      await dialog.waitFor({state:"hidden"});
      assert(await page.evaluate(() => !!window.gtag));
      await hit(settings);
      await Promise.all([page.waitForEvent("load"), hit(button("Withdraw analytics"))]);
      await settings.waitFor();
      assert.equal(await dialog.count(), 0);
      assert.equal(await page.evaluate(() => !!window.gtag), false);
      console.log("PASS popup", width);
    } finally { await page.close(); }
  }
};
