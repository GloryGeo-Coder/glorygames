'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public');
const base='https://orb.test/games/neon-orb-defender/';
async function run(browser,width,height){
  const mobile=width<1000;
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(90000);
  await page.route('**/*',route=>{
    const u=new URL(route.request().url()),file=path.resolve(root,'.'+u.pathname);
    if(u.origin!=='https://orb.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
    if(u.pathname.endsWith('/game.js')){
      // Read gameplay state without injecting actions or changing the simulation.
      const body=fs.readFileSync(file,'utf8').replace('resize();prepare(0);',`
        window.observe=()=>({active:active(),paused:state.paused,x:state.player.x,
          aim:state.keys.aim,shots:state.bullets.map(b=>[b.vx,b.vy]),
          emp:state.player.empCd,jump:state.player.jumps,dash:state.player.dashCd,
          fire:!!state.keys.shoot,level:state.levelTime});
        resize();prepare(0);`);
      return route.fulfill({contentType:'text/javascript',body});
    }
    if(file.endsWith('.mjs'))return route.fulfill({path:file,contentType:'text/javascript'});
    return route.fulfill({path:file});
  });
  await page.addInitScript(raw=>{
    const pad={id:'Simulated Bluetooth pad',index:1,connected:true,mapping:raw?'':'standard',axes:[0,0,0,0],
      buttons:Array.from({length:16},()=>({pressed:false,value:0}))};
    Object.defineProperty(navigator,'getGamepads',{value:()=>[null,pad]});
    window.send=(button=-1,x=0,y=0,look=0,vertical=0,connected=true)=>{
      pad.connected=connected;pad.axes=[x,y,look,vertical];
      pad.buttons.forEach((b,i)=>{b.pressed=[].concat(button).includes(i);b.value=Number(b.pressed)});
    };
  },width===320);
  const hit=selector=>page.locator(selector)[mobile?'tap':'click']();
  const input=(...args)=>page.evaluate(async args=>{
    send(...args);
    for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);
    return observe();
  },args);
  const tap=async key=>{await input(key);return input()};
  try {
    await page.goto(base+'index.html?scores=0');
    await page.waitForSelector('#startBtn');
    await input();
    await hit('#autoFire');
    await hit('.padSetup');
    assert.match(await page.innerText('#padStatus'),/ready/);
    assert.ok(await page.locator('#padPanel').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await hit('#padSensitivity');
    assert.match(await page.innerText('#padSensitivity'),/Quick/);
    if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'orb-setup-'+width+'.png')});
    await tap(9);
    assert.ok((await tap(0)).active);
    const raw=width===320;
    const aim=raw?[4,.29,0]:[-1,0,0,.29,0];
    assert.equal((await input(...aim)).aim,0);
    await tap(9);
    await hit('.padSetup');
    await hit('#padSensitivity');
    await tap(9);
    await tap(9);
    assert.equal((await input(...aim)).aim,undefined);
    const pose=raw?[[4,2],.8,-.8]:[7,-1,0,.8,-.8];
    const shot=await input(...pose);
    assert.ok(shot.fire && Math.abs(shot.aim+Math.PI/4)<.01);
    assert.ok(shot.shots.some(([x,y])=>x>0&&Math.abs(x+y)<1));
    if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'orb-aim-'+width+'.png')});
    const sustained=await page.evaluate(async()=>{
      const start=observe().level;
      while(observe().level-start<.24&&observe().active)await new Promise(requestAnimationFrame);
      return observe();
    });
    assert.ok(sustained.fire&&sustained.shots.length>=2);
    assert.ok(!(await input()).fire);
    assert.ok((await input(0)).jump);
    await input();
    assert.ok((await input(1)).dash>0);
    assert.ok((await input(3)).emp>0);
    await input(2);
    assert.ok((await input(-1,0,0,0,0,false)).paused);
    assert.ok(!(await input(2)).active);
    await input();
    assert.ok((await tap(9)).active);
    await hit('#jumpBtn');
    assert.ok((await input()).jump>0);
    await tap(9);
    const savedTime=(await input()).level;
    await page.reload();
    await input();
    await hit('.padSetup');
    assert.match(await page.innerText('#padSensitivity'),/Gentle/);
    await tap(9);
    const resumed=await tap(0);
    assert.ok(resumed.active&&resumed.level>=savedTime-.01&&!resumed.fire);
    assert.deepEqual(errors,[]);
    console.log('PASS',width,height);
  }catch(e){
    console.log('FAIL',width,e.stack.slice(0,450),errors.slice(0,2),await page.evaluate(()=>[window.observe?.(),document.activeElement.id]).catch(()=>null));
    process.exitCode=1;
  }finally{await page.close()}
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN});
  try{
    for(const [w,h] of [[1366,768],[390,844],[844,390],[320,568]])await run(browser,w,h);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
