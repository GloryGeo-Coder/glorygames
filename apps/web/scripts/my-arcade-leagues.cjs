const assert = require("node:assert/strict");
module.exports = async function league(base, host, guest, both, makeViewer) {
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
    await h.getByLabel("Banner colour").selectOption("Galaxy");
    await h.locator("select:enabled").first().waitFor();
    await h.getByLabel("Banner pattern").selectOption("Rays");
    await host.hit(h.getByText("Post an announcement", { exact: true }));
    const announcement = "Final starts at sunset!";
    await h.getByLabel("Message for the league").fill(announcement);
    await hit(host, "Post to league");
    await h.getByText(announcement, { exact: true }).waitFor();
    await hit(guest, "Refresh");
    await g.getByText(announcement, { exact: true }).waitFor();
    assert.equal(await g.getByLabel("Banner colour").count(), 0);
    assert.equal(
      await g.getByText("Post an announcement", { exact: true }).count(),
      0,
    );
    assert.equal(
      await g.locator(".clubBanner canvas").evaluate((c) => c.toDataURL()),
      await h.locator(".clubBanner canvas").evaluate((c) => c.toDataURL()),
    );
    await h.getByLabel("Round duration").selectOption("60");
    await hit(host, "Create match room");
    await h.getByRole("link", { name: "Open match room" }).waitFor();
    await hit(guest, "Refresh");
    await both(host, guest);
    const leagueWatch = await h
      .getByRole("link", { name: "Watch match", exact: true })
      .getAttribute("href");
    await link(host, "Open match room");
    await hit(host, /Join room/);
    await h.locator(".roomCode").waitFor();
    await link(guest, "Open match room");
    await hit(guest, /Join room/);
    await g.locator(".roomCode").waitFor();
    const desktop = await makeViewer(false),
      phone = await makeViewer(true),
      viewers = [desktop, phone];
    await host.hit(h.getByText("Invite spectators", { exact: true }));
    const watchUrl = await h.getByLabel("Spectator link").inputValue();
    assert.equal(new URL(leagueWatch, base).href, watchUrl);
    assert(!watchUrl.includes(new URL(url).hash.slice(1)));
    await desktop.p.goto(watchUrl);
    await desktop.button("Stop watching").waitFor();
    assert.equal(await desktop.p.locator("#standings > ol > li").count(), 2);
    assert.equal(await desktop.button("Start championship").count(), 0);
    await desktop.hit(desktop.button("Cheer: Applause"));
    await h.getByRole("img", { name: "Applause × 1" }).waitFor();
    await hit(host, "Start championship");
    await guest.play();
    await host.play();
    await phone.p.goto(watchUrl);
    await phone.button("Stop watching").waitFor();
    await phone.p.reload();
    for (const x of viewers) {
      await x.p.getByText(/Playing now · Game 1 of 2/).waitFor();
      await x.p
        .locator("#standings > ol li strong")
        .filter({ hasText: /[1-9]/ })
        .first()
        .waitFor();
      assert.equal(await x.p.locator("#room-game").count(), 0);
      assert.equal(await x.button("End round early").count(), 0);
      assert.equal(await x.p.locator("#standings > ol li").count(), 2);
      assert.equal(
        await x.p.evaluate(
          () => JSON.parse(localStorage.getItem("wga_rooms_v1") || "[]").length,
        ),
        0,
      );
    }
    await phone.hit(phone.button("Cheer: On fire"));
    await desktop.p.getByRole("img", { name: "On fire × 1" }).waitFor();
    await both(desktop, phone);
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
    for (const x of viewers)
      await x.p
        .getByRole("heading", { name: /Next up · Brick Blaster/ })
        .waitFor();
    await hit(host, "Start next game");
    const frame = h.frameLocator("#room-game");
    await frame.locator("#btnStart").waitFor();
    const game = await (
      await h.locator("#room-game").elementHandle()
    ).contentFrame();
    await game.waitForLoadState("load");
    await host.hit(frame.locator("#btnStart"));
    await host.hit(frame.locator("#btnLaunch"));
    // A slow poll may still show the first game's positive score.
    // Establish the game first on every screen before checking its result.
    for (const p of [h, g, desktop.p, phone.p]) {
      await p
        .locator("#standings h2")
        .filter({ hasText: "Brick Blaster scores" })
        .waitFor();
      await p
        .locator("#standings > ol li")
        .filter({ hasText: "Gold Comet" })
        .locator("strong")
        .filter({ hasText: /[1-9]/ })
        .waitFor();
    }
    for (const x of viewers)
      await x.p.getByText(/Playing now · Game 2 of 2/).waitFor();
    if (process.env.ROOM_SHOTS)
      for (const [x, label] of [
        [phone, "phone"],
        [desktop, "desktop"],
      ]) {
        await x.p.locator(".rooms").screenshot({
          path: process.env.ROOM_SHOTS + "/watch-live-" + label + ".png",
          style: ".wgaHeader{visibility:hidden!important}",
        });
      }
    if (!process.env.LEAGUE_WAIT_CLOCK) await finish();
    await h
      .getByRole("heading", { name: "Team Solar Lions wins!" })
      .waitFor({ timeout: 85000 });
    await g.getByRole("heading", { name: "Team Solar Lions wins!" }).waitFor();
    for (const x of viewers) {
      await x.p
        .getByRole("heading", { name: "Team Solar Lions wins!" })
        .waitFor();
      assert.equal(await x.p.locator(".goldRain").count(), 1);
      assert.equal(
        await x.p.locator(".partySteps [data-place='1']").count(),
        1,
      );
      assert.equal(
        await x.p.getByRole("link", { name: /View league standings/ }).count(),
        0,
      );
    }
    await phone.hit(phone.button("Cheer: Celebrate"));
    await desktop.p.getByRole("img", { name: "Celebrate × 1" }).waitFor();
    await both(desktop, phone);
    if (process.env.ROOM_SHOTS)
      for (const [x, label] of [
        [phone, "phone"],
        [desktop, "desktop"],
      ]) {
        await x.p.locator(".rooms").screenshot({
          path: process.env.ROOM_SHOTS + "/spectator-" + label + ".png",
          style: ".wgaHeader{visibility:hidden!important}",
        });
      }
    for (const x of [host, guest])
      await link(x, "View league standings and trophies →");
    await h.getByText(/Match recorded/i).waitFor();
    await confirm("Close match room");
    for (const x of viewers) await x.p.getByText(/closed or expired/).waitFor();
    console.log(
      "PASS desktop and mobile spectators, live scores, late entry, reload, reactions, two rounds, podium, closure and no saved player seats",
    );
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
    assert.equal(await h.locator(".leagueAward").count(), 0);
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
      const p = x.p;
      await p.getByText(announcement, { exact: true }).waitFor();
      assert.deepEqual(await p.locator(".statStrip.duel b").allTextContents(), [
        "1",
        "0",
        "0",
      ]);
      assert.deepEqual(
        await p.locator(".statStrip:not(.duel) b").allTextContents(),
        ["1", "1"],
      );
      await p.getByLabel("Stats period").selectOption("1");
      await p.getByText("No ranked meetings in this period yet.").waitFor();
      await p.getByLabel("Stats period").selectOption("0");
      await p.getByLabel("Choose team").selectOption("1");
      assert.deepEqual(await p.locator(".statStrip.duel b").allTextContents(), [
        "0",
        "0",
        "1",
      ]);
      await p.getByLabel("Choose team").selectOption("0");
      const image = p.locator(".leagueAward img");
      await image.waitFor();
      const src = await image.evaluate(async (i) => {
        await i.decode();
        return [i.naturalWidth, i.naturalHeight, i.src];
      });
      assert.deepEqual(src.slice(0, 2), [1200, 900]);
      const download = p.waitForEvent("download");
      await x.hit(p.locator(".leagueAward a[download]"));
      const bytes = await require("node:fs/promises").readFile(
        await (await download).path(),
      );
      assert(bytes.equals(Buffer.from(src[2].split(",")[1], "base64")));
      if (process.env.ROOM_SHOTS)
        await require("node:fs/promises").writeFile(
          process.env.ROOM_SHOTS + "/champions-" + size + ".png",
          bytes,
        );
      await p.evaluate((phone) => {
        Object.defineProperty(navigator, "canShare", {
          configurable: true,
          value: () => phone,
        });
        Object.defineProperty(navigator, "share", {
          configurable: true,
          value: async ({ text, files }) => {
            window.sampleAward = [text, files[0].size, files[0].type];
          },
        });
      }, size === "phone");
      await hit(x, "Share certificate");
      if (size === "phone") {
        await p.getByText("Share menu closed.").waitFor();
        const [caption, len, mime] = await p.evaluate(() => window.sampleAward);
        assert.equal(len, bytes.length);
        assert.equal(mime, "image/png");
        assert.match(caption, /Solar Lions won Sunset Cup Season 1/);
        assert(
          !caption.includes(new URL(url).hash.slice(1)) &&
            !caption.includes(announcement),
        );
      } else await p.getByText(/Download the PNG and attach/).waitFor();
      if (process.env.ROOM_SHOTS)
        await x.p.locator(".leagueColumns").screenshot({
          path: process.env.ROOM_SHOTS + "/league-" + size + ".png",
          style: ".wgaHeader {visibility:hidden!important}",
        });
    }
    assert.equal(await h.getByLabel("Banner pattern").inputValue(), "Rays");
    assert.equal(await h.getByLabel("Banner colour").inputValue(), "Galaxy");
    await confirm("Remove announcement");
    await h
      .getByText(announcement, { exact: true })
      .waitFor({ state: "hidden" });
    await hit(guest, "Refresh");
    await g
      .getByText(announcement, { exact: true })
      .waitFor({ state: "hidden" });
    await both(host, guest);
    console.log(
      "PASS team banners, announcement removal, reversed rivalry records, streaks, season selection, certificate PNG bytes, simulated file sharing and download fallback",
    );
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
