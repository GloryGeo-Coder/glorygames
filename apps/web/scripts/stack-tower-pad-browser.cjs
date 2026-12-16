'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public');
const base='https://stack.test/games/stack-tower/';
async function run(browser,width,height){
  const mobile=width<1000;
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(90000);
  await page.route('**/*',route=>{
    const u=new URL(route.request().url()),file=path.resolve(root,'.'+u.pathname);
    if(u.origin!=='https://stack.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
    if(u.pathname.endsWith('/game.js')){
      // Observe the actual moving tower without moving or scoring blocks for the test.
      const body=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n').replace('  requestAnimationFrame(loop);\n})();',`
        window.observe=()=>({playing:playing(),paused:state.paused,over:state.gameOver,
          guide:timingGuide,combo:state.combo,height:state.height,score:state.score,
          offset:state.current?.x-state.stack.at(-1).x,width:state.current?.w,
          tolerance:perfectTolerance(),repairs:state.progress.repairs,practice:!!drill});
        requestAnimationFrame(loop);
      })();`);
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
      pad.buttons.forEach((b,i)=>{b.pressed=[].concat(button).includes(i);b.value=Number(b.pressed)});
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
    await hit('#padSwap');
    await tap(9);
    const start=await input(0);
    assert.ok(start.playing && !start.height);
    await input();
    await page.waitForFunction(()=>observe().guide===false);
    // With X and B swapped, hold B for guidance. Press A on a visible frame.
    const drop=target=>page.evaluate(async target=>{
      send(1);
      const frame=()=>new Promise(requestAnimationFrame);
      const until=performance.now()+15000;
      while(performance.now()<until){
        await frame();
        const s=observe();
        if(!s.guide || Math.abs(s.offset-target)>s.tolerance)continue;
        send([0,1]);
        await frame();
        const placed=observe();
        for(let i=0;i<3;i++)await frame();
        const held=observe();
        send();await frame();
        return {placed,held};
      }
      throw Error('No alignment frame');
    },target);
    for(let i=1;i<=4;i++){
      const {placed,held}=await drop(0);
      assert.equal(placed.height,i);
      assert.equal(placed.combo,i);
      assert.equal(held.height,i);
    }
    const {placed}=await drop(55);
    assert.equal(placed.combo,0);
    assert.equal(placed.height,5);
    assert.ok(placed.repairs>0);
    const repaired=await tap(2);
    assert.ok(repaired.width>placed.width);
    assert.ok((await tap(9)).paused);
    await hit('.padSetup');
    assert.match(await page.innerText('#padEast'),/timing guide/i);
    await tap(9);
    assert.ok((await tap(9)).playing);
    assert.ok((await input(1)).guide);
    const lost=await input(-1,0,0,0,false);
    assert.ok(lost.paused&&!lost.guide);
    await input(0);await input();
    assert.ok((await tap(9)).playing);
    assert.equal((await input()).height,5);
    await page.waitForFunction(()=>Math.abs(observe().offset)>observe().width+20);
    const miss=await input(0);
    assert.ok(miss.over);
    await input();
    await tap(14);
    assert.equal(await page.evaluate(()=>document.activeElement.id),'practice');
    assert.ok((await tap(0)).practice);
    assert.equal((await tap(0)).score,miss.score);
    await tap(15);
    assert.ok((await tap(0)).playing);
    await page.waitForFunction(()=>Math.abs(observe().offset)<35);
    await hit('#btnDrop');
    assert.equal((await input()).height,1);
    await page.reload();
    await hit('.padSetup');
    assert.match(await page.innerText('#padEast'),/timing guide/i);
    assert.ok(Number(await page.innerText('#best'))>=5);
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
