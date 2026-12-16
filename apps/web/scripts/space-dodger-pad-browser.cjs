'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public');
async function flight(browser,width,height,compat){
  const mobile=width<1000;
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(90000);
  await page.route('**/*',route=>{
    const u=new URL(route.request().url()),file=path.resolve(root,'.'+u.pathname);
    if(u.origin!=='https://flight.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
    if(u.pathname.endsWith('/space-dodger/game.js')){
      // Test-only observation and an isolated plasma pickup fixture.
      const body=fs.readFileSync(file,'utf8').replace('function setupFlightControls(adapter){',
        `function setupFlightControls(adapter){
          window.readFlight=()=>({status:state.status,elapsed:state.elapsed,energy:state.boostEnergy,
            plasma:state.plasma,position:flightPosition(),...state.input,save:campaign.data.checkpoint?.flight});
          window.stock=()=>{state.plasma=2;};`)
        .replace('function loopFallback(now) {','function loopFallback(now) {window.rendererName="canvas";')
        .replace('function tick() {','function tick() {window.rendererName="3D";');
      return route.fulfill({contentType:'text/javascript',body});
    }
    return route.fulfill({path:file});
  });
  await page.addInitScript(({mobile,compat})=>{
    if(compat){
      const original=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(type,...args){
        return type.includes('webgl')?null:original.call(this,type,...args);
      };
    }
    window.pad={id:'Simulated Bluetooth controller',index:1,connected:true,mapping:mobile?'':'standard',
      axes:[0,0],buttons:Array.from({length:16},()=>({pressed:false,value:0}))};
    Object.defineProperty(navigator,'getGamepads',{value:()=>[null,pad]});
  },{mobile,compat});
  const hit=s=>page.locator(s)[mobile?'tap':'click']();
  const input=(buttons=[],x=0,y=0,connected=true)=>page.evaluate(async({buttons,x,y,connected})=>{
    pad.connected=connected;pad.axes=[x,y];
    pad.buttons.forEach((b,i)=>{b.pressed=buttons.includes(i);b.value=Number(b.pressed)});
    for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);
    return readFlight();
  },{buttons,x,y,connected});
  const tap=async key=>{await input([key]);return input()};
  const ready=async()=>{
    await page.waitForFunction(()=>window.rendererName&&window.readFlight&&!document.querySelector('#startBtn').disabled);
    assert.equal(await page.evaluate(()=>rendererName),compat?'canvas':'3D');
    await input();
  };
  try{
    await page.goto('https://flight.test/games/space-dodger/index.html?scores=0',{waitUntil:'domcontentloaded'});
    await ready();
    await hit('#startOverlay .padSetup');
    assert.match(await page.innerText('#padStatus'),/ready/);
    assert.ok(await page.locator('#padPanel').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await hit('#padSensitivity');
    assert.match(await page.innerText('#padSensitivity'),/Quick/);
    await tap(9);
    await hit('.flight-settings summary');
    await hit('#autoFire');
    await hit('.flight-settings summary');
    const entry=await tap(0);
    assert.equal(entry.status,'playing');
    assert.equal(entry.fire,false);
    const drift=await input([],.12,-.12);
    assert.ok(!drift.x&&!drift.y);
    const diagonal=await input([0,2],.6,-.6);
    assert.ok(diagonal.x>.55&&diagonal.y>.55&&Math.hypot(diagonal.x,diagonal.y)<=1.001);
    assert.ok(diagonal.position[0]>entry.position[0]&&diagonal.position[1]>entry.position[1]);
    assert.ok(diagonal.fire&&diagonal.boost&&diagonal.energy<entry.energy);
    const release=await input();
    assert.ok(!release.fire&&!release.boost);
    await page.evaluate(()=>stock());
    assert.equal((await input([1])).plasma,1);
    assert.equal((await input([1])).plasma,1);
    await input();
    const paused=await tap(9);
    assert.equal(paused.status,'paused');
    await hit('#pauseOverlay .padSetup');
    await hit('#padSensitivity');
    await hit('#padClose');
    await tap(9);
    const gentle=await input([],-.6,.6);
    assert.ok(gentle.x<0&&gentle.y<0&&Math.abs(gentle.x)<.4&&Math.abs(gentle.y)<.4);
    const digital=await input([12,14]);
    assert.ok(digital.x<-.65&&digital.y>.65);
    const lost=await input([],0,0,false);
    assert.equal(lost.status,'paused');
    assert.ok(!lost.fire&&!lost.boost&&!lost.x&&!lost.y);
    assert.equal((await input([9])).status,'paused');
    assert.equal((await input()).elapsed,lost.elapsed);
    assert.ok(lost.save.elapsed>0);
    await page.reload({waitUntil:'domcontentloaded'});
    await ready();
    assert.match(await page.textContent('#padSensitivity'),/Gentle/);
    assert.match(await page.innerText('#startBtn'),/Resume flight/i);
    const resume=await tap(0);
    assert.equal(resume.status,'playing');
    assert.ok(resume.elapsed>=lost.save.elapsed&&resume.elapsed<lost.save.elapsed+.5);
    assert.deepEqual(errors,[]);
    console.log('PASS',width,height,compat?'canvas':'3D','setup, both axes, Boost, fire, plasma, pause, disconnect, checkpoint and resume');
  }catch(e){
    console.error('FAIL',width,height,compat,e.message.slice(0,450),e.stack.split('\n').slice(1,4),errors.slice(0,3),
      await page.evaluate(()=>[window.rendererName,window.readFlight?.(),document.activeElement.id]).catch(()=>null));
    process.exitCode=1;
  }finally{await page.close()}
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-webgl']});
  try{
    for(const compat of [true,false])for(const [w,h] of [[1366,768],[390,844],[844,390]]){
      if(process.argv[2]&&process.argv[2]!==String(w))continue;
      await flight(browser,w,h,compat);
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
