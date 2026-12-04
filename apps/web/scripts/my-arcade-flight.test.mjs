import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { original } from "../src/lib/pilotReturns.mjs";
import { adventureCards, adventureKeys } from "../src/lib/adventureSaves.mjs";
import fruit from "../public/games/fruit-slice/fruit-levels.js";
import runtime from "./helpers/fruit-runtime.cjs";
const key = (n) => "wga_space_pilot_" + n + "_v1",
  fk = "gg_fruit_slice_progress_v1";
const cards = (data) =>
  adventureCards({
    getItem: (k) =>
      typeof data[k] === "string" ? data[k] : (JSON.stringify(data[k]) ?? null),
  });
const run = {
  level: 0,
  point: { platform: 0, offset: 80 },
  cores: [true],
  objectives: [true],
};
const chapter = { version: 1, current: 0, run },
  done = { version: 1, current: 4, completed: Array(5).fill(true) };
test("Original route card recognises exactly the stationary platforms in the eight-mission generator", () => {
  const s = fs.readFileSync(
    new URL("../public/games/space-pilot-platformer/game.js", import.meta.url),
    "utf8",
  );
  const take = (a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)));
  const generated = vm.runInNewContext(
    "const WORLD_H=1000;" +
      take("  const LEVELS =", "  const Progress =") +
      take("  function rand(seed)", "\n  }") +
      "\n  }\n" +
      take("  function makeLevel(", "  function resetPlayer(") +
      'LEVELS.map((l,i)=>{let w=makeLevel(i);return [l.name,w.cores.length,w.platforms.map(p=>p.type==="moving"?"-":"+").join("")]})',
  );
  assert.deepEqual(JSON.parse(JSON.stringify(generated)), original);
});
test("No settings, idle, broken or impossible saves. Original and chapter returns coexist", async () => {
  const a = key("asterion"),
    o = key("campaign");
  assert.deepEqual(
    await cards({
      [a]: { ...chapter, run: { level: 0, point: { platform: 0 }, time: 22 } },
      [o]: { ...chapter, run: { ...run, point: { platform: 9999 } } },
      [fk]: "broken",
    }),
    [],
  );
  const data = { [a]: chapter, [o]: chapter };
  assert.match((await cards(data))[0].detail, /1 of 3 ORBIT links.*1 core/);
  data.wga_space_pilot_last_v1 = o;
  assert.match((await cards(data))[0].href, /original-route.html/);
  data[o] = "broken";
  assert.match((await cards(data))[0].href, /index.html/);
});
test("Every chapter opens the correct page, hands off to the next chapter and retires the final card", async () => {
  const data = {};
  for (const [i, n] of [
    "asterion",
    "vulcanis",
    "luminara",
    "cryon",
    "verdantis",
    "novax",
  ].entries()) {
    const k = key(n),
      href =
        "/games/space-pilot-platformer/" + (i ? n : "index") + ".html?resume=1";
    assert.ok(adventureKeys.includes(k));
    if (i) assert.equal((await cards(data))[0].href, href);
    data[k] = chapter;
    assert.equal((await cards(data))[0].href, href);
    data[k] = { ...chapter, run: { ...run, failed: true } };
    assert.match((await cards(data))[0].detail, /Retry/);
    data[k] = done;
  }
  assert.deepEqual(await cards(data), []);
});
test("First cut, unlocked frontier and last trial are distinct from preferences, records and Endless", async () => {
  assert.deepEqual(
    await cards({ [fk]: { unlocked: 1, selected: 0, mode: "endless" } }),
    [],
  );
  assert.match(
    (await cards({ [fk]: { unlocked: 1, attempt: 1 } }))[0].detail,
    /Retry/,
  );
  assert.equal(
    fruit.destination({
      unlocked: 2,
      mode: "endless",
      selected: 0,
      stars: { 1: 3, 5: 3 },
    }).stars,
    3,
  );
  assert.equal(fruit.destination({ unlocked: 25 }).level.id, 25);
  assert.equal(fruit.destination({ unlocked: 25, stars: { 25: 1 } }), null);
  assert.equal(fruit.destination({ unlocked: 26 }), null);
});
test("A stale Fruit tab cannot overwrite another tab’s stars, score or unlocks", async () => {
  const saved = new Map(),
    r = await runtime.boot({ saved });
  saved.set(
    fk,
    JSON.stringify({
      unlocked: 3,
      stars: { 1: 3, 2: 2 },
      scores: { 1: 800, 2: 650 },
      attempt: 3,
    }),
  );
  saved.set("gg_fruit_slice_best_v2", "800");
  r.save();
  const p = JSON.parse(saved.get(fk));
  assert.equal(p.unlocked, 3);
  assert.equal(p.attempt, 3);
  assert.equal(p.scores[2], 650);
  assert.equal(p.stars[1], 3);
  assert.equal(saved.get("gg_fruit_slice_best_v2"), "800");
});

test("Only a campaign cut creates the first retry, without awarding a star", async () => {
  const saved = new Map(),
    r = await runtime.boot({ saved });
  for (const mode of ["endless", "campaign"]) {
    r.startRound(0, mode);
    r.step(2.5);
    r.game.objects.length = 0;
    assert.equal(fruit.destination(JSON.parse(saved.get(fk))), null);
    const apple = r.spawnOne(false, false, r.viewport().W / 2, 0, "apple");
    r.sliceObject(apple, 0, 320, 100, 320);
    const point = fruit.destination(JSON.parse(saved.get(fk)));
    if (mode === "endless") assert.equal(point, null);
    else {
      assert.equal(point.level.id, 1);
      assert.equal(point.retry, true);
      assert.equal(point.stars, 0);
    }
    r.goMenu();
  }
});
