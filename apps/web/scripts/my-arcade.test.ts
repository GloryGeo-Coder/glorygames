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
