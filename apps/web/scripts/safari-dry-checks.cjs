'use strict';
const assert=require('node:assert/strict');
const {fresh,read,quote,days,kits,sources,budget}=require('../public/games/safari-tycoon/dry-rules');
let wins=0,blocked=0,checked=0;
const orders=kits.flatMap((_,kit)=>sources.map((_,source)=>({kit,source})));
for(let tank=1;tank<=9;tank++){
 const base={cash:700,tank,health:92},start=fresh(base);
 // Independent enumeration without the in-game future-cost guard.
 const valid=[];
 for(const a of orders)for(const b of orders)for(const c of orders){
   let water=tank,cost=0;
   const log=[a,b,c];
   if(log.every(({kit,source},j)=>{
     water=Math.min(9,water+days[j].wind+sources[source].extra)-kits[kit].loss-days[j].need;
     cost+=kits[kit].cost+sources[source].cost;
     return water>=1&&cost<=budget;
   }))valid.push(log);
 }
 assert.ok(valid.length);wins+=valid.length;
 function walk(log){
   if(log.length===3)return;
   const v=read({...start,log});
   for(const order of orders){
     checked++;
     const next=[...log,order];
     const allowed=valid.some(path=>next.every((o,i)=>path[i]===o));
     const f=quote(log.length,v,order);
     assert.equal(!f.reason,allowed);
     const water={...start,stage:'water',u:.56,log,dial:days[log.length].pressure,...order};
     if(!allowed){blocked++;assert.throws(()=>read(water));continue}
     const end=read({...start,stage:'arrived',log:next});
     assert.deepEqual(read(JSON.parse(JSON.stringify(water))),end);
     assert.equal(end.cash,base.cash-budget+end.left);
     assert.ok(end.left>=0&&end.tank>=1);
     walk(next);
   }
 }
 walk([]);
}
console.log('PASS',checked,'plans,',wins,'winning schedules,',blocked,'unwinnable plans refused, all starting tanks and single settlement');
const save=fresh({cash:1535,tank:3,health:100});
for(const invalid of [{active:1},{stage:'arrived'},{stage:'water',dial:1},{stage:'plan',dial:5},{dial:-2},{kit:2},{source:3},{stage:'xx'},{log:[{}]},{u:Infinity},{u:1},{base:{...save.base,tank:0}},{base:{...save.base,cash:164}}])assert.throws(()=>read({...save,...invalid}));
console.log('PASS malformed budgets, stages, order records, pressure and progress refused');
