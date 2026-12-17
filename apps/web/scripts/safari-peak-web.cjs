'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public'),origin='https://sunbird.test';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
 try{
   const p=await browser.newPage({viewport:{width:1366,height:768}});
   const errors=[],key='wga.safari.peak.v1.practice';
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




   await p.goto(origin+'/games/safari-tycoon/index.html#peak');
   await ready('plan53');await pad(9);assert.equal(await p.innerText('#title'),'Peak Passage');await pad(1);
   await pad(2);await ready('seat53-4');assert.ok(await id('start53').isDisabled());await enter('back');
   await p.evaluate(()=>{
     // Reproduce a transparent readback on the first shutter frame.
     const draw=CanvasRenderingContext2D.prototype.drawImage;
     window.emptyFrames=0;
     CanvasRenderingContext2D.prototype.drawImage=function(layer,...args){
       if(layer.id==='wild'&&this.canvas.width===640&&window.emptyFrames++===0)return;
       return draw.call(this,layer,...args);
     };
     const set=Storage.prototype.setItem;
     Storage.prototype.setItem=function(k,v){
       if(k.includes('safari.peak.')&&v.length>3000)throw new DOMException('Limited','QuotaExceededError');
       return set.call(this,k,v);
     };
   });
   for(let j=0;j<3;j++){
     await enter('plan53');await enter('seat53-8');await enter('site53-0');await enter('start53');
     await enter('fast53');await ready('jeep53');await enter('jeep53');await enter(j===2?'ridge53':'park53');
     if(!j){
       await p.waitForSelector('[data-do=snap53]:enabled',{timeout:65000});
       await enter('snap53');
       await p.waitForFunction(()=>document.querySelector('[data-do=snap53]')?.textContent.includes('Portrait'));
       assert.ok(await p.evaluate(()=>window.emptyFrames>=2));
       await enter('pause');assert.match(await p.innerText('#copy'),/saved without photos/);
       await p.reload();await ready('fast53');
       assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).photo,key),'');
     }
     await enter('fast53');
     if(j<2){await ready('next53');await enter('next53')}
   }
   await ready('back');assert.equal(await p.innerText('#cash'),'1,782');
   await p.reload();await ready('redo53');await enter('log53');
   assert.match(await p.innerText('#title'),/Migration Host/);
   await enter('back');
   await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw new DOMException('Quota','QuotaExceededError')}});
   await enter('pause');assert.match(await p.innerText('#copy'),/Storage unavailable/);
   assert.deepEqual(errors,[]);
   console.log('PASS 5.3 web, damaged checkpoint recovery, simulated controller, keyboard, 24 guests, 212 net, empty-frame retry, photo quota fallback, award reload, unavailable storage warning');
 }finally{await browser.close()}
})();
