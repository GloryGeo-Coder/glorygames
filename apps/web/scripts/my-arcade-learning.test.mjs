import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import L from "../public/games/math-sprint-arena/learning-data.js";
import R from "../public/games/math-sprint-arena/returns.js";
import A from "../public/games/science-lab-dash/chemistry-data.js";
import { learningCards, learningKeys } from "../src/lib/learningSaves.mjs";
const cards = (p, s, a) =>
  learningCards({
    getItem: (k) =>
      JSON.stringify({ [L.KEY]: p, [R.sprintKey]: s, [A.SAVE_KEY]: a }[k]) ??
      null,
  });
test("Empty, unreadable and just-opened games offer no return", async () => {
  assert.deepEqual(learningKeys.slice(0, 3), [L.KEY, R.sprintKey, A.SAVE_KEY]);
  assert.deepEqual(
    await learningCards({
      getItem() {
        throw Error("blocked");
      },
    }),
    [],
  );
  assert.deepEqual(await learningCards({ getItem: () => "{" }), []);
  const p = L.normalize(null);
  p.sessions.adventure = L.fresh("adventure", 0);
  const a = A.blank();
  a.checkpoints[A.missions[0].id] = { started: true, x: 80 };
  assert.deepEqual(await cards(p, { version: 1 }, a), []);
});
test("All seven grades recover their own unsolved puzzle without disclosing the draft", async () => {
  for (const { grade, start } of L.paths) {
    const p = L.normalize(null);
    const s = L.fresh("adventure", start);
    s.draft = "1234";
    L.sessionsFor(p, grade).adventure = s;
    const [card] = await cards(p);
    assert.match(card.detail, new RegExp("Grade " + grade));
    assert.ok(!JSON.stringify(card).includes("1234"));
  }
});
test("One maths card follows the most recently played mode, with old saves still usable", async () => {
  const p = L.normalize(null);
  const s = (p.sessions.learn = L.fresh("learn", 0));
  L.hint(s);
  assert.match((await cards(p))[0].detail, /Practice/);
  const q = (p.sessions.revision = L.freshReview(p, 4));
  L.hint(q);
  q.updatedAt = 40;
  assert.match((await cards(p))[0].detail, /Review/);
  const timed = {
    version: 1,
    level: 2,
    round: 2,
    score: 0,
    xp: 0,
    streak: 0,
    coins: 0,
    gems: 0,
    stars: 0,
    lives: 3,
    playerLane: 0,
    muted: false,
    answered: false,
    question: { text: "1+2", answer: 3, explanation: "" },
    options: [1, 2, 3, 4],
    timeLeft: 5,
    maxTime: 12,
    pending: null,
    updatedAt: 50,
  };
  assert.equal((await cards(p, timed)).length, 1);
  assert.equal((await cards(p, timed))[0].title, "Timed Sprint");
  s.updatedAt = 60;
  assert.match((await cards(p, timed))[0].detail, /Practice/);
  for (const changes of [
    { lives: 0 },
    { level: 52, levelResults: { 52: 2 } },
    { options: [] },
  ])
    assert.deepEqual(await cards(null, { ...timed, ...changes }), []);
});
test("Adventure advances only to unlocked work and retires completed paths", async () => {
  const p = L.normalize(null);
  for (const m of L.pathMissions(4)) {
    p.results[m.id] = { independent: 5, assisted: 0 };
    if (m === L.missions[0])
      assert.equal((await cards(p))[0].title, L.missions[1].title);
  }
  assert.deepEqual(await cards(p), []);
});
test("Science returns to movement, the next unlocked mission or an intentional replay", async () => {
  const a = A.blank(),
    id = A.missions[0].id;
  a.checkpoints[id] = { started: true, x: 280 };
  assert.match((await cards(null, null, a))[0].detail, /0 of 3/);
  for (const m of A.missions.slice(0, 5)) a.completed[m.id] = true;
  delete a.checkpoints[id];
  assert.equal((await cards(null, null, a))[0].title, A.missions[5].title);
  a.checkpoints[id] = { started: true, x: 280, active: 1 };
  assert.equal((await cards(null, null, a))[0].title, A.missions[0].title);
  delete a.checkpoints[id];
  for (const m of A.missions) a.completed[m.id] = true;
  assert.deepEqual(await cards(null, null, a), []);
});
test("A stale or blocked tab cannot replace a newer save", () => {
  let value = null;
  const ctx = {
    localStorage: { getItem: () => value, setItem: (_, v) => (value = v) },
  };
  vm.runInNewContext(
    readFileSync(
      new URL("../public/games/_shared/save-slot.js", import.meta.url),
      "utf8",
    ),
    ctx,
  );
  const a = ctx.ArcadeSaveSlot("a"),
    b = ctx.ArcadeSaveSlot("a");
  assert.ok(a.write("new"));
  assert.equal(b.write("old"), false);
  assert.ok(b.conflict);
  assert.equal(value, "new");
  ctx.localStorage = null;
  assert.equal(ctx.ArcadeSaveSlot("a").write("x"), false);
});
