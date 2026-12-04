const assert = require("node:assert/strict");
module.exports = async function hall(base, guest, both, live = false) {
  const home = base + "/knockouts",
    hall = base + "/hall-of-fame";
  const click = (x, name) => x.hit(x.button(name));
  const confirm = async (x, name) => {
    x.p.once("dialog", (d) => d.accept());
    await click(x, name);
  };
  const a = await guest(false),
    b = await guest(true);
  for (const win of [a, b]) {
    const lose = win === a ? b : a,
      p = win.p,
      phone = win === b;
    let invite,
      claimed = false;
    const close = async () => {
      if (!invite) return;
      await p.goto("about:blank", {
        waitUntil: "domcontentloaded",
        timeout: 60000,
      });
      await p.goto(invite, { waitUntil: "domcontentloaded", timeout: 60000 });
      await confirm(win, "Close tournament");
      await p.getByText("Tournament closed for everyone.").waitFor();
      invite = null;
    };
    const clear = async () => {
      await p.goto("about:blank", {
        waitUntil: "domcontentloaded",
        timeout: 60000,
      });
      await p.goto(hall + "#mine", {
        waitUntil: "domcontentloaded",
        timeout: 60000,
      });
      await confirm(win, "Delete trophy");
      await p.getByText("Your first trophy awaits").waitFor();
      claimed = false;
    };
    try {
      p.setDefaultTimeout(35000);
      await p.goto(home, { waitUntil: "domcontentloaded", timeout: 60000 });
      await p.locator(".cupGrid button.primary:enabled").waitFor();
      await p
        .getByRole("combobox", { name: "Championship final", exact: true })
        .selectOption("word-dash");
      await click(win, "Create tournament");
      invite = await p.getByLabel("Player invite link").inputValue();
      await lose.p.goto(invite, {
        waitUntil: "domcontentloaded",
        timeout: 60000,
      });
      await click(lose, "Join tournament");
      await p.getByText(/Lobby · 2 \/ 8 players/i).waitFor();
      await confirm(win, "Draw bracket");
      for (const x of [win, lose]) await click(x, "Ready to play");
      await p.locator('#room-game[title="Word Dash knockout match"]').waitFor();
      await win.play();
      await lose.p
        .locator(".versus strong")
        .filter({ hasText: /[1-9]/ })
        .waitFor();
      for (const x of [win, lose]) await confirm(x, "Lock my score");
      await lose.p.locator(".champion").waitFor();
      assert.equal(await lose.button("Collect my trophy").count(), 0);
      await click(win, "Collect my trophy");
      const link = p.getByRole("link", { name: /Open my cabinet/ });
      await link.waitFor();
      claimed = true;
      await win.hit(link);
      await p.getByText("Cup Champion", { exact: true }).waitFor();
      await close();
      if (phone) await p.setViewportSize({ width: 320, height: 700 });
      await p.goto(hall + "#mine", {
        waitUntil: "domcontentloaded",
        timeout: 60000,
      });
      await p.reload({ waitUntil: "domcontentloaded" });
      await p.locator(".hfRecord").waitFor();
      assert.equal(await p.locator(".hfRecord").count(), 1);
      assert.equal(await p.locator(".hfShelf .earned").count(), 1);
      await win.button("Publish win").waitFor();
      await click(win, "View certificate");
      const img = p.locator(".hfCert img");
      await img.waitFor();
      assert.deepEqual(
        await img.evaluate(async (el) => {
          await el.decode();
          return [el.naturalWidth, el.naturalHeight];
        }),
        [1440, 960],
      );
      const down = p.waitForEvent("download");
      await win.hit(p.getByRole("link", { name: "Download PNG" }));
      const file = await down;
      assert.match(
        file.suggestedFilename(),
        /^WebGameArena-[0-9a-f]{12}\.png$/,
      );
      assert.equal(await file.failure(), null);
      if (process.env.ROOM_SHOTS) {
        const path =
          process.env.ROOM_SHOTS + "/hall-" + (phone ? "phone" : "desktop");
        await file.saveAs(path + ".png");
        await p.locator(".hall").screenshot({
          path: path + "-cabinet.png",
          style: ".wgaHeader{visibility:hidden!important}",
        });
      }
      await lose.p.goto(hall, {
        waitUntil: "domcontentloaded",
        timeout: 60000,
      });
      await lose.p
        .getByRole("heading", { name: "All-time leaderboard", exact: true })
        .waitFor();
      await both(a, b);
      assert(
        await p
          .locator(".hfCabinet")
          .evaluate((el) => parseInt(getComputedStyle(el).paddingLeft) >= 15),
      );
      if (!live) {
        await p.evaluate(() => {
          Object.defineProperty(navigator, "canShare", {
            configurable: true,
            value: () => true,
          });
          Object.defineProperty(navigator, "share", {
            configurable: true,
            value: async (data) => {
              window.received = data.files.map((f) => f.type);
            },
          });
        });
        await click(win, "Hide certificate");
        await click(win, "View certificate");
        await click(win, "Share certificate");
        assert.deepEqual(await p.evaluate(() => window.received), [
          "image/png",
        ]);
        await confirm(win, "Publish win");
        await win.button("Make private").waitFor();
        await click(lose, "Refresh");
        await lose.p.locator(".hfRank").waitFor();
        await lose.hit(
          lose.p.getByRole("link", { name: "Championship history" }),
        );
        await lose.p.locator(".hfRecord").waitFor();
        await both(a, b);
        await click(win, "Make private");
        await win.button("Publish win").waitFor();
        await click(lose, "Refresh");
        await lose.p
          .getByText("The first public champion could be you")
          .waitFor();
      }
      await clear();
      console.log(
        "PASS",
        phone ? "mobile" : "desktop",
        "real win, private trophy after closure, title, certificate download, cleanup",
        live ? "private only" : "plus share handoff and listing/removal",
      );
    } finally {
      try {
        await close();
      } finally {
        if (claimed) await clear();
      }
    }
  }
};
