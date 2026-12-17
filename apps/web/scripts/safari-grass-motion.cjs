'use strict';
// Use an isolated practice profile. Observe the browser's live rig positions,
// including a wait at the fork, without forcing a checkpoint or changing time.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
 try{
   const p=await b.newPage({viewport:{width:960,height:540}}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>{
     window.padFixture={id:'Standard test pad',connected:true,index:0,axes:[0,0],mapping:'standard',buttons:Array.from({length:16},()=>({value:0,pressed:false}))};
     Object.defineProperty(navigator,'getGamepads',{value:()=>[window.padFixture]});
   });
   await p.goto(process.env.STANDALONE);
   await p.waitForSelector('#loading',{state:'hidden'});
   const id=k=>p.locator('[data-do="'+k+'"]:visible').last();
   await id('pick21').waitFor();
   async function pad(i){
     await p.evaluate(async i=>{
       const next=()=>new Promise(requestAnimationFrame),button=window.padFixture.buttons[i];
       await next();await next();button.pressed=true;await next();await next();button.pressed=false;await next();await next();
     },i);
   }
   await pad(9);assert.equal(await p.innerText('#title'),'Grassland Neighbours');await pad(1);
   await id('pick21').focus();await pad(0);
   await id('side210').press('Enter');await id('side210').press('Enter');
   await id('order212').press('Enter');await id('skip21').waitFor();
   const coords=()=>p.evaluate(()=>['Giraffe','Giraffe:1','Zebra','Zebra:1','Zebra:2'].map(name=>{
     const m=BABYLON.Engine.LastCreatedScene.getMeshByName(name);
     if(!m.isEnabled())throw Error('Hidden herd '+name);
     return m.parent.position.x;
   }));
   const start=await coords();
   await p.waitForFunction(()=>Grass.view().progress>.33,null,{timeout:60000});
   const first=await coords();
   for(const i of [0,1])assert.ok(first[i]<start[i]-40);
   for(const i of [2,3,4])assert.equal(first[i],start[i]);
   await p.waitForFunction(()=>Grass.view().progress>.85,null,{timeout:60000});
   const last=await coords();
   for(const i of [2,3,4])assert.ok(last[i]<start[i]-40);
   await id('next21').waitFor();
   await id('next21').press('Enter');
   // Rest East, then send both species east at the end of the mission.
   for(const k of ['side210','side210','order212','skip21','next21','side211','side211','order211','skip21','back'])await id(k).press('Enter');
   const east=await coords();assert.ok(east.every(x=>x>0));
   assert.equal(await p.innerText('#task h2'),'Grassland Keeper');
   await p.screenshot({path:require('path').join(process.env.SHOTS,'east.jpg'),quality:91});
   assert.deepEqual(errors,[]);
   console.log('PASS simulated controller Start/B/A, keyboard, giraffes depart while zebras wait, second shift, light graze West, both herds East on day three');
 }catch(e){console.error(e);process.exitCode=1}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
