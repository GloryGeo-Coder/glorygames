// Seed the final leg of a 3.3 save, then play the finale and reopen in new pages.
const {chromium}=require(process.env.PLAYWRIGHT_PATH);
const path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const key='wga_planet_builders_first_light_v1',dir=process.env.SHOTS;
const url=process.env.PLANET_URL||pathToFileURL(path.join(dir,'First-Light.html')).href;
const previous={
     copper:true,quartz:true,solar:[.35,3.92],angle:60,powered:true,pump:[4.67,1.84],garden:[1.94,-.14],
     done:true,zone:0,salvage:[true,true],lots:['wind','hab','relay','hab','wind','relay'],dusk:false,
     night:{orders:['TSTS',''],active:false,site:1},water:{active:false,crew:8,stage:6,turns:[2,1,3],orders:'BEBME'},
     flight:{active:false,stage:4,orders:'LLCRCR'},bloom:{active:false,stage:6,flow:'RMRRRRMM',song:'2012'},
     reef:{active:false,started:true,jets:'102120',beds:7,seen:7},passage:{active:false,started:true,taps:'00111222',moves:'SSRSSRSS'},rail:{active:true,started:true,rig:"ACAC",drive:"CDBBDCC"},nursery:{active:true,started:true,sails:"312",orders:"012020"},harbour:{active:true,started:true,cells:"22323",legs:"12030",built:3},lantern:{active:false,route:'1235467',charges:'01021020',notes:'2012'}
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
    console.log(mode,'resumed',name,before.aurora.dials,before.aurora.guides);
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
    return {whales:group('CloudWhale'),rays:group('SunRay'),cab:group('SkyCab'),calf:group('Whale calf'),parent:group('Whale parent'),gates:group('AuroraHalo'),star:group('StarMedallion')};
  });
  await open();
  await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,previous]);
  await open();await title('Return to West');
  assert.equal(await button('Aurora Passage').count(),0);
  await choose('Brake 1');await title('Skyrail open');await scene('handoff');
  const rail=await state();
  await choose('Aurora Passage');await title('Aurora Passage');await scene('intro');
  await choose('Align gates');await scene('dials');
  await click('dockHelp');assert.match(await page.locator('#message').innerText(),/Turn AB/);await click('resume');
  for(let j=0;j<6;j++)await choose('Turn AB');
  await title('Out of turns');await choose('Reset dials');
  await moves('Turn AB','Turn BC');await resume('Point north');
  await choose('Undo');assert.equal((await state()).aurora.dials,'0');
  await moves('Turn BC','Turn BC','Turn CA');await title('Guide the calf');await scene('start');
  assert.equal((await actors()).gates.length,0);
  await choose('Jade +1');await title('Missed approach');await scene('blocked');
  // The front of the calf must clear the first island on a low approach.
  assert.ok((await actors()).calf[0]+1.24*.54<-410-3.6-.7);
  await click('dockHelp');assert.match(await page.locator('#message').innerText(),/Undo/);await click('resume');
  await choose('Retry flight');assert.equal((await state()).aurora.dials,'0112');
  await choose('Amber +2');await resume('Cross at height 4');
  assert.ok(await button('Amber rests').isDisabled());assert.ok(await button('Jade +1').isDisabled());
  await choose('Iris +3');await scene('gate');assert.equal((await actors()).gates.length,1);
  await moves('Skyrail','Wind Nursery','Skyrail Crossing','Aurora Passage');
  assert.equal((await state()).aurora.guides,'12');
  await moves('Amber +2','Jade +1','Amber +2');await title('Missed approach');
  await choose('Undo');await resume('Guide the calf');await click('twilight');await scene('twilight',2050);
  assert.equal((await actors()).gates.length,2);
  await choose('Iris +3');await title('Cross at height 3');await scene('last');
  await choose('Jade +1');await title('Sky Islands complete');await scene('reunion',2650);
  await resume('Sky Islands complete');
  const win=await state();
  assert.deepEqual(win.aurora,{active:true,started:true,dials:'0112',guides:'121020'});
  for(const k of ['rail','nursery','harbour','lantern','water','reef','lots','passage'])assert.deepEqual(win[k],rail[k]);
  const a=await actors();await page.waitForTimeout(1050);const b=await actors();
  assert.equal(a.star.length,1);assert.equal(a.gates.length,3);
  for(const [k,count] of [['rays',3],['whales',7],['cab',1],['calf',1],['parent',1]]){
    assert.equal(a[k].length,count);
    if(still)assert.deepEqual(a[k],b[k]);
    else{
      const d=b[k].map((x,i)=>x-a[k][i]);
      assert.ok(d.every(x=>x!==0),mode+' stationary '+k);assert.equal(new Set(d).size,count);
    }
  }
  await choose('Follow calf');await scene('follow',1920);await click('home');
  await choose('Explore');await scene('islands',1800);await click('home');
  await moves('Skyrail','Wind Nursery','Harbour','Landing','Cloud Harbour','Wind Nursery','Skyrail Crossing','Aurora Passage');
  await title('Sky Islands complete');
  await moves('Skyrail','Wind Nursery','Harbour','Landing','Build again');await click('restartGame');
  await title('Power a living garden');assert.equal((await actors()).calf.length,0);
  assert.deepEqual((await state()).aurora,{active:false,started:false,dials:'',guides:''});
  assert.deepEqual(errors,[]);console.log(mode,'PASS');await ctx.close();
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
  try{
    const layouts=process.env.LAND?[process.env.SMALL?['compact',320,568]:['landscape',844,390]]:[['desktop',1366,768],['phone',390,844]];
    for(const layout of layouts)await run(browser,...layout);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
