'use strict';
const assert=require('node:assert/strict');
const {read,plan,fresh,draft,signature,target}=require('../public/games/safari-tycoon/listen-rules');
const base={cash:1105,health:100,installed:true,covered:true,tank:4,capacity:17,habitat:10,spill:2,battery:1};
let checked=0,wins=0,refused=0,bonus=0,combos=0;
function visit(p){
 const j=p.log.length,v=read(p);
 const sample=target(p.seed,j);
 assert.deepEqual([0,1,2].filter(i=>signature(p.seed,j,i)===j),[sample]);
 let allowed=0;
 for(let n=0;n<8;n++){
   const o={...draft(),found:true,sample,brief:!!(n&1),split:!!(n&2),detour:!!(n&4)};
   const q=plan(j,v,o);checked++;
   const watching={...p,...o,stage:'watch',u:.6};
   if(q.reason){refused++;assert.throws(()=>read(watching));continue}
   allowed++;
   assert.ok(q.noise<=[4,4,3][j]&&q.radios>=0);
   const report={...p,log:p.log.concat(o),stage:'report'};
   const r=read(report);assert.deepEqual(read(watching),r);assert.equal(r.cash,p.base.cash+r.guests*5);
   if(j===2){wins++;if(r.guests===16)bonus++;assert.ok(r.guests<=16)}
   else visit({...report,stage:'scan'});
 }
 assert.ok(allowed);
}
for(let seed=0;seed<6;seed++){
 assert.equal(new Set([0,1,2].map(j=>target(seed,j))).size,3);
 const n=bonus;visit(fresh(base,seed));assert.ok(bonus>n);
}
for(const spill of [2,3,4])for(const battery of [0,1])for(const habitat of [6,8,10,12])for(const capacity of [13,17]){
 const p=fresh({...base,spill,battery,habitat,capacity,cash:0});assert.equal(read(p).cash,0);combos++;
}
const p=fresh(base,0);
for(const patch of [{seed:6},{stage:'watch'},{stage:'report'},{stage:'other'},{u:.2},{found:true,sample:2},{sample:3},{tries:-1},{brief:true},{log:[draft()]},{base:{...base,spill:7}},{base:{...base,cash:-1}}])
 assert.throws(()=>read({...p,...patch}));
console.log('PASS',checked,'plans,',wins,'routes,',refused,'refusals,',bonus,'optimal tours,',combos,'inheritance combinations, 6 tunings, 12 invalid saves, no dead ends');
