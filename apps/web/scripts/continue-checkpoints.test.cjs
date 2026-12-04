const test = require("node:test"),
  assert = require("node:assert/strict");
const neon = require("../public/games/neon-hover-runner/checkpoint.js");
const academy = require("../public/games/cyber-shield-academy/cyber-progress.js");
const chapters = require("../src/lib/academyChapters.json");
const memory = (rows) => ({ getItem: (k) => JSON.stringify(rows[k]) ?? null });
test("District entries match the five zones, and invalid or absent entries stay hidden", () => {
  const c = {
    zone: 1,
    score: 321.9,
    lives: 2,
    rewards: 1,
    distance: 1102,
    charge: 0.5,
    boost: 0,
    shield: 0,
    magnet: 0,
    combo: 3,
    comboTime: 1,
  };
  const card = (x) => neon.card(memory({ [neon.key]: x }));
  for (let zone = 1; zone <= 4; zone++)
    assert.equal(card({ ...c, zone }).title, neon.names[zone]);
  for (const x of [
    null,
    {},
    ...[
      { zone: 0 },
      { zone: 5 },
      { charge: 2 },
      { lives: 0 },
      { combo: -1 },
      { distance: 0 },
    ].map((v) => ({ ...c, ...v })),
  ])
    assert.equal(card(x), null);
  assert.equal(
    neon.card({
      getItem() {
        throw Error("blocked");
      },
    }),
    null,
  );
});
test("Library chapter metadata stays in sync with the game", () => {
  const game = require("./helpers/cyber-runtime.cjs").boot({ start: false });
  assert.equal(
    JSON.stringify(
      game.chapters.map((c) => ({
        title: c.title,
        keys: c.objectives.map((o) => o[0]),
      })),
    ),
    JSON.stringify(chapters),
  );
});
test("Empty, corrupt, completed and inaccessible cases do not create cards", () => {
  const card = (state) =>
    academy.card(
      memory({ [academy.keys.campaign]: { version: 1, state } }),
      chapters,
    );
  for (const state of [
    null,
    {},
    { levelIndex: 0 },
    { levelIndex: 25 },
    { levelIndex: 2, completed: {} },
    {
      levelIndex: 15,
      completed: Object.fromEntries(
        chapters.flatMap((c) => c.keys).map((k) => [k, true]),
      ),
    },
  ])
    assert.equal(card(state), null);
  assert.equal(
    academy.card(
      {
        getItem() {
          throw Error("blocked");
        },
      },
      chapters,
    ),
    null,
  );
});
test("Prefer unfinished practice, fall back to campaign and expose no free text", () => {
  const completed = Object.fromEntries(chapters[0].keys.map((k) => [k, true]));
  const campaign = {
    version: 1,
    state: {
      levelIndex: 1,
      completed,
      history: ["never-display"],
      transcript: [{ text: "never-display" }],
    },
  };
  const practice = {
    version: 1,
    state: { levelIndex: 0, completed: { [chapters[0].keys[0]]: true } },
  };
  const s = memory({
    [academy.keys.campaign]: campaign,
    [academy.keys.practice]: practice,
    [academy.keys.preferences]: { mode: "practice" },
  });
  assert.match(academy.card(s, chapters).href, /resume=practice/);
  practice.state.practiceComplete = true;
  const result = academy.card(s, chapters);
  assert.match(result.href, /resume=campaign/);
  assert.doesNotMatch(JSON.stringify(result), /never-display/);
});
