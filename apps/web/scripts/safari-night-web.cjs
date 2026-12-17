'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public'),origin='https://sunbird.test';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
 try{
   const p=await browser.newPage({viewport:{width:1366,height:768}});
   const errors=[],key='wga.safari.night.v1.practice';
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
   await p.goto(origin+'/games/safari-tycoon/index.html#night');
   await ready('find41');assert.equal(await p.innerText('#cash'),'1,135');
   await pad(9);assert.equal(await p.innerText('#title'),'Moon Tracks');await pad(1);
   await pad(2);await ready('print41-0');
   await id('print41-0').focus();await pad(0);await ready('lights41');await enter('lights41');
   assert.ok(await id('go41').isDisabled());
   await id('hood41').focus();await pad(15);
   assert.equal(await p.evaluate(()=>document.activeElement.dataset.do),'lamp41-0');
   await enter('lamp41-1');await enter('lamp41-2');await enter('go41');await ready('fast41');
   await pad(2);await ready('next41');
   await p.reload();await ready('next41');await enter('next41');
   await pad(2);await ready('print41-1');await enter('print41-1');await enter('lights41');
   await enter('lamp41-0');await enter('lamp41-0');
   assert.equal(await id('lamp41-0').locator('small').evaluate(n=>getComputedStyle(n).color),'rgb(22, 52, 83)');
   await enter('hood41');await enter('go41');
   await enter('fast41');await ready('next41');await enter('next41');
   await enter('find41');await enter('print41-2');await enter('lights41');
   for(const l of [0,2,2])await enter('lamp41-'+l);
   await enter('hood41');await enter('go41');await enter('fast41');
   await ready('back');assert.match(await p.innerText('#copy'),/Dark sky.*Sharp eyes/);
   assert.deepEqual(errors,[]);
   console.log('PASS web build, damaged save, simulated controller pause, identify, disabled control skip, speed, keyboard, reload, both bonuses');
 }finally{await browser.close()}
})();
