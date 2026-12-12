const test = require("node:test");
const assert = require("node:assert/strict");
const { boot } = require("./helpers/brick-runtime.cjs");
const missionBreak = require("./h5/brick-mission-break.cjs");

// Use Brick Blaster's real results panel, local save and next-mission action.
// Only the provider callbacks are simulated.
function clearedBoard() {
  const r = boot();
  r.probe.selectMission(0);
  r.probe.startGame();
  r.probe.finishMission();
  const action = r.elements.get("btnStart");
  assert.equal(action.textContent, "Next Mission");
  const saved = new Map(r.saved);
  assert.equal(boot({ saved }).probe.progress.unlocked, 2);
  let advances = 0;
  let holds = 0;
  return {
    prepare(requestBreak, eligible = true, waitMs) {
      return missionBreak({ requestBreak, eligible, waitMs,
        stopSoundAndInput() { holds++; r.probe.stopSounds(); r.probe.resetInput(); },
        openNextMission() { advances++; action.click(); },
      });
    },
    verify(expectedHolds) {
      assert.equal(holds, expectedHolds);
      assert.equal(advances, 1);
      assert.equal(action.textContent, "Start Mission");
      assert.equal(r.probe.state.running, false);
      assert.deepEqual(r.saved, saved);
    },
  };
}
test("a saved board survives a break, a double tap and duplicate completion", () => {
  const board = clearedBoard();
  let ad;
  const next = board.prepare(options => { ad = options; });
  next(); next();
  assert.equal(ad.type, "next");
  ad.beforeAd(); ad.afterAd(); ad.adBreakDone();
  board.verify(1);
});
test("excluded context, missing script, no fill and provider error all open the next briefing", () => {
  let excludedRequests = 0;
  for (const [provider, eligible] of [[() => { excludedRequests++; }, false], [undefined, true], [ad => ad.adBreakDone(), true], [() => { throw Error("offline"); }, true]]) {
    const board = clearedBoard();
    board.prepare(provider, eligible)();
    board.verify(0);
  }
  assert.equal(excludedRequests, 0);
});
test("an unresponsive provider times out and late callbacks cannot change the board", async () => {
  const board = clearedBoard();
  let ad;
  board.prepare(options => { ad = options; }, true, 5)();
  await new Promise(resolve => setTimeout(resolve, 20));
  ad.beforeAd(); ad.afterAd(); ad.adBreakDone();
  board.verify(0);
});
