const assert=require('node:assert/strict');
const {runs,turn}=require('../public/games/safari-tycoon/water-grid.js');
module.exports=async function patrolTest({open,hit,shot,page,width,height,errors,movement}){
 const direct=process.env.STANDALONE?.endsWith('Last-Light-Patrol.html');
 const slot='wga.safari.patrol.v1'+(direct?'.practice':'');
 const read=()=>page().evaluate(k=>JSON.parse(localStorage.getItem(k)),slot);
 const ready=id=>page().waitForSelector('[data-do="'+id+'"]:visible',{timeout:65000});
 const earlier=()=>page().evaluate(()=>['quiet-crossing','reed-bank','waterline'].map(k=>localStorage.getItem('wga.safari.'+k+'.v1')));
 const buttons=async()=>{
   const bad=await page().evaluate(()=>[...document.querySelectorAll('#bar button, header button')].filter(n=>{
     const a=n.getBoundingClientRect();return a.width<40||a.height<40||a.left<0||a.right>innerWidth+1||a.bottom>innerHeight+1;
   }).map(n=>n.dataset.do));
   assert.deepEqual(bad,[]);
 };
 await open();
 const visitors=async tag=>{
   await movement(['ImpalaNeck','ImpalaEar1:1','ImpalaTail:2','CraneHead','CraneNeck:1']);
   assert.deepEqual(await page().evaluate(()=>['ImpalaHorns','ImpalaHorns:1','ImpalaHorns:2']
     .map(n=>BABYLON.Engine.LastCreatedScene.getMeshByName(n).isEnabled())),[true,false,false]);
   await shot(tag);
 };
 if(!direct){
   await visitors('crossing');
   await hit('herd');await hit('watch');
   for(const title of ['Plains zebras','Giraffes','Impala family','Grey crowned cranes','Elephant family']){
     await hit('spot');assert.equal(await page().innerText('#task h2'),title);
     if(title==='Impala family'||title==='Grey crowned cranes')await shot(title.split(' ')[0]);
   }
   await hit('leave');
   for(const k of ['road','close','speed','build',...Array(3).fill(['tour','plan1']).flat(),'toBank'])await hit(k);
   await visitors('bank');
   for(const k of ['inspect','tool0','steady','anchor','anchor','anchor','inspect','tool1','inspect','tool2','anchor','anchor','anchor','bankSkip',...Array(3).fill(['bankPlan','visit1']).flat(),'toWater'])await hit(k);
   await visitors('mill');
   for(let j=0;j<3;j++){
     const r=runs[j];await hit('pipes');
     for(const i of r.path)for(let v=r.initial[i];v!==r.goal[i];v=turn(v))await hit('tile'+i);
     await hit('testLine');await hit('send1');await hit('fastWater');
   }
   await ready('toPatrol');
   const stats=await page().innerText('.stats');await hit('toPatrol');
   assert.equal(await page().innerText('#day'),'Tank 3/9');
   assert.ok(stats.includes(await page().innerText('#health')));
   assert.equal((await read()).base.cash,Number(stats.split(/\s/)[0].replace(',','')));
 }
 await ready('track14');await buttons();await visitors('blind');
 const before=await earlier();
 await movement(['PatrolScope','GuideHead','ZebraNeck:1','GiraffeNeck:1']);
 for(let j=0;j<3;j++){
   await hit('track14');
   if(!j){
     await hit('print2');await ready('track14');
     assert.match(await page().innerText('#title'),/Check the print/);
     await hit('track14');await shot('track');
   }
   await hit('print'+j);await ready('shift1');
   if(!j){
     const a=await read();await open();await ready('shift1');assert.deepEqual(await read(),a);
   }
   if(j===2){
     const a=await read();await hit('shift0');assert.match(await page().innerText('#title'),/Review the shift/);
     assert.deepEqual(await read(),a);await hit('plan14');
   }
   await shot('plan'+j);await hit('shift'+[0,2,1][j]);await ready('skip14');
   if(j===2){
     await page().waitForFunction(k=>JSON.parse(localStorage.getItem(k)).progress>=.35,slot,{timeout:60000});
     await hit('pause');const cp=await read();await open();await ready('skip14');
     assert.ok((await read()).progress>=cp.progress);assert.deepEqual((await read()).history,cp.history);
     await shot('approach');
   }
   if(j!==0||width!==1366)await hit('skip14');
   await ready('takeShot');await buttons();
   if(j===1){await open();await ready('takeShot');assert.equal((await read()).photos.length,1)}
   const frame=await page().locator('#finder').boundingBox();
   assert.ok(frame.x>=-1&&frame.x+frame.width<=width+1&&frame.y>=0&&frame.y+frame.height<=height);
   if(j===0){
     await page().waitForFunction(()=>document.querySelector('[data-do=takeShot]').textContent.includes('Shoot now'));
     await hit('takeShot');
   }
   if(await page().locator('#meter').count()){
     if(!(await read()).tripod)await hit('tripod');
     await shot('subject'+j);await hit('takeShot');
   }
   await ready('back');
   assert.equal((await read()).photos.length,j+1);
   await page().waitForFunction(n=>[...document.querySelectorAll('.prints14 img')].filter(i=>i.naturalWidth===456).length===n,j+1);
   if(j===2){assert.match(await page().innerText('#copy'),/Light Footprint badge earned/);await shot('journal')}
   await hit('back');
 }
 await shot('night');await buttons();
 const saved=await read();await open();await ready('album14');assert.deepEqual(await read(),saved);
 await hit('album14');await ready('back');assert.equal(await page().locator('.prints14 img').count(),3);
 await hit('portrait2');await ready('album14');
 assert.equal(await page().locator('.plate14').getAttribute('src'),saved.photos[2]);
 await hit('album14');
 if(!direct){await hit('return13');await open();await ready('toPatrol');await hit('toPatrol');await ready('album14');assert.deepEqual(await read(),saved)}
 else await hit('back');
 if(process.env.GRASS){
   await require('./safari-grass.cjs')({open,hit,shot,page,width,height,errors,movement,campaign:true});
   assert.deepEqual(await read(),saved);
 }
 await hit('reset14');await hit('restart14');await ready('track14');
 assert.equal((await read()).photos.length,0);assert.deepEqual(await earlier(),before);assert.deepEqual(errors,[]);
 console.log('PASS',width,height,direct?'practice':'campaign','track retry, shift rejection, moving scope and animals, plan/visit/camera resume, three photos, badge, journal after reopening, replay, earlier saves intact');
};
