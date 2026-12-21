import assert from "node:assert/strict";
import test from "node:test";
import {
  progression,
  ranks,
  rankAt,
  rankStyles,
  learning,
} from "../src/app/my-arcade/progression";
import { stamps, type Rewards } from "../src/app/my-arcade/useRewards";

const empty = {
  start: 20787,
  number: 1,
  name: "Test",
  rounds: [],
  done: [] as string[],
};
const state = (
  earned: string[] = [],
): Pick<Rewards, "earned" | "season" | "shelf"> => ({
  earned,
  season: { day: 20787, now: empty, history: [] },
  shelf: [],
});
test("six exact thresholds, including both sides, final overflow and wearable rewards", () => {
  const thresholds = [0, 250, 1250, 4000, 10000, 25000];
  assert.deepEqual(
    ranks.map((r) => r.minimum),
    thresholds,
  );
  assert.deepEqual(
    ranks.map((r) => r.name),
    [
      "Rookie",
      "Explorer",
      "Challenger",
      "Champion",
      "Arcade Master",
      "Arena Legend",
    ],
  );
  for (const [i, n] of thresholds.entries()) {
    for (const total of [n - 1, n, n + 1].filter((x) => x >= 0)) {
      const expected = total < n ? i - 1 : i,
        p = rankAt(total);
      assert.equal(p.index, expected);
      assert.equal(p.remaining, (thresholds[expected + 1] ?? total) - total);
      assert.equal(
        rankStyles(total).filter((r) => r.unlocked).length,
        expected + 1,
      );
      assert.ok(p.fraction >= 0 && p.fraction <= 1);
      assert.equal(p.fraction, p.next ? total / p.next.minimum : 1);
    }
  }
  assert.equal(rankAt(25000).next, null);
  assert.equal(rankAt(30000).total, 30000);
  assert.equal(rankAt(10000).current.name, "Arcade Master");
  assert.equal(rankAt(10000).remaining, 15000);
});
test("old cosmetics stay wearable without promoting players or granting extra XP", () => {
  assert.equal(rankStyles(500, 500)[2].retained, true);
  assert.equal(rankStyles(500, 499)[2].unlocked, false);
  assert.equal(rankStyles(500, 999999)[5].unlocked, false);
  assert.equal(rankAt(500).current.name, "Explorer");
});
test("the published Cup value follows its opening Monday across replays", () => {
  const s = state();
  const old = {start: 20794, name: "Old", games: stamps.slice(0, 3)};
  const next = {...old, start: 20801, name: "New"};
  s.shelf = [old, next, next];
  assert.deepEqual(progression(s, stamps).entries.map(c => c.value), [300, 150]);
});
test("existing stamps count once, learning bonuses have distinct identities, unrelated input earns nothing", () => {
  for (const slug of learning) assert.ok(stamps.some((s) => s.slug === slug));
  const s = state([
    "math-sprint-arena",
    "math-sprint-arena",
    "climate-rescue-quest",
    "brick-blaster",
    "unknown",
  ]);
  Object.assign(s, { arenaXp: 999999, balance: 999999, rank: "Arena Legend" });
  const p = progression(s, stamps);
  assert.equal(p.total, 500);
  assert.equal(p.entries.length, 5);
  assert.deepEqual(progression(s, stamps), p);
  assert.equal(progression(state(), stamps).total, 0);
});
test("one goal per season and game, one cup per edition, including past editions", () => {
  const s = state(["word-dash"]);
  s.season.now = { ...empty, done: ["word-dash", "word-dash"] };
  s.season.history = [{ ...s.season.now, start: 20759 }, { ...s.season.now }];
  const cup = { start: 20787, name: "Cup", games: stamps.slice(0, 3) };
  s.shelf = [cup, cup, { ...cup, start: 20780 }];
  assert.equal(progression(s, stamps).total, 100 + 200 + 600);
});
test("pace examples and collection bonus remain stable as the catalogue grows", () => {
  const all = stamps.map((s) => s.slug);
  const casual = all.filter((k) => !learning.has(k));
  assert.equal(
    progression(state(casual.slice(0, 1)), stamps).current.name,
    "Rookie",
  );
  assert.equal(
    progression(state(casual.slice(0, 5)), stamps).current.name,
    "Explorer",
  );
  assert.equal(progression(state([...learning]), stamps).total, 1600);
  const legacy = state(all.filter(slug => slug !== "planet-builders"));
  assert.equal(progression(legacy, stamps).total, 3700);
  const s = state(all);
  assert.equal(progression(s, stamps).total, 3800);
  assert.equal(
    progression(s, [...stamps, { ...stamps[0], slug: "future" }]).total,
    3800,
  );
  assert.equal(
    progression(state(all.slice(0, 23)), stamps).entries.some(
      (c) => c.id === "collection/v1",
    ),
    false,
  );
});
