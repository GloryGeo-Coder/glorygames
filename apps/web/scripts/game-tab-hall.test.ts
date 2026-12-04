import test from "node:test";
import assert from "node:assert/strict";
import { games } from "../src/lib/rooms.mjs";
import { medals, title } from "../src/app/hall-of-fame/awards";
test("Every final game has a unique collectible cup", () => {
  assert.deepEqual(Object.keys(medals).sort(), Object.keys(games).sort());
  assert.equal(
    new Set(Object.values(medals).map((m) => m[0])).size,
    Object.keys(games).length,
  );
});
test("Titles change only at the listed win milestones", () => {
  const levels = [
    "Challenger",
    "Cup Champion",
    "Triple Crown",
    "Arena Master",
    "Knockout Legend",
    "Hall Immortal",
  ];
  for (const [i, n] of [1, 3, 5, 10, 25].entries()) {
    assert.equal(title(n - 1), levels[i]);
    assert.equal(title(n), levels[i + 1]);
  }
  assert.equal(title(100), levels.at(-1));
});
