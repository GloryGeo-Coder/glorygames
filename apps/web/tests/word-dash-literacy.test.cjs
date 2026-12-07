const test=require('node:test'),assert=require('node:assert/strict');
const {KEY,tracks,journal,awards}=require('../public/games/word-dash/literacy');
const words=require('../public/games/word-dash/vocabulary');
function store(){
 const data=new Map();
 return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
}
test('twenty unique flight words have distinct options, a recall cue and spelling help',()=>{
 const seen=new Set();
 for(const t of tracks){
  assert.equal(t.items.length,5);assert.ok(t.prompt&&t.icon);
  for(const [w,s,a,b,cue,hint] of t.items){
   assert.ok(!seen.has(w));seen.add(w);
   assert.equal(new Set([w,a,b]).size,3);
   for(const option of [w,a,b])assert.ok(words[option]);
   assert.ok(s.includes('___')&&hint&&cue);
   assert.ok(!(s+cue).toUpperCase().split(/[^A-Z]+/).includes(w));
  }
 }
 assert.equal(seen.size,20);
});
test('meaning precedes recall, wrong answers cannot advance, and old flight results stay independent',()=>{
 const s=store();s.setItem('wga.word-dash.salvage.best','500');
 let log=journal(s);assert.deepEqual(awards(log),[]);
 for(const [k,t] of tracks.entries()){
  assert.equal(log.answer(t,1,0,t.items[1][0]),false);
  for(const [i,[word,,wrong]] of t.items.entries()){
   assert.equal(log.answer(t,i,1,word),false);
   assert.equal(log.answer(t,i,0,wrong),false);
   assert.ok(log.answer(t,i,0,word));
   log=journal(s);assert.equal(log.step(word),1);
   assert.equal(log.answer(t,i,1,word+'A'),false);
   assert.equal(awards(log).length,k);
   assert.ok(log.answer(t,i,1,word));log=journal(s);
   assert.equal(log.total(t),i+1);
  }
  assert.ok(log.complete(t));assert.equal(log.next(t),-1);
  assert.ok(log.answer(t,0,0,t.items[0][0]));assert.equal(log.total(t),5);
 }
 assert.deepEqual(awards(log).map(x=>x.id),['navigator','amber','tide','violet','light']);
 assert.equal(s.getItem('wga.word-dash.salvage.best'),'500');
});
test('reject gaps and malformed records, merge sequential tabs and handle denied storage',()=>{
 const s=store();s.setItem(KEY,'{');assert.equal(journal(s).saved,false);
 s.setItem(KEY,JSON.stringify({MAP:1,PLAN:2,CODE:2,BRICK:'2'}));
 const a=journal(s),b=journal(s);
 assert.equal(a.step('PLAN'),0);assert.equal(a.step('BRICK'),0);
 a.answer(tracks[0],0,1,'MAP');b.answer(tracks[1],0,0,'BRICK');
 assert.equal(journal(s).step('MAP'),2);assert.equal(journal(s).step('BRICK'),1);
 const temp=journal(null);assert.ok(temp.answer(tracks[0],0,0,'MAP'));assert.equal(temp.saved,false);
});