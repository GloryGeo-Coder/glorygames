// Run against a running Next build. Only GET requests to the supplied origin are allowed.
const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const origin = new URL(process.env.LAYOUT_ORIGIN || "http://127.0.0.1:3000").origin;
const pages = [
  ["/", ".futureCategories"],
  ["/community", ".discoveryLinks"],
  ["/games", ".discoveryLinks"],
  ["/rooms", "nav.maNav"],
  ["/tournaments", "nav.maNav"],
  ["/arcade-clubs", ".arcClubs > nav"],
  ["/championship-hub", ".liveHub > nav"],
  ["/learning-arcade", ".collectionGrid"],
  ["/quick-play", ".collectionGrid"],
  ["/contact", ".infoHero"],
  ["/play/planet-builders", ".ggStageInner > section"],
  ["/play/sky-temple-3d-rise-of-the-relic-master", ".ggStageInner > section"],
];

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined });
  try {
    const page = await browser.newPage({ hasTouch: true, serviceWorkers: "block" });
    await page.route("**/*", route => {
      const request = route.request();
      return request.method() === "GET" && new URL(request.url()).origin === origin
        ? route.continue() : route.abort();
    });
    for (const [path, selector] of pages) {
      const response = await page.goto(origin + path);
      assert.equal(response.status(), 200, path);
      const element = page.locator(selector).first();
      await element.waitFor();
      for (const width of [320, 390, 768, 1024, 1366]) {
        await page.setViewportSize({ width, height: 760 });
        const problems = await element.evaluate(async root => {
          await document.fonts.ready;
          const errors = [];
          if (document.documentElement.scrollWidth > innerWidth) errors.push("page overflow");
          if (root.scrollWidth > root.clientWidth + 1) errors.push("horizontal scroll");
          if (root.matches(".ggStageInner > section") && root.scrollHeight > root.clientHeight + 1)
            errors.push("nested launch scroll");
          if (root.matches("nav")) {
            for (const link of root.querySelectorAll(":scope > a")) {
              if (link.offsetHeight < 44 || link.scrollWidth > link.clientWidth + 1)
                errors.push(link.textContent);
            }
          }
          if (root.matches(".collectionGrid") && innerWidth <= 660 &&
              root.firstElementChild.offsetWidth < root.clientWidth - 1) errors.push("narrow card");
          return errors;
        });
        assert.deepEqual(problems, [], path + " at " + width);
      }
      console.log("PASS", path);
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
