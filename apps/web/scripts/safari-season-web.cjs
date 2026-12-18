'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public'),origin='https://sunbird.test';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
 try{
   const p=await browser.newPage({viewport:{width:1366,height:768}});
   const errors=[],key='wga.safari.season.v1.practice';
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
   await p.goto(origin+'/games/safari-tycoon/index.html#season');
   await ready('plan33');assert.equal(await p.innerText('#cash'),'120');
   await pad(9);assert.equal(await p.innerText('#title'),'Before the Rains');await pad(1);
   await pad(2);await ready('add334');await pad(1);
   for(let i=0;i<6;i++){
     await enter('plan33');
     if(i===0){
       assert.ok(await id('flow33').isDisabled());
       await enter('add338');await enter('cover33');
       await enter('chart33');await enter('plan33');
       assert.equal(await id('cover33').getAttribute('aria-pressed'),'true');
     }
     if(i===3){
       await enter('pump33');await enter('pan33');
       assert.ok(!await id('flow33').isDisabled());
       await enter('pan33');await enter('pump33');
     }
     await enter('flow33');await enter('speed33');
     if(i<5){
       await ready('next33');
       if(i===1){await p.reload();await ready('next33');assert.equal(await p.innerText('#cash'),'30')}
       await enter('next33');
     }
   }
   await ready('back');assert.match(await p.innerText('#copy'),/No pump/);
   assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).log.length,key),6);
   assert.deepEqual(errors,[]);
   console.log('PASS web entry, damaged save, simulated pad pause and planner, keyboard, forecast return, week reload and No pump');
 }finally{await browser.close()}
})();
