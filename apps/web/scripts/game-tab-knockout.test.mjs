import test from "node:test";
import assert from "node:assert/strict";
import { cupChange } from "../rooms/knockout.mjs";
import {
  cupLife,
  firstStage,
  isCup,
  isAudience,
  status,
} from "../src/lib/knockout.mjs";
const lineup = ["word-dash", "brick-blaster", "fruit-slice"];
function harness(n) {
  let state,
    t = 1000;
  function call(id, action, b = {}) {
    const r = cupChange(state, "seat-" + id, { action, ...b }, t, () => 0.5);
    if (r.dirty) state = structuredClone(r.state);
    if (r.remove) state = null;
    return r.value ?? r;
  }
  function ok(...args) {
    const v = call(...args);
    assert(!v.error, v.error);
    return v;
  }
  ok(0, "cupCreate", { lineup, seconds: 60 });
  for (let i = 1; i < n; i++) ok(i, "cupJoin");
  const read = () => ok(0, "cupRead");
  const draw = () => ok(0, "cupDraw", { revision: read().revision });
  const play = (m, i, a, b = {}) =>
    call(m.pair[i], a, {
      id: m.id,
      attempt: m.attempt,
      slug: lineup[m.stage],
      ...b,
    });
  function start(m) {
    for (let i = 0; i < 2; i++)
      assert(!play(m, i, "cupReady", { ready: true }).error);
  }
  return { call, ok, read, draw, play, start, advance: (ms) => (t += ms) };
}
for (let size = 2; size <= 8; size++)
  test(
    "complete " +
      size +
      "-player draw, automatic byes, parallel rounds and one champion",
    () => {
      const h = harness(size),
        c = h.draw();
      assert.equal(c.matches[0].stage, firstStage(size));
      const opening = c.matches.filter((m) => m.stage === firstStage(size));
      assert.equal(
        new Set(opening.flatMap((m) => m.pair).filter((x) => x !== null)).size,
        size,
      );
      assert.equal(
        opening.filter((m) => m.reason === "bye").length,
        opening.length * 2 - size,
      );
      let played = 0;
      for (let stage = firstStage(size); stage < 3; stage++) {
        const matches = h
          .read()
          .matches.filter((m) => m.stage === stage && m.winner === null);
        for (const m of matches) {
          assert(!m.pair.includes(null));
          h.start(m);
        }
        h.advance(3000);
        for (const m of matches) {
          assert.equal(status(h.read().matches[m.id], h.read().now), "Live");
          h.play(m, 0, "cupLock", { score: 4 });
          h.play(m, 1, "cupLock", { score: 10 });
          assert.equal(h.read().matches[m.id].winner, m.pair[1]);
          played++;
        }
      }
      assert.equal(played, size - 1);
      assert.equal(h.read().champion, h.read().matches.at(-1).pair[1]);
    },
  );
test("clock, best score, locked scores and stale replay actions", () => {
  const h = harness(2),
    m = h.draw().matches[0];
  h.start(m);
  assert.equal(h.play(m, 0, "cupScore", { score: 2 }).status, 409);
  h.advance(3000);
  h.play(m, 0, "cupScore", { score: 10 });
  h.play(m, 0, "cupLock", { score: 4 });
  assert.equal(h.play(m, 0, "cupScore", { score: 15 }).status, 409);
  h.play(m, 1, "cupScore", { score: 10 });
  h.advance(60000);
  const replay = h.read().matches[0];
  assert.equal(replay.tied, 10);
  assert.equal(replay.attempt, 2);
  assert.deepEqual(replay.scores, [0, 0]);
  assert.equal(h.play(m, 1, "cupReady", { ready: true }).status, 409);
  h.start(replay);
  h.advance(3000);
  h.play(replay, 1, "cupScore", { score: 2 });
  h.advance(60000);
  assert.equal(h.read().champion, replay.pair[1]);
});
test("a scoreless tie replays and a concession advances exactly once", () => {
  const h = harness(2),
    m = h.draw().matches[0];
  h.start(m);
  h.advance(63000);
  const replay = h.read().matches[0];
  assert.equal(replay.tied, 0);
  assert.equal(h.read().champion, null);
  h.play(replay, 0, "cupConcede");
  assert.equal(h.read().champion, replay.pair[1]);
  assert.equal(h.play(replay, 1, "cupConcede").status, 409);
});
test("walkover requires the same player waiting continuously for two minutes", () => {
  const h = harness(2),
    m = h.draw().matches[0];
  h.play(m, 0, "cupReady", { ready: true });
  const args = { id: 0, attempt: 1, since: 1000, absent: m.pair[1] };
  h.advance(119999);
  assert.equal(h.call(0, "cupWalkover", args).status, 409);
  h.play(m, 0, "cupReady", { ready: false });
  h.play(m, 0, "cupReady", { ready: true });
  h.advance(120000);
  assert.equal(h.call(0, "cupWalkover", args).status, 409);
  assert.equal(
    h.ok(0, "cupWalkover", { ...args, since: 120999 }).champion,
    m.pair[0],
  );
});
test("spectators follow without joining, cheer anonymously and leave no duplicate seat", () => {
  const h = harness(8);
  assert.equal(h.call(8, "cupJoin").status, 409);
  const v = h.ok(9, "cupCheer", { audience: true, emoji: "fire" });
  assert.equal(v.me, -1);
  assert.equal(v.count, 8);
  assert(!JSON.stringify(v).includes("seat-"));
  assert.equal(
    h.call(9, "cupCheer", { audience: true, emoji: "fire" }).status,
    429,
  );
  assert.equal(h.call(9, "cupJoin", { audience: true }).status, 403);
  h.draw();
  assert.equal(h.ok(1, "cupJoin").me, 1);
  h.advance(12000);
  assert.deepEqual(h.read().cheers, []);
});
test("entry closes with draw, stale roster rejected, fixed expiry and early closure", () => {
  const h = harness(3);
  assert.equal(h.call(0, "cupDraw", { revision: 2 }).status, 409);
  assert.equal(h.call(1, "cupDraw", { revision: 3 }).status, 409);
  h.draw();
  assert.equal(h.call(4, "cupJoin").status, 409);
  h.advance(cupLife);
  assert.equal(h.call(0, "cupRead").status, 404);
  const k = harness(2);
  assert(k.ok(0, "cupDelete").done);
  assert.equal(k.call(1, "cupRead").status, 404);
  assert(isCup("KABCDEFGHIJKLM".replace("I", "J")));
  assert(isAudience("V" + "a".repeat(64)));
});
