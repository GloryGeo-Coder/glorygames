'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public'),origin='https://sunbird.test';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
 try{
   const p=await browser.newPage({viewport:{width:1366,height:768}});
   const errors=[],key='wga.safari.lodge.v1.practice';
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('**/*',r=>{
     const u=new URL(r.request().url()),file=path.resolve(root,'.'+u.pathname);
     if(u.origin!==origin||!file.startsWith(root+path.sep)||!fs.existsSync(file))return r.abort();
     return r.fulfill({path:file});
   });
   await p.addInitScript(key=>{
     if(!sessionStorage.getItem('tested')){
       localStorage.setItem(key,'{corrupt');
       sessionStorage.setItem('tested','1');
     }
     window.testPad={id:'Standard',connected:true,index:0,axes:[0,0],mapping:'standard',buttons:Array.from({length:16},()=>({value:0,pressed:false}))};
     Object.defineProperty(navigator,'getGamepads',{value:()=>[window.testPad]});
   },key);
   const pad=i=>p.evaluate(async i=>{
     const next=()=>new Promise(requestAnimationFrame),button=window.testPad.buttons[i];
     await next();await next();button.pressed=true;await next();await next();button.pressed=false;await next();await next();
   },i);
   const id=k=>p.locator('[data-do="'+k+'"]:visible').last(),enter=k=>id(k).press('Enter');
   const ready=async k=>{
     await p.waitForSelector('#loading',{state:'hidden',timeout:85000});
     await id(k).waitFor({timeout:90000});
   };
   await p.goto(origin+'/games/safari-tycoon/index.html#lodge');
   await ready('split32');assert.equal(await p.innerText('#cash'),'90');
   await pad(9);assert.equal(await p.innerText('#title'),'A Shared Tank');await pad(1);
   await pad(2);await ready('serve320');await pad(1);
   await enter('split32');await enter('serve320');await enter('pump32');
   assert.match(await p.innerText('.balance32'),/spill 1/);
   await enter('pump32');await enter('flow32');await enter('speed32');
   await ready('next32');await enter('next32');await enter('split32');
   assert.ok(await id('flow32').isDisabled());
   await enter('serve322');await enter('reuse32');await enter('flow32');await enter('speed32');
   await ready('next32');await p.reload();await ready('next32');assert.equal(await p.innerText('#cash'),'35');
   await enter('next32');await enter('split32');await enter('serve322');
   await enter('flow32');await enter('speed32');await ready('back');
   assert.match(await p.innerText('#copy'),/Wind only/);
   assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).log.length,key),3);
   assert.deepEqual(errors,[]);
   console.log('PASS web build, corrupt save, simulated pad pause and planner, keyboard, spill and star guard, overnight reload, basic then two full days');
 }finally{await browser.close()}
})();
