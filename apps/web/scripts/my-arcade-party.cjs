const assert = require("node:assert/strict");
module.exports = async function party(a, b, both) {
  const click = (x, name) => x.hit(x.button(name));
  const finish = async (x) => {
    await click(x, "End round early");
    await click(x, "Confirm finish");
  };
  async function join(host, guest, format) {
    await click(host, format);
    await click(host, /Create room/);
    const code = await host.p.locator(".roomCode strong").textContent();
    await guest.p.getByLabel("Room code").fill(code);
    await click(guest, /Join room/);
    await guest.p.locator(".roomCode").waitFor();
  }
  const close = async (host, guest) => {
    await click(host, "Close room");
    await click(host, "Confirm close");
    await host.p.getByText("Room closed for everyone.").waitFor();
    await guest.p.getByText(/closed or expired/).waitFor();
  };
  const points = (x, n) =>
    x.p
      .locator('.partyTotals li[data-me="false"] strong')
      .filter({ hasText: new RegExp("^" + n + " pts$") })
      .waitFor();
  await join(a, b, /Teams$/);
  await click(b, "Switch to Sun");
  await a.p.getByText(/Put at least one friend/).waitFor();
  assert(await a.button("Start championship").isDisabled());
  await click(a, "Switch to Tide");
  await click(a, "Start championship");
  await b.play();
  await points(a, 10);
  await finish(a);
  await click(a, "Start next game");
  const f = a.p.frameLocator("#room-game");
  await f.locator("#btnStart").click();
  await f.locator("#btnLaunch").click();
  await points(b, 10);
  await b.p.reload({ waitUntil: "domcontentloaded" });
  await points(b, 10);
  assert.equal(
    await b.p.locator('.partyTotals li[data-me="true"] strong').innerText(),
    "10 pts",
  );
  await finish(a);
  await click(a, "Start next game");
  // The start button is in static HTML before its game script loads.
  // Observe the short alignment cue frequently before making a real drop.
  await a.p.bringToFront();
  await f.locator("#btnDrop").waitFor({ state: "attached" });
  const game = await (
    await a.p.locator("#room-game").elementHandle()
  ).contentFrame();
  await game.waitForLoadState("load");
  await f.locator("#btnStart").click();
  await game.waitForFunction(
    () =>
      /Close|Perfect/.test(
        document.querySelector("#precisionLabel")?.textContent || "",
      ),
    undefined,
    { polling: 25, timeout: 24000 },
  );
  await f.locator("#btnDrop").click();
  await points(b, 20);
  await finish(a);
  for (const [x, size] of [
    [a, "desktop"],
    [b, "phone"],
  ]) {
    await x.p.getByRole("heading", { name: "Team Tide wins!" }).waitFor();
    assert.deepEqual(
      await x.p.locator(".partySteps strong").allTextContents(),
      ["20 pts", "10 pts"],
    );
    await x.hit(x.p.getByText("Previous games", { exact: true }));
    await x.p
      .locator("details")
      .getByRole("heading", { name: "Brick Blaster" })
      .waitFor();
    if (process.env.ROOM_SHOTS)
      await x.p.locator(".roomGrid").screenshot({
        path: process.env.ROOM_SHOTS + "/party-" + size + ".png",
      });
  }
  await both(a, b);
  await click(a, "New championship");
  await b.button("Switch to Sun").waitFor();
  assert.equal(await b.p.locator(".partySteps").count(), 0);
  await close(a, b);
  console.log(
    "PASS teams, balance, rotation, real scores in three games, reload, totals, history, podium and reset",
  );
  await join(b, a, /Party$/);
  await click(b, "Start championship");
  await a.play();
  await points(b, 10);
  await finish(b);
  await click(b, "Finish championship early");
  await click(b, "Confirm finish championship");
  for (const x of [a, b])
    await x.p.getByRole("heading", { name: "Mint Fox wins!" }).waitFor();
  await both(a, b);
  await close(b, a);
  console.log("PASS mobile host, individual points, early podium and cleanup");
};
