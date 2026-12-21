// Load a genuine pre-basin state one command from the Aurora Passage finale.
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
    console.log(mode,'resumed',name,before.thaw.pipe,before.thaw.heat);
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
  const actors=()=>page.evaluate(()=>{
    const s=BABYLON.EngineStore.LastCreatedScene;
    const list=k=>s.meshes.filter(m=>m.isEnabled()&&m.name.startsWith(k));
    return {bodies:list('StarHart').map(m=>m.position.asArray()),heads:list('HartHead').map(m=>m.rotation.z),
      ears:list('HartEar').map(m=>m.rotation.x),necks:list('HartNeck').map(m=>m.rotation.z),
      tails:list('HartTail').map(m=>m.rotation.y),tracks:list('Hart tracks').length,
      prints:list('Hart tracks').some(m=>m.getVerticesData('position').some(x=>Math.abs(x)>.1)),
      legs:list('HartThigh').map(m=>m.rotation.z),pipes:list('HotPipe').length,storm:list('Basin snowfall').length,
      camera:s.activeCamera.position.x,old:list('Whale calf').length};
  });
  async function wildlife(){
    const a=await actors();await page.waitForTimeout(1080);const b=await actors();
    assert.equal(a.old,0);assert.equal(a.bodies.length,5);assert.equal(a.legs.length,20);
    assert.equal(a.ears.length,10);assert.equal(a.necks.length,5);assert.equal(a.tails.length,5);
    assert.equal(a.tracks,still?0:1);
    for(const part of ['necks','ears','tails']){
      if(still)assert.deepEqual(a[part],b[part]);
      else assert.equal(new Set(b[part].map((v,i)=>v-a[part][i])).size,a[part].length);
    }
    assert.ok(a.bodies.every(([x,y,z])=>Math.abs(x+810)<5&&Math.abs(z)<5&&Math.abs(y)<.17));
    if(still){assert.deepEqual(a.heads,b.heads);assert.deepEqual(a.bodies,b.bodies)}
    else{
      const changes=b.heads.map((x,i)=>x-a.heads[i]);
      assert.ok(changes.every(x=>x!==0));assert.equal(new Set(changes).size,5);
      assert.notDeepEqual(a.legs,b.legs);
    }
  }
  const valve=k=>tap(page.locator('#actions button').filter({hasText:new RegExp('^'+k+' ')}));
  const heat=async str=>{for(const k of str)await valve({L:'Lodge',P:'Pool',S:'Split'}[k])};
  await open();
  await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,previous]);
  await open();await title('Cross at height 3');
  assert.equal(await button('First Thaw').count(),0);
  await choose('Jade +1');await title('Sky Islands complete');await scene('handoff');
  const island=await state();
  await choose('First Thaw');await title('First Thaw');await scene('basin',2000);await wildlife();
  if(!still)await page.waitForFunction(()=>BABYLON.EngineStore.LastCreatedScene.getMeshByName('Hart tracks')
    .getVerticesData('position').some(x=>Math.abs(x)>.1));
  // Check the sightline in 3D separately from the HUD bounds.
  const blocked=await page.evaluate(()=>{
    const s=BABYLON.EngineStore.LastCreatedScene,eye=s.activeCamera.position;
    return ['HeatPump','FrostLodge','MineralPool'].filter(name=>{
      const centre=s.getMeshByName(name).getBoundingInfo().boundingBox.centerWorld;
      const line=centre.subtract(eye),length=line.length();
      const hit=s.pickWithRay(new BABYLON.Ray(eye,line.normalize(),length),m=>m.isEnabled()&&m.name.startsWith('IcePeak'));
      return hit?.hit&&hit.distance<length;
    });
  });
  assert.deepEqual(blocked,[],mode+' mountain occlusion');
  await choose('Lay pipes');await title('Connect the coils');await scene('build',1900);
  await click('dockHelp');assert.match(await page.locator('#message').innerText(),/Go North/);await click('resume');
  await moves('East B2','East C2','East D2');await title('Line blocked');await choose('Reroute');
  await page.waitForTimeout(950);
  await tap(page.locator('#pins button').getByText('A1',{exact:true}));await choose('East B1');
  await resume('Connect the coils');assert.equal((await actors()).pipes,5);
  await choose('Undo');assert.equal((await state()).thaw.pipe,'N');
  await moves('East B1','East C1','South C2','South C3');
  await scene('coils');assert.equal((await actors()).pipes,8);
  await moves('East D3','North D2');await resume('Share the heat');
  assert.equal((await actors()).pipes,10);assert.equal((await actors()).storm,still?0:1);
  await scene('pump');assert.ok(await button('Pool 2/6').isDisabled());
  await click('dockHelp');assert.match(await page.locator('#message').innerText(),/Lodge/);await click('resume');
  await heat('LPLPPS');await title('Too cold at dawn');await scene('cold');
  await choose('Retry storm');assert.equal((await state()).thaw.pipe,'NEESSEN');
  await heat('LPL');await click('twilight');await resume('Share the heat');await scene('storm',2300);
  assert.equal((await state()).dusk,true);
  await moves('Sky Islands','First Thaw');await title('Share the heat');
  assert.equal((await state()).thaw.heat,'LPL');
  await heat('PPS');await choose('Undo');await heat('L');await title('First Thaw complete');
  await scene('thaw',3950);await resume('First Thaw complete');await scene('reopen');
  const win=await state();
  assert.deepEqual(win.thaw,{active:true,started:true,pipe:'NEESSEN',heat:'LPLPPL'});
  for(const k of ['aurora','rail','nursery','harbour','lantern','water','reef','lots','passage'])assert.deepEqual(win[k],island[k]);
  assert.equal((await actors()).storm,0);await wildlife();
  await choose('Follow herd');await scene('herd',1950);
  assert.ok(Math.abs((await actors()).camera+810)<7);await click('home');
  await choose('Explore');await scene('wide',1750);await click('home');
  await moves('Sky Islands','Skyrail','Wind Nursery','Harbour','Landing','Cloud Harbour','Wind Nursery','Skyrail Crossing','Aurora Passage','First Thaw');
  await title('First Thaw complete');
  await moves('Sky Islands','Skyrail','Wind Nursery','Harbour','Landing','Build again');await click('restartGame');
  await title('Power a living garden');assert.equal((await actors()).bodies.length,0);
  assert.deepEqual((await state()).thaw,{active:false,started:false,pipe:'',heat:''});
  assert.deepEqual(errors,[]);console.log(mode,'PASS');await ctx.close();
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
  try{
    const layouts=process.env.LAND?[process.env.SMALL?['compact',320,568]:['landscape',844,390]]:[['desktop',1366,768],['phone',390,844]];
    for(const layout of layouts)await run(browser,...layout);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
