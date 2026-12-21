// Load a genuine pre-Steamworks save with the coolant puzzle solved.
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
    deviceScaleFactor:Number(process.env.DPR||1),reducedMotion:still?'reduce':'no-preference'});
  let page;
  const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const title=name=>page.getByRole('heading',{name,exact:true}).waitFor();
  // Hit-test each control, then send a real pointer/touch input at its centre.
  const tap=async el=>{
    const [x,y]=await el.evaluate(b=>{
      const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
      if(b.disabled||!b.contains(document.elementFromPoint(x,y)))throw Error('Unreachable '+b.textContent);
      return [x,y];
    });
    if(mobile)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y);
  };
  const click=id=>tap(page.locator('#'+id));
  const button=name=>page.locator('#actions').getByRole('button',{name,exact:true});
  const choose=name=>tap(button(name));
  const moves=async(...list)=>{for(const k of list)await choose(k)};
  async function open(){
    if(page)await page.close();
    page=await ctx.newPage();
    page.setDefaultTimeout(100000);
    page.on('pageerror',e=>console.error(e.message)||errors.push(e.message.slice(0,140)));
    page.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,140));errors.push(m.text().slice(0,140))}});
    await page.goto(url);
    await page.waitForSelector('main',{state:'visible'});
    assert.equal(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),still);
  }
  async function resume(name){
    const before=await state();await open();await title(name);
    assert.deepEqual(await state(),before);
    console.log(mode,'resumed',name,before.steam.moves);
  }
  async function scene(name,wait=580){
    console.log(mode,name);await page.waitForTimeout(wait);
    if(!process.env.LEAN||['shift','online','wheel','drone'].includes(name))await page.screenshot({path:path.join(dir,mode+'-'+name+'.jpg'),quality:91});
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
  previous.aurora.guides='121020';
  previous.thaw={active:true,started:true,pipe:'NEESSEN',heat:'LPLPPL'};
  previous.bridge={active:true,started:true,spans:'PAP',trips:'ABACDBAB'};
  previous.ridge={active:true,started:true,fence:'1',runs:'001221'};
  previous.dusk=true;
  previous.ridge.runs='0012210';
  previous.convoy={active:true,started:true,cells:'153426',moves:'001201212'};
  previous.springs={active:true,started:true,layout:mobile?'201':'012',taps:'01122012011220',online:false};
  await open();
  await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,previous]);
  await open();await title('Two equal loops');
  assert.equal(await button('Steamworks').count(),0);
  await choose('Start turbines');await title('Twin Springs online');await scene('unlock');
  const probe=()=>page.evaluate(()=>{
    const s=BABYLON.EngineStore.LastCreatedScene;
    const list=k=>s.meshes.filter(m=>m.isEnabled()&&m.name.startsWith(k));
    return {birds:list('Skimmer').map(m=>m.position.asArray()),drones:list('Inspector').map(m=>m.position.asArray()),
      props:list('SurveyRotor').map(m=>m.rotation.y),hands:list('GaugeHand').map(m=>m.rotation.z),
      wheel:list('GovernorWheel').map(m=>m.rotation.z),lamp:list('StationLight').length,tanks:list('HydroTank').length};
  });
  assert.equal((await probe()).wheel.length,0);
  await choose('Steamworks');await title('Steamworks');await scene('landing');
  const a=await probe();
  assert.equal(a.tanks,0);assert.equal(a.birds.length,5);assert.equal(a.drones.length,2);assert.equal(a.props.length,4);
  assert.equal(a.lamp,0);assert.equal(a.wheel.length,1);
  await page.waitForTimeout(900);const b=await probe();
  if(still)assert.deepEqual(a,b);
  else {
    assert.ok(a.birds.every((h,i)=>h[0]!==b.birds[i][0]||h[2]!==b.birds[i][2]));
    assert.ok(a.drones.every((h,i)=>h[1]!==b.drones[i][1]));
    assert.notEqual(a.drones[0][0]-b.drones[0][0],a.drones[1][0]-b.drones[1][0]);
    assert.notDeepEqual(a.props,b.props);assert.notDeepEqual(a.wheel,b.wheel);
  }
  const keyName={W:'West −4',S:'Split −2/−2',E:'East −4'};
  const vent=async str=>{console.log(mode,'vent',str);await moves(...[...str].map(k=>keyName[k]))};
  await choose('Start shift');await title('Surge 1 / 8');await scene('start');
  assert.ok(await button('Undo').isDisabled());
  await click('dockHelp');assert.match(await page.locator('#message').innerText(),/Try West/);await click('resume');
  await vent('E');await title('Safety cutoff');await scene('trip');
  await resume('Safety cutoff');
  await choose('Undo');await title('Surge 1 / 8');
  await vent('E');await choose('Retry');
  await vent('WEWEWESW');await title('Final imbalance');await scene('miss');
  await resume('Final imbalance');await choose('Retry');
  const route=mode==='landscape'?'WEWESEWS':'WESEWESW';
  await vent(route.slice(0,3));await title('Surge 4 / 8');await scene('shift');
  const c=await probe();
  assert.ok(c.hands[0]>0&&c.hands[1]<0);
  await moves('Twin Springs','Steamworks');await resume('Surge 4 / 8');
  assert.ok(await button(keyName[route[2]]).isDisabled());
  assert.equal((await state()).steam.moves,route.slice(0,3));
  await vent(route.slice(3,7));await title('Surge 8 / 8');await scene('last');
  await vent(route[7]);await title('Foundry online');await scene('online');
  await resume('Foundry online');
  assert.match(await page.locator('#task').innerText(),mode==='landscape'?/Steamkeeper.*steady/:/Precision star/);
  const final=await state();
  assert.deepEqual(final.steam,{active:true,started:true,moves:route});
  assert.deepEqual(final.springs,{...previous.springs,online:true});
  for(const k of ['convoy','ridge','bridge','thaw','aurora','harbour','lantern','night','water','lots'])assert.deepEqual(final[k],previous[k]);
  assert.equal((await probe()).lamp,1);
  for(const [label,shot] of [['Flywheel','wheel'],['Follow drone','drone'],['Explore','wide']]){
    await choose(label);await scene(shot,1800);await click('home');
  }
  await choose('Twin Springs');assert.equal((await probe()).tanks,3);
  assert.equal((await probe()).drones.length,0);
  await moves('Beacon Run','Snowbreak Ridge','Lantern Bridge','First Thaw','Sky Islands','Skyrail','Wind Nursery','Harbour','Landing','Build again');await click('restartGame');
  await title('Power a living garden');
  assert.deepEqual((await state()).steam,{active:false,started:false,moves:''});
  assert.deepEqual(errors,[]);console.log(mode,'PASS');await ctx.close();
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
  try{
    const layouts=process.env.LAND?[process.env.SMALL?['compact',320,568]:['landscape',844,390]]:[['desktop',1366,768],['phone',390,844]];
    for(const layout of layouts)if(!process.env.ONLY||process.env.ONLY===layout[0])await run(browser,...layout);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
