'use strict';
const assert=require('node:assert/strict');
const {fresh,advance,read,day,quote}=require('../public/games/safari-tycoon/week-rules.js');
const base={health:92,cash:1962,span:2,served:36};
const checkpoint=(p,log)=>({...p,stage:'review',u:1,log});
const route=(answers,tour=1)=>answers.map(response=>({tour,response}));
const win=route([2,0,2,1,0,2,0]);
const first=fresh(base);
const won=checkpoint(first,win);
for(let health=85;health<=100;health++)for(const span of [1,2]){
 const start=fresh({...base,health,span});
 const v=read(checkpoint(start,win));
 assert.ok(v.won);assert.equal(v.net,20);assert.equal(v.guest,85);assert.equal(v.relief,0);
 for(let i=0;i<7;i++){
   const at={...start,log:win.slice(0,i),tour:1};
   const stop=day(1,i).stop;
   for(const [stage,u,response] of [['plan',0,-1],['walk',stop/2,-1],['radio',stop,-1],['watch',stop+.01,win[i].response]]){
     const p={...at,stage,u,response};
     assert.deepEqual(read(p),read(JSON.parse(JSON.stringify(p))));
   }
 }
}
for(const [tour,response] of [[1,0],[0,1],[1,1]]){
 const loss=checkpoint(first,route(Array(7).fill(response),tour));
 assert.ok(!read(loss).won);assert.throws(()=>advance(loss,-1));
}
const wrong=route([2,2,2,2,0,0,0]);
for(const p of [checkpoint(first,wrong),{...first,stage:'radio',u:0,tour:0},{...first,week:2},
 {...first,projects:1},{...first,tour:2},{...first,tour:1,response:1},{...first,stage:'walk',tour:1,u:.7},
 {...won,log:win.concat(win[0])},{...first,log:win},{...first,log:[{tour:1,response:4}]}])assert.throws(()=>read(p));
let game=advance(won,0);
assert.equal(game.opening,1862);
assert.throws(()=>advance({...game,stage:'review',u:1,log:win},0));
assert.throws(()=>advance({...game,record:route(Array(7).fill(0))},-1));
const calendars=new Set();
for(let w=2;w<=1001;w++){
 assert.equal(game.week,w);
 const ids=Array.from({length:7},(_,i)=>day(w,i).id);
 assert.equal(new Set(ids).size,7);calendars.add(ids.join());
 assert.deepEqual(game.record,win);
 const v=read(game);
 assert.equal(v.relief,w>=4?4:3);
 assert.equal(quote(v,1).health,Math.min(100,game.health+2-(v.day.season===2?2:0)));
 const log=route(Array(7).fill(w===5?0:1),w===5?0:1);
 for(let i=0;i<7;i++){
   const live=read({...game,log:log.slice(0,i)});
   if(quote(live,log[i].tour,log[i].response).problem)log[i].response=0;
 }
 const end=checkpoint(game,log);
 if(w===5)assert.ok(!read(end).won);
 const next=advance(end,w<=3?w-1:-1);
 assert.equal(next.visitors,game.visitors+read(end).visitors);
 assert.equal(next.opening,Math.max(0,read(end).cash-(w<=3?120:0)));
 game=JSON.parse(JSON.stringify(next));assert.ok(JSON.stringify(game).length<1100);
}
assert.equal(game.projects,7);
console.log('PASS 32 starting states, 896 checkpoint round trips, loss and invalid save rejection, 1000 extra weeks,',calendars.size,'different day orders, three permanent upgrades and bounded saves');
