'use strict';
const assert=require('node:assert/strict');
const {fresh,read,quote}=require('../public/games/safari-tycoon/lodge-rules');
const choices=[0,1,2].flatMap(service=>[false,true].flatMap(filter=>[false,true].map(pump=>({service,filter,pump}))));
let plans=0,blocked=0,wins=0;
for(let tank=1;tank<=9;tank++){
 const base={cash:1100,tank,health:88};
 // Independent exhaustive calculation, including the 9-unit overflow cap.
 const good=new Set();
 for(const a of choices)for(const b of choices)for(const c of choices){
   const list=[a,b,c];
   let water=tank,cost=0,stars=0,kits=0;
   if(list.every(({service,filter,pump},j)=>{
     cost+=55*filter+35*pump;kits+=Number(filter);stars+=service;
     water=Math.min(9,water+[6,5,5][j]+2*pump)-(3+j)-(service+1)+(kits&&service?1:0);
     return water>0&&cost<=90&&kits<=1;
   })&&stars>=4){
     for(let n=1;n<=3;n++)good.add(JSON.stringify(list.slice(0,n)));
     const v=read({...fresh(base),log:list,stage:'report'});
     assert.deepEqual([v.tank,v.cash,v.stars,v.left],[water,1100-cost,stars,90-cost]);wins++;
   }
 }
 assert.ok(good.size);
 function visit(log){
   const v=read({...fresh(base),log});
   for(const o of choices){
     if(v.installed&&o.filter)continue;
     const q=quote(log.length,v,o),next=[...log,o],legal=good.has(JSON.stringify(next));
     plans++;
     assert.equal(!q.reason,legal);
     const mid={...fresh(base),...o,log,stage:'flow',u:.7};
     if(!legal){blocked++;assert.throws(()=>read(mid));continue}
     const arrived=read({...fresh(base),log:next,stage:'report'});
     assert.deepEqual(read(mid),arrived);
     if(next.length<3)visit(next);
   }
 }
 visit([]);
}
for(const bad of [{active:1},{stage:'flow',u:1},{stage:'report'},{u:.7},{pump:2},{service:3},{filter:'false'},{base:{cash:10,health:100,tank:3}},{log:[null]},{log:[choices[3],choices[3]]}]){
 assert.throws(()=>read({...fresh({tank:1,cash:200,health:90}),...bad}));
}
console.log('PASS',plans,'decisions,',wins,'winning schedules,',blocked,'refusals, 9 starting levels, no duplicate fees and 10 corrupt saves');
