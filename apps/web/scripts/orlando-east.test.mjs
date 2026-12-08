import test from "node:test";
import assert from "node:assert/strict";
import {
  fresh,
  valid,
  key,
  load,
  save,
} from "../public/games/kasi-quest-2/progress.mjs";
import { Level } from "../public/games/kasi-quest-2/level.mjs";
import { readResumeCards, isResumeKey } from "../src/lib/resumeCards.mjs";
import {
  capture,
  apply,
  undo,
  seal,
  openFile,
} from "../src/lib/guestTransfer.mjs";
function store() {
  const m = new Map();
  return {
    get length() {
      return m.size;
    },
    key: (i) => [...m.keys()][i],
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => m.set(k, v),
    removeItem: (k) => m.delete(k),
  };
}
const active = () => ({
  ...fresh(),
  met: true,
  pads: 3,
  arena: true,
  round: 1,
});
test("new guests get no false Continue card", () => {
  assert.equal(readResumeCards(store()).length, 0);
  assert(isResumeKey(key));
});
test("reject impossible progress, unrelated keys and malformed saves", () => {
  for (const bad of [
    { round: 1 },
    { arena: true },
    { poster: true },
    { pads: 4 },
    { v: 9 },
    { email: "x" },
    { round: 1.5 },
  ])
    assert(!valid({ ...fresh(), ...bad }));
  const s = store();
  s.setItem(key, "broken");
  assert(load(s).blocked);
  assert(!save(s, active()));
  assert.equal(s.getItem(key), "broken");
  assert.deepEqual(capture(s).skipped, ["Kasi Quest 2"]);
});
test("storage refusal is visible to caller", () => {
  assert(
    !save(
      {
        getItem() {
          throw Error();
        },
      },
      active(),
    ),
  );
});
test("a stale tab cannot erase victory or poster", () => {
  const s = store();
  save(s, { ...active(), round: 3, shade: true, poster: true });
  save(s, active());
  let p = load(s).p;
  assert.equal(p.round, 3);
  assert(p.poster);
  assert.match(readResumeCards(s)[0].detail, /cleared/);
});
test("encrypted guest transfer, My Arcade card and undo", async () => {
  let a = store(),
    b = store();
  save(a, active());
  let { file, code } = await seal(capture(a).values),
    values = await openFile(file, code);
  apply(b, {}, values, ["kasi-quest-2"]);
  assert.deepEqual(load(b).p, active());
  let card = readResumeCards(b)[0];
  assert.match(card.detail, /1 of 3/);
  assert.equal(card.href, "/games/kasi-quest-2/index.html?resume=1");
  undo(b);
  assert.equal(readResumeCards(b).length, 0);
});
test("stage entry needs all checks and cannot skip a round by camping", () => {
  const g = new Level(fresh(), () => {});
  g.x = 24;
  g.use();
  assert(!g.fight);
  const h = new Level(active(), () => {});
  h.x = 31.3;
  for (let i = 0; i < 2400; i++) h.update(1 / 120, 0);
  assert(h.failed);
  assert.equal(h.round, 1);
  h.spawn();
  assert.equal(h.hp, 3);
  assert.equal(h.round, 1);
  assert.equal(h.wave, null);
});
test("replay keeps workshop access across reopen", () => {
  const p = { ...active(), round: 3 },
    g = new Level(p, () => {});
  g.x = 24;
  g.use();
  assert(g.fight);
  assert.equal(g.round, 0);
  assert(new Level(p, () => {}).won);
});
test("a missed clean crossing can be earned on return", () => {
  const s = store(),
    p = { ...active(), round: 3, clean: false };
  save(s, p);
  const g = new Level(p, (k) => {
    if (k === "save") save(s, p);
  });
  g.x = 12;
  g.y = 1.25;
  g.use();
  g.x = 20;
  g.y = 2.25;
  g.update(1 / 120, 0);
  assert(load(s).p.clean);
});
