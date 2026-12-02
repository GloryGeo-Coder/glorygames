import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = readFileSync(new URL("../../apps/web/public/games/_shared/arcade-passport.js", import.meta.url), "utf8");
function browser(records = new Map()) {
  const notices = [];
  const context = { window: new EventTarget(), Event, Date: { now: () => Date.UTC(2026, 11, 2) },
    localStorage: { getItem: k => records.get(k) ?? null, setItem: (k, v) => records.set(k, v) },
    document: { body: { append: node => notices.push(node) }, createElement: () => ({ setAttribute() {} }) },
    setTimeout() {} };
  vm.runInNewContext(source, context);
  return { passport: context.window.WgaPassport, context, notices };
}

test("three independent milestones persist across sessions and repeats only update the UTC mission day", () => {
  const records = new Map();
  const { passport, context, notices } = browser(records);
  for (const { slug } of passport.stamps) {
    assert.equal(passport.readStamp(slug), null);
    passport.award(slug);
    passport.award(slug);
  }
  const reopened = browser(records).passport;
  const firstDay = Math.floor(context.Date.now() / 86400000);
  for (const { slug } of reopened.stamps) assert.equal(reopened.readStamp(slug), firstDay);
  context.Date.now = () => (firstDay + 1) * 86400000;
  passport.award("brick-blaster");
  assert.equal(reopened.readStamp("brick-blaster"), firstDay + 1);
  assert.equal(reopened.readStamp("kasi-quest"), firstDay);
  assert.equal(notices.length, 3);
  assert.equal(records.size, 3);
});

test("earlier game saves grant lifetime credit without claiming today's mission", () => {
  const records = new Map([
    ["gg_brick_blaster_campaign_v1", '{"stars":[1]}'],
    ["wga_kasi_quest_v3_campaign", '{"unlocked":2}'],
    ["wga_skytemple_progress_v1:garden", '{"world":"garden","relicIds":["relic-dawn"]}'],
  ]);
  const { passport } = browser(records);
  for (const { slug } of passport.stamps) assert.equal(passport.readStamp(slug), 0);
  records.delete("wga_skytemple_progress_v1:garden");
  assert.equal(browser(records).passport.readStamp(passport.stamps[1].slug), 0);
});

test("unearned or unreadable saves are ignored and blocked storage cannot interrupt a game", () => {
  const { passport, context, notices } = browser(new Map([
    ["gg_brick_blaster_campaign_v1", "bad JSON"], ["wga_kasi_quest_v3_campaign", '{"unlocked":1}'],
    ["wga_skytemple_progress_v1:garden", '{"world":"garden","relicIds":["relic-other"]}'],
  ]));
  for (const { slug } of passport.stamps) assert.equal(passport.readStamp(slug), null);
  context.localStorage.setItem = () => { throw new Error("Blocked"); };
  assert.doesNotThrow(() => passport.award("brick-blaster"));
  assert.equal(notices.length, 0);
});
