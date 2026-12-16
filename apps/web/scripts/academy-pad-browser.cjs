'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public');
const base='https://academy.test/games/cyber-shield-academy/';
async function run(browser,width,height){
  const mobile=width<1000;
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(12000);
  await page.route('**/*',route=>{
    const u=new URL(route.request().url()),file=path.resolve(root,'.'+u.pathname);
    if(u.origin!=='https://academy.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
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


    const shot=async tag=>{if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'cyber-pad-'+tag+'-'+width+'.png')});};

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
    await hit('#startOverlay .padSetup');
    await input();
    assert.match(await page.innerText('#padStatus'),/ready/);
    assert.ok(await page.locator('#padPanel').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await shot('setup');
    await hit('#padSensitivity');
    await tap(9);
    await tap(0);
    assert.ok(await active('#terminalOutput'));
    await tap(0);
    await shot('keys');
    await tap(0);
    assert.equal(await page.inputValue('#cmdInput'),'a');
    await tap(2);
    await tap(1);
    assert.equal(await page.inputValue('#cmdInput'),'');
    await tap(1);
    await choose('[data-cmd=ls]');
    assert.equal(await page.inputValue('#cmdInput'),'ls');
    await tap(2);
    for(const file of ['briefing.txt','case_bit.txt']){
      await tap(4);await tap(4);
      await choose('#fileTree button[title$="'+file+'"]');
      assert.ok((await page.inputValue('#cmdInput')).endsWith(file));
      await tap(2);
    }
    assert.equal(await page.innerText('#levelValue'),'2');
    await tap(3);
    const top=()=>page.locator('#terminalOutput').evaluate(el=>el.scrollTop);
    const before=await top();
    await input(-1,0,-.55);
    await input();
    assert.ok(await top()<before);
    await shot('terminal');
    await page.reload();
    await input();
    await tap(0);
    assert.equal(await page.innerText('#levelValue'),'2');
    await tap(9);
    assert.match(await page.innerText('#padSensitivity'),/Quick/);
    await tap(9);
    // Use the existing offline campaign fixture only to reach the first response.
    const {campaign}=require('./helpers/cyber-runtime.cjs');
    const playFixture=values=>page.evaluate(values=>{
      for(const value of values){
        document.querySelector('#cmdInput').value=value;
        document.querySelector('#terminalForm').requestSubmit();
      }
    },values);
    await playFixture([...campaign.slice(1,6).flat(),campaign[6][0]]);
    await page.waitForFunction(()=>parseFloat(document.querySelector('#traceValue').textContent)>0);
    await tap(3);
    await input(-1,0,0,0,0,false);
    assert.ok(await page.isVisible('#padPanel[open]'));
    const paused=await page.innerText('#traceValue');
    await page.waitForTimeout(1250);
    assert.equal(await page.innerText('#traceValue'),paused);
    await input();
    await tap(9);
    await playFixture([...campaign[6].slice(1),...campaign[7],...campaign[8].filter(v=>!v.startsWith('decide '))]);
    await tap(5);
    assert.ok(await active('[data-choice="pay-link"]'));
    const trust=Number(await page.innerText('#trustValue'));
    await tap(2);
    assert.equal(Number(await page.innerText('#trustValue')),trust);
    await tap(0);
    assert.ok(Number(await page.innerText('#trustValue'))<trust);
    await input(13);await input(13);await input();
    assert.ok(await active('[data-choice="quarantine-message"]'));
    await shot('answer');
    await tap(0);
    assert.equal(await page.innerText('#levelValue'),'10');
    await input(-1,0,0,0,0,false);
    assert.ok(await page.isVisible('#padPanel[open]'));
    await hit('#padClose');
    await hit('#hintBtn');
    assert.ok(await page.isVisible('#terminalOutput'));
    await input(0);
    assert.equal(await page.locator('#academyKeys[open]').count(),0);
    await input();
    await tap(9);
    assert.ok(await page.isVisible('#padPanel[open]'));
    assert.deepEqual(errors,[]);
    console.log('PASS',width,height,'setup, keyboard, file interaction, chapter 1, scrolling, reload, incorrect and correct response, disconnect, pointer and reconnect');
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
