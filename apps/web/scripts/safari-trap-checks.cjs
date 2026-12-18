'use strict';
const assert=require('node:assert/strict');
const {clock,windowOpen,fresh,draft,route,plan,read}=require('../public/games/safari-tycoon/trap-rules');
const base={cash:1185,health:100,installed:true,covered:true,tank:4,capacity:17,habitat:10,spill:2,battery:1,guests:16};
let count=0,wins=0,blocked=0,bonus=0;
function walk(p){
 const j=p.log.length,v=read(p);
 let valid=0;
 for(let site=0;site<3;site++)for(let height=0;height<3;height++){
   count++;
   const o={...draft(),site,height},q=plan(p.seed,j,v.charge,o);
   const watch={...p,...o,stage:'watch',u:.55,tag:true};
   if(q.reason){blocked++;assert.throws(()=>read(watch));continue}
   valid++;assert.equal(site,route(p.seed,j));
   assert.ok(height===2||height===[0,1,1][j]);assert.ok(q.left>=2-j);
   const review={...watch,u:0,stage:'review'};
   const report={...p,log:p.log.concat({...o,tag:true}),stage:'report'};
   const r=read(watch);assert.deepEqual(r,read(review));assert.deepEqual(r,read(report));
   assert.equal(r.tags,j+1);assert.equal(r.charge,q.left);
   if(j===2){wins++;if(r.charge===1)bonus++}
   else walk({...report,stage:'plan'});
 }
 assert.ok(valid>0);
}
for(let seed=0;seed<6;seed++){
 assert.equal(new Set([0,1,2].map(j=>route(seed,j))).size,3);walk(fresh(base,seed));
}
assert.equal(wins,24);assert.equal(bonus,6);
assert.equal(clock(0),'03:00');assert.equal(clock(2,1),'05:30');
assert.deepEqual([.4,.41,.7,.71].map(windowOpen),[false,true,true,false]);
const p=fresh(base,0),good={...p,stage:'watch',site:0,height:0,u:.6};
for(const patch of [{seed:-1},{stage:'plan',tag:true},{site:4},{u:1},{height:-1},{stage:'report'},{photo:'https://example.org/'},
 {tag:true,u:.1},{wrong:1},{photo:'data:image/jpeg;base64,abcd',u:.1},{base:{...base,cash:-1}},{base:{...base,guests:100}},{log:[draft()]}])
 assert.throws(()=>read({...good,...patch}));
console.log('PASS',count,'camera settings,',blocked,'refusals,',wins,'full surveys,',bonus,'spare-cell routes, 6 layouts, timing, 13 invalid saves, no dead ends');
