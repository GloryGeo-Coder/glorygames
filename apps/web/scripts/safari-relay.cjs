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
 const key='wga.safari.relay.v1'+(campaign?'.valley':'.practice');
 const tidy=width>1000||width===390&&!handoff;
 let prior;
 if(campaign){
   prior=await require('./safari-valley.cjs')({open,hit,page,width,height,errors,shot,movement,campaign:false,handoff:true});
   await ready('toRelay');await hit('toRelay');
 }else await open();
 await ready('plan52');await check();
 const base=campaign&&width===390?1310:1390;
 assert.equal((await read()).base.cash,base);
 assert.equal((await read()).base.span,base===1310?1:2);
 const disabled=()=>page().isDisabled('[data-do=send52]');
 const wait=u=>page().waitForFunction(([k,u])=>JSON.parse(localStorage.getItem(k)).u>=u,[key,u],{timeout:100000});
 for(let j=0;j<3;j++){
   await ready('plan52');await shot('wave'+j);await hit('plan52');await check();assert.ok(await disabled());
   const pair=(tidy?[[0,1],[1,2],[2,0]]:[[0,1],[1,0],[0,2]])[j];
   if(!j){
     await hit('crew52-02');await hit('crew52-12');assert.ok(await disabled());
     await hit('crew52-01');assert.ok(await disabled());
     const draft=await read();await open();await ready('plan52');assert.deepEqual(await read(),draft);await hit('plan52');
   }
   await hit('crew52-0'+pair[0]);await hit('crew52-1'+pair[1]);assert.equal(await disabled(),false);
   await shot('roster'+j);await check();await hit('send52');await ready('fast52');
   if(j===1){
     await wait(.15);await hit('pause');const live=await read();await check();
     await open();await ready('fast52');const again=await read();
     assert.ok(again.u>=live.u&&again.u<.46);assert.deepEqual(again.picks,pair);
   }
   await hit('fast52');await ready('call52-0');await check();
   if(!tidy&&j===0){await hit('call52-0');assert.equal((await read()).errors,1)}
   await shot('signal'+j);
   if(j===0){
     const signal=await read();await open();await ready('call52-0');assert.deepEqual(await read(),signal);
   }
   await hit('call52-'+(j===1?0:1));
   await movement([['GiraffeNeck','GiraffeTail:1','GuideHead'],['ImpalaNeck','ImpalaTail:2','GuestHead'],['ZebraNeck','ZebraTail:4','BirderHead']][j]);
   await hit('fast52');
   if(j===2){
     await ready('call52-0');assert.deepEqual((await read()).calls,[1]);
     await shot('rear');const rear=await read();await open();await ready('call52-0');assert.deepEqual(await read(),rear);
     await hit('call52-0');await hit('fast52');
   }
   if(j<2){
     await ready('next52');await check();
     if(!j){const d=await read();await open();await ready('next52');assert.deepEqual(await read(),d)}
     await hit('next52');
   }
 }
 await ready('back');await check();await shot('award');
 assert.match(await page().innerText('#title'),/River Marshal/);
 const text=await page().innerText('#copy');
 for(const medal of ['★ Clear air','★ Fair rotation'])assert.equal(text.includes(medal),tidy);
 const saved=await read();assert.equal(saved.log.length,3);
 await open();await ready('reset52');assert.deepEqual(await read(),saved);
 assert.equal(await page().innerText('#day'),'10/10 safe');
 assert.equal(await page().innerText('#cash'),(base+(tidy?180:145)).toLocaleString('en-US'));
 await hit('log52');assert.equal(await page().innerText('#copy'),text);
 if(handoff){await check();return saved}
 if(campaign){
   await hit('return51');await ready('reset51');assert.deepEqual(await read('wga.safari.valley.v1.practice'),prior);
   await open();await hit('book51');await hit('toRelay');await ready('reset52');assert.deepEqual(await read(),saved);
 }else await hit('back');
 await hit('reset52');await hit('restart52');await ready('plan52');
 assert.equal((await read()).log.length,0);assert.deepEqual(errors,[]);
 console.log('PASS',width,height,campaign?'5.1 transfer, return and reentry':'practice',tidy?'fair rotation, perfect calls':'overtime, wrong call and recovery','10 animals, both banks, motion, draft, mid-walk, signal, rear guard, report reload, balance and replay');
};
