import test from "node:test";
import assert from "node:assert/strict";
import { change } from "../rooms/state.mjs";
import { phase, games } from "../src/lib/rooms.mjs";
import { rotation } from "../src/lib/party.mjs";

function fixture(mode = "teams", count = 3, options = {}) {
  let room,
    now = 100;
  function call(key, action, extra = {}) {
    const result = change(
      room,
      key,
      { slug: room?.slug ?? "word-dash", round: room?.round, action, ...extra },
      now,
    );
    if (result.room) room = result.room;
    return result;
  }
  function ok(key, action, extra) {
    const r = call(key, action, extra);
    assert.equal(r.status, 200, r.error);
    return r.view;
  }
  ok("a", "create", { mode, count, ...options });
  ok("b", "join");
  return {
    call,
    ok,
    time: (t) => {
      now = t;
    },
    view: () => ok("a", "sync"),
  };
}
test("custom games, durations and names survive reconnect and rematch", () => {
  for (const seconds of [60, 120, 180, 300]) {
    const order = ["word-dash", "fruit-slice"],
      labels = ["Wild Owls", "Solar Sharks"];
    const { ok, time, view } = fixture("teams", 2, { order, labels, seconds });
    let r = ok("a", "start");
    assert.equal(r.end - r.start, seconds * 1000);
    time(r.end);
    r = ok("a", "next");
    assert.equal(r.slug, order[1]);
    assert.equal(r.end - r.start, seconds * 1000);
    assert.deepEqual(ok("b", "join").party.labels, labels);
    time(r.end);
    r = ok("a", "rematch");
    assert.deepEqual(r.party.order, order);
    assert.equal(view().party.seconds, seconds);
    assert.equal(r.slug, order[0]);
  }
});
test("reject duplicate or unknown games, arbitrary names, identical teams and unsupported times", () => {
  const body = {
    action: "create",
    mode: "teams",
    slug: "word-dash",
    order: ["word-dash", "brick-blaster"],
  };
  for (const extra of [
    { order: ["word-dash"] },
    { order: ["word-dash", "word-dash"] },
    { order: ["word-dash", "missing"] },
    { labels: ["Sun", "Sun"] },
    { labels: ["My email", "Tide"] },
    { seconds: 0 },
    { seconds: 301 },
    { seconds: "60" },
  ]) {
    assert.equal(change(null, "a", { ...body, ...extra }, 1).status, 400);
  }
});
test("ready is per seat, advisory, and resets on team switch and every start", () => {
  const { ok, call, time, view } = fixture();
  const ready = () => view().players.map((p) => p.ready);
  ok("b", "ready", { ready: true });
  assert.deepEqual(ready(), [false, true]);
  ok("b", "switch");
  assert.deepEqual(ready(), [false, false]);
  ok("b", "switch");
  ok("a", "ready", { ready: true });
  const r = ok("a", "start");
  assert.deepEqual(ready(), [false, false]);
  assert.equal(call("b", "ready", { ready: true }).status, 409);
  time(r.end);
  ok("b", "ready", { ready: true });
  assert.deepEqual(ready(), [false, true]);
  ok("a", "next");
  assert.deepEqual(ready(), [false, false]);
});
test("all starting games rotate once, including wraparound", () => {
  for (const slug of Object.keys(games)) {
    const order = rotation(slug, 6);
    assert.equal(order[0], slug);
    assert.deepEqual(new Set(order), new Set(Object.keys(games)));
  }
  assert.equal(
    change(
      null,
      "a",
      { action: "create", slug: "word-dash", mode: "teams", count: 9 },
      0,
    ).status,
    400,
  );
});
test("teams balance before the start, freeze afterwards and count ties and absences fairly", () => {
  const { call, ok, time, view } = fixture();
  ok("b", "switch");
  assert.equal(call("a", "start").status, 409);
  ok("b", "switch");
  ok("c", "join");
  ok("a", "start");
  time(4000);
  assert.equal(call("b", "switch").status, 409);
  assert.equal(call("d", "join").status, 409);
  ok("a", "score", { score: 9999 });
  ok("b", "score", { score: 9999 });
  assert.deepEqual(
    view().party.totals.map((p) => p.points),
    [10, 10, 0],
  );
  assert.deepEqual(
    view().party.sides.map((p) => [p.id, p.points]),
    [
      [1, 10],
      [0, 5],
    ],
  );
  ok("c", "leave");
  ok("a", "finish");
  assert.equal(call("b", "next").status, 403);
  assert.equal(call("a", "rematch").status, 409);
  const r = ok("a", "next");
  assert.equal(r.slug, "brick-blaster");
  assert.equal(r.party.sides[1].size, 2);
  assert.deepEqual(view().party.history, [{ 0: 10, 1: 10, 2: 0 }]);
  assert.equal(call("a", "next", { round: 1 }).status, 409);
  time(8000);
  assert.equal(call("a", "score", { round: 1, score: 10 }).status, 409);
  ok("a", "score", { score: 1 });
  ok("a", "finish");
  ok("a", "endParty");
  assert.deepEqual(
    view().party.sides.map((p) => p.rank),
    [1, 1],
  );
  assert.equal(call("a", "next").status, 409);
  const reset = ok("a", "rematch");
  assert.equal(reset.players.length, 2);
  assert.deepEqual(reset.party.history, []);
  assert.ok(reset.party.totals.every((p) => !p.points));
  assert.equal(reset.slug, "stack-tower");
});
test("six timed games use placement, retain previous results and cannot double award", () => {
  const { call, ok, time, view } = fixture("solo", 6);
  let r = ok("a", "start");
  const played = [];
  for (let i = 0; i < 6; i++) {
    played.push(r.slug);
    time(r.start);
    ok("a", "score", { score: i % 2 ? 1 : 999999 });
    ok("b", "score", { score: i % 2 ? 2 : 10 });
    time(r.end);
    assert.equal(phase(r, r.end), "final");
    assert.equal(call("b", "score", { score: 9999999 }).status, 409);
    const final = view().party;
    assert.deepEqual(ok("b", "join").party, final);
    assert.equal(
      final.totals.reduce((sum, t) => sum + t.points, 0),
      18 * (i + 1),
    );
    if (i < 5) r = ok("a", "next");
  }
  assert.equal(new Set(played).size, 6);
  assert.deepEqual(
    view().party.totals.map((t) => [t.rank, t.points]),
    [
      [1, 54],
      [1, 54],
    ],
  );
  assert.equal(call("a", "next").status, 409);
  assert.equal(ok("a", "rematch").party.history.length, 0);
});
test("no podium winner without points, and no next game past room expiry", () => {
  const { call, ok, time, view } = fixture();
  const r = ok("a", "start");
  time(r.expires - 30000);
  assert.equal(call("a", "next").status, 409);
  ok("a", "endParty");
  assert.ok(view().party.sides.every((s) => s.rank === 0));
  assert.equal(call("a", "start").status, 409);
});
