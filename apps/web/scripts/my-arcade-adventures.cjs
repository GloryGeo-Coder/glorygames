const assert = require("node:assert/strict");
const story = require("../public/games/recycle-rush/story-data.js");
const climate = require("../public/games/climate-rescue-quest/climate-levels.js");
module.exports = async function adventures(
  browser,
  base,
  mobile,
  live = false,
) {
  const c = await browser.newContext({
    viewport: mobile
      ? { width: 390, height: 844 }
      : { width: 1280, height: 800 },
    isMobile: mobile,
    hasTouch: mobile,
    serviceWorkers: "block",
  });
  const city = "city-quest-rise-of-the-guardian",
    jungle = "lost-jungle-3d-temple-of-the-sun";
  const hit = (l) => (mobile ? l.tap() : l.click());
  try {
    await c.route("**/*", (r) => {
      const u = new URL(r.request().url());
      if (u.origin !== base || r.request().method() !== "GET") return r.abort();
      if (u.pathname.startsWith("/api/"))
        return r.fulfill({ json: { user: null, scores: [], messages: [] } });
      return r.continue();
    });
    const p = await c.newPage();
    c.setDefaultTimeout(45000);
    await p.goto(base + "/my-arcade#saves");
    await p.locator("#saves").waitFor();
    const decline = p.getByRole("button", {
      name: "Continue without analytics",
    });
    if (await decline.isVisible()) await hit(decline);
    assert.equal(await p.locator("#saves li").count(), 0);
    const card = (s) => p.locator('#saves a[data-arcade-launch="' + s + '"]');
    // Create real opening checkpoints with the game controls.
    for (const slug of [city, jungle, "recycle-rush"]) {
      const g = await c.newPage();
      await g.goto(base + "/games/" + slug + "/index.html", {
        waitUntil: "domcontentloaded",
      });
      if (slug === "recycle-rush") {
        await hit(g.locator("#storyStartBtn"));
        await hit(
          g.getByRole("button", { name: "Start Mission", exact: true }),
        );
        await hit(g.locator("#story-item-0"));
        const dest = g.locator(
          '[data-route="' +
            story.items[story.missions[0].sets[0][0]].route +
            '"]',
        );
        if (!(await dest.count())) await hit(g.locator("#storyRoutesBtn"));
        await hit(dest);
        await g.waitForFunction(
          (k) =>
            JSON.parse(localStorage.getItem(k))?.session?.done.length === 1,
          story.SAVE_KEY,
        );
      } else {
        await hit(g.locator("#playBtn:enabled"));
        if (slug === jungle)
          await hit(g.locator("#continueCutsceneBtn:enabled"));
      }
      await g.close();
      await card(slug).waitFor();
    }
    // Use the game's completion function for the region unlock fixture, scoped to this browser.
    await p.evaluate(
      ([key, value]) => localStorage.setItem(key, JSON.stringify(value)),
      [climate.PROGRESS_KEY, climate.record(null, 0, 100, 2)],
    );
    await p.reload();
    await card("climate-rescue-quest").waitFor();
    await card("recycle-rush").waitFor();
    assert.equal(await p.locator("#saves li").count(), 4);
    assert.match(await card("recycle-rush").innerText(), /1\/18 tasks/);
    await p.locator("#saves").scrollIntoViewIfNeeded();
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    for (const img of await p.locator("#saves img").all()) {
      await img.scrollIntoViewIfNeeded();
      await img.evaluate((el) => el.decode());
    }
    if (process.env.SAVE_SHOTS)
      await p
        .locator("#saves")
        .screenshot({
          path:
            process.env.SAVE_SHOTS +
            "/adventure-" +
            mobile +
            "-" +
            live +
            ".png",
        });
    for (const [slug, label] of [
      [city, "Continue Story"],
      [jungle, "Continue Expedition"],
      ["climate-rescue-quest", "Start Mission"],
      ["recycle-rush", "Continue Story"],
    ]) {
      await hit(card(slug));
      await p.waitForURL("**/games/" + slug + "/index.html");
      const start = p.locator(
        slug === "recycle-rush" ? "#storyStartBtn" : "#playBtn:enabled",
      );
      await start.waitFor();
      assert.equal(
        (await start.innerText()).trim().toLowerCase(),
        label.toLowerCase(),
      );
      if (slug === "climate-rescue-quest")
        assert.equal(await p.locator("#missionSelect").inputValue(), "1");
      await hit(start);
      if (slug === "recycle-rush") {
        await hit(
          p.getByRole("button", { name: "Continue Mission", exact: true }),
        );
        assert.match(
          await p.locator("#storyProgressText").innerText(),
          /1\/18/,
        );
      } else if (slug === jungle)
        assert.equal(await p.locator("#cutsceneOverlay.active").count(), 0);
      await p.goto(base + "/my-arcade#saves");
      await card(slug).waitFor();
    }
    await p.goto(base + "/games");
    await p.getByRole("link", { name: /View all 4 saves/ }).waitFor();
    assert.equal(await p.locator(".resumeSection li").count(), 3);
    if (mobile)
      await hit(p.getByRole("button", { name: "Filters and sorting" }));
    await p
      .getByRole("combobox", { name: "My Arcade filter" })
      .selectOption("saved");
    assert.equal(await p.locator(".resumeSection li:visible").count(), 4);
    await p.locator("input[name=q]:visible").fill("recycle");
    await hit(p.getByRole("button", { name: "Surprise Me" }));
    const dialog = p.getByRole("dialog");
    assert.match(await dialog.innerText(), /1\/18 tasks/);
    assert.equal(
      await dialog.locator("[data-arcade-launch]").getAttribute("href"),
      "/games/recycle-rush/index.html",
    );
    assert.ok(!p.url().includes("saved"));
    // Exercise later beacons and flags with explicit, local checkpoint fixtures.
    await hit(p.getByRole("button", { name: "Close suggestion" }));
    await p.evaluate(() => {
      for (const [key, field, mark] of [
        ["gg_city_quest_guardian_save_v2", "missionReturn", "beacon"],
        ["wga_lost_jungle_2d_save_v1", "trail", "flag"],
      ]) {
        const save = JSON.parse(localStorage.getItem(key));
        save[field][mark] = 1;
        // The first jungle flag overlaps coin 0. A returning player has
        // collected it. Check that reopening preserves both the coin and score.
        if (field === "trail") {
          save.trail.items = [0];
          save.coins = 1;
        }
        save.score = 123;
        localStorage.setItem(key, JSON.stringify(save));
      }
    });
    for (const [slug, point, key, field, mark] of [
      [
        city,
        /Beacon 1/,
        "gg_city_quest_guardian_save_v2",
        "missionReturn",
        "beacon",
      ],
      [jungle, /Flag 1/, "wga_lost_jungle_2d_save_v1", "trail", "flag"],
    ]) {
      await p.goto(base + "/my-arcade#saves");
      assert.match(await card(slug).innerText(), point);
      await hit(card(slug));
      await hit(p.locator("#playBtn:enabled"));
      const save = await p.evaluate(
        (k) => JSON.parse(localStorage.getItem(k)),
        key,
      );
      assert.equal(save[field][mark], 1);
      assert.equal(save.score, 123);
      if (slug === jungle) {
        assert.deepEqual(save.trail.items, [0]);
        assert.equal(save.coins, 1);
      }
    }
    console.log(
      "PASS four returns, cross-tab refresh, compact shelf, saved filter and Surprise Me",
      mobile ? "touch" : "desktop",
      base,
    );
  } finally {
    await c.close();
  }
};
