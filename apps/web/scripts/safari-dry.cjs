'use strict';
const assert=require('node:assert/strict');
module.exports=async function test({open,hit,page,width,height,errors,shot,movement,campaign=false}){
 const key='wga.safari.dry.v1'+(campaign?'.dispatch':'.practice');
 const read=()=>page().evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const ready=id=>page().waitForSelector('[data-do="'+id+'"]:visible',{timeout:65000});
 const check=async()=>{
   const bad=await page().evaluate(()=>[...document.querySelectorAll(document.querySelector('#sheet').open?'#choices button':'#bar button,header button')].filter(n=>{
     const a=n.getBoundingClientRect();
     return a.width<40||a.height<40||a.left<0||a.right>innerWidth+1||a.bottom>innerHeight+1||
       !n.contains(document.elementFromPoint(a.x+a.width/2,a.y+a.height/2));
   }).map(n=>n.dataset.do));
   assert.deepEqual(bad,[]);
 };
 const count=()=>page().evaluate(()=>BABYLON.Engine.LastCreatedScene.transformNodes
   .filter(n=>/^(herd|GiraffeRig|ImpalaRig|ZebraRig|CraneRig|OstrichRig|HornbillRig)\d+$/.test(n.name)&&n.isEnabled()).length);
 const tag=campaign?'-link':'-practice';
 if(campaign){
   const cash=await page().innerText('#cash');await hit('toDry');
   assert.equal((await read()).base.cash.toLocaleString('en-US'),cash);
 }else await open();
 for(let j=0;j<3;j++){
   await ready('inspect31');await check();await shot('leak'+j+tag);
   assert.equal(await count(),25+j);
   await movement(['Flight'+j,'CraneNeck:3','OstrichNeck2','ImpalaNeck:4','ZebraNeck:4']);
   await hit('inspect31');const fault=[1,0,2][j];
   await hit('pipe31'+((fault+1)%3));assert.match(await page().innerText('#copy'),/holding/);
   await hit('pipe31'+fault);await hit('valve31');await check();
   assert.ok(await page().locator('[data-do=lock31]').isDisabled());
   await hit('up31');
   if(!j){
     const state=await read();assert.equal(state.dial,1);await open();await ready('valve31');assert.deepEqual(await read(),state);await hit('valve31');
   }
   for(let i=1;i<[2,4,3][j];i++)await hit('up31');
   await hit('lock31');await hit('order31');
   if(j===2)assert.ok(await page().locator('[data-do=deliver31]').isDisabled());
   if(campaign)await hit('kit311');
   await hit('fill31'+(!j?0:j===1||campaign?1:2));
   if(j===1){
     const plan=await read();await open();await ready('order31');assert.deepEqual(await read(),plan);await hit('order31');
   }
   await shot('bill'+j+tag);await check();await hit('deliver31');await ready('speed31');
   const cash=await page().innerText('#cash');assert.equal(+cash,165-(campaign?[35,90,145]:[15,50,115])[j]);
   await page().waitForFunction(k=>JSON.parse(localStorage.getItem(k)).u>=.36,key,{timeout:65000});
   if(j===2){
     await hit('pause');const state=await read();assert.equal(state.stage,'water');await open();await ready('speed31');
     assert.ok((await read()).u>=state.u);assert.equal(await page().innerText('#cash'),cash);
     await movement(['Torso2','Flight2']);assert.equal(await count(),30);
   }
   await shot('pan'+j+tag);await hit('speed31');
   if(j<2){await ready('next31');await hit('next31')}
 }
 await ready('back');assert.equal(await page().innerText('#title'),'★ Water Keeper');
 assert.equal((await page().innerText('#copy')).includes('Watertight earned'),campaign);
 await shot('ledger'+tag);await hit('back');await check();await shot('watered'+tag);
 const won=await read();assert.equal(won.log.length,3);
 await open();await ready('reset31');assert.deepEqual(await read(),won);
 assert.equal(await page().innerText('#cash'),campaign?'20':'50');
 await hit('reset31');await hit('restart31');assert.deepEqual((await read()).log,[]);
 if(campaign){await hit('pause');await hit('return24');await ready('reset24')}
 else assert.equal(await page().evaluate(()=>localStorage.getItem('wga.safari.dry.v1')),null);
 assert.deepEqual(errors,[]);
 console.log('PASS',width,height,campaign?'2.4 handoff, sealed joints and return':'practice, patch and tanker','three repairs, shortfall guard, valve/plan/delivery/completion reopens, animated wildlife, 30 final animals, ledger and replay');
};
