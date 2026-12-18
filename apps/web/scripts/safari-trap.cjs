'use strict';
const assert=require('node:assert/strict');
module.exports=async function test({open,hit,page,width,height,errors,shot,movement,campaign}){
 const key='wga.safari.trap.v1'+(campaign?'.listen':'.practice');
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


 const disabled=()=>page().locator('[data-do=arm43]').isDisabled();
 const previous='wga.safari.listen.v1.practice';
 let prior;
 await open();
 if(campaign){
   for(let i=0;i<3;i++){
     await hit('scan42');
     for(let n=0;n<3;n++){
       await hit('mic42-'+n);
       if(await page().evaluate(()=>document.querySelector('.signal42').lastChild.textContent===document.querySelector('[data-do=ref42] span:last-child').textContent))break;
     }
     await hit('mark42');await hit('quiet42');await hit('split42');
     if(i)await hit('brief42');if(i===2)await hit('detour42');
     await hit('go42');await hit('fast42');if(i<2)await hit('next42');
   }
   await ready('toTrap');await shot('handoff');await check();prior=await read(previous);await hit('toTrap');
 }
 const frame=async()=>{
   await page().locator('.plate43').evaluate(img=>img.decode());
   assert.deepEqual(await page().locator('.plate43').evaluate(i=>[i.naturalWidth,i.naturalHeight]),[480,252]);
 };
 const pictures=[];
 await ready('deploy43');await shot('arrival');await check();
 for(let j=0;j<3;j++){
   await hit('deploy43');await check();assert.ok(await disabled());
   const clue=await page().innerText('#copy');
   const site=['sails','water','veranda'].findIndex(x=>clue.includes(x));assert.ok(site>=0);
   await hit('site43-'+((site+1)%3));await hit('height43-'+(j?1:0));assert.ok(await disabled());
   await hit('site43-'+site);await hit('height43-'+(j?0:1));assert.ok(await disabled());
   if(!j){
     const d=await read();assert.equal(d.base.cash,1185);assert.equal(d.base.guests,16);
     await open();await ready('deploy43');assert.deepEqual(await read(),d);await hit('deploy43');
   }
   if(campaign){
     await hit('height43-2');
     if(j){assert.ok(await disabled());await shot('lowcell');await hit('height43-1')}
   }else await hit('height43-'+(j?1:0));
   await shot('plan'+j);await check();assert.equal(await disabled(),false);
   await hit('arm43');await ready('fast43');
   assert.ok(await page().locator('[data-do=tag43]').isDisabled());
   await movement(['TrapHead'+j,'MillFan','Torso2']);
   if(!campaign){
     await page().waitForSelector('[data-do=tag43]:enabled',{timeout:90000});
     await hit('tag43');
   }
   await page().waitForFunction(k=>!!JSON.parse(localStorage.getItem(k)).photo,key,{timeout:90000});
   await shot('motion'+j);await check();
   if(j===1){
     await hit('pause');const d=await read();assert.equal(d.stage,'watch');assert.equal(d.tag,!campaign);
     await open();await ready('fast43');const after=await read();assert.ok(after.u>=d.u);assert.equal(after.photo,d.photo);
   }
   await hit('fast43');await ready('pick43-0');await frame();await shot('image'+j);await check();
   if(j===0){
     if(campaign){await hit('pick43-1');assert.equal((await read()).wrong,1)}
     const d=await read();await open();await ready('id43');assert.deepEqual(await read(),d);await hit('id43');await frame();
   }
   pictures.push((await read()).photo);
   await hit('pick43-'+j);
   if(j<2){await ready('next43');await hit('next43')}
 }
 await ready('photo43-2');await shot('award');await check();assert.equal(await page().innerText('#title'),'Night Tracker');
 assert.equal(new Set(pictures).size,3);
 const copy=await page().innerText('#copy');
 assert.equal(copy.includes('Field observer'),!campaign);assert.equal(copy.includes('Light touch'),!campaign);
 const win=await read();assert.equal(win.log.length,3);await hit('back');await ready('reset43');
 await open();await ready('reset43');assert.deepEqual(await read(),win);await shot('final');await hit('book43');
 for(let i=0;i<3;i++){
   await hit('photo43-'+i);await frame();
   assert.ok(await page().locator('.plate43').evaluate((img,src)=>img.src===src,pictures[i]));
   await hit('book43');
 }
 await hit('back');
 if(campaign){
   await hit('pause');await hit('return42');await ready('reset42');await check();assert.deepEqual(await read(previous),prior);
   await open();await hit('toTrap');await ready('reset43');assert.deepEqual(await read(),win);
 }
 await hit('reset43');await hit('restart43');await ready('deploy43');assert.equal((await read()).log.length,0);
 assert.notEqual((await read()).seed,win.seed);assert.deepEqual(errors,[]);
 console.log('PASS',width,height,campaign?'4.2 handoff, battery, incorrect ID, auto-only and return':'all behaviour tags and bonuses','setup, animation, mid-watch, ID, three saved frames, awards and replay');
};
