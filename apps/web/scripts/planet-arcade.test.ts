import test from 'node:test';
import assert from 'node:assert/strict';
import completed from './fixtures/planet-complete.json';
import { capture, apply, undo, seal, openFile } from '../src/lib/guestTransfer.mjs';
import { readResumeCards, isResumeKey } from '../src/lib/resumeCards.mjs';
import { progression } from '../src/app/my-arcade/progression';
import { stamps } from '../src/app/my-arcade/useRewards';
const game = require('../public/games/planet-builders/campaign.js');
const book = require('../public/games/_shared/arcade-passport.js');
const slug = 'planet-builders';
const stamp = book.prefix+slug;
const save = (data: unknown) => ({ [game.key]: JSON.stringify(data) });
const device = (data: Record<string,string>) => {
  const items = new Map(Object.entries(data));
  return {
    get length(){return items.size}, key(i:number){return [...items.keys()][i]??null},
    getItem(k:string){return items.get(k)??null},setItem(k:string,v:string){items.set(k,v)},
    removeItem(k:string){items.delete(k)},clear(){items.clear()},
  };
};
function rank(store:Storage){
  const earned=book.readStamp(slug,false,store)===null?[]:[slug];
  return progression({earned,shelf:[],season:book.championship(20808,true,store),planetChapters:game.medals(store)},stamps);
}
test('An empty, reset, or damaged settlement cannot create a Continue card',()=>{
  assert.ok(isResumeKey(game.key));
  for(const value of [null,game.fresh(),{done:true},{...completed,solar:null},{...game.fresh(),dusk:true}]){
    const s=device(save(value));
    assert.equal(readResumeCards(s).length,0);
    assert.equal(rank(s).total,0);
  }
  const s=device(save({...game.fresh(),quartz:true}));
  assert.equal(readResumeCards(s)[0].title,'1.1 First Light');
  assert.equal(rank(s).total,0);
});
test('First Light is credited once for an older guest and each chapter once, even on replay',()=>{
  const s=device(save({...game.fresh(),quartz:true,copper:true,solar:completed.solar,angle:60,powered:true,pump:completed.pump,garden:completed.garden,done:true}));
  assert.equal(rank(s).total,100);
  assert.equal(s.getItem(stamp),null);
  assert.equal(book.readStamp(slug,true,s),0);
  assert.equal(book.originalStamp(slug,20808),false);
  s.setItem(game.key,JSON.stringify(completed));
  game.remember(s,completed);
  assert.equal(rank(s).total,350);
  assert.equal(rank(s).entries.length,6);
  const replay={...completed,summit:{...completed.summit,moves:'RFDFS'}};
  s.setItem(game.key,JSON.stringify(replay));
  game.remember(s,replay);
  assert.match(readResumeCards(s)[0].detail,/Seeds/);
  assert.equal(rank(s).total,350);
  s.setItem(game.key,JSON.stringify(game.fresh()));
  assert.equal(readResumeCards(s).length,0);
  assert.equal(rank(s).total,350);
});
test('An invalid chapter history or an injected XP total cannot be transferred',async()=>{
  for(const data of [{...completed,xp:999999},{...completed,water:{...completed.water,orders:'BBBBB'}},{...completed,foundry:{...completed.foundry,moves:'F'}},{...completed,summit:{...completed.summit,best:'D'}}]){
    assert.equal(game.matches(JSON.stringify(data)),false);
    await assert.rejects(seal(save(data)));
    await assert.rejects(seal({[game.proofKey]:JSON.stringify(data)}));
  }
  const s=device({[game.proofKey]:'5'});
  assert.equal(rank(s).total,0);
});
test('Guest transfer carries the actual dock, receipts and stamp, then undo restores the device',async()=>{
  const source=device({...save(completed),[stamp]:'0'});
  game.remember(source,completed);
  const {values,skipped}=capture(source);
  assert.deepEqual(skipped,[]);
  const {file,code}=await seal(values);
  const imported=await openFile(file,code);
  const before=save({...game.fresh(),copper:true});
  const dest=device(before);
  apply(dest,capture(dest).raw,imported,[slug,'passport']);
  assert.equal(rank(dest).total,350);
  assert.equal(readResumeCards(dest)[0].title,'5.4 Summit Lift');
  assert.equal(dest.getItem(game.key),source.getItem(game.key));
  undo(dest);
  assert.equal(dest.getItem(game.key),before[game.key]);
  assert.equal(rank(dest).total,0);
});
