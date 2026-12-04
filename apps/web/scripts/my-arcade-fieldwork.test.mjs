import test from "node:test";
import assert from "node:assert/strict";
import paths from "../src/lib/bioMissions.mjs";
import actual from "./bioquest-catalogue.cjs";
import B from "../public/games/bioquest-guardians-of-life/returns.js";
import C from "../public/games/map-master-africa/academy-content.js";
import E from "../public/games/map-master-africa/academy-engine.js";
import R from "../public/games/map-master-africa/learning-tools.js";
import { learningCards, learningKeys } from "../src/lib/learningSaves.mjs";
function store() {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
}
test("The compact BioQuest catalogue matches every shipped investigation", () => {
  assert.deepEqual(paths, actual);
  assert.deepEqual(learningKeys.slice(3,6), [B.key, E.KEY, R.KEY]);
});
test("No cards for visits alone, corrupt storage, locked work or completed grades", async () => {
  const s = store();
  for (const k of learningKeys) s.setItem(k, "{");
  assert.deepEqual(await learningCards(s), []);
  const e = E.create(C.missions, s);
  e.start(0);
  s.setItem(
    B.key,
    JSON.stringify({ checkpoint: { mission: "plants", task: 1, item: 0 } }),
  );
  assert.deepEqual(await learningCards(s), []);
  s.setItem(B.key, JSON.stringify({ completed: paths[4].map((x) => x.id) }));
  assert.deepEqual(await learningCards(s), []);
  assert.deepEqual(
    await learningCards({
      getItem() {
        throw Error("blocked");
      },
    }),
    [],
  );
});
test("Old Grade 4 discovery reviews and all seven grade paths have return points", async () => {
  const s = store();
  s.setItem(
    B.key,
    JSON.stringify({
      checkpoint: {
        mission: "living",
        task: 0,
        item: paths[4][0].counts[0] - 1,
        reviewPending: true,
      },
    }),
  );
  assert.match((await learningCards(s))[0].detail, /Review discovery/);
  for (const [grade, ms] of Object.entries(paths)) {
    s.setItem(
      B.key,
      JSON.stringify({
        checkpoints: { [grade]: { mission: ms[0].id, task: 1, item: 0 } },
      }),
    );
    assert.match(
      (await learningCards(s))[0].detail,
      new RegExp("Grade " + grade),
    );
    s.setItem(B.key, JSON.stringify({ completed: [ms[0].id] }));
    assert.equal((await learningCards(s))[0].title, ms[1].title);
  }
});
test("Only a correct partial campaign route is restored, and a stale tab cannot replace it", async () => {
  const s = store(),
    open = () => E.create(C.missions, s),
    e = open();
  for (let i = 0; i < 3; i++) {
    e.start(i);
    e.begin();
    for (const q of C.missions[i].questions) {
      for (const value of q.type === "route" ? q.answer : [q.answer])
        e.answer(value);
      e.next();
    }
  }
  e.start(3);
  e.begin();
  const stale = open();
  const answer = e.question().answer;
  assert.ok(e.answer(answer[0]).partial);
  stale.start(0);
  assert.equal(stale.persistent, false);
  const copy = open();
  copy.start();
  copy.begin();
  assert.deepEqual(copy.state.route, [answer[0]]);
  assert.match((await learningCards(s))[0].detail, /route/);
  const raw = JSON.parse(s.getItem(E.KEY));
  raw.runs[3].route = ["invalid"];
  s.setItem(E.KEY, JSON.stringify(raw));
  const bad = open();
  bad.start();
  assert.deepEqual(bad.state.route, []);
  for (const value of answer.slice(1)) copy.answer(value);
  assert.equal(copy.state.feedback.correct, true);
});
test("Campaign and revision have distinct returns and keep earned results", async () => {
  const s = store(),
    e = E.create(C.missions, s);
  e.start(0);
  e.begin();
  e.hint();
  e.answer("Clinic");
  const score = e.score();
  assert.ok(e.startRevision(4, "mixed"));
  e.begin();
  e.hint();
  assert.match((await learningCards(s))[0].detail, /Revision/);
  const again = E.create(C.missions, s);
  assert.ok(again.resumeRevision());
  assert.ok(again.state.hinted);
  again.start(0);
  assert.match((await learningCards(s))[0].detail, /Task 2/);
  assert.equal(again.score(), score);
});
