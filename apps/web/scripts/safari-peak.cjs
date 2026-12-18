'use strict';
const assert=require('node:assert/strict');
module.exports=async function test({open,hit,page,width,height,errors,shot,movement,campaign,handoff=false}){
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
 const key='wga.safari.peak.v1'+(campaign?'.relay':'.practice');
 const full=width===1366||width===390,tired=campaign&&width===390;
 let prior;
 if(campaign){
   prior=await require('./safari-relay.cjs')({open,hit,page,width,height,errors,shot,movement,campaign:false,handoff:true});
   await ready('toPeak');await hit('toPeak');
 }else await open();
 await ready('plan53');await check();await shot('dawn');
 const base=tired?1535:1570;
 assert.equal((await read()).base.cash,base);assert.equal((await read()).base.fees,tired?25:0);
 const wait=u=>page().waitForFunction(([k,u])=>JSON.parse(localStorage.getItem(k)).u>=u,[key,u],{timeout:100000});
 const disabled=()=>page().isDisabled('[data-do=start53]');
 async function tour(j,redo=false){
   const n=full?[8,12,16][j]:[4,8,12][j],venue=full&&j!==1?1:0;
   await ready('plan53');await hit('plan53');await check();
   if(!redo)assert.ok(await disabled());
   if(!j){
     await hit('seat53-'+n);assert.ok(await disabled());
     const draft=await read();await open();await ready('plan53');assert.deepEqual(await read(),draft);
     await hit('plan53');
   }
   if(j===2){
     await hit('site53-0');await hit('seat53-16');assert.ok(await disabled());
   }
   await hit('seat53-'+n);await hit('site53-'+venue);
   assert.equal(await disabled(),false);await shot('plan'+j);await check();
   await hit('start53');await ready('fast53');
   if(!j){
     await wait(.13);await hit('pause');await check();const moving=await read();
     await open();await ready('fast53');const r=await read();
     assert.ok(r.u>=moving.u&&r.u<.46);assert.equal(r.guests,n);
   }
   await hit('fast53');await ready('jeep53');await shot('gate'+j);await check();
   if(j===1){
     const gate=await read();await open();await ready('jeep53');assert.deepEqual(await read(),gate);
   }
   await hit('jeep53');await check();
   if(full&&j>0)assert.equal(await page().isDisabled('[data-do=ridge53]'),true);
   const ridge=redo||full&&!tired&&!j;
   await hit(ridge?'ridge53':'park53');await ready('snap53');
   if(full){
     await page().waitForSelector('[data-do=snap53]:enabled',{timeout:65000});
     await hit('snap53');await page().waitForFunction(k=>!!JSON.parse(localStorage.getItem(k)).photo,key);
     if(j===2){
       await hit('pause');const mid=await read();await open();await ready('fast53');
       const r=await read();assert.equal(r.photo,mid.photo);assert.ok(r.u>=mid.u&&r.u<.94);
     }
   }
   await movement([['ImpalaNeck','Peak0Head'],['ZebraTail:4','Peak1Head'],['Head2','Ear1','Peak16Head']][j]);
   await shot('watch'+j);await hit('fast53');
   if(j<2){
     await ready('next53');await check();
     if(j===0){
       const r=await read();await open();await ready('next53');assert.deepEqual(await read(),r);
     }
     await hit('next53');
   }else await ready('back');
 }
 for(let j=0;j<3;j++)await tour(j);
 if(!full){
   await check();await shot('miss');assert.match(await page().innerText('#title'),/Targets missed/);
   assert.match(await page().innerText('#copy'),/24\/24 guests · 180\/212 net/);
   await hit('redo53');await hit('undo53');assert.equal((await read()).log.length,2);
   await tour(2,true);
 }
 await check();await shot('award');assert.match(await page().innerText('#title'),/Migration Host/);
 const copy=await page().innerText('#copy'),saved=await read();assert.equal(saved.log.length,3);
 assert.equal(copy.includes('★ Field photographer'),full);assert.equal(copy.includes('★ Full house'),full);
 await open();await ready('redo53');assert.deepEqual(await read(),saved);
 assert.equal(await page().innerText('#cash'),(base+(full?tired?360:392:212)).toLocaleString('en-US'));
 assert.equal(await page().innerText('#health'),full?'92%':'100%');
 await hit('log53');assert.equal(await page().innerText('#copy'),copy);
 if(full){
   await hit('photo53-2');await page().locator('.plate43').evaluate(img=>img.decode());
   assert.equal(await page().locator('.plate43').getAttribute('src'),saved.log[2].photo);await shot('album');await hit('log53');
 }
 if(handoff){await check();return saved}
 if(campaign){
   await hit('return52');await ready('reset52');assert.deepEqual(await read('wga.safari.relay.v1.practice'),prior);
   await open();await hit('log52');await hit('toPeak');await ready('redo53');assert.deepEqual(await read(),saved);
 }else await hit('back');
 await hit('pause');await hit('reset53');await hit('restart53');await ready('plan53');assert.equal((await read()).log.length,0);
 assert.equal(await page().innerText('#cash'),base.toLocaleString('en-US'));assert.deepEqual(errors,[]);
 console.log('PASS',width,height,campaign?'5.2 handoff, return, reentry':'practice',tired?'overtime carry':'rested',full?'36 guests, 3 portraits, relief limit':'queue, missed targets, 24 guests, revision from 180 to 212 net','draft, live crossing, jeep stop, ledger, joint movement, award reload and reset');
};
