'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public'),origin='https://sunbird.test';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
 try{
   const p=await browser.newPage({viewport:{width:1366,height:768}});
   const errors=[],key='wga.safari.relay.v1.practice';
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



   await p.goto(origin+'/games/safari-tycoon/index.html#relay');
   await ready('plan52');await pad(9);assert.equal(await p.innerText('#title'),'Ranger Relay');await pad(1);
   await pad(2);await ready('crew52-00');assert.ok(await id('send52').isDisabled());
   await enter('back');await enter('log52');assert.match(await p.innerText('#copy'),/Zebras · Trail \/ Trail/);
   await enter('back');
   for(const [j,[west,east]] of [[2,1],[1,0],[0,2]].entries()){
     await enter('plan52');await enter('crew52-0'+west);await enter('crew52-1'+east);await enter('send52');
     for(const bank of [[1],[0],[1,0]][j]){
       await enter('fast52');await ready('call52-0');await enter('call52-'+bank);
     }
     await enter('fast52');
     if(j!==2){await ready('next52');await enter('next52')}
   }
   await ready('back');assert.equal(await p.innerText('#cash'),'1,570');
   await p.reload();await ready('reset52');await enter('log52');
   assert.match(await p.innerText('#title'),/River Marshal/);
   assert.match(await p.innerText('#copy'),/★ Fair rotation/);
   await enter('back');await enter('reset52');await enter('restart52');
   await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw new DOMException('Quota','QuotaExceededError')}});
   await enter('pause');assert.match(await p.innerText('#copy'),/Storage unavailable/);
   assert.deepEqual(errors,[]);
   console.log('PASS 5.2 web, corrupt checkpoint recovery, simulated controller, keyboard, advance roster, 4 calls, alternative rotation, cash and report reload, storage warning');
 }finally{await browser.close()}
})();
