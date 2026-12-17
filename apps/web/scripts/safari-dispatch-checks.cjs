'use strict';
const assert=require('node:assert/strict');
const {fresh,read,shifts,conflict,fare}=require('../public/games/safari-tycoon/dispatch-rules');
const {view,pose}=require('../public/games/safari-tycoon/dispatch-motion');
const base={cash:905,health:97,tank:3},empty=fresh(base);
const plans=[[],[],[]];
let bad=0,samples=0,perfect=0;
for(const [j,d] of shifts.entries()){
 for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(let release=0;release<=2;release++){
   const slots=[a,b],entry={slots,release};
   const valid=a!==b&&!d.closed[0].includes(a)&&!d.closed[1].includes(b)&&(release===2||release===d.clear);
   if(!valid){assert.throws(()=>fare(j,entry));bad++;continue}
   assert.equal(conflict(j,slots),'');
   assert.equal(fare(j,entry),160+15*((a===d.request[0])+(b===d.request[1]))+20*(release!==2));
   plans[j].push(entry);
   let last;
   for(const stage of ['out','radio','pass','home']){
     const moving=['pass','home'].includes(stage);
     for(let i=0;i<=(stage==='radio'?0:200);i++){
       const p={...empty,slots,stage,log:plans.slice(0,j).map(p=>p[0]),release:moving?release:null,u:i/201};
       read(p);const g=view(p),cars=g.cars;
       assert.deepEqual(g,view(JSON.parse(JSON.stringify(p))));
       for(const [r,car] of cars.entries()){
         assert.ok(Number.isFinite(car.x));
         if(last)assert.ok(car.x>=last.cars[r].x&&car.x-last.cars[r].x<12);
         if(stage==='pass'&&r!==release)assert.equal(car.x,398);
       }
       for(const [name,n] of [['impala',3],['zebra',3],['family',3],['giraffe',2]]){
         for(let k=0;k<n;k++){
           const animal=pose(g,name,k);if(!animal)continue;
           assert.ok(Object.values(animal).every(Number.isFinite));
           const prev=last&&pose(last,name,k);
           if(prev)assert.ok(Math.hypot(animal.x-prev.x,animal.ground-prev.ground)<12);
           for(const car of cars){
             // Expanded vehicle and herd footprints on the ground plane.
             if(Math.abs(car.x-animal.x)<car.k*2.6+animal.k*1.5)
               assert.ok(Math.abs(car.y-animal.ground)>54,JSON.stringify([j,stage,i,car,animal,name,k]));
           }
           samples++;
         }
       }
       last=g;
     }
   }
 }
}
let count=0;
for(const a of plans[0])for(const b of plans[1])for(const c of plans[2]){
 const v=read({...empty,stage:'arrived',log:[a,b,c]});
 assert.equal(v.health,100);assert.equal(v.tank,3);
 assert.ok(v.cash>=base.cash+480&&v.cash<=base.cash+630);
 if(v.cash===base.cash+630){assert.equal(v.priority,3);assert.equal(v.requests,6);perfect++}
 count++;
}
assert.equal(perfect,1);
for(const invalid of [{u:1},{u:-.1},{slots:[-2,0]},{release:0},{stage:'arrived'},{stage:'pass',slots:[0,2],release:0},
 {stage:'out',slots:[1,0]},{stage:'home',slots:[2,2],release:1},{stage:'radio',slots:[0,2],u:.1},
 {log:[{slots:[1,2],release:2}]},{base:{...base,health:101}}])assert.throws(()=>read({...empty,...invalid}));
console.log('PASS',count,'three-shift plans, one perfect schedule,',bad,'invalid dispatches blocked, corrupt saves rejected');
console.log('PASS',samples,'deterministic crossing poses, ground clearances, continuous vehicle travel and holds');
