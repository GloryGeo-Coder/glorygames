import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = readFileSync(new URL("../../apps/web/public/games/_shared/arcade-passport.js", import.meta.url), "utf8");
function browser(records = new Map()) {
  const notices = [];
  const context = { window: new EventTarget(), Event, Date: { now: () => Date.UTC(2026, 11, 2) },
    localStorage: { get length() { return records.size; }, key: i => [...records.keys()][i], getItem: k => records.get(k) ?? null, setItem: (k, v) => records.set(k, v) },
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
  assert.equal(records.size, 26); // 24 stamps, one weekly trophy and one active week
  assert.equal(reopened.trophyShelf(firstDay).length, 1);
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

test("eight Monday editions cover every game exactly once and remain stable through Sunday", () => {
  const { passport } = browser();
  const covered = new Set();
  for (let week = 0; week < 8; week++) {
    const start = 20787 + week * 7;
    const cup = passport.edition(start);
    assert.equal(cup.start, start);
    assert.equal(cup.games.length, 3);
    assert.deepEqual(passport.edition(start + 6), cup);
    for (const game of cup.games) covered.add(game.slug);
  }
  assert.equal(covered.size, 24);
  assert.equal(passport.edition(20787 + 56).name, passport.edition(20787).name);
});

test("a cup needs three distinct in-week goals, in any order, and survives rollover and replay", () => {
  const records = new Map();
  const { passport: p, context, notices } = browser(records);
  let day = 20787;
  context.Date.now = () => day * 86400000;
  const [a,b,c] = p.edition(day).games.map(g => g.slug);
  records.set(p.prefix + b, String(day - 1));
  records.set(p.prefix + c, "0");
  p.award(c); p.award(c); p.award("fruit-slice");
  assert.equal(p.weeklyCup(day).done.length, 1);
  p.award(b);
  day += 6;
  assert.equal(p.trophyShelf(day).length, 0);
  p.award(a); p.award(a);
  assert.equal(p.weeklyCup(day).done.length, 3);
  assert.equal(p.rememberCup(p.weeklyCup(day)), false);
  assert.equal(notices.length, 4);
  day++;
  assert.equal(p.weeklyCup(day).done.length, 0);
  p.award(a);
  const reopened = browser(records).passport;
  assert.equal(reopened.trophyShelf(day)[0].start, 20787);
  assert.equal(reopened.readStamp(a), day);
});

test("future, malformed and undated stamps cannot finish a cup and invalid shelf entries are ignored", () => {
  const records = new Map();
  const { passport: p } = browser(records);
  p.edition(20787).games.forEach((game,i) => records.set(p.prefix+game.slug, ["0","20788","20787x"][i]));
  for (const key of ["20788","NaN","20794","020787"]) records.set(p.prefix+"cup:"+key,"1");
  assert.equal(p.weeklyCup(20787).done.length, 0);
  assert.equal(p.rememberCup(p.weeklyCup(20787)), false);
  assert.equal(p.trophyShelf(20787).length, 0);
});

test("repeat goals count once per UTC week, stay extendible until Sunday, and retain best after a gap", () => {
  const records = new Map();
  const { passport, context } = browser(records);
  const monday = 20787;
  const play = day => {
    context.Date.now = () => day * 86400000;
    passport.award("word-dash");
  };
  for (const day of [5,6,7,14,21]) play(monday + day);
  const reopened = browser(records).passport;
  const grace = reopened.streak(monday + 34);
  assert.deepEqual([...grace.recent], [false,true,true,true,true,false]);
  assert.equal(grace.current, 4);
  assert.equal(grace.counted, false);
  assert.equal(reopened.streak(monday+35).current, 0);
  play(monday+35);
  assert.equal(reopened.streak(monday+35).current, 1);
  assert.equal(reopened.streak(monday+35).best, 4);
});

test("dated legacy stamps and trophies count, including after a repeat replaces an old stamp date", () => {
  const records = new Map();
  const {passport,context} = browser(records);
  const put = (key,value) => records.set(passport.prefix+key,String(value));
  put("brick-blaster",0);
  put("word-dash",20788);
  put("cup:20794",1);
  put("week:20801","bad");
  put("week:20802",1);
  put("week:20808",1);
  put("kasi-quest",20803);
  assert.equal(passport.streak(20801).current,2);
  assert.equal(passport.streak(20801).counted,false);
  context.Date.now = () => 20801 * 86400000;
  passport.award("word-dash");
  assert.equal(browser(records).passport.streak(20801).current,3);
  assert.equal(passport.streak(20786).best,0);
});
