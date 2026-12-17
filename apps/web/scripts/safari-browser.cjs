const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('path'),fs=require('fs'),assert=require('assert/strict');
const root=path.resolve(__dirname,'../public'),out=process.env.SHOTS||'.';
async function test(browser,width,height){
 const mobile=width<1000,ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
 const errors=[];
 await ctx.route('**/*',route=>{
   if(process.env.STANDALONE && route.request().url()===process.env.STANDALONE)return route.continue();
   const u=new URL(route.request().url()),file=path.resolve(root,'.'+u.pathname);
   if(u.origin!=='https://sunbird.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
   return route.fulfill({path:file});
 });
 let p;
 async function open(){
   if(p)await p.close();
   p=await ctx.newPage();p.setDefaultTimeout(35000);
   p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
   p.on('console',m=>{if(m.type()==='error'){const detail=m.text().slice(0,250);errors.push(detail);console.log(detail)}});
   await p.goto(process.env.STANDALONE || 'https://sunbird.test/games/safari-tycoon/index.html');
   await p.waitForSelector('#loading',{state:'hidden'});
 }
 const shot=async tag=>{await p.waitForTimeout(350);await p.screenshot({path:path.join(out,'sunbird-'+width+'-'+tag+'.jpg'),quality:91})};
 const hit=async id=>{
   const l=p.locator('[data-do="'+id+'"]:visible').last();
   await l[mobile?'tap':'click']();
 };
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wga.safari.quiet-crossing.v1')));
 // Check actual rendered joint transforms over several frames, including
 // movement after resuming. Consumer-facing tests never modify game state.
 const movement=async names=>{
   const poses=await p.evaluate(async names=>{
     const scene=BABYLON.Engine.LastCreatedScene;
     const samples=names.map(()=>new Set());
     for(let i=0;i<10;i++){
       await new Promise(requestAnimationFrame);
       names.forEach((name,j)=>{
         const mesh=scene.getMeshByName(name);
         if(!mesh||!mesh.isEnabled())throw Error('inactive '+name);
         const matrix=Array.from(mesh.getWorldMatrix().m);
         if(!matrix.every(Number.isFinite))throw Error('bad pose '+name);
         samples[j].add(matrix.map(x=>x.toFixed(5)).join());
       });
     }
     return samples.map(s=>s.size);
   },names);
   poses.forEach((n,i)=>assert.ok(n>1,names[i]+' did not animate'));
 };
 try{
   if(process.env.WEEK)return await require('./safari-week.cjs')({open,hit,shot,page:()=>p,width,height,errors,movement,campaign:!!process.env.PEAK});
   if(process.env.PEAK)return await require('./safari-peak.cjs')({open,hit,shot,page:()=>p,width,height,errors,movement,campaign:!!process.env.RELAY});
   if(process.env.RELAY)return await require('./safari-relay.cjs')({open,hit,shot,page:()=>p,width,height,errors,movement,campaign:!!process.env.VALLEY});
   if(process.env.VALLEY)return await require('./safari-valley.cjs')({open,hit,shot,page:()=>p,width,height,errors,movement,campaign:!!process.env.DAWN});
   if(process.env.DAWN)return await require('./safari-dawn.cjs')({open,hit,shot,page:()=>p,width,height,errors,movement,campaign:!!process.env.TRAP});
   if(process.env.TRAP)return await require('./safari-trap.cjs')({open,hit,shot,page:()=>p,width,height,errors,movement,campaign:!!process.env.LISTEN});
   if(process.env.LISTEN)return await require('./safari-listen.cjs')({open,hit,shot,page:()=>p,width,height,errors,movement,campaign:!!process.env.NIGHT});
   if(process.env.NIGHT)return await require('./safari-night.cjs')({open,hit,shot,page:()=>p,width,height,errors,movement,campaign:!!process.env.GATE});
   if(process.env.GATE)return await require('./safari-gate.cjs')({open,hit,shot,page:()=>p,width,height,errors,movement,campaign:!!process.env.SEASON});
   if(process.env.SEASON)return await require('./safari-season.cjs')({open,hit,shot,page:()=>p,width,height,errors,movement,campaign:!!process.env.LODGE});
   if(process.env.LODGE)return await require('./safari-lodge.cjs')({open,hit,shot,page:()=>p,width,height,errors,movement,campaign:!!process.env.DRY});
   if(process.env.DRY&&!process.env.DISPATCH)return await require('./safari-dry.cjs')({open,hit,shot,page:()=>p,width,height,errors,movement});
   if(process.env.DISPATCH&&!process.env.TOUR)return await require('./safari-dispatch.cjs')({open,hit,shot,page:()=>p,width,height,errors,movement});
   if(process.env.TOUR&&!process.env.CORRIDOR)return await require('./safari-tour.cjs')({open,hit,shot,page:()=>p,width,height,errors,movement});
   if(process.env.CORRIDOR&&!process.env.GRASS)return await require('./safari-corridor.cjs')({open,hit,shot,page:()=>p,width,height,errors,movement});
   if(process.env.GRASS&&!process.env.PATROL)return await require('./safari-grass.cjs')({open,hit,shot,page:()=>p,width,height,errors,movement});
   if(process.env.PATROL)return await require('./safari-patrol.cjs')({open,hit,state,shot,page:()=>p,width,height,errors,movement});
   if(process.env.WATER)return await require('./safari-water.cjs')({open,hit,state,shot,page:()=>p,width,height,errors,movement});
   if(process.env.BANK)return await require('./safari-bank.cjs')({open,hit,state,shot,page:()=>p,width,height,errors,movement});
   await open();await shot('start');
   await movement(['Ear1','Tail','Head2','ZebraNeck','ZebraTail:1','ZebraNeck:2','GiraffeNeck','GiraffeTail:1','Passenger01','GuideHead','GuestHead','BirderHead']);
   await p.evaluate(async()=>{
     const pad={connected:true,index:0,axes:[0,0],mapping:'standard',buttons:Array.from({length:16},()=>({value:0,pressed:false}))};
     Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});
     const frame=()=>new Promise(requestAnimationFrame);
     await frame();await frame();await frame();
     pad.buttons[9].pressed=true;await frame();await frame();pad.buttons[9].pressed=false;await frame();
   });
   assert.equal(await p.innerText('#title'),'Reserve paused');await hit('back');
   await hit('pause');await hit('pad');await p.locator('#padClose')[mobile?'tap':'click']();await hit('back');
   await hit('herd');await hit('watch');await shot('elephants');
   await hit('spot');await shot('zebras');
   await hit('spot');await shot('giraffes');
   await hit('leave');
   await hit('staff');await hit('spot');await shot('ranger');
   await hit('spot');await shot('birder');
   await hit('spot');await shot('truck');
   await hit('leave');await p.waitForSelector('[data-do=road]');
   await hit('road');await hit(mobile?'detour':'close');
   await p.waitForTimeout(900);await open();
   assert.equal((await state()).stage,'walk');
   await movement(mobile?['Foot01','Wheel11','Jeep']:['Foot01','Foot1-12']);
   if(mobile)await hit('speed');await p.waitForSelector('[data-do=build]');
   if(width>height)await hit('blocked');await hit('site');await hit('rotate');
   if(!mobile)await hit('site');
   await open();await shot('build');assert.equal((await state()).rot,true);
   await hit('build');await shot('tour');
   await hit('camera');
   await movement(['RollerHead','RollerTail','Head2','Ear11','GiraffeNeck','ZebraTail']);
   await p.waitForFunction(()=>document.querySelector('[data-do=snap]').textContent.includes('Shoot'));
   await shot('photo');
   await p.waitForFunction(()=>document.querySelector('[data-do=snap]').textContent.includes('Shoot'));
   await hit('snap');
   if(!await p.locator('#sheet img').count()){
     await p.waitForFunction(()=>document.querySelector('[data-do=snap]').textContent.includes('Shoot'));
     await hit('snap');
   }
   await p.waitForSelector('#sheet img');await shot('album');
   assert.equal((await state()).stamp,true);await hit('exit');
   await hit('tour');await hit('plan1');await open();
   assert.equal((await state()).day,2);
   await hit('pause');await hit('album');assert.ok(await p.locator('#sheet img').evaluate(img=>img.naturalWidth>0));await hit('back');
   await hit('tour');
   if(mobile){await hit('plan0');await hit('tour');await hit('repair')}
   await hit('plan0');
   assert.equal((await state()).day,3);
   await hit('tour');await hit('plan0');await shot('win');
   await open();assert.equal((await state()).stage,'done');
   assert.equal((await state()).cash,mobile?420:640);
   assert.equal((await state()).health,mobile?84:99);
   assert.equal((await state()).ledger.length,3);
   await hit('win');await hit('reset');await hit('restart');
   await hit('road');await hit('close');await hit('speed');await hit('build');
   await hit('tour');await hit('plan2');
   assert.equal((await state()).day,1);assert.equal(await p.innerText('#title'),'Rethink today’s plan');
   await hit('tour');await hit('plan0');assert.equal((await state()).day,2);
   assert.deepEqual(errors,[]);
   console.log('PASS',width,height,mobile?'detour':'dawn closure','crossing resume, build, journal photo after reload, ledger, completion, retry');
 }catch(e){console.log('FAIL',width,e.stack.slice(0,540));await shot('failed');process.exitCode=1}
 finally{await ctx.close()}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
 try{for(const [w,h] of [[1366,768],[390,844],[844,390],[320,568]])if(!process.env.WIDTH||process.env.WIDTH.includes(w))await test(b,w,h)}
 finally{await b.close()}
})();
