import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import book from "../public/games/_shared/arcade-passport.js";
import { adventureKeys } from "../src/lib/adventureSaves.mjs";
import { learningKeys } from "../src/lib/learningSaves.mjs";
import {
  slots,
  owner,
  validateGame,
  bestPrefix,
} from "../src/lib/transferGames.mjs";
import { journal } from "../src/lib/transferState.mjs";
import {
  capture,
  apply,
  history,
  undo,
  forget,
  openFile,
  seal,
  plan,
  projected,
  select,
  storageView,
  limit,
} from "../src/lib/guestTransfer.mjs";
const d = 20838,
  P = book.prefix,
  B = "gg_brick_blaster_campaign_v1",
  A = P + "word-dash",
  G = "brick-blaster";
const save = JSON.stringify({ unlocked: 2, stars: [2], best: [120] });
function store(data = {}) {
  const m = new Map(Object.entries(data));
  return {
    get length() {
      return m.size;
    },
    key: (i) => [...m.keys()][i],
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
    all: () => Object.fromEntries(m),
  };
}
test("all 25 Passport games, learning and adventure return points, blueprints and every racing stage have explicit owners", () => {
  assert.equal(Object.keys(slots).length, 25);
  assert.deepEqual(
    Object.keys(slots).sort(),
    book.stamps.map((s) => s.slug).sort(),
  );
  for (const k of [...adventureKeys, ...learningKeys]) assert.ok(owner(k), k);
  const window = {};
  vm.runInNewContext(
    readFileSync(
      new URL(
        "../public/games/high-spead-racer/racer-routes.js",
        import.meta.url,
      ),
      "utf8",
    ),
    { window },
  );
  for (const r of window.RacerRoutes)
    for (const key of ["stage-ms-v2", "podium-v1"])
      assert.equal(
        owner("high-speed-racer-" + key + "-" + r.env + "-" + r.landmark),
        "high-spead-racer",
      );
  assert.equal(owner("wga.brick.blueprint.v1.1-2-3-4"), "brick-playground-3d");
  assert.equal(owner("wga.brick.blueprint.v1.secret"), null);
  assert.equal(book.championship(d, false).now.done.length, 0);
});
test("only chosen saves and reward evidence travel, no nicknames, auth, room keys, purchases or tracking preferences", () => {
  const s = store({
    [B]: save,
    [A]: "20787",
    [P + "profile"]: JSON.stringify({
      first: "Secret",
      last: "Name",
      pins: ["stamp/word-dash"],
      frame: "ember",
      title: "ember",
    }),
    session: "secret",
    arenaXp: "50",
    analytics: "yes",
    wga_rooms_v1: "secret",
    [P + "xp"]: "999999",
  });
  const { values } = capture(s, d);
  assert.deepEqual(select(values, [G]), { [B]: save });
  assert.equal(values[P + G], "0");
  assert.equal(Object.keys(values).length, 4);
  assert(!JSON.stringify(values).includes("Secret"));
});
test("encrypted files use independent keys and reject edits, truncation, oversized files and future dates", async () => {
  const data = { [A]: "20787", [B]: save },
    a = await seal(data, d),
    b = await seal(data, d);
  assert.notEqual(a.code, b.code);
  assert.deepEqual(
    await openFile(a.file, a.code.toLowerCase().replaceAll("-", " "), d),
    data,
  );
  const bytes = new Uint8Array(await a.file.arrayBuffer());
  bytes[40] ^= 1;
  for (const [f, c, day] of [
    [a.file, b.code, d],
    [a.file, a.code, d - 1],
    [new Blob([bytes]), a.code, d],
    [a.file.slice(0, 50), a.code, d],
    [{ size: limit + 1 }, a.code, d],
  ])
    await assert.rejects(openFile(f, c, day), /Nothing was imported/);
});
test("invalid progress cannot introduce arbitrary local keys, dates, XP or executable markup", () => {
  for (const [k, v] of [
    ["session", "1"],
    [P + "xp", "100000"],
    [P + "week:20788", "1"],
    [P + "cup:20997", "1"],
    [P + "season:20787:brick-blaster", "20787"],
    [A, String(d + 1)],
    [B, "null"],
    [B, '{"unlocked":99,"stars":[]}'],
    [B, '{"unlocked":1,"stars":[],"__proto__":{}}'],
    [B, '{"unlocked":1,"stars":[],"text":"<img>"}'],
    ["wga_space_pilot_campaign_v1", '{"version":44}'],
    ["wga_skytemple_progress_v1:garden", '{"version":2}'],
  ])
    assert.throws(() => plan({}, { [k]: v }, [], d), undefined, k);
  assert.ok(capture(store({ [B]: "bad" }), d).skipped.length);
});
test("two stamp dates retain both seasons, weeks, prior rank eligibility and local profile without repeat credit", () => {
  const profile = JSON.stringify({
      first: "Local",
      pins: ["stamp/brick-blaster"],
      frame: "pixel",
    }),
    old = { [A]: "20787", [P + "profile"]: profile, [P + "cup:20787"]: "1" };
  const incoming = {
    [A]: "20836",
    [P + "profile"]: JSON.stringify({
      pins: ["stamp/word-dash"],
      frame: "ember",
      title: "ember",
    }),
  };
  const merged = projected(old, plan(old, incoming, ["passport"], d));
  assert.equal(merged[A], "20836");
  assert.equal(merged[P + "original-rank:word-dash"], "1");
  assert.equal(merged[P + "week:20787"], "1");
  assert.equal(merged[P + "week:20836"], "1");
  assert.equal(merged[P + "season:20787:word-dash"], "20787");
  assert.equal(merged[P + "season:20815:word-dash"], "20836");
  assert.equal(book.trophyShelf(d, storageView(merged)).length, 1);
  assert.deepEqual(JSON.parse(merged[P + "profile"]), {
    first: "Local",
    frame: "pixel",
    pins: ["stamp/brick-blaster", "stamp/word-dash"],
  });
  assert.deepEqual(plan(merged, incoming, ["passport"], d), []);
});
test("selected replacements keep better independent scores, medals and times, unrelated games stay intact", () => {
  const t = "wga_harbour_duel_preview_best_1",
    medal = "high-speed-racer-podium-v1-tour-coast",
    best = bestPrefix + G;
  const old = {
    [t]: "35",
    [t + ".win"]: "true",
    [medal]: "1",
    [best]: '{"score":90,"since":10}',
    [B]: save,
  };
  const incoming = {
    [t]: "30",
    [medal]: "3",
    [best]: '{"score":40,"since":5}',
    [B]: '{"unlocked":1,"stars":[]}',
  };
  const merged = projected(
    old,
    plan(old, incoming, ["swipe-racer", "high-spead-racer", G], d),
  );
  assert.equal(merged[t], "30");
  assert.equal(merged[t + ".win"], "true");
  assert.equal(merged[medal], "1");
  assert.equal(merged[best], '{"score":90,"since":5}');
  assert.deepEqual(plan(old, incoming, [], d), []);
});
test("stale preview and quota failures preserve original records", () => {
  const s = store(),
    next = { [B]: save, [A]: "20787" };
  s.setItem(B, save);
  assert.throws(() => apply(s, {}, next, [G], d), /changed/);
  s.removeItem(B);
  const write = s.setItem;
  s.setItem = (k, v) => {
    if (k === A) throw Error("quota");
    write(k, v);
  };
  assert.throws(() => apply(s, {}, next, [G, "passport"], d), /intact/);
  assert.deepEqual(s.all(), {});
});
test("interrupted writes recover after reopen and undo refuses to discard later play", () => {
  const s = store({
    [journal]: JSON.stringify([
      [B, null, save],
      [A, "1", "2"],
    ]),
    [B]: save,
    [A]: "1",
    unrelated: "keep",
  });
  assert(!history(s).done);
  undo(s);
  assert.deepEqual(s.all(), { [A]: "1", unrelated: "keep" });
  apply(s, capture(s, d).raw, { [B]: save }, [G], d);
  assert(history(s).done);
  s.setItem(B, "later");
  assert.throws(() => undo(s), /newer/);
  forget(s);
  assert.equal(s.getItem(B), "later");
  assert.equal(history(s), null);
});
test("learning fieldbook and valid checkpoint records survive a transfer", async () => {
  const values = {
    "wga.map-master.regions.v1": '{"south":["ZAF","LSO"]}',
    gg_neon_hover_runner_zone_v1: JSON.stringify({
      zone: 1,
      lives: 3,
      rewards: 5,
      score: 80,
      distance: 120,
      charge: 0,
      combo: 0,
      boost: 0,
      shield: 0,
      magnet: 0,
      comboTime: 0,
    }),
  };
  for (const [k, v] of Object.entries(values)) validateGame(k, v);
  const { file, code } = await seal(values, d);
  const s = store();
  apply(
    s,
    {},
    await openFile(file, code, d),
    ["map-master-africa", "neon-hover-runner"],
    d,
  );
  forget(s);
  assert.deepEqual(s.all(), values);
});
test("a best-only transfer cannot wipe an existing campaign", () => {
  const key = bestPrefix + G;
  const raw = { [B]: save },
    patch = plan(raw, { [key]: '{"score":400,"since":10}' }, [G], d);
  assert.equal(projected(raw, patch)[B], save);
});
test("every game's personal record and Passport stamp round trip together", async () => {
  const values = Object.fromEntries(
    Object.keys(slots).flatMap((slug, i) => [
      [P + slug, String(d)],
      [bestPrefix + slug, JSON.stringify({ score: i + 1, since: 10 })],
    ]),
  );
  const source = capture(store(values), d);
  assert.deepEqual(source.skipped, []);
  const { file, code } = await seal(source.values, d),
    records = await openFile(file, code, d);
  const s = store(),
    all = [...Object.keys(slots), "passport"];
  apply(s, {}, records, all, d);
  for (const [k, v] of Object.entries(values)) assert.equal(s.getItem(k), v);
  forget(s);
  assert.deepEqual(plan(s.all(), records, all, d), []);
});
