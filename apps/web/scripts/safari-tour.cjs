'use strict';
const assert=require('node:assert/strict');
module.exports=async function test({open,hit,page,width,height,errors,shot,movement,campaign=false}){
 const key='wga.safari.tour.v1'+(campaign?'':'.practice');
 const read=()=>page().evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const ready=id=>page().waitForSelector('[data-do="'+id+'"]:visible',{timeout:65000});
 const at=f=>page().waitForFunction(([k,f])=>JSON.parse(localStorage.getItem(k)).u>=f,[key,f],{timeout:55000});
 const buttons=async()=>{
   const bad=await page().evaluate(()=>[...document.querySelectorAll('#bar button,header button,#map button')].filter(n=>{
     const a=n.getBoundingClientRect();
     return a.width<40||a.height<40||a.left<0||a.right>innerWidth+1||a.bottom>innerHeight+1||
       !n.contains(document.elementFromPoint(a.x+a.width/2,a.y+a.height/2));
   }).map(n=>n.dataset.do));
   assert.deepEqual(bad,[]);
 };
 const count=()=>page().evaluate(()=>BABYLON.Engine.LastCreatedScene.transformNodes
   .filter(n=>/^(herd|GiraffeRig|ImpalaRig|ZebraRig|CraneRig|OstrichRig)\d+$/.test(n.name)&&n.isEnabled()).length);
 if(!campaign)await open();
 const prior=()=>page().evaluate(()=>localStorage.getItem('wga.safari.corridor.v1'));
 const prev=await prior();
 if(campaign){
   const cash=await page().innerText('#cash'),health=await page().innerText('#health');
   await hit('toTour');const v=await read();
   assert.equal(v.base.cash.toLocaleString('en-US'),cash);assert.equal(v.base.health+'%',health);
   assert.equal(v.base.tank,JSON.parse(prev).base.tank);
 }
 const suffix=campaign?'-campaign':'-solo';
 for(let j=0;j<3;j++){
   await ready('plan23');await shot('tours'+j+suffix);await buttons();
   assert.equal(await count(),15+3*j);
   await movement(['ZebraNeck','GiraffeNeck','ImpalaNeck','CraneNeck','OstrichNeck0',...(j===2?['OstrichNeck2','ImpalaNeck:4']:[])]);
   if(j===2&&!campaign){await hit('road230');assert.equal(await page().innerText('#title'),'Rest this road');await hit('back')}
   const route=campaign?[0,1,0][j]:[1,0,1][j];
   if(!j){await hit('plan23');await shot('booking'+suffix)}
   await hit('road23'+route);await ready('speed23');
   if(!j){
     await movement(['Jeep']);await hit('pause');const a=await read();assert.equal(a.stage,'approach');
     await open();await ready('speed23');assert.ok((await read()).u>=a.u);
   }
   await hit('speed23');await ready('stop23');await buttons();
   if(!j){
     await shot('brake'+suffix);const gate=await read();
     await hit('go23');assert.equal(await page().innerText('#title'),'Wildlife on the road');
     await hit('back');assert.deepEqual(await read(),gate);
   }
   if(j===2){await hit('divert23');assert.equal(await page().innerText('#title'),'Bypass closed');await hit('back')}
   if(!campaign&&!j){
     await hit('divert23');await hit('confirm23');await at(.35);await shot('link');
     await hit('pause');const d=await read();assert.equal(d.stage,'bypass');
     await open();await ready('speed23');assert.ok((await read()).trip.detour);await hit('speed23');
     await page().waitForFunction(k=>JSON.parse(localStorage.getItem(k)).stage==='finish',key,{timeout:60000});
   }else{
     await hit('stop23');await buttons();
     if(j===1){
       await hit('snap23');assert.equal((await read()).trip.image,null);
       await at(.36);await hit('snap23');
     }else{
       await hit('auto23');await hit('pause');const d=await read();assert.ok(d.auto);
       await open();await ready('speed23');assert.ok((await read()).auto);
       await at(.32);await shot('cross'+j+suffix);
     }
     await page().waitForFunction(k=>!!JSON.parse(localStorage.getItem(k)).trip.image,key,{timeout:50000});
     const photo=(await read()).trip.image;assert.ok(photo.length>8000);
     await shot('shot'+j+suffix);await hit('speed23');await ready('go23');
     if(j===1){await open();await ready('go23');assert.equal((await read()).trip.image,photo)}
     await hit('go23');
   }
   await ready('speed23');
   if(j===2){await at(.25);await hit('pause');const d=await read();await open();await ready('speed23');assert.ok((await read()).u>=d.u)}
   await hit('speed23');
   if(j<2){await ready('next23');assert.equal((await read()).log.length,j+1);await hit('next23')}
 }
 await ready('photo231');assert.equal(await page().innerText('#title'),'★ Safari Guide');
 assert.equal((await page().innerText('#copy')).includes('Field Naturalist earned'),campaign);
 await shot('fieldbook'+suffix);await hit('photo231');await shot('print'+suffix);await hit('back');
 await buttons();const won=await read();assert.equal(won.log.length,3);assert.equal(won.stage,'arrived');
 await open();await ready('reset23');assert.deepEqual(await read(),won);
 assert.equal(await page().innerText('#cash'),(won.base.cash+(campaign?345:270)).toLocaleString('en-US'));
 await hit('log23');await ready('photo231');
 if(campaign){
   await hit('return22');await open();await ready('toTour');await hit('book22');await hit('toTour');assert.deepEqual(await read(),won);
 }else await hit('back');
 if(process.env.DISPATCH){await require('./safari-dispatch.cjs')({open,hit,page,width,height,errors,shot,movement,campaign:true,fromTour:!campaign});assert.deepEqual(await read(),won)}
 await hit('reset23');await hit('restart23');assert.equal((await read()).log.length,0);
 if(campaign){await hit('pause');await hit('return22');await ready('reset22')}
 else assert.equal(await page().evaluate(()=>localStorage.getItem('wga.safari.tour.v1')),null);
 assert.equal(await prior(),prev);assert.deepEqual(errors,[]);
 console.log('PASS',width,height,campaign?'campaign and 3 photos':'practice, bypass, repeat blocked','15/18/21 live rigs, shutter, waits, reopens, fares, journal, replay');
};
