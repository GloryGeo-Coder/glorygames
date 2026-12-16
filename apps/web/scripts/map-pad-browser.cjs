'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public');
const base='https://atlas.test/games/map-master-africa/';
async function run(browser,width,height){
  const mobile=width<1000;
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(12000);
  await page.route('**/*',route=>{
    const u=new URL(route.request().url()),file=path.resolve(root,'.'+u.pathname);
    if(u.origin!=='https://atlas.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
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
    await page.goto(base+'index.html?scores=0');
    const shot=async tag=>{if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'map-'+tag+'-'+width+'.png')});};
    const choose=async selector=>{
      for(let i=0;i<22;i++){
        if(await page.evaluate(s=>document.activeElement.matches(s),selector))return tap(0);
        await tap(13);
      }
      throw Error('Unreachable '+selector);
    };
    await page.waitForSelector('#startBtn:enabled');
    await input();
    await hit('.padSetup');
    assert.match(await page.innerText('#padStatus'),/ready/);
    assert.ok(await page.locator('#padPanel').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await page.waitForTimeout(300);
    await shot('setup');
    await hit('#padSensitivity');
    await tap(9);
    await tap(0);
    await choose('#beginBtn');
    await choose('[data-answer="Clinic"]');
    await choose('#continueBtn');
    const grid=async ref=>{
      await page.waitForSelector('.padCursor');
      for(let i=0;i<6;i++){
        const [x,y]=await page.locator('.padCursor').evaluate(el=>{
          const m=el.transform.baseVal.getItem(0).matrix;
          return [m.e,m.f];
        });
        const dx=ref.charCodeAt(0)-64.5-x,dy=Number(ref[1])-.5-y;
        if(!dx&&!dy) return tap(0);
        await tap(dx?(dx>0?15:14):(dy>0?13:12));
      }
      throw Error('Cursor failed '+ref);
    };
    await tap(3);
    assert.ok(await page.isVisible('#keyPanel'));
    await tap(1);
    const before=await page.getAttribute('#atlas','viewBox');
    await tap(5);
    assert.notEqual(await page.getAttribute('#atlas','viewBox'),before);
    await shot('grid');
    await grid('B3');
    await choose('#continueBtn');
    await input(-1,0,0,0,0,false);
    assert.ok(await page.isVisible('#menu'));
    await page.reload();
    await page.waitForSelector('#startBtn:enabled');
    await input();
    await tap(0);
    if(await page.isVisible('#brief'))await tap(0);
    await choose('[data-answer="Explain symbols"]');
    await choose('#continueBtn');
    for(const ref of ['A1','A5','C2']){
      await grid(ref);
      await choose('#continueBtn');
    }
    assert.ok(await page.isVisible('#summary'));
    await shot('mission');
    await choose('#homeBtn');
    await choose('#provinceExploreBtn');
    await tap(0);
    assert.match(await page.innerText('#countryDetail'),/Capital/);
    assert.ok(await page.locator('#countryDetail').evaluate(el=>
      el.getBoundingClientRect().bottom<=el.closest('.task-panel').getBoundingClientRect().bottom+1));
    await shot('province');
    const province=await page.innerText('#countryName');
    await tap(9);
    assert.ok(await page.isVisible('#menu'));
    await tap(9);
    assert.ok(await page.isVisible('#countryName'));
    assert.equal(await page.innerText('#countryName'),province);
    await input(-1,.7,.4);
    const pos=()=>page.getAttribute('.padCursor','transform');
    const first=await pos();
    await input(-1,-.7,-.4);
    assert.notEqual(await pos(),first);
    await input();
    await tap(2);
    await choose('#findBtn');
    await choose('#locateBtn');
    assert.ok((await page.innerText('#countryDetail')).includes('Capital'));
    await tap(9);
    await hit('.padSetup');
    assert.match(await page.innerText('#padSensitivity'),/Quick/);
    await hit('#padClose');
    await hit('#exploreBtn');
    await hit('#zoomInBtn');
    await hit('#menuBtn');
    assert.ok(await page.isVisible('#menu'));
    assert.deepEqual(errors,[]);
    console.log('PASS',width,height);
  }catch(e){
    console.log('FAIL',width,e.stack.slice(0,450),errors.slice(0,2),await page.evaluate(()=>[document.querySelector(".scrim:not([hidden])")?.id,document.querySelector("#questionText").textContent,document.activeElement.id]).catch(()=>null));
    process.exitCode=1;
  }finally{await page.close()}
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN});
  try{
    for(const [w,h] of [[1366,768],[390,844],[844,390],[320,568]])await run(browser,w,h);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
