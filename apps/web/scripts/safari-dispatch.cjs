'use strict';
const assert=require('node:assert/strict');
module.exports=async function test({open,hit,page,width,height,errors,shot,movement,campaign=false,fromTour=false}){
 const key='wga.safari.dispatch.v1'+(fromTour?'.tour':campaign?'':'.practice');
 const read=()=>page().evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const ready=id=>page().waitForSelector('[data-do="'+id+'"]:visible',{timeout:65000});
 const at=f=>page().waitForFunction(([k,f])=>JSON.parse(localStorage.getItem(k)).u>=f,[key,f],{timeout:55000});
 const prior=()=>page().evaluate(k=>localStorage.getItem(k),'wga.safari.tour.v1'+(fromTour?'.practice':''));
 const check=async()=>{
   const bad=await page().evaluate(()=>[...document.querySelectorAll(document.querySelector('dialog#sheet').open?'#choices button':'#bar button,header button')].filter(n=>{
     const a=n.getBoundingClientRect();
     return a.width<40||a.height<40||a.left<0||a.right>innerWidth+1||a.bottom>innerHeight+1||
       !n.contains(document.elementFromPoint(a.x+a.width/2,a.y+a.height/2));
   }).map(n=>n.dataset.do));
   assert.deepEqual(bad,[]);
 };
 const count=()=>page().evaluate(()=>BABYLON.Engine.LastCreatedScene.transformNodes
   .filter(n=>/^(herd|GiraffeRig|ImpalaRig|ZebraRig|CraneRig|OstrichRig)\d+$/.test(n.name)&&n.isEnabled()).length);
 const poses=()=>page().evaluate(()=>['Jeep','TealJeep','Zebra','Impala','Giraffe','Torso2'].map(n=>{
   const m=BABYLON.Engine.LastCreatedScene.getMeshByName(n);
   if(!m?.isEnabled())throw Error(n+' not shown');
   return m.parent.position.asArray();
 }));
 if(!campaign)await open();
 const prev=await prior();
 if(campaign){
   const cash=await page().innerText('#cash');await hit('toDispatch');
   assert.equal((await read()).base.cash.toLocaleString('en-US'),cash);
 }
 const tag=campaign?'-link':'-direct';
 for(let j=0;j<3;j++){
   await ready('board24');await shot('shift'+j+tag);await check();
   assert.equal(await count(),23+2*j);
   await movement(['Passenger01','TealPassenger01','OstrichNeck2','CraneNeck:3','ImpalaNeck:4','ZebraNeck:4']);
   await hit('board24');await check();
   const slots=(campaign?[[0,2],[2,0],[1,3]]:[[2,1],[3,1],[2,3]])[j];
   if(!j){
     await hit('slot2401');await hit('slot2412');assert.equal(await page().locator('[data-do=depart24]').isDisabled(),true);
     await page().locator('[data-do=depart24]').press('Enter');
     assert.match(await page().innerText('#choices'),/Impalas need/);
     await hit('slot2402');assert.equal(await page().locator('[data-do=depart24]').isDisabled(),true);
     await page().locator('[data-do=depart24]').press('Enter');
     assert.match(await page().innerText('#choices'),/One boarding bay/);
     assert.equal((await read()).stage,'plan');await shot('conflict'+tag);
     await open();await hit('board24');assert.deepEqual((await read()).slots,[2,2]);
   }
   for(const i of [0,1])await hit('slot24'+i+slots[i]);
   await shot('schedule'+j+tag);await hit('depart24');await ready('speed24');
   if(!j){
     const initial=await poses();await at(.32);await hit('pause');const cp=await read();
     assert.equal(cp.stage,'out');await open();await ready('speed24');assert.ok((await read()).u>=cp.u);
     const now=await poses();assert.ok(now.some((a,i)=>i<2&&a[0]>initial[i][0]));
   }
   await hit('speed24');await ready('send240');await check();await shot('radio'+j+tag);
   const blocked=await read(),gate=await poses();assert.equal(blocked.stage,'radio');
   const clear=[1,0,0][j];await hit('send24'+(1-clear));
   assert.match(await page().innerText('#title'),/parked/);await hit('back');assert.deepEqual(await read(),blocked);
   if(j===2){await open();await ready('send240');assert.deepEqual(await read(),blocked);assert.deepEqual((await poses()).slice(0,2),gate.slice(0,2))}
   const choice=!campaign&&j===1?2:clear;
   await hit('send24'+choice);await ready('speed24');await at(.31);
   const now=await poses();
   for(const i of [0,1])assert.equal(now[i][0]>gate[i][0],choice===i);
   if(j===2){
     await hit('pause');const cp=await read();assert.equal(cp.stage,'pass');
     await open();await ready('speed24');assert.equal((await read()).release,choice);assert.ok((await read()).u>=cp.u);
   }
   await shot('release'+j+tag);await hit('speed24');
   await page().waitForFunction(()=>document.body.dataset.run==='home',null,{timeout:50000});
   await hit('speed24');
   if(j<2){await ready('next24');assert.equal((await read()).log.length,j+1);await hit('next24')}
 }
 await ready('back');assert.equal(await page().innerText('#title'),'★ Head Guide');
 assert.equal((await page().innerText('#copy')).includes('Perfect Timing earned'),campaign);
 await shot('guide'+tag);await hit('back');await check();
 const won=await read();assert.equal(won.log.length,3);
 assert.equal(await page().innerText('#cash'),(won.base.cash+(campaign?630:535)).toLocaleString('en-US'));
 await open();await ready('reset24');assert.deepEqual(await read(),won);
 if(campaign){
   await hit('book24');await hit('return23');await open();await ready('toDispatch');
   await hit('log23');await hit('toDispatch');assert.deepEqual(await read(),won);
 }
 if(process.env.DRY){await require('./safari-dry.cjs')({open,hit,page,width,height,errors,shot,movement,campaign:true});assert.deepEqual(await read(),won)}
 await hit('reset24');await hit('restart24');assert.deepEqual((await read()).log,[]);
 if(campaign){await hit('pause');await hit('return23');await ready('reset23')}
 else assert.equal(await page().evaluate(()=>localStorage.getItem('wga.safari.dispatch.v1')),null);
 assert.equal(await prior(),prev);assert.deepEqual(errors,[]);
 console.log('PASS',width,height,campaign?'2.3 handoff, perfect bookings, earlier photos intact':'practice, alternate times, hold both','23/25/27, both guides, conflicts, staggered departures, radio safety, reopens, settlement and replay');
};
