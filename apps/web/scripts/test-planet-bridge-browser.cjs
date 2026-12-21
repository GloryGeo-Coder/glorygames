// Load a genuine pre-bridge state one choice from completing First Thaw.
const {chromium}=require(process.env.PLAYWRIGHT_PATH);
const path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const key='wga_planet_builders_first_light_v1',dir=process.env.SHOTS;
const url=process.env.PLANET_URL||pathToFileURL(path.join(dir,'First-Light.html')).href;
const previous={
     copper:true,quartz:true,solar:[.35,3.92],angle:60,powered:true,pump:[4.67,1.84],garden:[1.94,-.14],
     done:true,zone:0,salvage:[true,true],lots:['wind','hab','relay','hab','wind','relay'],dusk:false,
     night:{orders:['TSTS',''],active:false,site:1},water:{active:false,crew:8,stage:6,turns:[2,1,3],orders:'BEBME'},
     flight:{active:false,stage:4,orders:'LLCRCR'},bloom:{active:false,stage:6,flow:'RMRRRRMM',song:'2012'},
     reef:{active:false,started:true,jets:'102120',beds:7,seen:7},passage:{active:false,started:true,taps:'00111222',moves:'SSRSSRSS'},aurora:{active:true,started:true,dials:"0112",guides:"12102"},rail:{active:true,started:true,rig:"ACAC",drive:"CDBBDCCB"},nursery:{active:true,started:true,sails:"312",orders:"012020"},harbour:{active:true,started:true,cells:"22323",legs:"12030",built:3},lantern:{active:false,route:'1235467',charges:'01021020',notes:'2012'}
 };
