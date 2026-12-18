'use strict';
const assert=require('node:assert/strict');
module.exports=async function test({open,hit,page,width,height,errors,shot,movement,campaign}){
 const key='wga.safari.season.v1'+(campaign?'.lodge':'.practice');
 const read=(k=key)=>page().evaluate(k=>JSON.parse(localStorage.getItem(k)),k);
 const ready=async id=>{
   await page().waitForSelector('[data-do="'+id+'"]:visible',{timeout:70000});
   await page().evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
 };
 const disabled=()=>page().locator('[data-do=flow33]').isDisabled();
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
 const lodge='wga.safari.lodge.v1.practice';
 if(campaign){
   for(let i=0;i<3;i++){
     await hit('split32');await hit('serve322');
     if(!i)await hit('reuse32');
     if(i===2)await hit('pump32');
     await hit('flow32');await hit('speed32');
     if(i<2){await ready('next32');await hit('next32')}
   }
   await ready('toSeason');await check();await shot('handoff');prior=await read(lodge);await hit('toSeason');
 }
 await ready('plan33');await check();await shot('arrival');
 await hit('chart33');await check();await shot('forecast');
 assert.equal(await page().locator('.chart33 tbody tr').count(),6);
 await hit('plan33');assert.ok(await disabled());
 await hit('add334');assert.match(await page().innerText('.water33'),/spill 1/);
 if(!campaign){await hit('add338');await hit('cover33');await hit('pump33');assert.match(await page().innerText('.water33'),/5 coins left/);await hit('pump33')}
 const plan=await read();
 assert.deepEqual(plan.base,{cash:1300,tank:2,installed:true,health:100});
 await open();await ready('plan33');assert.deepEqual(await read(),plan);await hit('plan33');
 assert.equal(await page().getAttribute('[data-do=add33'+plan.add+']','aria-pressed'),'true');
 for(let i=0;i<6;i++){
   if(i){await ready('plan33');await hit('plan33')}
   if(i>=2&&i<=4&&!campaign)await hit('pan33');
   if(i===3&&campaign)await hit('pump33');
   if(i===4){assert.ok(await disabled());await shot('short');await hit('pump33')}
   await check();assert.equal(await disabled(),false);
   if(!i||i===4)await shot('plan'+i);
   await hit('flow33');await ready('speed33');
   const budget=campaign?[80,80,80,55,30,30]:[30,30,30,30,5,5];
   assert.equal(await page().innerText('#cash'),String(budget[i]));
   assert.equal(await page().evaluate(()=>BABYLON.Engine.LastCreatedScene.getMeshByName('Seasonal cistern')?.isEnabled()),true);
   if(i===5){
     await page().waitForFunction(k=>JSON.parse(localStorage.getItem(k)).u>=.27,key,{timeout:90000});
     await hit('pause');const flow=await read();assert.equal(flow.stage,'flow');
     await open();await ready('speed33');assert.ok((await read()).u>=flow.u);
     assert.equal(await page().innerText('#cash'),String(budget[i]));assert.equal(await count(),36);
     await movement(['Torso2','Flight8','OstrichNeck2','CraneNeck:3','ZebraNeck:4','MillFan']);await shot('rain');
   }
   await hit('speed33');
   if(i<5){
     await ready('next33');await check();
     if(!i||i===3)await shot('week'+i);
     if(i===2){const mid=await read();await open();await ready('next33');assert.deepEqual(await read(),mid)}
     await hit('next33');
   }
 }
 await ready('back');await check();await shot('award');assert.equal(await page().innerText('#title'),'Drought Keeper');
 const report=await page().innerText('#copy');
 assert.equal(report.includes('Bird haven'),!campaign);assert.ok(report.includes(campaign?'Stored 5/13':'Stored 4/17'));
 const win=await read();assert.equal(win.log.length,6);
 await open();await ready('reset33');assert.deepEqual(await read(),win);await shot('final');
 if(campaign){
   await hit('pause');await hit('return32');await ready('reset32');
   assert.deepEqual(await read(lodge),prior);
   assert.ok(!await page().evaluate(()=>BABYLON.Engine.LastCreatedScene.getMeshByName('Seasonal cistern')?.isEnabled()));
   await open();await ready('toSeason');await hit('toSeason');await ready('reset33');assert.deepEqual(await read(),win);
 }else assert.equal(await read('wga.safari.season.v1'),null);
 await hit('reset33');await hit('restart33');await ready('plan33');
 assert.ok(!await page().evaluate(()=>BABYLON.Engine.LastCreatedScene.getMeshByName('Seasonal cistern')?.isEnabled()));
 assert.deepEqual((await read()).log,[]);assert.equal(await page().innerText('#cash'),'120');
 assert.deepEqual(errors,[]);
 console.log('PASS',width,height,campaign?'3.2 handoff, small tank, two pumps, prior save and return':'large tank, covers and Bird haven','forecast, spill, shortfall, budget, plan, week, herd and award reopens, 36 animals, movement and replay');
};
