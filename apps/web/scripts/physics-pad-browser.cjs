'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public');
const base='https://physics.test/games/physics-force-lab/';
async function run(browser,width,height){
  const mobile=width<1000;
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(12000);
  await page.route('**/*',route=>{
    const u=new URL(route.request().url()),file=path.resolve(root,'.'+u.pathname);
    if(u.origin!=='https://physics.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
    if(file.endsWith('/game.js')||file.endsWith('\\game.js')){
      const body=fs.readFileSync(file,'utf8').replace('function openQuiz(terminal=null){',
        'window.inspectPlayer=()=>({...state.player,sprite:null}); window.testQuiz=()=>{openQuiz();return state.activeQuiz.q.correct}; function openQuiz(terminal=null){');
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
    const shot=async tag=>{if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'physics-'+tag+'-'+width+'.png')});};
    const choose=async selector=>{
      for(let i=0;i<22;i++){
        if(await page.evaluate(s=>document.activeElement.matches(s),selector))return tap(0);
        await tap(13);
      }
      throw Error('Unreachable '+selector);
    };
    await page.waitForSelector('#homeDialog[open]');
    await input();
    await hit('#homeDialog .padSetup');
    assert.match(await page.innerText('#padStatus'),/ready/);
    assert.ok(await page.locator('#padPanel').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await page.waitForTimeout(350);
    await shot('setup');
    await hit('#padSensitivity');
    await tap(9);
    await tap(0);
    await tap(0);
    await tap(3);
    assert.ok(await page.isVisible('#mapDialog'));
    await tap(1);
    await tap(0);
    await input(-1,1);
    await page.waitForFunction(()=>document.getElementById('prompt').textContent.includes('Medical supplies'));
    await input();
    await tap(2);
    await page.waitForSelector('#labDialog[open]');
    await choose('#predictionAnswers button');
    const range=page.locator('#equipment input[type=range]');
    assert.equal(await range.inputValue(),'1');
    await input(-1,.42);
    await input();
    assert.equal(await range.inputValue(),'2');
    await tap(2);
    assert.match(await page.innerText('#testResult'),/not reached/i);
    await tap(3);
    assert.ok((await page.innerText('#labHint')).length>0);
    await tap(5);
    assert.equal(await range.inputValue(),'3');
    await input(-1,1);
    await page.waitForFunction(()=>document.querySelector('#equipment input').value==='6');
    await input();
    for(let i=0;i<3;i++)await tap(4);
    assert.equal(await range.inputValue(),'3');
    await shot('experiment');
    await tap(2);
    assert.ok(await page.isVisible('#reflectStep'));
    await page.reload();
    await page.waitForSelector('#homeDialog[open]');
    await input();
    await tap(0);
    await page.waitForSelector('#labDialog[open]');
    assert.equal(await range.inputValue(),'3');
    assert.equal(await page.locator('#trialHistory li').count(),2);
    await choose('#reflectionAnswers [data-answer="0"]');
    assert.ok(await page.isVisible('#finishLab'));
    await shot('explanation');
    await tap(0);
    assert.ok(!await page.isVisible('#labDialog'));
    assert.match(await page.innerText('#missionStats'),/1/);
    await input(-1,0,0,0,0,false);
    assert.ok(await page.isVisible('#pauseDialog'));
    await input();
    await tap(9);
    assert.ok(!await page.isVisible('#pauseDialog'));
    await hit('#pauseAdventure');
    await hit('#resumeAdventure');
    await page.goto(base+'original-labs.html?scores=0');
    await page.waitForSelector('#overlay[open]');
    await input();
    await hit('#overlay .padSetup');
    assert.match(await page.innerText('#padSensitivity'),/Quick/);
    await tap(9);
    await tap(0);
    const read=()=>page.evaluate(()=>inspectPlayer());
    const x=(await read()).x;
    await input(-1,1);
    await page.waitForFunction(x=>inspectPlayer().x>x,x);
    await input();
    await tap(0);
    assert.ok((await read()).vy<0);
    await tap(2);
    assert.ok((await read()).toolCd>0);
    await tap(1);
    assert.ok((await read()).blastCd>0);
    await tap(9);
    assert.ok(await page.isVisible('#overlay'));
    await tap(9);
    const answer=await page.evaluate(()=>testQuiz());
    await input();
    await choose('#quizAnswers button:nth-child('+(answer+1)+')');
    assert.ok(!await page.isVisible('#quizPanel'));
    assert.deepEqual(errors,[]);
    console.log('PASS',width,height);
  }catch(e){
    console.log('FAIL',width,e.stack.slice(0,450),errors.slice(0,2),await page.evaluate(()=>[document.querySelector("dialog[open]")?.id,document.querySelector("#prompt")?.textContent,document.activeElement.id]).catch(()=>null));
    process.exitCode=1;
  }finally{await page.close()}
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN});
  try{
    for(const [w,h] of [[1366,768],[390,844],[844,390],[320,568]])await run(browser,w,h);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
