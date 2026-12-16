'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public');
const base='https://recycle.test/games/recycle-rush/';
async function run(browser,width,height){
  const mobile=width<1000;
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(12000);
  await page.route('**/*',route=>{
    const u=new URL(route.request().url()),file=path.resolve(root,'.'+u.pathname);
    if(u.origin!=='https://recycle.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
    return route.fulfill({path:file,...(file.endsWith('.mjs')?{contentType:'text/javascript'}:{})});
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


    const shot=async tag=>{if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'recycle-pad-'+tag+'-'+width+'.png')});};

    const active=selector=>page.evaluate(s=>document.activeElement.matches(s),selector);
    const choose=async selector=>{
      for(let i=0;i<18;i++){
        if(await active(selector))return tap(0);
        await tap(15);
      }
      throw Error('Controller cannot reach '+selector);
    };
    await page.goto(base+'index.html?scores=0');
    await input();
    await hit('.padSetup');
    await input();
    assert.match(await page.innerText('#padStatus'),/ready/);
    assert.ok(await page.locator('#padPanel').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await shot('setup');
    await hit('#padSensitivity');
    await tap(9);
    await choose('#storyStartBtn');
    await choose('#storyModalActions button:first-child');
    await tap(0);
    assert.equal(await page.innerText('#storyItemName'),'Dry newspaper');
    await shot('story');
    await choose('[data-route="paper"]');
    assert.equal(await page.innerText('#storyScore'),'100');
    await input(-1,.75);
    assert.ok(await active('[data-item="2"]'));
    await input();
    await tap(9);
    await choose('#storyModalActions button:last-child');
    await page.evaluate(()=>{Math.random=()=>.45});
    await choose('#startNextBtn');
    await choose('#comicContinueBtn');
    await page.waitForTimeout(1250);
    // Hold the stick for 175 ms of game time. Move one full bin, then step out and back.
    await page.evaluate(async()=>{
      send(-1,1);
      let elapsed=0, last=await new Promise(requestAnimationFrame);
      while(elapsed<175){
        const next=await new Promise(requestAnimationFrame);
        elapsed+=Math.min(50,next-last);
        last=next;
      }
      send();
    });
    await tap(4);
    await tap(5);
    await shot('arcade');
    await input(0);
    await page.waitForFunction(()=>Number(document.getElementById('scoreValue').textContent)>0);
    const score=await page.textContent('#scoreValue');
    await page.waitForTimeout(600);
    assert.equal(await page.textContent('#scoreValue'),score);
    await input();
    await input(-1,0,0,0,0,false);
    assert.equal(await page.textContent('#pauseBtn'),'Resume');
    await input();
    await tap(9);
    assert.equal(await page.textContent('#pauseBtn'),'Pause');
    await hit('#pauseBtn');
    await hit('#restartBtn');
    await page.reload();
    await input();
    await hit('#storyStartBtn');
    await choose('#storyModalActions button:first-child');
    assert.equal(await page.innerText('#storyScore'),'100');
    assert.deepEqual(errors,[]);
    console.log('PASS',width,height,'Story sort and reload, Arcade sort, stick, disconnect, resume and touch/mouse');
  }catch(e){
    console.log('FAIL',width,e.stack.slice(0,450),errors.slice(0,2),await page.evaluate(()=>[document.activeElement.id,document.activeElement.className,document.querySelector('#levelValue')?.textContent]));
    process.exitCode=1;
  }finally{await page.close()}
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
  try{
    for(const [w,h] of [[1366,768],[390,844],[844,390],[320,568]])await run(browser,w,h);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
