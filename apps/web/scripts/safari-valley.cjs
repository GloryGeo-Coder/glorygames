'use strict';
const assert=require('node:assert/strict');
module.exports=async function test({open,hit,page,width,height,errors,shot,movement,campaign,handoff=false}){
 const key='wga.safari.valley.v1'+(campaign?'.dawn':'.practice'),prev='wga.safari.dawn.v1.practice';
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
 let prior;
 await open();
 if(campaign){
   for(let j=0;j<3;j++){
     await hit('radio44');
     const pattern=await page().innerText('.alert44 strong');
     const site=await page().evaluate(w=>[...document.querySelectorAll('[data-do^=site44-]')].findIndex(b=>b.ariaLabel.endsWith(w)),pattern);
     await hit('site44-'+site);await hit('light44-'+(j===0?0:1));await hit('tour44-'+(j===1?0:1));
     await hit('hold44');await hit('fast44');
     await page().waitForSelector('[data-do=open44].gold',{timeout:95000});await hit('open44');
     if(j<2)await hit('next44');
   }
   await ready('toValley');prior=await read(prev);await shot('handoff');await check();await hit('toValley');
 }
 await ready('map51');await shot('arrival');await check();
 assert.equal((await read()).base.cash,1290);assert.equal(await page().innerText('#cash'),'1,490');
 await hit('map51');await check();
 const locked=()=>page().locator('[data-do=build51]').isDisabled();
 assert.ok(await locked());
 const ridge=width!==320&&width!==844&&!(handoff&&width===390);
 await hit('tile51-1');if(ridge)await hit('tile51-1');assert.ok(await locked());
 await hit('tile51-0');const draft=await read();await open();await ready('map51');
 assert.deepEqual(await read(),draft);await hit('map51');
 if(ridge)await hit('tile51-0');
 assert.ok(await locked());await hit('tile51-2');if(!ridge)await hit('tile51-2');
 assert.equal(await locked(),false);await shot('plan');await check();
 await hit('build51');await ready('send51');await check();
 assert.equal(await page().innerText('#cash'),ridge?'1,360':'1,310');
 await hit('send51');await hit('fast51');await ready('radio51');await check();await shot('calf');
 const radio=await read();await open();await ready('radio51');assert.deepEqual(await read(),radio);
 await hit('radio51');await check();
 assert.equal(await page().isDisabled('[data-do=detour51]'),!ridge);
 await hit(ridge?'detour51':'park51');if(!ridge)await hit('clear51');
 const wait=u=>page().waitForFunction(([k,u])=>JSON.parse(localStorage.getItem(k)).u>=u,[key,u],{timeout:95000});
 await wait(.49);await check();
 if(ridge){await hit('log51');assert.equal((await read()).logged,true)}
 await shot('crossing');await hit('pause');const paused=await read();
 assert.ok(paused.u<.9&&paused.u>.45);await check();
 await open();await ready('clear51');const resumed=await read();
 assert.ok(resumed.u>=paused.u&&resumed.u<.95);assert.equal(resumed.traffic,+ridge);
 await movement(['Torso2','Head2','Ear1','GiraffeNeck','ZebraTail']);await hit('fast51');
 await wait(1);await shot('east');await check();assert.equal(await page().innerText('#day'),'3/3 east');
 await hit('clear51');await ready('back');await check();await shot('report');
 const report=await page().innerText('#copy');assert.equal(report.includes('★ Scenic route'),ridge);
 assert.equal(report.includes('★ Patient guide'),ridge);assert.equal(report.includes('★ Trunk salute'),ridge);
 const saved=await read();await open();await ready('reset51');assert.deepEqual(await read(),saved);
 assert.equal(await page().innerText('#cash'),ridge?'1,390':'1,310');
 await hit('book51');assert.equal(await page().innerText('#copy'),report);
 if(handoff){await check();return saved}
 if(campaign){
   await hit('return44');await ready('reset44');assert.deepEqual(await read(prev),prior);
   await open();await hit('book44');await hit('toValley');await ready('reset51');assert.deepEqual(await read(),saved);
 }else await hit('back');
 await hit('reset51');await hit('restart51');await ready('map51');assert.equal((await read()).stage,'survey');
 assert.equal(await page().innerText('#cash'),'1,490');assert.deepEqual(errors,[]);
 console.log('PASS',width,height,campaign?'4.4 handoff, intact return and reentry':'direct',ridge?'timber and ridge tour':'stone, parking, early road lock','draft, radio, crossing and award reload, moving wildlife, ledger and restart');
};
