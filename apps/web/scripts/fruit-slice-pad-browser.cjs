'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public');
const base='https://fruit.test/games/fruit-slice/';
async function run(browser,width,height){
  const mobile=width<1000;
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(90000);
  await page.route('**/*',route=>{
    const u=new URL(route.request().url()),file=path.resolve(root,'.'+u.pathname);
    if(u.origin!=='https://fruit.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
    if(u.pathname.endsWith('/game.js')){
      // Only the isolated test origin exposes state and repeatable target positions.
      const body=fs.readFileSync(file,'utf8').replace(' boot();',`
        window.observe=()=>({...aim,playing:activePlay(),paused:game.paused,phase:game.phase,
          mode:game.mode,combo:game.combo,best:game.stats.bestCombo,count:game.stats.sliced,
          score:game.score,reason:game.endReason});
        window.place=(offsets,bomb=false)=>{
          game.objects=[];game.nextWave=20;
          for(const offset of offsets)Object.assign(spawnOne(bomb,false,W/2+offset),{
            y:H/2,vx:0,vy:0,g:0,r:24
          });
        };
        boot();`);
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
    assert.ok(start.playing && start.visible && !start.cut);
    const quick=await input(-1,.62,-.62);
    assert.ok(quick.visible && quick.x>start.x && quick.y<start.y && quick.dx>.6);
    const rest=await input(-1,.12);
    assert.equal(rest.dx,0);
    assert.equal((await input()).x,rest.x);
    assert.equal((await input(14)).dx,-1);
    await input();
    assert.ok((await tap(9)).paused);
    await hit('.padSetup');
    await hit('#padSensitivity');
    assert.match(await page.innerText('#padSensitivity'),/Gentle/);
    await tap(9);
    assert.ok((await tap(9)).playing);
    const gentle=await input(-1,.62);
    assert.ok(gentle.dx>0 && gentle.dx<quick.dx);
    await page.waitForFunction(()=>observe().phase==='play');
    await tap(1);
    await page.evaluate(()=>place([0,53,106]));
    assert.equal((await input(-1,1)).count,0);
    await tap(1);
    assert.equal((await input(0)).count,0);
    await input(0,1);
    await page.waitForFunction(()=>observe().count===3,null,{timeout:4000});
    assert.equal((await input()).best,3);
    await tap(1);
    await page.evaluate(()=>place([-24]));
    assert.ok((await input(2,-1)).precise);
    assert.equal((await input()).count,4);
    const lost=await input(-1,0,0,0,false);
    assert.ok(lost.paused && !lost.cut && !lost.precise);
    await input(0);
    assert.ok((await input()).paused);
    assert.ok((await tap(9)).playing);
    await tap(1);
    await page.evaluate(()=>place([0],true));
    assert.ok((await input(-1,1)).playing);
    await tap(1);
    assert.equal((await input(0,1)).reason,'Bomb hit');
    await input();
    assert.equal(await page.evaluate(()=>document.activeElement.id),'btnStart');
    const retry=await tap(0);
    assert.ok(retry.playing && !retry.score && !retry.combo);
    await page.waitForFunction(()=>observe().phase==='play');
    await page.evaluate(()=>place([0]));
    if(mobile){
      const cdp=await page.context().newCDPSession(page);
      for(const [type,dx] of [['touchStart',-45],['touchMove',45],['touchEnd',0]]){
        await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:dx?[{x:width/2+dx,y:height/2}]:[]});
      }
    }else{
      await page.mouse.move(width/2-45,height/2);
      await page.mouse.down();await page.mouse.move(width/2+45,height/2);await page.mouse.up();
    }
    assert.equal((await input()).count,1);
    await page.reload();
    await page.waitForSelector('#btnStart:enabled');
    await hit('.padSetup');
    assert.match(await page.innerText('#padSensitivity'),/Gentle/);
    await tap(9);
    // Reopen a starred campaign from storage and check the actual map glyphs.
    await page.evaluate(()=>localStorage.setItem('gg_fruit_slice_progress_v1',
      JSON.stringify({mode:'campaign',selected:1,unlocked:2,stars:{1:2},scores:{1:450}})));
    await page.reload();
    await page.waitForSelector('#btnStart:enabled');
    await hit('#btnLevels');
    assert.deepEqual(await page.locator('#levelMap .stars').evaluateAll(
      nodes=>nodes.slice(0,3).map(n=>n.textContent)),['\u2605\u2605','\u2606','\u{1f512}']);
    await hit('#btnStart');
    await hit('#btnEndless');
    await hit('#btnStart');
    await page.waitForFunction(()=>observe().phase==='play');
    await page.evaluate(()=>place([0,55,110]));
    await input(0,1);
    await page.waitForFunction(()=>observe().best===3,null,{timeout:4000});
    assert.equal((await input()).mode,'endless');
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
