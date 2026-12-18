'use strict';
const assert=require('node:assert/strict');
module.exports=async function test({open,hit,page,width,height,errors,shot,movement,campaign}){
 const read=(k=key)=>page().evaluate(k=>JSON.parse(localStorage.getItem(k)),k);
 const ready=async id=>page().waitForSelector('[data-do="'+id+'"]:visible',{timeout:95000});
 const check=async()=>{
   const bad=await page().evaluate(()=>[...document.querySelectorAll(document.querySelector('#sheet').open?'#choices button':'#bar button,header button')].filter(n=>{
     const a=n.getBoundingClientRect();
     return a.width<40||a.height<40||a.left<0||a.right>innerWidth+1||a.bottom>innerHeight+1||a.top<0||
       !n.contains(document.elementFromPoint(a.x+a.width/2,a.y+a.height/2));
   }).map(n=>n.dataset.do));
   assert.deepEqual(bad,[]);
 };
 const key='wga.safari.week.v1'+(campaign?'.peak':'.practice');
 let prior;
 if(campaign){
   prior=await require('./safari-peak.cjs')({open,hit,shot,page,width,height,errors,movement,campaign:false,handoff:true});
   await hit('toWeek');
 }else await open();
 await ready('plan54');await check();await shot('start');
 const first=await read();
 assert.deepEqual(first.base,{health:92,span:2,served:36,cash:1962});
 const revise=width===844||width===320;
 const responses=revise?[2,0,2,0,0,2,0]:[2,0,2,1,0,2,0];
 async function day(i,answer,redo=false){
   await ready('plan54');await hit('plan54');await check();
   if(!i){
     assert.ok(await page().isDisabled('[data-do=go54]'));
     assert.ok(await page().isDisabled('[data-do=tour54-2]'));
   }
   await hit('tour54-1');
   if(!i){
     await shot('book');const draft=await read();
     await open();await ready('plan54');assert.deepEqual(await read(),draft);await hit('plan54');
   }
   await hit('go54');await ready('fast54');
   if(i===1){
     await page().waitForFunction(k=>JSON.parse(localStorage.getItem(k)).u>=.11,key);
     await hit('pause');const live=await read();await open();await ready('fast54');
     const again=await read();assert.equal(again.stage,'walk');assert.ok(again.u>=live.u);
   }
   await hit('fast54');await ready('call54');await check();
   if(!redo)await shot('cross'+i);
   if(i===2){
     const radio=await read();await open();await ready('call54');assert.deepEqual(await read(),radio);
   }
   if(!redo)await movement([['GiraffeNeck','ImpalaNeck','ZebraNeck','Head2','ImpalaNeck','GiraffeNeck','Ear1'][i],'Peak0Head']);
   await hit('call54');await check();
   if(i===6)assert.ok(await page().isDisabled('[data-do=reply54-2]'));
   if(i===3)await shot('call');
   await hit('reply54-'+answer);await ready('fast54');
   if(i===3){
     await hit('pause');const saved=await read();await open();await ready('fast54');const again=await read();
     assert.equal(again.response,answer);assert.ok(again.u>=saved.u);
   }
   await hit('fast54');
   if(i<6){
     await ready('next54');await check();
     if(i===4){
       const saved=await read();await open();await ready('next54');assert.deepEqual(await read(),saved);
     }
     await hit('next54');
   }else await ready('back');
 }
 for(const [i,a] of responses.entries())await day(i,a);
 if(revise){
   await shot('miss');await check();assert.match(await page().innerText('#title'),/Targets missed/);
   assert.equal(await page().locator('[data-do=free54]').count(),0);
   await hit('redo54');await hit('undo54');assert.equal((await read()).log.length,6);
   await day(6,1,true);
 }
 await check();await shot('title');assert.match(await page().innerText('#title'),/Reserve Steward/);
 assert.equal(await page().innerText('#cash'),'1,982');
 const saved=await read();assert.equal(saved.log.length,7);
 await open();await ready('free54');assert.deepEqual(await read(),saved);
 await hit('log54');await hit('free54');await check();await shot('upgrade');
 await hit('build54-0');await ready('plan54');const next=await read();
 assert.equal(next.week,2);assert.equal(next.opening,1862);assert.equal(next.projects,1);
 assert.deepEqual(next.record,saved.log);assert.equal(next.visitors,56);
 await hit('plan54');await hit('tour54-1');await hit('go54');await hit('fast54');await ready('call54');
 await hit('call54');await hit('reply54-2');await hit('fast54');await ready('next54');
 const ongoing=await read();await open();await ready('next54');assert.deepEqual(await read(),ongoing);
 await shot('free');await hit('log54');await check();
 if(campaign){
   await hit('return53');await ready('redo53');assert.deepEqual(await read('wga.safari.peak.v1.practice'),prior);
   await open();await hit('log53');await hit('toWeek');await ready('next54');assert.deepEqual(await read(),ongoing);
 }else await hit('back');
 await hit('pause');await hit('reset54');await hit('restart54');await ready('plan54');assert.deepEqual(await read(),next);
 assert.deepEqual(errors,[]);
 console.log('PASS',width,height,campaign?'5.3 handoff + return':'standalone',revise?'revision after loss':'first attempt','7 crossings, animation, draft, live, radio, response, review, title, upgrade, week two resume, restart');
};
