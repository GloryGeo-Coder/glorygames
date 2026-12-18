'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public'),origin='https://sunbird.test';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
 try{
   const p=await browser.newPage({viewport:{width:1366,height:768}});
   const errors=[],key='wga.safari.trap.v1.practice';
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

   await p.addInitScript(()=>{
     const write=Storage.prototype.setItem;
     Storage.prototype.setItem=function(k,v){
       if(k.startsWith('wga.safari.trap.')&&v.length>2000)throw new DOMException('Limited storage','QuotaExceededError');
       return write.call(this,k,v);
     };
   });
   await p.goto(origin+'/games/safari-tycoon/index.html#trap');
   await ready('deploy43');await pad(9);assert.equal(await p.innerText('#title'),'Eyes in the Dark');await pad(1);
   await pad(2);await ready('site43-0');
   await id('back').focus();await pad(15);assert.equal(await p.evaluate(()=>document.activeElement.dataset.do),'site43-0');
   await pad(0);assert.equal(await id('site43-0').getAttribute('aria-pressed'),'true');
   for(let j=0;j<3;j++){
     if(j)await enter('deploy43');
     const clue=await p.innerText('#copy');
     const site=['sails','water','veranda'].findIndex(x=>clue.includes(x));
     await enter('site43-'+site);await enter('height43-'+(j?1:0));await enter('arm43');await enter('fast43');
     await ready('pick43-0');assert.equal(await p.locator('.plate43').count(),1);
     if(j===0){
       await p.reload();await ready('id43');await enter('id43');
       assert.equal(await p.locator('.plate43').count(),0);assert.match(await p.innerText('#copy'),/tufts/);
     }
     await enter('pick43-'+j);
     if(j<2){await ready('next43');await enter('next43')}
   }
   assert.match(await p.innerText('#copy'),/Only progress/);
   await p.reload();await ready('reset43');await enter('book43');assert.equal(await p.innerText('#title'),'Night Tracker');
   await enter('photo43-2');assert.match(await p.innerText('#copy'),/rosettes/);
   assert.deepEqual(errors,[]);
   console.log('PASS web startup, damaged save, simulated controller pause, placement and disabled control skip, keyboard survey, low quota and progress-only reload');
 }finally{await browser.close()}
})();
