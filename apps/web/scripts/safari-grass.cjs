const assert=require('node:assert/strict');
module.exports=async function grassTest({open,hit,shot,page,width,height,errors,movement,campaign=false}){
 const slot='wga.safari.grass.v1'+(campaign?'':'.practice');
 const read=()=>page().evaluate(k=>JSON.parse(localStorage.getItem(k)),slot);
 const ready=id=>page().waitForSelector('[data-do="'+id+'"]:visible');
 const buttons=async()=>{
   const bad=await page().evaluate(()=>[...document.querySelectorAll('#bar button,header button,#map button')].filter(n=>{
     const a=n.getBoundingClientRect();
     const top=document.elementFromPoint(a.x+a.width/2,a.y+a.height/2);
     return a.width<40||a.height<40||a.left<0||a.right>innerWidth+1||a.bottom>innerHeight+1||!n.contains(top);
   }).map(n=>n.dataset.do));
   assert.deepEqual(bad,[]);
 };
 if(campaign){
   const amounts=await page().innerText('.stats');
   await hit('toGrass');
   const base=(await read()).base;
   assert.ok(amounts.includes(base.cash.toLocaleString('en-US'))&&amounts.includes(base.health+'%')&&amounts.includes(base.tank+'/9'));
 }else await open();
 await ready('pick21');await shot('grassland');await buttons();
 await movement(['GiraffeNeck','ZebraNeck:1','ImpalaTail:2','CraneNeck:1']);
 await hit('side211');assert.match(await page().innerText('#title'),/Rest this patch/);
 await hit('pick21');await shot('grazing');await hit('side210');await buttons();
 const draft=await read();assert.deepEqual(draft.draft,[0]);
 await open();assert.deepEqual(await read(),draft);await shot('browse');
 await hit('side210');await hit('order210');await ready('schedule21');assert.deepEqual((await read()).draft,[0,0]);
 await hit('schedule21');await hit('undo21');await hit('pick21');await hit('side210');
 await open();await ready('order211');await shot('timing');
 await hit('order211');await ready('skip21');await buttons();
 await page().waitForFunction(k=>JSON.parse(localStorage.getItem(k)).progress>=.16,slot,{timeout:60000});
 await hit('pause');const cp=await read();await open();await ready('skip21');
 assert.ok((await read()).progress>=cp.progress);assert.deepEqual((await read()).draft,[0,0,1]);
 await shot('trail');
 if(width!==1366||campaign)await hit('skip21');
 await ready('next21');await buttons();await shot('west');await open();await ready('next21');
 assert.deepEqual((await read()).history,[[0,0,1]]);
 await hit('look21');await buttons();await hit('look21');await hit('next21');
 await hit('side211');await hit('side210');await hit('order211');await ready('schedule21');await hit('schedule21');
 await hit('order210');await ready('skip21');await hit('skip21');await ready('next21');
 await hit('next21');await hit('side210');await hit('side211');await hit('order212');
 await ready('schedule21');await hit('schedule21');await hit('order210');await hit('skip21');
 await ready('back');assert.match(await page().innerText('#copy'),/Trail Weaver earned/);
 await shot('keeper');await hit('back');await buttons();
 const won=await read();assert.deepEqual(won.history,[[0,0,1],[1,0,0],[0,1,0]]);
 assert.equal(await page().innerText('#cash'),(won.base.cash+160).toLocaleString('en-US'));
 await open();await ready('reset21');assert.deepEqual(await read(),won);
 if(campaign){
   await hit('log21');await hit('return14');await open();await ready('album14');
   await hit('toGrass');await ready('reset21');assert.deepEqual(await read(),won);
 }
 if(process.env.CORRIDOR){
   await require('./safari-corridor.cjs')({open,hit,page,width,height,errors,shot,movement,campaign:true});
   assert.deepEqual(await read(),won);
 }
 await hit('reset21');await hit('restart21');await ready('pick21');assert.deepEqual((await read()).history,[]);
 if(campaign){await hit('pause');await hit('return14');await ready('album14')}
 else{
   await page().evaluate(k=>localStorage.setItem(k,JSON.stringify({active:true,base:{cash:150,tank:3,health:98},history:[[1,0,0]],draft:[],rest:true,progress:0})),slot);
   await open();await ready('pick21');await hit('pause');assert.deepEqual((await read()).history,[]);
   assert.equal(await page().evaluate(()=>localStorage.getItem('wga.safari.grass.v1')),null);
 }
 assert.deepEqual(errors,[]);
 console.log('PASS',width,height,campaign?'campaign':'practice','grass, leaves, congestion, priority, motion, three days, checkpoints, bonus, replay');
};
