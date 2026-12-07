const test=require('node:test'),assert=require('node:assert/strict');
const dir='../public/games/map-master-africa/';
const {KEY,routes,book,awards}=require(dir+'pathway.js');
const {countries}=require(dir+'atlas-data.js'),{missions}=require(dir+'academy-content.js');
const engine=require(dir+'academy-engine.js');
function memory(){
 const store=new Map();
 return {getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
}
test('five distinct regional stamps, each requiring four mapped countries and a paper exercise',()=>{
 assert.equal(new Set(routes.map(r=>r.badge)).size,5);
 for(const r of routes){
  const [x,y,w,h]=r.box.split(' ').map(Number);
  assert.equal(r.stops.length,4);assert.ok(r.field);
  assert.deepEqual(r.stops.map(s=>s[1]).sort(),r.places.map(p=>p[0]).sort());
  for(const [id,key] of r.places){
   const c=countries.find(c=>c.id===id);
   assert.equal(c.region,'Africa');assert.ok(key);
   assert.ok(c.label[0]>x&&c.label[0]<x+w&&-c.label[1]>y&&-c.label[1]<y+h);
  }
  for(const [question,,hint,why] of r.stops)assert.ok(question&&hint&&why);
 }
});
test('only correct successive stops persist, and every stamp survives reopening without score writes',()=>{
 const s=memory();let b=book(s);
 const ids=()=>awards(b,[],[]).map(a=>a.id);
 for(const r of routes){
  assert.equal(b.answer(r,1,r.stops[1][1]),false);
  for(const [i,stop] of r.stops.entries()){
   assert.equal(b.answer(r,i,r.stops[(i+1)%4][1]),false);
   assert.equal(b.done(r),i);assert.ok(!ids().includes(r.id)&&!ids().includes('atlas'));
   assert.ok(b.answer(r,i,stop[1]));b=book(s);assert.equal(b.done(r),i+1);
  }
  assert.ok(b.answer(r,0,r.stops[0][1]));assert.equal(b.done(r),4);
  assert.equal(ids().filter(id=>id===r.id).length,1);
 }
 assert.equal(ids().length,6);assert.ok(ids().includes('atlas'));assert.equal(s.getItem(engine.KEY),undefined);
});
test('bad saves cannot skip a stop, stale tabs preserve other stamps, blocked storage allows session play',()=>{
 const s=memory(),[r,t]=routes;s.setItem(KEY,'{');assert.equal(book(s).saved,false);
 s.setItem(KEY,JSON.stringify({south:['ZAF','wrong','BWA','NAM'],east:4}));
 const a=book(s),b=book(s);assert.equal(a.done(r),1);assert.equal(a.done(t),0);
 a.answer(r,1,'LSO');b.answer(t,0,'KEN');assert.equal(book(s).done(r),2);
 const temp=book(null);for(const [i,stop] of r.stops.entries())temp.answer(r,i,stop[1]);
 assert.equal(temp.saved,false);assert.equal(temp.done(r),4);
});
test('grade awards read legacy campaign evidence without changing it or substituting route stamps',()=>{
 const log=book(memory());
 const input={missionIds:missions.map(m=>m.id),best:missions.map(m=>({scores:m.questions.map(()=>50)}))};
 input.best.at(-1).scores[5]=0;
 const best=engine.normalise(input,missions).best,before=JSON.stringify(best);
 const a=awards(log,missions,best);
 assert.equal(a.length,7);assert.equal(a.filter(x=>!x.locked).length,6);
 assert.equal(a.find(x=>x.id==='grade10').n,15);assert.equal(JSON.stringify(best),before);
 best.at(-1).scores[5]=100;assert.ok(awards(log,missions,best).every(x=>!x.locked));
});
