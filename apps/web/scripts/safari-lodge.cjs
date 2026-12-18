'use strict';
const assert=require('node:assert/strict');
module.exports=async function test({open,hit,page,width,height,errors,shot,movement,campaign}){
 const key='wga.safari.lodge.v1'+(campaign?'.dry':'.practice');
 const read=(k=key)=>page().evaluate(k=>JSON.parse(localStorage.getItem(k)),k);
 const ready=async id=>{
   await page().waitForSelector('[data-do="'+id+'"]:visible',{timeout:70000});
   await page().evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
 };
 const disabled=()=>page().locator('[data-do=flow32]').isDisabled();
 const check=async()=>{
   const bad=await page().evaluate(()=>[...document.querySelectorAll(document.querySelector('#sheet').open?'#choices button':'#bar button,header button')].filter(n=>{
     const a=n.getBoundingClientRect();
     return a.width<40||a.height<40||a.left<0||a.right>innerWidth+1||a.bottom>innerHeight+1||a.top<0||
       !n.contains(document.elementFromPoint(a.x+a.width/2,a.y+a.height/2));
   }).map(n=>n.dataset.do));
   assert.deepEqual(bad,[]);
 };
 const count=()=>page().evaluate(()=>BABYLON.Engine.LastCreatedScene.transformNodes
   .filter(n=>/^(herd|GiraffeRig|ImpalaRig|ZebraRig|CraneRig|OstrichRig|HornbillRig)\d+$/.test(n.name)&&n.isEnabled()).length);
 await open();
 let prior;
 if(campaign){
   for(let j=0;j<3;j++){
     await hit('inspect31');await hit('pipe31'+[1,0,2][j]);await hit('valve31');
     for(let n=0;n<[2,4,3][j];n++)await hit('up31');
     await hit('lock31');await hit('order31');await hit('fill31'+j);await hit('deliver31');await hit('speed31');
     if(j<2){await ready('next31');await hit('next31')}
   }
   await ready('toLodge');await shot('handoff');await check();
   prior=await read('wga.safari.dry.v1.practice');await hit('toLodge');
 }
 await ready('split32');await shot('arrival');await check();await hit('book32');await check();await hit('back');
 for(let j=0;j<3;j++){
   await ready('split32');await hit('split32');
   if(!j){
     await hit('serve322');await hit('reuse32');await hit('pump32');await hit('pump32');
     const state=await read();assert.equal(state.base.tank,campaign?1:2);
     if(campaign)assert.equal(state.base.cash,prior.base.cash-115);
     await open();await ready('split32');assert.deepEqual(await read(),state);await hit('split32');
     assert.equal(await page().getAttribute('[data-do=reuse32]','aria-pressed'),'true');
   }
   if(j===1){
     await hit('serve321');assert.equal(await page().locator('[data-do=reuse32]').count(),0);
     if(!campaign)await hit('serve322');
   }
   if(j===2&&!campaign){
     await hit('serve322');assert.ok(await disabled());await shot('shortfall');await hit('pump32');
   }
   if(j===2&&campaign){await hit('serve320');assert.ok(await disabled());await hit('serve321')}
   assert.equal(await disabled(),false);
   await shot('order'+j);await check();await hit('flow32');await ready('speed32');
   const cash=await page().innerText('#cash');
   assert.equal(cash,j===2&&!campaign?'0':'35');
   if(j===2){
     await page().waitForFunction(k=>JSON.parse(localStorage.getItem(k)).u>=.43,key,{timeout:90000});
     await hit('pause');const state=await read();assert.equal(state.stage,'flow');
     await open();await ready('speed32');assert.ok((await read()).u>=state.u);
     assert.equal(await page().innerText('#cash'),cash);assert.equal(await count(),33);
     await movement(['Torso2','Flight5','OstrichNeck2','CraneNeck:3','ZebraNeck:4']);await shot('crossing');
   }
   await hit('speed32');
   if(j<2){await ready('next32');await check();await hit('next32')}
 }
 await ready('back');await shot('award');await check();assert.equal(await page().innerText('#title'),'Water Steward');
 const report=await page().innerText('#copy');
 assert.ok(report.includes(campaign?'Wind only':'Guest favourite'));assert.ok(!report.includes(campaign?'Guest favourite':'Wind only'));
 const win=await read();assert.equal(win.log.length,3);await open();await ready('reset32');await shot('final');
 assert.deepEqual(await read(),win);await hit('reset32');await hit('restart32');
 assert.deepEqual((await read()).log,[]);assert.equal(await page().innerText('#cash'),'90');
 if(campaign){
   await hit('pause');await hit('return31');await ready('reset31');
   assert.deepEqual(await read('wga.safari.dry.v1.practice'),prior);
   await open();await ready('toLodge');await hit('toLodge');await ready('split32');
 }else assert.equal(await read('wga.safari.lodge.v1'),null);
 assert.deepEqual(errors,[]);
 console.log('PASS',width,height,campaign?'3.1 handoff, 4 stars, wind only, prior save and return':'6 stars, reuse kit and pump, water shortfall','plan, crossing and award reopens, budget, 33 animals, movement and replay');
};
