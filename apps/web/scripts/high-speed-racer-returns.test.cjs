const test = require("node:test"),
  assert = require("node:assert/strict");
const api = require("../public/games/high-spead-racer/racer-career.js");
const { KEY, PROFILE_KEY: w } = api;
function store(c, p) {
  const map = new Map([
    [KEY, JSON.stringify(c)],
    [w, JSON.stringify(p)],
  ]);
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, v),
  };
}
const first = { "first-green": true },
  driver = { name: "Private" };
test("no empty, score-only, broken progression or locked car return", () => {
  for (const s of [
    store(),
    store(
      {
        driver,
        acceptedJob: "engine-proof",
        completed: { "precious-cargo": true },
      },
      {
        bestScore: 42,
        selectedCar: "audi-r8",
        owned: { "audi-r8": "false" },
        coins: -1,
        upgrades: { speed: 2.5 },
      },
    ),
  ])
    assert.equal(api.destination(s), undefined);
});
test("legacy garage aliases and paid cars survive, private names stay out of Continue", async () => {
  const s = store(
    { driver, completed: first },
    { coins: 98, owned: { "blue-bolt": true }, selectedCar: "blue-bolt" },
  );
  assert.equal(api.garageSave(s).selectedCar, "dodge-challenger");
  const { adventureCards } = await import("../src/lib/adventureSaves.mjs");
  const [card] = await adventureCards(s);
  assert.equal(card.href, "/games/high-spead-racer/index.html?resume=1");
  assert.match(card.title, /Precious Cargo/);
  assert.match(card.detail, /98 coins .*45 reputation/);
  assert.doesNotMatch(JSON.stringify(card), /Private/);
});
test("finished chapters reopen garage unless replay accepted", () => {
  const s = store({
    driver,
    completed: Object.fromEntries(api.JOBS.map((j) => [j.id, true])),
  });
  assert.equal(api.destination(s).panel, "garage");
  api.create(s).accept(0);
  assert.match(api.destination(s).title, /First Green/);
});
test("interrupted delivery settlements pay exactly once on either side of wallet write", () => {
  for (const after of [true, false]) {
    const s = store({ driver, completed: first }, { coins: 10 });
    const c = api.create(s);
    c.accept(1);
    assert.equal(c.result(api.JOBS[1], { time: 60, condition: 40 }).payment, 0);
    const amount = c.result(api.JOBS[1], { time: 60, condition: 75 }).payment;
    assert.equal(amount, 289);
    const wallet = api.garageSave(s);
    assert.throws(() =>
      c.settle(wallet, () => {
        if (after) s.setItem(w, JSON.stringify(wallet));
        throw Error("interrupted");
      }),
    );
    for (let i = 0; i < 2; i++) {
      const p = api.garageSave(s);
      api.create(s).settle(p, () => s.setItem(w, JSON.stringify(p)));
    }
    assert.equal(api.garageSave(s).coins, 299);
    const replay = api.create(s);
    replay.accept(1);
    assert.equal(
      replay.result(api.JOBS[1], { time: 52, condition: 100 }).reputation,
      0,
    );
    assert.equal(api.create(s).data.earnings, 629);
  }
});
test("stale and unavailable storage warn without replacing a newer save", () => {
  let warnings = 0;
  const s = store(),
    tab = api.session(s, () => warnings++);
  s.setItem(w, '{"coins":72}');
  tab.setItem(KEY, "{}");
  tab.setItem(w, "{}");
  assert.equal(api.garageSave(s).coins, 72);
  assert.equal(s.getItem(KEY), null);
  api.session(null, () => warnings++);
  assert.equal(warnings, 2);
});
