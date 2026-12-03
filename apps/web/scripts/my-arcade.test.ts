import test from "node:test";
import assert from "node:assert/strict";
import { changeLibrary as change, decodeLibrary, emptyLibrary, suggest } from "../src/lib/myArcade";
import { GAME_CATALOG } from "../src/lib/gameCatalog";
import { readResumeCards } from "../src/lib/resumeCards.mjs";

test("all titles can be saved and removed independently of play history", () => {
  for (const slug of Object.keys(GAME_CATALOG)) {
    const add = change(emptyLibrary, { type: "favourite", slug });
    assert.deepEqual(add.favourites,[slug]);
    assert.deepEqual(change(add,{type:"favourite",slug}),emptyLibrary);
    const picks = suggest(add,[]);
    assert.equal(new Set(picks.map(p=>p.slug)).size,4);
    assert.ok(picks.every(p=>p.slug !== slug));
  }
});
test("history is unique, ordered, limited to eight and can be disabled", () => {
  let state = emptyLibrary;
  for (const slug of Object.keys(GAME_CATALOG)) state = change(state,{type:"launch",slug});
  const slug = state.recent[5];
  state = change(state,{type:"launch",slug});
  assert.equal(state.recent[0],slug);
  assert.equal(new Set(state.recent).size,8);
  const off = change(state,{type:"history"});
  assert.deepEqual(change(off,{type:"launch",slug}).recent,[]);
});
test("only known titles survive damaged or foreign browser data", () => {
  assert.deepEqual(decodeLibrary("{"),emptyLibrary);
  assert.deepEqual(decodeLibrary(JSON.stringify({favourites:["__proto__","brick-blaster","brick-blaster",1],recent:["unknown"]})).favourites,["brick-blaster"]);
  assert.deepEqual(suggest(emptyLibrary,Object.keys(GAME_CATALOG)),[]);
  assert.equal(suggest(emptyLibrary,["kasi-quest"])[0].slug,"city-quest-rise-of-the-guardian");
});
test("Word Dash shows only valid unfinished flights and explains retries",()=>{
  const cards=(flight:object)=>readResumeCards({getItem:(key:string)=>key==="wga.word-dash.salvage.v1"?JSON.stringify(flight):null});
  const flight={sector:1,done:2,hull:2,score:20,base:10};
  assert.match(cards(flight)[0].detail,/Continue flight/);
  assert.match(cards({...flight,hull:0})[0].detail,/Retry sector/);
  assert.match(cards({...flight,done:8})[0].detail,/Next sector/);
  assert.deepEqual(cards({...flight,done:9}),[]);
  assert.deepEqual(cards({...flight,sector:3,done:12}),[]);
});

import { adventureCards } from "../src/lib/adventureSaves.mjs";
const cityKey="gg_city_quest_guardian_save_v2";
const jungleKey="wga_lost_jungle_2d_save_v1";
const storyKey="wga_recycle_restore_v1";
const climateKey="gg_climate_rescue_quest_campaign_v3";
const returns=(records:Record<string,unknown>)=>adventureCards({getItem:(key:string)=>JSON.stringify(records[key])??null});

test("menu visits, bad checkpoints, high scores and finished adventures stay off the shelf",async()=>{
  const start={levelIndex:0,completedLevels:0,score:400};
  assert.deepEqual(await returns({
    [cityKey]:{...start,unlockedLevels:1},[jungleKey]:{...start,unlockedLevel:1},
    [climateKey]:{unlocked:1,stars:[]},[storyKey]:{version:1,unlocked:24,stars:{}}
  }),[]);
  assert.deepEqual(await returns({
    [cityKey]:{...start,unlockedLevels:1,missionReturn:{version:1,level:1,beacon:10,coins:[],tokens:[]}},
    [jungleKey]:{...start,unlockedLevel:1,trail:{version:1,level:0,flag:900,items:[]}},
    [climateKey]:{unlocked:25,stars:Array(25).fill(3)},
    [storyKey]:{version:1,session:{mission:"workshop",done:[999]}}
  }),[]);
  assert.deepEqual(await returns({
    [cityKey]:{levelIndex:24,unlockedLevels:25,completedLevels:25},
    [jungleKey]:{levelIndex:24,unlockedLevel:25,completedLevels:25,expeditionWon:true}
  }),[]);
  assert.deepEqual(await adventureCards({getItem(){throw Error("blocked")}}),[]);
});

test("each City Quest title and last valid beacon match the shipped route",async()=>{
  const {levelDefs}=await require("./helpers/city-runtime.cjs").boot();
  for(const level of levelDefs){
    const save={levelIndex:level.id-1,unlockedLevels:level.id,completedLevels:level.id-1,
      missionReturn:{version:1,level:level.id,beacon:level.checkpoints.length-1,coins:[],tokens:[]}};
    const [card]=await returns({[cityKey]:save});
    assert.equal(card.title,level.id+". "+level.title);
    save.missionReturn.beacon++;
    assert.deepEqual(await returns({[cityKey]:save}),[]);
  }
});

test("an unlocked stage uses its entrance, a broken neighbour does not hide it",async()=>{
  const cards=await returns({
    [cityKey]:{levelIndex:1,unlockedLevels:2,completedLevels:1},
    [jungleKey]:{levelIndex:1,unlockedLevel:2,completedLevels:1},
    [climateKey]:{unlocked:2,stars:[2]},
    [storyKey]:{version:1,unlocked:1,stars:{workshop:2}}
  });
  assert.equal(cards.length,4);
  assert.match(cards[0].detail,/entrance/);
  assert.match(cards[1].detail,/Trailhead/);
  assert.equal(cards[2].title,"Solar Valley");
  assert.match(cards[3].detail,/Next Story Mission/);
  const legacy=await returns({gg_climate_rescue_quest_v2_save:{levelIndex:0,levelComplete:true},[storyKey]:{version:1,session:{}}});
  assert.equal(legacy[0].title,"Solar Valley");
});
