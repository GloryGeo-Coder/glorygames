const assert = require("node:assert/strict");
module.exports = async function knockout(base, guest, both) {
  const home = base + "/knockouts",
    players = [],
    byName = new Map();
  const hit = (x, name) => x.hit(x.button(name));
  const confirm = async (x, name) => {
    x.p.once("dialog", (d) => d.accept());
    await hit(x, name);
  };
  const join = async (touch) => {
    const x = await guest(touch);
    x.touch = touch;
    x.p.setDefaultTimeout(28000);
    return x;
  };
  const host = await join(false),
    h = host.p;
  let invite,
    watch,
    viewers = [];
  const name = (x) =>
    x.p
      .locator(".roomIntro .maKicker")
      .innerText()
      .then((t) => t.split(" · ")[0].toLowerCase());
  const shot = async (x, what) => {
    if (process.env.ROOM_SHOTS)
      await x.p
        .locator(".knockout")
        .screenshot({
          path:
            process.env.ROOM_SHOTS +
            "/knockout-" +
            what +
            "-" +
            (x.touch ? "phone" : "desktop") +
            ".png",
          style: ".wgaHeader{visibility:hidden!important}",
        });
  };
  try {
    await h.goto(home);
    for (const stage of ["Quarter-finals", "Semi-finals", "Championship final"])
      await h
        .getByRole("combobox", { name: stage, exact: true })
        .selectOption(stage === "Semi-finals" ? "brick-blaster" : "word-dash");
    await h.getByLabel("Time per match").selectOption("60");
    await hit(host, "Create tournament");
    invite = await h.getByLabel("Player invite link").inputValue();
    watch = await h.getByLabel("Spectator invite link").inputValue();
    assert(!watch.includes(new URL(invite).hash.slice(1)));
    players.push(host);
    byName.set(await name(host), host);
    for (let i = 1; i < 8; i++) {
      const x = await join(i % 2 === 1);
      players.push(x);
      await x.p.goto(invite);
      await hit(x, "Join tournament");
      await x.p
        .locator(".roomIntro .maKicker")
        .filter({ hasText: / · Player · /i })
        .waitFor();
      byName.set(await name(x), x);
    }
    assert.equal(byName.size, 8);
    for (const touch of [false, true]) {
      const x = await join(touch);
      viewers.push(x);
      await x.p.goto(watch);
      await x.p.getByText(/Lobby · 8 \/ 8 players/i).waitFor();
      assert.equal(await x.button("Join tournament").count(), 0);
      assert.equal(await x.button("Draw bracket").count(), 0);
    }
    await h.getByText(/Lobby · 8 \/ 8 players/i).waitFor();
    await confirm(host, "Draw bracket");
    const [d, p] = viewers;
    await p.p.locator(".tie").last().waitFor();
    assert.equal(await p.p.locator(".tie").count(), 7);
    await hit(p, "Cheer: Applause");
    await d.p.getByRole("img", { name: "Applause × 1" }).waitFor();
    const tile = (x, i) => x.p.locator(".tie button").nth(i);
    let lastWinner,
      phoneScored = false,
      desktopScored = false;
    for (let i = 0; i < 7; i++) {
      for (const x of viewers) {
        await tile(x, i).filter({ hasText: "Ready check" }).waitFor();
        await x.hit(tile(x, i));
      }
      const labels = await tile(d, i).locator("span b").allTextContents();
      const pair = labels.map((n) => byName.get(n.toLowerCase()));
      assert(pair.every(Boolean));
      const win = pair.find((x) => x.touch === (i % 2 === 0)) || pair[0],
        lose = pair.find((x) => x !== win);
      for (const x of pair) {
        await tile(x, i).filter({ hasText: "Ready check" }).waitFor();
        await x.hit(tile(x, i));
        await hit(x, "Ready to play");
      }
      const brick = i === 4 || i === 5;
      if (brick) {
        const frame = win.p.frameLocator("#room-game");
        await frame.locator("#btnStart").waitFor();
        const game = await (
          await win.p.locator("#room-game").elementHandle()
        ).contentFrame();
        await game.waitForLoadState("load");
        await win.hit(frame.locator("#btnStart"));
        await win.hit(frame.locator("#btnLaunch"));
      } else await win.play();
      for (const x of viewers) {
        await x.p
          .locator(".versus strong")
          .filter({ hasText: /[1-9]/ })
          .first()
          .waitFor();
        assert.equal(await x.p.locator("#room-game").count(), 0);
        assert.equal(await x.button("Lock my score").count(), 0);
      }
      if (win.touch) phoneScored = true;
      else desktopScored = true;
      if (i === 0) {
        await win.p.reload();
        await win.p
          .locator(".versus strong")
          .filter({ hasText: /[1-9]/ })
          .waitFor();
      }
      if (i === 4) {
        for (const x of viewers) await shot(x, "semis");
        await both(d, p);
      }
      if (i === 6 && process.env.KNOCKOUT_WAIT_CLOCK) {
        await d.p.locator(".champion").waitFor({ timeout: 85000 });
      } else {
        await confirm(win, "Lock my score");
        await confirm(lose, "Lock my score");
      }
      for (const x of viewers) {
        await tile(x, i).filter({ hasText: "Final result" }).waitFor();
        const won = await tile(x, i)
          .locator("[data-winner=true] b")
          .innerText();
        assert.equal(won.replace("★ ", "").toLowerCase(), await name(win));
      }
      lastWinner = await name(win);
      console.log(
        "PASS match",
        i + 1,
        brick ? "Brick Blaster" : "Word Dash",
        "score and matching spectator result",
      );
    }
    assert(phoneScored && desktopScored);
    for (const x of viewers) {
      await x.p.reload();
      await x.p.locator(".champion").waitFor();
      assert(
        (await x.p.locator(".champion h2").innerText())
          .toLowerCase()
          .includes(lastWinner),
      );
      assert.equal(await x.p.locator(".tie [data-winner=true]").count(), 7);
      await shot(x, "final");
    }
    await both(d, p);
    console.log(
      "PASS eight players, seven games, both input modes, two spectators, cheers, reload and champion",
    );
  } finally {
    if (invite) {
      await h.goto("about:blank");
      await h.goto(invite);
      await confirm(host, "Close tournament");
      await h.getByText("Tournament closed for everyone.").waitFor();
      for (const x of viewers)
        await x.p
          .getByText("Tournament closed, expired or unavailable.")
          .waitFor();
      console.log("PASS test tournament closed and spectator links retired");
    }
  }
};
