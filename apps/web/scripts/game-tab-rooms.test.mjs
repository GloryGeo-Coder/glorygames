import "./party-cases.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { change } from "../rooms/state.mjs";
import {
  clock,
  codeOf,
  validCode,
  phase,
  life,
  duration,
  games,
} from "../src/lib/rooms.mjs";
test("room codes, six games and server clock boundaries", () => {
  assert(validCode(codeOf("abcde-fghjk")));
  assert(!validCode("123"));
  assert.equal(Object.keys(games).length, 6);
  assert.equal(clock(59999), "1:00");
  const r = change(
    null,
    "a",
    { action: "create", slug: "word-dash" },
    100,
  ).room;
  assert.equal(phase(r, 100), "lobby");
  assert.equal(phase(r, 100 + life), "expired");
  assert.equal(change(r, "a", { action: "start", round: 1 }, 101).status, 409);
  assert.equal(change(r, "a", { action: "sync" }, 100 + life).status, 404);
});
test("seats, ties, deadlines, host controls and rematches", () => {
  let r = null;
  function send(
    key,
    action,
    now = 500,
    score = 0,
    round = 1,
    slug = "word-dash",
  ) {
    const result = change(r, key, { action, score, round, slug }, now);
    if (result.room) r = result.room;
    return result;
  }
  send("a", "create");
  for (const key of "bcdefgh") send(key, "join");
  assert.equal(send("i", "join").status, 409);
  assert.equal(send("b", "join").view.me, 1);
  for (const action of ["start", "finish", "rematch", "close"])
    assert.equal(send("b", action).status, 403);
  assert.equal(send("a", "start").view.start, 3500);
  assert.equal(send("b", "score", 3499, 80).status, 409);
  assert.equal(send("b", "score", 3500, 80, 1, "stack-tower").status, 409);
  assert.equal(send("b", "score", 3500, 1.2).status, 400);
  send("a", "score", 3500, 90);
  send("b", "score", 3600, 90);
  send("c", "score", 3700, 20);
  const scores = send("a", "score", 3800, 10).view.players;
  assert.deepEqual(
    scores.slice(0, 4).map((x) => x.rank),
    [1, 1, 3, 0],
  );
  assert.equal(send("a", "score", 3500 + duration, 100).status, 409);
  assert.equal(phase(r, 3500 + duration), "final");
  send("b", "leave", 400000);
  assert.equal(send("a", "sync", 400000).view.players[1].left, true);
  const next = send("a", "rematch", 400000).view;
  assert.equal(next.round, 2);
  assert.equal(next.players.length, 7);
  assert(next.players.every((p) => !p.score));
  send("a", "start", 401000, 0, 2);
  assert.equal(send("c", "score", 405000, 999, 1).status, 409);
  assert.equal(send("a", "finish", 406000, 0, 2).view.end, 406000);
  assert(send("a", "close").remove);
});
