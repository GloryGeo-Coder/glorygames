'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public');
const base='https://brick.test/games/brick-blaster/';
async function run(browser,width,height){
  const mobile=width<1000;
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(90000);
  await page.route('**/*',route=>{
    const u=new URL(route.request().url()),file=path.resolve(root,'.'+u.pathname);
    if(u.origin!=='https://brick.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
    if(u.pathname.endsWith('/game.js')){
      // Read the real simulation, with a deterministic miss to check held-button handling.
      const body=fs.readFileSync(file,'utf8').replace('  loadMeta();',`
        window.observe=()=>({playing:isPlaying(),paused,gameOver,lives,x:paddle.x,axis:padAxis,
          stuck:balls[0]?.stuck,vx:balls[0]?.vx,gameMode,missionIndex,muted:prefs.muted});
        window.miss=()=>{balls=[];step(1/120)};
        loadMeta();`);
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
  try {
    await page.goto(base+'index.html?scores=0');
    await page.waitForSelector('#btnStart:enabled');
    await input();
    await hit('.padSetup');
    assert.match(await page.innerText('#padStatus'),/ready/);
    assert.ok(await page.locator('#padPanel').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await hit('#padSensitivity');
    assert.match(await page.innerText('#padSensitivity'),/Quick/);
    await tap(9);
    const start=await tap(0);
    assert.ok(start.playing && start.stuck);
    const quick=await input(-1,.62);
    assert.ok(quick.x>start.x && quick.axis>.6);
    const rest=await input(-1,.12);
    assert.equal(rest.axis,0);
    assert.equal((await input()).x,rest.x);
    assert.equal((await input(14)).axis,-1);
    await input();
    assert.ok((await tap(9)).paused);
    await hit('.padSetup');
    await hit('#padSensitivity');
    await page.waitForFunction(()=>document.getElementById('padSensitivity').textContent.includes('Gentle'));
    await hit('#padClose');
    await page.waitForSelector('#padPanel',{state:'hidden',timeout:3000});
    assert.ok((await tap(9)).playing);
    const gentle=await input(-1,.62);
    assert.ok(gentle.axis>0 && gentle.axis<.4);
    await input();
    assert.notEqual((await tap(3)).muted,start.muted);
    const serve=await input(0);
    assert.ok(!serve.stuck && Math.abs(serve.vx)<80);
    await page.evaluate(()=>miss());
    const held=await input(0);
    assert.ok(held.stuck && held.lives===start.lives-1);
    await input();
    assert.ok((await tap(2)).vx<0);
    assert.ok((await input(-1,.7,0,0,false)).paused);
    assert.ok((await input(9)).paused);
    await input();assert.ok((await tap(9)).playing);
    await page.evaluate(()=>miss());
    assert.ok((await tap(1)).vx>0);
    await page.evaluate(()=>miss());
    assert.ok((await input()).gameOver);
    assert.ok((await tap(0)).stuck);
    await tap(9);await hit('#btnCampaign');
    const campaign=await tap(0);
    assert.ok(campaign.playing && campaign.gameMode==='campaign' && campaign.stuck);
    assert.ok(!(await tap(0)).stuck);
    // Use a completed first-mission fixture to exercise the site's Continue Playing URL.
    await page.evaluate(()=>localStorage.setItem('gg_brick_blaster_campaign_v1',JSON.stringify({unlocked:2,stars:[2],best:[400]})));
    await page.goto(base+'index.html?resume=1');
    await page.waitForFunction(()=>window.observe?.().playing);
    await input();
    assert.equal((await input()).missionIndex,1);
    assert.match(await page.textContent('#padSensitivity'),/Gentle/);
    assert.ok((await tap(2)).vx<0);
    // Returning to ordinary controls must work even with a paired pad.
    await tap(9);
    await hit('#btnClassic');
    await hit('#btnStart');
    await page.waitForFunction(()=>observe().playing);
    if(mobile)await hit('#controlZone');
    else await page.keyboard.press('Space');
    await page.waitForFunction(()=>!observe().stuck,null,{timeout:3000});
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
