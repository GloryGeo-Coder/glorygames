const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'), fs=require('node:fs'), assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public');
async function run(browser,width,height){
  const phone=width<1000, errors=[];
  const page=await browser.newPage({viewport:{width,height},hasTouch:phone,isMobile:phone});
  page.setDefaultTimeout(9000);
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url()), file=path.resolve(root,'.'+url.pathname);
    if (url.origin!=='https://game.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
    if(url.pathname.endsWith('/game.js')){
      const body=fs.readFileSync(file,'utf8').replace('  bindEvents();resizeCanvas();buildLevel();',
        '  window.qa={player,game,controller,update,draw,triggerGameOver,get state(){return state}}; bindEvents();resizeCanvas();buildLevel();');
      return route.fulfill({body,contentType:'text/javascript'});
    }
    return route.fulfill({path:file});
  });
  await page.addInitScript(()=>{
    const raf=window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame=f=>f.name==='loop'?0:raf(f);
    window.pad={connected:true,mapping:'standard',buttons:Array.from({length:16},()=>({pressed:false})),axes:[0,0]};
    Object.defineProperty(navigator,'getGamepads',{writable:true,value:()=>[pad]});
    window.tick=(buttons=[],axis=0,steps=1)=>{
      pad.buttons.forEach((b,i)=>b.pressed=buttons.includes(i));
      pad.axes[0]=axis;
      qa.controller.poll();
      for(let i=0;i<steps;i++)qa.update(1/120);
    };
    window.press=i=>{tick([i]);tick()};
  });
  await page.goto('https://game.test/games/lost-jungle-3d-temple-of-the-sun/index.html?scores=0');
  const wait=()=>page.waitForFunction(()=>window.qa&&!document.querySelector('#playBtn').disabled);
  await wait();
  const hit=selector=>page.locator(selector)[phone?'tap':'click']();
  await hit('#startOverlay .padSetup');
  await page.evaluate(()=>{
    const idle=pad;
    window.pad={connected:true,mapping:'',buttons:Array.from({length:12},()=>({pressed:false})),axes:[0,0]};
    navigator.getGamepads=()=>[idle,null,pad];
    tick();press(3);tick();
  });
  assert.match(await page.innerText('#padStatus'),/Map buttons/);
  await hit('#padMap');
  await page.evaluate(()=>{tick();press(3);press(3);press(1);press(0);press(2);press(7);tick();press(3)});
  assert.match(await page.innerText('#padStatus'),/Custom buttons/);
  assert.match(await page.innerText('#padTest'),/Cross/);
  await page.evaluate(()=>{press(7);press(3)});
  assert.equal(await page.evaluate(()=>qa.game.storyOpen),true);
  await page.reload();await wait();
  await hit('#startOverlay .padSetup');
  await page.evaluate(()=>{
    pad.mapping='';pad.buttons.length=12;
    tick();tick();press(0);
  });
  assert.match(await page.innerText('#padTest'),/Square/);
  await page.evaluate(()=>{
    navigator.getGamepads=()=>{throw Error('blocked')};
    tick();
  });
  assert.match(await page.innerText('#padStatus'),/blocked/);
  await page.reload();await wait();
  await page.evaluate(()=>{tick();press(13);press(13);press(0)});
  assert.equal(await page.evaluate(()=>document.querySelector('#padPanel').open),true);
  await page.evaluate(()=>{tick([0]);tick();press(2)});
  assert.match(await page.innerText('#padTest'),/Square/);
  await hit('#padSensitivity');await hit('#padSwap');
  assert.match(await page.innerText('#padWest'),/Dash/);
  if(process.env.JUNGLE_SCREENSHOTS)await page.screenshot({path:path.join(process.env.JUNGLE_SCREENSHOTS,'setup-'+width+'.png')});
  await page.evaluate(()=>{press(4);press(5);press(9)});
  assert.equal(await page.evaluate(()=>document.querySelector('#padPanel').open),false);
  await page.reload();await wait();
  assert.match(await page.textContent('#padSensitivity'),/Quick/);
  assert.match(await page.textContent('#padWest'),/Dash/);
  await page.evaluate(async()=>{
    const check=(v,m)=>{if(!v)throw Error(m)};
    const {game,player}=qa;
    tick([0]);check(!qa.state.started,'wake button');tick();press(0);
    check(game.storyOpen,'story');await game.loading;press(0);tick([],0,45);
    const x=player.x;tick([],.15,20);check(player.x===x,'drift');
    tick([],.45,30);const slow=player.vx;tick([],1,25);check(slow>0&&player.vx>slow,'analogue '+[slow,player.vx,player.x,qa.state.paused,game.storyOpen,document.hasFocus(),document.querySelector('#padPanel').open]);
    const ammo=player.ammo;tick([1,15],0,65);check(player.ammo<ammo-1,'held shots');
    tick([0,15]);check(player.vy<0,'jump');tick([2,15]);check(player.dashTimer>0,'dash');
    pad.connected=false;tick();check(qa.state.paused,'disconnect');
    pad.connected=true;tick([9]);check(qa.state.paused,'held reconnect');tick();
    press(13);check(document.activeElement.id==='pauseMapBtn','focus map');press(0);
    check(game.onMap,'map');press(1);check(!game.onMap&&qa.state.paused,'map back');
    press(9);check(!qa.state.paused,'resume');press(9);
  });
  await hit('#pauseOverlay .padSetup');await hit('#padClose');await hit('#resumeBtn');
  await page.evaluate(async()=>{
    qa.triggerGameOver(false,false);press(0);
    if(!qa.game.storyOpen)throw Error('retry');
    await qa.game.loading;
    press(0);
    const {player:p,game:g}=qa;
    for(let i=0;i<900&&g.checkpointIndex<1;i++){
      const edge=p.x+p.w, floor=g.platforms.find(a=>Math.abs(p.y+p.h-a.y)<2&&edge>a.x&&p.x<a.x+a.w);
      const jump=p.onGround&&floor&&floor.x+floor.w-edge<65;
      tick(jump?[15,0]:[15]);
    }
    if(g.checkpointIndex!==1)throw Error('first flag '+p.x);
    tick();qa.draw();
  });
  await page.reload();await wait();
  assert.equal(await page.evaluate(()=>{tick();press(0);return qa.game.checkpointIndex}),1);
  await page.evaluate(()=>{pad.connected=false;tick()});
  assert.equal(await page.evaluate(()=>qa.state.paused),true);
  await hit('#resumeBtn');
  if(phone)await hit('#pauseBtn');else await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(()=>qa.state.paused),true);
  await hit('#resumeBtn');
  assert.deepEqual(errors,[]);
  console.log('PASS',width,height,'setup, settings, buttons, movement, disconnect, map, retry, first flag, reload, fallback');
  await page.close();
}
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROME_BIN});
  try{for(const [w,h] of [[1366,768],[390,844],[844,390],[320,568]])await run(b,w,h)}
  finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
