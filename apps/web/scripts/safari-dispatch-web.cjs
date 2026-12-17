'use strict';
// Run the final build at normal browser timing, using the in-game speed switch.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const root=path.resolve(__dirname,'../public'),origin='https://sunbird.test';
async function play(browser,width,height){
 const mobile=width<1000;
 const ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
 const errors=[],key='wga.safari.dispatch.v1.practice';
 try{
   const p=await ctx.newPage();
   p.on('pageerror',e=>errors.push(e.message));
   if(!mobile){
     await p.route('**/*',route=>{
       const u=new URL(route.request().url()),file=path.resolve(root,'.'+u.pathname);
       if(u.origin!==origin||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
       return route.fulfill({path:file});
     });
     await p.addInitScript(()=>{
       window.testPad={id:'Standard',connected:true,index:0,axes:[0,0],mapping:'standard',buttons:Array.from({length:16},()=>({value:0,pressed:false}))};
       Object.defineProperty(navigator,'getGamepads',{value:()=>[window.testPad]});
     });
   }
   const pad=i=>p.evaluate(async i=>{
     const next=()=>new Promise(requestAnimationFrame),button=window.testPad.buttons[i];
     await next();await next();button.pressed=true;await next();await next();button.pressed=false;await next();await next();
   },i);
   const id=k=>p.locator('[data-do="'+k+'"]:visible').last();
   const hit=k=>mobile?id(k).tap():id(k).press('Enter');
   const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
   const shot=tag=>p.screenshot({path:path.join(process.env.SHOTS,'dispatch-'+width+'-'+tag+'.jpg'),quality:92});
   const load=()=>p.waitForSelector('#loading',{state:'hidden',timeout:35000});
   await p.goto(mobile?process.env.STANDALONE:origin+'/games/safari-tycoon/index.html#dispatch');
   await load();await shot('arrival');
   if(!mobile){await pad(9);assert.equal(await p.innerText('#title'),'Two on the Radio');await pad(1)}
   for(let j=0;j<3;j++){
     if(!mobile){await id('board24').focus();await pad(0)}else await hit('board24');
     const pair=[[0,2],[2,0],[1,3]][j];
     for(let i=0;i<2;i++)await hit('slot24'+i+pair[i]);
     if(!j)await shot('schedule');
     await hit('depart24');await hit('speed24');await id('send240').waitFor({timeout:60000});
     assert.equal((await read()).stage,'radio');
     const buttons=await p.evaluate(()=>[...document.querySelectorAll('#bar button')].map(n=>{
       const a=n.getBoundingClientRect();return [n.innerText,a.left>=0&&a.right<=innerWidth+1&&a.width>=40&&a.height>=40&&a.bottom<=innerHeight+1&&n.contains(document.elementFromPoint(a.x+a.width/2,a.y+a.height/2))];
     }));
     assert.ok(buttons.every(b=>b[1]));assert.match(buttons[0][0],/River Bend/);assert.match(buttons[1][0],/Grassland Loop/);
     await shot('call'+j);
     await hit('send24'+[1,0,0][j]);await hit('speed24');
     await p.waitForFunction(()=>document.body.dataset.run==='home',null,{timeout:60000});
     if(j===2){await hit('pause');const cp=await read();await p.reload();await load();assert.equal((await read()).stage,'home');assert.ok((await read()).u>=cp.u)}
     await hit('speed24');if(j<2)await hit('next24');
   }
   await id('back').waitFor();assert.match(await p.innerText('#copy'),/Perfect Timing earned/);await shot('log');
   await hit('back');const result=await read();assert.equal(await p.innerText('#cash'),'1,535');
   await p.reload();await load();await id('reset24').waitFor();assert.deepEqual(await read(),result);
   if(!mobile){
     await p.addInitScript(k=>localStorage.setItem(k,'{'),key);await p.reload();await load();await hit('pause');
     assert.equal((await read()).stage,'plan');
   }
   assert.deepEqual(errors,[]);
   console.log('PASS',width,height,mobile?'touch standalone':'web keyboard, simulated Start/B/A and damaged-save recovery','full bonus, radio labels and targets, return journey and finished log after reload');
 }finally{await ctx.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
 try{for(const [w,h] of [[1366,768],[390,844],[844,390],[320,568]])if(!process.env.WIDTH||process.env.WIDTH.includes(w))await play(browser,w,h)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
