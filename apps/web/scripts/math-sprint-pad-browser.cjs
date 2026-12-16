'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public');
const base='https://math.test/games/math-sprint-arena/';
async function run(browser,width,height){
  const mobile=width<1000;
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(12000);
  await page.route('**/*',route=>{
    const u=new URL(route.request().url()),file=path.resolve(root,'.'+u.pathname);
    if(u.origin!=='https://math.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
    if(u.pathname.endsWith('/game.js')){
      const body=fs.readFileSync(file,'utf8').replace('window.MathSprintLegacy = {','window.readSprint=()=>({lane:state.playerLane,score:state.score,answer:state.question?.answer,paused:state.paused}); window.MathSprintLegacy = {');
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
    await page.waitForSelector('#adventureStart:enabled');
    await input();
    await hit('#padHome');
    assert.match(await page.innerText('#padStatus'),/ready/);
    assert.ok(await page.locator('#padPanel').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    const shot=async tag=>{if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'math-'+tag+'-'+width+'.png')});};
    await shot('setup');
    await hit('#padSensitivity');
    await tap(9);
    await tap(5);
    assert.equal(await page.inputValue('#gradeSelect'),'5');
    await tap(4);
    assert.equal(await page.inputValue('#gradeSelect'),'4');
    await tap(0);
    await page.waitForSelector('.place-column');
    const target=await page.evaluate(()=>{
      const p=MathArenaApp.profile;
      return MathLearning.current(MathLearning.sessionsFor(p,p.activeGrade)[p.activeMode]).value;
    });
    const digits=String(target).padStart(4,'0');
    for(let i=0;i<4;i++){
      if(i)await tap(15);
      assert.equal(await page.locator('.place-column button').evaluateAll(bs=>bs.indexOf(document.activeElement)),i*2);
      for(let k=0;k<Number(digits[i]);k++)await tap(0);
    }
    assert.equal(await page.innerText('#entryValue'),String(target));
    await shot('digits');
    await tap(2);
    assert.match(await page.innerText('#feedbackText'),/Solved/);
    await tap(2);
    assert.match(await page.innerText('#taskCount'),/2/);
    await tap(3);
    assert.match(await page.innerText('#feedbackText'),/Hint/);
    await tap(1);
    await page.reload();
    await page.waitForSelector('#resumeLearning:visible');
    await input();
    await tap(0);
    assert.match(await page.innerText('#taskCount'),/2/);
    await tap(1);
    for(let i=0;i<8&&await page.evaluate(()=>document.activeElement.id!=='sprintStart');i++)await tap(13);
    assert.equal(await page.evaluate(()=>document.activeElement.id),'sprintStart');
    await tap(0);
    await page.waitForSelector('#startBtn:enabled');
    await tap(0);
    const state=()=>page.evaluate(()=>readSprint());
    const before=await state();
    assert.equal(before.paused,false);
    await tap(5);
    assert.equal((await state()).lane,before.lane+1);
    await tap(4);
    const options=await page.locator('#answerPad button').allTextContents();
    const index=options.indexOf(String(before.answer));
    assert.ok(index>=0);
    for(let i=0;i<index;i++)await tap(15);
    await shot('sprint');
    await input(0);
    assert.ok((await state()).score>0);
    await input(-1,0,0,0,0,false);
    assert.ok((await state()).paused);
    await input(0);
    assert.ok((await state()).paused);
    await input();
    await tap(9);
    assert.ok(!(await state()).paused);
    await hit('#pauseBtn');
    assert.ok((await state()).paused);
    await hit('#startBtn');
    assert.ok(!(await state()).paused);
    assert.deepEqual(errors,[]);
    console.log('PASS',width,height);
  }catch(e){
    console.log('FAIL',width,e.stack.slice(0,450),errors.slice(0,2),await page.evaluate(()=>[window.readSprint?.(),document.activeElement.id]).catch(()=>null));
    process.exitCode=1;
  }finally{await page.close()}
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN});
  try{
    for(const [w,h] of [[1366,768],[390,844],[844,390],[320,568]])await run(browser,w,h);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
