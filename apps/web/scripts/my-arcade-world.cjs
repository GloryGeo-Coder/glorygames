const assert = require("node:assert/strict");
const runtime = require("./room-runtime.cjs");
const fs = require("node:fs/promises"),
  path = require("node:path");
module.exports = async function world(browser, base, live = false) {
  const url = base + "/world-championships";
  const { calendar } = await import("../src/lib/world.mjs");
  const season = calendar("2027-01");
  const old = process.env.WGA_ROOM_STORAGE;
  let mf, league;
  const clock = async (t) => {
    await mf?.dispose();
    mf = await runtime(t);
  };
  async function call(action, fields = {}) {
    const r = await mf.dispatchFetch(base + "/api/rooms", {
      method: "POST",
      headers: { origin: base, "content-type": "application/json" },
      body: JSON.stringify({ action, ...fields }),
    });
    const data = await r.json();
    assert.equal(r.status, 200, action + " " + (data.error || ""));
    return data;
  }
  async function hub({ p, phone, go, hit, fit, shot, click }, phase) {
    await go(base + "/championship-hub");
    await p.locator(".hubEvent").first().waitFor();
    await fit();
    const month = p.getByRole("combobox", { name: "Month", exact: true });
    const first = await month.inputValue();
    await month.selectOption({ index: 1 });
    assert.notEqual(await month.inputValue(), first);
    await p
      .getByRole("combobox", { name: "Competition", exact: true })
      .selectOption("Weekly");
    const link = p.locator(".hubEvent a[download]").first();
    const ics = decodeURIComponent(await link.getAttribute("href"));
    assert.match(ics, /BEGIN:VCALENDAR/);
    assert.match(ics, /URL:https:\/\/webgamearena.com\/tournaments/);
    await p
      .getByRole("combobox", { name: "Competition", exact: true })
      .selectOption("All");
    await month.selectOption(first);
    if (phase === "qualifying" || phase === "final") {
      await p.locator(".hubRace").first().waitFor();
      await p
        .getByText(phase === "final" ? "Race for gold" : "Season lead", {
          exact: true,
        })
        .waitFor();
    }
    if (phase === "podium") await p.locator("#ceremony select").waitFor();
    if (phase === "public" || phase === "podium" || phase === "qualifying") {
      await p.emulateMedia({
        reducedMotion: phone ? "reduce" : "no-preference",
      });
      await hit(p.locator("#ceremony .hubGold"));
      await p.locator(".hubStage").waitFor();
      if (phase === "podium")
        assert.equal(await p.locator(".hubSteps article").count(), 2);
      if (phase === "qualifying") await p.getByText(/Sample players/).waitFor();
      assert.equal(
        await p
          .locator(".hubSteps article")
          .first()
          .evaluate((el) => getComputedStyle(el).animationName),
        phone ? "none" : "hubLift",
      );
      await click("Show results now");
      await fit();
      await shot("hub-" + phase, ".liveHub");
      await click("Replay ceremony");
      await p.emulateMedia({ reducedMotion: "no-preference" });
    }
    console.log("PASS hub", phase, phone ? "touch" : "desktop");
    await go("about:blank");
  }
  const sessions = [];
  try {
    if (!live) {
      process.env.WGA_ROOM_STORAGE = await fs.mkdtemp(
        path.join(require("node:os").tmpdir(), "wga-world-ui-"),
      );
      await clock(Date.UTC(2027, 0, 27));
      league = (
        await call("leagueCreate", {
          player: "7".repeat(32),
          title: "Galaxy Cup",
          teams: [
            { name: "Sun", crest: "🦁" },
            { name: "Tide", crest: "🐬" },
          ],
        })
      ).code;
    }
    for (const phone of [false, true]) {
      const c = await browser.newContext({
        viewport: phone
          ? { width: 360, height: 780 }
          : { width: 1440, height: 900 },
        hasTouch: phone,
        isMobile: phone,
        serviceWorkers: "block",
      });
      const p = await c.newPage(),
        ads = [],
        errors = [],
        writes = [];
      p.setDefaultTimeout(35000);
      const reads = new Set();
      if (live) {
        p.on("response", (response) => {
          if (new URL(response.url()).pathname !== "/api/rooms") return;
          const action = response.request().postDataJSON().action;
          if (response.ok()) reads.add(action);
          else errors.push(action + " failed with " + response.status());
        });
      }
      p.on("pageerror", (e) => errors.push(e.message.slice(0, 120)));
      await c.route("**/*", async (route) => {
        const req = route.request(),
          u = new URL(req.url());
        if (/doubleclick|googlesyndication|googleadservices/.test(u.hostname))
          ads.push(u.hostname);
        if (u.origin !== base) return route.abort();
        if (u.pathname === "/api/rooms") {
          if (live) {
            if (
              !["worldRead", "worldHonours", "hallRead"].includes(
                req.postDataJSON().action,
              )
            ) {
              writes.push("unexpected");
              return route.abort();
            }
            return route.continue();
          }
          const r = await mf.dispatchFetch(req.url(), {
            method: "POST",
            headers: { origin: base, "content-type": "application/json" },
            body: req.postData(),
          });
          return route.fulfill({
            status: r.status,
            contentType: "application/json",
            body: await r.text(),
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
      const hit = (l) => (phone ? l.tap() : l.click()),
        button = (n) =>
          p.getByRole("button", { name: n, exact: typeof n === "string" }),
        click = (n) => hit(button(n));
      const confirm = async (n) => {
        p.once("dialog", (d) => d.accept());
        await click(n);
      };
      const go = async (path) =>
        p.goto(path, { waitUntil: "domcontentloaded", timeout: 60000 });
      const fit = async () =>
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth,
          ),
        );
      const shot = async (name, selector = ".world") => {
        if (process.env.WORLD_SHOTS)
          await p.locator(selector).screenshot({
            path: path.join(
              process.env.WORLD_SHOTS,
              name + (phone ? "-phone" : "-desktop") + ".png",
            ),
            style: ".wgaHeader{visibility:hidden!important}",
          });
      };
      const session = {
        c,
        p,
        phone,
        hit,
        button,
        click,
        confirm,
        go,
        fit,
        shot,
        ads,
        errors,
        writes,
      };
      sessions.push(session);
      await go(url + (live ? "" : "#" + league));
      await button("Refresh").waitFor();
      const decline = button("Continue without analytics");
      if (await decline.isVisible()) await hit(decline);
      await fit();
      await shot("qualifiers");
      if (!live || (await button("Play Word Dash").count())) {
        await click("Play Word Dash");
        const frame = p.frameLocator("#room-game");
        await hit(
          frame.getByRole("button", { name: "Launch flight", exact: true }),
        );
        const word = await frame.locator(".contact").first().textContent();
        for (const ch of word) {
          if (phone)
            await hit(
              frame
                .locator(".key")
                .filter({ hasText: new RegExp("^" + ch + "$") }),
            );
          else await frame.locator("body").press(ch.toLowerCase());
        }
        await p
          .locator("#worldPlay")
          .getByText(/Practice [1-9]/)
          .waitFor();
        await click("Close game");
        await p.reload({ waitUntil: "domcontentloaded" });
        await p
          .locator(".wcGames")
          .getByText(/Practice [1-9]/)
          .waitFor();
        console.log(
          "PASS",
          phone ? "touch" : "desktop",
          "Word Dash practice and reopen",
        );
      }
      if (live) {
        await hub(session, "public");
        await go(base + "/hall-of-fame#world");
        await p.locator("#world h2").waitFor();
        for (const action of ["worldRead", "worldHonours", "hallRead"]) {
          for (let i = 0; i < 100 && !reads.has(action); i++)
            await p.waitForTimeout(100);
          assert(reads.has(action), "Missing successful " + action);
        }
        console.log("PASS championship and Hall reads", [...reads]);
        await fit();
        continue;
      }
      assert(
        await p.evaluate(() =>
          Object.keys(localStorage).some(
            (k) =>
              k.startsWith("wga_tournament_v1:") &&
              JSON.parse(localStorage.getItem(k)).best > 0,
          ),
        ),
      );
      p.once("dialog", (d) => d.accept());
      await hit(
        p.locator(".wcStatus").getByRole("button", { name: "Enter season" }),
      );
      await confirm(phone ? "Represent Tide" : "Represent Sun");
      await p.getByText("League choice saved.").waitFor();
      if (phone) {
        const post = button(/^Post [0-9]/);
        await post.scrollIntoViewIfNeeded();
        let submissions = 0;
        p.on("request", (r) => {
          if (
            r.url().endsWith("/api/rooms") &&
            r.postDataJSON()?.action === "worldScore"
          )
            submissions++;
        });
        await post.evaluate((el) => {
          const rect = el.getBoundingClientRect(),
            x = rect.left + rect.width / 2,
            y = rect.top + rect.height / 2;
          const send = (name, dx = 0) =>
            el.dispatchEvent(
              new PointerEvent(name, {
                bubbles: true,
                isPrimary: true,
                pointerId: 71,
                pointerType: "touch",
                clientX: x + dx,
                clientY: y,
              }),
            );
          send("pointerdown");
          send("pointercancel");
          send("pointerup");
          send("pointerdown");
          send("pointermove", 26);
          send("pointerup");
        });
        assert.equal(await post.isEnabled(), true);
        await post.evaluate((el) => {
          const rect = el.getBoundingClientRect();
          for (const name of ["pointerdown", "pointerup"])
            el.dispatchEvent(
              new PointerEvent(name, {
                bubbles: true,
                isPrimary: true,
                pointerId: 72,
                pointerType: "touch",
                clientX: rect.left + rect.width / 2,
                clientY: rect.top + rect.height / 2,
              }),
            );
        });
        await p.getByText("1 of 3 qualifiers posted").waitFor();
        assert.equal(submissions, 1);
      } else await click(/^Post [0-9]/);
      await p.getByText("1 of 3 qualifiers posted").waitFor();
      const player = await p.evaluate(() =>
        localStorage.getItem("wga_hall_owner_v1"),
      );
      for (const i of [0, 1])
        await call("worldScore", {
          player,
          month: "2027-01",
          round: i,
          slug: season.rounds[i].slug,
          score: phone ? 41 : 37,
        });
      await click("Refresh");
      await p.getByText("3 of 3 qualifiers posted").waitFor();
      await p.getByText(/Your team/).waitFor();
      await fit();
      await shot("qualified");
      await go("about:blank");
    }
    if (!live) {
      for (const session of sessions) await hub(session, "qualifying");
      await clock(season.cut + 1000);
      for (const { p, hit, click, go, fit, shot } of sessions) {
        await go(url);
        await click("Play Grand Finale");
        const f = p.frameLocator("#room-game");
        await f.locator("#btnStart").waitFor();
        await (
          await (await p.locator("#room-game").elementHandle()).contentFrame()
        ).waitForLoadState("load");
        await hit(f.locator("#btnStart"));
        await hit(f.locator("#btnLaunch"));
        await hit(
          p.locator("#worldPlay").getByRole("button", { name: /^Post [0-9]/ }),
        );
        await p.getByText("Best posted score saved.").first().waitFor();
        await click("Close game");
        await fit();
        await shot("finale");
        await go("about:blank");
      }
      for (const session of sessions) await hub(session, "final");
      await clock(season.end + 1000);
      for (const { p, go, fit, shot } of sessions) {
        await go(base + "/hall-of-fame#mine");
        await p
          .locator("#world .worldMedals article")
          .nth(1)
          .waitFor({ timeout: 60000 });
        assert.equal(await p.locator("#world .worldMedals article").count(), 2);
        await p.getByText("My World trophies").waitFor();
        await p.locator(".worldHonours").nth(1).locator("article").waitFor();
        await fit();
        await shot("podium", "#world");
        await go(url + "?month=2027-03");
        await p.getByText("Season complete").waitFor();
        await fit();
      }
      console.log(
        "PASS two browsers, weekly practice, league teams, monthly qualification, real Brick Blaster finale, rollover, public podium and personal trophies",
      );
    }
    if (!live) for (const session of sessions) await hub(session, "podium");
    for (const s of sessions) {
      assert.deepEqual(s.errors, []);
      assert.deepEqual(s.ads, []);
      assert.deepEqual(s.writes, []);
    }
    console.log("PASS desktop and mobile layouts, no ads or unintended writes");
  } finally {
    for (const s of sessions) await s.c.close();
    await mf?.dispose();
    if (old) process.env.WGA_ROOM_STORAGE = old;
    else delete process.env.WGA_ROOM_STORAGE;
  }
};
