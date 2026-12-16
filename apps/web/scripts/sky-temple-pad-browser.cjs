'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public');
const base='https://temple.test/games/sky-temple-3d-rise-of-the-relic-master/preview3d/';
async function run(browser,width,height,world){
  const mobile=width<1000;
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(90000);
  await page.route('**/*',route=>{
    const u=new URL(route.request().url()),file=path.resolve(root,'.'+u.pathname);
    if(u.origin!=='https://temple.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
    if(u.pathname.endsWith('/game.js')){
      // Observe the real module. Step its controller and simulation at 60Hz for bridge traversal.
      const body=fs.readFileSync(file,'utf8').replace('installInputs();',`
        window.observe=()=>({mode:currentMode,x:hero.x,y:hero.y,h:hero.h,v:hero.vH,ground:hero.grounded,
          facing:hero.facing,yaw:cameraYaw,cooldown:launchCooldown,stick:{...templePad.stick},
          checkpoint:checkpoint.id,relics:[...relicSet],health,score});
        window.simulate=()=>{templePad.poll();if(currentMode==='playing')update(1/60)};
        installInputs();`);
      return route.fulfill({contentType:'text/javascript',body});
    }
    if(file.endsWith('.mjs'))return route.fulfill({path:file,contentType:'text/javascript'});
    return route.fulfill({path:file});
  });
  await page.addInitScript(raw=>{
    const pad={id:'Simulated Bluetooth pad',index:1,connected:true,mapping:raw?'':'standard',axes:[0,0,0,0],
      buttons:Array.from({length:16},()=>({pressed:false,value:0}))};
    Object.defineProperty(navigator,'getGamepads',{value:()=>[null,pad]});
    window.send=(button=-1,x=0,y=0,look=0,connected=true)=>{
      pad.connected=connected;pad.axes=[x,y,look,0];
      pad.buttons.forEach((b,i)=>{b.pressed=i===button;b.value=Number(b.pressed)});
    };
  },mobile);
  const hit=selector=>page.locator(selector)[mobile?'tap':'click']();
  const input=(...args)=>page.evaluate(async args=>{
    send(...args);
    for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);
    return observe();
  },args);
  const tap=async key=>{await input(key);return input()};
  const ready=async()=>{
    await page.waitForFunction(()=>window.observe&&['menu','error'].includes(observe().mode));
    assert.equal((await input()).mode,'menu');
  };
  try{
    await page.goto(base+(world==='garden'?'':world+'/')+'index.html?scores=0',{waitUntil:'domcontentloaded'});
    await ready();
    await hit('.padSetup');
    assert.match(await page.innerText('#padStatus'),/ready/);
    assert.ok(await page.locator('#padPanel').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await hit('#padSensitivity');
    assert.match(await page.innerText('#padSensitivity'),/Quick/);
    await tap(9);
    const entry=await tap(0);
    assert.equal(entry.mode,'playing');
    const turn=mobile?await input(5):await input(-1,0,0,.9);
    assert.ok(turn.yaw>entry.yaw);
    await input();
    const reset=await tap(3);
    assert.equal(reset.yaw,reset.facing);
    const walk=await input(-1,.52,-.52);
    assert.ok(walk.stick.x>.5&&walk.stick.y>.5);
    assert.ok(Math.hypot(walk.x-entry.x,walk.y-entry.y)>.001);
    await input();
    const action=await page.evaluate(()=>{
      send(0);simulate();const jump=observe();
      send(2);for(let i=0;i<32;i++)simulate();const glide=observe();
      send(1);simulate();const blast=observe();send();simulate();
      return {jump,glide,blast};
    });
    assert.ok(action.jump.v>0);
    assert.ok(action.glide.stick.glide && action.glide.v>=-2.61);
    assert.ok(action.blast.cooldown>0);
    assert.equal((await tap(9)).mode,'paused');
    await hit('.padSetup');await hit('#padSensitivity');await hit('#padClose');
    assert.equal((await tap(9)).mode,'playing');
    assert.ok((await input(-1,.52)).stick.x<.3);
    assert.equal((await input(-1,0,0,0,false)).mode,'paused');
    assert.equal((await input(9)).mode,'paused');
    await input();await tap(9);
    if(world==='garden'){
      const route=await page.evaluate(()=>{
        send();for(let i=0;i<60;i++)simulate();
        const path=[];
        for(const [tx,ty] of [[-9,-13],[-8.8,-11.1],[-8,-5],[-6,-2]]){
          for(let i=0;i<180;i++){
            const {x,y,yaw}=observe(),dx=tx-x,dy=ty-y;
            if(Math.hypot(dx,dy)<.17)break;
            const a=Math.atan2(dx,dy)-yaw;
            const axis=v=>Math.sign(v)*(.24+.76*Math.pow(Math.abs(v),1/1.6));
            send(-1,axis(Math.sin(a)),axis(-Math.cos(a)));simulate();
          }
          path.push(observe());
        }
        send();simulate();return path;
      });
      const end=route.at(-1);
      assert.equal(end.checkpoint,'middle',JSON.stringify(route));
      assert.ok(end.relics.includes('relic-dawn')&&end.relics.includes('relic-wisdom'));
    }
    const before=await tap(9);
    assert.equal(before.mode,'paused');
    await page.reload({waitUntil:'domcontentloaded'});await ready();
    assert.match(await page.textContent('#padSensitivity'),/Gentle/);
    const resume=await tap(0);
    assert.equal(resume.mode,'playing');
    assert.equal(resume.checkpoint,before.checkpoint);
    assert.deepEqual(resume.relics,before.relics);
    assert.equal(resume.score,before.score);
    assert.deepEqual(errors,[]);
    console.log('PASS',world,width,height,resume.checkpoint,resume.relics);
  }catch(e){
    console.log('FAIL',world,width,e.stack.slice(0,1100),errors.slice(0,3),await page.evaluate(()=>[window.observe?.(),document.activeElement.id,document.body.innerText.slice(-145)]).catch(()=>null));
    process.exitCode=1;
  }finally{await page.close()}
}
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-webgl']});
  try{
    for(const world of ['garden','crystal','storm','solar'])for(const [w,h] of [[1366,768],[390,844],[844,390]]){
      if(process.argv[2]&&!world.match(process.argv[2])||process.argv[3]&&w!==+process.argv[3])continue;
      await run(b,w,h,world);
    }
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
