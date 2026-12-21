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

import {
  StreetRun,
  initRuns,
  total,
  unlocked as streetUnlocked,
} from "../public/games/kasi-quest-2/streets.mjs";
import drive from "./orlando-street-driver.cjs";
const allOpen = () => ({
  ...active(),
  round: 3,
  west: { bits: 3, stage: 4, poster: false, area: "west" },
  encore: { keys: 3, pin: true, active: false },
  market: { parked: 3, locks: 3, clean: false, active: true },
});
test("street saves respect mission locks, unique coin masks and malformed imports", () => {
  const p = fresh();
  assert.throws(() => new StreetRun(p, () => {}, 1));
  assert(!streetUnlocked(p, 4));
  new StreetRun(p, () => {}, 0);
  assert(valid(p));
  const e = p.runs.entries[0];
  e.coins[0] = 1024;
  assert(!valid(p));
  e.coins[0] = 3;
  e.tune[0] = 1;
  assert(!valid(p));
  e.tune[0] = 0;
  e.bots[2] = 2;
  assert(!valid(p));
  e.bots[2] = 0;
  p.runs.active = 4;
  assert(!valid(p));
});
test("stale tabs union distinct notes, bots and melody checkpoints", () => {
  const a = store(),
    p = fresh();
  new StreetRun(p, () => {}, 0);
  let e = p.runs.entries[0];
  e.coins[0] = 5;
  e.bots[0] = 7;
  e.tune[0] = 2;
  assert(save(a, p));
  e.coins[0] = 6;
  e.bots[0] = 1;
  e.tune[0] = 0;
  assert(save(a, p));
  const v = load(a).p;
  assert.equal(total(v), 3);
  const g = new StreetRun(v, () => {}, 0);
  assert.equal(g.keys, 2);
  assert.equal(g.mask, 7);
  assert(!g.clean);
});
test("street progress survives encrypted transfer, Continue, and undo", async () => {
  const a = store(),
    b = store(),
    p = allOpen();
  new StreetRun(p, () => {}, 4);
  p.runs.entries[4].coins[0] = 12;
  assert(save(a, p));
  const { file, code } = await seal(capture(a).values);
  apply(b, {}, await openFile(file, code), ["kasi-quest-2"]);
  assert.deepEqual(load(b).p, p);
  const card = readResumeCards(b)[0];
  assert.match(card.title, /Skyline Relay/);
  assert.match(card.detail, /2\/150/);
  undo(b);
  assert(!load(b).exists);
});
test("all 15 streets clear with movement, jump and Pulse alone, including the full pad sequences", async () => {
  const p = allOpen(),
    s = store();
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 3; j++) {
      let g = new StreetRun(
        p,
        (kind) => {
          if (kind === "save") assert(save(s, p));
        },
        i,
      );
      assert.equal(g.j, j);
      let acc = 0;
      const read = () => ({
        m: g.map,
        x: g.x,
        y: g.y,
        on: g.on,
        mask: g.mask,
        b: [0, 1, 2].map((n) => g.bot(n)),
        keys: g.keys,
        failed: g.failed,
        finished: g.finished,
      });
      await drive({
        read,
        step(d, jump, pulse) {
          if (jump) g.jump();
          if (pulse) g.pulse();
          acc += 0.08;
          while (acc >= 1 / 120) {
            g.update(1 / 120, d);
            acc -= 1 / 120;
          }
          return read();
        },
      });
      assert.equal(g.keys, 3);
      assert.equal(g.e.done, j + 1);
      assert(g.e.best[j] > 0);
      assert(save(s, p));
      assert(valid(load(s).p));
    }
  const replay = new StreetRun(p, () => {}, 3, 1);
  assert.equal(replay.mask, 0);
  assert.equal(replay.keys, 0);
  assert.equal(new StreetRun(p, () => {}, 3).j, 1);
});
test("collecting a note twice pays once, shields absorb contact and gaps still hurt", () => {
  const p = fresh(),
    g = new StreetRun(p, () => {}, 0);
  g.x = 3;
  g.update(0.01, 0);
  g.update(0.01, 0);
  assert.equal(total(p), 1);
  g.x = g.map.pickup[0];
  g.update(0.01, 0);
  assert.equal(g.shield, 1);
  g.hurt();
  assert.equal(g.hp, 3);
  assert(!g.shield);
  g.hurt(true);
  assert.equal(g.hp, 2);
  assert.equal(total(p), 1);
});
test("blue armour resists Pulse until open, cooldown blocks spam and the flag requires the melody", () => {
  const g = new StreetRun(allOpen(), () => {}, 2);
  g.clock = (2 * Math.PI - 1.8) / (1.53 + 0.26);
  g.x = g.bot(1).x;
  assert(g.bot(1).closed);
  g.pulse();
  assert.equal(g.mask, 0);
  g.clock = 0;
  assert(!g.bot(1).closed);
  g.pulse();
  assert.equal(g.mask, 0);
  g.cool = 0;
  g.pulse();
  assert.equal(g.mask, 2);
  g.x = g.map.end;
  g.mask = 7;
  g.update(0.01, 0);
  assert(!g.finished);
});
test("music collection unlocks wider range, faster recharge and a fourth heart", () => {
  const p = allOpen();
  p.runs = initRuns();
  for (const e of p.runs.entries.slice(0, 4)) {
    Object.assign(e, {
      done: 3,
      coins: [1023, 1023, 1023],
      bots: [7, 7, 7],
      tune: [3, 3, 3],
    });
  }
  assert(valid(p));
  const g = new StreetRun(p, () => {}, 4);
  assert.equal(total(p), 120);
  assert.equal(g.hp, 4);
  assert.equal(g.radius, 4.6);
  assert.equal(g.charge, 1.15);
});

// Try alternate jump timings across separate attempts. Only movement and Pulse can collect notes.
test("all 150 unique music coins are reachable across attempts", () => {
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 3; j++) {
      let seen = 0;
      for (let v = 0; v < 60 && seen !== 1023; v++) {
        const g = new StreetRun(
            {
              round: 3,
              west: { stage: 4 },
              encore: { pin: true },
              market: { locks: 3 },
            },
            () => {},
            i,
            j,
          ),
          m = g.map;
        function tick(d, jump) {
          if (jump) g.jump();
          if (
            !g.cool &&
            [0, 1, 2].some(
              (n) =>
                !(g.mask & (1 << n)) &&
                !g.bot(n).closed &&
                Math.hypot(g.x - g.bot(n).x, g.y + 0.85 - g.bot(n).y) < 3.3,
            )
          )
            g.pulse();
          for (let a = 0; a < 6; a++) g.update(1 / 120, d);
        }
        function go(x, jump = -1, twice = -1, land = true) {
          for (let k = 0; k < 100; k++) {
            let d = x - g.x;
            if (Math.abs(d) < 0.26 && (!land || g.on) && k > 0) return;
            tick(
              Math.abs(d) < 0.17 ? 0 : Math.sign(d),
              k === jump || k === twice,
            );
          }
          throw new RangeError("Missed landing");
        }
        try {
          go(3.8);
          go(6, 0);
          go(9.75);
          go(11 + m.gap, 0, 13);
          go(m.mid - 2);
          go(m.mid, 0);
          go(m.mid + 1.6);
          go(m.mid + 6, 0, v % 2 ? 7 : -1, false);
          for (let n = 0; n < Math.floor(v / 2) % 12; n++) tick(0, false);
          go(g.coin(6)[0], v % 4 === 3 ? 0 : -1);
          go(m.mid + 14, 0, 8);
          go(m.far - 7);
          go(m.far - 4, 0);
          go(m.far + 0.1, v % 3 === 0 ? 0 : -1, -1, false);
          go(m.far + m.gap - 1, 0, 6);
          go(m.lane - 12);
          go(m.lane - 8, 0, 8);
          go(m.lane - 5, 0, 7);
        } catch (e) {
          if (!(e instanceof RangeError) || e.message !== "Missed landing")
            throw e;
        }
        seen |= g.e.coins[j];
      }
      assert.equal(seen, 1023, "Every note is reachable on " + i + " / " + j);
    }
});

import {
  Alex,
  validAlex,
  freshAlex,
  balcony,
  bellX,
} from "../public/games/kasi-quest-2/alex.mjs";
function pass() {
  return {
    ...allOpen(),
    market: { parked: 3, locks: 3, active: false, clean: false },
    roof: {
      active: true,
      left: 3,
      right: 2,
      linked: true,
      hinted: false,
      star: true,
      tuned: 6,
      live: true,
    },
  };
}
test("Alexandra requires the live Orlando broadcast and rejects skipped checkpoints", () => {
  assert.throws(() => new Alex(allOpen(), () => {}));
  const p = pass();
  assert(valid(p));
  const g = new Alex(p, () => {});
  assert(valid(p));
  assert(!p.roof.active);
  assert(!validAlex({ ...freshAlex(), live: true }));
  assert(!validAlex({ ...freshAlex(), answered: 1 }));
  assert(!validAlex({ ...freshAlex(), notes: 32768 }));
  p.roof.live = false;
  assert(!valid(p));
  assert.equal(g.hp, 3);
});
test("horn replay, wrong replies and attacks cannot bypass a street", () => {
  const events = [],
    g = new Alex(pass(), (e) => events.push(e));
  g.use();
  g.replayCall();
  assert.deepEqual(events, ["save", "horn", "horn"]);
  g.x = 24;
  g.use();
  assert.equal(g.a.answered, 0);
  g.x = 6;
  g.use();
  assert.equal(g.a.bots, 1);
  g.x = 20;
  g.use();
  assert.equal(g.a.answered, 0);
  g.x = 24;
  g.use();
  assert.equal(g.a.answered, 1);
  g.x = 100;
  g.update(0.01, 0);
  assert(g.x < 64);
});
test("balcony timer, floor and correct shutter are required, assist slows the clock", () => {
  const p = pass(),
    g = new Alex(p, () => {});
  Object.assign(g.a, { answered: 3, heard: 7, bots: 7 });
  g.spawn();
  g.use();
  g.assist = true;
  g.update(0.01, 0);
  assert(g.left > 11.99);
  g.x = balcony(0);
  g.use();
  assert.equal(g.step, 0);
  g.left = 0.002;
  g.update(0.01, 0);
  assert.equal(g.hp, 2);
  assert.equal(g.a.round, 0);
});
test("older tabs retain Alexandra wins and replay only banks newly collected notes", () => {
  const p = pass(),
    a = store(),
    old = structuredClone(p),
    g = new Alex(p, () => {});
  Object.assign(g.a, {
    answered: 3,
    heard: 7,
    bots: 7,
    round: 2,
    live: true,
    notes: 2,
  });
  assert(save(a, p));
  assert(save(a, old));
  const v = load(a).p;
  assert(v.alex.live && !v.alex.active && v.roof.active);
  const r = new Alex(v, () => {}, true);
  assert.equal(r.a.answered, 0);
  r.x = 5;
  r.update(0.01, 0);
  assert(save(a, v));
  assert.equal(load(a).p.alex.notes, 3);
  assert(load(a).p.alex.live);
});
test("encrypted transfer restores the Alex card and balcony checkpoint, with undo", async () => {
  const p = pass(),
    a = store(),
    b = store(),
    g = new Alex(p, () => {});
  Object.assign(g.a, { answered: 3, heard: 7, bots: 7, round: 1, notes: 17 });
  assert(save(a, p));
  const { file, code } = await seal(capture(a).values);
  apply(b, {}, await openFile(file, code), ["kasi-quest-2"]);
  assert.deepEqual(load(b).p, p);
  const c = readResumeCards(b)[0];
  assert.match(c.title, /Alexandra/);
  assert.match(c.detail, /Shutter Snap 1\/2/);
  undo(b);
  assert(!load(b).exists);
});

test("one continuous run can collect all 15 notes, win both rounds and play the duet", () => {
  const g = new Alex(pass(), () => {});

  function tick(d, j) {
    if (j) g.jump();
    for (let n = 0; n < 6; n++) g.update(1 / 120, d);
    if (g.failed) throw Error("lost " + g.x);
  }
  function go(x, j = 0) {
    for (let n = 0; n < 110; n++) {
      let dx = x - g.x;
      if (n && Math.abs(dx) < 0.26 && g.on) {
        tick(0);
        return;
      }
      tick(
        Math.abs(dx) < 0.19 ? 0 : Math.sign(dx),
        j && (!n || (j === 2 && n === 8)),
      );
    }
    throw Error("missed " + x + " " + g.x);
  }
  for (let i = 0; i < 3; i++) {
    let x = i * 32;
    go(x + 2);
    g.use();
    go(x + 5.4);
    for (let n = 0; n < 120 && !(g.a.bots & (1 << i)); n++) {
      if (!g.bot(i).closed) g.use();
      tick(0);
    }
    go(x + 8, 1);
    go(x + 9.7);
    go(x + 15, 2);
    go(x + 20, 2);
    go(x + 22);
    go(x + 26, 2);
    go(x + 23);
    for (let k of [[0], [2, 1], [1, 0, 2]][i]) {
      go(bellX(i, k));
      g.use();
    }
    assert.equal(g.a.answered, i + 1);
  }
  for (let row of [
    [101, 106, 111],
    [106, 111, 106, 101],
  ]) {
    go(98);
    g.use();
    for (let x of row) {
      go(x, 2);
      if (balcony(g.target) === x) g.use();
    }
  }
  go(115);
  g.use();
  assert.equal(g.a.notes, 32767);
  assert(g.won);
  assert(valid(g.p));
});
test("losing the final heart and retrying preserves the first balcony reply", () => {
  const g = new Alex(pass(), () => {});
  Object.assign(g.a, { answered: 3, heard: 7, bots: 7, round: 1 });
  g.spawn();
  for (let i = 0; i < 3; i++) {
    g.use();
    g.left = 0.001;
    g.update(0.01, 0);
  }
  assert(g.failed);
  g.spawn();
  assert.equal(g.a.round, 1);
  assert.equal(g.hp, 3);
  assert(!g.timed);
});

import { Alley, validAlley } from "../public/games/kasi-quest-2/alley.mjs";
function duet() {
  const p = pass(),
    g = new Alex(p, () => {});
  Object.assign(g.a, { answered: 3, heard: 7, bots: 7, round: 2, live: true });
  return p;
}
test("Up the Alley requires a duet and rejects unearned echoes, ribbons and invalid note masks", () => {
  const p = pass();
  new Alex(p, () => {});
  assert.throws(() => new Alley(p, () => {}));
  const g = new Alley(duet(), () => {});
  assert(valid(g.p));
  for (const patch of [
    { round: 1 },
    { shortcut: true },
    { notes: 32768 },
    { vents: 4 },
    { extra: 1 },
  ])
    assert(!validAlley({ ...g.a, ...patch }));
  g.p.alex.live = false;
  assert(!valid(g.p));
});
test("a plain double jump cannot skip Wall Kick and a fall resets the climb", () => {
  const g = new Alley(duet(), () => {});
  g.x = 7.7;
  g.jump();
  for (let i = 0; i < 68; i++) g.update(1 / 120, 1);
  assert(g.wall);
  g.jump();
  assert(g.kicked && g.vx < 0);
  g.y = -3;
  g.update(0.01, 0);
  assert(!g.kicked);
  assert.equal(g.hp, 2);
});
test("closed walls and the wrong pad reject Release. Retry preserves the first tab", () => {
  const g = new Alley(duet(), () => {});
  g.a.vents = 3;
  g.spawn();
  g.floor = g.platforms.length - 3;
  g.use();
  assert.equal(g.a.round, 0);
  g.clock = 3;
  g.floor++;
  g.use();
  assert.equal(g.a.round, 0);
  g.floor--;
  g.use();
  assert.equal(g.a.round, 1);
  for (let i = 0; i < 3; i++) {
    g.safe = 0;
    g.clock = 1.2;
    g.x = 99;
    g.y = 2;
    g.update(0.01, 0);
  }
  assert(g.failed);
  g.spawn();
  assert.equal(g.hp, 3);
  assert.equal(g.a.round, 1);
});
test("an older tab and replay preserve the ribbon, notes and win", () => {
  const p = duet(),
    old = structuredClone(p),
    a = store(),
    g = new Alley(p, () => {});
  Object.assign(g.a, { vents: 3, round: 3, shortcut: true, notes: 32767 });
  assert(save(a, p));
  assert(save(a, old));
  const restored = load(a).p;
  assert.deepEqual(restored.alex.alley, { ...g.a, active: false });
  const replay = new Alley(restored, () => {}, true);
  assert(!replay.won);
  assert(save(a, restored));
  assert(load(a).p.alex.alley.round === 3);
});
test("encrypted guest transfer restores the 2.2 Continue Playing card and undo", async () => {
  const p = duet(),
    a = store(),
    b = store(),
    g = new Alley(p, () => {});
  Object.assign(g.a, { vents: 3, round: 2, notes: 7 });
  assert(save(a, p));
  const { file, code } = await seal(capture(a).values);
  apply(b, {}, await openFile(file, code), ["kasi-quest-2"]);
  assert.deepEqual(load(b).p, p);
  const c = readResumeCards(b)[0];
  assert.match(c.title, /Up the Alley/);
  assert.match(c.detail, /roof hatch/);
  undo(b);
  assert(!load(b).exists);
});

test("Dash spends one charge in the air, and each moving wall kicks back towards centre", () => {
  const g = new Alley(duet(), () => {});
  g.jump();
  g.update(0.05, 1);
  g.dash();
  g.update(0.05, 1);
  assert(g.spent && g.vx > 10);
  for (const side of [-1, 1]) {
    g.a.vents = 3;
    g.spawn();
    g.y = 2;
    g.x = 107 + side * 9.7;
    g.on = false;
    g.jump();
    assert(g.vx * side < 0 && g.vy > 10);
  }
});
test("only a completed climb offers the saved stair shortcut on replay", () => {
  const p = duet(),
    g = new Alley(p, () => {});
  assert.notEqual(g.context(), "Stairs");
  Object.assign(g.a, { vents: 3, round: 3 });
  const replay = new Alley(p, () => {}, true);
  assert.equal(replay.context(), "Stairs");
  replay.use();
  assert(replay.fight);
  assert.equal(p.alex.alley.round, 3);
});

