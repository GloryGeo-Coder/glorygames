'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public');
const base='https://science.test/games/science-lab-dash/';
async function run(browser,width,height){
  const mobile=width<1000;
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(12000);
  await page.route('**/*',route=>{
    const u=new URL(route.request().url()),file=path.resolve(root,'.'+u.pathname);
    if(u.origin!=='https://science.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
    if(u.pathname.endsWith('/game.js')){
      const body=fs.readFileSync(file,'utf8').replace('let game = resetRuntime();',
        'let game = resetRuntime(); window.quiz=()=>{askQuestion();return game.pendingQuestion[2]}; window.readDash=()=>[game.mode,game.player.targetLane,game.shots.length,game.player.shield];');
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
    await page.goto(base+'index.html?scores=0');
    const shot=async tag=>{if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'science-'+tag+'-'+width+'.png')});};
    const choose=async selector=>{
      for(let i=0;i<22;i++){
        if(await page.evaluate(s=>document.activeElement.matches(s),selector))return tap(0);
        await tap(13);
      }
      throw Error('Unreachable '+selector);
    };
    const begin=async()=>{
      await input();
      await tap(0);
      if(await page.isVisible('#storyDialog'))await tap(0);
    };
    await input();
    await hit('#homeDialog .padSetup');
    assert.match(await page.innerText('#padStatus'),/ready/);
    assert.ok(await page.locator('#padPanel').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await page.waitForTimeout(350);
    await shot('setup');
    await hit('#padSensitivity');
    await tap(9);
    await choose('#overlayPrimary');
    if(await page.isVisible('#storyDialog'))await tap(0);
    await tap(3);
    assert.ok(await page.isVisible('#mapDialog'));
    await tap(1);
    await tap(0);
    await input(-1,1);
    await page.waitForSelector('#interactBtn:enabled');
    await input();
    await tap(2);
    await page.waitForSelector('#labDialog[open]');
    await choose('#predictionAnswers button');
    await choose('#runTrial');
    assert.equal(await page.locator('#trialRows tr').count(),1);
    await choose('#equipmentStep .labCycle');
    await choose('#runTrial');
    assert.equal(await page.locator('#trialRows tr').count(),2);
    await shot('bench');
    await page.reload();
    await begin();
    assert.equal(await page.locator('#trialRows tr').count(),2);
    for(let i=0;i<6 && !await page.isVisible('#reflectionStep');i++){
      await choose('#equipmentStep .labCycle');
      await choose('#runTrial');
    }
    for(let i=1;i<=4 && !await page.isVisible('#applyBtn');i++)await choose('#reflectionAnswers button:nth-child('+i+')');
    await choose('#applyBtn');
    assert.ok(!await page.isVisible('#labDialog'));
    await input(-1,0,0,0,0,false);
    assert.ok(await page.isVisible('#menuDialog'));
    await input();
    await tap(9);
    assert.ok(!await page.isVisible('#menuDialog'));
    await hit('#menuBtn');
    await hit('#menuDialog button[data-close]');
    await page.goto(base+'original-dash.html?scores=0');
    await input();
    await hit('#overlay .padSetup');
    assert.match(await page.innerText('#padSensitivity'),/Quick/);
    await tap(9);
    await choose('#overlayPrimary');
    const read=()=>page.evaluate(()=>readDash());
    assert.equal((await read())[0],'play');
    await input(-1,0,-1);
    assert.equal((await read())[1],0);
    await input();
    await tap(13);
    assert.equal((await read())[1],1);
    await input(2);
    assert.ok((await read())[2]>0);
    await input();
    await tap(1);
    assert.ok((await read())[3]>0);
    await tap(9);
    assert.equal((await read())[0],'paused');
    await tap(9);
    assert.equal((await read())[0],'play');
    const answer=await page.evaluate(()=>quiz());
    await input();
    await choose('#answerGrid button:nth-child('+(answer+1)+')');
    assert.ok(await page.isVisible('#answerGrid .correct'));
    assert.equal(await page.locator('#answerGrid .wrong').count(),0);
    assert.deepEqual(errors,[]);
    console.log('PASS',width,height);
  }catch(e){
    console.log('FAIL',width,e.stack.slice(0,450),errors.slice(0,2),await page.evaluate(()=>[window.readDash?.(),document.querySelector("dialog[open]")?.id,document.activeElement.id]).catch(()=>null));
    process.exitCode=1;
  }finally{await page.close()}
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN});
  try{
    for(const [w,h] of [[1366,768],[390,844],[844,390],[320,568]])await run(browser,w,h);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
