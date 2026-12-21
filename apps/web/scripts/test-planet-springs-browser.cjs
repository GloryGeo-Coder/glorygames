// Load a genuine pre-island state one choice from completing Beacon Run.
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
    page.setDefaultTimeout(85000);
    page.on('pageerror',e=>console.error(e.message)||errors.push(e.message.slice(0,140)));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,140))});
    await page.goto(url);
    await page.waitForSelector('main',{state:'visible'});
    assert.equal(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),still);
  }
  async function resume(name){
    const before=await state();await open();await title(name);
    assert.deepEqual(await state(),before);
    console.log(mode,'resumed',name,before.springs.layout,before.springs.taps);
  }
  async function scene(name,wait=1450){
    console.log(mode,name);await page.waitForTimeout(wait);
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
  previous.aurora.guides='121020';
  previous.thaw={active:true,started:true,pipe:'NEESSEN',heat:'LPLPPL'};
  previous.bridge={active:true,started:true,spans:'PAP',trips:'ABACDBAB'};
  previous.ridge={active:true,started:true,fence:'1',runs:'001221'};
  previous.dusk=true;
  previous.ridge.runs='0012210';
  previous.convoy={active:true,started:true,cells:'153426',moves:'00120121'};
  await open();
  await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,previous]);
  await open();await title('Turn 9 / 9 · Wait −1');
  assert.equal(await button('Twin Springs').count(),0);
  await choose('Sun');if(!still&&await button('Skip animation').isVisible())await choose('Skip animation');await title('Frostline Basin complete');await scene('unlock');
  await choose('Twin Springs');await title('Twin Springs');await scene('landing');
  const probe=()=>page.evaluate(()=>{
    const s=BABYLON.EngineStore.LastCreatedScene;
    const list=k=>s.meshes.filter(m=>m.isEnabled()&&m.name.startsWith(k));
    return {birds:list('Skimmer').map(m=>m.position.asArray()),wings:list('PortFin').map(m=>m.rotation.x),
      fans:list('BrassFan').map(m=>m.rotation.y),water:list('Coolant').map(m=>m.scaling.y),tanks:list('HydroTank').length};
  });
  const a=await probe();console.log(mode,a);
  assert.equal(a.birds.length,5);assert.equal(a.tanks,0);
  await page.waitForTimeout(700);const b=await probe();
  if(still)assert.deepEqual(a,b);
  else {
    assert.ok(a.birds.every((h,i)=>h[0]!==b.birds[i][0]||h[2]!==b.birds[i][2]));
    assert.notDeepEqual(a.wings,b.wings);
    assert.deepEqual(a.fans,b.fans);
  }
  const layout=mobile?'201':'012',label=k=>[8,5,3][k]+' L';
  const pour=async str=>moves(...[...str].map(label));
  await choose('Build station');await title('Fit the west tank');
  await pour(layout[0]);await resume('Fit the centre tank');
  assert.ok(await button(label(layout[0])).isDisabled());
  await pour(layout.slice(1));await title('Choose a source');
  await choose('Undo');await title('Fit the east tank');await pour(layout[2]);
  await scene('start');assert.equal((await probe()).tanks,3);
  assert.ok(await button('3 L').isDisabled());
  await click('dockHelp');assert.match(await page.locator('#message').innerText(),/8 L into 5 L/);await click('resume');
  await pour('0');await resume('From 8 L · choose target');
  assert.ok(await button('8 L').isDisabled());await choose('Cancel');
  await pour('0110'.repeat(5));await title('Pump out of charge');await scene('spent',300);
  await resume('Pump out of charge');await choose('Undo');await pour('10');await choose('Refill');
  await click('twilight');await pour('0112');await resume('Choose a source');
  await scene('split');
  await moves('Beacon Run','Snowbreak Ridge','Beacon Run','Twin Springs');
  assert.equal((await state()).springs.taps,'0112');
  await pour('2012011220');await title('Two equal loops');
  await choose('Undo');await pour('20');await resume('Two equal loops');await scene('ready');
  await choose('Start turbines');await title('Twin Springs online');await scene('online');
  await resume('Twin Springs online');
  const final=await state();
  assert.deepEqual(final.springs,{active:true,started:true,layout,taps:'01122012011220',online:true});
  assert.equal(final.convoy.moves,'001201212');
  for(const k of ['ridge','bridge','thaw','aurora','harbour','lantern','night','water','lots'])assert.deepEqual(final[k],previous[k]);
  const end=await probe();assert.equal(end.fans.length,2);
  await choose('Turbines');await scene('turbines',1700);await click('home');
  if(still)assert.deepEqual((await probe()).fans,end.fans);
  else assert.notDeepEqual((await probe()).fans,end.fans);
  await choose('Follow skimmer');await scene('bird',1800);await click('home');
  await choose('Explore');await scene('wide');await click('home');
  await moves('Beacon Run','Snowbreak Ridge','Lantern Bridge','First Thaw','Sky Islands','Skyrail','Wind Nursery','Harbour','Landing','Build again');await click('restartGame');
  await title('Power a living garden');
  assert.deepEqual((await state()).springs,{active:false,started:false,layout:'',taps:'',online:false});
  assert.deepEqual(errors,[]);console.log(mode,'PASS');await ctx.close();
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
  try{
    const layouts=process.env.LAND?[process.env.SMALL?['compact',320,568]:['landscape',844,390]]:[['desktop',1366,768],['phone',390,844]];
    for(const layout of layouts)if(!process.env.ONLY||process.env.ONLY===layout[0])await run(browser,...layout);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
