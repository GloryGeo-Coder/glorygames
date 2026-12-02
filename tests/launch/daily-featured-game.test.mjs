import assert from "node:assert/strict";
import test from "node:test";
import { dailyFeaturedGame, DAY_MS } from "../../apps/web/src/lib/dailyFeaturedGame.ts";

const catalogue = Array.from({ length: 24 }, (_, i) => ({ slug: `game-${i}` }));
const dayAt = iso => Math.floor(Date.parse(iso) / DAY_MS);

test("the pick stays stable during a scoring day and changes at midnight UTC", () => {
  const first = dailyFeaturedGame(catalogue, dayAt("2026-12-31T00:00:00Z"));
  assert.equal(dailyFeaturedGame([...catalogue].reverse(), dayAt("2026-12-31T23:59:59.999Z")), first);
  assert.notEqual(dailyFeaturedGame(catalogue, dayAt("2027-01-01T00:00:00Z")), first);
});

test("every game appears once per cycle, including across month boundaries", () => {
  const start = dayAt("2026-11-28T00:00:00Z");
  const picks = catalogue.map((_, i) => dailyFeaturedGame(catalogue, start + i));
  assert.deepEqual(new Set(picks), new Set(catalogue));
  assert.equal(dailyFeaturedGame(catalogue, start + picks.length), picks[0]);
  assert.equal(dailyFeaturedGame([], start), undefined);
  assert.equal(dailyFeaturedGame([catalogue[0]], start), catalogue[0]);
});
