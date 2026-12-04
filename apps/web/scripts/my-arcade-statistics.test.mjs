import test from "node:test";
import assert from "node:assert/strict";
import {
  statistics,
  recordBest,
  clearBests,
  prefix,
  pausedKey,
} from "../public/games/_shared/arcade-statistics.mjs";
const games = ["brick-blaster", "word-dash", "swipe-racer"];
function memory(data = {}) {
  return {
    getItem: (k) => data[k] ?? null,
    setItem: (k, v) => (data[k] = v),
    removeItem: (k) => delete data[k],
  };
}
test("Distinct games and Passport missions survive repeat evidence without using launches", () => {
  const s = memory({ "wga.my-arcade.v1": '{"recent":["word-dash"]}' });
  assert.equal(statistics(s, games, [], []).played, 0);
  const t = statistics(
    s,
    games,
    ["word-dash", "word-dash", "unknown"],
    ["word-dash", "brick-blaster"],
  );
  assert.deepEqual([t.played, t.missions, t.records.length], [2, 1, 0]);
});
test("Keep each course time, campaign board and native best with units", () => {
  const s = memory({
    wga_harbour_duel_preview_best_1: "53.34",
    wga_frostline_pass_preview_best_1: "45.3",
    gg_brick_blaster_campaign_v1: '{"stars":[2,3],"best":[400,1200]}',
    "wga.word-dash.salvage.best": "300",
  });
  recordBest(s, "word-dash", 220);
  const t = statistics(s, games, [], []);
  assert.deepEqual(
    t.records.map((r) => [r.value, r.unit]),
    [
      [300, "pts"],
      [53.34, "s"],
      [45.3, "s"],
      [400, "pts"],
      [1200, "pts"],
    ],
  );
  assert.equal(t.boards, 2);
  assert.equal(t.played, 3);
});
test("Personal records retain first measurement, pause, and clear independently of saves", () => {
  const s = memory({ "wga.word-dash.salvage.best": "42" });
  for (const n of [10, 20, 5]) recordBest(s, "word-dash", n * 10, n);
  s.setItem(pausedKey, "1");
  recordBest(s, "word-dash", 900);
  const read = () => statistics(s, games, [], []);
  assert.equal(read().since, 10);
  assert.equal(read().records[0].value, 200);
  clearBests(s, games);
  assert.equal(read().records[0].value, 42);
  assert.equal(read().paused, true);
  assert.equal(read().tracked, 0);
});
test("Unavailable and malformed storage degrade safely", () => {
  for (const s of [
    null,
    {
      getItem() {
        throw Error("blocked");
      },
    },
    memory({
      [prefix + "word-dash"]: "{",
      gg_brick_blaster_campaign_v1: "null",
    }),
  ]) {
    recordBest(s, "word-dash", 0);
    recordBest(s, "word-dash", -1);
    assert.equal(statistics(s, games, [], []).played, 0);
  }
});