import {
  Paint,
  validPaint,
  heights,
  pads,
} from "../public/games/kasi-quest-2/paint.mjs";
function roofHatch() {
  const p = duet(),
    g = new Alley(p, () => {});
  Object.assign(g.a, { vents: 3, round: 3, kicks: 3 });
  return p;
}
test("Paint requires the roof hatch, preserves earlier saves and rejects impossible rewards", () => {
  assert.throws(() => new Paint(duet(), () => {}));
  const p = roofHatch();
  assert(valid(p));
  const g = new Paint(p, () => {});
  assert(valid(p));
  assert.throws(() => new Paint(p, () => {}, true));
  for (const patch of [
    { raised: 1 },
    { locked: 1 },
    { tins: 4 },
    { star: true },
    { patch: true },
    { notes: 32768 },
    { hinted: 1 },
    { extra: 0 },
  ])
    assert(!validPaint({ ...g.a, ...patch }));
  p.alex.alley.active = true;
  assert(!valid(p));
  new Alley(p, () => {});
  assert(valid(p) && !g.a.active);
});
test("The reopened plaza and retry start above a complete sweep, even without input", () => {
  const p = roofHatch(),
    g = new Paint(p, () => {});
  Object.assign(g.a, { tins: 3, raised: 3, locked: 1 });
  const h = new Paint(p, () => {});
  const hp = h.hp;
  for (let j = 0; j < 1400; j++) h.update(1 / 120, 0);
  assert.equal(h.pad, 1);
  assert.equal(h.hp, hp);
  while (h.hp) h.damage("fall", true);
  assert(h.failed);
  h.spawn();
  h.update(1 / 120, 0);
  assert(!h.failed && h.pad === 1 && h.a.locked === 1);
});
test("Wrong and closed stencil choices cannot advance a layer", () => {
  const g = new Paint(roofHatch(), () => {});
  Object.assign(g.a, { tins: 3, raised: 3 });
  g.spawn();
  g.update(1 / 120, 0);
  g.use();
  assert.equal(g.a.locked, 0);
  g.x = pads[0];
  g.y = heights[0];
  g.floor = -1;
  g.clock = 3;
  g.update(1 / 120, 0);
  const hp = g.hp;
  g.use();
  assert.equal(g.hp, hp - 1);
  assert.equal(g.a.locked, 0);
});
test("Hint persists and leaves the patch available. A clean replay earns the star without losing notes", () => {
  const p = roofHatch(),
    g = new Paint(p, () => {});
  Object.assign(g.a, { tins: 3, notes: 7 });
  g.hint();
  assert.match(g.objective(), /Wave/);
  const a = store();
  assert(save(a, p));
  assert(load(a).p.alex.paint.hinted);
  function exit(h) {
    Object.assign(h.a, { tins: 3, raised: 3, locked: 3 });
    h.spawn();
    h.x = 114;
    h.update(1 / 120, 0);
  }
  exit(g);
  assert(g.a.patch && !g.a.star);
  const r = new Paint(p, () => {}, true);
  assert(!r.a.hinted && !r.won);
  exit(r);
  assert(g.a.patch && g.a.star && g.a.notes === 7 && valid(p));
});
test("An older tab cannot erase panels, locks, hints or notes", () => {
  const p = roofHatch(),
    g = new Paint(p, () => {}),
    a = store();
  Object.assign(g.a, { tins: 3, raised: 3, locked: 2, hinted: true, notes: 4 });
  assert(save(a, p));
  Object.assign(g.a, { raised: 1, locked: 0, hinted: false, notes: 1 });
  assert(save(a, p));
  assert.deepEqual(load(a).p.alex.paint, {
    ...g.a,
    raised: 3,
    locked: 2,
    hinted: true,
    notes: 5,
  });
});
test("Encrypted transfer reopens the correct Stencil Spinner checkpoint and Continue card, and supports undo", async () => {
  const p = roofHatch(),
    g = new Paint(p, () => {}),
    a = store(),
    b = store();
  Object.assign(g.a, { tins: 3, raised: 3, locked: 1, notes: 7 });
  assert(save(a, p));
  const { file, code } = await seal(capture(a).values);
  apply(b, {}, await openFile(file, code), ["kasi-quest-2"]);
  assert.deepEqual(load(b).p, p);
  const c = readResumeCards(b)[0];
  assert.match(c.title, /Paint the Phrase/);
  assert.match(c.detail, /Stencil Spinner 1\/3/);
  undo(b);
  assert(!load(b).exists);
});

import { Quiet, validQuiet } from "../public/games/kasi-quest-2/quiet.mjs";
function yardPass() {
  const p = roofHatch(),
    g = new Paint(p, () => {});
  Object.assign(g.a, { tins: 3, raised: 3, locked: 3, patch: true });
  return p;
}
test("The Quiet Balcony requires the mural patch, rejects skipped rounds and keeps earlier saves valid", () => {
  assert.throws(() => new Quiet(roofHatch(), () => {}));
  const p = yardPass();
  assert(valid(p));
  const g = new Quiet(p, () => {});
  assert(valid(p));
  assert.throws(() => new Quiet(p, () => {}, true));
  for (const patch of [
    { selected: true },
    { miss: true },
    { round: 1 },
    { heard: 4 },
    { star: true },
    { solo: true },
    { notes: 32768 },
    { extra: 0 },
  ])
    assert(!validQuiet({ ...g.a, ...patch }));
  p.alex.paint.active = true;
  assert(!valid(p));
  new Paint(p, () => {});
  assert(valid(p) && !g.a.active);
});
test("Shutters require a grounded call and give a visible clue even without audio", () => {
  const calls = [],
    g = new Quiet(yardPass(), (k) => calls.push(k));
  g.x = 24;
  g.y = 1.5;
  g.clock = 3;
  g.use();
  assert.equal(g.a.heard, 0);
  g.clock = 1;
  g.on = false;
  g.use();
  assert.equal(g.a.heard, 0);
  g.on = true;
  g.use();
  assert.equal(g.a.heard, 1);
  assert.match(g.objective(), /2 of 3 bars/);
  assert(calls.includes("solo0"));
  g.use();
  assert.equal(g.street, 1);
});
test("Wrong solo survives reopening, allows completion and leaves a first-choice star for replay", () => {
  const p = yardPass(),
    g = new Quiet(p, () => {});
  g.a.heard = 3;
  g.spawn();
  g.use();
  assert(g.a.miss && !g.fight);
  const a = store();
  assert(save(a, p));
  const h = new Quiet(load(a).p, () => {});
  h.x = 106;
  h.use();
  assert(h.fight && h.a.miss);
  h.a.round = 2;
  h.x = 115;
  h.use();
  assert(h.won && !h.a.star);
  const r = new Quiet(h.p, () => {}, true);
  assert(!r.a.miss);
  Object.assign(r.a, { heard: 3, selected: true, round: 2 });
  r.spawn();
  r.x = 115;
  r.use();
  assert(h.a.star);
});
test("The microphone requires a live lure. Dashes, metal and elapsed time break it", () => {
  const g = new Quiet(yardPass(), () => {});
  Object.assign(g.a, { heard: 3, selected: true });
  g.spawn();
  g.x = 106;
  g.use();
  assert.equal(g.a.round, 0);
  g.x = 94;
  g.use();
  g.dash();
  assert(g.alert && !g.lure);
  g.spawn();
  g.use();
  g.x = 100;
  g.on = false;
  g.update(1 / 120, 0);
  assert(g.alert && !g.lure);
  g.spawn();
  g.use();
  for (let n = 0; n < 850; n++) g.update(1 / 120, 0);
  assert(!g.lure);
  g.assist = true;
  g.use();
  for (let n = 0; n < 850; n++) g.update(1 / 120, 0);
  assert(g.lure > 0);
});
test("A held direction cannot carry Lebo off the bell after a catch, and retry preserves round two", () => {
  const g = new Quiet(yardPass(), () => {});
  Object.assign(g.a, { heard: 3, selected: true, round: 1 });
  g.spawn();
  g.damage();
  for (let n = 0; n < 120; n++) g.update(1 / 120, -1);
  assert.equal(g.x, 106);
  g.update(1 / 120, 0);
  g.update(0.04, -1);
  assert(g.x < 106);
  while (g.hp) g.damage(true);
  assert(g.failed);
  g.spawn();
  assert(!g.failed && g.bell === 106 && g.a.round === 1);
});
test("A stale save cannot undo solo progress or lose newly collected notes", () => {
  const p = yardPass(),
    g = new Quiet(p, () => {}),
    a = store();
  Object.assign(g.a, {
    heard: 3,
    selected: true,
    round: 1,
    miss: true,
    notes: 1,
  });
  assert(save(a, p));
  Object.assign(g.a, {
    heard: 1,
    selected: false,
    round: 0,
    miss: false,
    notes: 2,
  });
  assert(save(a, p));
  const q = load(a).p.alex.quiet;
  assert(q.miss && q.round === 1 && q.notes === 3);
});
test("Encrypted guest transfer restores the reverse crossing and Continue card, with undo", async () => {
  const p = yardPass(),
    g = new Quiet(p, () => {}),
    a = store(),
    b = store();
  Object.assign(g.a, { heard: 3, selected: true, round: 1, notes: 31 });
  assert(save(a, p));
  const { file, code } = await seal(capture(a).values);
  apply(b, {}, await openFile(file, code), ["kasi-quest-2"]);
  const h = new Quiet(load(b).p, () => {});
  assert(h.fight && h.x === 106 && !h.lure);
  const c = readResumeCards(b)[0];
  assert.match(c.title, /The Quiet Balcony/);
  assert.match(c.detail, /Hush Hound 1\/2/);
  undo(b);
  assert(!load(b).exists);
});
import { Voices, validVoices } from "../public/games/kasi-quest-2/voices.mjs";
function liftPass() {
  const p = yardPass(),
    g = new Quiet(p, () => {});
  Object.assign(g.a, { heard: 3, selected: true, round: 2, solo: true });
  return p;
}
test("Two Voices requires the saved solo and validates sequential checkpoints", () => {
  assert.throws(() => new Voices(yardPass(), () => {}));
  const p = liftPass();
  assert(valid(p));
  const g = new Voices(p, () => {});
  assert(valid(p));
  for (const patch of [
    { masts: 4 },
    { round: 1 },
    { live: true },
    { star: true },
    { notes: 32768 },
    { miss: 1 },
    { extra: 0 },
  ])
    assert(!validVoices({ ...g.a, ...patch }));
  p.alex.quiet.active = true;
  assert(!valid(p));
  new Quiet(p, () => {});
  assert(valid(p) && !g.a.active);
});
test("Echo Fan requires an airborne crossing, a grounded reply and a live broadcast for the star", () => {
  const p = liftPass(),
    g = new Voices(p, () => {});
  g.use();
  assert.equal(g.a.masts, 0);
  for (let i = 0; i < 3; i++) {
    g.x = 24 + i * 30;
    g.y = [1.4, 2.45, 3.25][i];
    g.use();
    g.use();
  }
  for (let i = 0; i < 3; i++) {
    g.use();
    assert(g.timer);
    g.x = 100;
    g.update(1 / 120, 0);
    assert(!g.tagged);
    g.x = g.reply;
    g.use();
    assert.equal(g.a.round, i);
    g.x = 100;
    g.y = g.height - 0.95;
    g.on = false;
    g.floor = -1;
    g.update(1 / 120, 0);
    assert(g.tagged);
    g.x = g.reply;
    g.use();
    assert.equal(g.a.round, i);
    g.on = true;
    g.y = 0;
    g.use();
    assert.equal(g.a.round, i + 1);
  }
  assert(!g.won);
  g.x = 115;
  g.use();
  assert(g.won && g.a.star && valid(p));
  const replay = new Voices(p, () => {}, true);
  replay.damage();
  assert(p.alex.voices.star && !replay.won);
});
test("Expiry and lost lives preserve the last relay. Assist extends the response window", () => {
  const p = liftPass(),
    g = new Voices(p, () => {});
  Object.assign(g.a, { masts: 3, round: 1, notes: 7 });
  g.reset();
  g.assist = true;
  g.use();
  for (let i = 0; i < 720; i++) g.update(1 / 120, 0);
  assert(g.timer > 0);
  for (let i = 0; i < 500; i++) g.update(1 / 120, 0);
  assert(!g.timer && g.a.miss && g.x === 106);
  while (g.hp) g.damage();
  assert(g.failed);
  g.spawn();
  assert(g.fight && g.x === 106 && g.a.notes === 7);
});
test("Stale rooftop saves merge notes and retain the furthest reply", () => {
  const p = liftPass(),
    g = new Voices(p, () => {}),
    s = store();
  Object.assign(g.a, { masts: 3, round: 2, notes: 2, miss: true });
  assert(save(s, p));
  Object.assign(g.a, { masts: 1, round: 0, notes: 4, miss: false });
  assert(save(s, p));
  const a = load(s).p.alex.voices;
  assert(a.round === 2 && a.notes === 6 && a.miss);
});
test("Encrypted transfer, Continue Playing and undo preserve the Echo Fan checkpoint", async () => {
  const p = liftPass(),
    g = new Voices(p, () => {}),
    a = store(),
    b = store();
  Object.assign(g.a, { masts: 3, round: 1, notes: 31 });
  assert(save(a, p));
  const { file, code } = await seal(capture(a).values);
  apply(b, {}, await openFile(file, code), ["kasi-quest-2"]);
  const h = new Voices(load(b).p, () => {});
  assert(h.fight && h.x === 106 && !h.timer);
  const card = readResumeCards(b)[0];
  assert.match(card.title, /Two Voices/);
  assert.match(card.detail, /Echo Fan 1\/3/);
  undo(b);
  assert(!load(b).exists);
});
test("Echo Fan restores drum, keys and brass in sequence and loops on the beat", async () => {
  const { bandNotes, phrases } = await import(
    "../public/games/kasi-quest-2/voices.mjs"
  );
  assert.deepEqual(
    phrases.map((p) => p.length),
    [2, 3, 4],
  );
  for (let r = 0; r <= 3; r++) {
    assert.equal(bandNotes(r, 1).length, r >= 1 ? 1 : 0);
    assert.equal(bandNotes(r, 2).length, r >= 2 ? 1 : 0);
    assert.equal(bandNotes(r, 3).length, r === 3 ? 2 : 0);
    assert.deepEqual(bandNotes(r, 3), bandNotes(r, 19));
  }
});

import { Kickoff, validKick } from "../public/games/kasi-quest-2/kickoff.mjs";
function pitchPass() {
  const p = liftPass(),
    v = new Voices(p, () => {});
  Object.assign(v.a, { masts: 3, round: 3, live: true });
  return p;
}
test("Mamelodi unlocks from the broadcast and rejects fabricated flag sequences or simultaneous chapters", () => {
  assert.throws(() => new Kickoff(liftPass(), () => {}));
  const p = pitchPass();
  assert(valid(p));
  const g = new Kickoff(p, () => {});
  assert(valid(p));
  assert.throws(() => new Kickoff(p, () => {}, true));
  for (const patch of [
    { order: "BG" },
    { order: "GB", round: 1 },
    { desk: true },
    { star: true },
    { notes: 32768 },
    { active: 1 },
    { extra: true },
  ])
    assert(!validKick({ ...g.a, ...patch }));
  p.alex.active = true;
  assert(!valid(p));
  p.alex.active = false;
  p.alex.voices.live = false;
  assert(!valid(p));
});
test("The pink flag requires a wall kick. Holding right through the kick still lands on the stand", () => {
  const g = new Kickoff(pitchPass(), () => {});
  g.a.order = "GB";
  g.place();
  g.x = 80;
  g.y = 4.8;
  g.use();
  assert.equal(g.stage, 2);
  g.x = 84.65;
  g.y = 0;
  g.jump();
  for (let n = 0; n < 25; n++) g.update(1 / 120, 1);
  g.jump();
  for (let n = 0; n < 170; n++) g.update(1 / 120, 1);
  assert(g.near);
  g.use();
  assert(g.fight);
});
test("Hawk requires a decoy, a dodge and a turn. A missed dive damages once, retry retains flags", () => {
  const g = new Kickoff(pitchPass(), () => {});
  g.a.order = "GBP";
  g.spawn();
  g.x = 94;
  g.phase = "turn";
  g.mark = 94;
  g.use();
  assert.equal(g.a.round, 0);
  g.mark = 106;
  g.phase = "lock";
  g.use();
  assert.equal(g.a.round, 0);
  g.x = 106;
  g.phase = "dive";
  g.timer = 0.23;
  for (let n = 0; n < 30; n++) g.update(1 / 120, 0);
  assert.equal(g.hp, 2);
  assert(g.a.miss);
  g.damage(true);
  g.damage(true);
  assert(g.failed);
  g.spawn();
  assert.equal(g.hp, 3);
  assert(g.fight);
});
test("Both turns and desk award a clean sheet. Replay carries collectibles without replacing the finish", () => {
  const p = pitchPass(),
    g = new Kickoff(p, () => {});
  g.a.order = "GBP";
  g.spawn();
  for (let i = 0; i < 2; i++) {
    g.phase = "turn";
    g.x = g.target;
    g.mark = 200 - g.x;
    g.timer = 0.4; // The ripple has travelled past the flag.
    g.use();
    assert.equal(g.a.round, i + 1);
  }
  g.x = 115;
  g.use();
  assert(g.won && g.a.star && valid(p));
  const h = new Kickoff(p, () => {}, true);
  h.x = 3;
  h.update(1 / 120, 0);
  assert.equal(p.mamelodi.notes, 1);
  assert(!h.won && p.mamelodi.desk && p.mamelodi.star);
});
test("Stale tabs preserve the deepest stand checkpoint, notes and clean-sheet eligibility", () => {
  const p = pitchPass(),
    g = new Kickoff(p, () => {}),
    s = store();
  g.a.order = "G";
  g.a.notes = 1;
  assert(save(s, p));
  const stale = load(s).p;
  Object.assign(g.a, { order: "GBP", round: 1, notes: 5, miss: true });
  assert(save(s, p));
  stale.mamelodi.notes = 3;
  assert(save(s, stale));
  const a = load(s).p.mamelodi;
  assert(a.order === "GBP" && a.round === 1 && a.notes === 7 && a.miss);
});
test("Before Kickoff encrypted transfer, Continue Playing and undo preserve the lighting desk checkpoint", async () => {
  const p = pitchPass(),
    g = new Kickoff(p, () => {}),
    a = store(),
    b = store();
  Object.assign(g.a, { order: "GBP", round: 2, notes: 32767 });
  assert(save(a, p));
  const { file, code } = await seal(capture(a).values);
  apply(b, {}, await openFile(file, code), ["kasi-quest-2"]);
  const h = new Kickoff(load(b).p, () => {});
  assert(!h.fight && !h.won && h.x === 109);
  const card = readResumeCards(b)[0];
  assert.match(card.title, /Before Kickoff/);
  assert.match(card.detail, /Light the stand.*Gold halo/);
  undo(b);
  assert(!load(b).exists);
});

