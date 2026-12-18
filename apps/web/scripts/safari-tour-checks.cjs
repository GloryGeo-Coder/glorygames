'use strict';
const assert=require('node:assert/strict');
const rules=require('../public/games/safari-tycoon/tour-rules');
const motion=require('../public/games/safari-tycoon/tour-motion');
const base={cash:560,health:97,tank:3};
const image='data:image/jpeg;base64,/9j/AA==';
const preferred=rules.drives.map(d=>d.traffic[d.requested]);
assert.equal(new Set(preferred).size,3);
let paths=0,best=0;
function evaluate(log){
 const state={log,base,u:0,active:true,trip:null,stage:log.length?'arrived':'plan'};
 const v=rules.read(state);
 if(log.length===3){
   assert.ok(v.visits.every(x=>x>=1&&x<=2));assert.ok(v.health<=100);
   assert.equal(v.tank,base.tank);assert.equal(v.photos,log.filter(e=>e.image).length);
   assert.equal(v.cash,base.cash+log.reduce((n,e,i)=>n+80+(e.image?15:0)+
     ((e.route^Number(e.detour))===[0,1,0][i]?20:0)-(e.detour?20:0),0));
   best=Math.max(best,v.cash);paths++;return;
 }
 for(const route of [0,1])for(const detour of [false,true])for(const shot of [null,image]){
   const trip={route,detour,image:shot};
   if(rules.issue(v,route,false)||rules.issue(v,route,detour)||detour&&shot){
     assert.throws(()=>rules.read({...state,stage:'finish',trip}));continue;
   }
   assert.deepEqual(rules.read({...state,u:.55,stage:detour?'bypass':'watch',trip}),v);
   evaluate([...log,trip]);
 }
}
evaluate([]);assert.equal(best,905);assert.equal(paths,108);
const cp={base,log:[],trip:{route:0,image:null,detour:false},active:true,stage:'watch',u:.2};
for(const broken of [{u:-1},{u:1},{stage:'arrived'},{trip:{...cp.trip,image:'invalid'}},{base:{...base,cash:Infinity}},{auto:4}]){
 assert.throws(()=>rules.read({...cp,...broken}));
}
console.log('PASS',paths,'complete schedules, distinct routes, correct fares and rewards, invalid state rejection');
let samples=0;
for(const route of [0,1]){
 for(const {traffic} of rules.drives){
   for(let j=0;j<(traffic[route]==='Giraffes'?2:3);j++){
     let last;
     for(let i=0;i<=1000;i++){
       const a=motion.crossing({route,traffic:traffic[route],crossing:i/1000},j);
       assert.ok(Object.values(a).every(Number.isFinite));
       assert.ok(a.x>=800&&a.x<1550&&a.ground>280&&a.ground<830);
       if(last){assert.ok(a.distance>=last.distance);assert.ok(Math.abs(a.yaw-last.yaw)<.08)}
       last=a;samples++;
     }
     assert.ok(Math.abs(last.ground-(route?645:439))>80);
   }
 }
 for(const detour of [true,false]){
   let last;
   for(const stage of ['approach','gate',detour?'bypass':'watch','finish','arrived']){
     for(let i=0;i<=1000;i++){
       const a=motion.vehicle(stage,i/1000,route,detour);
       if(last){
         assert.ok(a.distance>=last.distance);
         assert.ok(Math.hypot(a.x-last.x,a.y-last.y)<2);
         assert.ok(Math.abs(last.yaw-a.yaw)<.04);
       }
       if(stage==='watch')assert.equal(a.x,495);
       last=a;samples++;
     }
   }
   assert.equal(last.y,route!==Number(detour)?645:439);
 }
}
console.log('PASS',samples,'movement samples, continuous steering, stopped jeep and safe departures');
