'use strict';
const assert=require('node:assert/strict');
const {weeks,budget,fresh,read,quote,order,side}=require('../public/games/safari-tycoon/season-rules');
let wins=0,blocked=0,plans=0,refusals=0;
assert.deepEqual(weeks.map(d=>d.rain),[9,0,0,0,0,4]);
for(let tank=1;tank<=9;tank++){
 const p=fresh({cash:1310,health:89,tank,installed:tank%2===1});
 const paths=new Set();
 function visit(log){
   const j=log.length;
   if(j===6){
     wins++;paths.add(log[0].add);
     if(!log.some(o=>o.pump))paths.add('no pump');
     if(log.filter(o=>o.pan).length===3)paths.add('birds');
     return;
   }
   const current={...p,log},v=read(current);
   let next=0;
   for(const add of j?[0]:[0,4,8])for(const cover of v.covered?[false]:[false,true])
   for(const pump of [false,true])for(const pan of side(j)?[false,true]:[false]){
     const o={add,cover,pump,pan},q=quote(j,v,o);
     const flow={...current,...o,stage:'flow',u:.437};
     plans++;
     if(q.reason){
       blocked++;if(q.reason.includes('Later'))refusals++;
       assert.throws(()=>read(flow));
       continue;
     }
     next++;
     const d=weeks[j],w=read(flow),after=read({...current,log:[...log,o],stage:'report'});
     assert.deepEqual(w,after);
     assert.equal(w.capacity,v.capacity+add);
     assert.equal(w.cash,v.cash-(add===8?70:add===4?40:0)-20*cover-25*pump);
     assert.equal(w.cash,1310-budget+w.left);
     assert.equal(w.tank,Math.min(w.capacity,v.tank+d.wind+d.rain+3*pump)-d.herd-1-Number(pan)-(w.covered?0:d.heat));
     assert.ok(w.tank>=1&&w.tank<=w.capacity&&w.left>=0&&w.health===89);
     visit([...log,o]);
   }
   assert.ok(next>0,'stranded planner');
 }
 visit([]);
 assert.deepEqual(paths,new Set([4,8,'no pump','birds']));
}
assert.ok(refusals>0);
const p=fresh({cash:120,tank:1,health:75,installed:false});
const bad=[{active:2},{stage:'report'},{u:1},{u:NaN},{stage:'flow',u:-.1},{stage:'flow',u:.34},{add:5},{cover:'false'},{pan:true},{pump:0},
 {base:{...p.base,tank:10}},{base:{...p.base,health:0}},{base:{...p.base,installed:1}},{log:[null]},{log:[order()]},
 {log:[{...order(),add:4}],add:4},{log:[{...order(),add:8,cover:true}],cover:true}];
bad.forEach(o=>assert.throws(()=>read({...p,...o})));
console.log('PASS',plans,'decisions,',wins,'winning schedules,',blocked,'refusals including',refusals,'future shortages, both sizes and both bonuses possible from all nine water levels, no duplicate fees and',bad.length,'invalid saves');