import {
  Stands,
  validStands,
  gates,
} from "../public/games/kasi-quest-2/stands.mjs";
function deskPass() {
  const p = pitchPass(),
    g = new Kickoff(p, () => {});
  Object.assign(g.a, { order: "GBP", round: 2, desk: true, star: true });
  return p;
}
test("The saved desk unlocks 3.2. Older campaigns stay valid and chapter selection is exclusive", () => {
  const p = pitchPass();
  assert.throws(() => new Stands(p, () => {}));
  const d = deskPass();
  assert(valid(d));
  new Stands(d, () => {});
  assert(valid(d));
  assert.throws(() => new Stands(d, () => {}, true));
  for (const patch of [
    { step: -1 },
    { step: 9 },
    { step: 1.5 },
    { notes: 32768 },
    { star: true },
    { active: 1 },
    { other: 1 },
  ])
    assert(!validStands({ ...d.stands, ...patch }));
  d.mamelodi.active = true;
  assert(!valid(d));
  d.mamelodi.active = false;
  d.mamelodi.desk = false;
  d.mamelodi.star = false;
  assert(!valid(d));
});
test("All five approaches accept the last green frame from either edge, including assist", () => {
  for (const q of gates)
    for (const distance of [1.12, 4.65])
      for (const assist of [false, true]) {
        const g = new Stands(deskPass(), () => {});
        g.a.step = q.step;
        g.spawn();
        g.assist = assist;
        g.x = q.x - distance;
        g.y = 0;
        if (q.step) {
          while (!g.shutter(q).open) g.clock += 0.01;
          while (g.shutter(q).open) g.clock += 0.01;
          g.clock -= 0.01;
        }
        g.dash();
        assert(g.sliding);
        g.jump();
        for (let i = 0; i < 105; i++) g.update(1 / 120, 0);
        assert.equal(g.step, q.step + 1);
        assert.equal(g.hp, 3);
      }
});
test("Closed shutters refuse Slide. A runner can wait on the mat. Jumping cannot bypass the gate", () => {
  const g = new Stands(deskPass(), () => {});
  g.a.step = 5;
  g.spawn();
  g.x = 83;
  g.dash();
  assert(!g.sliding);
  for (let i = 0; i < 200; i++) g.update(1 / 120, 1);
  assert.equal(g.step, 5);
  assert.equal(g.hp, 3);
  g.jump();
  g.update(1 / 120, 1);
  assert.equal(g.hp, 2);
  assert.equal(g.step, 5);
});
test("Light switches need a landing. A covered stop plate waits for the next opening", () => {
  const g = new Stands(deskPass(), () => {});
  g.a.step = 2;
  g.x = 45;
  g.y = 1.55;
  g.on = false;
  g.use();
  assert.equal(g.step, 2);
  g.on = true;
  g.use();
  assert.equal(g.step, 3);
  g.a.step = 7;
  g.spawn();
  g.x = 106;
  g.clock = 2.4;
  g.update(1 / 120, 0);
  assert(!g.won);
  for (let i = 0; i < 120; i++) g.update(1 / 120, 0);
  assert(g.won && g.a.star);
  assert(valid(g.p));
});
test("Retry keeps Slide and the first boss crossing. Replay collects notes without losing the clear", () => {
  const g = new Stands(deskPass(), () => {});
  g.a.step = 6;
  g.spawn();
  for (let i = 0; i < 3; i++) g.hurt("miss");
  assert(g.failed);
  g.spawn();
  assert.equal(g.x, 89);
  assert.equal(g.step, 6);
  g.advance();
  g.advance();
  assert(g.won && !g.a.star);
  const r = new Stands(g.p, () => {}, true);
  r.x = 3;
  r.update(1 / 120, 0);
  assert.equal(g.p.stands.notes, 1);
  assert.equal(g.p.stands.step, 8);
});
test("Stale saves combine notes and preserve the furthest tunnel checkpoint", () => {
  const d = deskPass(),
    g = new Stands(d, () => {}),
    s = store();
  g.a.step = 1;
  g.a.notes = 1;
  assert(save(s, d));
  const stale = load(s).p;
  Object.assign(g.a, { step: 6, notes: 5, miss: true });
  assert(save(s, d));
  stale.stands.notes = 3;
  assert(save(s, stale));
  const a = load(s).p.stands;
  assert(a.step === 6 && a.notes === 7 && a.miss);
});
test("Encrypted guest transfer, Continue Playing and undo preserve Roller Gate II and the flag order", async () => {
  const d = deskPass(),
    g = new Stands(d, () => {}),
    a = store(),
    b = store();
  Object.assign(g.a, { step: 6, notes: 4095 });
  assert(save(a, d));
  const { file, code } = await seal(capture(a).values);
  apply(b, {}, await openFile(file, code), ["kasi-quest-2"]);
  const h = new Stands(load(b).p, () => {});
  assert(h.fight && h.gate.x === 98 && h.p.mamelodi.order === "GBP");
  const card = readResumeCards(b)[0];
  assert.match(card.title, /Under the Stands/);
  assert.match(card.detail, /Roller Gate II.*Slide.*12\/15/);
  undo(b);
  assert(!load(b).exists);
});

test("The Hawk ripple blocks a raise, costs at most one heart and resets only that attempt", () => {
  for (const round of [0, 1]) {
    const g = new Kickoff(pitchPass(), () => {});
    Object.assign(g.a, { order: "GBP", round });
    g.spawn();
    g.x = g.target;
    g.mark = 200 - g.x;
    g.phase = "turn";
    g.timer = round ? 2.7 : 3.4;
    assert.equal(g.context(), "Wait");
    g.use();
    assert.equal(g.a.round, round);
    for (let i = 0; i < 210; i++) g.update(1 / 120, 0);
    assert.equal(g.hp, 2);
    assert.equal(g.a.round, round);
    assert(g.a.miss);
  }
});
test("Both travelling ripples can be jumped with normal or slower timing", () => {
  for (const assist of [true, false])
    for (const round of [0, 1]) {
      const g = new Kickoff(pitchPass(), () => {});
      Object.assign(g.a, { order: "GBP", round });
      g.spawn();
      g.assist = assist;
      g.x = g.target;
      g.mark = 200 - g.x;
      g.phase = "turn";
      g.timer = round ? 2.7 : 3.4;
      let jumped = false;
      for (let i = 0; i < 570 && g.context() !== "Raise"; i++) {
        if (!jumped && g.objective().startsWith("Jump now")) {
          g.jump();
          jumped = true;
        }
        g.update(1 / 120, 0);
      }
      assert(jumped);
      assert.equal(g.hp, 3);
      assert.equal(g.context(), "Raise");
    }
});
test("Each raised hurdle punishes running through but clears at jumping height", () => {
  for (const [i, x] of [18, 50.65, 78.4].entries()) {
    for (const y of [0, 1.25]) {
      const g = new Kickoff(pitchPass(), () => {});
      g.a.order = "GB".slice(0, i);
      g.spawn();
      g.x = x;
      g.y = y;
      g.update(1 / 120, 0);
      assert.equal(g.hp, y ? 3 : 2);
    }
  }
});
test("Rolling cases reset only the current task. A jump clears each case, including after a reload", () => {
  for (const step of [1, 3, 5, 6]) {
    const g = new Stands(deskPass(), () => {});
    g.a.step = step;
    g.spawn();
    const start = g.x;
    g.x = g.kitX;
    g.update(1 / 120, 0);
    assert.equal(g.hp, 2);
    assert.equal(g.step, step);
    assert.equal(g.x, start);
    g.x = g.kitX;
    g.y = 1.4;
    g.update(1 / 120, 0);
    assert.equal(g.hp, 2);
  }
});
test("Roller Gate's short first lift stays closed, even when Slide is pressed", () => {
  const g = new Stands(deskPass(), () => {});
  g.a.step = 6;
  g.spawn();
  g.x = 96;
  g.clock = 0.59;
  assert(g.shutter(g.gate).height > 0.8);
  assert(!g.shutter(g.gate).open);
  g.dash();
  assert(!g.committed);
  g.clock = 1.8;
  g.dash();
  assert(g.committed);
});

import { Relay } from "../public/games/kasi-quest-2/relay.mjs";
function tunnelPass() {
  const p = deskPass();
  new Stands(p, () => {});
  p.stands.step = 8;
  return p;
}
const newRelay = () => new Relay(tunnelPass(), () => {});
test("Floodlight Relay requires the tunnel and rejects conflicting routes or corrupt rewards", () => {
  assert.throws(() => new Relay(deskPass(), () => {}));
  const g = newRelay();
  assert(valid(g.p));
  assert(!g.p.stands.active);
  for (const change of [
    { step: 7 },
    { step: -1 },
    { notes: 32768 },
    { notes: 1.5 },
    { star: true },
    { active: 1 },
    { miss: null },
  ])
    assert(!valid({ ...g.p, relay: { ...g.a, ...change } }));
  g.p.stands.active = true;
  assert(!valid(g.p));
});
test("The light protects an entire crossing, including with slower timing, but a dark entry resets that group", () => {
  for (const assist of [true, false]) {
    const g = newRelay();
    g.assist = assist;
    g.a.step = 1;
    g.place();
    g.x = 38;
    g.clock = 4.1;
    g.update(0.01, 0);
    assert.equal(g.hp, 2);
    assert.equal(g.x, 26);
    g.x = 38;
    g.clock = 1;
    g.update(0.01, 0);
    assert(g.crossed);
    g.clock = 4.1;
    assert.equal(g.light(1), "lit");
    assert.equal(g.hp, 2);
  }
});
test("Slide clears a low rail and the rolling case carries its passenger", () => {
  const g = newRelay();
  g.a.step = 1;
  g.place();
  g.x = 32;
  g.update(0.01, 0);
  assert.equal(g.hp, 2);
  g.x = 31.8;
  g.dash();
  g.update(0.01, 1);
  assert.equal(g.hp, 2);
  assert(g.a.notes & 16);
  g.a.step = 4;
  g.place();
  g.x = 90.5;
  g.y = 1.5;
  g.update(0.01, 0);
  const x = g.x;
  g.update(0.03, 0);
  assert(g.x > x && g.floor === 4);
});
test("Kit King requires both raised-arm openings and a clean replay awards the permanent star", () => {
  const g = newRelay();
  g.a.step = 4;
  g.a.miss = true;
  g.place();
  g.x = 113;
  g.y = 9;
  g.use();
  assert.equal(g.step, 4);
  g.x = 99;
  g.y = 4.5;
  assert.equal(g.context(), "Wait");
  g.use();
  assert.equal(g.step, 4);
  g.clock = 2;
  g.use();
  assert.equal(g.step, 5);
  g.place();
  g.x = 113;
  g.y = 9;
  g.clock = 1.4;
  g.use();
  assert.equal(g.step, 5);
  g.clock = 2;
  g.use();
  assert(g.won && !g.a.star);
  const r = new Relay(g.p, () => {}, true);
  assert.equal(r.step, 0);
  r.a.step = 5;
  r.x = 113;
  r.y = 9;
  r.clock = 2;
  r.use();
  assert(g.p.relay.star && valid(g.p));
});
test("Stale relay saves preserve both note collections and the highest checkpoint", () => {
  const g = newRelay(),
    s = store();
  assert(save(s, g.p));
  const old = load(s).p;
  Object.assign(g.a, { step: 5, notes: 5, miss: true });
  assert(save(s, g.p));
  old.relay.notes = 2;
  assert(save(s, old));
  assert.deepEqual(load(s).p.relay, {
    active: true,
    step: 5,
    notes: 7,
    miss: true,
    star: false,
  });
});
test("Encrypted guest transfer resumes on the high stand and can be undone", async () => {
  const g = newRelay(),
    a = store(),
    b = store();
  Object.assign(g.a, { step: 5, notes: 16383 });
  assert(save(a, g.p));
  const { file, code } = await seal(capture(a).values);
  apply(b, {}, await openFile(file, code), ["kasi-quest-2"]);
  const h = new Relay(load(b).p, () => {});
  assert(h.fight && h.x === 99 && h.y === 4.5);
  const card = readResumeCards(b)[0];
  assert.match(card.title, /Floodlight Relay/);
  assert.match(card.detail, /High crown.*14\/15/);
  undo(b);
  assert(!load(b).exists);
});

import { Extra, extraDetail } from "../public/games/kasi-quest-2/extra.mjs";
function conductorPass() {
  const g = newRelay();
  g.a.step = 6;
  return g.p;
}
function extraRun(step = 0) {
  const g = new Extra(conductorPass(), () => {});
  g.a.step = step;
  g.spawn();
  return g;
}
test("Extra Time needs Stand Conductor and rejects invalid progress and simultaneous missions", () => {
  assert.throws(() => new Extra(newRelay().p, () => {}));
  const g = extraRun();
  assert(valid(g.p));
  assert(!g.p.relay.active);
  for (const change of [
    { notes: -1 },
    { notes: 32768 },
    { step: 7 },
    { step: 2.5 },
    { star: true },
    { miss: 1 },
    { active: null },
  ])
    assert(!valid({ ...g.p, extra: { ...g.a, ...change } }));
  g.p.relay.active = true;
  assert(!valid(g.p));
  g.p.relay.active = false;
  g.p.relay.step = 5;
  assert(!valid(g.p));
});
test("A ticket needs a landing at the correct booth. The checkpoint survives a closed turnstile", () => {
  const g = extraRun();
  g.x = 24;
  g.use();
  assert.equal(g.step, 0);
  g.y = 1.5;
  g.on = false;
  g.use();
  assert.equal(g.step, 0);
  g.on = true;
  g.use();
  assert.equal(g.step, 1);
  g.x = 41;
  g.y = 0;
  g.clock = (5 * 60) / 116;
  g.update(0.01, 0);
  assert.equal(g.x, 27);
  assert.equal(g.hp, 2);
  assert.equal(g.step, 1);
  assert(g.a.miss);
  g.x = 41;
  g.clock = 0.1;
  g.update(0.01, 0);
  assert(g.crossed);
  g.clock = (5 * 60) / 116;
  assert.equal(g.gate(1), "clear");
  assert.equal(g.hp, 2);
});
test("Third gate closes sooner. Slide gets under the rail and collects its low note", () => {
  const g = extraRun(2);
  g.x = 68;
  g.update(0.01, 0);
  assert.equal(g.hp, 2);
  g.x = 68;
  g.dash();
  g.update(0.01, 0);
  assert(g.a.notes & 512);
  assert.equal(g.hp, 2);
  g.clock = (1.2 * 60) / 116;
  assert.equal(g.gate(2), "closing");
  g.clock = (4.2 * 60) / 116;
  assert.equal(g.gate(2), "go");
});
test("Trio waits for the first input. A timeout or wrong answer loses one heart and preserves earlier gates", () => {
  const g = extraRun(4);
  g.use();
  for (let j = 0; j < 1800; j++) g.update(1 / 120, 0);
  assert(g.performing && g.hp === 3);
  g.dash();
  assert.equal(g.cursor, 1);
  for (let j = 0; j < 800; j++) g.update(1 / 120, 0);
  assert.equal(g.hp, 2);
  assert(!g.performing);
  assert.equal(g.step, 4);
  g.use();
  g.jump();
  assert.equal(g.hp, 1);
  g.use();
  g.use();
  assert(g.failed);
  g.spawn();
  assert.equal(g.step, 4);
  assert.equal(g.hp, 3);
  assert(g.a.miss);
});
test("Timing assist extends the response window without skipping the sequence", () => {
  const g = extraRun(5);
  g.assist = true;
  g.use();
  g.use();
  for (let j = 0; j < 720; j++) g.update(1 / 120, 0);
  assert(g.performing);
  assert.equal(g.cursor, 1);
  g.jump();
  g.dash();
  g.jump();
  g.use();
  assert(g.won && g.a.star);
  assert.match(extraDetail(g.a), /Gate Maestro/);
  assert(valid(g.p));
});
test("Stale saves merge notes and checkpoints. Replay keeps campaign completion and can earn the star", () => {
  const g = extraRun(1),
    s = store();
  g.a.notes = 1;
  assert(save(s, g.p));
  const old = load(s).p;
  Object.assign(g.a, { notes: 5, step: 6, miss: true });
  assert(save(s, g.p));
  old.extra.notes = 3;
  assert(save(s, old));
  const p = load(s).p;
  assert.equal(p.extra.step, 6);
  assert.equal(p.extra.notes, 7);
  const r = new Extra(p, () => {}, true);
  assert.equal(r.step, 0);
  assert(!r.a.miss);
  r.a.step = 5;
  r.place();
  r.use();
  r.use();
  r.jump();
  r.dash();
  r.jump();
  r.use();
  assert(r.won && p.extra.star && p.extra.miss);
  assert(valid(p));
});
test("Guest transfer and My Arcade reopen the next Trio call, never a running timer. Undo restores the destination", async () => {
  const g = extraRun(5),
    a = store(),
    b = store();
  g.a.notes = 32767;
  g.use();
  g.use();
  assert(save(a, g.p));
  const { file, code } = await seal(capture(a).values);
  apply(b, {}, await openFile(file, code), ["kasi-quest-2"]);
  const h = new Extra(load(b).p, () => {});
  assert.equal(h.step, 5);
  assert(h.ready && !h.performing && !h.remaining);
  const card = readResumeCards(b)[0];
  assert.match(card.title, /Extra Time/);
  assert.match(card.detail, /Round 3.*15\/15.*Gold halo/);
  undo(b);
  assert(!load(b).exists);
});

