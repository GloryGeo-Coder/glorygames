// Start on the last gust of a pre-Skyrail 3.2 save. Reopen a NEW page at
// each checkpoint so camera, meshes and puzzle state all reload from storage.
const {chromium}=require(process.env.PLAYWRIGHT_PATH);
const path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const key='wga_planet_builders_first_light_v1',dir=process.env.SHOTS;
const url=process.env.PLANET_URL||pathToFileURL(path.join(dir,'First-Light.html')).href;
const previous={
     copper:true,quartz:true,solar:[.35,3.92],angle:60,powered:true,pump:[4.67,1.84],garden:[1.94,-.14],
     done:true,zone:0,salvage:[true,true],lots:['wind','hab','relay','hab','wind','relay'],dusk:false,
     night:{orders:['TSTS',''],active:false,site:1},water:{active:false,crew:8,stage:6,turns:[2,1,3],orders:'BEBME'},
     flight:{active:false,stage:4,orders:'LLCRCR'},bloom:{active:false,stage:6,flow:'RMRRRRMM',song:'2012'},
     reef:{active:false,started:true,jets:'102120',beds:7,seen:7},passage:{active:false,started:true,taps:'00111222',moves:'SSRSSRSS'},nursery:{active:true,started:true,sails:"312",orders:"01202"},harbour:{active:true,started:true,cells:"22323",legs:"12030",built:3},lantern:{active:false,route:'1235467',charges:'01021020',notes:'2012'}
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
    page.setDefaultTimeout(26000);
    page.on('pageerror',e=>errors.push(e.message.slice(0,140)));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,140))});
    await page.goto(url);
    await page.waitForSelector('main',{state:'visible'});
    assert.equal(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),still);
  }
  async function resume(name){
    const before=await state();await open();await title(name);
    assert.deepEqual(await state(),before);
    console.log(mode,'resumed',name,before.rail.rig,before.rail.drive);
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
    function group(name){return s.meshes.filter(m=>m.isEnabled()&&m.name.startsWith(name)).map(m=>m.position.x)}
    return {whales:group('CloudWhale'),rays:group('SunRay'),cab:group('SkyCab'),flowers:group('SunOrchard'),tray:group('SeedTray')};
  });
  await open();
  await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,previous]);
  await open();await title('Warm two nests');
  assert.equal(await button('Skyrail Crossing').count(),0);
  await choose('1 + 2');await title('First flight');await scene('handoff');
  const nursery=await state();
  await choose('Skyrail Crossing');await title('Skyrail Crossing');await scene('station');
  await choose('Build line');await title('Balance the towers');await scene('build');
  const transfers=async str=>{for(const k of str)await choose({A:'A → B',B:'B → C',C:'C → A'}[k])};
  assert.ok(await button('B → C').isDisabled());
  await click('dockHelp');assert.match(await page.locator('#message').innerText(),/section/);await click('resume');
  await transfers('ACABCAB');await title('Out of moves');await choose('Reset towers');
  assert.equal((await state()).rail.rig,'');
  await transfers('AC');await resume('Balance the towers');
  await choose('Undo');assert.equal((await state()).rail.rig,'A');
  await transfers('CAC');await title('Take the seedlings');
  await scene('west');assert.equal((await actors()).tray.length,1);
  await moves('Drive 2','Drive 2','Coast 3');await title('Unsafe approach');
  await click('dockHelp');assert.match(await page.locator('#message').innerText(),/Undo/);await click('resume');
  await choose('Retry trip');assert.equal((await state()).rail.drive,'');
  await moves('Coast 1','Drive 1');await resume('Take the seedlings');await scene('summit');
  assert.ok(Math.abs((await actors()).cab[0]+410)<.001);
  await choose('Brake 1');assert.ok(await button('Drive 3').isDisabled());
  await choose('Brake 1');await title('Seedlings delivered');await scene('east',1800);
  await resume('Seedlings delivered');assert.ok(await button('Undo').isDisabled());
  assert.equal((await actors()).flowers.length,1);assert.equal((await actors()).tray.length,0);
  await choose('Wind Nursery');await title('First flight');assert.equal((await actors()).cab.length,0);
  await choose('Skyrail Crossing');await title('Seedlings delivered');
  await moves('Drive 1','Drive 2','Drive 3');await title('Unsafe approach');
  await choose('Retry trip');assert.equal((await state()).rail.drive,'CDBB');
  await moves('Drive 1','Coast 1','Coast 1','Brake 1');await title('Skyrail open');await scene('skyrail',2350);
  await resume('Skyrail open');
  const win=await state();assert.deepEqual(win.rail,{active:true,started:true,rig:'ACAC',drive:'CDBBDCCB'});
  for(const k of ['nursery','harbour','lantern','water','reef','lots','passage'])assert.deepEqual(win[k],nursery[k]);
  const a=await actors();await page.waitForTimeout(900);const b=await actors();
  for(const [k,count] of [['rays',3],['whales',7],['cab',1]]){
    assert.equal(a[k].length,count);
    if(still)assert.deepEqual(a[k],b[k]);
    else{
      const d=b[k].map((x,i)=>x-a[k][i]);
      assert.ok(d.every(x=>x!==0));assert.equal(new Set(d).size,count);
    }
  }
  await choose('Ride line');await scene('ride',1900);await click('home');
  await click('twilight');await choose('Explore');await scene('sunset',1900);await click('home');
  await moves('Wind Nursery','Harbour','Landing','Cloud Harbour','Wind Nursery','Skyrail Crossing');
  await title('Skyrail open');
  await moves('Wind Nursery','Harbour','Landing','Build again');await click('restartGame');
  await title('Power a living garden');assert.equal((await actors()).cab.length,0);
  assert.deepEqual((await state()).rail,{active:false,started:false,rig:'',drive:''});
  assert.deepEqual(errors,[]);console.log(mode,'PASS');await ctx.close();
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
  try{
    const layouts=process.env.LAND?[process.env.SMALL?['compact',320,568]:['landscape',844,390]]:[['desktop',1366,768],['phone',390,844]];
    for(const layout of layouts)await run(browser,...layout);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
