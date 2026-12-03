const assert = require("node:assert/strict");
module.exports = async function league(base, host, guest, both) {
  const home = base + "/leagues",
    h = host.p,
    g = guest.p;
  const hit = (x, name) => x.hit(x.button(name));
  const link = (x, name) => x.hit(x.p.getByRole("link", { name, exact: true }));
  const confirm = async (name) => {
    h.once("dialog", (d) => d.accept());
    await hit(host, name);
  };
  const finish = async () => {
    await hit(host, "End round early");
    await hit(host, "Confirm finish");
  };
  let url;
  try {
    await h.goto(home);
    await g.goto(home);
    await h.getByLabel("League name").selectOption("Sunset Cup");
    await hit(host, "Create private league");
    await h.getByText(/You host this league/).waitFor();
    url = h.url();
    const code = await h.locator(".roomCode strong").innerText();
    await hit(host, "Show link");
    assert.equal(await h.getByLabel("League invite link").inputValue(), url);
    await g.getByLabel("League code").fill(code.toLowerCase());
    await hit(guest, "Open league");
    await g.getByText(/viewing this league/).waitFor();
    assert.equal(await guest.button("Delete league").count(), 0);
    await h.getByLabel("Team crest").selectOption("🐉");
    await h.locator(".clubBanner span").filter({ hasText: "🐉" }).waitFor();
    await h.getByLabel("Round duration").selectOption("60");
    await hit(host, "Create match room");
    await h.getByRole("link", { name: "Open match room" }).waitFor();
    await hit(guest, "Refresh");
    await both(host, guest);
    await link(host, "Open match room");
    await hit(host, /Join room/);
    await h.locator(".roomCode").waitFor();
    await link(guest, "Open match room");
    await hit(guest, /Join room/);
    await g.locator(".roomCode").waitFor();
    await hit(host, "Start championship");
    await guest.play();
    await host.play();
    await h
      .locator('.partyTotals li[data-me="false"] strong')
      .filter({ hasText: /[1-9]/ })
      .waitFor();
    await g
      .locator('.partyTotals li[data-me="false"] strong')
      .filter({ hasText: /[1-9]/ })
      .waitFor();
    await finish();
    assert.equal(await host.button("Finish championship early").count(), 0);
    await hit(host, "Start next game");
    const frame = h.frameLocator("#room-game");
    await frame.locator("#btnStart").waitFor();
    const game = await (
      await h.locator("#room-game").elementHandle()
    ).contentFrame();
    await game.waitForLoadState("load");
    await host.hit(frame.locator("#btnStart"));
    await host.hit(frame.locator("#btnLaunch"));
    await g
      .locator('#standings > ol li[data-me="false"] strong')
      .filter({ hasText: /[1-9]/ })
      .waitFor();
    if (!process.env.LEAGUE_WAIT_CLOCK) await finish();
    await h
      .getByRole("heading", { name: "Team Solar Lions wins!" })
      .waitFor({ timeout: 85000 });
    await g.getByRole("heading", { name: "Team Solar Lions wins!" }).waitFor();
    for (const x of [host, guest])
      await link(x, "View league standings and trophies →");
    await h.getByText(/Match recorded/i).waitFor();
    await confirm("Close match room");
    await h.getByRole("button", { name: "End season" }).waitFor();
    await h.reload();
    await g.reload();
    for (const p of [h, g]) {
      await p.locator(".fixtureResult").waitFor();
      assert.equal(await p.locator(".fixtureResult").count(), 1);
      assert.match(
        await p.locator(".leagueTable li").first().innerText(),
        /3 pts/,
      );
      assert.equal(
        await p.locator(".medalShelf [data-earned=true]").count(),
        2,
      );
    }
    await confirm("End season");
    await h.locator(".champions").waitFor();
    await hit(host, "Start next season");
    await h.getByText(/Season 2 · Host controls/i).waitFor();
    await h.goto(home);
    await hit(host, /Sunset Cup · Host/);
    await h.getByText(/Season 2 · Host controls/i).waitFor();
    assert.equal(await h.locator(".fixtureResult").count(), 0);
    // A new visit follows the invite from outside the app. Also exercise
    // fragment navigation independently once the league list is interactive.
    await g.goto("about:blank");
    await g.goto(url);
    await g.getByText(/Private league · Season 2/i).waitFor();
    await g.goto(home);
    await g.getByRole("button", { name: /Sunset Cup · Guest/ }).waitFor();
    await g.goto(url);
    await g.getByText(/Private league · Season 2/i).waitFor();
    for (const [x, size] of [
      [host, "phone"],
      [guest, "desktop"],
    ]) {
      await x.p.getByLabel("View season").selectOption("0");
      await x.p.locator(".champions").waitFor();
      assert.equal(
        await x.p.locator(".medalShelf [data-earned=true]").count(),
        3,
      );
      assert.equal(await x.p.locator(".fixtureResult").count(), 1);
      if (process.env.ROOM_SHOTS)
        await x.p.locator(".leagueColumns").screenshot({
          path: process.env.ROOM_SHOTS + "/league-" + size + ".png",
          style: ".wgaHeader {visibility:hidden!important}",
        });
    }
    await both(host, guest);
    console.log(
      "PASS private league, mobile host and desktop guest, crest, real two-game results, one record, closure, return, season archive, standings and three earned trophies",
    );
  } finally {
    if (url) {
      await h.goto("about:blank");
      await h.goto(url);
      await confirm("Delete league");
      await h.getByText("League deleted.").waitFor();
      await g.goto("about:blank");
      await g.goto(url);
      await g.getByText(/closed, expired or unavailable/).waitFor();
      console.log(
        "PASS temporary league removed and both browsers confirmed closure",
      );
    }
  }
};
