import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = readFileSync(new URL("../../apps/web/public/games/_shared/arcade-passport.js", import.meta.url), "utf8");
function browser(records = new Map()) {
  const notices = [];
  const context = { window: new EventTarget(), Event, Date: { now: () => Date.UTC(2026, 11, 2) },
    localStorage: { getItem: k => records.get(k) ?? null, setItem: (k, v) => records.set(k, v) },
    document: { body: { append: node => notices.push(node) }, createElement: () => ({ setAttribute() {}, append() {} }) },
    setTimeout() {} };
  vm.runInNewContext(source, context);
  return { passport: context.window.WgaPassport, context, notices };
}

test("24 independent milestones persist across sessions and repeats only update the UTC mission day", () => {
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
  assert.equal(notices.length, 24);
  assert.equal(records.size, 24);
});

test("earlier game saves grant lifetime credit without claiming today's mission", () => {
  const records = new Map([
    ["gg_brick_blaster_campaign_v1", '{"stars":[1]}'],
    ["wga_kasi_quest_v3_campaign", '{"unlocked":2}'],
    ["wga_skytemple_progress_v1:garden", '{"world":"garden","relicIds":["relic-dawn"]}'],
  ]);
  const { passport } = browser(records);
  for (const { slug } of passport.stamps.slice(0, 3)) assert.equal(passport.readStamp(slug), 0);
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

test("every published game has a unique badge and loads its award hook in the playable entry", () => {
  const { stamps } = browser().passport;
  assert.equal(stamps.length, 24);
  for (const key of ["slug", "name", "icon"]) assert.equal(new Set(stamps.map(s => s[key])).size, 24);
  const read = path => readFileSync(new URL("../../apps/web/public/" + path, import.meta.url), "utf8");
  for (const stamp of stamps) {
    const sky = stamp.slug.startsWith("sky-temple-");
    const studio = stamp.slug === "brick-playground-3d";
    const root = "games/" + stamp.slug + (sky ? "/preview3d/" : "/");
    const html = read(studio ? "play/brick-playground-3d.html" : root + "index.html");
    assert.equal(html.match(/arcade-passport\.js/g)?.length, 1, stamp.slug);
    const scripts = [...html.matchAll(/<script[^>]*src=["'](?:\.\/)?([^/"'?]+\.m?js)/g)];
    const hook = scripts.find(m => read(root + m[1]).includes("WgaPassport?.award("));
    assert.ok(hook && html.indexOf("arcade-passport.js") < hook.index, stamp.slug);
    assert.ok(stamp.goal.length > 12);
  }
});

test("a legacy manual journal entry cannot complete a mission, and a replay on the featured day can", () => {
  const records = new Map([["wga_arcade_passport_v1:daily", "24000/bioquest-guardians-of-life"]]);
  const { passport, context, notices } = browser(records);
  const slug = "bioquest-guardians-of-life";
  assert.equal(passport.readStamp(slug), null);
  context.Date.now = () => 23999 * 86400000;
  passport.award(slug);
  context.Date.now = () => 24000 * 86400000;
  passport.award(slug);
  passport.award(slug);
  assert.equal(passport.readStamp(slug), 24000);
  assert.equal(notices.length, 2);
});
