// Load a genuine pre-Foundry save at the last Steamworks surge.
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
    console.log(mode,'resumed',name,before.foundry.moves);
  }
  async function scene(name,wait=580){
    console.log(mode,name);await page.waitForTimeout(wait);
    if(!process.env.LEAN||['shift','online','gears','drone'].includes(name))await page.screenshot({path:path.join(dir,mode+'-'+name+'.jpg'),quality:91});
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
previous.steam={active:true,started:true,moves:'WESEWES'};
  previous.springs.online=true;
  await open();
  await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,previous]);
  await open();await title('Surge 8 / 8');
  assert.equal(await button('Foundry Line').count(),0);
  await choose('West −4');await title('Foundry online');await scene('unlock');
  await choose('Foundry Line');await title('Foundry Line');await scene('landing');
  const probe=()=>page.evaluate(()=>{
    const s=BABYLON.EngineStore.LastCreatedScene;
    const list=k=>s.meshes.filter(m=>m.isEnabled()&&m.name.startsWith(k));
    return {birds:list('Skimmer').map(m=>m.position.asArray()),drones:list('Inspector').map(m=>m.position.asArray()),
      props:list('SurveyRotor').map(m=>m.rotation.y),presses:list('ForgePress').length,
      gears:['SunGear','ReefGear','FlameGear'].flatMap(k=>list(k).map(m=>m.rotation.z)),
      wheel:list('GovernorWheel').length};
  });
  const a=await probe();
  assert.equal(a.presses,3);assert.equal(a.birds.length,5);assert.equal(a.drones.length,2);assert.equal(a.props.length,4);
  assert.equal(a.gears.length,0);assert.equal(a.wheel,0);
  await page.waitForTimeout(900);const b=await probe();
  if(still)assert.deepEqual(a,b);
  else {
    assert.ok(a.birds.every((h,i)=>h[0]!==b.birds[i][0]||h[2]!==b.birds[i][2]));
    assert.ok(a.drones.every((h,i)=>h[1]!==b.drones[i][1]));
    assert.notEqual(a.drones[0][0]-b.drones[0][0],a.drones[1][0]-b.drones[1][0]);
    assert.notDeepEqual(a.props,b.props);
  }
  async function fire(str){
    for(const c of str)await tap(page.locator('#actions').getByRole('button',{name:new RegExp('^'+c+' ')}));
  }
  await choose('Fire up');await title('Sun · 4 strokes left');await scene('start');
  assert.ok(await button('Undo').isDisabled());
  await click('dockHelp');assert.match(await page.locator('#message').innerText(),/Try press A/);await click('resume');
  await fire('AAAA');await title('Overheated');await scene('trip');await resume('Overheated');
  await choose('Undo');await title('Sun · 1 stroke left');await moves('Undo','Undo','Undo');
  await fire('ABC');await title('Sun ready');await scene('sun');
  await choose('Forge Sun');await title('Reef · 6 strokes left');
  await fire('ABCABC');await title('Steam depleted');await scene('miss');
  assert.equal((await probe()).gears.length,1);
  await resume('Steam depleted');await choose('Retry gear');
  assert.equal((await state()).foundry.moves,'ABCF');
  await fire('AAB');await scene('shift');
  await moves('Steamworks','Foundry Line');await resume('Reef · 3 strokes left');
  await fire('CC');await choose('Forge Reef');await title('Flame · 8 strokes left');
  assert.equal((await probe()).gears.length,2);
  const route=mode==='landscape'?'AABABABB':'ABACCCA';
  await fire(route.slice(0,3));await scene('flip');
  await resume('Flame · 5 strokes left');
  await fire(route.slice(3));await title('Flame ready');await scene('last');
  await choose('Forge Flame');await title('Lift drive ready');await scene('online',1100);
  await resume('Lift drive ready');
  assert.match(await page.locator('#task').innerText(),mode==='landscape'?/Gearsmith.*turning/:/Efficiency star/);
  const final=await state();
  assert.deepEqual(final.foundry,{active:true,started:true,moves:'ABCFAABCCF'+route+'F'});
  assert.deepEqual(final.steam,{active:true,started:true,moves:'WESEWESW'});
  for(const k of ['springs','convoy','ridge','bridge','thaw','aurora','harbour','lantern','night','water','lots'])assert.deepEqual(final[k],previous[k]);
  const before=await probe();assert.equal(before.gears.length,3);
  await choose('Gear train');await scene('gears',1900);
  const after=await probe();
  if(still)assert.deepEqual(before,after);
  else {
    assert.ok(after.gears[0]>before.gears[0]);
    assert.ok(after.gears[1]<before.gears[1]);
    assert.equal(after.gears[0],after.gears[2]);
  }
  await click('home');await choose('Follow drone');await scene('drone',1700);await click('home');
  await choose('Steamworks');assert.equal((await probe()).presses,0);assert.equal((await probe()).wheel,1);
  await moves('Twin Springs','Steamworks','Foundry Line');await title('Lift drive ready');
  await moves('Steamworks','Twin Springs');
  await moves('Beacon Run','Snowbreak Ridge','Lantern Bridge','First Thaw','Sky Islands','Skyrail','Wind Nursery','Harbour','Landing','Build again');await click('restartGame');
  await title('Power a living garden');
  assert.deepEqual((await state()).foundry,{active:false,started:false,moves:''});
  assert.deepEqual(errors,[]);console.log(mode,'PASS');await ctx.close();
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
  try{
    const layouts=process.env.LAND?[process.env.SMALL?['compact',320,568]:['landscape',844,390]]:[['desktop',1366,768],['phone',390,844]];
    for(const layout of layouts)if(!process.env.ONLY||process.env.ONLY===layout[0])await run(browser,...layout);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
