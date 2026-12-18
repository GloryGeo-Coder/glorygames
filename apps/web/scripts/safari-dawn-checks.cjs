'use strict';
const assert=require('node:assert/strict');
const {legs,station,code,clearCount,blank,fresh,forecast,read}=require('../public/games/safari-tycoon/dawn-rules');
const base={cash:1185,health:100,installed:true,covered:true,tank:4,capacity:17,habitat:10,spill:2,battery:1,guests:16,seed:0,spare:0,tags:0};
let settings=0,blocked=0,wins=0,invalid=0;
function walk(p){
 const v=read(p),j=p.log.length;
 let max=-1;
 for(let light=0;light<3;light++)for(let tour=0;tour<3;tour++){
   const o={...blank(),light,tour},q=forecast(j,v.cells,o);
   const watch={...p,...o,stage:'watch',u:.66};
   settings++;
   if(q.problem){blocked++;assert.throws(()=>read(watch));continue}
   assert.equal(read(watch).cells,v.cells-q.cost);assert.equal(read(watch).cash,v.cash);
   const report={...p,stage:'report',log:p.log.concat(o)},r=read(report);
   assert.equal(r.cash,v.cash+5*q.guests);assert.equal(r.guests,v.guests+q.guests);
   if(j===2){wins++;max=Math.max(max,r.guests);assert.throws(()=>read({...report,stage:'watch'}))}
   else max=Math.max(max,walk({...report,stage:'signal'}));
 }
 assert.ok(max>0,'no dead ends');
 return max;
}
for(let seed=0;seed<6;seed++)for(let tune=0;tune<3;tune++)for(let spare=0;spare<=1;spare++){
 const p=fresh({...base,seed,spare},tune);
 assert.equal(new Set([0,1,2].map(j=>code(p,station(p,j)))).size,3);
 assert.equal(walk(p),19+2*spare);
}
legs.forEach((a,j)=>a.clear.forEach((u,i)=>{
 assert.equal(clearCount(j,u-.0001),i);assert.equal(clearCount(j,u),i+1);
}));
for(const bad of [{base:{...base,seed:6}},{base:{...base,spare:-1}},{base:{...base,tags:4}},{stage:'report'},{stage:'watch'},{stage:'x'},{errors:-1},{early:true},{tour:0},{light:2},{u:.1},{stage:'watch',light:0,tour:1,u:1.01},{tune:3},{log:[{...blank(),tour:0,light:0}]},{active:0},{photo:'bad'},{photo:'data:image/jpeg;base64,AQ=='}]){
 assert.throws(()=>read({...fresh(base),...bad}));invalid++;
}
console.log('PASS',settings,'plans,',blocked,'refusals,',wins,'full patrols, 36 starts, correct 19/21 maxima, five clearance thresholds,',invalid,'invalid saves, no dead ends');
