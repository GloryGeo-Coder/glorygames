import test from "node:test";
import { Encore } from "../public/games/kasi-quest-2/encore.mjs";
import { Market } from "../public/games/kasi-quest-2/market.mjs";
import { Broadcast } from "../public/games/kasi-quest-2/broadcast.mjs";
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
test("running through the flag saves stage entry once, only after three checks", () => {
  for (let pads = 0; pads <= 3; pads++) {
    const s = store(),
      p = { ...fresh(), met: true, pads },
      events = [];
    const g = new Level(p, (k) => {
      events.push(k);
      if (k === "save") save(s, p);
    });
    g.x = 23;
    for (let i = 0; i < 90; i++) g.update(1 / 120, 1);
    assert.equal(
      events.filter((k) => k === "stage").length,
      Number(pads === 3),
    );
    assert.equal(new Level(load(s).p, () => {}).fight, pads === 3);
  }
});
test("manual entry still works and passing the flag after victory never starts a replay", () => {
  const g = new Level({ ...fresh(), met: true, pads: 3 }, () => {});
  g.x = 23;
  g.use();
  assert(g.fight);
  const h = new Level({ ...active(), round: 3 }, () => {});
  h.x = 23;
  for (let i = 0; i < 120; i++) h.update(1 / 120, 1);
  assert(h.won && h.x > 24);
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

import { Crossing, startDash } from "../public/games/kasi-quest-2/crossing.mjs";
import { freshWest } from "../public/games/kasi-quest-2/progress.mjs";
const cleared = () => ({ ...active(), round: 3 });
const unlocked = () => ({
  ...cleared(),
  west: { bits: 3, stage: 4, poster: false, area: "west" },
});
test("only a saved West shortcut unlocks Encore, even without posters", () => {
  const p = unlocked();
  assert(valid(p));
  assert.throws(() => new Encore(cleared(), () => {}));
  const g = new Encore(p, () => {});
  assert(valid(p));
  assert.equal(g.context(), "Cue Guard");
  for (const bad of [
    { keys: 4 },
    { keys: 0.5 },
    { pin: true },
    { active: 0 },
    { extra: true },
  ])
    assert(!valid({ ...p, encore: { ...p.encore, ...bad } }));
  assert(!valid({ ...p, west: { ...p.west, stage: 3 } }));
});
const pinSave = () => ({
  ...unlocked(),
  encore: { keys: 3, pin: true, active: true },
});
const roofSave = () => ({
  ...pinSave(),
  market: { parked: 3, locks: 3, clean: false, active: true },
  encore: { keys: 3, pin: true, active: false },
});
function aim(g) {
  for (const [x, count] of [
    [-4.6, 3],
    [4.6, 2],
    [0, 1],
  ]) {
    g.x = x;
    for (let i = 0; i < count; i++) g.use();
  }
}
function tick(g, seconds) {
  for (let i = 0; i < Math.ceil(seconds * 120); i++) g.update(1 / 120, 0);
}
test("only a complete market unlocks the roof, and invalid pass or checkpoint data is rejected", () => {
  assert.throws(() => new Broadcast(pinSave(), () => {}));
  const p = roofSave();
  assert(valid(p));
  new Broadcast(p, () => {});
  assert(valid(p));
  for (const bad of [
    { left: -1 },
    { right: 1.5 },
    { tuned: 1 },
    { live: true },
    { star: true },
    { linked: true },
    { extra: 0 },
    { tuned: 7 },
  ]) {
    assert(!valid({ ...p, roof: { ...p.roof, ...bad } }));
  }
  assert(!valid({ ...p, market: { ...p.market, active: true } }));
  assert(!valid({ ...p, market: { ...p.market, locks: 2 } }));
});
test("wrong angles cannot link, the hint survives reopening and only costs the optional star", () => {
  const p = roofSave(),
    g = new Broadcast(p, () => {});
  g.x = 0;
  g.use();
  assert(!g.fight);
  g.hint();
  const h = new Broadcast(p, () => {});
  assert.match(h.objective(), /Turn 3 more/);
  aim(h);
  assert(h.fight);
  assert(!h.r.star);
  assert(valid(p));
});
test("only grounded cover protects the runner, assist extends time and late tuning closes", () => {
  const g = new Broadcast(roofSave(), () => {});
  aim(g);
  g.assist = true;
  g.x = g.shield;
  tick(g, g.wait + 0.1);
  assert(!g.sweeping);
  g.assist = false;
  g.clock = g.wait + g.duration * 0.78;
  g.y = 1;
  g.on = false;
  tick(g, 0.06);
  assert.equal(g.hp, 2);
  g.spawn();
  tick(g, g.end + 0.1);
  assert(g.clear);
  g.x = g.target;
  tick(g, g.limit - g.clock + 0.05);
  g.use();
  assert.equal(g.r.tuned, 0);
});
test("all six tunes and the centre mic are required. A clean replay can earn a missed star", () => {
  const p = roofSave(),
    g = new Broadcast(p, () => {});
  for (const first of [true, false]) {
    if (first) g.hint();
    else {
      g.x = 4.6;
      g.use();
      assert(g.replay);
    }
    aim(g);
    for (let i = 1; i <= 3; i++) {
      g.x = g.target;
      g.use();
      assert.equal(g.round, i - 1);
      g.x = g.shield;
      tick(g, g.end + 0.05);
      assert(g.clear);
      g.x = g.target;
      for (let j = 0; j < i; j++) g.use();
      assert.equal(g.round, i);
    }
    assert(!g.won);
    g.x = 0;
    g.use();
    assert(g.won && p.roof.live);
    assert.equal(p.roof.star, !first);
    assert(valid(p));
  }
});
test("encrypted transfer, My Arcade, undo and older tabs retain rooftop tuning", async () => {
  const p = roofSave(),
    a = store(),
    b = store(),
    g = new Broadcast(p, () => {});
  aim(g);
  p.roof.tuned = 2;
  assert(save(a, p));
  assert(save(a, roofSave()));
  assert.deepEqual(load(a).p, p);
  const { file, code } = await seal(capture(a).values);
  apply(b, {}, await openFile(file, code), ["kasi-quest-2"]);
  assert.deepEqual(load(b).p, p);
  assert.match(readResumeCards(b)[0].detail, /2 of 6/);
  assert.match(readResumeCards(b)[0].title, /Rooftop Broadcast/);
  undo(b);
  assert.equal(readResumeCards(b).length, 0);
});
test("only a relay pin unlocks the market and malformed shortcuts are rejected", () => {
  assert.throws(() => new Market(unlocked(), () => {}));
  const p = pinSave();
  new Market(p, () => {});
  assert(valid(p));
  assert(!p.encore.active);
  for (const bad of [
    { locks: 1 },
    { parked: 4 },
    { clean: true },
    { active: 1 },
    { extra: true },
    { parked: 2.5 },
  ])
    assert(!valid({ ...p, market: { ...p.market, ...bad } }));
  assert(!valid({ ...p, encore: { ...p.encore, pin: false } }));
  assert(!valid({ ...p, encore: { ...p.encore, active: true } }));
});
test("the cart moves once, raises its roller and reopens at the next stall", () => {
  const p = pinSave(),
    g = new Market(p, () => {});
  g.use();
  g.use();
  for (let i = 0; i < 55; i++) g.update(1 / 120, 0);
  assert(g.cart(0) > -6 && g.cart(0) < -4);
  assert(g.surface(0).y > 1.1);
  assert.equal(g.m.parked, 1);
  const h = new Market(p, () => {});
  assert.equal(h.cart(0), -4);
  assert.equal(h.x, -1);
  assert.equal(h.context(), "Roll stall");
});
test("cloth retracts underfoot, assist slows it and locked roofs stay solid", () => {
  const p = pinSave();
  p.market = { active: true, parked: 3, locks: 1, clean: false };
  const g = new Market(p, () => {});
  g.clock = 1;
  assert.equal(g.extension(1), 1);
  g.x = 1;
  g.y = 2.4;
  g.floor = 1;
  g.assist = true;
  for (let i = 0; i < 360; i++) g.update(1 / 120, 0);
  assert.equal(g.context(), "Release 2");
  assert.equal(g.extension(0), 1);
  for (let i = 0; i < 480; i++) g.update(1 / 120, 0);
  assert.equal(g.hp, 2);
  assert.equal(g.floor, 0);
  assert.equal(g.round, 1);
});
test("a stale pre-market save cannot remove citrus trim or clean climb", () => {
  const a = store(),
    p = pinSave();
  p.encore.active = false;
  p.market = { active: true, parked: 3, locks: 3, clean: true };
  assert(save(a, p));
  assert(save(a, pinSave()));
  assert.deepEqual(load(a).p, p);
  assert.match(readResumeCards(a)[0].detail, /Clean climb/);
});
test("encrypted guest transfer and undo preserve the exact market checkpoint", async () => {
  const a = store(),
    b = store(),
    p = pinSave();
  p.encore.active = false;
  p.market = { active: true, parked: 3, locks: 2, clean: false };
  assert(save(a, p));
  const { file, code } = await seal(capture(a).values);
  apply(b, {}, await openFile(file, code), ["kasi-quest-2"]);
  assert.match(readResumeCards(b)[0].detail, /2 of 3 catches/);
  const g = new Market(load(b).p, () => {});
  assert.equal(g.x, 1);
  assert.equal(g.y, 2.4);
  assert(!g.continuous);
  undo(b);
  assert.equal(readResumeCards(b).length, 0);
});
test("walking through gold, early crossings and expired openings cannot earn keys", () => {
  const g = new Encore(unlocked(), () => {});
  g.use();
  g.x = -0.74;
  g.update(1 / 120, 1);
  assert(g.x < 0);
  g.phase = "gold";
  g.x = -0.01;
  g.vx = 5;
  g.update(1 / 120, 1);
  assert.equal(g.hp, 2);
  g.phase = "gold";
  g.clock = g.limit;
  g.update(1 / 120, 0);
  assert.equal(g.hp, 1);
  assert.equal(g.e.keys, 0);
  assert.equal(g.context(), "Cue Guard");
});
test("assist lengthens timing without awarding a key, and a hit preserves the last key", () => {
  const p = unlocked();
  p.encore = { active: true, keys: 1, pin: false };
  const g = new Encore(p, () => {});
  g.assist = true;
  g.use();
  for (let i = 0; i < 120; i++) g.update(1 / 120, 0);
  assert(g.clock < 0);
  for (let i = 0; i < 400; i++) g.update(1 / 120, 0);
  assert.equal(g.hp, 2);
  assert.equal(g.e.keys, 1);
  assert.equal(g.x, 4);
});
test("older tabs retain the pin, encrypted transfer restores the Encore card and undo works", async () => {
  const a = store(),
    b = store(),
    p = unlocked();
  p.encore = { active: true, keys: 3, pin: true };
  assert(save(a, p));
  assert(save(a, unlocked()));
  assert(save(a, { ...p, encore: { active: true, keys: 1, pin: false } }));
  assert.deepEqual(load(a).p, p);
  const { file, code } = await seal(capture(a).values);
  apply(b, {}, await openFile(file, code), ["kasi-quest-2"]);
  assert.deepEqual(load(b).p, p);
  assert.match(readResumeCards(b)[0].detail, /relay pin/);
  const g = new Encore(load(b).p, () => {});
  g.use();
  assert.equal(g.round, 0);
  assert(g.e.pin);
  undo(b);
  assert.equal(readResumeCards(b).length, 0);
});
const rail = () => ({
  ...cleared(),
  west: { bits: 3, stage: 1, poster: false, area: "west" },
});
test("legacy winners enter the workshop without losing their original progress", () => {
  assert.throws(() => new Crossing(active(), () => {}));
  const p = cleared(),
    events = [],
    g = new Level(p, (x) => events.push(x));
  assert(valid(p));
  g.x = 39;
  g.use();
  assert.deepEqual(events, ["workshop"]);
  const w = new Crossing(p, () => {});
  assert.deepEqual(p.west, freshWest());
  assert(!w.canDash);
  assert(!valid({ ...active(), west: freshWest() }));
  for (const bad of [
    { bits: 4 },
    { bits: 1, stage: 1 },
    { stage: 5 },
    { area: "west" },
    { poster: true },
    { area: "other" },
    { extra: 1 },
  ])
    assert(!valid({ ...p, west: { ...freshWest(), ...bad } }));
});
test("stale East and workshop saves preserve the advanced West checkpoint", () => {
  const s = store(),
    p = rail();
  p.west.stage = 3;
  p.west.poster = true;
  assert(save(s, p));
  assert(save(s, cleared()));
  assert(save(s, { ...cleared(), west: freshWest() }));
  assert.deepEqual(load(s).p, p);
});
test("transfer a saved brake, resume facing left, show Continue and undo", async () => {
  const a = store(),
    b = store(),
    p = rail();
  p.west.stage = 2;
  p.west.poster = true;
  save(a, p);
  const { file, code } = await seal(capture(a).values);
  apply(b, {}, await openFile(file, code), ["kasi-quest-2"]);
  assert.deepEqual(load(b).p, p);
  const g = new Crossing(load(b).p, () => {});
  assert.equal(g.face, -1);
  assert.equal(g.x, 29.5);
  const card = readResumeCards(b)[0];
  assert.match(card.detail, /1 of 2 brakes/);
  assert.match(card.title, /Missing Downbeat/);
  undo(b);
  assert.equal(readResumeCards(b).length, 0);
});
test("Air Dash requires an unlock and a jump, spends once and recharges on landing", () => {
  const events = [],
    g = new Crossing(cleared(), (x) => events.push(x));
  g.on = false;
  startDash(g);
  assert(!g.spent);
  g.w.bits = 3;
  g.on = true;
  startDash(g);
  assert(!g.spent);
  g.buffer = 0.14;
  for (let i = 0; i < 25; i++) g.update(1 / 120, 0);
  startDash(g);
  startDash(g);
  assert(g.spent);
  assert.equal(events.filter((x) => x === "dash").length, 1);
  for (let i = 0; i < 150; i++) g.update(1 / 120, 0);
  assert(g.on && !g.spent);
  assert(new Level(g.p, () => {}).canDash);
});
test("brakes require directional mid-dash crossings and assist extends both windows", () => {
  for (const stage of [1, 2]) {
    const p = rail();
    p.west.stage = stage;
    const g = new Crossing(p, () => {}),
      dir = stage === 1 ? 1 : -1;
    g.x = g.target;
    g.use();
    assert.equal(g.w.stage, stage);
    const original = g.period;
    g.assist = true;
    assert(g.period > original);
    g.on = false;
    g.y = 1;
    g.x = 25 - dir * 0.01;
    g.vx = dir * 5;
    g.update(1 / 120, dir);
    assert.equal(g.hp, 2);
    g.on = false;
    g.y = 1;
    g.x = 25 - dir * 0.01;
    g.face = dir;
    startDash(g);
    g.update(1 / 120, dir);
    assert(g.passed);
    g.on = true;
    g.x = g.target;
    g.y = 0;
    g.use();
    assert.equal(g.w.stage, stage + 1);
  }
});
