'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public');
const base='https://bio.test/games/bioquest-guardians-of-life/';
async function run(browser,width,height){
  const mobile=width<1000;
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(12000);
  await page.route('**/*',route=>{
    const u=new URL(route.request().url()),file=path.resolve(root,'.'+u.pathname);
    if(u.origin!=='https://bio.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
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
    return document.activeElement.id;
  },args);
  const tap=async key=>{await input(key);return input()};
  try {


    const shot=async tag=>{if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'bio-pad-'+tag+'-'+width+'.png')});};
    const lens=()=>page.evaluate(()=>parseFloat(document.querySelector('#lens-ring').style.left));
    await page.goto(base+'index.html');
    await input();
    await hit('.padSetup');
    await input();
    assert.match(await page.innerText('#padStatus'),/ready/);
    assert.ok(await page.locator('#padPanel').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await shot('setup');
    await hit('#padSensitivity');
    await tap(9);
    await tap(0);
    await tap(2);
    await tap(2);
    assert.match(await page.innerText('#scan-feedback'),/No match/);
    await input(-1,-.5,0);
    await input();
    const partial=await lens();
    assert.ok(partial<50&&partial>35);
    await page.evaluate(async()=>{
      const ring=document.querySelector('#lens-ring');
      const step=()=>new Promise(requestAnimationFrame);
      send(-1,-1,0);
      for(let i=0;i<150&&parseFloat(ring.style.left)>8;i++)await step();
      send(-1,0,1);
      for(let i=0;i<120&&parseFloat(ring.style.top)<67;i++)await step();
      send();
    });
    await input(2);
    await input(2);
    await input();
    assert.match(await page.innerText('#scan-feedback'),/Flowering protea/);
    await shot('scan');
    await tap(0);
    await input(13);
    await input(13);
    await input();
    assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Non-living');
    await tap(0);
    assert.match(await page.innerText('#feedback'),/Not quite/);
    await tap(3);
    assert.ok(await page.isVisible('#hint-text'));
    await tap(12);
    await shot('choice');
    await tap(0);
    await tap(0);
    await page.reload();
    await input();
    await tap(0);
    assert.match(await page.innerText('#specimen'),/Rock/);
    await tap(2);
    await tap(3);
    assert.match(await page.innerText('#scan-feedback'),/Pip aligned/);
    await tap(1);
    for(const n of [1,0,1,0,1]){
      if(n)await tap(15);
      await tap(0);
      assert.ok(await page.isVisible('#next'));
      await tap(0);
    }
    assert.ok(await page.isVisible('#next-mission'));
    await shot('complete');
    await tap(1);
    await tap(9);
    assert.match(await page.innerText('#padSensitivity'),/Quick/);
    await tap(9);
    await input(-1,0,0,0,0,false);
    await hit('#continue');
    await hit('#survey-site');
    await hit('#guide');
    await hit('#scan');
    assert.ok(await page.isVisible('#survey-done'));
    await input();
    await tap(0);
    assert.ok(await page.isVisible('#choices'));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    assert.deepEqual(errors,[]);
    console.log('PASS',width,height,'setup, analogue scan, retry, hints, reload, sort, answers, mission, settings, disconnect, pointer and reconnect');
  }catch(e){
    console.log('FAIL',width,e.stack.slice(0,450),errors.slice(0,2),await page.evaluate(()=>[document.activeElement.id,document.querySelector('h1')?.textContent,document.querySelector('#feedback')?.textContent]));
    process.exitCode=1;
  }finally{await page.close()}
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
  try{
    for(const [w,h] of [[1366,768],[390,844],[844,390],[320,568]])await run(browser,w,h);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
