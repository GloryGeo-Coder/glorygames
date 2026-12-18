'use strict';
const assert=require('node:assert/strict');
module.exports=async function test({open,hit,page,width,height,errors,shot,movement,campaign}){
 const key='wga.safari.dawn.v1'+(campaign?'.trap':'.practice');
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
 const disabled=()=>page().locator('[data-do=hold44]').isDisabled();
 const previous='wga.safari.trap.v1.practice';
 let prior;
 await open();
 if(campaign){
   for(let j=0;j<3;j++){
     await hit('deploy43');
     const clue=await page().innerText('#copy');
     const site=['sails','water','veranda'].findIndex(x=>clue.includes(x));
     await hit('site43-'+site);await hit('height43-'+(j?1:2));await hit('arm43');await hit('fast43');
     await ready('pick43-0');await hit('pick43-'+j);
     if(j!==2)await hit('next43');
   }
   await ready('toDawn');prior=await read(previous);await shot('handoff');await check();await hit('toDawn');
 }
 await ready('radio44');await shot('arrival');await check();
 for(let j=0;j<3;j++){
   await hit('radio44');await shot('signal'+j);await check();
   const pattern=await page().innerText('.alert44 strong');
   const site=await page().evaluate(w=>[...document.querySelectorAll('[data-do^=site44-]')].findIndex(b=>b.ariaLabel.endsWith(w)),pattern);
   assert.ok(site>=0);
   if(campaign){
     assert.equal(prior.log[j].site,site);
     assert.equal(await page().locator('.alert44 img').getAttribute('src'),prior.log[j].photo);
     if(!j){await hit('site44-'+((site+2)%3));assert.equal((await read()).errors,1)}
   }
   await hit('site44-'+site);assert.ok(await disabled());await check();
   await hit('light44-0');await hit('tour44-0');assert.ok(await disabled());
   await hit('light44-'+(j===0?0:1));await hit('tour44-'+(j===1?0:1));
   if(j===2&&campaign){assert.ok(await disabled());await hit('tour44-2')}
   if(!j){
     const d=await read();assert.equal(d.base.spare,campaign?0:1);
     await open();await ready('plan44');assert.deepEqual(await read(),d);await hit('plan44');
   }
   await shot('plan'+j);await check();assert.equal(await disabled(),false);
   await hit('hold44');await ready('fast44');
   if(campaign&&!j){await hit('open44');assert.equal((await read()).early,true)}
   await movement(['TrapHead'+j,'MillFan','Torso2',...(j===2?['DawnCub1','DawnCub2']:[])]);
   const wait=async u=>page().waitForFunction(([k,u])=>JSON.parse(localStorage.getItem(k)).u>=u,[key,u],{timeout:100000});
   if(j<2)await hit('fast44');
   await wait(j===2?.56:.31);await shot('cross'+j);await check();
   if(j===2){
     await wait(.61);
     const visible=await page().evaluate(()=>{
       const rect=document.getElementById('world').getBoundingClientRect();
       return ['DawnCub1','DawnCub2','TrapHead2'].map(name=>{
         const mesh=BABYLON.Engine.LastCreatedScene.getMeshByName(name);
         const box=mesh.getBoundingInfo().boundingBox;
         return [box.minimumWorld.x,box.maximumWorld.x].map(x=>rect.left+(800+x)*rect.width/1600);
       });
     });
     for(const [a,b] of visible)assert.ok(a>=0&&b<=width,JSON.stringify(visible));
     if(!campaign){
       await hit('snap44');
       await page().waitForFunction(k=>!!JSON.parse(localStorage.getItem(k)).photo,key);
     }
     await wait(.72);await hit('pause');const d=await read();assert.ok(d.u<.93);await check();
     await open();await ready('open44');const r=await read();assert.ok(r.u>=d.u&&r.u<.93);assert.deepEqual(r.log,d.log);assert.equal(r.photo,d.photo);
     await shot('wait');if(campaign){await hit('open44');assert.equal((await read()).stage,'watch')}
     await movement(['DawnCub2','TrapHead2']);await hit('fast44');
   }
   await page().waitForSelector('[data-do=open44].gold',{timeout:95000});await shot('safe'+j);await hit('open44');
   assert.equal((await read()).log.length,j+1);
   if(j<2){
     await ready('next44');
     if(!j){const d=await read();await open();await ready('next44');assert.deepEqual(await read(),d)}
     await hit('next44');
   }
 }
 await ready('back');await shot('award');await check();assert.match(await page().innerText('#title'),/Dawn Guardian/);
 const copy=await page().innerText('#copy');assert.ok(copy.includes((campaign?'19':'21')+'/21'));
 assert.equal(copy.includes('★ Clear signal'),!campaign);assert.ok(copy.includes('★ Full house'));
 const win=await read();await hit('back');await ready('reset44');await shot('family');
 await open();await ready('reset44');assert.deepEqual(await read(),win);
 assert.equal(await page().innerText('#cash'),campaign?'1,280':'1,290');
 await hit('book44');assert.equal(await page().innerText('#copy'),copy);
 if(!campaign){
   await hit('photo44');await page().locator('.plate43').evaluate(img=>img.decode());
   assert.equal(await page().locator('.plate43').getAttribute('src'),win.photo);
   await shot('portrait');await check();await hit('book44');
 }
 if(campaign){
   await hit('return43');await ready('reset43');await check();assert.deepEqual(await read(previous),prior);
   await open();await hit('toDawn');await ready('reset44');assert.deepEqual(await read(),win);
 }else await hit('back');
 await hit('reset44');await hit('restart44');await ready('radio44');assert.equal((await read()).log.length,0);
 assert.notEqual((await read()).tune,win.tune);assert.deepEqual(errors,[]);
 console.log('PASS',width,height,campaign?'4.3 photos, wrong call, battery, early lock, intact return':'perfect signals and full tours','plan, patrol, cubs, resume, earnings, chapter rewards and replay');
};
