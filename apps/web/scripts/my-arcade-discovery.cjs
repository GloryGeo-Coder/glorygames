const catalogueSize = Object.keys(require("../src/lib/gameCatalog.ts").GAME_CATALOG).length;
const assert = require("node:assert/strict");

module.exports = async function discovery(browser, base, mobile, live = false) {
  if (!mobile && !live) {
    // The results must be visible even before hydration. A streaming loading
    // boundary here previously left the actual links hidden without JavaScript.
    const plain = await browser.newContext({ javaScriptEnabled: false });
    try {
      const page = await plain.newPage();
      await page.route("**/*", (r) =>
        new URL(r.request().url()).origin === base ? r.continue() : r.abort(),
      );
      await page.goto(base + "/games?category=word-trivia&difficulty=easy");
      assert.equal(await page.locator("main .arcadeTile:visible").count(), 1);
      await page.getByRole("combobox", { name: "Difficulty" }).selectOption("hard");
      await page.getByRole("button", { name: "Find games" }).click();
      await page.getByText(/No games match this combination/).waitFor();
    } finally {
      await plain.close();
    }
  }
  const context = await browser.newContext({
    viewport: mobile
      ? { width: 320, height: 640 }
      : { width: 1440, height: 900 },
    isMobile: mobile,
    hasTouch: mobile,
    serviceWorkers: "block",
  });
  try {
    const ads = [];
    await context.route("**/*", (r) => {
      const u = new URL(r.request().url());
      if (/doubleclick|googlesyndication|googleadservices/.test(u.hostname))
        ads.push(u.hostname);
      if (u.origin !== base || r.request().method() !== "GET") return r.abort();
      if (u.pathname.startsWith("/api/"))
        return r.fulfill({ json: { user: null, scores: [], messages: [] } });
      return r.continue();
    });
    const p = await context.newPage();
    p.setDefaultTimeout(30000);
    const hit = (l) => (mobile ? l.tap() : l.click());
    const button = (name) => p.getByRole("button", { name, exact: true });
    const expand = async () => {
      const toggle = p.getByRole("button", { name: "Filters and sorting" });
      if (await toggle.isVisible()) await hit(toggle);
    };
    const choose = (name, value) =>
      p.locator('select[name="' + name + '"]:visible').selectOption(value);
    const dice = button("Surprise Me"),
      cards = p.locator("main .arcadeTile:visible"),
      dialog = p.getByRole("dialog");
    const fit = async () =>
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        "overflow",
      );
    const count = async (n) => assert.equal(await cards.count(), n, p.url());
    await p.goto(base + "/games");
    await dice.waitFor();
    const decline = button("Continue without analytics");
    if (await decline.isVisible()) await hit(decline);
    await count(catalogueSize);
    await fit();
    await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await p
      .locator("main .arcadeTile img")
      .first()
      .evaluate((img) => img.decode());
    if (process.env.FINDER_SHOTS)
      await p.screenshot({
        path:
          process.env.FINDER_SHOTS + "/finder-" + mobile + "-" + live + ".png",
      });
    await expand();
    await choose("category", "racing");
    await choose("time", "quick");
    await choose("sort", "title");
    await count(3);
    await p.reload();
    await dice.waitFor();
    await count(3);
    await expand();
    assert.equal(
      await p.locator('select[name="sort"]:visible').inputValue(),
      "title",
    );
    if (mobile) await hit(dice);
    else await dice.press("Enter");
    const seen = new Set();
    for (let i = 0; i < 3; i++) {
      await dialog.waitFor();
      const path = await dialog.getByText("Game guide").getAttribute("href");
      assert.equal(await cards.locator('a[href="' + path + '"]').count(), 1);
      seen.add(path);
      await dialog.locator("img").evaluate((img) => img.decode());
      if (!i && process.env.FINDER_SHOTS)
        await p.screenshot({
          path:
            process.env.FINDER_SHOTS + "/pick-" + mobile + "-" + live + ".png",
        });
      if (i < 2) await hit(button("Pick again"));
    }
    assert.equal(seen.size, 3);
    if (mobile) await hit(button("Close suggestion"));
    else await p.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    await choose("difficulty", "hard");
    await count(0);
    assert.ok(await dice.isDisabled());
    await hit(p.getByRole("link", { name: "Reset filters", exact: true }));
    await count(catalogueSize);
    await choose("save", "stages");
    await choose("difficulty", "medium");
    await p.locator("input[name=q]:visible").fill("brick");
    await count(1);
    await hit(button("Favourite Brick Blaster"));
    await hit(dice);
    assert.equal(await button("Pick again").count(), 0);
    assert.equal(
      await dialog.locator("[data-arcade-launch]").getAttribute("href"),
      "/games/brick-blaster/index.html",
    );
    await hit(dialog.getByText("Game guide"));
    await p.waitForURL("**/play/brick-blaster");
    assert.match(
      await p.locator("[data-opening-rating]").first().innerText(),
      /Medium start/,
    );
    await p.goBack();
    await dice.waitFor();
    await count(1);
    await expand();
    await hit(p.getByRole("link", { name: "Reset filters", exact: true }));
    const personal = p.getByRole("combobox", { name: "My Arcade filter" });
    await personal.selectOption("favourites");
    await count(1);
    assert.equal(new URL(p.url()).search, "");
    await p.evaluate(() => {
      localStorage.setItem("wga_arcade_passport_v1:brick-blaster", "0");
      window.dispatchEvent(new Event("wga:passport"));
    });
    await personal.selectOption("badges");
    await count(require("../public/games/_shared/arcade-passport.js").stamps.length - 1);
    assert.equal(await button("Favourite Planet Builders").count(), 1);
    assert.equal(await button("Favourite Brick Blaster").count(), 0);
    await personal.selectOption("");
    await choose("category", "simulation");
    const simulations = new Map([
      ["/games/brick-playground-3d", "/play/brick-playground-3d"],
      ["/play/safari-tycoon", "/games/safari-tycoon/index.html"],
      ["/play/planet-builders", "/games/planet-builders/index.html"],
    ]);
    await count(simulations.size);
    await hit(dice);
    // The first draw is random. All three guide/launch pairs must appear exactly once.
    while (simulations.size) {
      const guide = await dialog.getByText("Game guide").getAttribute("href");
      assert.ok(simulations.has(guide), "Unexpected or repeated simulation: " + guide);
      assert.equal(
        await dialog.locator("[data-arcade-launch]").getAttribute("href"),
        simulations.get(guide),
      );
      simulations.delete(guide);
      if (simulations.size) await hit(button("Pick again"));
    }
    await hit(button("Close suggestion"));
    await hit(p.getByRole("link", { name: "Reset filters", exact: true }));
    await p.locator("input[name=q]:visible").fill("sky temple");
    await hit(dice);
    const launch = dialog.locator("[data-arcade-launch]");
    assert.match(await launch.getAttribute("href"), /preview3d\/launch.html$/);
    const [game] = await Promise.all([p.waitForEvent("popup"), hit(launch)]);
    await game.close();
    await hit(button("Close suggestion"));
    await hit(p.getByRole("link", { name: "Reset filters", exact: true }));
    await personal.selectOption("recent");
    await count(catalogueSize - 1);
    assert.equal(await cards.locator('a[href*="sky-temple"]').count(), 0);
    await fit();
    assert.deepEqual(ads, []);
    console.log("PASS discovery", mobile ? "touch 320" : "desktop 1440", base);
  } finally {
    await context.close();
  }
};
