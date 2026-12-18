// Play through the visible controls. No test hooks or injected saves.
const assert=require('assert/strict');
module.exports=async function bankTest({open,hit,state,shot,page,width,height,errors,movement}){
 const practice=process.env.STANDALONE?.endsWith('Reed-Bank-Rescue.html');
 const key='wga.safari.reed-bank.v1'+(practice?'.practice':'');
 const data=()=>page().evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 const ready=id=>page().waitForSelector('[data-do="'+id+'"]');
 const checkLayout=async()=>{
   const bad=await page().evaluate(()=>[...document.querySelectorAll('#bar button,#map button')].filter(n=>{
     const r=n.getBoundingClientRect();
     return r.x<0||r.y<0||r.right>innerWidth+1||r.bottom>innerHeight+1||
       !n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
   }).map(n=>n.dataset.do));
   assert.deepEqual(bad,[]);
 };
 await open();
 if(!practice){
   await hit('road');await hit('close');await hit('speed');await hit('build');
   for(let i=0;i<3;i++){await hit('tour');await hit('plan1')}
   await hit('toBank');
 }
 const previous=await state();
 await ready('inspect');await shot('bank');await checkLayout();
 await movement(['Ear1','Tail','ZebraNeck','GiraffeTail:1','GuideHead']);
 await hit('nextPlot');await hit('inspect');await hit('tool0');
 assert.match(await page().innerText('#copy'),/Try again/);
 await hit('back');await hit('prevPlot');await hit('inspect');await hit('tool0');
 await checkLayout();await shot('bank-work');
 for(let i=0;i<5&&!((await data()).work[0]);i++){
   await page().waitForSelector('[data-do=anchor].aligned');
   await hit('anchor');
 }
 assert.equal((await data()).work[0],1);
 await open();await ready('anchor');
 assert.deepEqual((await data()).work,[1,0,0]);
 await hit('steady');await hit('anchor');await hit('anchor');
 await hit('inspect');await hit('tool1');await hit('inspect');await hit('tool2');
 await hit('anchor');await hit('anchor');await hit('anchor');
 await ready('bankSkip');await page().waitForFunction(key=>JSON.parse(localStorage.getItem(key)).cross>=.2,key);
 await shot('bank-walk');const progress=(await data()).cross;
 await open();await ready('bankSkip');assert.ok((await data()).cross>=progress);
 if(width===1366)await page().waitForSelector('[data-do=bankPlan]',{timeout:90000});
 else await hit('bankSkip');
 await ready('bankPlan');await checkLayout();await shot('bank-herd');
 await hit('bankPlan');await hit('visit1');const storm=await data();
 await open();await ready('bankPlan');assert.deepEqual(await data(),storm);
 await shot('bank-swell');await hit('bankPlan');await hit('visit2');await shot('bank-retry');
 assert.match(await page().innerText('#copy'),/high water has cut the viewing area in half/);assert.deepEqual(await data(),storm);
 await hit('bankPlan');await hit('visit1');await hit('bankPlan');await hit('visit1');
 await shot('bank-guardian');assert.match(await page().innerText('#copy'),/Golden hide earned/);
 await open();await ready('bankWin');await checkLayout();
 assert.deepEqual((await data()).days,[1,1,1]);assert.deepEqual(await state(),previous);
 await hit('bankBook');assert.match(await page().innerText('#copy'),new RegExp('Balance '+(510+(previous?.cash||0)).toLocaleString('en-US')));await hit('back');
 if(!practice){
   await hit('pause');await hit('toCrossing');await open();await ready('toBank');await hit('toBank');await ready('bankWin');
 }
 await hit('bankReset');await hit('bankRestart');await ready('inspect');
 assert.deepEqual((await data()).work,[0,0,0]);assert.deepEqual(await state(),previous);
 assert.deepEqual(errors,[]);
 console.log('PASS',width,height,practice?'sample':'campaign','wrong tool, natural placement, assist, partial build resume, herd resume, storm rejection, ledger, bonus, journal reopen, replay, 1.1 intact');
};
