import test from "node:test";
import assert from "node:assert/strict";
import { readResumeCards } from "../../apps/web/src/lib/resumeCards.mjs";

const sky = "wga_skytemple_progress_v1:";
const snapshot = (world, savedAt) => ({ world, savedAt, version: 1, checkpointId: "start", relicIds: [], score: 320 });
function cards(records) {
  return readResumeCards({ getItem(key) {
    const value = records[key];
    return typeof value === "string" ? value : JSON.stringify(value) ?? null;
  } });
}

test("empty, damaged, preference, passport and best-score records do not produce resume cards", () => {
  assert.deepEqual(cards({}), []);
  assert.deepEqual(cards({ gg_brick_blaster_campaign_v1: "bad json", gg_brick_blaster_best: 1234,
    "wga_arcade_passport_v1:brick-blaster": 20789, wga_kasi_quest_v3_wallet: 100,
    wga_kasi_quest_v3_campaign_run: { version: 1, level: 2, score: 125, lives: 2 },
    [sky + "last-world"]: "crystal", [sky + "garden"]: { version: 1, world: "crystal" } }), []);
});
test("Brick uses the next unlocked board and completed campaigns have no unfinished mission", () => {
  const [brick] = cards({ gg_brick_blaster_campaign_v1: { unlocked: 2, stars: [2] } });
  assert.equal(brick.title, "Circuit Reroute");
  assert.deepEqual(cards({ gg_brick_blaster_campaign_v1: { unlocked: 5, stars: [2,1,2,2,1] },
    wga_kasi_quest_v3_stars: { 20: 2 } }), []);
});
test("Sky Temple follows the saved world, then the newest valid checkpoint if the pointer is stale", () => {
  for (const world of ["garden","crystal","storm","solar"]) {
    const [card] = cards({ [sky + world]: snapshot(world, 20), [sky + "last-world"]: world });
    assert.ok(card.href.endsWith((world === "garden" ? "preview3d" : world) + "/index.html?resume=1"));
  }
  const saves = { [sky + "garden"]: snapshot("garden", 30), [sky + "storm"]: snapshot("storm", 35) };
  assert.equal(cards({ ...saves, [sky + "last-world"]: "garden" })[0].title, "Sky Garden");
  assert.equal(cards({ ...saves, [sky + "last-world"]: "unknown" })[0].title, "Storm Citadel");
  assert.match(cards({ ...saves, [sky + "last-world"]: "crystal", wga_skytemple_skygarden_complete: "1" })[0].detail, /Next world unlocked/);
});
test("Kasi supports checkpoint lives, next-stage saves and older campaign stars", () => {
  const records = { wga_kasi_quest_v3_stars: { 1: 2 } };
  assert.equal(cards(records)[0].title, "Campaign · Level 2");
  const run = { version: 1, level: 1, lives: 2, score: 310 };
  assert.match(cards({ ...records, wga_kasi_quest_v3_campaign_run: run })[0].detail, /2 lives · 310 points/);
  assert.match(cards({ ...records, wga_kasi_quest_v3_campaign_run: { version: 1, level: 2, freshStage: true, score: 960 } })[0].detail, /entrance/);
});
