'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public'),origin='https://sunbird.test';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
 try{
   const p=await browser.newPage({viewport:{width:1366,height:768}});
   const errors=[],key='wga.safari.listen.v1.practice';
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
     const Audio=window.AudioContext;
     window.AudioContext=class extends Audio{
       createStereoPanner(){
         const out=super.createStereoPanner(),meter=this.createAnalyser();
         out.connect(meter);meter.fftSize=2048;
         window.signals.push({out,meter});return out;
       }
     };
     window.signals=[];
   });
   await p.goto(origin+'/games/safari-tycoon/index.html#listen');
   await ready('scan42');await pad(9);assert.equal(await p.innerText('#title'),'The Listening Post');await pad(1);
   await pad(2);await ready('mic42-0');
   assert.ok(await id('mark42').isDisabled());
   await id('back').focus();await pad(15);assert.equal(await p.evaluate(()=>document.activeElement.dataset.do),'ref42');
   await pad(0);
   const codes=[];
   for(let n=0;n<3;n++){
     await enter('mic42-'+n);
     const m=await p.evaluate(async()=>{
       const {meter,out}=window.signals.at(-1);
       const data=new Float32Array(meter.fftSize);
       let peak=0;
       for(let i=0;i<30;i++){
         await new Promise(ok=>setTimeout(ok,30));
         meter.getFloatTimeDomainData(data);
         peak=Math.max(peak,...data);
       }
       return [out.pan.value,peak,document.querySelector('.signal42').lastChild.textContent];
     });
     assert.ok(m[1]>.002&&m[1]<.5,'rendered audio '+m);assert.equal(Math.sign(m[0]),n-1);
     codes.push(m[2]);
   }
   assert.equal(new Set(codes).size,3);
   await enter('back');await enter('pause');await enter('sound');await enter('back');
   const count=await p.evaluate(()=>window.signals.length);
   for(let i=0;i<3;i++){
     await enter('scan42');assert.match(await p.innerText('#kind'),/visual mode/i);
     for(let n=0;n<3;n++){
       await enter('mic42-'+n);
       if(await p.evaluate(()=>document.querySelector('.signal42').lastChild.textContent===document.querySelector('[data-do=ref42] span:last-child').textContent))break;
     }
     await enter('mark42');await enter('quiet42');await enter('split42');
     if(i)await enter('brief42');
     if(i===2)await enter('detour42');
     await enter('go42');await enter('fast42');
     if(i<2){await ready('next42');await enter('next42')}
   }
   await ready('back');assert.match(await p.innerText('#copy'),/Quiet host.*Keen ears/);
   assert.equal(await p.evaluate(()=>window.signals.length),count);
   await p.reload();await ready('reset42');await enter('book42');
   assert.equal(await p.innerText('#title'),'Night Listener');assert.deepEqual(errors,[]);
   console.log('PASS web startup, damaged save, simulated pad, disabled skip, three distinct call patterns, rendered audio, stereo positions, muted keyboard playthrough and reward reload');
 }finally{await browser.close()}
})();
