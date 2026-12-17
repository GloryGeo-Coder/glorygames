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

   await p.goto(origin+'/games/safari-tycoon/index.html#tour');
   await p.waitForSelector('#loading',{state:'hidden'});
   const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wga.safari.tour.v1.practice')));
   await pad(9);assert.equal(await p.innerText('#title'),'The First Safari');await pad(1);
   await id('plan23').focus();await pad(0);assert.equal(await p.innerText('#title'),'Where to today?');
   await key('road230');await key('speed23');await id('stop23').waitFor();
   await p.reload();await p.waitForSelector('#loading',{state:'hidden'});
   assert.equal((await read()).stage,'gate');
   await key('stop23');
   await p.waitForFunction(()=>document.querySelector('[data-do=snap23]')?.textContent==='Snap now!',null,{timeout:60000});
   await pad(2);assert.ok((await read()).trip.image);
   await key('speed23');await key('go23');await key('speed23');await id('next23').waitFor();
   assert.equal(await p.innerText('#cash'),'675');
   await key('next23');await key('road230');await key('speed23');await key('divert23');await key('confirm23');
   await key('speed23');await p.waitForFunction(()=>document.body.dataset.drive==='finish');
   await key('speed23');await id('next23').waitFor();
   assert.equal(await p.innerText('#cash'),'755');
   await key('next23');await key('road231');await key('speed23');await key('stop23');await key('speed23');await key('go23');await key('speed23');
   await id('photo230').waitFor();
   assert.equal(await p.innerText('#cash'),'835');
   assert.ok((await read()).log[2].image===null);
   // Inject the malformed record after the previous document saves on pagehide.
   await p.addInitScript(()=>localStorage.setItem('wga.safari.tour.v1.practice','{'));
   await p.reload();await p.waitForSelector('#loading',{state:'hidden'});await id('plan23').waitFor();
   await key('pause');assert.equal((await read()).log.length,0);
   assert.deepEqual(errors,[]);
   console.log('PASS web entry, simulated Start/B/A/X, keyboard, reloaded gate, reverse bypass, missed shutter, malformed save recovery');
 }catch(e){console.error(e);process.exitCode=1}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});