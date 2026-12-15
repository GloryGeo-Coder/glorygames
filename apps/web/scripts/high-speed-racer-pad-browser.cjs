const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public');
async function run(browser,width,height,phone){
  const page=await browser.newPage({viewport:{width,height},hasTouch:phone,isMobile:phone});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.setDefaultTimeout(45000);
  await page.route('**/*',route=>{
    const u=new URL(route.request().url()),file=path.resolve(root,'.'+u.pathname);
    if(u.origin!=='https://game.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
    if(u.pathname.endsWith('/high-spead-racer/game.js')){
      const body=fs.readFileSync(file,'utf8').replace('racePad?.poll();',
        'window.observe=()=>({...wheel,mode:state.mode,laneIndex:state.targetLaneIndex,speed:state.roadSpeed,nitro:state.nitro,factor:state.boostFactor});racePad?.poll();');
      return route.fulfill({contentType:'text/javascript',body});
    }
    return route.fulfill({path:file});
  });
  await page.addInitScript(raw=>{
    window.pad={id:'Simulated',index:1,connected:true,mapping:raw?'':'standard',axes:[0,0],buttons:Array.from({length:16},()=>({pressed:false,value:0}))};
    Object.defineProperty(navigator,'getGamepads',{value:()=>[null,pad]});
    window.waitFrames=async n=>{while(n--)await new Promise(requestAnimationFrame)};
  },phone);
  const input=(axis,buttons={},frames=3)=>page.evaluate(async([axis,buttons,frames])=>{
    pad.axes[0]=axis;
    pad.buttons.forEach((b,i)=>{b.value=buttons[i]||0;b.pressed=b.value>.55});
    await waitFrames(frames);
    return observe();
  },[axis,buttons,frames]);
  const tap=async i=>{await input(0,{[i]:1});return input(0)};
  const hit=selector=>page.locator(selector)[phone?'tap':'click']();
  try{
    await page.goto('https://game.test/games/high-spead-racer/index.html?scores=0',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.observe && !document.querySelector('#startBtn').disabled);
    await hit('#startOverlay .padSetup');
    await page.waitForFunction(()=>document.querySelector('#padStatus').textContent.includes('ready'));
    await input(0,{6:.25,7:.48});
    assert.match(await page.innerText('#padTest'),/25%.*48%/);
    await input(0);
    await hit('#padSensitivity');
    assert.ok(await page.locator('#padPanel').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    await hit('#padClose');
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.observe && !document.querySelector('#startBtn').disabled);
    await input(0);
    await hit('#startOverlay .padSetup');
    assert.match(await page.innerText('#padSensitivity'),/Quick/);
    await tap(9);
    await page.selectOption('#routeSelect','campaign');
    await tap(0);
    await page.waitForFunction(()=>observe().mode==='running');
    assert.equal((await input(0)).manual,false);
    assert.equal((await input(.1)).laneIndex,1);
    assert.equal((await input(-.54)).laneIndex,0);
    await input(0);
    assert.equal((await input(1,{},6)).laneIndex,1);
    await input(0);
    const slow=await input(0,{7:.25},8);
    assert.equal(slow.gas,.25);
    const fast=await input(0,{7:1},8);
    assert.ok(fast.speed>slow.speed);
    const coast=await input(0,{},6);
    assert.ok(coast.speed<fast.speed);
    const brake=await input(0,{6:.25,2:1});
    assert.ok(brake.speed<=coast.speed && brake.factor===1);
    const stop=await input(0,{6:1,7:1},6);
    assert.ok(stop.speed<brake.speed);
    const boost=await input(0,{0:1,2:1},5);
    assert.ok(boost.speed>stop.speed && boost.nitro<stop.nitro && boost.factor>1);
    assert.equal((await input(0,{1:1})).brake,1);
    assert.equal((await tap(9)).mode,'paused');
    await hit('#pauseOverlay .padSetup');
    await hit('#padSensitivity');
    await hit('#padClose');
    await tap(9);
    assert.equal((await input(.54)).laneIndex,1);
    await input(0);
    assert.equal((await input(0,{15:1})).laneIndex,2);
    await input(0,{7:.45});
    await page.evaluate(()=>{pad.connected=false});
    await page.waitForFunction(()=>observe().mode==='paused');
    await page.evaluate(()=>{pad.connected=true});
    assert.equal((await input(0,{9:1})).mode,'paused');
    await input(0);
    assert.equal((await tap(9)).mode,'running');
    assert.deepEqual(errors,[]);
    console.log('PASS',width,height,'setup, saved sensitivity, lane steering, pedals, braking, Nitro, pause and reconnect');
  }catch(e){
    console.error('FAIL',width,e.message.slice(0,400),errors.slice(0,2),await page.evaluate(()=>[window.observe?.(),document.body.innerText.slice(-180)]).catch(()=>null));
    process.exitCode=1;
  }finally{await page.close()}
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-webgl']});
  try{for(const size of [[1366,768,false],[390,844,true],[844,390,true]])await run(browser,...size)}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
