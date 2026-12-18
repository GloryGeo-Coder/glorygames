'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public'),origin='https://sunbird.test';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
 try{
   const p=await browser.newPage({viewport:{width:1366,height:768}});
   const errors=[],key='wga.safari.valley.v1.practice';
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


   await p.goto(origin+'/games/safari-tycoon/index.html#valley');
   await ready('map51');await pad(9);assert.equal(await p.innerText('#title'),'Valley Link');await pad(1);
   await pad(2);await ready('tile51-0');
   assert.ok(await id('build51').isDisabled());
   for(const i of [0,0,1,1,2])await enter('tile51-'+i);
   await enter('build51');await enter('send51');await enter('fast51');
   await ready('radio51');await enter('radio51');await enter('park51');
   await enter('fast51');await p.waitForSelector('[data-do=clear51].gold',{timeout:90000});
   await enter('clear51');await ready('back');
   assert.equal(await p.innerText('#cash'),'1,360');
   await p.reload();await ready('reset51');await enter('book51');
   assert.match(await p.innerText('#title'),/Valley Pathfinder/);
   assert.match(await p.innerText('#copy'),/Patient guide/);
   assert.deepEqual(errors,[]);
   console.log('PASS 5.1 web, corrupt checkpoint recovery, simulated controller, keyboard, timber plus parking, reward and balance after reload');
 }finally{await browser.close()}
})();
