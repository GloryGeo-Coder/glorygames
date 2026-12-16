'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public');
const base='https://brick.test/play/';
async function run(browser,width,height){
  const mobile=width<1000;
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(12000);
  await page.route('**/*',route=>{
    const u=new URL(route.request().url()),file=path.resolve(root,'.'+u.pathname);
    if(u.origin!=='https://brick.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
    if(u.pathname.endsWith('/game.mjs')){
      const body=fs.readFileSync(file,'utf8').replace('s.engine.runRenderLoop(() => {',
        'window.readBrick=()=>({mode,kind,draft,controller,person,count:data.pieces.length}); s.engine.runRenderLoop(() => {');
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
    return document.activeElement.id;
  },args);
  const tap=async key=>{await input(key);return input()};
  try {

    const read=()=>page.evaluate(()=>readBrick());
    const shot=async tag=>{if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'brick-pad-'+tag+'-'+width+'.png')});};
    await page.goto(base+'brick-playground-3d.html');
    await page.waitForFunction(()=>window.readBrick);
    await input();
    await hit('#worlds');
    await hit('.padSetup');
    await input();
    assert.match(await page.innerText('#padStatus'),/ready/);
    assert.ok(await page.locator('#padPanel').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await shot('setup');
    await hit('#padSensitivity');
    await tap(9);
    await tap(1);
    assert.equal(await page.locator('dialog[open]').count(),0);
    const start=await read();
    await tap(15);
    assert.equal((await read()).draft.x,start.draft.x+1);
    await tap(5);
    assert.notEqual((await read()).draft.type,start.draft.type);
    await tap(4);
    await tap(2);
    assert.equal((await read()).draft.r,1);
    await input(0);
    await input(0);
    await input();
    assert.equal((await read()).count,start.count+1);
    await tap(1);
    assert.equal((await read()).count,start.count);
    await tap(0);
    await shot('build');
    await page.reload();
    await page.waitForFunction(()=>window.readBrick);
    await input();
    assert.equal((await read()).count,start.count+1);
    await tap(3);
    const origin=await read();
    assert.equal(origin.mode,'play');
    await input(-1,.48,0);
    const slow=await read();
    assert.ok(slow.controller.x>0&&slow.controller.x<.8&&slow.person.x>origin.person.x);
    await input(-1,1,0);
    const fast=await read();
    assert.ok(fast.controller.x>.95&&fast.person.x>slow.person.x);
    await input();
    await page.waitForFunction(()=>readBrick().person.grounded);
    await input(0);
    assert.ok((await read()).person.y>fast.person.y);
    await input();
    await shot('walk');
    await input(-1,1,0);
    await input(-1,0,0,0,0,false);
    assert.equal((await read()).controller.x,0);
    assert.ok(await page.isVisible('#menu[open]'));
    await hit('#menu form button');
    await hit('#build');
    await hit('#place');
    assert.equal((await read()).count,start.count+2);
    await input();
    await tap(9);
    await page.waitForSelector('#menu[open]');
    await input();
    for(let i=0;i<6;i++){
      if(await page.evaluate(()=>document.activeElement.id==='bridgeWorld'))break;
      await tap(13);
    }
    assert.equal(await page.evaluate(()=>document.activeElement.id),'bridgeWorld');
    await tap(0);
    assert.equal((await read()).kind,'bridge');
    await tap(0);
    for(let i=0;i<3;i++)await tap(15);
    assert.equal((await read()).draft.x,0);
    await tap(0);
    assert.equal((await read()).count,2);
    await hit('#test');
    await page.waitForFunction(()=>document.querySelector('#result').textContent.startsWith('Delivered'),null,{timeout:30000});
    await shot('delivery');
    await tap(9);
    await hit('.padSetup');
    assert.match(await page.innerText('#padSensitivity'),/Quick/);
    assert.deepEqual(errors,[]);
    console.log('PASS',width,height,'setup, grid, shapes, rotate, hold, undo, autosave, analogue movement, jump, disconnect, pointer fallback, reconnect, bridge delivery, saved sensitivity');
  }catch(e){
    console.log('FAIL',width,e.stack.slice(0,450),errors.slice(0,2),await page.evaluate(()=>[document.querySelector("dialog[open]")?.id,document.querySelector("#notice")?.textContent,document.activeElement.id,window.readBrick?.()]).catch(()=>null));
    process.exitCode=1;
  }finally{await page.close()}
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
  try{
    for(const [w,h] of [[1366,768],[390,844],[844,390],[320,568]])await run(browser,w,h);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
