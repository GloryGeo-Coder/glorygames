const assert=require('node:assert/strict');
const grid=require('../public/games/safari-tycoon/water-grid.js');
module.exports=async function waterTest({open,hit,state,shot,page,width,height,errors,movement}){
 const direct=process.env.STANDALONE?.endsWith('Broken-Waterline.html');
 const slot='wga.safari.waterline.v1'+(direct?'.practice':'');
 const read=()=>page().evaluate(k=>JSON.parse(localStorage.getItem(k)),slot);
 const ready=id=>page().waitForSelector('[data-do="'+id+'"]',{timeout:75000});
 const prior=()=>page().evaluate(()=>['quiet-crossing','reed-bank'].map(k=>localStorage.getItem('wga.safari.'+k+'.v1')));
 await open();
 if(!direct){
   await hit('road');await hit('close');await hit('speed');await hit('build');
   for(let j=0;j<3;j++){await hit('tour');await hit('plan1')}
   await hit('toBank');await hit('inspect');await hit('tool0');await hit('steady');
   for(let j=0;j<3;j++)await hit('anchor');
   await hit('inspect');await hit('tool1');await hit('inspect');await hit('tool2');
   for(let j=0;j<3;j++)await hit('anchor');
   await hit('bankSkip');
   for(let j=0;j<3;j++){await hit('bankPlan');await hit('visit1')}
   await hit('toWater');
 }
 const saved=await prior();
 await ready('pipes');await shot('mill');
 await movement(['MillFan','GuideHead','ZebraNeck:1','GiraffeNeck:1']);
 for(let j=0;j<3;j++){
   const r=grid.runs[j];
   await hit('pipes');await shot('pipes'+j);
   const bad=await page().evaluate(()=>[...document.querySelectorAll('#sheet button')].filter(n=>{
     const a=n.getBoundingClientRect();return a.width<40||a.height<40||a.left<0||a.right>innerWidth+1||a.bottom>innerHeight+1;
   }).map(n=>n.dataset.do));
   assert.deepEqual(bad,[]);
   await hit('testLine');assert.match(await page().innerText('#pressure'),/No flow/);
   await hit('waterHint');
   for(const i of r.path){
     let v=(await read()).tiles[i];
     for(let n=0;v!==r.goal[i]&&n<3;n++){
       await hit('tile'+i);v=grid.turn(v);
       assert.equal((await read()).tiles[i],v);
     }
     if(i===r.path[0]&&j===0){
       const checkpoint=await read();await open();await ready('testLine');assert.deepEqual(await read(),checkpoint);
     }
   }
   await shot('flow'+j);await hit('testLine');await ready('send1');
   if(j===2&&direct){
     const checkpoint=await read();
     await hit('send2');assert.match(await page().innerText('#title'),/Review/);
     assert.deepEqual(await read(),checkpoint);await hit('supply');
   }
   await hit('send1');await ready('fastWater');
   if(j===0||j===2){
     await page().waitForFunction(k=>JSON.parse(localStorage.getItem(k)).progress>=.3,slot,{timeout:70000});
     const mid=await read();await open();await ready('fastWater');
     assert.ok((await read()).progress>=mid.progress);
   }
   await shot('arrival'+j);
   if(width!==1366||j!==2)await hit('fastWater');
   if(j<2)await ready('pipes');
 }
 await ready('waterBook');await page().waitForSelector('#sheet[open]',{timeout:70000});
 assert.match(await page().innerText('#copy'),/Windwise badge earned/);
 await shot('journal');await hit('back');await shot('spring');
 await open();await ready('waterWin');assert.deepEqual((await read()).history,[1,1,1]);
 assert.equal(await page().innerText('#day'),'Tank 3/9');
 await hit('waterWin');assert.match(await page().innerText('#copy'),/Spring|Windwise/);
 await hit('back');
 if(!direct){
   await hit('pause');await hit('toReeds');await open();await ready('toWater');
   await hit('toWater');await ready('waterWin');
 }
 await hit('waterReset');await hit('waterRestart');await ready('pipes');
 assert.deepEqual((await read()).history,[]);assert.deepEqual(await prior(),saved);
 assert.deepEqual(errors,[]);
 console.log('PASS',width,height,direct?'direct':'campaign','three puzzles, wrong flow, hint, partial pipe resume, two visit reloads, retry, Windwise, completion reopen, replay, earlier saves intact');
};
