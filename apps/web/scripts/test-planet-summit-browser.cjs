// Load a genuine 5.3 save before the final gear is forged.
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
    console.log(mode,'resumed',name,before.summit.moves);
  }
  async function scene(name,wait=580){
    console.log(mode,name);await page.waitForTimeout(wait);
    if(!process.env.LEAN||['seeds','online','beacon','star'].includes(name))await page.screenshot({path:path.join(dir,mode+'-'+name+'.jpg'),quality:91});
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
  previous.steam={active:true,started:true,moves:'WESEWESW'};
  previous.springs.online=true;
  previous.foundry={active:true,started:true,moves:'ABCFAABCCFABACCCA'};
  await open();
  await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,previous]);
  await open();await title('Flame ready');
  assert.equal(await button('Summit Lift').count(),0);
  await choose('Forge Flame');await title('Lift drive ready');await scene('unlock');
  await choose('Summit Lift');await title('Summit Lift');await scene('landing',1100);
  const probe=()=>page.evaluate(()=>{
    const s=BABYLON.EngineStore.LastCreatedScene;
    const list=k=>s.meshes.filter(m=>m.isEnabled()&&m.name.startsWith(k));
    return {birds:list('Skimmer').map(m=>m.position.asArray()),drones:list('Inspector').map(m=>m.position.asArray()),
      gears:['SunGear','ReefGear','FlameGear'].flatMap(k=>list(k).map(m=>m.rotation.z)),presses:list('ForgePress').length,
      car:list('SummitCar')[0]?.position.y,weight:list('Ballast')[0]?.position.y,ropes:list('HoistCable').map(m=>m.scaling.y),
      boxes:['CisternCrate','SeedCrate','BeaconCrate'].flatMap(k=>list(k).map(m=>m.position.x)),
      star:list('SummitStar')[0]?.rotation.y};
  });
  const base=await probe();
  assert.equal(base.presses,0);assert.equal(base.gears.length,3);assert.equal(base.ropes.length,4);
  assert.equal(base.star,undefined);assert.equal(base.drones.length,2);assert.equal(base.birds.length,5);
  const shift=async path=>{for(const c of path)await choose(({S:'Sun +1',R:'Reef +2',F:'Flame +3'})[c])};
  await choose('Load water');await title('Water · dock 5');await scene('start');
  assert.ok(await button('Undo').isDisabled());
  await click('dockHelp');assert.match(await page.locator('#message').innerText(),/Try Reef/);await click('resume');
  await shift('S');assert.ok(await button('Sun +1').isDisabled());
  await shift('RS');await title('Overpressure');await scene('trip');await resume('Overpressure');
  await choose('Retry leg');await shift('R');await scene('water');
  await moves('Foundry','Summit Lift');await resume('Water · dock 5');
  const middle=await probe();
  assert.ok(middle.car>base.car&&middle.weight<base.weight&&middle.ropes[0]<base.ropes[0]&&middle.ropes[1]>base.ropes[1]);
  assert.ok(middle.gears[0]<base.gears[0]&&middle.gears[1]>base.gears[1]);
  await shift('F');await title('Water at dock 5');await choose('Unload water');await scene('delivery',1200);
  assert.ok(await button('Undo').isDisabled());await shift('R');await title('Hot vent');await resume('Hot vent');
  await choose('Retry leg');assert.equal((await state()).summit.moves,'RFD');
  await shift('FS');await scene('seeds');await resume('Seeds · dock 12');
  await shift('F');await choose('Unload seeds');await title('Beacon · dock 22');
  await shift('FRF');await title('No steam');await moves('Undo','Undo');
  await shift('S');await title('Hot vent');await choose('Retry leg');
  const route=mode==='landscape'?'RSRSFS':'RFSFS';
  await shift(route.slice(0,2));await scene('beacon',1200);await resume('Beacon · dock 22');
  await shift(route.slice(2));await title('Beacon at dock 22');await scene('summit');
  await choose('Unload beacon');await title('Ember Isles complete');await scene('online',2100);
  await resume('Ember Isles complete');
  const finish=await state();
  assert.equal(finish.summit.moves,'RFDFSFD'+route+'D');
  assert.equal(finish.summit.best,finish.summit.moves);
  assert.match(await page.locator('#task').innerText(),mode==='landscape'?/Best run · 11/:/Ten-shift star/);
  for(const k of ['steam','springs','convoy','ridge','bridge','thaw','aurora','harbour','lantern','night','water','lots'])assert.deepEqual(finish[k],previous[k]);
  const a=await probe();assert.equal(a.boxes.length,3);assert.ok(a.boxes.every(x=>Math.abs(x+1210)>2));
  assert.ok(a.star!==undefined);
  await choose('Summit view');await scene('star',1800);const b=await probe();
  if(still)assert.deepEqual(a,b);
  else {
    assert.notEqual(a.star,b.star);
    assert.ok(a.birds.every((v,i)=>v[0]!==b.birds[i][0]));
    assert.ok(a.drones.every((v,i)=>v[1]!==b.drones[i][1]));
  }
  await click('home');await choose('Full tower');await scene('panorama',1650);await click('home');
  await choose('Foundry');assert.equal((await probe()).presses,3);assert.equal((await probe()).car,undefined);
  await moves('Steamworks','Foundry Line','Summit Lift');await title('Ember Isles complete');
  await choose('Replay lift');await shift('F');await resume('Water · dock 5');
  assert.equal((await state()).summit.best,finish.summit.moves);
  await moves('Foundry','Steamworks','Twin Springs','Beacon Run','Snowbreak Ridge','Lantern Bridge','First Thaw','Sky Islands','Skyrail','Wind Nursery','Harbour','Landing','Build again');await click('restartGame');
  await title('Power a living garden');assert.deepEqual((await state()).summit,{active:false,started:false,moves:'',best:''});
  assert.deepEqual(errors,[]);console.log(mode,'PASS');await ctx.close();
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
  try{
    const layouts=process.env.LAND?[process.env.SMALL?['compact',320,568]:['landscape',844,390]]:[['desktop',1366,768],['phone',390,844]];
    for(const layout of layouts)if(!process.env.ONLY||process.env.ONLY===layout[0])await run(browser,...layout);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
