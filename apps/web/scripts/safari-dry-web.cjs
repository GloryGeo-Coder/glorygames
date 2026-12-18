'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const root=path.resolve(__dirname,'../public'),origin='https://sunbird.test';
async function play(browser,width,height){
 const mobile=width<1000;
 const ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
 const errors=[],key='wga.safari.dry.v1.practice';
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
   const shot=tag=>p.screenshot({path:path.join(process.env.SHOTS,'dry-'+width+'-'+tag+'.jpg'),quality:92});
   const ready=async k=>{
     await p.waitForSelector('#loading',{state:'hidden',timeout:40000});
     await id(k).waitFor({timeout:60000});
     await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
   };
   await p.goto(mobile?process.env.STANDALONE:origin+'/games/safari-tycoon/index.html#dry');
   await ready('inspect31');await shot('arrival');
   if(!mobile){await pad(9);assert.equal(await p.innerText('#title'),'The Last Drop');await pad(1)}
   for(let j=0;j<3;j++){
     await hit('inspect31');await hit('pipe31'+[1,0,2][j]);await hit('valve31');
     await hit('up31');await hit('down31');
     for(let i=0;i<[2,4,3][j];i++)await hit('up31');
     if(j===1)await shot('pressure');
     await hit('lock31');await hit('order31');await hit('kit311');
     if(j===0){
       await hit('fill312');await hit('back');await hit('order31');assert.equal((await read()).source,2);
       await hit('fill310');
     }else await hit('fill311');
     if(j===2)await shot('bill');
     await hit('deliver31');
     if(j===2){
       await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).u>.42,key,{timeout:60000});
       await hit('pause');const cp=await read();assert.equal(cp.stage,'water');
       await p.reload();await ready('speed31');assert.ok((await read()).u>=cp.u);await shot('crossing');
     }
     await hit('speed31');
     if(j<2){await ready('next31');await hit('next31')}
   }
   await ready('back');assert.match(await p.innerText('#copy'),/Watertight earned/);await hit('back');
   await p.reload();await ready('reset31');await shot('final');
   assert.equal(await p.innerText('#cash'),'20');
   const scene=await p.evaluate(()=>BABYLON.Engine.LastCreatedScene.transformNodes
     .filter(n=>/^(herd|GiraffeRig|ImpalaRig|ZebraRig|CraneRig|OstrichRig|HornbillRig)\d+$/.test(n.name)&&n.isEnabled())
     .map(n=>[n.name,n.position.z]));
   assert.equal(scene.length,30);
   assert.ok(scene.filter(([n])=>n.startsWith('herd')).every(([,z])=>z>300));
   if(!mobile){
     // Seed after pagehide, which otherwise restores the last good save.
     await p.addInitScript(k=>localStorage.setItem(k,'{bad'),key);
     await p.reload();await ready('inspect31');assert.equal(await p.innerText('#cash'),'165');
   }
   assert.deepEqual(errors,[]);
   console.log('PASS',width,height,mobile?'touch export':'web keyboard, simulated pad pause and corrupt save recovery','sealed joints, 20 remaining, 30 animals, crossing and award reload');
 }finally{await ctx.close()}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
 try{for(const [w,h] of [[1366,768],[390,844],[844,390],[320,568]])if(!process.env.WIDTH||process.env.WIDTH.split(',').includes(String(w)))await play(b,w,h)}
 finally{await b.close()}
})();