async function run(browser,mode,width,height){
  const mobile=mode!=='desktop',still=mode==='compact',errors=[];
  const ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,
    reducedMotion:still?'reduce':'no-preference'});
  let page;
  const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const title=name=>page.getByRole('heading',{name,exact:true}).waitFor();
  const tap=el=>mobile?el.tap():el.click();
  const click=id=>tap(page.locator('#'+id));
  const button=name=>page.locator('#actions').getByRole('button',{name,exact:true});
  const choose=name=>tap(button(name));
  const moves=async(...list)=>{for(const k of list)await choose(k)};
  async function open(){
    if(page)await page.close();
    page=await ctx.newPage();
    page.setDefaultTimeout(42000);
    page.on('pageerror',e=>errors.push(e.message.slice(0,140)));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,140))});
    await page.goto(url);
    await page.waitForSelector('main',{state:'visible'});
    assert.equal(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),still);
  }
  async function resume(name){
    const before=await state();await open();await title(name);
    assert.deepEqual(await state(),before);
    console.log(mode,'resumed',name,before.bridge.spans,before.bridge.trips);
  }
  async function scene(name,wait=1450){
    await page.waitForTimeout(wait);
    await page.screenshot({path:path.join(dir,mode+'-'+name+'.jpg'),quality:91});
    const fit=await page.evaluate(()=>{
      const box=id=>document.getElementById(id).getBoundingClientRect();
      const controls=[...document.querySelectorAll('#actions button')];
      const inv=box('inventory'),save=box('save'),task=box('task'),panel=document.getElementById('task');
      return document.documentElement.scrollWidth<=innerWidth&&
        (save.width===0||save.x>=inv.right||save.bottom<=inv.y||save.y>=inv.bottom||save.right<=inv.x)&&
        (task.height===0||task.top>=0&&task.bottom<=innerHeight&&panel.scrollHeight<=panel.clientHeight+1)&&
        controls.every(b=>{
          const r=b.getBoundingClientRect();
          return !r.width||b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        });
    });
    assert.ok(fit,mode+' layout '+name);
    assert.deepEqual(errors,[]);
  }
  await open();
  previous.aurora.guides='121020';
  previous.thaw={active:true,started:true,pipe:'NEESSEN',heat:'LPLPP'};
  previous.dusk=true;
  await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,previous]);
  await open();await title('Share the heat');
  assert.equal(await button('Lantern Bridge').count(),0);
  await tap(page.locator('#actions button').filter({hasText:/^Lodge /}));
  await title('First Thaw complete');await choose('Lantern Bridge');await title('Lantern Bridge');
  await scene('gorge',1800);
  const probe=()=>page.evaluate(()=>{
    const s=BABYLON.EngineStore.LastCreatedScene;
    const list=k=>s.meshes.filter(m=>m.isEnabled()&&m.name.startsWith(k));
    return {harts:list('StarHart').map(m=>m.position.asArray()),tails:list('HartTail').map(m=>m.rotation.y),
      rafts:list('IceRaft').map(m=>m.position.z),spans:list('Span').length,pump:list('HeatPump').length,
      light:list('GuideLantern').map(m=>m.position.x),falls:list('VeilFalls').length};
  });
  const a=await probe();await page.waitForTimeout(880);const b=await probe();
  assert.equal(a.harts.length,5);assert.equal(a.rafts.length,14);assert.equal(a.pump,0);assert.equal(a.falls,1);
  assert.equal(a.spans,0);
  if(still)assert.deepEqual(a,b);
  else{assert.equal(new Set(a.tails.map((v,i)=>v-b.tails[i])).size,5);assert.notDeepEqual(a.rafts,b.rafts)}
  const select=name=>tap(page.locator('#actions button').filter({hasText:new RegExp('^'+name+' ')}).first());
  await choose('Start bridge');await select('Arch');
  assert.ok(await button('Arch · 2').isDisabled());
  await select('Plank');await select('Plank');await title('Load test failed');await scene('load');
  await choose('Rebuild');await select('Plank');await resume('Centre span');
  assert.equal((await probe()).spans,1);
  await click('dockHelp');assert.match(await page.locator('#message').innerText(),/Arch/);await click('resume');
  await select('Arch');await scene('build');await select('Plank');await title('Light the crossing');
  assert.equal((await probe()).spans,3);
  await scene('bridge');await click('twilight');
  await select('Flick');await resume('Choose a companion');
  assert.equal((await state()).bridge.trips,'A');
  await choose('Undo');
  const skip=async()=>{
    if(!still)await choose('Skip animation');
  };
  await select('Rune');await select('Flick');await skip();await title('Bring back the light');
  assert.ok(await button('Rune · 8').isDisabled());
  await select('Flick');await skip();await select('Moss');await select('Fern');await skip();
  await title('Lantern too dim');await choose('Relight');assert.equal((await state()).bridge.spans,'PAP');
  await click('dockHelp');assert.match(await page.locator('#message').innerText(),/Flick/);await click('resume');
  await select('Flick');await select('Moss');
  if(!still){
    await page.waitForFunction(()=>BABYLON.EngineStore.LastCreatedScene.getMeshByName('GuideLantern').position.x>-811);
    await scene('crossing',70);
  }
  await title('Bring back the light');await scene('return',400);
  await select('Flick');await skip();await resume('Light the crossing');
  assert.equal((await state()).bridge.trips,'ABA');
  await moves('First Thaw','Sky Islands','First Thaw','Lantern Bridge');
  assert.equal((await state()).bridge.trips,'ABA');
  await select('Fern');await select('Rune');await skip();await select('Moss');await skip();
  await select('Flick');await select('Moss');await title('Lantern Bridge complete');await scene('complete');
  await resume('Lantern Bridge complete');
  const final=await state();
  assert.deepEqual(final.bridge,{active:true,started:true,spans:'PAP',trips:'ABACDBAB'});
  assert.equal(final.thaw.heat,'LPLPPL');
  for(const k of ['aurora','harbour','lantern','night','water','lots'])assert.deepEqual(final[k],previous[k]);
  assert.ok((await probe()).harts.every(([x])=>x>-807.32));
  await click('twilight');await choose('Watch herd');await scene('herd',2200);await click('home');
  await choose('Explore');await scene('wide',1700);await click('home');
  await choose('First Thaw');await title('First Thaw complete');assert.equal((await probe()).falls,0);
  await moves('Sky Islands','Skyrail','Wind Nursery','Harbour','Landing','Build again');await click('restartGame');
  await title('Power a living garden');
  assert.deepEqual((await state()).bridge,{active:false,started:false,spans:'',trips:''});

  assert.deepEqual(errors,[]);console.log(mode,'PASS');await ctx.close();
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
  try{
    const layouts=process.env.LAND?[process.env.SMALL?['compact',320,568]:['landscape',844,390]]:[['desktop',1366,768],['phone',390,844]];
    for(const layout of layouts)await run(browser,...layout);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
