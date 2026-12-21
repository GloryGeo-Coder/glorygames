// From apps/web: set SHOTS to an empty results folder and run
// node scripts/kasi2-campaign.cjs desktop   (then repeat with mobile).
// Set PLAYWRIGHT_PATH and CHROME_BIN to use an external Playwright + Chromium.
// WITH_GRAPHICS=1 keeps the Babylon scenes and the visual assertions.
// Run in a dedicated process so mission selectors cannot affect other suites.
const fs = require("node:fs"), path = require("node:path"), assert = require("node:assert/strict");
const play = require("./orlando-east-browser.cjs");
const routes = [
  "ORLANDO", // the first driver covers all five missions including the street runs
  "ALEX", "ALLEY", "PAINT", "QUIET", "VOICES",
  "KICKOFF", "STANDS", "RELAY", "EXTRA", "FINALE",
  "CIRCLE", "HOLD", "SPIN", "BACKSTAGE", "MIRROR",
  "SHOWER", "VALLEY", "DELIVERY", "RIDGE", "WIND",
  "CLUB", "REBOUND", "ROUNDS", "ECHO_BELLS", "METRONOME",
  "ROOFS", "CROSSWIND", "WORKSHOP", "CLOUDS", "CHOIR",
  "SOUNDCHECK", "PASS_LEAD", "COURTYARD", "REHEARSAL", "EIGHT_LIVE",
];
// Check the files written by the browser, never a prepared stage fixture.
// The first route plays all 15 street legs and the five Orlando missions.
async function verify(dir) {
  const { key, valid } = await import("../public/games/kasi-quest-2/progress.mjs");
  const { readResumeCards } = await import("../src/lib/resumeCards.mjs");
  const cards = [];
  const towns = ["Orlando", "Alexandra", "Mamelodi", "Thembisa", "Umlazi", "Mdantsane", "Khayelitsha", "Langa"];
  let last;
  for (const [i, route] of routes.entries()) {
    const raw = fs.readFileSync(path.join(dir, route + ".json"), "utf8");
    last = JSON.parse(raw);
    assert(valid(last), route + ": invalid browser save");
    const card = readResumeCards({getItem: k => k === key ? raw : null})
      .find(c => c.slug === "kasi-quest-2");
    assert(card?.detail && !/undefined|NaN/.test(card.detail), route);
    assert.equal(card.href, "/games/kasi-quest-2/index.html?resume=1");
    // The Rebound test ends in the optional Mamelodi return trip.
    const town = route === "REBOUND" ? "Mamelodi" : towns[Math.floor((i + 4) / 5)];
    assert(card.title.startsWith(town + " · "), route + " returned " + card.title);
    cards.push({route, title: card.title, detail: card.detail});
  }
  assert.deepEqual(last.runs.entries.map(leg => leg.done), [3, 3, 3, 3, 3]);
  assert(last.roof.live && last.alex.voices.live);
  assert.equal(last.finale.step, 6);
  assert.equal(last.mirror.step, 36);
  assert.equal(last.wind.tuned, 7);
  assert.equal(last.metronome.step, 10);
  assert.equal(last.kiteChoir.step, 12);
  assert.equal(last.eightLive.step, 10);
  assert.match(cards.at(-1).detail, /Signal Conductor/);
  fs.writeFileSync(path.join(dir, "resume-cards.json"), JSON.stringify(cards, null, 2));
  console.log("PASS", cards.length, "My Arcade cards and eight finale records");
}

async function main(mode) {
  assert(["desktop","mobile","portrait"].includes(mode));
  const mobile = mode !== "desktop";
  const dir = path.resolve(process.env.SHOTS || "kasi2-results", mode);
  if (process.argv[3] === "--verify") return verify(dir);
  const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
  fs.mkdirSync(dir,{recursive:true});
  assert(!fs.readdirSync(dir).length, "Choose an empty output folder for a new guest");
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN,
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  });
  try {
    const context = await browser.newContext({
      viewport: mode === "portrait" ? {width:390,height:844} : mobile ? {width:844,height:390} : {width:1200,height:675},
      hasTouch: mobile, isMobile: mobile, deviceScaleFactor: 1, serviceWorkers:"block"
    });
    const campaign = {context,opens:0,logicOnly:!process.env.WITH_GRAPHICS};
    if (campaign.logicOnly) {
      // Only replace the 3D view. Keep game modules, event listeners, UI, sound and persistence.
      const resolveDir = path.resolve(__dirname,"../public/games/kasi-quest-2");
      const contents = fs.readFileSync(path.join(resolveDir,"main.mjs"),"utf8")
        .replace(/function renderer\(g\) \{[\s\S]*?\n\}/, "function renderer(){ return () => ({scene:{dispose(){}}, render(){}}) }")
        .replace(/^import .*scene\.mjs";/gm, "") + "\nwindow.__read = () => ({g,screen,song});";
      campaign.bundle = require("esbuild").buildSync({stdin:{contents,resolveDir},bundle:true,write:false,format:"iife"}).outputFiles[0].text;
    }
    process.env.ORLANDO_SAMPLE_DRAW = "1";
    for (const k of [...routes, "ORLANDO_FIRST_MISSION", "ORLANDO_ROOF"]) delete process.env[k+"_ONLY"];
    for (const route of routes) {
      const key = route+"_ONLY";
      if(route !== "ORLANDO") process.env[key] = "1";
      process.env.ORLANDO_OUTPUT_SAVE = path.join(dir,route+".json");
      console.log("START",route, new Date().toISOString());
      const before = campaign.opens;
      await play(null,mode,dir,campaign);
      assert(campaign.earned && campaign.opens > before);
      console.log("COMPLETE",route, campaign.opens-before, new Date().toISOString());
      delete process.env[key];
    }
    await verify(dir);
    console.log("PASS 40 missions",mode,campaign.opens);
  } finally { await browser.close(); }
}
main(process.argv[2]).catch(e=>{ console.error(e);process.exitCode=1; });
