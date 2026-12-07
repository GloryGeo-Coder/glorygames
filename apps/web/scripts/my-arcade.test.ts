import "./my-arcade-xp-cases";
import { profileFor, frameArt, styles } from "../src/app/my-arcade/profile";
import { rewardsFor, stamps, type Rewards } from "../src/app/my-arcade/useRewards";
import { caption } from "../src/app/my-arcade/playerCard";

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

function guest(count:number, best:number):Rewards {
  const games=stamps.slice(0,3);
  return { ...rewardsFor(count,best,0,null), earlierXP:0, profile:null, saved:true, season:{day:20787,now:{start:20787,number:1,name:"Solar Circuit",rounds:[],done:[]},history:[]},
    cup:{start:20787,name:"Signal Sprint",games,done:[]},shelf:[],
    earned:stamps.slice(0,count).map(s=>s.slug),
    streak:{start:20787,current:0,best,counted:false,recent:[]} };
}
test("each avatar milestone unlocks its own wearable frame and title",()=>{
  const state=guest(24,4);
  assert.equal(new Set(Object.values(styles).map(frameArt)).size,9);
  for(const item of state.items){
    const {prefs}=profileFor(state,stamps,JSON.stringify({frame:item.id,title:item.id}));
    assert.equal(prefs.frame,item.id==="blaze"?"pixel":item.id);
    assert.equal(prefs.title,prefs.frame);
  }
});
test("malformed, private and unearned choices stay off shared cards",()=>{
  const state=guest(1,0);
  for(const raw of ["{","null",JSON.stringify({first:"private@example.com",last:"<html>",title:"sol",frame:"violet",pins:["medal/sol","cup:20787",null]})]){
    const {card}=profileFor(state,stamps,raw);
    assert.equal(card.name,"Lucky Comet");
    assert.equal(card.title,"Arcade Rookie");
    assert.equal(card.style,styles.pixel);
    assert.deepEqual(card.pins,[]);
    assert.doesNotMatch(caption(card),/@|private|html/);
  }
});
test("pins are earned, unique and ordered, capped at three and rechecked when progress changes",()=>{
  const ids=stamps.slice(0,4).map(s=>"stamp/"+s.slug);
  const raw=JSON.stringify({pins:[ids[2],ids[2],"unknown",ids[1],ids[0],ids[3]]});
  assert.deepEqual(profileFor(guest(4,0),stamps,raw).prefs.pins,[ids[2],ids[1],ids[0]]);
  assert.deepEqual(profileFor(guest(1,0),stamps,raw).prefs.pins,[ids[0]]);
});

test("season rewards unlock at exact thresholds, remain wearable and cannot be claimed for another season",()=>{
  const state=guest(0,0);
  for(const n of [3,9,16,24]){
    const key="season/1/"+n;
    const raw=JSON.stringify({title:key,frame:key,pins:[key]});
    state.season.now.done=stamps.slice(0,n-1).map(s=>s.slug);
    assert.equal(profileFor(state,stamps,raw).prefs.title,"pixel");
    assert.equal(profileFor(state,stamps,raw).card.pins.length,0);
    state.season.now.done.push(stamps[n-1].slug);
    const earned=profileFor(state,stamps,raw);
    assert.equal(earned.prefs.frame,key);
    assert.equal(earned.card.pins[0].kind,"Season");
    assert.match(decodeURIComponent(frameArt(earned.card.style)),/>S1</);
  }
  state.season.history=[state.season.now];
  state.season.now={...state.season.now,number:2,start:20815,name:"Aurora Run",done:[]};
  const old=profileFor(state,stamps,JSON.stringify({title:"season/1/24",frame:"season/2/24",pins:["season/1/24"]}));
  assert.match(old.card.title,/Solar Grandmaster/);
  assert.equal(old.prefs.frame,"pixel");
  assert.equal(old.card.pins.length,1);
});
