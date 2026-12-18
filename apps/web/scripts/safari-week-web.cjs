'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public'),origin='https://sunbird.test';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
 try{
   const p=await browser.newPage({viewport:{width:1366,height:768}});
   const errors=[],key='wga.safari.week.v1.practice';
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





   await p.goto(origin+'/games/safari-tycoon/index.html#week');
   await ready('plan54');await pad(9);assert.equal(await p.innerText('#title'),'Migration Week');await pad(1);
   await pad(2);await ready('tour54-0');await enter('tour54-1');await enter('go54');
   await enter('fast54');await ready('call54');await enter('call54');await enter('reply54-0');await enter('fast54');
   await ready('next54');await p.reload();await ready('next54');
   await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw new DOMException('Quota','QuotaExceededError')}});
   await enter('pause');assert.match(await p.innerText('#copy'),/Storage unavailable/);
   // Stress the largest reports at full browser text size, separate from full campaign runs.
   await p.addInitScript(key=>{
     const base={health:92,span:2,cash:1962,served:36};
     const log=[2,0,2,1,0,2,0].map(response=>({response,tour:1}));
     if(innerWidth===320)log[3].response=0;
     localStorage.setItem(key,JSON.stringify({active:true,stage:'review',week:1,base,health:92,opening:1962,
      projects:0,record:null,best:null,visitors:0,tour:-1,response:-1,log,u:1}));
   },key);
   async function check(){
     const metrics=await p.evaluate(()=>Array.from(document.querySelectorAll('#choices button'),b=>{
       const {left,top,width,height,bottom,right}=b.getBoundingClientRect();
       return [b.dataset.do,width,height,left,top,right,bottom,b.contains(document.elementFromPoint(left+width/2,top+height/2))];
     }));
     console.log(p.viewportSize().width,metrics.map(a=>a[0]+' '+a[6]).join(', '));
     for(const [,w,h,x,y,r,b,hit] of metrics)assert.ok(w>=40&&h>=40&&x>=0&&y>=0&&r<=p.viewportSize().width+1&&b<=p.viewportSize().height+1&&hit);
   }
   for(const [width,height] of [[844,390],[320,568],[390,844],[1366,768]]){
     await p.setViewportSize({width,height});await p.reload();await ready('log54');await enter('log54');await check();
     if(width!==320){await enter('free54');await check();await enter('keep54');await ready('plan54');await enter('pause');await check()}
   }
   assert.deepEqual(errors,[]);
   console.log('PASS 5.4 web, simulated controller, keyboard, corrupt save, unavailable storage, layout fixtures and carry forward');
 }finally{await browser.close()}
})();
