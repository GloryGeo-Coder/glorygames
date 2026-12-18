'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public'),origin='https://sunbird.test';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
 try{
   const p=await browser.newPage({viewport:{width:1366,height:768}});
   const errors=[],key='wga.safari.gate.v1.practice';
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
   await p.goto(origin+'/games/safari-tycoon/index.html#gate');
   await ready('link34');assert.equal(await p.innerText('#cash'),'75');
   await pad(9);assert.equal(await p.innerText('#title'),'The Last Gate');await pad(1);
   await pad(2);await ready('turn34-0');
   const steps=[[4,5,1,1,1,3],[0,5,9,9,10,6],[8,8,8,4,0,0,1,5,6,6,3,7,11]];
   for(let i=0;i<3;i++){
     if(i)await enter('link34');
     for(const n of steps[i])await enter('turn34-'+n);
     if(!i){
       await id('back').focus();
       await pad(15);
       assert.equal(await p.evaluate(()=>document.activeElement.dataset.do),'split34');
       await pad(0);await ready('pump34');
     }else await enter('split34');
     if(i===2){
       assert.ok(await id('open34').isDisabled());
       await enter('pump34');
     }
     await enter('open34');await enter('speed34');
     if(i<2){
       await ready('next34');
       if(i===1){await p.reload();await ready('next34');assert.equal(await p.innerText('#cash'),'75')}
       await enter('next34');
     }
   }
   await ready('back');assert.match(await p.innerText('#copy'),/Light footprint/);
   assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).log.length,key),3);
   assert.deepEqual(errors,[]);
   console.log('PASS web build, damaged save, simulated pad pause, line, disabled hint bypass and selection, keyboard, report reload and Light footprint');
 }finally{await browser.close()}
})();
