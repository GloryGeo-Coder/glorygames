'use strict';
const assert=require('node:assert/strict');
module.exports=async function test({open,hit,page,width,height,errors,shot,movement,campaign}){
 const key='wga.safari.listen.v1'+(campaign?'.night':'.practice');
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

 const disabled=()=>page().locator('[data-do=go42]').isDisabled();
 const night='wga.safari.night.v1.practice';
 let prior;
 await open();
 if(campaign){
   for(const [i,lights] of [[1,2],[0,0],[0,2,2]].entries()){
     await hit('find41');await hit('print41-'+i);await hit('lights41');
     for(const k of lights)await hit('lamp41-'+k);
     await hit('go41');await hit('fast41');if(i<2)await hit('next41');
   }
   await ready('toListen');await shot('handoff');await check();prior=await read(night);await hit('toListen');
 }
 await ready('scan42');await shot('arrival');await check();
 const cash=campaign?1135:1105;
 for(let j=0;j<3;j++){
   await hit('scan42');await check();await hit('ref42');
   const locate=async()=>page().evaluate(()=>document.querySelector('.signal42').lastChild.textContent.trim()===document.querySelector('[data-do=ref42] span:last-child').innerText.trim());
   for(let i=0;i<3;i++){
     await hit('mic42-'+i);
     if(await locate())break;
   }
   assert.ok(await locate());await check();
   assert.ok(await page().evaluate(()=>[...document.querySelectorAll('.wave42')].every(el=>{
     const box=el.getBoundingClientRect(),last=el.lastElementChild.getBoundingClientRect();
     return box.width>75&&last.right<=box.right+1&&last.width>0&&el.scrollWidth<=el.clientWidth+1;
   })));
   await shot('radio'+j);
   if(j===0){
     const draft=await read();assert.equal(draft.base.cash,cash);assert.equal(draft.base.spill,campaign?4:2);
     await open();await ready('scan42');assert.deepEqual(await read(),draft);await hit('scan42');
     assert.ok(await locate());
     if(campaign){
       await hit('mic42-'+((draft.sample+1)%3));await hit('mark42');assert.equal((await read()).tries,1);
       await hit('mic42-'+draft.sample);
     }
   }
   await hit('mark42');await hit('quiet42');assert.ok(await disabled());
   if(j===1&&campaign){
     await hit('brief42');await hit('split42');assert.ok(await disabled());await shot('blocked');await hit('brief42');await hit('detour42');
   }else{
     if(j!==0||campaign)await hit('brief42');
     if(j!==0||!campaign)await hit('split42');
     if(j===2)await hit('detour42');
   }
   if(j===1){
     const draft=await read();await open();await ready('quiet42');assert.deepEqual(await read(),draft);await hit('quiet42');
   }
   await check();assert.equal(await disabled(),false);await shot('plan'+j);
   await hit('go42');await ready('fast42');await hit('call42');
   await page().waitForFunction(k=>JSON.parse(localStorage.getItem(k)).u>.25,key,{timeout:95000});
   if(j===1){
     await hit('pause');const saved=await read();assert.equal(saved.stage,'watch');
     await open();await ready('fast42');assert.ok((await read()).u>=saved.u);
     assert.equal(await page().innerText('#cash'),(cash+(campaign?50:55)).toLocaleString('en-US'));
   }
   await movement(['ListenerHead'+j,'Torso2','MillFan']);await shot('wild'+j);
   await hit('fast42');
   if(j<2){
     await ready('next42');await check();
     if(j===0){const end=await read();await open();await ready('next42');assert.deepEqual(await read(),end)}
     await hit('next42');
   }
 }
 await ready('back');await shot('award');await check();
 assert.equal(await page().innerText('#title'),'Night Listener');
 const text=await page().innerText('#copy');
 assert.equal(text.includes('Quiet host'),!campaign);assert.equal(text.includes('Keen ears'),!campaign);
 assert.equal(await page().innerText('#cash'),(cash+(campaign?75:80)).toLocaleString('en-US'));
 const win=await read();assert.equal(win.log.length,3);await hit('back');
 await open();await ready('reset42');assert.deepEqual(await read(),win);await shot('final');
 if(campaign){
   await hit('pause');await hit('return41');await ready('reset41');await check();assert.deepEqual(await read(night),prior);
   await open();await hit('toListen');await ready('reset42');assert.deepEqual(await read(),win);
 }
 await hit('reset42');await hit('restart42');await ready('scan42');assert.equal((await read()).log.length,0);
 assert.notEqual((await read()).seed,win.seed);
 assert.deepEqual(errors,[]);
 console.log('PASS',width,height,campaign?'4.1 handoff, wrong call, radio reserve, return':'direct, both bonuses','radio match, tours, animation, draft/watch/report/award reload, replay');
};
