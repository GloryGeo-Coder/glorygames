const assert = require("node:assert/strict");
module.exports = async function tournament(browser, base, touch, live = false) {
  const c = await browser.newContext({
    viewport: touch
      ? { width: 320, height: 640 }
      : { width: 1440, height: 900 },
    hasTouch: touch,
    isMobile: touch,
    serviceWorkers: "block",
  });
  const posts = [],
    ads = [];
  let current = 1,
    entry = null,
    now = Date.UTC(2026, 11, 3, 10),
    fail = false;
  await c.route("**/*", async (r) => {
    const req = r.request(),
      u = new URL(req.url());
    if (/doubleclick|googlesyndication|googleadservices/.test(u.hostname))
      ads.push(u.hostname);
    if (u.origin !== base) return r.abort();
    if (req.method() !== "GET") {
      // Block every live write. Count application requests separately from hosting traffic.
      if (u.pathname.startsWith("/api/")) posts.push(u.pathname);
      if (live || u.pathname !== "/api/tournaments") return r.abort();
    }
    if (u.pathname === "/api/tournaments") {
      if (live) return r.continue();
      if (req.method() === "POST") {
        const body = req.postDataJSON();
        assert.equal(body.publish, true);
        assert.equal(body.week, 1);
        assert.equal(body.slug, "word-dash");
        const { aliasFor } = await import(
          "../public/games/_shared/tournament.mjs"
        );
        const alias = await aliasFor(1, body.seed);
        entry = {
          name: alias,
          score: body.score,
          rank: 1,
          total: 1,
          position: 1,
        };
        return r.fulfill({ json: { ok: true, alias } });
      }
      if (fail) return r.fulfill({ status: 503, json: {} });
      const n = Number(u.searchParams.get("week") || current);
      return r.fulfill({
        json: {
          n,
          current,
          now,
          open: n === current,
          rows: n === 1 && entry ? [entry] : [],
        },
      });
    }
    if (u.pathname.startsWith("/api/"))
      return r.fulfill({ json: { user: null, scores: [], messages: [] } });
    return r.continue();
  });
  const p = await c.newPage(),
    hit = (l) => (touch ? l.tap() : l.click()),
    button = (name) => p.getByRole("button", { name });
  p.setDefaultTimeout(15000);
  let release;
  try {
    await p.goto(base + "/challenge-arena", { waitUntil: "domcontentloaded" });
    const decline = button("Continue without analytics");
    if (await decline.isVisible()) await hit(decline);
    await hit(p.getByRole("link", { name: "Weekly tournaments", exact: true }));
    await p.getByRole("heading", { name: "Signal Cup", exact: true }).waitFor();
    const timer = p.getByRole("timer"),
      initial = await timer.innerText();
    await p.waitForFunction(
      (s) => document.querySelector("[role=timer]")?.textContent !== s,
      initial,
    );
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    const shots = process.env.TOUR_SHOTS;
    if (shots)
      await p.locator(".tourHero").screenshot({
        path:
          shots +
          "/tournament-" +
          (live ? "live" : "local") +
          (touch ? "-phone" : "-desktop") +
          ".png",
      });
    // Finish a whole flight before the scoring module arrives.

    const delayed = !touch;
    const gate = new Promise((resolve) => {
      release = resolve;
    });
    if (delayed)
      await c.route("**/games/_shared/game-tab.mjs*", async (r) => {
        await gate;
        await r.continue();
      });
    const [g] = await Promise.all([
      p.waitForEvent("popup"),
      hit(button(/Play tournament/)),
    ]);
    await hit(g.getByRole("button", { name: "Launch flight", exact: true }));
    for (let i = 0; i < 6; i++) {
      const word = await g.locator(".contact").first().textContent();
      for (const ch of word) {
        if (touch)
          await hit(
            g.locator(".key").filter({ hasText: new RegExp("^" + ch + "$") }),
          );
        else await g.keyboard.press(ch.toLowerCase());
      }
    }
    if (delayed) {
      assert.equal(await g.evaluate(() => !!window.__wgaGameTab), false);
      release();
    }
    await g.waitForFunction(
      () => JSON.parse(localStorage.getItem("wga_tournament_v1:1"))?.best > 0,
    );
    await g.close();
    await p.bringToFront();
    const publish = button(/^Publish .* points$/);
    await publish.waitFor();
    const points = await publish.innerText();
    await p.reload({ waitUntil: "domcontentloaded" });
    await publish.waitFor();
    assert.equal(await publish.innerText(), points);
    assert.deepEqual(posts, []);
    assert.deepEqual(ads, []);
    if (!live) {
      await hit(publish);
      await p.getByText("Rank #1", { exact: true }).waitFor();
      assert.deepEqual(posts, ["/api/tournaments"]);
      assert.equal(await publish.count(), 0);
      assert.equal(await p.locator(".weeklyPrizes li").count(), 0);
      fail = true;
      await hit(button("Refresh standings"));
      await p.getByText(/Could not load these standings/).waitFor();
      fail = false;
      now = Date.UTC(2026, 11, 6, 23, 59, 58);
      await hit(button("Refresh standings"));
      await p.waitForFunction(() =>
        document
          .querySelector("[role=timer]")
          ?.textContent.startsWith("0d 00:00:0"),
      );
      current = 2;
      now = Date.UTC(2026, 11, 7);
      await p
        .getByRole("heading", { name: "Prism Cup", exact: true })
        .waitFor();
      await p.locator(".weeklyPrizes li").waitFor();
      assert.equal(await publish.count(), 0);
      await hit(p.getByText(/Previous results/));
      await p.getByText("Final standings", { exact: false }).first().waitFor();
      assert.equal(await button(/Play tournament/).count(), 0);
      await p.goto(base + "/my-arcade#cabinet", {
        waitUntil: "domcontentloaded",
      });
      await p.locator("#cabinet .weeklyPrizes li").waitFor();
      assert.match(
        await p.locator("#cabinet .weeklyPrizes").innerText(),
        /Gold.*Signal Cup/,
      );
      assert.equal(await p.locator("#cabinet .weeklyPrizes li").count(), 1);
      await hit(p.locator(".weeklyPrizes button"));
      const card = p.locator("dialog img");
      await card.waitFor();
      assert.equal(
        await card.evaluate(async (img) => {
          await img.decode();
          return img.naturalWidth;
        }),
        1080,
      );
      assert.match(
        await p.locator("dialog textarea").inputValue(),
        /tournaments\?week=1/,
      );
      await hit(p.locator("dialog").getByText("Close", { exact: true }));
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    assert.deepEqual(ads, []);
    console.log(
      "PASS weekly tournament",
      touch ? "touch" : "desktop",
      live
        ? "live practice and reload, no public entry"
        : "publish fixture, outage, countdown rollover, archived ranking and cabinet",
    );
  } finally {
    release?.();
    await c.close();
  }
};
