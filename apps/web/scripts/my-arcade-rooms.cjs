const assert = require("node:assert/strict");
module.exports = async function rooms(browser, base, live = false) {
  const runtime = live ? null : await require("./room-runtime.cjs")();
  const contexts = [],
    writes = [],
    ads = [];
  async function guest(touch) {
    const c = await browser.newContext({
      viewport: touch
        ? { width: 360, height: 740 }
        : { width: 1440, height: 900 },
      isMobile: touch,
      hasTouch: touch,
      serviceWorkers: "block",
    });
    contexts.push(c);
    await c.route("**/*", async (route) => {
      const req = route.request(),
        u = new URL(req.url());
      if (/doubleclick|googlesyndication|googleadservices/.test(u.hostname))
        ads.push(u.hostname);
      if (u.origin !== base) return route.abort();
      if (u.pathname === "/api/rooms") {
        if (live) return route.continue();
        const res = await runtime.dispatchFetch(req.url(), {
          method: "POST",
          headers: { "content-type": "application/json", origin: base },
          body: req.postData(),
        });
        return route.fulfill({
          status: res.status,
          contentType: "application/json",
          body: await res.text(),
        });
      }
      if (req.method() !== "GET") {
        if (u.pathname.startsWith("/api/")) writes.push(u.pathname);
        return route.abort();
      }
      if (u.pathname.startsWith("/api/"))
        return route.fulfill({
          json: { user: null, scores: [], messages: [] },
        });
      return route.continue();
    });
    const p = await c.newPage();
    p.setDefaultTimeout(18000);
    const hit = (l) => (touch ? l.tap() : l.click()),
      button = (name) =>
        p.getByRole("button", { name, exact: typeof name === "string" });
    await p.goto(base + "/rooms", { waitUntil: "domcontentloaded" });
    await p.locator(".rooms select").waitFor();
    await p.waitForFunction(() =>
      document.querySelector(".rooms .primary:enabled"),
    );
    const decline = button("Continue without analytics");
    if (await decline.isVisible()) await hit(decline);
    async function play() {
      const game = p.frameLocator("#room-game");
      await hit(
        game.getByRole("button", { name: "Launch flight", exact: true }),
      );
      const word = await game.locator(".contact").first().textContent();
      for (const ch of word) {
        if (touch)
          await hit(
            game
              .locator(".key")
              .filter({ hasText: new RegExp("^" + ch + "$") }),
          );
        else await game.locator("body").press(ch.toLowerCase());
      }
    }
    return { p, hit, button, play, c };
  }
  const both = async (a, b) => {
    for (const x of [a, b])
      assert(
        await x.p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
  };
  let a,
    b,
    closed = false;
  try {
    if (runtime) await require("./room-capacity.cjs")(runtime);
    a = await guest(false);
    b = await guest(true);
    await a.hit(a.button(/Create room/));
    await a.p
      .locator(".roomCode")
      .waitFor()
      .catch(async (error) => {
        console.log(
          "Create room feedback",
          await a.p.getByRole("alert").allTextContents(),
        );
        throw error;
      });
    const code = await a.p.locator(".roomCode strong").textContent();
    assert(await a.button("Start round").isDisabled());
    await a.hit(a.button("Show link"));
    const invite = await a.p.getByLabel("Invite link").inputValue();
    assert.equal(new URL(invite).hash, "#join=" + code.replace("-", ""));
    await b.p.getByLabel("Room code").fill(code.toLowerCase());
    await b.hit(b.button("Watch as spectator"));
    await b.button("Stop watching").waitFor();
    assert(await a.button("Start round").isDisabled());
    assert.equal(await b.p.locator("#standings > ol > li").count(),1);
    await b.hit(b.button("Stop watching"));
    await b.p.getByLabel("Room code").fill(code.toLowerCase());
    await b.hit(b.button(/Join room/));
    await b.p.locator(".roomCode").waitFor();
    assert.equal(await b.button("Start round").count(), 0);
    await both(a, b);
    const fan=await guest(true);
    await fan.p.getByLabel("Room code").fill(code);
    await fan.hit(fan.button("Watch as spectator"));
    await fan.button("Stop watching").waitFor();
    await a.hit(a.button("Start round"));
    await a.play();
    await b.p
      .locator('#standings li[data-me="false"] strong')
      .filter({ hasText: /[1-9]/ })
      .waitFor();
    await b.play();
    await a.p
      .locator('#standings li[data-me="false"] strong')
      .filter({ hasText: /[1-9]/ })
      .waitFor();
    await both(a, b);
    await b.hit(b.p.getByRole("button", { name: "View standings" }));
    await b.hit(b.button("Back to game"));
    assert.equal(new URL(b.p.url()).hash, new URL(invite).hash);
    const scores = await a.p.locator("#standings li strong").allTextContents();
    await b.p.reload({ waitUntil: "domcontentloaded" });
    await b.p.locator("#room-game").waitFor();
    assert.deepEqual(
      await b.p.locator("#standings li strong").allTextContents(),
      scores,
    );
    if (process.env.ROOM_SHOTS) {
      for (const [x, size] of [
        [a, "desktop"],
        [b, "phone"],
      ])
        await x.p.locator(".roomGrid").screenshot({
          path: process.env.ROOM_SHOTS + "/rooms-" + size + ".png",
        });
    }
    await fan.p.getByText(/Playing now · Round 1/).waitFor();
    assert.equal(await fan.p.locator("#room-game").count(),0);
    await a.hit(a.button("End round early"));
    await a.hit(a.button("Confirm finish"));
    await b.p.getByText(/Final result/).waitFor();
    await fan.p.locator('[aria-label="Round podium"]').waitFor();
    await a.hit(a.button("Open rematch lobby"));
    await fan.p.getByText(/Lobby open · Round 2/).waitFor();
    await fan.hit(fan.button("Stop watching"));
    await b.p.getByText(/Wait for the host/).waitFor();
    assert.deepEqual(
      await b.p.locator("#standings li strong").allTextContents(),
      ["0", "0"],
    );
    await b.hit(b.button("Leave room"));
    await b.hit(b.button("Confirm leave"));
    await b.p.getByText("You left the room.").waitFor();
    await b.p.goto(invite);
    await b.hit(b.button(/Join room/));
    await b.p.locator(".roomCode").waitFor();
    await a.hit(a.button("Close room"));
    await a.hit(a.button("Confirm close"));
    await a.p.getByText("Room closed for everyone.").waitFor();
    closed = true;
    await b.p.getByText(/closed or expired/).waitFor();
    closed = false;
    await require("./my-arcade-party.cjs")(a, b, both);
    closed = true;
    await require("./my-arcade-leagues.cjs")(base,b,a,both,guest);
    for(const context of contexts.splice(0))await context.close();
    await require("./my-arcade-knockouts.cjs")(base,guest,both);
    for(const context of contexts.splice(0))await context.close();
    await require("./my-arcade-hall.cjs")(base,guest,both);
    assert.deepEqual(writes, []);
    assert.deepEqual(ads, []);
    console.log(
      "PASS desktop host, phone join by code and link, both real Word Dash scores, live standings, reload, finish, rematch, leave and closure. No public writes or ads.",
    );
  } finally {
    for (const host of [a, b])
      if (!closed && host && (await host.button("Close room").isVisible())) {
        await host.p.keyboard.press("Escape");
        await host.hit(host.button("Close room"));
        await host.hit(host.button("Confirm close"));
        await host.p.getByText("Room closed for everyone.").waitFor();
      }
    for (const c of contexts) await c.close();
    await runtime?.dispose();
  }
};
