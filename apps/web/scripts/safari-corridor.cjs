'use strict';
const assert=require('node:assert/strict');
module.exports=async function test({open,hit,page,width,height,errors,shot,movement,campaign=false}){
 const key='wga.safari.corridor.v1'+(campaign?'':'.practice');
 const read=()=>page().evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const ready=id=>page().waitForSelector('[data-do="'+id+'"]:visible',{timeout:65000});
 const prior=()=>page().evaluate(()=>localStorage.getItem('wga.safari.grass.v1'));
 const buttons=async()=>{
   const bad=await page().evaluate(()=>[...document.querySelectorAll('#bar button, header button,#map button')].filter(n=>{
     const a=n.getBoundingClientRect();
     return a.width<40||a.height<40||a.left<0||a.right>innerWidth+1||a.bottom>innerHeight+1||
       !n.contains(document.elementFromPoint(a.x+a.width/2,a.y+a.height/2));
   }).map(n=>n.dataset.do));
   assert.deepEqual(bad,[]);
 };
 if(!campaign)await open();
 const prev=await prior();
 if(campaign){
   const cash=await page().innerText('#cash'),health=await page().innerText('#health');
   await hit('toCorridor');const v=await read();
   assert.equal(v.base.cash.toLocaleString('en-US'),cash);assert.equal(v.base.health+'%',health);
   assert.equal(v.base.tank,JSON.parse(prev).base.tank);
 }
 await ready('routes22');await buttons();await shot('pinch');
 await movement(['ZebraNeck','GiraffeNeck','ImpalaNeck','CraneNeck']);
 await hit('route220');assert.match(await page().innerText('#title'),/together/);
 await hit('routes22');await shot('capacity');await hit('route221');await ready('speed22');
 const locations=()=>page().evaluate(()=>['Zebra','Zebra:1','Zebra:2','Giraffe','Impala'].map(n=>BABYLON.Engine.LastCreatedScene.getMeshByName(n).parent.position.x));
 const start=await locations();
 await page().waitForFunction(k=>JSON.parse(localStorage.getItem(k)).progress>=.28,key,{timeout:60000});
 await hit('pause');const cp=await read();assert.equal(cp.stage,'walk');await open();await ready('speed22');
 assert.ok((await read()).progress>=cp.progress);await hit('speed22');await ready('routes22');
 await buttons();await shot('fork');
 const at=await read(),middle=await locations();
 assert.equal(at.stage,'fork');assert.ok(middle.slice(0,3).every((x,i)=>x>start[i]));
 await hit('route221');assert.match(await page().innerText('#copy'),/elephant/);assert.deepEqual(await read(),at);
 await open();await ready('routes22');assert.deepEqual(await read(),at);await hit('route220');await ready('speed22');
 await hit('speed22');await ready('next22');const end=await locations();
 assert.ok(end.slice(0,3).every((x,i)=>x>middle[i]));
 assert.deepEqual((await read()).history,[[1,0,false]]);
 await hit('next22');await buttons();await shot('tall');
 await hit('route220');await hit('speed22');await ready('routes22');await buttons();await shot('stones');
 await hit('route220');await hit('back');await hit('route221');
 await page().waitForFunction(k=>JSON.parse(localStorage.getItem(k)).progress>=.35,key,{timeout:60000});
 await hit('pause');const divert=await read();assert.deepEqual(divert.path,[0,1]);
 await open();await ready('speed22');assert.deepEqual((await read()).path,divert.path);
 await shot('diversion');await hit('speed22');await ready('next22');
 await open();await ready('next22');await hit('next22');await shot('impalas');
 await hit(campaign?'route221':'route220');await hit('speed22');await ready('routes22');await buttons();
 await shot('cranes');
 if(!campaign){
   const before=await read();await hit('route220');await hit('back');await hit('route221');await hit('back');
   assert.deepEqual(await read(),before);
   await hit('hold22');await hit('back');assert.deepEqual(await read(),before);
   await hit('hold22');await hit('wait22');const held=await read();assert.ok(held.held);
   await open();await ready('routes22');assert.deepEqual(await read(),held);
   assert.equal(await page().locator('[data-do=hold22]').count(),0);
 }
 await hit(campaign?'route220':'route221');await hit('speed22');await ready('back');
 assert.equal(await page().innerText('#title'),'★ Corridor Keeper');
 assert.equal((await page().innerText('#copy')).includes('Clear Passage earned'),campaign);
 await shot('badge');await hit('back');await buttons();const won=await read();
 assert.equal(await page().innerText('#cash'),(won.base.cash+(campaign?180:165)).toLocaleString('en-US'));
 assert.equal(won.history.length,3);await open();await ready('reset22');assert.deepEqual(await read(),won);
 await shot('finish');
 if(campaign){
   await hit('book22');await hit('return21');await open();await ready('toCorridor');assert.equal(await prior(),prev);
   await hit('log21');await hit('toCorridor');assert.deepEqual(await read(),won);
 }
 if(process.env.TOUR){await require('./safari-tour.cjs')({open,hit,page,width,height,errors,shot,movement,campaign:true});assert.deepEqual(await read(),won)}
 await hit('reset22');await hit('restart22');assert.deepEqual((await read()).history,[]);
 if(campaign){await hit('pause');await hit('return21');await ready('reset21')}
 else{
   await page().evaluate(k=>{const c=JSON.parse(localStorage.getItem(k));c.history=[[1,1,false]];localStorage.setItem(k,JSON.stringify(c))},key);
   await open();await ready('routes22');await hit('pause');assert.deepEqual((await read()).history,[]);
   assert.equal(await page().evaluate(()=>localStorage.getItem('wga.safari.corridor.v1')),null);
 }
 assert.equal(await prior(),prev);assert.deepEqual(errors,[]);
 console.log('PASS',width,height,campaign?'campaign, bonus, return to 2.1':'practice, blocked exits, hold and recover, damaged save','approach, fork, diversion, completion, replay');
};
