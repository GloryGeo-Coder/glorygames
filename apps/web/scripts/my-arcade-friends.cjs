const assert = require("node:assert/strict");
module.exports = async function duelTest(browser, base, mobile, live = false) {
  const contexts = [],
    posts = [],
    ads = [];
  const out =
    process.env.FRIEND_SHOTS &&
    process.env.FRIEND_SHOTS +
      "/friends-" +
      (live ? "live" : "local") +
      (mobile ? "-touch" : "-desktop");
  async function guest(touch) {
    const c = await browser.newContext({
      viewport: touch
        ? { width: 320, height: 640 }
        : { width: 1440, height: 900 },
      hasTouch: touch,
      isMobile: touch,
      serviceWorkers: "block",
    });
    contexts.push(c);
    await c.route("**/*", (r) => {
      const u = new URL(r.request().url());
      if (/doubleclick|googlesyndication|googleadservices/.test(u.hostname))
        ads.push(u.hostname);
      if (
        u.origin === base &&
        r.request().method() === "POST" &&
        /score|daily-challenge/.test(u.pathname)
      )
        posts.push(u.pathname);
      if (u.origin !== base || r.request().method() !== "GET") return r.abort();
      if (u.pathname.startsWith("/api/"))
        return r.fulfill({ json: { user: null, scores: [], messages: [] } });
      return r.continue();
    });
    await c.addInitScript((t) => {
      Object.defineProperties(navigator, {
        canShare: {
          value: ({ files }) => t && files?.[0]?.type === "image/png",
        },
        share: {
          value: t
            ? async (data) => {
                window.shared = data;
              }
            : undefined,
        },
        clipboard: {
          value: {
            writeText: async (text) => {
              window.copied = text;
            },
          },
        },
      });
    }, touch);
    const p = await c.newPage();
    p.setDefaultTimeout(16000);
    const box = p.locator("#friends"),
      hit = (l) => (touch ? l.tap() : l.click()),
      button = (name) => box.getByRole("button", { name });
    async function go(hash) {
      await p.goto(
        base +
          (hash.startsWith("#duel=2.") ? "/challenge-arena" : "/my-arcade") +
          hash,
        {
          waitUntil: "domcontentloaded",
        },
      );
      await (hash === "#profile" ? p.locator("#profile") : box).waitFor();
      const decline = p.getByRole("button", {
        name: "Continue without analytics",
      });
      if (await decline.isVisible()) await hit(decline);
    }
    async function play(label) {
      const [g] = await Promise.all([
        p.waitForEvent("popup"),
        hit(button(label)),
      ]);
      await g.bringToFront();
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
      await box.locator(".duelShare input").waitFor();
      assert(await g.evaluate(() => {
        const extra = JSON.parse(localStorage.getItem("wga.my-arcade.best.v1:word-dash"));
        return extra?.score > 0 && extra.since > 0;
      }), "A completed guest flight contributes a local best");
      await g.close();
      await p.bringToFront();
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      const url = await box.locator(".duelShare input").inputValue();
      assert.equal(new URL(url).origin, "https://webgamearena.com");
      assert.equal(new URL(url).pathname, "/challenge-arena");
      assert.equal(new URL(url).search, "");
      await hit(button(/Copy .* link/));
      assert.equal(await p.evaluate(() => window.copied), url);
      if (touch) {
        await hit(button(/^Share (challenge|result)$/));
        assert.equal(await p.evaluate(() => window.shared.url), url);
      }
      return new URL(url).hash;
    }
    return { p, box, go, hit, button, play };
  }
  try {
    const a = await guest(mobile),
      b = await guest(!mobile);
    await a.p.goto(base + "/play/brick-blaster", {
      waitUntil: "domcontentloaded",
    });
    const decline = a.p.getByRole("button", {
      name: "Continue without analytics",
    });
    if (await decline.isVisible()) await a.hit(decline);
    await a.hit(a.p.locator('a[href="/my-arcade#challenge=brick-blaster"]'));
    await a.box.waitFor();
    await a.p.waitForFunction(
      () =>
        document.querySelector("#friends select")?.value === "brick-blaster",
    );
    assert.equal(await a.box.locator("option").count(), 21);
    await a.box.locator("select").selectOption("brick-blaster");
    assert.match(
      await a.box.getByText("Game guide").getAttribute("href"),
      /brick-blaster/,
    );
    await a.box.locator("select").selectOption("word-dash");
    const invite = await a.play(/Play to set a score/);
    assert.match(invite, /^#duel=2\.word-dash\.0\.[1-9]\d*\.[a-f0-9]{32}$/);
    await a.p.reload({ waitUntil: "domcontentloaded" });
    await a.button("Copy challenge link").waitFor();
    await b.go("#profile");
    await b.hit(b.p.locator(".playerEditor summary"));
    await b.p.locator(".playerNames select").first().selectOption("Cosmic");
    await b.p.locator(".playerNames select").last().selectOption("Fox");
    await b.p.goto("about:blank");
    await b.go(invite);
    await b.button(/Accept & play/).waitFor();
    const answer = await b.play(/Accept & play/);
    assert(answer.startsWith(invite + ".21."));
    const [x, y] = [Number(answer.split(".")[3]), Number(answer.split(".")[6])];
    assert.deepEqual(await b.box.locator(".duelSides b").allTextContents(), [
      String(x),
      String(y),
    ]);
    await a.go(answer);
    await a.button("Play a rematch").waitFor();
    assert.deepEqual(
      await a.box.locator(".duelSides strong").allTextContents(),
      ["Lucky Comet", "Cosmic Fox"],
    );
    assert.deepEqual(await a.box.locator(".duelSides b").allTextContents(), [
      String(x),
      String(y),
    ]);
    assert.match(
      await a.box.locator(".duelOutcome").innerText(),
      x === y
        ? /tie/
        : new RegExp(
            (x > y ? "Lucky Comet" : "Cosmic Fox") +
              " leads by " +
              Math.abs(x - y),
          ),
    );
    assert(
      await a.p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    for (const [player, own, other] of [
      [a, x, y],
      [b, y, x],
    ]) {
      await player.p.locator(".arenaList li").first().waitFor();
      assert.deepEqual(
        await player.p.locator(".arenaStats dd").allTextContents(),
        [
          "1",
          String(+(own > other)),
          String(+(own < other)),
          String(+(own === other)),
        ],
      );
      await player.hit(player.p.getByText("View meetings"));
      await player.hit(player.p.getByText("Result & card"));
      await player.p.reload({ waitUntil: "domcontentloaded" });
      await player.hit(player.button(/Create (victory|draw) card/));
      const image = player.p.locator(".matchExport img");
      await image.waitFor();
      assert.deepEqual(
        await image.evaluate(async (img) => {
          await img.decode();
          return [img.naturalWidth, img.naturalHeight];
        }),
        [1080, 1080],
      );
      assert.equal(await player.p.locator(".arenaList li").count(), 1);
      assert(
        await player.p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await player.hit(player.button("Copy caption and link"));
      assert((await player.p.evaluate(() => window.copied)).endsWith(answer));
      if (await player.p.evaluate(() => !!navigator.share)) {
        await player.hit(player.button("Share card"));
        assert.equal(
          await player.p.evaluate(() => window.shared.files[0].type),
          "image/png",
        );
      } else {
        const [download] = await Promise.all([
          player.p.waitForEvent("download"),
          player.hit(player.p.getByText("Save PNG")),
        ]);
        assert.equal(download.suggestedFilename(), "arena-word-dash.png");
        assert.equal(await download.failure(), null);
      }
      if (out && player === a) {
        await image.screenshot({ path: out + "-card.png" });
        await player.p
          .locator(".arenaHero")
          .screenshot({ path: out + "-arena.png" });
        await player.p
          .locator("#matches")
          .screenshot({ path: out + "-history.png" });
      }
    }
    const viewer = await guest(mobile);
    await viewer.go(answer);
    await viewer.box.getByText(/Viewing a shared result/).waitFor();
    assert.equal(await viewer.p.locator(".arenaList li").count(), 0);
    if (out) {
      await a.box.evaluate((el) => el.scrollIntoView());
      await a.p.screenshot({ path: out + ".png" });
    }
    await a.hit(a.box.getByText("Invite someone to beat the top score"));
    assert.equal(
      Number(
        new URL(
          await a.box.locator(".duelShare input").inputValue(),
        ).hash.split(".")[3],
      ),
      Math.max(x, y),
    );
    const [again] = await Promise.all([
      a.p.waitForEvent("popup"),
      a.hit(a.button("Play a rematch")),
    ]);
    await again.close();
    assert.equal(
      await a.box.locator(".duelSides b").first().textContent(),
      String(y),
    );
    await a.hit(a.box.locator("summary"));
    await a.hit(a.box.locator(".duelHistory button").last());
    await a.button("Copy challenge link").waitFor();
    await a.go("#duel=1.word-dash.1.-5");
    await a.box.getByText(/This challenge is incomplete/).waitFor();
    assert.deepEqual(posts, []);
    assert.deepEqual(ads, []);
    console.log(
      "PASS records, rivalry, PNG export, spectator, two separate guests, genuine Word Dash scores, invite, reply, comparison, rematch, reload, history, malformed link, no score posts",
      mobile ? "touch to desktop" : "desktop to touch",
      x,
      y,
    );
  } finally {
    for (const c of contexts) await c.close();
  }
};