import { Finale, finaleDetail } from "../public/games/kasi-quest-2/finale.mjs";
function finalRun(step = 0) {
  const g = new Finale(extraRun(6).p, () => {});
  g.a.step = step;
  g.spawn();
  return g;
}
function advanceFinal(g, seconds) {
  for (let i = 0; i < Math.round(seconds * 120); i++) g.update(1 / 120, 0);
}
test("Only Gate Maestro opens the finale. Reject competing routes and impossible rewards", () => {
  assert.throws(() => new Finale(extraRun(5).p, () => {}));
  const g = finalRun();
  assert(valid(g.p));
  for (const patch of [
    { notes: 32768 },
    { notes: -1 },
    { step: 7 },
    { step: 1.1 },
    { star: true },
    { active: 1 },
    { unknown: true },
  ]) {
    assert(!valid({ ...g.p, finale: { ...g.a, ...patch } }));
  }
  assert(!valid({ ...g.p, extra: { ...g.p.extra, active: true } }));
  assert(!valid({ ...g.p, extra: { ...g.p.extra, step: 5 } }));
});
test("A fall and a closed curtain return to the banner. Three misses allow a retry there", () => {
  const g = finalRun(1);
  g.x = 50;
  advanceFinal(g, 0.8);
  assert.equal(g.hp, 2);
  assert.equal(g.x, 30);
  for (let i = 0; i < 2; i++) {
    g.x = 43;
    g.update(1 / 120, 0);
  }
  assert(g.failed);
  g.spawn();
  assert.equal(g.step, 1);
  assert.equal(g.hp, 3);
  assert(g.a.miss);
});
test("The Giant checks lane position at impact and requires a timely centre switch", () => {
  const g = finalRun(4);
  g.use();
  g.x = 118;
  advanceFinal(g, 2.25);
  assert.equal(g.hp, 2);
  assert.equal(g.step, 4);
  g.engaged = true;
  g.cursor = g.sequence.length;
  g.beginCue();
  g.x = 125;
  g.use();
  assert.equal(g.step, 4);
  advanceFinal(g, 3.7);
  assert.equal(g.hp, 1);
  assert.equal(g.step, 4);
});
test("Assist extends the warning. Early slides expire and a last-moment slide clears the sweep", () => {
  const g = finalRun(4);
  g.assist = true;
  g.use();
  g.x = 124;
  advanceFinal(g, 2.4);
  assert.equal(g.attack, "Right");
  advanceFinal(g, 1.25);
  assert.equal(g.attack, "Slide");
  g.dash();
  advanceFinal(g, 3.7);
  assert.equal(g.hp, 2);
  g.use();
  g.x = 124;
  advanceFinal(g, 6.71);
  g.dash();
  advanceFinal(g, 0.5);
  assert.equal(g.attack, "Left");
});
test("Finale merges stale saves and replay can earn a missing clean star without undoing completion", () => {
  const g = finalRun(4),
    s = store();
  g.a.notes = 1;
  assert(save(s, g.p));
  const old = load(s).p;
  Object.assign(g.a, { step: 6, notes: 5, miss: true });
  assert(save(s, g.p));
  old.finale.notes = 3;
  assert(save(s, old));
  const p = load(s).p;
  assert.equal(p.finale.notes, 7);
  assert.equal(p.finale.step, 6);
  const r = new Finale(p, () => {}, true);
  assert.equal(r.step, 0);
  assert(!r.a.miss);
  r.a.step = 5;
  r.place();
  r.engaged = true;
  r.cursor = r.sequence.length;
  r.beginCue();
  r.use();
  assert(p.finale.star && p.finale.miss && valid(p));
  assert.match(finaleDetail(p.finale), /Lightkeeper/);
});
test("Transferred finale resumes at the saved bank with no active countdown. Undo restores the destination", async () => {
  const g = finalRun(5),
    a = store(),
    b = store();
  g.a.notes = 32767;
  g.use();
  assert(save(a, g.p));
  const { file, code } = await seal(capture(a).values);
  apply(b, {}, await openFile(file, code), ["kasi-quest-2"]);
  const h = new Finale(load(b).p, () => {});
  assert(h.ready && !h.engaged && !h.remaining);
  assert.equal(h.step, 5);
  const card = readResumeCards(b)[0];
  assert.match(card.title, /Boots and Banners/);
  assert.match(card.detail, /Bank 3.*Gold halo/);
  undo(b);
  assert(!load(b).exists);
});
test("All three finale flags save on contact, keep momentum and cannot count twice", () => {
  for (const [i, x] of [28, 64, 110].entries()) {
    const g = finalRun(i),
      s = store();
    g.emit = (event) => {
      if (event === "save") assert(save(s, g.p));
    };
    g.x = x - 2;
    g.crossed = true;
    if (i === 1) g.jump();
    if (i === 2) g.dash();
    for (let j = 0; j < 75; j++) g.update(1 / 120, 1);
    assert(g.x > x && g.vx > 0);
    assert.equal(g.step, i + 1);
    const resumed = new Finale(load(s).p, () => {});
    assert.equal(resumed.step, i + 1);
    assert(resumed.x > x && !resumed.engaged);
    for (const dir of [-1, 1])
      for (let j = 0; j < 75; j++) g.update(1 / 120, dir);
    assert.equal(g.step, i + 1);
    assert(!g.engaged);
  }
});
test("A stopped player may still raise a flag manually. A missed gap earns nothing", () => {
  const g = finalRun();
  g.x = 20;
  advanceFinal(g, 1);
  assert.equal(g.step, 0);
  assert.equal(g.hp, 2);
  g.x = 27;
  g.use();
  assert.equal(g.step, 1);
});
test("Following the visible jump and slide prompts at running speed reaches flag one", () => {
  const g = finalRun();
  const acted = new Set();
  for (let j = 0; j < 720 && !g.step; j++) {
    const cue = g.objective();
    if (!acted.has(cue) && /^(Jump|Slide) now/.test(cue)) {
      acted.add(cue);
      if (cue.startsWith("Jump")) g.jump();
      else g.dash();
    }
    g.update(1 / 120, 1);
  }
  assert.equal(acted.size, 3);
  assert.equal(g.hp, 3);
  assert.equal(g.step, 1);
});

import {
  Circle,
  validCircle,
  mergeCircle,
  routines,
} from "../public/games/kasi-quest-2/circle.mjs";
function firstDance() {
  return new Circle(finalRun(6).p, () => {});
}
function atDance(step = 0) {
  const g = firstDance();
  Object.assign(g.a, { step, arrived: true });
  g.spawn();
  return g;
}
function stepOn(g, n) {
  g.x = g.centre + 3 * (n - 1);
  g.on = true;
  g.floor = -1;
  g.use();
}
test("Only Mamelodi Lightkeeper opens Thembisa. Old saves stay valid and chapters cannot overlap", () => {
  const old = finalRun(5).p;
  assert(valid(old));
  assert.throws(() => new Circle(old, () => {}));
  const g = firstDance();
  assert(valid(g.p));
  assert(!g.p.finale.active);
  assert(!valid({ ...g.p, finale: { ...g.p.finale, active: true } }));
  for (const patch of [
    { step: 5 },
    { step: 3 },
    { cursor: 1 },
    { arrived: true, cursor: 2 },
    { notes: 32768 },
    { notes: -1 },
    { star: true },
    { active: 1 },
    { extra: true },
  ])
    assert(!validCircle({ ...g.a, ...patch }));
  assert.throws(() => new Circle(g.p, () => {}, true));
});
test("Show repeats the full sequence without credit or loss. Slow demonstrations last longer", () => {
  const g = atDance();
  stepOn(g, 0);
  g.assist = true;
  g.dash();
  advanceFinal(g, 2.3);
  assert(g.showing);
  stepOn(g, 1);
  assert.equal(g.a.cursor, 1);
  g.assist = false;
  g.dash();
  advanceFinal(g, 2.3);
  assert(!g.showing);
  assert.equal(g.a.cursor, 1);
  stepOn(g, 2);
  assert(g.a.miss);
  assert.equal(g.a.cursor, 1);
  stepOn(g, 1);
  assert.equal(g.step, 1);
});
test("Falls and retry keep the completed lesson and collected notes", () => {
  const g = atDance(1);
  g.a.arrived = false;
  g.a.notes = 3;
  for (let i = 0; i < 3; i++) {
    g.x = 14;
    g.floor = -1;
    g.y = -3;
    g.update(1 / 120, 0);
  }
  assert(g.failed);
  g.spawn();
  assert.equal(g.hp, 3);
  assert.equal(g.step, 1);
  assert.equal(g.a.notes, 3);
  assert(g.a.miss);
});
test("Captain checks the full pause. Walking or jumping breaks it. Reopening requires a fresh hold", () => {
  const g = atDance(3),
    s = store();
  for (const n of routines[3]) stepOn(g, n);
  advanceFinal(g, 1);
  assert(g.hold > 0);
  assert(save(s, g.p));
  const h = new Circle(load(s).p, () => {});
  assert.equal(h.hold, 0);
  assert.equal(h.a.cursor, 4);
  g.update(1 / 120, 1);
  assert.equal(g.hold, 0);
  assert(g.a.miss);
  stepOn(h, 0);
  h.jump();
  h.update(1 / 120, 0);
  assert.equal(h.hold, 0);
  advanceFinal(h, 1);
  stepOn(h, 0);
  advanceFinal(h, 2.3);
  assert(h.won && !h.a.star);
});
test("Rehearsal can earn a clean star and missing notes without replacing campaign completion", () => {
  const g = atDance(4);
  g.a.miss = true;
  const r = new Circle(g.p, () => {}, true);
  r.x = 4;
  r.update(1 / 120, 0);
  assert(g.a.notes & 1);
  assert(g.won);
  Object.assign(r.a, { step: 3, arrived: true, cursor: 4 });
  r.spawn();
  stepOn(r, 0);
  advanceFinal(r, 2.3);
  assert(r.won && g.a.star && valid(g.p));
  const earlier = { ...firstDance().a, notes: 2, active: false };
  const m = mergeCircle(g.a, earlier);
  assert(
    m.star &&
      m.miss &&
      !m.active &&
      m.step === 4 &&
      m.notes === (g.a.notes | earlier.notes),
  );
});
test("Encrypted guest transfer restores the exact dance prefix and Continue Playing card. Undo works", async () => {
  const g = atDance(2),
    a = store(),
    b = store();
  stepOn(g, 1);
  assert(save(a, g.p));
  const { file, code } = await seal(capture(a).values);
  apply(b, {}, await openFile(file, code), ["kasi-quest-2"]);
  const h = new Circle(load(b).p, () => {});
  assert.equal(h.a.cursor, 1);
  const card = readResumeCards(b)[0];
  assert.match(card.title, /Step into the Circle/);
  assert.match(card.detail, /Step Captain/);
  undo(b);
  assert(!load(b).exists);
});

import {
  Hold,
  validHold,
  mergeHold,
} from "../public/games/kasi-quest-2/hold.mjs";
function bridge(step = 0) {
  const g = new Hold(atDance(4).p, () => {});
  g.a.step = step;
  g.spawn();
  return g;
}
test("Only Circle Leader unlocks Hold That Step. Reject conflicting routes and impossible rewards", () => {
  assert.throws(() => new Hold(atDance(3).p, () => {}));
  const g = bridge();
  assert(valid(g.p));
  for (const patch of [
    { notes: 32768 },
    { step: 6 },
    { step: 1.2 },
    { star: true },
    { active: 1 },
    { left: 10 },
  ])
    assert(!validHold({ ...g.a, ...patch }));
  assert(!valid({ ...g.p, circle: { ...g.p.circle, active: true } }));
  assert(!valid({ ...g.p, circle: { ...g.p.circle, step: 3 } }));
  assert.throws(() => new Hold(g.p, () => {}, true));
});
test("The opposite pad needs a live echo and grounded feet. Completed links survive a reset", () => {
  const g = bridge();
  g.x = g.target;
  g.use();
  assert.equal(g.step, 0);
  g.dash();
  g.use();
  advanceFinal(g, 0.45);
  assert.equal(g.surface(4).y, 0);
  g.x = g.target;
  g.on = false;
  g.use();
  assert.equal(g.step, 0);
  g.on = true;
  g.use();
  assert.equal(g.step, 1);
  g.dash();
  assert.equal(g.x, 17);
  assert.equal(g.surface(4).y, 0);
  assert(g.surface(6).y < 0);
});
test("Expiry costs a heart, retry keeps the checkpoint, and assist doubles crossing time", () => {
  const g = bridge(1);
  g.assist = true;
  g.use();
  advanceFinal(g, 10);
  assert(g.live);
  advanceFinal(g, 8.2);
  assert(!g.live && g.hp === 2 && g.a.miss);
  g.assist = false;
  for (let i = 0; i < 2; i++) {
    g.use();
    advanceFinal(g, 9.2);
  }
  assert(g.failed);
  g.spawn();
  assert.equal(g.step, 1);
  assert.equal(g.hp, 3);
});
test("Twin Deck reverses direction, drops the indicated half and punishes running through either wave", () => {
  for (const step of [2, 3, 4]) {
    const g = bridge(step);
    g.use();
    assert.equal(g.dir, step === 3 ? -1 : 1);
    const side = step === 3 ? 1 : 0;
    assert(Number.isFinite(g.drop(side)));
    assert.equal(Number.isFinite(g.drop(1 - side)), step === 4);
    advanceFinal(g, 1.65);
    assert(g.surface(8 + side).y < 0);
    assert.equal(g.surface(9 - side).y, 0);
    g.x = step === 4 ? 41.55 : 38;
    g.update(1 / 120, 0);
    assert(g.a.miss && !g.live);
    assert.equal(g.step, step);
  }
});
test("A fall resets the copy. A rehearsal can improve a medal without losing the win", () => {
  const g = bridge(1);
  g.use();
  g.x = 24;
  g.on = false;
  g.y = -2.59;
  g.vy = -4;
  g.update(1 / 120, 0);
  assert.equal(g.hp, 2);
  assert.equal(g.x, 17);
  assert(!g.live);
  const p = bridge(5).p,
    r = new Hold(p, () => {}, true);
  r.a.step = 4;
  r.spawn();
  r.use();
  r.x = r.target;
  r.use();
  assert(p.hold.star && p.hold.step === 5);
  const m = mergeHold(p.hold, { ...g.a, active: false, notes: 4 });
  assert(m.star && m.step === 5 && !m.active && m.notes & 4 && validHold(m));
});
test("Guest transfer restores the last link and notes without reviving a timer. My Arcade and undo follow the save", async () => {
  const g = bridge(3),
    a = store(),
    b = store();
  g.a.notes = 143;
  g.use();
  assert(save(a, g.p));
  const { file, code } = await seal(capture(a).values);
  apply(b, {}, await openFile(file, code), ["kasi-quest-2"]);
  const h = new Hold(load(b).p, () => {});
  assert.equal(h.x, 45);
  assert(!h.live);
  assert.equal(h.a.notes, 143);
  const card = readResumeCards(b)[0];
  assert.match(card.title, /Hold That Step/);
  assert.match(card.detail, /Twin Deck/);
  undo(b);
  assert(!load(b).exists);
});

