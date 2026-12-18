'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public'),origin='https://sunbird.test';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
 try{
   const p=await browser.newPage({viewport:{width:1366,height:768}});
   const errors=[],key='wga.safari.dawn.v1.practice';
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
       if(k.startsWith('wga.safari.dawn.')&&v.length>2000)throw new DOMException('Limited storage','QuotaExceededError');
       return write.call(this,k,v);
     };
     const start=OscillatorNode.prototype.start;
     window.pulses=[];
     OscillatorNode.prototype.start=function(t){if(this.frequency.value===784||this.frequency.value===523)window.pulses.push(this.frequency.value);return start.call(this,t)};
   });
   await p.goto(origin+'/games/safari-tycoon/index.html#dawn');
   await ready('radio44');await pad(9);assert.equal(await p.innerText('#title'),'Dawn Crossing');await pad(1);
   await pad(2);await ready('site44-0');
   await id('back').focus();await pad(15);assert.equal(await p.evaluate(()=>document.activeElement.dataset.do),'repeat44');
   await p.evaluate(()=>window.pulses=[]);await pad(0);
   const pattern=await p.innerText('.alert44 strong');
   assert.deepEqual(await p.evaluate(()=>window.pulses),pattern.split(' · ').map(x=>x==='long'?523:784));
   await enter('back');await enter('pause');await enter('sound');await enter('back');
   await p.evaluate(()=>window.pulses=[]);
   for(let j=0;j<3;j++){
     await enter('radio44');
     const pattern=await p.innerText('.alert44 strong');
     const site=await p.evaluate(w=>[...document.querySelectorAll('[data-do^=site44-]')].findIndex(b=>b.ariaLabel.endsWith(w)),pattern);
     await enter('site44-'+site);
     await enter('light44-2');await enter('tour44-2');await enter('hold44');await enter('fast44');
     if(j===2){
       await p.waitForSelector('[data-do=snap44]:enabled',{timeout:90000});await enter('snap44');
       await p.waitForSelector('[data-do=snap44]:disabled');
     }
     await p.waitForSelector('[data-do=open44].gold',{timeout:90000});await enter('open44');
     if(j<2)await enter('next44');
   }
   assert.deepEqual(await p.evaluate(()=>window.pulses),[]);
   assert.match(await p.innerText('#copy'),/Progress saved without the photo/);
   await p.reload();await ready('reset44');await enter('book44');assert.match(await p.innerText('#title'),/Dawn Guardian/);
   assert.match(await p.innerText('#copy'),/9\/21 guests/);assert.equal(await id('photo44').count(),0);
   assert.deepEqual(errors,[]);
   console.log('PASS web damaged save, simulated pad, pulse timing code, keyboard, mute, 9 guests, low storage, completion reload');
 }finally{await browser.close()}
})();
