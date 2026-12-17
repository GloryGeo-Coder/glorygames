'use strict';
// Final visitor-request route, fresh local practice profiles at every viewport.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),path=require('node:path');
async function visit(b,width,height){
 const mobile=width<1000,ctx=await b.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
 const errors=[];
 try{
   let p;
   const open=async()=>{
     if(p)await p.close();
     p=await ctx.newPage();
     p.on('pageerror',e=>errors.push(e.message));
     await p.goto(process.env.STANDALONE);
     await p.waitForSelector('#loading',{state:'hidden',timeout:35000});
   };
   const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wga.safari.tour.v1.practice')));
   const hit=id=>p.locator('[data-do="'+id+'"]:visible').last()[mobile?'tap':'click']();
   const see=id=>p.waitForSelector('[data-do="'+id+'"]:visible',{timeout:45000});
   const shot=id=>p.screenshot({path:path.join(process.env.SHOTS,'bookings-'+width+'-'+id+'.jpg'),quality:90});
   await open();
   for(const [j,target] of ['Impalas','Zebras','Elephants'].entries()){
     await hit('road23'+(j%2));await hit('speed23');await see('stop23');
     assert.match(await p.innerText('#task'),new RegExp(target));
     await hit('stop23');await hit('auto23');await hit('speed23');
     await p.waitForFunction(()=>!!JSON.parse(localStorage.getItem('wga.safari.tour.v1.practice')).trip.image);
     await shot(j);await see('go23');await hit('go23');await hit('speed23');
     if(j<2){
       await see('next23');
       if(!j){
         const result=await state();await open();await see('next23');
         assert.deepEqual(await state(),result);
       }
       await hit('next23');
     }
   }
   await see('photo230');await shot('book');
   assert.deepEqual(await p.locator('#copy img').evaluateAll(els=>els.map(e=>e.alt)),['Impalas','Zebras','Elephants']);
   await hit('back');assert.equal(await p.innerText('#cash'),'905');
   const final=await state();await open();await see('reset23');assert.deepEqual(await state(),final);
   assert.deepEqual(errors,[]);
   console.log('PASS',width,height,'requested routes, three distinct subjects, first and final tour resumes, all bonuses');
 }finally{await ctx.close()}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
 try{for(const [w,h] of [[1366,768],[390,844],[844,390],[320,568]])if(!process.env.WIDTH||process.env.WIDTH.includes(w))await visit(b,w,h)}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