import {
  Spin,
  validSpin,
  mergeSpin,
  allowed,
  targetFor,
} from "../public/games/kasi-quest-2/spin.mjs";
function spinRun(count = 0, choice = 1) {
  const g = new Spin(bridge(5).p, () => {});
  for (let n = 0; n < count; n++) {
    g.selected = g.lead ? (g.last + choice) % 3 : g.target;
    g.use();
    advanceFinal(g, 1.5);
  }
  return g;
}
test("Echo Keeper gates the rotating floor and old saves remain valid", () => {
  assert.throws(() => new Spin(bridge(4).p, () => {}));
  const g = spinRun();
  assert(valid(g.p));
  assert(!valid({ ...g.p, hold: { ...g.p.hold, active: true } }));
  assert(!valid({ ...g.p, hold: { ...g.p.hold, step: 4 } }));
  assert.throws(() => new Spin(g.p, () => {}, true));
  for (const patch of [
    { moves: [2] },
    { moves: [0, 2, 2] },
    { moves: [0, 2, 5] },
    { moves: "0" },
    { moves: Array(16).fill(0) },
    { notes: 1 },
    { star: true },
    { timer: 5 },
  ])
    assert(!validSpin({ ...g.a, ...patch }));
});
test("The floor carries the chosen tile, locks confirmation in motion and reverses the partner ring", () => {
  const g = spinRun(3);
  g.selected = (g.last + 1) % 3;
  g.use();
  assert(g.turning);
  const before = g.angle(),
    other = g.angle(true);
  g.move(1);
  g.use();
  assert.equal(g.step, 4);
  advanceFinal(g, 1.5);
  assert.equal(g.angle(), before + 1);
  assert.equal(g.angle(true), other - 1);
  for (let i = 0; i < 3; i++) assert.equal(g.tile(g.slot(i)), i);
  g.jump();
  assert.equal(g.slot(g.selected), 1);
  g.move(-1);
  assert.equal(g.slot(g.selected), 0);
});
test("Both lead choices work. Spin Master recalls the player's actual moves after reopening", () => {
  for (const choice of [1, 2]) {
    const g = spinRun(13, choice),
      a = store();
    assert(g.memory);
    assert(save(a, g.p));
    const h = new Spin(load(a).p, () => {});
    assert(h.memory);
    assert.equal(h.target, h.a.moves[12]);
    h.dash();
    assert(!h.memory);
    h.selected = h.target;
    h.use();
    advanceFinal(h, 1.5);
    assert.equal(h.target, h.a.moves[11]);
    assert(!allowed(h.a.moves, h.last));
    h.selected = h.target;
    h.use();
    assert(h.won && h.a.star && valid(h.p));
  }
});
test("A missed step or timeout keeps the sequence. Assist removes the deadline but preserves the bonus window", () => {
  const g = spinRun(4);
  advanceFinal(g, 10.2);
  assert.equal(g.hp, 2);
  assert(g.a.miss);
  g.selected = (g.target + 1) % 3;
  g.use();
  g.use();
  assert(g.failed);
  assert.equal(g.step, 4);
  g.spawn();
  g.assist = true;
  advanceFinal(g, 35);
  assert.equal(g.hp, 3);
  assert(!g.quick);
  g.selected = g.target;
  g.use();
  assert.equal(g.step, 5);
  assert.equal(g.a.notes, 15);
});
test("Practice can recover a missing note and clean star without losing the completed route", () => {
  const p = spinRun(15).p;
  p.spin.notes = 0;
  p.spin.star = false;
  p.spin.miss = true;
  const original = [...p.spin.moves],
    r = new Spin(p, () => {}, true);
  while (!r.won) {
    r.selected = r.lead ? (r.last + 2) % 3 : r.target;
    r.use();
    advanceFinal(r, 1.5);
  }
  assert.deepEqual(p.spin.moves, original);
  assert.equal(p.spin.notes, 32767);
  assert(p.spin.star && valid(p));
  assert.equal(targetFor(original), -1);
  const merged = mergeSpin(p.spin, { ...spinRun(6, 2).a, active: false });
  assert(!merged.active && merged.star && validSpin(merged));
  assert.deepEqual(merged.moves, original);
});
test("Guest transfer and undo keep the player-authored sequence and My Arcade resume card", async () => {
  const g = spinRun(14, 2),
    a = store(),
    b = store();
  assert(save(a, g.p));
  const { file, code } = await seal(capture(a).values);
  apply(b, {}, await openFile(file, code), ["kasi-quest-2"]);
  const h = new Spin(load(b).p, () => {});
  assert.deepEqual(h.a, g.a);
  assert.equal(h.target, g.target);
  const card = readResumeCards(b)[0];
  assert.match(card.title, /The Floor Is Yours/);
  assert.match(card.detail, /14\/15 steps/);
  undo(b);
  assert(!load(b).exists);
});
import {
  Backstage,
  validBackstage,
  mergeBackstage,
  allNotes,
  beat as stageBeat,
} from "../public/games/kasi-quest-2/backstage.mjs";
function stageAt(step = 0) {
  const p = spinRun(15).p;
  p.backstage = { active: false, step, notes: 0, miss: false, star: false };
  return new Backstage(p, () => {});
}
test("Floor Captain opens Backstage Double without invalidating earlier saves", () => {
  const earlier = spinRun(14).p;
  assert(valid(earlier));
  assert.throws(() => new Backstage(earlier, () => {}));
  const g = stageAt();
  assert(valid(g.p));
  assert.throws(() => new Backstage(g.p, () => {}, true));
  assert(!valid({ ...g.p, spin: { ...g.p.spin, active: true } }));
  for (const change of [
    { step: -1 },
    { step: 15 },
    { step: 1.5 },
    { notes: allNotes + 1 },
    { star: true },
    { extra: true },
    { miss: 0 },
  ]) {
    assert(!validBackstage({ ...g.a, ...change }));
  }
});
test("Echo powers the lift, Pin opens only its far bridge and a fall restores the pin", () => {
  const g = stageAt();
  assert.equal(g.context(), "Echo");
  g.use();
  advanceFinal(g, 1);
  assert(g.liftY > 0 && g.surface(3).y < 0);
  g.x = g.target;
  g.use();
  assert.equal(g.step, 0);
  g.x = g.mid;
  g.use();
  advanceFinal(g, 0.6);
  assert.equal(g.step, 1);
  assert(g.surface(3).y > 0);
  g.x = g.target;
  g.y = -3;
  g.floor = -1;
  g.update(1 / 120, 0);
  assert.equal(g.hp, 2);
  assert.equal(g.x, g.mid);
  assert(g.a.miss && g.pinned);
  g.dash();
  assert.equal(g.x, g.mid);
});
test("Each raised flat reverses travel and changes the geometry of the way back", () => {
  const a = stageAt(0),
    b = stageAt(2),
    c = stageAt(6);
  for (const g of [a, b, c]) {
    g.use();
    advanceFinal(g, 1);
  }
  assert.equal(a.dir, -b.dir);
  assert.equal(b.raised, 1);
  assert.equal(c.raised, 2);
  assert.equal(a.surface(0).r,a.surface(1).l);
  assert.equal(a.surface(1).r,a.surface(2).l);
  assert(b.surface(1).y > a.surface(1).y && c.surface(1).y > b.surface(1).y);
  assert(c.surface(1).r - c.surface(1).l < b.surface(1).r - b.surface(1).l);
});
test("A moving hem costs one heart. Retry keeps the pin. Assistance clears the hem and opens the tie", () => {
  const g = stageAt(13);
  for (let i = 0; i < 3; i++) {
    g.x = g.hems[1].x;
    g.floor = -1;
    g.y = 0.55;
    g.update(1 / 120, 0);
    assert.equal(g.x, g.mid);
  }
  assert(g.failed);
  g.spawn();
  assert(g.pinned && g.hp === 3);
  g.assist = true;
  assert.deepEqual(g.hems, []);
  g.x = g.target;
  g.use();
  assert(g.won && !g.a.star);
});
test("The three ties stay locked through WAIT and accept the gold cue without sound", () => {
  for (const step of [9, 11, 13]) {
    const g = stageAt(step);
    g.x = g.target;
    g.y = 0;
    assert.equal(g.context(), "Wait");
    g.use();
    assert.equal(g.step, step);
    assert.equal(g.hp, 3);
    advanceFinal(g, stageBeat * 2.5);
    g.use();
    assert.equal(g.step, step + 1);
    assert.equal(g.a.star, step === 13);
  }
});
test("Replay and late saves retain the win, collected notes and clean star", () => {
  const g = stageAt(14);
  g.a.star = true;
  g.a.notes = 1;
  const r = new Backstage(g.p, () => {}, true);
  assert.equal(r.step, 0);
  assert.equal(r.p.backstage.step, 14);
  const merged = mergeBackstage(g.a, { ...r.a, active: false, notes: 2 });
  assert.deepEqual(merged, {
    active: false,
    step: 14,
    notes: 3,
    miss: false,
    star: true,
  });
});
test("Encrypted guest transfer, Continue Playing and undo preserve a pinned boss lift", async () => {
  const g = stageAt(11),
    a = store(),
    b = store();
  assert(save(a, g.p));
  const { file, code } = await seal(capture(a).values);
  apply(b, {}, await openFile(file, code), ["kasi-quest-2"]);
  const h = new Backstage(load(b).p, () => {});
  assert(h.pinned && h.fight && h.x === h.mid);
  assert.deepEqual(h.a, g.a);
  const card = readResumeCards(b)[0];
  assert.match(card.title, /Backstage Double/);
  assert.match(card.detail, /Lift pinned/);
  undo(b);
  assert(!load(b).exists);
});


test("The open hall has a continuous floor for the victory dance",()=>{
 const g=stageAt(14);
 const floor=Array.from({length:5},(_,i)=>g.surface(i)).sort((a,b)=>a.l-b.l);
 for(let i=0;i<5;i++){assert.equal(floor[i].y,0);if(i)assert(Math.abs(floor[i-1].r-floor[i].l)<1e-8)}
});
import {
  Mirror,
  answer as duetAnswer,
  validMirror,
  mergeMirror,
  padX,
  beat as mirrorBeat,
  allNotes as mirrorNotes,
} from "../public/games/kasi-quest-2/mirror.mjs";
function mirrorRun() {
  return new Mirror(stageAt(14).p, () => {});
}
function landOn(g, n) {
  g.x = padX(n);
  g.jump();
  advanceFinal(g, 1);
}
test("Stage Director gates the finale and existing 4.4 saves remain valid", () => {
  const old = stageAt(13).p;
  assert(valid(old));
  assert.throws(() => new Mirror(old, () => {}));
  const g = mirrorRun();
  assert(valid(g.p));
  assert(!g.p.backstage.active);
  assert.throws(() => new Mirror(g.p, () => {}, true));
  assert(!valid({ ...g.p, backstage: { ...g.p.backstage, active: true } }));
  for (const patch of [
    { step: 1 },
    { step: -1 },
    { step: 37 },
    { step: 2.5 },
    { notes: 1 },
    { notes: mirrorNotes + 1 },
    { star: true },
    { miss: 0 },
    { extra: 1 },
  ]) {
    assert(!validMirror({ ...g.a, ...patch }));
  }
});
test("Three duets use direct, reversed and reflected calls including a centre pad", () => {
  assert.deepEqual(
    Array.from({ length: 12 }, (_, i) => duetAnswer(i)),
    [
      [1, 2],
      [2, 3],
      [3, 5],
      [5, 3],
      [3, 5],
      [5, 2],
      [2, 4],
      [4, 2],
      [2, 5],
      [5, 3],
      [3, 1],
      [1, 5],
    ],
  );
});
test("All 36 checkpoints survive a fresh load with the correct next action", () => {
  const a = store();
  let g = mirrorRun();
  for (let i = 1; i <= 36; i++) {
    if (g.phase === 0) {
      g.x = padX(g.source);
      g.use();
    } else if (g.phase === 1) landOn(g, g.target);
    else {
      g.clock = 0;
      g.use();
    }
    assert.equal(g.step, i);
    assert(save(a, g.p));
    const before = { ...g.a };
    g = new Mirror(load(a).p, () => {});
    assert.deepEqual(g.a, before);
    assert.equal(
      g.context(),
      i === 36 ? "Dance" : ["Echo", "Return", "Sync"][i % 3],
    );
    if (g.phase) assert.equal(g.pad, g.phase === 1 ? g.source : g.target);
  }
  assert(g.won && g.a.star);
  assert.equal(g.noteMask, mirrorNotes);
  g.use();
  assert.equal(g.pose, 1);
});
test("Walking, jumping onto the wrong tile and returning never consume an echo", () => {
  const g = mirrorRun();
  g.use();
  g.x = padX(2);
  advanceFinal(g, 0.2);
  assert.equal(g.phase, 1);
  landOn(g, 3);
  assert.equal(g.phase, 1);
  assert.equal(g.hp, 3);
  g.use();
  assert.equal(g.pad, 1);
  assert.equal(g.phase, 1);
  landOn(g, 2);
  assert.equal(g.phase, 2);
  g.jump();
  g.update(1 / 120, 1);
  assert.equal(g.pad, 2);
});
test("A missed beat is safe, a normal sync advances and assistance keeps gold accessible", () => {
  const g = mirrorRun();
  g.use();
  landOn(g, 2);
  g.clock = 3 * mirrorBeat;
  g.use();
  assert.equal(g.phase, 2);
  assert.equal(g.hp, 3);
  g.clock = mirrorBeat * 1.2;
  g.use();
  assert.equal(g.step, 3);
  assert.equal(g.noteMask, 1);
  g.use();
  landOn(g, 3);
  g.assist = true;
  g.clock = mirrorBeat * 3.8;
  g.use();
  assert.equal(g.step, 6);
  assert.equal(g.noteMask, 13);
});
test("Three wrong echo placements allow a retry at the same pair and keep earned notes", () => {
  const g = mirrorRun();
  g.use();
  landOn(g, 2);
  g.clock = 0;
  g.use();
  g.x = padX(4);
  for (let i = 0; i < 3; i++) g.use();
  assert(g.failed && g.a.miss);
  g.spawn();
  assert.equal(g.hp, 3);
  assert.equal(g.step, 3);
  assert.equal(g.noteMask, 3);
});
test("A clean replay fills missing notes without erasing a completed story", () => {
  const g = mirrorRun();
  g.a.miss = true;
  while (!g.won) {
    g.x = padX(g.source);
    g.use();
    landOn(g, g.target);
    g.clock = mirrorBeat * 1.1;
    g.use();
  }
  assert(!g.a.star);
  assert.notEqual(g.noteMask, mirrorNotes);
  const h = new Mirror(g.p, () => {}, true);
  h.assist = true;
  while (!h.won) {
    h.x = padX(h.source);
    h.use();
    landOn(h, h.target);
    h.use();
    assert(valid(g.p));
    assert.equal(g.a.step, 36);
  }
  assert(g.a.star);
  assert.equal(g.noteMask, mirrorNotes);
  const m = mergeMirror(g.a, {
    active: false,
    step: 0,
    notes: 0,
    star: false,
    miss: false,
  });
  assert(validMirror(m) && m.star && !m.active);
});
test("Transfer, My Arcade and undo retain the pending dance response", async () => {
  const g = mirrorRun(),
    a = store(),
    b = store();
  g.use();
  landOn(g, 2);
  assert(save(a, g.p));
  const { file, code } = await seal(capture(a).values);
  apply(b, {}, await openFile(file, code), ["kasi-quest-2"]);
  const h = new Mirror(load(b).p, () => {});
  assert.equal(h.phase, 2);
  assert.equal(h.pad, 2);
  const card = readResumeCards(b)[0];
  assert.match(card.title, /The Mirror Crew/);
  assert.match(card.detail, /Sync/);
  undo(b);
  assert(!load(b).exists);
});

import {
  Shower,
  validShower,
  mergeShower,
  allSuns,
  wind as valleyWind,
  beat as rainBeat,
  latch as marketLatch,
} from "../public/games/kasi-quest-2/shower.mjs";
function showerRun(step = 0) {
  const p = mirrorRun().p;
  Object.assign(p.mirror, { step: 36, notes: 0x555555 });
  const g = new Shower(p, () => {});
  g.a.step = step;
  g.spawn();
  return g;
}
test("Umlazi requires all three duets, with no optional notes or star required", () => {
  const p = mirrorRun().p;
  assert.throws(() => new Shower(p, () => {}));
  const g = showerRun();
  assert(valid(g.p));
  assert.throws(() => new Shower(g.p, () => {}, true));
  g.p.mirror.active = true;
  assert(!valid(g.p));
  g.p.mirror.active = false;
  g.p.mirror.step = 35;
  assert(!valid(g.p));
});
test("Reject corrupt market checkpoints, sun masks and early stars", () => {
  const g = showerRun();
  for (const change of [
    { step: 11 },
    { step: 1.5 },
    { suns: -1 },
    { suns: allSuns + 1 },
    { star: true },
    { active: 1 },
    { extra: 0 },
  ])
    assert(!validShower({ ...g.a, ...change }));
});
test("Gecko telegraphs both blasts and the final opening is shorter", () => {
  for (let i = 3; i < 5; i++) {
    const end = (9 - i) * rainBeat;
    assert.equal(valleyWind(i, end - 0.01).state, "calm");
    assert.equal(valleyWind(i, end + 0.01).state, "warning");
    assert.equal(valleyWind(i, end + 2 * rainBeat + 0.01).state, "gust");
    assert.equal(valleyWind(i, end + 6 * rainBeat + 0.01).state, "calm");
  }
});
test("No latch from the air, at a distance or in strong wind. Steady air lets the player fasten it", () => {
  const g = showerRun(1);
  g.use();
  assert.equal(g.step, 1);
  g.x = marketLatch(0);
  g.clock = 12 * rainBeat;
  g.use();
  assert.equal(g.step, 1);
  g.assist = true;
  g.on = false;
  g.use();
  assert.equal(g.step, 1);
  g.on = true;
  g.use();
  assert.equal(g.step, 2);
  g.use();
  assert.equal(g.step, 2);
});
test("Shelter survives a full cycle. Three gust hits allow retry from that post", () => {
  const g = showerRun(7);
  advanceFinal(g, 10);
  assert.equal(g.hp, 3);
  for (let i = 0; i < 3; i++) {
    g.x = g.checkpoint + 3;
    g.clock = 9 * rainBeat;
    g.update(1 / 60, 0);
    assert.equal(g.x, g.checkpoint);
  }
  assert(g.failed && g.a.miss);
  g.spawn();
  assert.equal(g.hp, 3);
  assert.equal(g.x, 75);
  assert(!g.failed);
});
test("Every market checkpoint reopens at a safe position and keeps its collection", () => {
  const a = store(),
    g = showerRun();
  for (let i = 0; i <= 10; i++) {
    g.a.step = i;
    g.a.suns = (1 << (i * 2)) - 1;
    assert(save(a, g.p));
    const h = new Shower(load(a).p, () => {});
    assert.equal(h.x, 3 + 20 * Math.floor(i / 2) + 12 * (i % 2));
    advanceFinal(h, 5);
    assert.equal(h.hp, 3);
    assert.equal(h.step, i);
    assert.equal(h.a.suns & g.a.suns, g.a.suns);
  }
});
test("Winning replay restores the star. Falling after victory preserves it", () => {
  const g = showerRun(10);
  g.a.suns = allSuns;
  g.a.miss = true;
  const h = new Shower(g.p, () => {}, true);
  h.assist = true;
  for (let i = 0; i < 5; i++) {
    h.x = marketLatch(i) - 8;
    h.update(1 / 60, 0);
    h.x = marketLatch(i);
    h.use();
    assert.equal(g.a.step, 10);
  }
  assert(h.won && g.a.star);
  h.miss("fall");
  assert.equal(h.hp, 3);
  assert.deepEqual(
    mergeShower(g.a, {
      active: false,
      step: 0,
      suns: 0,
      miss: false,
      star: false,
    }),
    { ...g.a, active: false },
  );
});
test("Umlazi transfers, appears in Continue Playing and supports undo", async () => {
  const g = showerRun(9),
    a = store(),
    b = store();
  assert(save(a, g.p));
  const { file, code } = await seal(capture(a).values);
  apply(b, {}, await openFile(file, code), ["kasi-quest-2"]);
  const h = new Shower(load(b).p, () => {});
  assert.equal(h.x, 95);
  const card = readResumeCards(b)[0];
  assert.match(card.title, /After the Shower/);
  assert.match(card.detail, /Final sail · Shelter post/);
  undo(b);
  assert(!load(b).exists);
});

