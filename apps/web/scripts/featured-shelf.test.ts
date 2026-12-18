import assert from "node:assert/strict";
import test from "node:test";
import { dailyFeaturedGame, DAY_MS } from "../src/lib/dailyFeaturedGame";
import { featuredShelf, shelfCards } from "../src/lib/featuredShelf";
import { GAME_CATALOG } from "../src/lib/gameCatalog";

const games = Object.keys(GAME_CATALOG).map(slug => ({ slug }));
const midnight = Date.parse("2026-12-18T00:00:00+02:00");
const slugs = (now: number) => featuredShelf(games, now).cards.map(c => c[0]);

test("every published game has one short featured card", () => {
  assert.deepEqual(shelfCards.map(c => c[0]).sort(), Object.keys(GAME_CATALOG).sort());
  for (const [, title, tip] of shelfCards) {
    assert.ok(title.length && tip.length && tip.length <= 55);
  }
});

test("all six switch at midnight in South Africa, independent of database order and UTC challenge reset", () => {
  for (const start of [midnight, Date.parse("2028-02-29T00:00:00+02:00")]) {
    const today = featuredShelf(games, start);
    assert.equal(today.nextChange, start + DAY_MS);
    assert.deepEqual(featuredShelf([...games].reverse(), today.nextChange - 1), today);
    assert.deepEqual(featuredShelf(games, start + 7200000), today);
    const before = new Set(slugs(start - 1));
    assert.ok(today.cards.every(([slug]) => !before.has(slug)));
  }
});

test("six unique games daily, complete coverage every five days and fair front slots", () => {
  const counts = new Map(games.map(g => [g.slug, Array(6).fill(0)]));
  const days = Array.from({ length: 78 }, (_, d) => slugs(midnight + d * DAY_MS));
  for (const [i, picks] of days.entries()) {
    assert.equal(new Set(picks).size, 6);
    if (i) assert.ok(picks.every(s => !days[i - 1].includes(s)));
    if (i >= 4) assert.equal(new Set(days.slice(i - 4, i + 1).flat()).size, games.length);
    picks.forEach((slug, j) => counts.get(slug)![j]++);
    // Neither UTC pick that overlaps this SAST day should duplicate a card.
    for (const hour of [0, 12]) {
      const utcDay = Math.floor((midnight + hour * 3600000) / DAY_MS) + i;
      assert.ok(!new Set<string>(picks).has(dailyFeaturedGame(games, utcDay)!.slug));
    }
  }
  for (const slots of counts.values()) assert.deepEqual(slots, [3, 3, 3, 3, 3, 3]);
});

test("missing or duplicate rows do not create broken or repeated cards", () => {
  assert.deepEqual(featuredShelf([], midnight).cards, []);
  const few = games.slice(0, 4);
  assert.equal(featuredShelf([...few, ...few], midnight).cards.length, 4);
  const partial = games.slice(3);
  const cards = featuredShelf(partial, midnight).cards;
  assert.equal(cards.length, 6);
  assert.ok(cards.every(([slug]) => partial.some(g => g.slug === slug)));
});
