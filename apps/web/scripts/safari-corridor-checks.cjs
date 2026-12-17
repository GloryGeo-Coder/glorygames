'use strict';
const assert=require('node:assert/strict');
const {open,free,herds,issue,fork,cross,read}=require('../public/games/safari-tycoon/corridor-rules');
const {pose}=require('../public/games/safari-tycoon/corridor-motion');
const base={cash:220,health:81,tank:1};
const sample=(history,stage,path=[],held=false)=>({active:true,base,history,stage,path,held,progress:stage==='walk'?.42:0});
let wins=0,bonus=0,rejected=0;
function play(v,log){
 assert.equal(v.tank,1);
 assert.ok(v.loads.every(n=>n>=0&&n<=5));
 if(log.length)assert.deepEqual(read(sample(log,'arrived')),v);
 if(v.round===3){
   assert.equal(v.cash,base.cash+180-15*v.holds);wins++;
   if(v.diversions>=2&&!v.holds)bonus++;
   return;
 }
 assert.deepEqual(read(sample(log,'plan')),v);
 let entrances=0;
 for(const a of [0,1]){
   if(issue(v,a)){assert.throws(()=>read(sample(log,'walk',[a])));rejected++;continue}
   entrances++;
   assert.deepEqual(read(sample(log,'walk',[a])),v);
   let exits=0;
   for(const hold of v.round?[false,true]:[false]){
     const q=fork(v,a,hold);
     assert.deepEqual(read(sample(log,'fork',[a],hold)),q);
     for(const b of [0,1]){
       const plan=[a,b,hold];
       if(issue(q,b)){
         assert.throws(()=>cross(v,plan));assert.throws(()=>read(sample(log,'walk',[a,b],hold)));rejected++;continue;
       }
       assert.ok(free(q.loads,b)>=herds[v.round].size);
       assert.deepEqual(read(sample(log,'walk',[a,b],hold)),q);
       assert.ok(v.round||a!==b);
       exits++;play(cross(v,plan),[...log,plan]);
     }
     if(hold)assert.ok([0,1].some(i=>!issue(q,i)));
   }
   assert.ok(exits>0);
 }
 assert.ok(entrances>0);
}
play(open(base),[]);
assert.ok(bonus>0&&bonus<wins);
assert.throws(()=>read(sample([],'fork',[1],true)));
assert.throws(()=>read(sample([],'arrived')));
assert.throws(()=>read({...sample([],'walk',[1]),progress:1}));
assert.throws(()=>read(sample([[1,1,false]],'plan')));
console.log('PASS',wins,'plans,',bonus,'Clear Passage routes,',rejected,'congestion blocks, no dead ends, checkpoint validation');
let turns=0,peakSpeed=0,samples=0;
for(const [type,h] of herds.entries())for(let j=0;j<h.size;j++)for(const entry of [0,1])for(const exit of [0,1]){
 let prev;
 for(let i=0;i<=1380;i++){
   const u=i<=630?i/630:1+(i-630)/750;
   const a=pose({u,entry,exit},type,j);
   assert.ok(Object.values(a).every(Number.isFinite));
   if(prev){
     assert.ok(a.x>=prev.x-1e-6);
     turns=Math.max(turns,Math.abs(a.yaw-prev.yaw)*60*180/Math.PI);
     peakSpeed=Math.max(peakSpeed,Math.hypot(a.x-prev.x,(a.ground-prev.ground)/Math.sin(.234))*60/a.k);
   }
   prev=a;samples++;
 }
}
assert.ok(turns<130&&peakSpeed<3.5);
console.log('PASS motion',samples,'samples, peak turn',turns.toFixed(1),'degrees/sec and speed',peakSpeed.toFixed(1));