import {
  Valley,
  validValley,
  mergeValley,
  allNotes as valleyNotes,
  beat as valleyBeat,
  stops as valleyStops,
  phrases as valleyTunes,
} from "../public/games/kasi-quest-2/valley.mjs";
function flyFrom(step = 0) {
  const p = showerRun(10).p;
  const g = new Valley(p, () => {});
  g.a.step = step;
  g.spawn();
  return g;
}
function flyTicks(g, n, d, hold) {
  while (n-- > 0) g.update(1 / 120, d, hold);
}
function flyUntil(g, predicate, d, hold, limit = 900) {
  while (!predicate() && limit-- > 0) g.update(1 / 120, d, hold);
  assert(predicate(), g.objective());
}
function flyLeg(g) {
  const from = g.step;
  flyUntil(g, () => g.air.up, 0, false);
  g.jump();
  flyUntil(g, () => g.x >= g.target.x - 0.46, 1, true);
  assert.match(g.objective(), /RELEASE/);
  flyUntil(g, () => g.step > from, 0, false);
}
test("The drying deck unlocks Glide training without requiring suns or a star", () => {
  const p = showerRun(9).p;
  assert(valid(p));
  assert.throws(() => new Valley(p, () => {}));
  const g = flyFrom();
  assert(valid(g.p));
  assert.throws(() => new Valley(g.p, () => {}, true));
  g.p.shower.active = true;
  assert(!valid(g.p));
  g.p.shower.active = false;
  g.p.shower.step = 9;
  assert(!valid(g.p));
});
test("Reject unvisited note groups, impossible landing medals and malformed valley saves", () => {
  const g = flyFrom();
  for (const patch of [
    { step: -1 },
    { step: 6 },
    { step: 1.5 },
    { notes: 8 },
    { notes: -1 },
    { centres: 1 },
    { star: true },
    { active: 1 },
    { extra: 1 },
  ])
    assert(!validValley({ ...g.a, ...patch }));
});
test("Five physical flights, five distinct flute responses and every saved landing", () => {
  let g = flyFrom();
  const a = store(),
    music = [];
  for (let i = 0; i < 5; i++) {
    g.emit = (k) => {
      if (k === "flute") music.push(valleyTunes[g.step].join(","));
    };
    flyLeg(g);
    assert.equal(g.step, i + 1);
    assert(valid(g.p));
    assert(save(a, g.p));
    g = new Valley(load(a).p, () => {});
    assert.equal(g.x, valleyStops[i + 1]);
    assert(g.on);
  }
  assert.equal(new Set(music).size, 5);
  assert(g.won && g.a.star);
  assert.equal(g.a.notes, valleyNotes);
  assert.equal(g.a.centres, 31);
  flyTicks(g, 330, 1, false);
  assert(g.x > 111);
});
test("Release folds the wing, holding again recovers lift, and tapping alone cannot cross", () => {
  const g = flyFrom();
  g.jump();
  flyTicks(g, 80, 1, true);
  assert(g.gliding && g.lifted);
  flyTicks(g, 5, 1, false);
  assert(!g.gliding);
  flyTicks(g, 8, 1, true);
  assert(g.gliding);
  g.dash();
  g.jump();
  flyUntil(g, () => g.hp === 2, 1, false);
  assert.equal(g.step, 0);
});
test("Launch commits the fin direction even across a change of wind", () => {
  const g = flyFrom(3);
  g.clock = 11 * valleyBeat - 0.02;
  assert(g.air.up);
  g.jump();
  flyTicks(g, 120, 1, true);
  assert(!g.air.up && g.lifted);
  flyUntil(g, () => g.near, 1, true);
  flyUntil(g, () => g.step === 4, 0, false);
});
test("Three downwind attempts lead to retry at the flute player. Steady lift opens both perches", () => {
  const g = flyFrom(2);
  for (let i = 0; i < 3; i++) {
    assert(!g.air.up);
    g.jump();
    flyUntil(g, () => g.hp === 2 - i, 1, true);
  }
  assert(g.failed && g.a.miss);
  g.spawn();
  assert.equal(g.x, 37);
  assert.equal(g.hp, 3);
  g.assist = true;
  flyLeg(g);
  flyLeg(g);
  const target = g.target;
  flyTicks(g, 89, 0, false);
  assert.deepEqual(g.target, target);
  flyLeg(g);
  assert(g.won && !g.a.star);
});
test("Holding the wing through landing misses. A retry keeps notes and gives a safe start", () => {
  const g = flyFrom();
  g.jump();
  flyUntil(g, () => g.near, 1, true);
  flyUntil(g, () => g.hp === 2, 0, true);
  assert.equal(g.a.notes, 7);
  assert.equal(g.x, 2);
  flyTicks(g, 120, 1, false);
  assert.equal(g.x, 2);
});
test("A replay can earn clean flight without overwriting the hillside checkpoint", () => {
  const g = flyFrom(5);
  g.a.miss = true;
  const h = new Valley(g.p, () => {}, true);
  for (let i = 0; i < 5; i++) {
    flyLeg(h);
    assert.equal(g.a.step, 5);
    assert(valid(g.p));
  }
  assert(g.a.star);
  assert.equal(g.a.notes, valleyNotes);
  assert.deepEqual(mergeValley(g.a, flyFrom(1).a), g.a);
});
test("Guest transfer, Continue Playing and undo retain the second perch approach", async () => {
  const g = flyFrom(3),
    a = store(),
    b = store();
  g.jump();
  flyTicks(g, 100, 1, true);
  assert(save(a, g.p));
  const { file, code } = await seal(capture(a).values);
  apply(b, {}, await openFile(file, code), ["kasi-quest-2"]);
  const h = new Valley(load(b).p, () => {});
  assert.equal(h.x, 56);
  assert.equal(h.a.notes, g.a.notes);
  const card = readResumeCards(b)[0];
  assert.match(card.title, /Catch the Valley/);
  assert.match(card.detail, /East perch/);
  undo(b);
  assert(!load(b).exists);
});

test("The first release cue reaches the Ray across 180 phases of its moving landing", () => {
  for (let i = 0; i < 180; i++) {
    const g = flyFrom(4);
    g.t = i / 20;
    g.clock = 2.3;
    g.jump();
    flyUntil(g, () => g.objective().startsWith("RELEASE"), 1, true);
    flyUntil(g, () => g.won, 0, false);
    assert.equal(g.hp, 3);
  }
});

import {Delivery,validDelivery} from "../public/games/kasi-quest-2/delivery.mjs";
test("Market Delivery unlocks on the hillside and rejects invalid or premature rewards",()=>{
  assert.throws(()=>new Delivery(flyFrom(4).p,()=>{}));
  const g=new Delivery(flyFrom(5).p,()=>{});
  assert(valid(g.p));assert.equal(g.p.valley.active,false);
  assert(!validDelivery({...g.a,star:true}));assert(!validDelivery({...g.a,step:5}));
  assert(!valid({...g.p,valley:{...g.p.valley,active:true}}));
});
test("Delivery checkpoints survive transfer, retry and replay, including a later first-swing star",async()=>{
  const a=store(),b=store();
  let g=new Delivery(flyFrom(5).p,()=>{});
  function land(){
    const start=g.step;
    g.jump();flyUntil(g,()=>Math.abs(g.x-(start===0?19:39))<=.2,1,true);
    flyUntil(g,()=>g.step===start+1,0,false);
  }
  function catchBasket(){
    const start=g.step,dir=Math.sign(g.mark-g.x);
    flyUntil(g,()=>g.aligned,dir,false);
    flyUntil(g,()=>g.step===start+1,0,false);
  }
  land();flyUntil(g,()=>g.a.missed,0,false);assert(save(a,g.p));
  const {file,code}=await seal(capture(a).values);
  apply(b,{},await openFile(file,code),["kasi-quest-2"]);
  assert.match(readResumeCards(b)[0].detail,/Produce net/);
  g=new Delivery(load(b).p,()=>{});assert.equal(g.a.missed,true);
  catchBasket();land();catchBasket();assert(g.won);assert(!g.a.star);
  assert(save(b,g.p));
  g=new Delivery(load(b).p,()=>{},true);
  land();catchBasket();assert.equal(g.p.delivery.step,4);
  land();catchBasket();assert(g.p.delivery.star);assert(save(b,g.p));
  assert.match(readResumeCards(b)[0].detail,/Woven wing trim.*First swing/);
});

test("Glide can tow both nets into position before touchdown", () => {
  const g = new Delivery(flyFrom(5).p, () => {});
  for (const mark of [17, 41]) {
    g.jump();
    flyUntil(g, () => g.x >= mark, 1, true);
    assert(g.gliding && g.aligned);
    flyUntil(g, () => g.catching, 0, false);
    flyUntil(g, () => !g.catching, 0, false);
  }
  assert(g.won && g.a.star);
});

test("Three failed launches allow a retry from the last completed delivery", () => {
  const g = new Delivery(flyFrom(5).p, () => {});
  g.a.step = 2;
  g.spawn();
  for (let hp = 2; hp >= 0; hp--) {
    g.jump();
    flyUntil(g, () => g.hp === hp, 1, false);
  }
  assert(g.failed);
  g.spawn();
  assert.equal(g.x, 19);
  assert.equal(g.hp, 3);
  assert.equal(g.step, 2);
});

import {Ridge, validRidge, valveX, rimX} from "../public/games/kasi-quest-2/ridge.mjs";
function startRidge() {
  const p = flyFrom(5).p;
  const delivery = new Delivery(p, () => {});
  delivery.a.step = 4;
  return new Ridge(p, () => {});
}
test("Rainbreak Ridge requires both deliveries and validates every rim against its earned landing", () => {
  const g = startRidge();
  assert(valid(g.p)); assert.equal(g.p.delivery.active, false);
  assert.throws(() => new Ridge(flyFrom(5).p, () => {}));
  assert.throws(() => new Ridge(g.p, () => {}, true));
  assert(!validRidge({...g.a, rims:1}));
  assert(!validRidge({...g.a, step:7, rims:8}));
  assert(!valid({...g.p, delivery:{...g.p.delivery,active:true}}));
});
test("The three gutter feeds drive three distinct fan cycles and marked landings", () => {
  const g = startRidge(), periods=[];
  for(let i=0;i<3;i++){
    g.use();assert(g.climb);assert.equal(g.gates,i+1);
    flyUntil(g,()=>!g.gust,0,false);periods.push(g.clock);
    flyUntil(g,()=>g.gust,0,false);
    g.jump();flyUntil(g,()=>g.x>=rimX[i+1]-.4,1,true);
    flyUntil(g,()=>!g.climb,0,false);
    assert(valid(g.p));assert.equal(g.a.rims,(1<<(i+1))-1);
  }
  assert(periods[0]>periods[1] && periods[1]>periods[2]);assert(g.fight);
});
test("A missed lift can be retried from its powered gutter and assist gives steady lift", () => {
  const g=startRidge();g.use();
  for(let hp=2;hp>=0;hp--){
    flyUntil(g,()=>!g.gust,0,false);g.jump();
    flyUntil(g,()=>g.hp===hp,1,true);
    assert.equal(g.step,1);
  }
  assert(g.failed);g.spawn();g.assist=true;
  for(let i=0;i<900;i++){g.update(1/120,0,false);assert(g.gust)}
});
test("Boss bursts knock the player back and only the dry gap seals each numbered valve", async ()=>{
  const g=startRidge(), a=store(), b=store();g.a.step=6;g.a.rims=5;g.spawn();
  g.use();assert.equal(g.step,6);
  for(let i=0;i<3;i++){
    g.x=valveX[i];g.use();assert.equal(g.step,6+i);
    g.update(1/120,0,false);assert.equal(g.hp,2);
    flyUntil(g,()=>g.spray==="gap",0,false);g.x=valveX[i];g.use();
    assert.equal(g.step,7+i);assert(valid(g.p));assert(save(a,g.p));
    if(i===0){
      const {file,code}=await seal(capture(a).values);
      apply(b,{},await openFile(file,code),["kasi-quest-2"]);
      const reopened=new Ridge(load(b).p,()=>{});
      assert.equal(reopened.x,valveX[0]);assert.match(readResumeCards(b)[0].detail,/1\/3 valves/);
    }
  }
  assert(g.won);assert.match(readResumeCards(a)[0].detail,/Ridge organ powered/);
  const replay=new Ridge(load(a).p,()=>{},true);
  assert.equal(replay.step,0);assert.equal(replay.p.ridge.step,9);
});

test("The organ plays at its pipes and replay can fill a missed rim on a completed save", () => {
  const p = startRidge().p;
  p.ridge.step = 9;
  p.ridge.rims = 6;
  const notes = [];
  const cleared = new Ridge(p, kind => notes.push(kind));
  cleared.x = 48;
  cleared.use();
  assert(!notes.includes("organ"));
  cleared.x = 59.15;
  cleared.use();
  assert(notes.includes("organ"));

  const run = new Ridge(p, () => {}, true);
  run.use();
  run.jump();
  flyUntil(run, () => run.x >= rimX[1] - .3, 1, true);
  flyUntil(run, () => run.step === 2, 0, false);
  assert.equal(p.ridge.step, 9);
  assert.equal(p.ridge.rims, 7);
  assert(valid(p));
});

import {WindOrgan, pipes as organPipes, beatLength, validWind, mergeWind} from "../public/games/kasi-quest-2/wind-organ.mjs";
function startOrgan() {
  const p=startRidge().p;
  p.ridge.step=9;
  return new WindOrgan(p,()=>{});
}
function walkOrgan(g,x) {
  const dir=Math.sign(x-g.x);
  if(dir)flyUntil(g,()=>dir*(g.x-x)>=-.04,dir,false,1500);
}
function rideOrgan(g,i) {
  const p=organPipes[i];
  walkOrgan(g,p.mouth);
  flyUntil(g,()=>g.objective().startsWith("LIFT"),0,false);
  g.jump();
  flyUntil(g,()=>g.y>=p.height+1.47,0,true);
  flyUntil(g,()=>g.x>=p.valve-.25,1,true);
  flyUntil(g,()=>g.rail===i,0,false);
}
test("Wind Organ opens from the powered ridge, preserves old saves and rejects impossible valve masks",()=>{
  const p=startRidge().p;
  assert(valid(p));assert.throws(()=>new WindOrgan(p,()=>{}));
  const g=startOrgan();assert(valid(g.p));assert(!g.p.ridge.active);
  assert.throws(()=>new WindOrgan(g.p,()=>{},true));
  for(const patch of [{reached:8},{tuned:1},{anchor:2},{anchor:6},{tuned:-1}])assert(!validWind({...g.a,...patch}));
  assert(!valid({...g.p,ridge:{...g.p.ridge,active:true}}));
});
test("All six valve orders are completable and early pulses leave the valve singing",()=>{
  for(const a of [0,1,2])for(const b of [0,1,2].filter(i=>i!==a)){
    const g=startOrgan();let mask=0;
    for(const i of [a,b,3-a-b]){
      rideOrgan(g,i);assert.equal(g.a.anchor,i);assert(valid(g.p));
      assert(!g.rest);g.use();assert.equal(g.a.tuned,mask);
      flyUntil(g,()=>g.rest,0,false);g.use();mask|=1<<i;
      assert.equal(g.a.tuned,mask);assert(valid(g.p));
      if(!g.won){g.dash();assert.equal(g.a.anchor,3+i)}
    }
    assert(g.won);
  }
});
test("Bellows pulls a premature launch back to the street and reverses to lift",()=>{
  const g=startOrgan();walkOrgan(g,organPipes[2].mouth);
  flyUntil(g,()=>!g.suction,0,false);flyUntil(g,()=>g.suction,0,false);
  g.jump();flyUntil(g,()=>g.on,0,true);
  assert.equal(g.y,0);assert.equal(g.a.reached,0);
  flyUntil(g,()=>!g.suction,0,false);g.jump();
  flyUntil(g,()=>g.y>5.5,0,true);
  flyUntil(g,()=>g.suction && g.vy<0,0,true);
  assert(g.y>0);assert(g.y<8);
});
test("Partial and completed organ saves round-trip through guest transfer and replay",async()=>{
  const g=startOrgan(), a=store(), b=store();rideOrgan(g,1);
  assert(save(a,g.p));const {file,code}=await seal(capture(a).values);
  apply(b,{},await openFile(file,code),["kasi-quest-2"]);
  const h=new WindOrgan(load(b).p,()=>{});assert.equal(h.rail,1);
  assert.match(readResumeCards(b)[0].detail,/Crosswind valve balcony/);
  for(const i of [1,2,0]){
    if(i!==1)rideOrgan(h,i);
    flyUntil(h,()=>h.rest,0,false);h.use();
    if(!h.won)h.dash();
  }
  assert(save(b,h.p));assert.match(readResumeCards(b)[0].detail,/Flute earned/);
  const replay=new WindOrgan(load(b).p,()=>{},true);
  assert(!replay.won);rideOrgan(replay,2);
  assert(save(b,replay.p));assert.equal(load(b).p.wind.tuned,7);
  assert.deepEqual(mergeWind({active:true,reached:2,tuned:2,anchor:1},{active:true,reached:4,tuned:0,anchor:2}),
    {active:true,reached:6,tuned:2,anchor:2});
});
test("Assist expands the rest, keeps alternating air and the Wind Organ gives its own beat cues",()=>{
  const g=startOrgan();rideOrgan(g,2);g.clock=7.7*beatLength;
  assert(!g.rest);g.assist=true;assert(g.rest);
  const events=[];g.emit=k=>events.push(k);g.clock=0;
  flyTicks(g,110,0,false);assert(events.includes("windBeat"));
  flyUntil(g,()=>g.rest,0,false);g.use();g.dash();g.clock=0;
  assert(g.suction);g.clock=1.1*beatLength;assert(!g.suction);
});

import {FootworkClub,validClub,mergeClub} from "../public/games/kasi-quest-2/footwork.mjs";
function clubFixture(){
  const {p}=startOrgan();Object.assign(p.wind,{reached:7,tuned:7,anchor:2});
  return new FootworkClub(p,()=>{});
}
test("Footwork Club unlocks after the flute and preserves earlier saves",()=>{
  const old=startOrgan().p;assert(valid(old));
  assert.throws(()=>new FootworkClub(old,()=>{}));
  const g=clubFixture();assert(valid(g.p));assert(!g.p.wind.active);
  assert(!valid({...g.p,wind:{...g.p.wind,active:true}}));
  assert(!validClub({active:true,step:12}));
  assert.deepEqual(mergeClub({active:true,step:8},{active:false,step:3}),{active:false,step:8});
});
test("Footwork needs the matching pose at the mark, bells within reach and both relay legs",()=>{
  const g=clubFixture(),dt=1/120;
  for(let i=0;i<11;i++){
    const {x,move}=g.target;
    g.use();assert.equal(g.step,i);
    while(Math.abs(g.x-x)>.2)g.update(dt,Math.sign(x-g.x));
    if(move==="bell")g.use();
    else{
      for(let k=0;k<400&&!g.coaching;k++)g.update(dt,0);
      assert(g.coaching);assert.equal(g.step,i);
      while(!g.ready)g.update(dt,0);
      if(move==="jump")g.jump();else g.dash();
      for(let k=0;k<100&&g.step===i;k++)g.update(dt,0);
    }
    assert.equal(g.step,i+1);assert(valid(g.p));
  }
  assert(g.won);g.use();assert.equal(g.x,40);g.use();assert.equal(g.x,25);
  const replay=new FootworkClub(g.p,()=>{},true);assert.equal(replay.step,0);assert.equal(replay.p.club.step,11);
});
test("Club checkpoints transfer, resume at the previous mark and show in My Arcade",async()=>{
  const g=clubFixture(),a=store(),b=store();g.a.step=6;assert(save(a,g.p));
  const {file,code}=await seal(capture(a).values);apply(b,{},await openFile(file,code),["kasi-quest-2"]);
  const next=new FootworkClub(load(b).p,()=>{});assert.equal(next.x,30);assert.equal(next.step,6);
  assert.match(readResumeCards(b)[0].detail,/padded arm/);
});

