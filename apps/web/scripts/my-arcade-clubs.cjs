const assert = require("node:assert/strict"),
  runtime = require("./room-runtime.cjs"),
  path = require("node:path"),
  fs = require("node:fs/promises");
module.exports = async function clubs(browser, base, live = false) {
  const sessions = [],
    errors = [],
    ads = [];
  let mf;
  const prior = process.env.WGA_ROOM_STORAGE;
  async function clock(t) {
    await mf?.dispose();
    mf = await runtime(t);
  }
  const url = base + "/arcade-clubs";
  async function open(phone) {
    const c = await browser.newContext({
      viewport: phone
        ? { width: 320, height: 800 }
        : { width: 1440, height: 900 },
      isMobile: phone,
      hasTouch: phone,
      serviceWorkers: "block",
    });
    const p = await c.newPage();
    p.setDefaultTimeout(28000);
    const hit = (l) => (phone ? l.tap() : l.click()),
      btn = (name) => p.getByRole("button", { name, exact: true }),
      click = (name) => hit(btn(name)),
      go = () => p.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
    const fit = async () =>
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    const shot = async (name) => {
      if (process.env.CLUB_SHOTS)
        await p.locator(".arcClubs").screenshot({
          path: path.join(
            process.env.CLUB_SHOTS,
            name + (phone ? "-phone" : "-desktop") + ".png",
          ),
          style: ".wgaHeader{visibility:hidden!important}",
        });
    };
    const s = { c, p, phone, hit, btn, click, go, fit, shot };
    sessions.push(s);
    p.on("pageerror", (e) => errors.push(e.message.slice(0, 100)));
    await c.route("**/*", async (route) => {
      const q = route.request(),
        u = new URL(q.url());
      if (/doubleclick|googlesyndication|googleadservices/.test(u.hostname))
        ads.push(u.hostname);
      if (u.origin !== base) return route.abort();
      if (u.pathname === "/api/rooms") {
        if (!q.postDataJSON().action.startsWith("club")) return route.abort();
        if (live) return route.continue();
        const r = await mf.dispatchFetch(q.url(), {
          method: "POST",
          headers: { origin: base, "content-type": "application/json" },
          body: q.postData(),
        });
        return route.fulfill({
          status: r.status,
          contentType: "application/json",
          body: await r.text(),
        });
      }
      if (q.method() !== "GET") return route.abort();
      if (u.pathname.startsWith("/api/"))
        return route.fulfill({
          json: { user: null, scores: [], messages: [] },
        });
      return route.continue();
    });
    await go();
    await btn("Create club").waitFor();
    const decline = btn("Continue without analytics");
    if (await decline.isVisible()) await hit(decline);
    await fit();
    await shot("start");
    return s;
  }
  async function leave(s) {
    s.p.once("dialog", (d) => d.accept());
    await s.click("Leave club");
    await s.btn("Create club").waitFor();
  }
  async function join(s, code) {
    await s.p.getByLabel("Membership code", { exact: true }).fill(code);
    await s.click("Join club");
    await s.btn("Leave club").waitFor();
  }
  async function play(s) {
    const { p, hit, click, phone } = s;
    await click("Play Word Dash");
    const f = p.frameLocator("#clubGame");
    await hit(f.getByRole("button", { name: "Launch flight", exact: true }));
    const w = await f.locator(".contact").first().textContent();
    for (const ch of w) {
      if (phone)
        await hit(
          f.locator(".key").filter({ hasText: new RegExp("^" + ch + "$") }),
        );
      else await f.locator("body").press(ch.toLowerCase());
    }
    await p.getByText(/Practice [1-9]/).waitFor();
    await click("Post score");
    await p.getByText(/Posted [1-9]/).waitFor();
    await click("Close game");
    await s.go();
    await p.getByText(/Posted [1-9]/).waitFor();
  }
  try {
    if (!live) {
      process.env.WGA_ROOM_STORAGE = await fs.mkdtemp(
        path.join(require("node:os").tmpdir(), "wga-clubs-ui-"),
      );
      await clock(Date.UTC(2026, 11, 4));
    }
    const a = await open(false),
      b = await open(true);
    await a.p.getByRole("combobox", { name: "Symbol" }).selectOption("Peak");
    await a.p.getByRole("combobox", { name: "Colour" }).selectOption("Solar");
    await a.click("Create club");
    await a.btn("Leave club").waitFor();
    await a.hit(a.p.getByText("Edit club emblem"));
    await a.p
      .getByRole("combobox", { name: "Shield pattern" })
      .selectOption("Halo");
    await a.click("Save emblem");
    await a.p.getByText("Club emblem saved.").waitFor();
    await a.go();
    const code = await a.p.locator(".acCode code").innerText();
    await b.hit(b.p.getByRole("link", { name: "Have a code? Join a club" }));
    await join(b, code);
    await b.go();
    await b.btn("Leave club").waitFor();
    assert.equal(await b.p.locator(".acHero svg circle").count(), 4);
    assert.equal(await b.btn("Replace code").count(), 0);
    await b.fit();
    await a.fit();
    console.log(
      "PASS private creation, edited emblem and mobile membership after reopening",
    );
    if (live) {
      await leave(b);
      await a.go();
      await a.p.getByText("1 of 24 seats").waitFor();
      await leave(a);
      console.log(
        "PASS temporary member left and last departure disbanded the live test club",
      );
    } else {
      const third = await open(false);
      await join(third, code);
      await leave(b);
      await b.p
        .getByRole("combobox", { name: "First word" })
        .selectOption("Solar");
      await b.click("Create club");
      await b.btn("Leave club").waitFor();
      await a.click("Create championship code");
      await a.btn("Cancel challenge").waitFor();
      const duel = await a.p.locator(".acCode code").last().innerText();
      await b.p.getByLabel("Rival championship code").fill(duel);
      await b.click("Check opponent");
      await b.click("Accept championship");
      await a.go();
      for (const s of [a, b]) {
        await s.p.locator(".acVersus").waitFor();
        await play(s);
      }
      await third.go();
      await third.p
        .locator(".acRoster strong")
        .filter({ hasText: /[1-9]/ })
        .waitFor();
      for (const s of [a, b]) {
        await s.go();
        await s.p.locator(".acVersus").waitFor();
        await s.fit();
        await s.shot("paired");
      }
      for (const s of sessions) await s.p.goto("about:blank");
      await clock(Date.UTC(2026, 11, 7));
      for (const s of [a, b]) {
        await s.go();
        await s.btn("Play Brick Blaster").waitFor();
        await s.p.locator(".acResult").waitFor();
        assert.equal(await s.p.locator(".acVersus").count(), 0);
        assert((await s.p.locator(".acBadges .earned").count()) >= 3);
        await s.fit();
        await s.shot("completed");
      }
      console.log(
        "PASS private challenge, real keyboard and touch play, shared scores, weekly rollover and persistent cabinet",
      );
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(ads, []);
  } finally {
    // If a live assertion fails, retire only memberships made in these fresh contexts.
    if (live)
      for (const s of [...sessions].reverse()) {
        await s.go();
        await s.p.locator(".arcClubs fieldset").waitFor();
        if (await s.btn("Leave club").count()) await leave(s);
      }
    for (const s of sessions) await s.c.close();
    await mf?.dispose();
    if (prior) process.env.WGA_ROOM_STORAGE = prior;
    else delete process.env.WGA_ROOM_STORAGE;
  }
};
