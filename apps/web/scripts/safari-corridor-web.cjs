'use strict';
// Exercise the web entry point without connecting the test browser to a real service.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
 try{
   const p=await b.newPage({viewport:{width:1080,height:720}}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   const root=path.resolve(__dirname,'../public'),origin='https://sunbird.test';
   await p.route('**/*',route=>{
     const u=new URL(route.request().url()),file=path.resolve(root,'.'+u.pathname);
     if(u.origin!==origin||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
     return route.fulfill({path:file});
   });
   await p.addInitScript(()=>{
     window.padFixture={id:'Standard test pad',connected:true,index:0,axes:[0,0],mapping:'standard',buttons:Array.from({length:16},()=>({value:0,pressed:false}))};
     Object.defineProperty(navigator,'getGamepads',{value:()=>[window.padFixture]});
   });
   const id=k=>p.locator('[data-do="'+k+'"]:visible').last();
   const key=k=>id(k).press('Enter');
   const pad=i=>p.evaluate(async i=>{
     const next=()=>new Promise(requestAnimationFrame),button=window.padFixture.buttons[i];
     await next();await next();button.pressed=true;await next();await next();button.pressed=false;await next();await next();
   },i);
   await p.goto(origin+'/games/safari-tycoon/index.html#corridor');
   await p.waitForSelector('#loading',{state:'hidden'});
   await pad(9);assert.equal(await p.innerText('#title'),'The Pinch Point');await pad(1);
   await id('routes22').focus();await pad(0);assert.equal(await p.innerText('#title'),'Choose a corridor');
   await key('route221');await key('speed22');await id('routes22').waitFor();
   const x=()=>p.evaluate(()=>BABYLON.Engine.LastCreatedScene.getMeshByName('Zebra').parent.position.x);
   const fork=await x();
   await p.reload();await p.waitForSelector('#loading',{state:'hidden'});await id('routes22').waitFor();
   assert.equal(await x(),fork);
   await id('route220').focus();await pad(0);await key('speed22');await id('next22').waitFor();
   assert.ok(await x()>fork+600);
   for(const k of ['next22','route221','speed22','routes22','route221','speed22','next22','route221','speed22','routes22','route220','speed22'])await key(k);
   await id('back').waitFor();assert.match(await p.innerText('#copy'),/Clear Passage earned/);
   assert.equal(await p.innerText('#cash'),'560');
   assert.deepEqual(errors,[]);
   console.log('PASS web entry, simulated Start/B/A, keyboard, exact fork position after reload, alternate clear passage route');
 }catch(e){console.error(e);process.exitCode=1}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