import { Rebound, validRebound, mergeRebound } from "../public/games/kasi-quest-2/rebound.mjs";
function reboundFixture(){
  const {p}=clubFixture();p.club.step=11;
  return new Rebound(p,()=>{});
}
test("Spring Step requires the relay and a charged landing; assist spends the same charge",()=>{
  assert.throws(()=>new Rebound(clubFixture().p,()=>{}));
  const g=reboundFixture(), dt=1/120;
  g.x=g.target.x;g.assist=true;g.jump();assert(!g.boost);
  for(let i=0;i<180&&!g.boost;i++){g.update(dt,0);g.use();assert.equal(g.step,0)}
  assert(g.boost);
  for(let i=0;i<180&&!g.ready;i++)g.update(dt,0);
  assert(g.ready);g.use();assert.equal(g.step,1);assert(valid(g.p));
});
test("Spring Jack gates both rings, and guest transfer retains the earned terrace and its resume card",async()=>{
  const g=reboundFixture();g.a.step=3;g.x=g.target.x;g.y=4;g.boost=true;g.clock=1.8;
  assert(!g.ready);g.use();assert.equal(g.step,3);
  g.clock=0;g.use();assert.equal(g.step,4);assert(!g.ready);
  assert(!validRebound({...g.a,terrace:true}));assert(!valid({...g.p,club:{active:true,step:11}}));
  Object.assign(g.a,{step:5,upper:1,terrace:true});
  const a=store(),b=store();assert(save(a,g.p));
  const {file,code}=await seal(capture(a).values);apply(b,{},await openFile(file,code),["kasi-quest-2"]);
  const next=new Rebound(load(b).p,()=>{});assert.equal(next.y,1.55);assert.equal(next.step,1);
  assert.match(readResumeCards(b)[0].detail,/Roof chime/);
  assert.equal(mergeRebound(g.a,{...g.a,upper:0}).upper,1);
});

import {ThreeRounds,roundsCourse,validRounds} from "../public/games/kasi-quest-2/three-rounds.mjs";
function roundsFixture(){
  const g=reboundFixture();g.a.step=5;return new ThreeRounds(g.p,()=>{});
}
test("Three Rounds requires an earned Rebound and exposes only one active destination",()=>{
  assert.throws(()=>new ThreeRounds(reboundFixture().p,()=>{}));
  const g=roundsFixture();assert(valid(g.p));assert(!g.p.rebound.active);
  assert(!valid({...g.p,rebound:{...g.p.rebound,active:true}}));
  assert(!validRounds({...g.a,clean:true}));assert(!validRounds({...g.a,step:12}));
});
test("A clean assisted course still needs deliberate switches, airborne clears and three rings",()=>{
  const g=roundsFixture();g.assist=true;const dt=1/120;
  for(const [i,s] of roundsCourse.entries()){
    const until=predicate=>{
      for(let tick=0;tick<800 && !predicate();tick++)g.update(dt,0);
      assert(predicate(),s.name);
    };
    until(()=>g.on);g.x=s.x;g.use();assert.equal(g.step,i);
    if(s.lane!==undefined && s.lane!==g.lane){
      if(s.type==="duo"){
        for(let k=0;k<300;k++)g.update(dt,0);
        assert.equal(g.step,i);assert.equal(g.clock,0);
      }
      g.dash();
    }
    if(s.type==="bell"){g.jump();until(()=>g.ready);g.use()}
    else if(s.type!=="lane"){until(()=>g.cue);g.jump()}
    until(()=>g.step===i+1);
  }
  assert(g.won && g.a.clean && !g.a.miss);assert(valid(g.p));
  const replay=new ThreeRounds(g.p,()=>{},true);assert.equal(replay.step,0);assert(replay.p.rounds.clean);
});
test("Three Rounds resumes on the course and preserves older and transferred rewards",async()=>{
  const g=roundsFixture();g.a.step=9;const a=store(),b=store();assert(save(a,g.p));
  const stale=structuredClone(g.p);stale.rounds.step=4;assert(save(a,stale));
  const {file,code}=await seal(capture(a).values);apply(b,{},await openFile(file,code),["kasi-quest-2"]);
  const next=new ThreeRounds(load(b).p,()=>{});assert.equal(next.step,9);assert.equal(next.x,23);
  assert.match(readResumeCards(b)[0].detail,/inside turn/);assert.equal(next.p.rebound.step,5);
});

import { TrainEcho, echoPairs, validEchoBells } from "../public/games/kasi-quest-2/train-echo.mjs";
function echoFixture(){
  const {p}=roundsFixture();p.rounds.step=11;return new TrainEcho(p,()=>{});
}
test("Echo recordings need an earned invitation and survive transfer between bells",async()=>{
  assert.throws(()=>new TrainEcho(roundsFixture().p,()=>{}));
  const g=echoFixture();assert(valid(g.p));
  g.use();assert.equal(g.step,0);g.x=g.pair.low;g.use();assert.equal(g.step,1);
  assert(!valid({...g.p,rounds:{...g.p.rounds,active:true}}));assert(!validEchoBells({...g.a,star:true}));
  const a=store(),b=store();assert(save(a,g.p));
  const {file,code}=await seal(capture(a).values);apply(b,{},await openFile(file,code),["kasi-quest-2"]);
  const next=new TrainEcho(load(b).p,()=>{});assert(next.recorded);assert.equal(next.x,4);
  assert.match(readResumeCards(b)[0].detail,/echo recorded/);
});
test("The Keeper rejects a wrong pitch, a lowered hood and an ordinary jump",()=>{
  const g=echoFixture();g.x=g.pair.low;g.use();g.x=g.pair.upper[g.pair.match];g.y=3.2;
  g.clock=g.period*.6;g.use();assert.equal(g.step,1);
  g.boost=true;g.x=g.pair.upper[1-g.pair.match];g.use();assert.equal(g.step,1);
  g.x=g.pair.upper[g.pair.match];g.clock=0;g.use();assert.equal(g.step,1);assert.match(g.msg,/Muffled/);
  g.clock=g.period*.6;g.use();assert.equal(g.step,2);
});
test("Assisted rebounds keep the recording and a clean replay can earn the star",()=>{
  const g=echoFixture();g.dash();assert(g.a.hinted);
  function play(game){
    for(const p of echoPairs){
      game.x=p.low;game.on=true;game.y=0;game.use();assert(game.recorded);
      game.x=p.upper[p.match];game.assist=true;game.jump();
      for(let f=0;f<360 && !game.ready;f++)game.update(1/120,0);
      assert(game.ready);game.use();
    }
    assert(game.won);
  }
  play(g);assert(!g.a.star);const replay=new TrainEcho(g.p,()=>{},true);play(replay);
  assert(replay.a.star && g.p.echoBells.star && valid(g.p));
});

import {Metronome, exhibitionCourse, validMetronome} from "../public/games/kasi-quest-2/metronome.mjs";
function exhibitionFixture(){
  const {p}=echoFixture();p.echoBells.step=6;return new Metronome(p,()=>{});
}
test("Exhibition admission, unlocks and current corner survive guest transfer",async()=>{
  assert.throws(()=>new Metronome(echoFixture().p,()=>{}));
  const g=exhibitionFixture();assert(valid(g.p));
  assert(!validMetronome({...g.a,clean:true}));
  assert(!valid({...g.p,echoBells:{...g.p.echoBells,active:true}}));
  g.a.step=6;const a=store(),b=store();assert(save(a,g.p));
  const stale=structuredClone(g.p);stale.metronome.step=2;assert(save(a,stale));
  const {file,code}=await seal(capture(a).values);apply(b,{},await openFile(file,code),["kasi-quest-2"]);
  const player=new Metronome(load(b).p,()=>{});assert.equal(player.step,6);assert.equal(player.x,10);
  assert.match(readResumeCards(b)[0].detail,/Brass downbeat/);
});
test("The Metronome needs a grounded centre strike and retains perfect-time replay rewards",()=>{
  const g=exhibitionFixture();g.x=4;g.use();assert(g.a.miss && g.step===0);
  g.clock=g.period/2;g.jump();g.use();assert.equal(g.step,0);
  g.a.step=exhibitionCourse.length;const replay=new Metronome(g.p,()=>{},true);
  const wait=pred=>{for(let i=0;i<600&&!pred();i++)replay.update(1/120,0);assert(pred())};
  for(const [i,station] of exhibitionCourse.entries()){
    wait(()=>replay.on);replay.x=station.x;
    if(station.type==="lock"){wait(()=>replay.centered);replay.use()}
    if(station.type==="lane" && replay.lane!==station.lane)replay.dash();
    if(station.type==="rope"){wait(()=>replay.cue);replay.jump()}
    if(station.type==="bell"){
      replay.jump();wait(()=>replay.glow>0);replay.jump();wait(()=>replay.ready);replay.use();
    }
    wait(()=>replay.step===i+1);
  }
  assert(replay.won && replay.a.clean && g.p.metronome.clean && valid(g.p));
  const reopened=new Metronome(g.p,()=>{});
  for(const note of [0,1,2,0]){replay.use();reopened.use();assert.equal(replay.lastSound,note);assert.equal(reopened.lastSound,note)}
});

import {AboveRoofs,flags as lookoutFlags,knotPosts,validRoofs} from "../public/games/kasi-quest-2/above-roofs.mjs";
function lookoutFixture(){
  const {p}=exhibitionFixture();p.metronome.step=10;return new AboveRoofs(p,()=>{});
}
test("Above the Roofs requires the relay and exports an earned flag with its resume card",async()=>{
  assert.throws(()=>new AboveRoofs(exhibitionFixture().p,()=>{}));
  const g=lookoutFixture();assert(valid(g.p));assert(!validRoofs({...g.a,clean:true}));
  assert(!valid({...g.p,metronome:{...g.p.metronome,active:true}}));
  g.x=3;g.use();g.a.step=2;const a=store(),b=store();assert(save(a,g.p));
  const stale=structuredClone(g.p);stale.roofs.step=1;assert(save(a,stale));
  const {file,code}=await seal(capture(a).values);apply(b,{},await openFile(file,code),["kasi-quest-2"]);
  const next=new AboveRoofs(load(b).p,()=>{});assert.equal(next.step,2);assert.equal(next.x,16.2);
  assert.match(readResumeCards(b)[0].detail,/Two stripes/);
});
test("Walking to a mast or dropping without a glide cannot reconnect a flag",()=>{
  const g=lookoutFixture();g.x=3;g.use();g.x=16.2;g.use();assert.equal(g.step,1);
  g.y=.002;g.vy=-2;g.on=false;g.update(.01,0,false);assert.equal(g.x,lookoutFlags[0].mat);
  assert(g.on && g.a.miss && !g.crossed);
});
test("Rebound and held glide clear every flagged gap, and the wind chart survives replay",()=>{
  const g=lookoutFixture(),tick=(dir=0,held=false)=>g.update(1/120,dir,held);
  function wait(pred,dir=0,hold=false){for(let i=0;i<1000&&!pred();i++)tick(dir,hold);assert(pred())}
  g.x=3;g.use();
  for(const f of lookoutFlags){
    wait(()=>g.x>=f.mat,1);g.jump();wait(()=>g.on);assert(g.charge>0);g.jump();
    wait(()=>g.x>=f.mast,1,true);wait(()=>g.on,0,true);assert(g.crossed && g.ready);g.use();
  }
  for(const x of knotPosts){
    wait(()=>g.x>=x,1);wait(()=>!g.knotOpen);const before=g.step;g.use();assert.equal(g.step,before);
    wait(()=>g.knotOpen);g.use();
  }
  assert(g.won && g.a.clean && valid(g.p));const replay=new AboveRoofs(g.p,()=>{},true);
  assert(!replay.won && replay.p.roofs.clean);assert.equal(new AboveRoofs(g.p,()=>{}).step,6);
});

import {Crosswind,validCrosswind} from "../public/games/kasi-quest-2/crosswind.mjs";
function crosswindFixture(){
  const {p}=lookoutFixture();p.roofs.step=6;return new Crosswind(p,()=>{});
}
test("Crosswind needs the wind chart and transfers a spent race current with the right perch",async()=>{
  assert.throws(()=>new Crosswind(lookoutFixture().p,()=>{}));
  const g=crosswindFixture();assert(valid(g.p));assert(!validCrosswind({...g.a,clean:true}));
  assert(!valid({...g.p,roofs:{...g.p.roofs,active:true}}));
  g.a.step=4;const a=store(),b=store();assert(save(a,g.p));
  const stale=structuredClone(g.p);stale.crosswind.step=2;assert(save(a,stale));
  const {file,code}=await seal(capture(a).values);apply(b,{},await openFile(file,code),["kasi-quest-2"]);
  const next=new Crosswind(load(b).p,()=>{});assert.equal(next.step,4);assert(next.rescue&&next.on);
  assert.equal(next.x,39.3);assert.match(readResumeCards(b)[0].detail,/First race ribbon/);
  next.use();assert.equal(next.step,4);
});
test("Lift rejects grounded, out-of-height and repeated pulses, including after recovery",()=>{
  const g=crosswindFixture();g.x=4;g.use();g.x=10.8;g.use();assert(!g.charged);
  g.jump();g.y=5;g.use();assert(!g.charged);g.y=1;g.use();assert(g.charged);
  g.vy=1;g.use();assert.equal(g.vy,1);assert.equal(g.step,1);
  g.recover();assert.equal(g.step,1);assert(!g.charged && g.a.miss);
  g.a.step=3;g.x=39.3;g.y=6;g.on=false;g.use();assert.equal(g.step,4);
  g.vy=2;g.use();assert.equal(g.step,4);assert.equal(g.vy,2);
});
test("Both race ribbons and a shared landing are required for the Lift reward",()=>{
  const g=crosswindFixture();g.a.step=3;g.x=55.5;g.y=7.1;g.on=true;
  g.update(1/120,0);assert(!g.won);
  g.a.step=5;g.skaterX=39;g.skaterY=4;g.update(1/120,0);assert(!g.won);
  for(let i=0;i<240&&!g.won;i++)g.update(1/120,0);
  assert(g.won&&g.a.clean&&valid(g.p));const replay=new Crosswind(g.p,()=>{},true);
  assert(!replay.won&&g.p.crosswind.clean);
});

import {Tailwind,validWorkshop,mergeWorkshop} from "../public/games/kasi-quest-2/tailwind.mjs";
test("Tailwind unlocks with Lift and transfers the fitted kite and earned gust",async()=>{
  const p=crosswindFixture().p;assert.throws(()=>new Tailwind(p,()=>{}));p.crosswind.step=6;
  const g=new Tailwind(p,()=>{});g.x=4;g.dash();g.use();g.x=10;g.use();
  assert.equal(g.step,2);const stale=structuredClone(p);g.a.stitch=1;
  assert(valid(p));assert(!valid({...p,crosswind:{...p.crosswind,active:true}}));
  assert(!validWorkshop({...g.a,tail:0}));assert(!validWorkshop({...g.a,stitch:2}));
  assert(!validWorkshop({...g.a,clean:true}));assert.equal(mergeWorkshop(g.a,stale.workshop).stitch,1);
  const a=store(),b=store();assert(save(a,p));assert(save(a,stale));
  const {file,code}=await seal(capture(a).values);apply(b,{},await openFile(file,code),["kasi-quest-2"]);
  const next=new Tailwind(load(b).p,()=>{});assert.equal(next.x,10);assert.equal(next.a.tail,2);assert.equal(next.a.stitch,1);
  assert.match(readResumeCards(b)[0].detail,/1\/2 gusts/);assert.match(readResumeCards(b)[0].title,/Tailwind Workshop/);
});
test("Patchwork Giant needs both airborne releases and a clean replay can earn First Flight",()=>{
  const p=crosswindFixture().p;p.crosswind.step=6;const g=new Tailwind(p,()=>{});
  g.a.step=8;g.a.miss=true;g.x=38;g.use();assert.equal(g.step,8);g.on=false;g.y=1;g.use();
  g.x=44;g.use();assert(g.won&&!g.a.clean);const replay=new Tailwind(p,()=>{},true);
  assert.equal(replay.step,0);assert.equal(p.workshop.step,10);
  replay.a.step=9;replay.x=44;replay.y=1;replay.on=false;replay.use();
  assert(p.workshop.clean&&valid(p));assert(p.workshop.miss);
});

import {SignalClouds,validSignal,mergeSignal} from "../public/games/kasi-quest-2/signal-clouds.mjs";
function cloudsFixture(){
  const p=crosswindFixture().p;p.crosswind.step=6;new Tailwind(p,()=>{});p.workshop.step=10;
  return new SignalClouds(p,()=>{});
}
test("Signal frames require the workshop, a gliding crossing, a landing and correct heading",()=>{
  const early=crosswindFixture().p;assert.throws(()=>new SignalClouds(early,()=>{}));
  const g=cloudsFixture();assert(valid(g.p));g.x=11.39;g.y=2.45;g.vy=-1;g.on=false;g.tucked=true;
  g.update(1/120,1);assert.equal(g.step,0);
  g.x=11.39;g.tucked=false;g.update(1/120,1);assert.equal(g.step,1);assert.equal(g.a.marks,1);
  g.x=16;g.use();assert.equal(g.step,1);g.on=true;g.use();assert.equal(g.step,2);
  assert(!validSignal({...g.a,marks:7}));assert(!validSignal({...g.a,star:true}));
});
test("A half-turned signal wheel survives a stale save, guest transfer and Continue Playing",async()=>{
  const g=cloudsFixture();Object.assign(g.a,{step:3,marks:2,turns:1});assert(valid(g.p));
  const stale=structuredClone(g.p);stale.signalClouds.turns=0;
  assert.equal(mergeSignal(g.a,stale.signalClouds).turns,1);
  const a=store(),b=store();assert(save(a,g.p));assert(save(a,stale));
  const {file,code}=await seal(capture(a).values);apply(b,{},await openFile(file,code),["kasi-quest-2"]);
  const next=new SignalClouds(load(b).p,()=>{});assert.equal(next.a.turns,1);assert.equal(next.x,31);
  const card=readResumeCards(b)[0];assert.match(card.title,/Signal in the Clouds/);assert.match(card.detail,/1 clicks?/);
  next.use();assert.equal(next.step,4);assert(!valid({...next.p,workshop:{...next.p.workshop,active:true}}));
});
test("The last lock earns the ramp and a three-centre replay award survives another visit",()=>{
  const g=cloudsFixture();Object.assign(g.a,{step:9,marks:7});g.x=57.5;g.clock=Math.PI/1.28;
  assert(g.ready);g.use();assert(g.won&&g.a.star&&valid(g.p));
  const replay=new SignalClouds(g.p,()=>{},true);assert.equal(replay.a.marks,0);assert.equal(replay.step,0);assert(g.p.signalClouds.star);
});

