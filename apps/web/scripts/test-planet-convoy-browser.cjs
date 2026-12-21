// Load a genuine pre-convoy state one choice from completing Snowbreak Ridge.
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
    page.on('pageerror',e=>console.error(e.message)||errors.push(e.message.slice(0,140)));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,140))});
    await page.goto(url);
    await page.waitForSelector('main',{state:'visible'});
    assert.equal(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),still);
  }
  async function resume(name){
    const before=await state();await open();await title(name);
    assert.deepEqual(await state(),before);
    console.log(mode,'resumed',name,before.convoy.cells,before.convoy.moves);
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
  previous.aurora.guides='121020';
  previous.thaw={active:true,started:true,pipe:'NEESSEN',heat:'LPLPPL'};
  previous.bridge={active:true,started:true,spans:'PAP',trips:'ABACDBAB'};
  previous.ridge={active:true,started:true,fence:'1',runs:'001221'};
  previous.dusk=true;
  await open();
  await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,previous]);
  await open();await title('Shift 7 / 7 · Centre');
  assert.equal(await button('Beacon Run').count(),0);
  await choose('West');await title('Snowbreak Ridge complete');await scene('unlock',180);
  await choose('Beacon Run');await title('Beacon Run');await scene('lake');
  await choose('Load convoy');await scene('load',320);
  const probe=()=>page.evaluate(()=>{
    const s=BABYLON.EngineStore.LastCreatedScene;
    const list=k=>s.meshes.filter(m=>m.isEnabled()&&m.name.startsWith(k));
    return {harts:list('StarHart').map(m=>m.position.asArray()),rigs:list('Snowcat').map(m=>m.position.x),
      beam:list('Searchlight')[0]?.rotation.y,lens:list('Fresnel').length,cells:list('HeatCell').length,spans:list('Span').length};
  });
  const a=await probe();assert.equal(a.rigs.length,3);assert.equal(a.cells,0);
  assert.equal(a.spans,0);assert.equal(a.beam,undefined);assert.equal(a.harts.length,5);
  await page.waitForTimeout(620);const b=await probe();
  if(still)assert.deepEqual(a,b);
  else assert.ok(a.harts.every((h,i)=>h[0]!==b.harts[i][0]||h[2]!==b.harts[i][2]));
  await choose('Cell 1');await resume('Load Ember · 6');
  assert.ok(await button('Cell 1').isDisabled());
  await choose('Cell 2');await title('Load mismatch');await choose('Undo');
  await click('dockHelp');assert.match(await page.locator('#message').innerText(),/cell 5/);await click('resume');
  await moves('Cell 5','Cell 3','Cell 4','Cell 2','Cell 6');
  await scene('ready',460);
  assert.equal((await probe()).cells,6);
  await choose('Undo');await title('Load Sun · 8');await choose('Cell 6');
  const go=async name=>{await choose(name);if(!still)await choose('Skip animation')};
  await choose('Ember');
  if(!still)await scene('drive',750);
  await resume('Turn 2 / 9 · Wait −1');
  assert.equal((await state()).convoy.moves,'0');
  await go('Ember');await go('Ember');await title('Engine frozen');await scene('frozen',150);
  await resume('Engine frozen');await choose('Restart run');
  assert.equal((await state()).convoy.cells,'153426');
  await go('Ember');await go('Ember');await go('Ember');await choose('Undo');
  await title('Turn 3 / 9 · Wait −3');
  await go('Tide');await go('Sun');
  await moves('Snowbreak Ridge','Lantern Bridge','Snowbreak Ridge','Beacon Run');
  await resume('Turn 5 / 9 · Wait −1');
  assert.equal((await state()).convoy.moves,'0012');
  await go('Ember');assert.ok(await button('Ember').isDisabled());
  await go('Tide');await scene('cold');
  await go('Sun');await go('Tide');await choose('Sun');
  await title('Frostline Basin complete');await scene('complete');
  await resume('Frostline Basin complete');
  const final=await state();
  assert.deepEqual(final.convoy,{active:true,started:true,cells:'153426',moves:'001201212'});
  assert.equal(final.ridge.runs,'0012210');
  for(const k of ['bridge','thaw','aurora','harbour','lantern','night','water','lots'])assert.deepEqual(final[k],previous[k]);
  const end=await probe();assert.ok(end.rigs.every(x=>x>-806));assert.ok(end.lens);
  await choose('Beacon view');await scene('tower',1800);await click('home');
  const sweep=(await probe()).beam;
  assert.ok(Number.isFinite(sweep));
  if(still)assert.equal(sweep,end.beam);
  else assert.notEqual(sweep,end.beam);
  await click('twilight');await choose('Watch herd');await scene('herd',1800);await click('home');
  await choose('Explore');await scene('wide');await click('home');
  await moves('Snowbreak Ridge','Lantern Bridge','First Thaw','Sky Islands','Skyrail','Wind Nursery','Harbour','Landing','Build again');await click('restartGame');
  await title('Power a living garden');
  assert.deepEqual((await state()).convoy,{active:false,started:false,cells:'',moves:''});
  assert.deepEqual(errors,[]);console.log(mode,'PASS');await ctx.close();
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
  try{
    const layouts=process.env.LAND?[process.env.SMALL?['compact',320,568]:['landscape',844,390]]:[['desktop',1366,768],['phone',390,844]];
    for(const layout of layouts)if(!process.env.ONLY||process.env.ONLY===layout[0])await run(browser,...layout);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
