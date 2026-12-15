const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'), fs=require('node:fs'), assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public');
const titles=[
 ['kasi-quest','player','running&&!paused&&panel.hidden','paused','#btnStart'],
 ['city-quest-rise-of-the-guardian','player','state.started&&!state.paused','state.paused','#playBtn'],
 ['space-pilot-platformer','PLAYER',"state.status==='playing'","state.status==='paused'",'#startBtn'],
 ['kasi-quest-2','g',"screen==='play'","screen==='pause'",'#primary']
];
async function test(browser,[slug,actor,playing,paused,primary],width){
 const phone=width<500;
 const page=await browser.newPage({viewport:{width,height:phone?844:800},hasTouch:phone,isMobile:phone});
 page.setDefaultTimeout(60000);
 const errors=[];
 const extra={
  'kasi-quest':'shot:lastShotAt>=0',
  'city-quest-rise-of-the-guardian':'shot:player.shootCooldown>0,map:state.onMap',
  'space-pilot-platformer':'shot:PLAYER.shootCd>0,dash:PLAYER.dashCd>0',
  'kasi-quest-2':"shot:held('use')"
 }[slug];
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,260))});
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async route=>{
  const u=new URL(route.request().url()),file=path.resolve(root,'.'+u.pathname);
  if(u.origin!=='https://game.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
  if(u.pathname.endsWith('/'+slug+'/'+(slug==='kasi-quest-2'?'main.mjs':'game.js'))){
   const body=fs.readFileSync(file,'utf8').replace('expedition?.poll();',
     'window.readGame=()=>({running:'+playing+',paused:'+paused+',x:'+actor+'.x,y:'+actor+'.y,'+extra+'});expedition?.poll();');
   return route.fulfill({contentType:'text/javascript',body});
  }
  return route.fulfill({path:file});
 });
 await page.addInitScript(()=>{
  window.pad={id:"Test Bluetooth Pad",index:1,connected:true,mapping:window.innerWidth<500?'':'standard',axes:[0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
  Object.defineProperty(navigator,'getGamepads',{value:()=>[null,pad]});
  window.framesFor=async n=>{while(n--)await new Promise(requestAnimationFrame)};
  window.tapKey=async i=>{pad.buttons[i].pressed=true;await framesFor(2);pad.buttons[i].pressed=false;await framesFor(2)};
 });
 try{
  await page.goto('https://game.test/games/'+slug+'/index.html?scores=0',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.readGame);
  const hit=selector=>page.locator(selector)[phone?'tap':'click']();
  const setup=()=>hit('.padSetup:visible');
  const tap=i=>page.evaluate(i=>tapKey(i),i);
  await setup();
  await page.waitForFunction(()=>document.querySelector('#padStatus').textContent.includes('ready'));
  if(slug==='kasi-quest-2'){
    const labels=await page.innerText('#padPanel');
    assert.match(labels,/Pulse/);
    assert.match(labels,/Jump twice/);
  }
  await tap(2);
  assert.match(await page.innerText('#padTest'),/Square/);
  await hit('#padSensitivity');
  assert.ok(await page.locator('#padPanel').evaluate(el=>el.scrollWidth<=el.clientWidth+2),'panel width');
  await tap(9);
  await page.waitForFunction(s=>!document.querySelector(s).disabled,primary);
  await tap(0);
  if(slug==='space-pilot-platformer' && await page.isVisible('#storyDialog'))await tap(0);
  await page.waitForFunction(()=>readGame().running);
  await page.evaluate(()=>framesFor(5));
  const start=await page.evaluate(()=>readGame());
  await page.evaluate(()=>{pad.axes[0]=1;return framesFor(7)});
  await page.waitForFunction(x=>readGame().x>x,start.x);
  const before=await page.evaluate(()=>readGame());
  await tap(0);
  await page.waitForFunction(y=>readGame().y!==y,before.y);
  await page.evaluate(()=>{pad.axes[0]=0;return framesFor(2)});
  await page.evaluate(()=>{pad.buttons[2].pressed=true});
  await page.waitForFunction(()=>readGame().shot);
  await page.evaluate(async()=>{pad.buttons[2].pressed=false;await framesFor(2)});
  if(slug==='space-pilot-platformer'){
   await tap(1);assert.ok(await page.evaluate(()=>readGame().dash),'shield dash');
  }
  if(slug.startsWith('city')){
   await tap(3);assert.ok(await page.evaluate(()=>readGame().map),'map');
   await tap(1);await page.waitForFunction(()=>readGame().running);
  }
  await tap(9);
  await page.waitForFunction(()=>readGame().paused);
  await setup();await hit('#padClose');await tap(9);
  await page.waitForFunction(()=>readGame().running);
  await page.evaluate(async()=>{pad.axes[0]=1;await framesFor(2);pad.connected=false;await framesFor(2)});
  assert.ok((await page.evaluate(()=>readGame())).paused,'unplug');
  await page.evaluate(async()=>{pad.axes[0]=0;pad.buttons[9].pressed=true;pad.connected=true;await framesFor(3);pad.buttons[9].pressed=false;await framesFor(3)});
  assert.ok((await page.evaluate(()=>readGame())).paused,'reconnect');
  await tap(9);await page.waitForFunction(()=>readGame().running);
  await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.readGame);
  await setup();assert.match(await page.innerText('#padSensitivity'),/Quick/);
  assert.deepEqual(errors,[]);
  console.log('PASS',slug,width);
 } catch(e){
  console.log('FAIL',slug,width,e.stack.slice(0,260),errors.slice(0,3),await page.evaluate(()=>[window.readGame?.(),document.activeElement.id,document.body.innerText.slice(-190)]).catch(()=>null));
  process.exitCode=1;
 }finally{await page.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-webgl']});
 try{for(const width of [1366,390])for(const game of titles)if(!process.argv[2]||game[0].includes(process.argv[2]))await test(browser,game,width);}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