test("Ribbon Racer can be overtaken from either edge of the lift",()=>{
  for(const x of [46.05,48.95]){
    const g=cloudsFixture();g.a.step=6;g.x=x;assert(g.ready);g.use();assert(g.racerX>g.x);
    for(let i=0;i<130&&g.step===6;i++)g.update(1/120,1);
    assert.equal(g.step,7);assert(!g.on);
  }
});

import {KiteChoir,validChoir,mergeChoir} from "../public/games/kasi-quest-2/kite-choir.mjs";
function choirFixture(){
  const p=cloudsFixture().p;p.signalClouds.step=10;return new KiteChoir(p,()=>{});
}
test("Kite Choir requires the launch ramp and keeps wrong symbols available for a retry",()=>{
  assert.throws(()=>new KiteChoir(cloudsFixture().p,()=>{}));
  const g=choirFixture();assert(valid(g.p));g.a.step=2;g.x=16;g.use();
  assert.equal(g.step,2);assert(g.a.miss);g.dash();g.use();assert.equal(g.step,3);
  assert(!validChoir({...g.a,dial:1}));assert(!validChoir({...g.a,star:true}));
});
test("Echo Hold only arms on the final switch and a transferred save keeps the held switch and choir replies",async()=>{
  const g=choirFixture();g.a.step=7;g.x=46;g.use();assert(!g.echo);
  g.x=49;g.use();assert(g.echo);const a=store(),b=store();const stale=structuredClone(g.p);
  g.a.step=9;assert(save(a,g.p));assert(save(a,stale));
  const {file,code}=await seal(capture(a).values);apply(b,{},await openFile(file,code),["kasi-quest-2"]);
  const next=new KiteChoir(load(b).p,()=>{});assert.equal(next.step,9);assert(next.echo&&next.on);
  const card=readResumeCards(b)[0];assert.match(card.title,/Kite Choir/);assert.match(card.detail,/Echo on switch · 1\/3/);
  assert(!valid({...next.p,signalClouds:{...next.p.signalClouds,active:true}}));
});
test("The choir needs an airborne answer at each lead kite; a clean replay can earn the Perfect Ear award",()=>{
  const g=choirFixture();g.a.step=8;g.x=g.voice.x;g.use();assert.equal(g.step,8);
  g.y=2.2;g.on=false;g.gliding=true;g.x=4;g.use();assert.equal(g.step,8);
  for(let i=0;i<3;i++){g.x=g.voice.x;g.use();assert.equal(g.step,9+i)}
  g.a.miss=true;g.x=4;g.on=true;g.use();assert(g.won&&!g.a.star);
  const replay=new KiteChoir(g.p,()=>{},true);assert.equal(replay.step,0);assert(g.p.kiteChoir.step===12);
  replay.a.step=11;replay.x=4;replay.use();assert(g.p.kiteChoir.star&&valid(g.p));
  assert(mergeChoir(g.p.kiteChoir,undefined).star);
});

import {Soundcheck,validSoundcheck,mergeSoundcheck} from "../public/games/kasi-quest-2/soundcheck.mjs";
function soundcheckFixture(){
  const p=choirFixture().p;p.kiteChoir.step=12;return new Soundcheck(p,()=>{});
}
test("Langa requires the pass, a grounded slide and a correctly tuned voice",()=>{
  assert.throws(()=>new Soundcheck(choirFixture().p,()=>{}));const g=soundcheckFixture();assert(valid(g.p));
  g.a.step=2;g.x=10.95;for(let i=0;i<55;i++)g.update(1/120,1);
  assert.equal(g.step,2);assert(g.x<11.2);g.dash();for(let i=0;i<54;i++)g.update(1/120,1);
  assert.equal(g.step,3);g.x=17;g.use();assert(g.a.miss);g.dash();g.dash();g.use();assert.equal(g.step,4);
  assert(!validSoundcheck({...g.a,dial:2}));assert(!validSoundcheck({...g.a,star:true}));
});
test("Missing the landing mat keeps the borrowed patch lead and resets the player on the working rig",()=>{
  const g=soundcheckFixture();g.a.step=5;g.place();g.x=19.9;g.y=.005;g.on=false;g.vy=-1;
  g.update(1/120,0);assert.equal(g.step,5);assert(g.on&&g.y>3);
  g.x=17;g.y=.005;g.on=false;g.vy=-1;g.update(1/120,0);assert.equal(g.step,6);
});
test("Guest transfer restores a partially assembled log drum and preserves progress against stale tabs",async()=>{
  const g=soundcheckFixture();g.a.step=7;g.place();assert(g.ready);g.use();assert.equal(g.step,8);
  const a=store(),b=store();assert(save(a,g.p));const stale=structuredClone(g.p);stale.soundcheck.step=6;
  assert(save(a,stale));const {file,code}=await seal(capture(a).values);
  apply(b,{},await openFile(file,code),["kasi-quest-2"]);const next=new Soundcheck(load(b).p,()=>{});
  assert.equal(next.step,8);assert.match(readResumeCards(b)[0].title,/Langa · Soundcheck Together/);
  assert.match(readResumeCards(b)[0].detail,/Crimp the lead/);assert(!valid({...next.p,kiteChoir:{...next.p.kiteChoir,active:true}}));
});
test("Cable Crawler needs a slide for each socket and only the last connection enables channel eight",()=>{
  const g=soundcheckFixture();g.a.step=9;g.assist=true;
  for(let i=0;i<3;i++){
    const {stripe,x}=g.plug;g.x=x;g.use();assert.equal(g.step,9+i);
    g.x=stripe+.01;g.dash();g.update(.02,-1);assert(g.passed);g.x=x;g.use();assert.equal(g.step,10+i);assert(!g.passed);
  }
  g.x=3.4;g.use();assert(g.won&&g.a.star&&valid(g.p));const replay=new Soundcheck(g.p,()=>{},true);
  assert.equal(replay.step,0);assert(mergeSoundcheck(g.p.soundcheck,undefined).star);
});

import {PassLead,desks,master,score as leadScore,validLead,mergeLead} from "../public/games/kasi-quest-2/pass-lead.mjs";
function leadFixture(){
  const p=soundcheckFixture().p;p.soundcheck.step=13;return new PassLead(p,()=>{});
}
test("Relay requires backstage and a held source before the destination can change",()=>{
  assert.throws(()=>new PassLead(soundcheckFixture().p,()=>{}));const g=leadFixture();assert(valid(g.p));
  g.x=master.x;g.use();assert.equal(g.step,1);g.x=g.receiver.x;g.dash();assert(g.a.displaced&&g.a.miss);
  assert.equal(g.levelAt(-1),1);assert.equal(g.a.level,0);g.x=master.x;g.use();assert(!g.a.held);
  g.dash();g.use();assert(g.a.held&&!g.a.displaced);g.x=g.receiver.x;g.dash();g.use();assert.equal(g.step,1);
  assert(!validLead({...g.a,displaced:true}));assert(!validLead({...g.a,held:false}));
});
test("Guest transfer preserves Echo Hold, the partly adjusted fader and its Continue Playing card",async()=>{
  const g=leadFixture();g.x=master.x;g.use();const stale=structuredClone(g.p);
  g.use();g.x=g.receiver.x;g.dash();assert(valid(g.p));const a=store(),b=store();
  assert(save(a,g.p));assert(save(a,stale));const {file,code}=await seal(capture(a).values);
  apply(b,{},await openFile(file,code),["kasi-quest-2"]);const next=new PassLead(load(b).p,()=>{});
  assert(next.a.held&&next.a.level===1&&next.x===desks[0].x);
  assert.match(readResumeCards(b)[0].title,/Langa · Pass the Lead/);assert.match(readResumeCards(b)[0].detail,/Master held · Drum 1\/2/);
  assert(!valid({...next.p,soundcheck:{...next.p.soundcheck,active:true}}));
});
test("Eight uninterrupted handoffs bank both sequences, reject early passes and retain the chosen opening lead",()=>{
  const g=leadFixture();g.x=master.x;g.use();
  for(let i=0;i<8;i++){
    g.x=g.source.x;g.use();assert(g.a.held);g.x=g.receiver.x;const target=leadScore[i][1];
    for(let n=0;g.a.level!==target;n++){assert(n<4);g.dash()}
    if(i>=4){g.t=0;g.use();assert.equal(g.step,i+1)}
    g.t=.75;g.use();assert.equal(g.step,i+2);assert(!g.a.held);assert(valid(g.p));
  }
  assert(!g.won);g.x=master.x;g.dash();g.use();assert(g.won&&g.a.star&&g.a.opening===1);
  const replay=new PassLead(g.p,()=>{},true);assert.equal(replay.step,0);assert.equal(g.p.passLead.opening,1);
  assert(mergeLead(g.p.passLead,undefined).star);
});

import {CourtyardLight,traceLight,panels,heart,validLight} from "../public/games/kasi-quest-2/light-courtyard.mjs";
function courtyardFixture(){
  const p=leadFixture().p;p.passLead.step=10;return new CourtyardLight(p,()=>{});
}
test("Three ceramic mirrors can reach the heart in precisely one configuration",()=>{
  let hits=0;
  for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(let c=0;c<4;c++){
    const poses=[a,b,c];if(traceLight(poses).at(-1)===heart){hits++;assert.deepEqual(poses,[1,3,1])}
  }
  assert.equal(hits,1);assert.throws(()=>new CourtyardLight(leadFixture().p,()=>{}));
});
test("Guest transfer restores a missed angle, active panel and resume card",async()=>{
  const g=courtyardFixture();g.x=3.4;g.use();g.x=7;g.use();
  const a=store(),b=store();assert(save(a,g.p));const {file,code}=await seal(capture(a).values);
  apply(b,{},await openFile(file,code),["kasi-quest-2"]);const next=new CourtyardLight(load(b).p,()=>{});
  assert.equal(next.x,7);assert.deepEqual(next.a.poses,[3,0,0]);assert.match(readResumeCards(b)[0].detail,/Sunburst panel · stop 4/);
  assert.match(readResumeCards(b)[0].title,/Light the Courtyard/);
  assert(!validLight({...next.a,step:2}));assert(!valid({...next.p,passLead:{...next.p.passLead,active:true}}));
});
test("Prism Keeper requires each open shutter and awards a clean three-turn replay",()=>{
  const g=courtyardFixture();g.x=3.4;g.use();
  for(const p of panels){g.x=p.x;p.target===1?g.dash():g.use();assert(valid(g.p))}
  assert.equal(g.step,4);
  for(const i of [2,1,0]){
    g.x=panels[i].x;while(g.openFacet)g.update(.03,0);g.use();assert.equal(g.step,6-i);
    while(!g.openFacet)g.update(.03,0);g.use();assert(valid(g.p));
  }
  assert(g.won&&g.a.star);const replay=new CourtyardLight(g.p,()=>{},true);
  assert.equal(replay.step,0);assert(g.p.lightCourt.star);
});

import {LastRehearsal,validRehearsal,duets} from "../public/games/kasi-quest-2/last-rehearsal.mjs";
function rehearsalFixture(){
  const p=courtyardFixture().p;
  Object.assign(p.lightCourt,{step:7,poses:[1,3,1],moves:3,star:true});
  return new LastRehearsal(p,()=>{});
}
test("Final rehearsal requires a lit courtyard and four channels with alternating source desks",()=>{
  assert.throws(()=>new LastRehearsal(courtyardFixture().p,()=>{}));
  assert.equal(new Set(duets.map(q=>q.send)).size,4);
  assert.equal(new Set(duets.map(q=>q.returnTo)).size,4);
  assert(!validRehearsal({step:2,active:true,misses:0,star:true}));
  assert(!validRehearsal({step:1,active:true,misses:1,star:false}));
  const g=rehearsalFixture();g.use();g.x=g.receiver.x;g.use();assert.equal(g.step,1);
  g.x=g.source.x;g.use();assert.equal(g.step,2);
  assert(!valid({...g.p,lightCourt:{...g.p.lightCourt,active:true}}));
});
test("A held channel survives guest transfer with its partner and My Arcade title",async()=>{
  const g=rehearsalFixture();g.use();g.x=g.source.x;g.use();
  const a=store(),b=store();assert(save(a,g.p));const {file,code}=await seal(capture(a).values);
  apply(b,{},await openFile(file,code),["kasi-quest-2"]);const gg=new LastRehearsal(load(b).p,()=>{});
  assert.equal(gg.x,gg.source.x);assert(gg.carrying);
  assert.equal(readResumeCards(b)[0].title,"Langa · The Last Rehearsal");
  assert.match(readResumeCards(b)[0].detail,/Drum → Keys · echo held/);
});
test("Relay Twins reject wrong answers without dropping the echo; clean replay banks the star",()=>{
  const g=rehearsalFixture();
  function finish(run,miss){
    run.x=master.x;run.use();
    for(const [i,pair] of duets.entries()){
      run.x=run.source.x;run.use();run.x=run.receiver.x;
      if(i===2&&miss){
        while(run.windowOpen)run.update(.035,0);
        run.answer(pair.twin);assert(run.carrying);assert.equal(run.a.misses,1);
        run.answer(1-pair.twin);assert(run.carrying);
      }
      while(!run.windowOpen)run.update(.035,0);
      run.answer(pair.twin);assert(valid(run.p));
    }
    run.x=master.x;run.use();assert(run.won);
  }
  finish(g,true);assert(!g.a.star);
  const replay=new LastRehearsal(g.p,()=>{},true);finish(replay,false);
  assert(g.p.rehearsal.star);assert.equal(g.p.rehearsal.step,10);assert(g.p.lightCourt.star);
});

import {EightStages,validLive,mergeLive} from "../public/games/kasi-quest-2/eight-stages.mjs";
function festivalFixture(){
  const {p}=rehearsalFixture();p.rehearsal.step=10;return new EightStages(p,()=>{});
}
test("Festival stage gates, airborne manoeuvres and replay protect career progress",()=>{
  assert.throws(()=>new EightStages(rehearsalFixture().p,()=>{}));
  const g=festivalFixture();g.use();g.x=g.station.x;g.use();assert.equal(g.step,1);
  g.t=.98;g.update(.05,0);assert(g.x<g.station.x);assert.equal(g.step,1);
  g.a.step=4;g.jump();g.dash();assert(!g.gliding);
  g.x=g.launchX;g.dash();assert(g.gliding);g.x=g.station.x;g.update(.09,0);g.use();
  assert.equal(g.step,5);assert(!g.gliding);assert(valid(g.p));
  Object.assign(g.a,{step:10,lead:6});const replay=new EightStages(g.p,()=>{},true);
  replay.use();assert.equal(replay.step,1);assert.equal(g.p.eightLive.step,10);
  assert.equal(mergeLive(g.p.eightLive,replay.a).lead,6);
  assert(!validLive({active:true,step:8,lead:2}));assert(!validLive({active:true,step:10,lead:8}));
});
test("A held finale echo survives transfer with the correct My Arcade card",async()=>{
  const g=festivalFixture();g.a.step=7;g.x=g.station.x;g.use();
  const a=store(),b=store();assert(save(a,g.p));const {file,code}=await seal(capture(a).values);
  apply(b,{},await openFile(file,code),["kasi-quest-2"]);const restored=new EightStages(load(b).p,()=>{});
  assert.equal(restored.step,8);assert.equal(restored.lit,6);
  assert.equal(readResumeCards(b)[0].title,"Langa · Eight Stages Live");
  assert.match(readResumeCards(b)[0].detail,/Answer the echo/);
  restored.use();assert.equal(restored.lit,8);
});

test("Each encore answers in the selected order even if the next lead changes mid-song",()=>{
  const g=festivalFixture(),voices=[];Object.assign(g.a,{step:10,lead:6});g.x=3.4;
  g.emit=kind=>{if(kind==="liveVoice")voices.push(g.voice)};
  g.conduct();g.dash();for(let i=0;i<90;i++)g.update(.05,0);
  assert.deepEqual(voices,[6,7,0,1,2,3,4,5]);assert.match(g.msg,/Orlando answers/);
  g.conduct();assert.equal(g.voice,7);
});

test("The last glide gives way to Echo Hold only on landing", () => {
  const g = festivalFixture();
  g.a.step = 6;
  g.x = g.launchX;
  g.jump();
  g.dash();
  for (let i = 0; i < 40; i++) g.update(1 / 120, 1);
  assert.match(g.guidance(), /Wing open/);
  assert.match(g.objective(), /SYNC/);
  g.use();
  assert.equal(g.step, 7);
  for (let i = 0; i < 36; i++) g.update(1 / 120, 1);
  assert(g.near && !g.ready);
  assert.match(g.objective(), /LAND/);
  g.use();
  assert.equal(g.step, 7);
  for (let i = 0; i < 120; i++) g.update(1 / 120, 0);
  assert(g.ready);
  assert.match(g.objective(), /ECHO HOLD/);
  assert.match(g.guidance(), /Leave an echo/);
  g.use();
  assert.equal(g.step, 8);
  assert.match(g.guidance(), /Answer the echo/);
});

test("The game shell ships intact movement and pause symbols", async () => {
  const {readFile} = await import("node:fs/promises");
  const html = await readFile(new URL("../public/games/kasi-quest-2/index.html", import.meta.url), "utf8");
  for (const icon of ["◀", "▶", "↑", "Ⅱ", "♫", "♥"]) assert(html.includes(icon), icon);
  assert.doesNotMatch(html, /[Ââ�]/);
});
