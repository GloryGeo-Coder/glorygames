'use strict';
const assert=require('node:assert/strict');
const {fresh,read,slots}=require('../public/games/safari-tycoon/peak-rules.js');
const base={cash:1570,health:100,guests:8,tank:4,capacity:17,habitat:10,seed:0,covered:true,installed:true,fees:0,span:2};
let completed=0,won=0,rejected=0;
for(const health of [75,85,100])for(const fees of [0,25,50]){
 const start=fresh({...base,health,fees});
 const before=won;
 function walk(log,h,relief,waiting,total,served){
   const j=log.length;
   if(j===3){
     const saved={...start,stage:'report',u:1,log};
     const v=read(JSON.parse(JSON.stringify(saved)));
     assert.equal(v.cash,base.cash+total);assert.equal(v.net,total);assert.equal(v.served,served);
     assert.equal(v.health,h);assert.equal(v.relief,relief);
     assert.equal(v.won,served>=24&&h>=85&&total>=212);
     completed++;won+=Number(v.won);return;
   }
   const demand=waiting+[8,12,16][j];
   for(const g of [4,8,12,16])for(const deck of [0,1])for(const ride of [0,1]){
     const workers=Math.ceil(g/(deck?8:4)),remaining=relief-Math.max(0,workers-2)-ride;
     const gate=Math.min(100,h+(deck?-g/4*(j===2?3:2):3));
     const admission={guests:g,venue:deck,response:ride,photo:''};
     const live={...start,...admission,log,u:slots[j].stop,stage:'watch'};
     if(g>demand||workers>3||remaining<0||gate<75){
       assert.throws(()=>read(live));rejected++;continue;
     }
     const q=read(live).plan;
     const gain=g*(11+2*deck)-8*workers+(ride?20:-12);
     assert.equal(q.demand,demand);assert.equal(q.net,gain);assert.equal(q.gate,gate);
     walk([...log,admission],Math.min(100,gate+(ride?0:4)),remaining,
       Math.min(demand-g,4),total+gain,served+g);
   }
 }
 walk([],health,fees?1:2,0,0,0);
 assert.ok(won>before,'No feasible itinerary');
}
// Every legal starting welfare allows a quiet day, even with one relief shift.
// The final jeep choice matters independently of the minimum attendance.
for(let health=75;health<=100;health++){
  const p={...fresh({...base,health,fees:25,span:1}),stage:'report',u:1,
    log:slots.map(()=>({guests:8,venue:0,response:0,photo:''}))};
  assert.equal(read(p).won,false);assert.equal(read(p).net,180);
  p.log[2].response=1;
  assert.equal(read(p).won,true);assert.equal(read(p).net,212);
}
// Revenue alone cannot offset disturbance or too few visitors.
const report=(guests,actions)=>read({...fresh(base),stage:'report',u:1,
  log:guests.map((n,i)=>({guests:n,venue:1,response:actions[i],photo:''}))});
const busy=report([8,12,16],[1,1,0]);
assert.ok(busy.net>400&&busy.health===82&&!busy.won);
const light=report([4,8,8],[1,1,0]);
assert.ok(light.net>212&&light.health>=85&&!light.won);
for(const bad of [{guests:3},{stage:'gate',guests:4,venue:0,u:.2},{stage:'report',u:1},{photo:'bad'},
 {log:[{guests:8,venue:1,response:1,photo:'https://external.invalid'}]}, {stage:'watch',u:.5,guests:4,venue:0}]){
 assert.throws(()=>read({...fresh(base),...bad}));
}
console.log('PASS',completed,'legal schedules,',won,'wins,',rejected,'invalid choices blocked across nine starting conditions and six rejected corrupt records. All 26 initial welfare values won with one relief shift. Each win condition tested independently.');
