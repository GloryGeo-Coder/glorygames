const {chromium}=require(process.env.PLAYWRIGHT_PATH);
const path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const dir=process.env.SHOTS;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
 try{
 for(const mobile of process.env.LAND?[true]:[false,true]){
 const mode=mobile?(process.env.SMALL?'compact':process.env.LAND?'landscape':'phone'):'desktop';
 const context=await browser.newContext({viewport:mobile?(process.env.SMALL?{width:320,height:568}:process.env.LAND?{width:844,height:390}:{width:390,height:844}):{width:1366,height:768},isMobile:mobile,hasTouch:mobile});
 const errors=[];
 let page,reduceNursery=false;
 const openGame=async()=>{
   if(page)await page.close();
   page=await context.newPage();
   if(reduceNursery)await page.emulateMedia({reducedMotion:'reduce'});
   page.on('pageerror',e=>{console.log(e.message.slice(0,220)); errors.push(e.message)});
   page.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,180));console.log(errors.at(-1))}});
   page.setDefaultTimeout(26000);
   await page.goto(process.env.PLANET_URL||pathToFileURL(path.join(dir,'First-Light.html')).href);
 };
 await openGame();
 const ready=async()=>{await page.waitForSelector('main',{state:'visible'});await page.waitForTimeout(550)};
 const snap=async n=>page.screenshot({path:path.join(dir,mode+'-'+n+'.jpg'),quality:90});
 await ready();await snap('valley');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 const frames=await page.evaluate(async()=>{
   const start=performance.now();let count=0;
   do{await new Promise(r=>requestAnimationFrame(r));count++}while(performance.now()-start<1100);
   return Math.round(count*1000/(performance.now()-start));
 });
 console.log('Sample fps in test environment',frames);
 console.log(mode,await page.locator('h1').innerText());
 const act=async q=>{
   const el=typeof q==='string'?page.locator(q):q;
   await (mobile?el.tap():el.click());
 };
 const choose=name=>act(page.locator('#actions').getByRole('button',{name,exact:true}));
 const title=async name=>page.getByRole('heading',{name,exact:true}).waitFor();
 const reopen=async(close=false)=>{if(close)await openGame();else await page.reload();await ready()};
 const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('wga_planet_builders_first_light_v1')));
 const pin=name=>act(page.locator('#pins button').filter({hasText:name}));
 const nav=async name=>act(page.locator('#zones').getByRole('button',{name,exact:true}));
 let city;
 if(process.env.NIGHT_ONLY||process.env.WATER_ONLY||process.env.FLIGHT_ONLY||process.env.BLOOM_ONLY||process.env.REEF_ONLY||process.env.LANTERN_ONLY||process.env.HARBOUR_ONLY){
   // Previous release's online settlement, before the night property existed.
   await page.evaluate(()=>localStorage.setItem('wga_planet_builders_first_light_v1',JSON.stringify({
     copper:true,quartz:true,solar:[.35,3.92],angle:60,powered:true,pump:[4.67,1.84],garden:[1.94,-.14],
     done:true,zone:0,salvage:[true,true],lots:['wind','hab','relay','hab','wind','relay'],dusk:false
   })));
   await reopen();city=await state();
 }else{
 await act('#pip');await act('#resume');
 await act('#pause');await act('.padSetup');await act('#padClose');await act('#resume');
 await act('#sound');await act('#sound');
 if(!mobile){
   await page.keyboard.press('ArrowLeft');await page.keyboard.press('ArrowUp');await page.keyboard.press('Home');
 }
 await act('#plus');await act('#minus');await act('#home');
 if(process.env.LAND)await choose('Mine copper');else await pin(mobile?'Copper':'Quartz');await title('One more mineral');
 await reopen();await title('One more mineral');
 await choose(mobile?'Mine quartz':'Mine copper');await title('Site the solar array');
 await snap('plan');
 await choose('East');await choose('Change site');
 await choose(mobile?'East':'North');await choose('Build here');await title('Tilt the solar array');
 assert.equal(await page.locator('#watts').textContent(),'42 W');
 for(let i=0;i<3;i++)await choose('Tilt +20°');
 assert.equal(await page.locator('#watts').textContent(),'84 W');
 await page.waitForTimeout(450);await snap('sun');await choose('Connect power');await title('Draw lake water');
 const powered=await state();await reopen();assert.deepEqual(await state(),powered);await title('Draw lake water');
 await snap('pump');await pin(mobile?'Cove':'Inlet');await choose('Build here');
 await title('Plant the greenhouse');await choose(mobile?'Terrace':'Meadow');await choose('Build here');
 await title('Start irrigation');await choose('Run the pump');await title('First Light complete');
 await page.waitForTimeout(2400);await snap('garden');
 const won=await state();assert.equal(won.done,true);await reopen();await title('First Light complete');
 assert.deepEqual(await state(),won);
 await choose('Inspect build');await act('#home');await choose('Build again');await act('#resume');assert.deepEqual(await state(),won);
 // An earlier save knows nothing about the new districts.
 await page.evaluate(()=>{const key='wga_planet_builders_first_light_v1',s=JSON.parse(localStorage.getItem(key));
  for(const k of ['lots','dusk','salvage','zone'])delete s[k];localStorage.setItem(key,JSON.stringify(s))});
 await reopen();await title('First Light complete');
 await choose('Expand');await title('Wind Ridge');await choose('Recover kits');
 await choose('Pass');await choose('Relay');assert.match(await page.locator('#copy').textContent(),/Short by/);await choose('Back');await choose('Cancel');
 const construct=async(site,kind)=>{await choose(site);await choose(kind);await choose('Build here')};
 await construct('Cliff','Turbine');await construct('Pass','Habitat');await construct('Trail','Relay');
 await act('#home');await snap('wind');await act('#twilight');await page.waitForTimeout(1300);await snap('evening');
 const ridge=await state();await reopen();await title('Wind Ridge');assert.deepEqual(await state(),ridge);
 await nav('South Basin');await title('South Basin');await choose('Recover kits');await act('#twilight');
 await construct('Dune','Turbine');await construct('Spring','Habitat');await construct('Rim','Relay');
 await title('Settlement online');await snap('south');
 await choose('Dune');await choose('Habitat');assert.match(await page.locator('#copy').textContent(),/Short by/);
 await choose('Back');await choose('Cancel');
 city=await state();assert.deepEqual(city.lots,['wind','hab','relay','hab','wind','relay']);
 await reopen();await title('Settlement online');assert.deepEqual(await state(),city);
 await nav('Valley map');await title('Helios Valley');await page.waitForTimeout(280);await snap('map');
 await nav('Landing');await title('First Light complete');
 }
 const watch=async name=>{
   await page.waitForTimeout(1200);
   const ui=await page.evaluate(()=>{
     const box=id=>document.getElementById(id).getBoundingClientRect();
     const controls=[...document.querySelectorAll('#actions button')];
     const toast=box('save'),inv=box('inventory');
     const clear=toast.width===0||toast.x>=inv.right||toast.y>=inv.bottom||toast.right<=inv.x||toast.bottom<=inv.y;
     return {fit:clear&&box('task').bottom<=innerHeight&&box('task').top>=0&&controls.every(el=>{
       const b=el.getBoundingClientRect();
       return el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
     }),scroll:document.documentElement.scrollWidth<=innerWidth};
   });
   await snap(name);assert.deepEqual(ui,{fit:true,scroll:true},name);
 };
 if(process.env.REEF_ONLY||process.env.LANTERN_ONLY||process.env.HARBOUR_ONLY){
   await page.evaluate(()=>{
     const key='wga_planet_builders_first_light_v1',old=JSON.parse(localStorage.getItem(key));
     old.night={orders:['TSTS',''],active:false,site:1};
     old.water={active:false,crew:8,stage:6,turns:[2,1,3],orders:'BEBME'};
     old.flight={active:false,stage:4,orders:'LLCRCR'};
     old.bloom={active:true,stage:6,flow:'RMRRRRMM',song:'2012'};
     localStorage.setItem(key,JSON.stringify(old));
   });
   await reopen(true);await title('First Bloom complete');
 }else{
 if(process.env.BLOOM_ONLY){
   await page.evaluate(()=>{
     const key='wga_planet_builders_first_light_v1',old=JSON.parse(localStorage.getItem(key));
     old.night={orders:['TSTS',''],active:false,site:1};
     old.water={active:false,crew:8,stage:6,turns:[2,1,3],orders:'BEBME'};
     old.flight={active:true,stage:4,orders:'LLCRCR'};
     localStorage.setItem(key,JSON.stringify(old));
   });
   await reopen(true);await title('Chapter 1 complete');
 }else{
 if(process.env.FLIGHT_ONLY){
   // Simulate the original 1.3 record with no Homecoming property.
   await page.evaluate(()=>{
     const key='wga_planet_builders_first_light_v1',old=JSON.parse(localStorage.getItem(key));
     old.night={orders:['TSTS',''],active:false,site:1};
     old.water={active:true,crew:8,stage:6,turns:[2,1,3],orders:'BEBME'};
     localStorage.setItem(key,JSON.stringify(old));
   });
   await reopen(true);await title('Waterworks complete');
 }else{
 if(process.env.WATER_ONLY){
   await page.evaluate(()=>{
     const key='wga_planet_builders_first_light_v1',prev=JSON.parse(localStorage.getItem(key));
     prev.night={orders:['TSTS',''],active:false,site:1};
     localStorage.setItem(key,JSON.stringify(prev));
   });
   await reopen();await title('First Light complete');
 }else{
 await choose('Night Shift');await title('Night Shift');
 await choose('Wind Ridge');await title('Hour 1 of 4');
 await watch('night');
 await choose('Hold');await title('Revise the schedule');
 assert.match(await page.locator('#copy').textContent(),/lost 8 Wh/);
 await choose('Undo');await choose('Send');await title('Hour 2 of 4');
 assert.equal(await page.locator('#actions').getByText('Send').count(),0);
 await watch('uplink');
 const night=await state();await reopen();await title('Hour 2 of 4');assert.deepEqual(await state(),night);
 await act('#pip');assert.match(await page.locator('#message').textContent(),/16 Wh/);await act('#resume');
 await choose('Hold');await choose('Send');await choose('Hold');await title('Night Shift complete');
 await choose('Other site');await choose('South Basin');await title('Hour 1 of 4');
 await choose('Hold');await choose('Hold');await title('Revise the schedule');
 await choose('Rewind night');await choose('Send');await choose('Hold');await title('Hour 3 of 4');
 await watch('low');await choose('Sites');await choose('Exit');
 await title('Settlement online');await choose('Night Shift');await choose('South Basin · 2/4');
 await title('Hour 3 of 4');await choose('Hold');
 await reopen();await title('Hour 4 of 4');assert.equal(await page.locator('#watts').textContent(),'0 Wh');
 await choose('Send');await title('Night Shift complete');await watch('dawn');
 const dawn=await state();assert.deepEqual(dawn.night.orders,['TSTS','TSST']);
 assert.deepEqual(dawn.lots,city.lots);
 await reopen();await title('Night Shift complete');assert.deepEqual(await state(),dawn);
 }
 const beforeWater=await state();
 await choose('Waterworks');await title('Waterworks');
 await act('#dockHelp');assert.match(await page.locator('#message').textContent(),/membrane/);await act('#resume');
 await watch('pier');await choose('Build purifier');await title('Grit in the intake');
 await choose('Membrane');assert.match(await page.locator('#copy').textContent(),/clog/);
 await choose('Screen');await choose('Screen');assert.match(await page.locator('#copy').textContent(),/dissolved salt/);
 await reopen();await title('Dissolved salts');await choose('Membrane');
 await choose('Build tank A');await watch('tank');await choose('Build tank B');
 await title('Connect the pipeline');await watch('pipes');
 await pin('1');await choose('Centre');await choose('Right');
 const partial=await state();assert.deepEqual(partial.water.turns,[1,1,1]);
 await reopen(true);await title('Connect the pipeline');assert.deepEqual(await state(),partial);
 await choose('Left');await choose('Right');await choose('Right');await title('Pipeline sealed');
 await watch('sealed');await choose('Prime · 4 L');await title('Shift 1 of 5');
 await choose('Eco 10 L');await choose('Eco 10 L');await choose('Eco 10 L');
 await choose('Draw from tanks');await title('Review supply');
 assert.match(await page.locator('#copy').textContent(),/Short by 10 L/);
 await choose('Undo');await title('Pump offline');await choose('Draw from tanks');await choose('Rewind shifts');
 await title('Shift 1 of 5');
 await choose('Boost 22 L');await title('Shift 2 of 5');
 assert.equal(await page.locator('#actions').getByText('Boost 22 L').count(),0);
 await watch('delivery');await choose('Exit');await title('First Light complete');
 await choose('Waterworks');await title('Shift 2 of 5');await choose('Eco 10 L');await choose('Boost 22 L');
 await title('Pump offline');await watch('full');
 const full=await state();await reopen(true);await title('Pump offline');assert.deepEqual(await state(),full);
 await choose('Draw from tanks');await title('Shift 5 of 5');
 await choose('Eco 10 L');await title('Waterworks complete');await watch('waterworks');
 assert.equal(await page.locator('#watts').textContent(),'8 / 28 L');
 const result=await state();assert.deepEqual(result.lots,city.lots);
 assert.deepEqual(result.night.orders,beforeWater.night.orders);
 await reopen(true);await title('Waterworks complete');assert.deepEqual(await state(),result);
 await choose('Inspect pier');await act('#home');await act('#twilight');await watch('evening-pier');
 assert.equal(await page.locator('#watts').textContent(),'8 / 28 L');
 assert.equal(await page.locator('#stats').textContent(),'16 crew');await act('#twilight');
 }
 const pier=await state();
 await choose('Homecoming');await title('Homecoming');await watch('blueprint');
 await choose('Build spaceport');await title('Light the runway');await watch('runway');
 await choose('Begin approach');await title('Turn 1 · centre');await watch('flight');
 await act('#dockHelp');assert.match(await page.locator('#message').textContent(),/turns 3 and 6/);await act('#resume');
 await choose('Right');await choose('Coast');await choose('Coast');await title('Outside the runway');
 await choose('Retry flight');
 for(let i=0;i<3;i++)await choose('Coast');
 await title('Missed the gate');await watch('miss');
 await choose('Undo');await title('Turn 3 · 1 right');
 await choose('Undo');await choose('Undo');await choose('Left');await choose('Left');
 assert.equal(await page.locator('#watts').textContent(),'0 / 12 Wh');
 assert.equal(await page.getByRole('button',{name:'Right',exact:true}).isDisabled(),true);
 if(process.env.PAD_TEST){
   // Selecting with the pad after the battery is empty should coast, even
   // though the first visible steering action can no longer be pressed.
   await page.bringToFront();
   await page.evaluate(async()=>{
     const pad={id:'Test pad',index:0,mapping:'standard',connected:true,axes:[0,0,0,0],
       buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
     Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});
     const tick=()=>new Promise(r=>requestAnimationFrame(r));
     for(let i=0;i<6;i++)await tick();
     pad.buttons[0]={pressed:true,value:1};
     await tick();await tick();
     pad.buttons[0]={pressed:false,value:0};
     await tick();await tick();
     delete navigator.getGamepads;
   });
 }else await choose('Coast');
 await title('Turn 4 · centre');await watch('checkpoint');
 assert.equal(await page.locator('#stats').textContent(),'2 L coolant');
 const checkpoint=await state();await reopen(true);await title('Turn 4 · centre');
 assert.deepEqual(await state(),checkpoint);
 await choose('Exit');await nav('Wind Ridge');await title('Settlement online');await watch('district-links');
 await choose('Homecoming');await title('Turn 4 · centre');
 await choose('Right');await choose('Coast');await title('Turn 6 · 1 left');
 await choose('Right');await title('Cleared to land');await watch('approach');
 assert.equal(await page.locator('#stats').textContent(),'0 L coolant');
 const clear=await state();await reopen(true);await title('Cleared to land');assert.deepEqual(await state(),clear);
 await choose('Touch down');await title('One last seed');await watch('landed');
 await choose('Plant starseed');await title('Chapter 1 complete');await page.waitForTimeout(1500);await watch('homecoming');
 const finish=await state();assert.equal(finish.flight.stage,4);
 assert.deepEqual(finish.lots,pier.lots);assert.deepEqual(finish.night.orders,pier.night.orders);
 assert.deepEqual(finish.water,{...pier.water,active:false});
 await reopen(true);await title('Chapter 1 complete');assert.deepEqual(await state(),finish);
 await choose('Explore port');await act('#home');await act('#twilight');await watch('tree');
 await choose('Exit');await title('Chapter 1 complete');await watch('links');
 await choose('Waterworks');await title('Waterworks complete');await choose('Exit');
 await choose('Homecoming');await title('Chapter 1 complete');
 await choose('Exit');await title('Chapter 1 complete');
 }
 const oldFlight=await state();
 await choose('First Bloom');await title('Living Shores');await watch('shelf');
 const verifyGarden=async complete=>{
   const sample=()=>page.evaluate(()=>{
     const scene=BABYLON.EngineStore.LastCreatedScene;
     const wings=scene.meshes.filter(m=>m.name.startsWith('WingL')&&m.isEnabled());
     return {rings:scene.meshes.filter(m=>m.name==='Song ring'&&m.isEnabled()).length,
       wings:wings.map(m=>[m.rotation.z,m.parent.position.x,m.parent.position.y])};
   });
   const frame=await sample();
   assert.equal(frame.rings,complete?0:3);
   assert.equal(frame.wings.length,complete?7:0);
   if(complete){
     await page.waitForTimeout(360);
     const next=await sample();
     frame.wings.forEach(([a,x],i)=>{
       assert.notEqual(next.wings[i][0],a);
       assert.notEqual(next.wings[i][1],x);
     });
   }
 };
 await verifyGarden(false);
 await choose('Build terraces');await title('Plant the ridge');await watch('beds');
 await choose('Tide lily');assert.match(await page.locator('#copy').textContent(),/needs 3/);
 await choose('Sunbell');await title('Plant the grove');
 const bud=await state();await reopen(true);await title('Plant the grove');assert.deepEqual(await state(),bud);
 await choose('Star cutting');await choose('Tide lily');await title('Share the rain');await watch('rain');
 await pin('Pour 1');await choose('Grove → Shore');
 await watch('split');
 const split=await state();assert.equal(split.bloom.flow,'RM');
 await choose('Exit');await title('Chapter 1 complete');await watch('chapter-links');
 await choose('First Bloom');await title('Share the rain');await reopen(true);await title('Share the rain');
 assert.deepEqual((await state()).bloom,split.bloom);
 for(let i=0;i<5;i++)await choose('Ridge → Grove');
 await title('Water ran too far');await choose('Undo');
 await pin('Pour 2');await choose('Grove → Shore');await title('All roots watered');await watch('irrigated');
 await choose('Listen');await title('Call the sunwings');
 await page.waitForFunction(()=>document.getElementById('copy').textContent.startsWith('Your turn'));
 await watch('call');await choose('Grove');assert.match(await page.locator('#copy').textContent(),/tap Shore/);
 await pin('Shore');await choose('Ridge');
 const call=await state();assert.equal(call.bloom.song,'20');
 await reopen(true);await title('Call the sunwings');assert.deepEqual(await state(),call);
 await choose('Replay');await act('#dockHelp');assert.match(await page.locator('#message').textContent(),/Shore → Ridge/);await act('#resume');
 await choose('Grove');await choose('Shore');await title('First Bloom complete');await watch('bloom');
 await verifyGarden(true);
 const complete=await state();assert.equal(complete.bloom.stage,6);
 assert.deepEqual(complete.flight,{...oldFlight.flight,active:false});
 assert.deepEqual(complete.water,oldFlight.water);assert.deepEqual(complete.lots,oldFlight.lots);
 await reopen(true);await title('First Bloom complete');assert.deepEqual(await state(),complete);
 await choose('Explore garden');await act('#home');await act('#twilight');await watch('bloom-light');
 await choose('Spaceport');await title('Chapter 1 complete');await choose('First Bloom');await title('First Bloom complete');
 }
 if(process.env.LANTERN_ONLY||process.env.HARBOUR_ONLY){
   await page.evaluate(()=>{
     const key='wga_planet_builders_first_light_v1',old=JSON.parse(localStorage.getItem(key));
     old.bloom.active=false;old.reef={active:false,started:true,jets:'102120',beds:7,seen:7};
     old.passage={active:true,started:true,taps:'00111222',moves:'SSRSSRSS'};
     localStorage.setItem(key,JSON.stringify(old));
   });
   await reopen(true);await title('Family reunited');
 }else{
 const original=await state();
 await choose('The Living Reef');await title('The Living Reef');await watch('dive');
 await choose('Survey beds');await watch('survey');
 await act('#dockHelp');assert.match(await page.locator('#message').textContent(),/arrow/);await act('#resume');
 const jets=async log=>{for(const k of log)await choose(['Arch','Pool','Crest'][k])};
 await jets('0011122');await title('Recharge the jets');await choose('Undo');
 assert.equal((await state()).reef.jets,'001112');
 await choose('Crest');await choose('Recharge');
 await pin('Pool');await jets('0');await watch('tide');
 const midway=await state();assert.equal(midway.reef.jets,'10');
 await reopen(true);assert.deepEqual(await state(),midway);
 await choose('Surface');await title('First Bloom complete');await choose('Exit');await watch('reef-links');
 await choose('The Living Reef');await jets('2120');await title('Clear water');await watch('clear');
 await pin('Arch');await choose('Shelf coral');await title('Try another coral');await choose('Sea fan');
 await title('Grow the reef');await watch('coral');
 const colony=await state();assert.equal(colony.reef.beds,1);
 await reopen(true);await title('Grow the reef');assert.deepEqual(await state(),colony);
 await choose('Crest');await choose('Back');await choose('Crest');await choose('Antler coral');
 await choose('Pool');await choose('Shelf coral');await title('Reef field journal');await watch('journal');
 const swimmers=()=>page.evaluate(()=>BABYLON.EngineStore.LastCreatedScene.meshes
   .filter(o=>o.swim&&o.isEnabled()).map(o=>({
     name:o.name,kind:o.swim.kind,position:o.position.asArray(),angles:o.rotation.asArray(),beat:o.swim.beat
   })));
 const checkMotion=async count=>{
   const before=await swimmers();assert.equal(before.length,count);
   await page.waitForTimeout(770);
   const after=await swimmers();assert.equal(after.length,count);
   assert.equal(new Set(after.map((f,i)=>(f.beat-before[i].beat).toFixed(6))).size,count);
   for(const [i,f] of after.entries()){
     assert.ok([...f.position,...f.angles,f.beat].every(Number.isFinite));
     assert.notDeepEqual(f.position,before[i].position,f.name);
     assert.notDeepEqual(f.angles,before[i].angles,f.name);
   }
 };
 await checkMotion(16);
 await choose('Sky ray');await watch('ray');await choose('Log sighting');
 const journal=await state();assert.equal(journal.reef.seen,4);
 await reopen(true);await title('Reef field journal');assert.deepEqual(await state(),journal);
 await choose('Sky ray ✓');await choose('Close entry');
 await choose('Lanternfish');await choose('Log sighting');await choose('Sailfish');await choose('Log sighting');
 await title('Living Reef restored');await watch('restored');
 const reef=await state();assert.equal(reef.reef.seen,7);assert.equal(reef.reef.beds,7);
 assert.deepEqual(reef.bloom,{...original.bloom,active:false});
 for(const key of ['flight','night','water','lots'])assert.deepEqual(reef[key],original[key]);
 await reopen(true);await title('Living Reef restored');assert.deepEqual(await state(),reef);
 await checkMotion(30);
 assert.equal(new Set((await swimmers()).map(f=>f.kind)).size,7);
 await choose('Reef visitors');await watch('visitors');
 for(const name of ['Sun butterfly','Pennant','Jewel wrasse','Moon puffer']){
   await choose(name);await title(name);await watch(name.split(' ')[0].toLowerCase());
   await choose('Close entry');await title('Reef visitors');
 }
 await choose('Back');assert.deepEqual(await state(),reef);
 await choose('Explore reef');await act('#plus');await snap('swim');await act('#home');
 await act('#twilight');await watch('blue-hour');
 await choose('Surface');await title('First Bloom complete');await choose('The Living Reef');await title('Living Reef restored');
 await checkMotion(30);
 if(process.env.SMALL){
   await page.emulateMedia({reducedMotion:'reduce'});await reopen();
   await title('Living Reef restored');
   const still=await swimmers();assert.equal(still.length,30);
   await page.waitForTimeout(580);assert.deepEqual(await swimmers(),still);
   await choose('Reef visitors');await choose('Moon puffer');await watch('still');
   await choose('Close entry');await choose('Back');await title('Living Reef restored');
 }
 // A completed 2.2 record without the new property must still open the nursery.
 await page.evaluate(()=>{
   const key='wga_planet_builders_first_light_v1',save=JSON.parse(localStorage.getItem(key));
   delete save.passage;localStorage.setItem(key,JSON.stringify(save));
 });
 await reopen(true);await title('Living Reef restored');
 await choose('Turtle Passage');await title('Turtle Passage');await watch('passage');
 await choose('Build shelters');await title('Grow the kelp gates');await watch('pumps');
 await act('#dockHelp');assert.match(await page.locator('#message').textContent(),/Dune/);await act('#resume');
 const taps=async list=>{for(const k of list)await choose(['Dune','Bend','Cove'][k])};
 await taps('222222222222');await title('Pumps out of turns');await choose('Undo');await choose('Reset pumps');
 await pin('Dune');await taps('01');await watch('kelp');
 const dials=await state();assert.equal(dials.passage.taps,'001');
 await reopen(true);await title('Grow the kelp gates');assert.deepEqual(await state(),dials);
 await choose('Reef');await title('Living Reef restored');await choose('Surface');await choose('Exit');
 await watch('landing');await choose('Turtle Passage');await taps('11222');
 await title('Nest · Tide 1');await watch('shelters');
 const strokes=async list=>{for(const k of list)await act(page.locator('#actions button').filter({hasText:k==='S'?/^Swim /:/^Rest /}));};
 await strokes('SRSRSRSR');await title('Tide window closed');await watch('stranded');
 await choose('Undo');assert.equal((await state()).passage.moves,'SRSRSRS');
 await strokes('R');await choose('Retry crossing');await strokes('SS');
 assert.equal(await page.locator('#actions button').first().isDisabled(),true);
 await watch('rest');await strokes('RS');const crossing=await state();
 assert.equal(crossing.passage.moves,'SSRS');
 await reopen(true);await title('Open water · Tide 5');assert.deepEqual(await state(),crossing);
 await strokes('SRSS');await title('Family reunited');await watch('family');
 const home=await state();assert.equal(home.passage.moves,'SSRSSRSS');
 assert.deepEqual(home.reef,{...reef.reef,active:false});
 for(const key of ['bloom','flight','night','water','lots'])assert.deepEqual(home[key],reef[key]);
 await reopen(true);await title('Family reunited');assert.deepEqual(await state(),home);
 const turtles=()=>page.evaluate(()=>BABYLON.EngineStore.LastCreatedScene.transformNodes
   .filter(n=>n.isEnabled()&&/^(Hatchling |Sea turtle)/.test(n.name)).map(root=>({
     pose:root.position.asArray(),angle:root.rotation.y,
     joints:root.getChildMeshes().filter(m=>/TurtleHead|Flipper|Rudders/.test(m.name)).map(m=>m.rotation.asArray())
   })));
 const family=await turtles();assert.equal(family.length,4);await page.waitForTimeout(740);
 const moving=await turtles();assert.equal(new Set(moving.map(f=>f.joints[2][0])).size,4);
 moving.forEach((f,i)=>{
   assert.notDeepEqual(f.pose,family[i].pose);assert.notEqual(f.angle,family[i].angle);
   assert.equal(f.joints.length,4);
   f.joints.forEach((j,k)=>assert.notDeepEqual(j,family[i].joints[k]));
 });
 await checkMotion(30);
 await choose('Explore nursery');await act('#plus');await page.waitForTimeout(900);await snap('nursery');await act('#home');
 await choose('Follow turtle');await page.waitForTimeout(1800);await snap('follow');await act('#home');
 assert.deepEqual(await state(),home);
 await act('#twilight');await watch('passage-light');
 await choose('Reef');await title('Living Reef restored');await choose('Turtle Passage');await title('Family reunited');
 }
 if(process.env.HARBOUR_ONLY){
   await page.evaluate(()=>{
     const k='wga_planet_builders_first_light_v1',s=JSON.parse(localStorage.getItem(k));
     s.passage.active=false;s.lantern={active:true,route:'1235467',charges:'01021020',notes:'2012'};
     localStorage.setItem(k,JSON.stringify(s));
   });
 }else{
 // Migrate the previous release without any 2.4 record.
 await page.evaluate(()=>{
   const k='wga_planet_builders_first_light_v1',s=JSON.parse(localStorage.getItem(k));
   delete s.lantern;localStorage.setItem(k,JSON.stringify(s));
 });
 await reopen(true);await title('Family reunited');const prior=await state();
 await choose('Lantern Tide');await title('Lantern Tide');await watch('lantern');
 await choose('Lay cable');await watch('cable');
 const link=async seq=>{for(const n of seq)await choose('Link '+n)};
 await pin('2');await link('4');await act('#dockHelp');assert.match(await page.locator('#message').textContent(),/Undo/);await act('#resume');
 await link('53');await title('Dead end');await watch('dead-end');await choose('Undo');await choose('Reset cable');
 await link('23');await watch('broken');const grid=await state();assert.equal(grid.lantern.route,'123');
 await reopen(true);assert.deepEqual(await state(),grid);
 await choose('Nursery');await title('Family reunited');await choose('Reef');await choose('Surface');await choose('Exit');
 await title('Lantern Tide');await watch('finale-links');await choose('Lantern Tide');await link('5467');
 await title('Storm · Wave 1');await watch('storm');await act('#dockHelp');
 assert.match(await page.locator('#message').textContent(),/Garden/);await act('#resume');
 const lights=async seq=>{for(const n of seq)await choose(['Garden','Reef','Cove'][n])};
 await lights('2');assert.ok(await page.getByRole('button',{name:'Cove',exact:true}).first().isDisabled());
 await lights('1');await title('Garden went dark');await watch('outage');await choose('Undo');await lights('1');await choose('Retry storm');
 await pin('Garden');await lights('102');await title('Storm · Wave 5');await watch('surge');
 const surge=await state();assert.equal(surge.lantern.charges,'0102');await reopen(true);assert.deepEqual(await state(),surge);
 await lights('1020');await title('Call the moon jellies');await watch('signal');
 await lights('0');assert.equal((await state()).lantern.notes,'');await lights('20');
 const signal=await state();assert.equal(signal.lantern.notes,'20');await reopen(true);assert.deepEqual(await state(),signal);
 await lights('12');await title('Living Shores complete');await page.waitForTimeout(2200);await watch('compass');
 const won=await state();
 assert.deepEqual(won.lantern,{active:true,route:'1235467',charges:'01021020',notes:'2012'});
 assert.deepEqual(won.passage,{...prior.passage,active:false});
 for(const key of ['bloom','reef','water','night','flight','lots'])assert.deepEqual(won[key],prior[key]);
 await reopen(true);await title('Living Shores complete');assert.deepEqual(await state(),won);
 const animals=()=>page.evaluate(()=>{
   const scene=BABYLON.EngineStore.LastCreatedScene;
   return {jellies:scene.meshes.filter(o=>o.jelly&&o.isEnabled()).map(o=>[o.jelly.beat,...o.position.asArray()]),
     turtles:scene.transformNodes.filter(o=>o.isEnabled()&&/^(Hatchling |Sea turtle)/.test(o.name)).map(o=>o.position.asArray()),
     fish:scene.meshes.filter(o=>o.swim&&o.isEnabled()).map(o=>o.swim.beat),
     compass:scene.getMeshByName('ShoreCompass').isEnabled()};
 });
 const lagoon=await animals();assert.equal(lagoon.jellies.length,12);assert.equal(lagoon.fish.length,30);
 assert.equal(lagoon.turtles.length,4);assert.ok(lagoon.compass);await page.waitForTimeout(670);
 const after=await animals();
 for(const name of ['jellies','fish','turtles'])after[name].forEach((v,i)=>assert.notDeepEqual(v,lagoon[name][i]));
 assert.equal(new Set(after.jellies.map((v,i)=>(v[0]-lagoon.jellies[i][0]).toFixed(6))).size,12);
 await choose('Follow jelly');await page.waitForTimeout(1700);await snap('jelly');
 assert.equal((await animals()).compass,false);await act('#home');assert.ok((await animals()).compass);
 await act('#twilight');await choose('Explore');await page.waitForTimeout(1800);await snap('festival');
 assert.equal((await animals()).compass,false);await act('#home');assert.ok((await animals()).compass);
 await choose('Nursery');await title('Family reunited');assert.equal((await animals()).jellies.length,0);
 await choose('Lantern Tide');await title('Living Shores complete');await choose('Landing');await title('Living Shores complete');
 await watch('chapter-two');await choose('Lantern Tide');await title('Living Shores complete');
 if(process.env.SMALL){
   await page.emulateMedia({reducedMotion:'reduce'});await reopen();await title('Living Shores complete');
   const still=await animals();await page.waitForTimeout(650);assert.deepEqual(await animals(),still);
 }
 }
 await page.evaluate(()=>{
   const k='wga_planet_builders_first_light_v1',s=JSON.parse(localStorage.getItem(k));
   delete s.harbour;localStorage.setItem(k,JSON.stringify(s));
 });
 await reopen(true);await title('Living Shores complete');const old=await state();
 await choose('Cloud Harbour');await title('Cloud Harbour');await watch('skylark');
 await choose('Board Skylark');await title('Balance the bow');
 const fill=async log=>{for(const n of log)await choose('Cell +'+n)};
 await fill('222');await title('One unit short');await watch('gap');
 await choose('Undo');await fill('3');await title('Balance the stern');
 const bow=await state();await reopen(true);assert.deepEqual(await state(),bow);
 await fill('23');await title('Dock · Cargo run');await watch('islands');
 await act('#dockHelp');assert.match(await page.locator('#message').textContent(),/tailwind/);await act('#resume');
 await choose('Falls −3');await choose('Pine −3');await choose('Dock −2');await choose('Ember −3');
 await title('Out of range');await watch('stranded-ship');await choose('Undo');await choose('Ember −3');
 await choose('Retry route');await title('Dock · Cargo run');await page.waitForTimeout(1600);
 await pin('Pine');await title('Pine · Cargo run');await watch('pine');
 await choose('Falls −1');await title('Falls · Cargo run');const cargo=await state();
 assert.equal(cargo.harbour.legs,'12');await reopen(true);assert.deepEqual(await state(),cargo);
 await watch('cargo');assert.match(await page.locator('#stats').textContent(),/3 \/ 3/);
 await choose('Lantern Tide');await title('Living Shores complete');await choose('Landing');
 await watch('landing-links');
 assert.ok(await page.evaluate(()=>{
   const rect=id=>document.getElementById(id).getBoundingClientRect();
   return rect('brand').bottom<=rect('zones').top&&rect('zones').bottom<=rect('task').top;
 }));
 await choose('Cloud Harbour');await title('Falls · Cargo run');
 await choose('Dock −2');await choose('Ember −3');await choose('Dock −3');await title('Raise the beacon');
 await choose('Crown');assert.equal((await state()).harbour.built,0);await choose('Frame');
 await watch('tower');const frame=await state();await reopen(true);assert.deepEqual(await state(),frame);
 await choose('Lens');await choose('Crown');await title('Cloud Harbour open');await watch('skyport');
 const harbour=await state();assert.deepEqual(harbour.harbour,{active:true,started:true,cells:'22323',legs:'12030',built:3});
 for(const k of ['bloom','passage','water','flight','lots','reef','night'])assert.deepEqual(harbour[k],old[k]);
 assert.deepEqual(harbour.lantern,{...old.lantern,active:false});
 await reopen(true);await title('Cloud Harbour open');assert.deepEqual(await state(),harbour);
 const herd=()=>page.evaluate(()=>BABYLON.EngineStore.LastCreatedScene.meshes
   .filter(o=>o.name.startsWith('CloudWhale')&&o.isEnabled()).map(o=>[...o.position.asArray(),o.rotation.y]));
 const before=await herd();assert.equal(before.length,7);await page.waitForTimeout(680);
 const moved=await herd();assert.equal(new Set(moved.map((v,i)=>(v[0]-before[i][0]).toFixed(5))).size,7);
 moved.forEach((v,i)=>assert.notDeepEqual(v,before[i]));
 await choose('Follow whale');await page.waitForTimeout(2200);await snap('whale');await act('#home');
 await act('#twilight');await choose('Explore');await page.waitForTimeout(1500);await snap('sunset');await act('#home');
 if(process.env.SMALL){
   await page.emulateMedia({reducedMotion:'reduce'});await reopen();await title('Cloud Harbour open');
   const still=await herd();await page.waitForTimeout(550);assert.deepEqual(await herd(),still);
 }
 // Enter with a freshly completed 3.1 save and no nursery property.
 reduceNursery=!!process.env.SMALL;
 await page.evaluate(()=>{
   const key='wga_planet_builders_first_light_v1',s=JSON.parse(localStorage.getItem(key));
   delete s.nursery;localStorage.setItem(key,JSON.stringify(s));
 });
 await reopen(true);await title('Cloud Harbour open');
 if((await state()).dusk)await act('#twilight');
 await choose('Wind Nursery');await title('Wind Nursery');await watch('nursery');
 assert.equal(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),reduceNursery);
 const mills=()=>page.evaluate(()=>BABYLON.EngineStore.LastCreatedScene.meshes
   .filter(o=>o.name.startsWith('SunSails')&&o.isEnabled()).map(o=>o.rotation.z));
 const rays=()=>page.evaluate(()=>BABYLON.EngineStore.LastCreatedScene.meshes
   .filter(o=>o.name.startsWith('SunRay')&&o.isEnabled()).map(o=>[...o.position.asArray(),o.rotation.x]));
 await choose('Survey wind');await title('Pine · Fit a sail');
 await choose('Sail 1');assert.match(await page.locator('#copy').textContent(),/Too little/);
 assert.equal((await state()).nursery.sails,'');
 await act('#dockHelp');assert.match(await page.locator('#message').textContent(),/Fit sail 3/);await act('#resume');
 await choose('Sail 3');await title('Falls · Fit a sail');await watch('windmill');
 const one=await state();await reopen(true);assert.deepEqual(await state(),one);
 assert.equal((await mills()).length,1);
 await choose('Sail 2');assert.match(await page.locator('#copy').textContent(),/Overloaded/);
 await choose('Sail 1');await choose('Sail 2');await title('Warm two nests');await watch('nests');
 const shafts=await mills();assert.equal(shafts.length,3);await page.waitForTimeout(550);
 const changed=await mills();
 if(process.env.SMALL)assert.deepEqual(changed,shafts);
 else assert.equal(new Set(changed.map((a,i)=>(a-shafts[i]).toFixed(5))).size,3);
 const gust=async digits=>{for(const k of digits)await choose(['1 + 2','2 + 3','1 + 3'][k])};
 await gust('0');assert.ok(await page.getByRole('button',{name:'1 + 2',exact:true}).isDisabled());
 await gust('102');await title('No safe pair');await watch('no-wind');
 await act('#dockHelp');assert.match(await page.locator('#message').textContent(),/Undo/);await act('#resume');
 await choose('Undo');assert.equal((await state()).nursery.orders,'010');await gust('2');
 await choose('Retry winds');assert.equal((await state()).nursery.sails,'312');
 await gust('012');const partial=await state();await reopen(true);assert.deepEqual(await state(),partial);
 await choose('Harbour');await title('Cloud Harbour open');assert.equal((await mills()).length,0);
 await choose('Wind Nursery');await title('Warm two nests');assert.deepEqual(await state(),partial);
 await gust('02');await watch('first-ray');assert.equal((await rays()).length,1);
 const first=await state();await reopen(true);assert.deepEqual(await state(),first);
 assert.equal((await rays()).length,1);
 await choose('Undo');assert.equal((await rays()).length,0);
 await gust('20');await title('First flight');await page.waitForTimeout(1600);await watch('first-flight');
 const win=await state();assert.deepEqual(win.harbour,harbour.harbour);
 assert.deepEqual(win.nursery,{active:true,started:true,sails:'312',orders:'012020'});
 await reopen(true);await title('First flight');assert.deepEqual(await state(),win);
 const r1=await rays();assert.equal(r1.length,3);await page.waitForTimeout(700);const r2=await rays();
 if(process.env.SMALL)assert.deepEqual(r1,r2);
 else assert.equal(new Set(r2.map((v,i)=>(v[0]-r1[i][0]).toFixed(5))).size,3);
 for(let i=1;i<=3;i++){
   await choose(['Jade','Amber','Iris'][i-1]);assert.ok(await page.locator('#task').isHidden());
   if(i===2){await page.waitForTimeout(1900);await snap('glider')}
   await act('#home');
 }
 await act('#twilight');await choose('Explore');await page.waitForTimeout(1700);await snap('wind-sunset');await act('#home');
 await choose('Harbour');await title('Cloud Harbour open');assert.equal((await rays()).length,0);
 await choose('Landing');await title('Living Shores complete');
 await choose('Cloud Harbour');await choose('Wind Nursery');await title('First flight');await choose('Harbour');
 await choose('Landing');await title('Living Shores complete');
 await choose('Build again');await act('#restartGame');await title('Power a living garden');
 assert.deepEqual((await state()).harbour,{active:false,started:false,cells:'',legs:'',built:0});
 assert.deepEqual((await state()).nursery,{active:false,started:false,sails:'',orders:''});
 assert.equal((await herd()).length,0);
 assert.deepEqual((await state()).lantern,{active:false,route:'',charges:'',notes:''});
 assert.equal(await page.evaluate(()=>BABYLON.EngineStore.LastCreatedScene.getMeshByName('ShoreCompass').isEnabled()),false);
 assert.deepEqual((await state()).passage,{active:false,started:false,taps:'',moves:''});
 assert.equal((await state()).reef.seen,0);
 assert.equal((await state()).bloom.stage,0);
 assert.equal(await page.evaluate(()=>BABYLON.EngineStore.LastCreatedScene.meshes.some(m=>m.name==='Song ring'&&m.isEnabled())),false);
 assert.equal((await state()).flight.stage,0);
 assert.deepEqual((await state()).night.orders,['','']);
 assert.equal((await state()).water.crew,0);
 assert.equal((await state()).done,false);
 assert.deepEqual(errors,[]);
 console.log(mode,'PASS',city.lots.join(','));
 await context.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
