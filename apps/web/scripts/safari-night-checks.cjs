'use strict';
const assert=require('node:assert/strict'),{fresh,read,quote,draft}=require('../public/games/safari-tycoon/night-rules');
const base={health:100,cash:1135,tank:4,capacity:17,covered:true,installed:true,habitat:10};
let routes=0,plans=0,blocked=0,bonus=0;
function walk(p){
 const j=p.log.length,v=read(p);
 let legal=0;
 for(let n=0;n<54;n++){
   const o={found:true,lamps:[n%3,Math.floor(n/3)%3,Math.floor(n/9)%3],tries:0,shade:n>=27};
   const q=quote(j,v,o);plans++;
   if(q.reason){blocked++;continue}
   legal++;
   assert.equal(o.lamps[[0,2,1][j]],0);
   assert.ok(q.lux>=2+j&&q.battery>=0&&q.spill<=4&&q.cash>=0);
   const inFlight=read({...p,...o,stage:'watch',u:.83});
   const report={...p,log:p.log.concat(o),stage:'report'};
   assert.deepEqual(read(report),inFlight);
   if(j===2){routes++;if(q.spill<=2)bonus++}
   else walk({...report,stage:'track'});
 }
 assert.ok(legal>0,'dead end '+JSON.stringify(p));
}
for(const cash of [0,14,15,29,30,44,45,1135])walk(fresh({...base,cash}));
const p=fresh(base);
for(const patch of [{stage:'report'},{stage:'watch'},{u:1},{u:.5},{lamps:[0,0,2]},{found:true,lamps:[3,0,0]},
 {tries:-1},{base:{...base,habitat:3}},{base:{...base,cash:-4}},{log:[draft()]},{stage:'watch',found:true,lamps:[1,1,0]}])
 assert.throws(()=>read({...p,...patch}));
assert.ok(bonus>0);
console.log('PASS',plans,'plans',blocked,'refusals',routes,'complete routes',bonus,'dark sky, no soft locks, 11 invalid saves');
