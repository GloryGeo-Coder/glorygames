'use strict';
const assert=require('node:assert/strict');
module.exports=async function test({open,hit,page,width,height,errors,shot,movement,campaign}){
 const key='wga.safari.night.v1'+(campaign?'.gate':'.practice');
 const read=(k=key)=>page().evaluate(k=>JSON.parse(localStorage.getItem(k)),k);
 const ready=async id=>page().waitForSelector('[data-do="'+id+'"]:visible',{timeout:90000});
 const check=async()=>{
   const bad=await page().evaluate(()=>[...document.querySelectorAll(document.querySelector('#sheet').open?'#choices button':'#bar button,header button')].filter(n=>{
     const a=n.getBoundingClientRect();
     return a.width<40||a.height<40||a.left<0||a.right>innerWidth+1||a.bottom>innerHeight+1||a.top<0||
       !n.contains(document.elementFromPoint(a.x+a.width/2,a.y+a.height/2));
   }).map(n=>n.dataset.do));
   assert.deepEqual(bad,[]);
 };
 const disabled=()=>page().locator('[data-do=go41]').isDisabled();
 const gate='wga.safari.gate.v1.practice';
 let prior;
 await open();
 if(campaign){
   const moves=[[4,5,1,1,1,3],[0,5,9,9,10,6],[8,8,8,4,0,0,1,5,6,6,3,7,11]];
   for(const [i,row] of moves.entries()){
     await hit('link34');for(const k of row)await hit('turn34-'+k);
     await hit('split34');if(i<2)await hit('reed34');if(i)await hit('pump34');
     await hit('open34');await hit('speed34');if(i<2)await hit('next34');
   }
   await ready('toNight');await shot('handoff');await check();prior=await read(gate);await hit('toNight');
 }
 await ready('find41');await shot('arrival');await check();
 for(let j=0;j<3;j++){
   await hit('find41');await shot('trail'+j);await check();
   if(j===0&&campaign){await hit('print41-1');assert.equal((await read()).tries,1)}
   await hit('print41-'+j);await hit('lights41');assert.ok(await disabled());
   if(j===0){
     await hit('lamp41-0');await hit('lamp41-1');await shot('blocked');assert.ok(await disabled());
     await hit('lamp41-0');await hit('lamp41-0');
     const draft=await read();assert.deepEqual(draft.lamps,[0,1,0]);
     assert.equal(draft.base.tank,4);assert.equal(draft.base.cash,1135);
     await open();await ready('lights41');assert.deepEqual(await read(),draft);await hit('lights41');
     await hit('lamp41-2');
   }else{
     await hit('lamp41-0');
     if(j===1)await hit('lamp41-0');else{await hit('lamp41-2');await hit('lamp41-2')}
     if(!campaign)await hit('hood41');
   }
   await shot('lamps'+j);await check();assert.equal(await disabled(),false);
   await hit('go41');await ready('fast41');
   await page().waitForFunction(k=>JSON.parse(localStorage.getItem(k)).u>.28,key,{timeout:90000});
   if(j===1){
     await hit('pause');const saved=await read();assert.equal(saved.stage,'watch');
     await open();await ready('fast41');assert.ok((await read()).u>=saved.u);
     assert.equal(await page().innerText('#cash'),campaign?'1,135':'1,120');
   }
   await movement(['NightHead'+j,'MillFan','Torso2']);await shot('wild'+j);
   await hit('fast41');
   if(j<2){
     await ready('next41');await check();
     if(j===0){const end=await read();await open();await ready('next41');assert.deepEqual(await read(),end)}
     await hit('next41');
   }
 }
 await ready('back');await shot('award');await check();
 assert.equal(await page().innerText('#title'),'Moon Keeper');
 const text=await page().innerText('#copy');
 assert.equal(text.includes('Dark sky'),!campaign);assert.equal(text.includes('Sharp eyes'),!campaign);
 assert.equal(await page().innerText('#cash'),campaign?'1,135':'1,105');
 const win=await read();assert.equal(win.log.length,3);await hit('back');
 await open();await ready('reset41');assert.deepEqual(await read(),win);await shot('final');
 if(campaign){
   await hit('pause');await hit('return34');await ready('reset34');await check();assert.deepEqual(await read(gate),prior);
   await open();await hit('toNight');await ready('reset41');assert.deepEqual(await read(),win);
 }
 await hit('reset41');await hit('restart41');await ready('find41');assert.equal((await read()).log.length,0);
 assert.deepEqual(errors,[]);
 console.log('PASS',width,height,campaign?'3.4 transfer and return':'direct','tracks, lights, movements, draft/crossing/report/reward reload, replay');
};
