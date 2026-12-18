'use strict';
const assert=require('node:assert/strict');
module.exports=async function test({open,hit,page,width,height,errors,shot,movement,campaign}){
 const key='wga.safari.gate.v1'+(campaign?'.season':'.practice');
 const read=(k=key)=>page().evaluate(k=>JSON.parse(localStorage.getItem(k)),k);
 const ready=async id=>{
   await page().waitForSelector('[data-do="'+id+'"]:visible',{timeout:70000});
   await page().evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
 };
 const disabled=()=>page().locator('[data-do=open34]').isDisabled();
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
 const season='wga.safari.season.v1.practice';
 let prior;
 if(campaign){
   for(let i=0;i<6;i++){
     await hit('plan33');
     if(!i)await hit('add334');
     if(i===3||i===4)await hit('pump33');
     await hit('flow33');await hit('speed33');
     if(i<5){await ready('next33');await hit('next33')}
   }
   await ready('toGate');await check();await shot('handoff');prior=await read(season);await hit('toGate');
 }
 const moves=[[4,5,1,1,1,3],[0,5,9,9,10,6],[8,8,8,4,0,0,1,5,6,6,3,7,11]];
 await ready('link34');await check();await shot('arrival');await hit('book34');await check();await shot('notes');await hit('back');
 for(let j=0;j<3;j++){
   await hit('link34');await check();assert.ok(await page().locator('[data-do=split34]').isDisabled());
   if(j===0){
     await hit('hint34');assert.equal(await page().locator('[data-spot=true]').getAttribute('data-do'),'turn34-4');
   }
   for(const [i,k] of moves[j].entries()){
     await hit('turn34-'+k);
     if(!j&&!i){
       const draft=await read();
       assert.deepEqual(draft.base,{tank:campaign?5:4,health:100,cash:campaign?1210:1185,capacity:campaign?13:17,installed:true,covered:!campaign});
       await open();await ready('link34');assert.deepEqual(await read(),draft);await hit('link34');
     }
   }
   assert.equal(await page().locator('[data-water=true]').count(),[5,7,10][j]);await shot('line'+j);await hit('split34');
   if(!campaign&&j<2)await hit('reed34');
   if(j===2||(!campaign&&j===1)){
     assert.ok(await disabled());await shot('short'+j);await hit('pump34');
   }
   if(j===1){
     const draft=await read();await open();await ready('link34');assert.deepEqual(await read(),draft);
     await hit('link34');await hit('split34');
   }
   await check();assert.equal(await disabled(),false);await shot('plan'+j);
   await hit('open34');await ready('speed34');
   const cash=(campaign?[75,75,50]:[75,50,25])[j];
   assert.equal(await page().innerText('#cash'),String(cash));
   if(j===2){
     await page().waitForFunction(k=>JSON.parse(localStorage.getItem(k)).u>=.53,key,{timeout:90000});
     await hit('pause');const flow=await read();assert.equal(flow.stage,'flow');
     await open();await ready('speed34');assert.ok((await read()).u>=flow.u);
     assert.equal(await page().innerText('#cash'),String(cash));assert.equal(await count(),36);
     await movement(['Torso2','Flight8','OstrichNeck2','CraneNeck:3','ZebraNeck:4','MillFan']);await shot('crossing');
   }
   await hit('speed34');
   if(j<2){
     await ready('next34');await check();await shot('bank'+j);
     if(!j){const mid=await read();await open();await ready('next34');assert.deepEqual(await read(),mid)}
     await hit('next34');
   }
 }
 await ready('back');await check();await shot('award');assert.equal(await page().innerText('#title'),'Valley Keeper');
 const report=await page().innerText('#copy');
 assert.equal(report.includes('Wetland revival'),!campaign);assert.equal(report.includes('Light footprint'),campaign);
 assert.match(report,/4 saved for tonight/);
 const win=await read();assert.equal(win.log.length,3);await hit('back');await ready('reset34');
 await open();await ready('reset34');assert.deepEqual(await read(),win);await shot('final');
 if(campaign){
   await hit('pause');await hit('return33');await ready('reset33');assert.deepEqual(await read(season),prior);
   await open();await ready('toGate');await hit('toGate');await ready('reset34');assert.deepEqual(await read(),win);
 }else assert.equal(await read('wga.safari.gate.v1'),null);
 await hit('reset34');await hit('restart34');await ready('link34');
 assert.deepEqual((await read()).log,[]);assert.equal(await page().innerText('#cash'),'75');
 assert.deepEqual(errors,[]);
 console.log('PASS',width,height,campaign?'3.3 small tank handoff, Light footprint, prior save and return':'large tank, Wetland revival','three repairs, hint, draft, supply, report, crossing and award reopens, shortfall, budget, 36 animals, movement and replay');
};
