import test from "node:test";
import assert from "node:assert/strict";
import { learningCards, learningKeys } from "../src/lib/learningSaves.mjs";
import A from "../public/games/physics-force-lab/adventure-data.js";
import { world, saveKey } from "../public/games/brick-playground-3d/model.mjs";
import { citySave } from "../public/games/brick-playground-3d/settlement.mjs";
import {
  kinds,
  returnCard,
  rememberEdit,
  requestedWorld,
} from "../public/games/brick-playground-3d/returns.mjs";
function store() {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
}
const first = A.missions[0].id;
test("Blocked, broken and untouched browser saves create no cards", async () => {
  assert.deepEqual(
    await learningCards({
      getItem() {
        throw Error("blocked");
      },
    }),
    [],
  );
  const s = store();
  s.setItem(A.SAVE_KEY, "bad");
  s.setItem(saveKey("bridge"), "bad");
  assert.deepEqual(await learningCards(s), []);
  const p = A.blank();
  p.checkpoints[first] = { x: 80 };
  A.save(s, p);
  for (const k of kinds) {
    assert.ok(learningKeys.includes(saveKey(k)));
    const w = world(k);
    s.setItem(saveKey(k), k === "city" ? citySave(w) : JSON.stringify(w));
  }
  assert.deepEqual(await learningCards(s), []);
});
test("Legacy positions, validated benches, repaired stations and district completion", async () => {
  const s = store(),
    p = A.blank(),
    c = (p.checkpoints[first] = { x: 350 });
  const point = async () => {
    A.save(s, p);
    return (await learningCards(s))[0];
  };
  assert.equal((await point()).index, 0);
  c.bench = 99;
  c.labs = { 0: {} };
  assert.equal((await point()).bench, undefined);
  c.bench = 0;
  assert.equal((await point()).bench, 0);
  c.solved = [0];
  assert.equal((await point()).bench, undefined);
  c.solved = [0, 1, 2];
  assert.match((await point()).detail, /relay/);
  p.completed[first] = true;
  assert.equal((await point()).index, 1);
  for (const m of A.missions) p.completed[m.id] = true;
  assert.equal(await point(), undefined);
});
test("Separate builds use edit order, tolerate broken slots and never show custom names", async () => {
  const s = store(),
    put = (k, values) =>
      s.setItem(
        saveKey(k),
        JSON.stringify({ ...world(k), name: "private", ...values }),
      );
  put("district", { stage: 2, freightStop: 1 });
  put("canal", { boatPassed: true });
  s.setItem("wga.brick.active", "canal");
  assert.match(returnCard(s).detail, /Ferry/);
  rememberEdit(s, "district");
  s.setItem("wga.brick.active", "garage");
  const [card] = await learningCards(s);
  assert.match(card.detail, /Checkpoint 2/);
  assert.ok(!JSON.stringify(card).includes("private"));
  assert.equal(requestedWorld(s, "?resume=1&world=canal"), "canal");
  assert.equal(requestedWorld(s, "?world=district"), null);
  s.setItem(saveKey("district"), "broken");
  assert.equal(requestedWorld(s, "?resume=1&world=district"), "canal");
  put("upstairs", { stage: 3 });
  rememberEdit(s, "upstairs");
  assert.match(returnCard(s).detail, /complete/);
});
