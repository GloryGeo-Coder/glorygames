// Start empty. Only visible buttons change the game. Use actual pointer/touch
// events and a new page in the same browser context at each chapter boundary.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=process.env.SHOTS;
const slug='planet-builders',key='wga_planet_builders_first_light_v1';
const url=(process.env.BASE_URL||'http://127.0.0.1:8327')+'/games/planet-builders/index.html';
const seq=(str,names)=>[...str].map(k=>names[k]);
const kit=(site,kind)=>[site,kind,'Build here'];
const radio=['Garden','Reef','Cove'];
const tank=['8 L','5 L','3 L'];
const route=[
 ['First Light complete','Mine quartz','Mine copper','North','Build here',...Array(3).fill('Tilt +20°'),'Connect power','Inlet','Build here','Meadow','Build here','Run the pump'],
 ['Night Shift complete','Expand','Recover kits',...kit('Cliff','Turbine'),...kit('Pass','Habitat'),...kit('Trail','Relay'),'@South Basin','Recover kits',...kit('Dune','Turbine'),...kit('Spring','Habitat'),...kit('Rim','Relay'),'Night Shift','Wind Ridge','Send','Hold','Send','Hold'],
 ['Waterworks complete','Waterworks','Build purifier','Screen','Membrane','Build tank A','Build tank B','Left','Left','Centre','Right','Right','Right','Prime · 4 L','Boost 22 L','Eco 10 L','Boost 22 L','Draw from tanks','Eco 10 L'],
 ['Chapter 1 complete','Homecoming','Build spaceport','Begin approach','Left','Left','Coast','Right','Coast','Right','Touch down','Plant starseed'],
 ['First Bloom complete','First Bloom','Build terraces','Sunbell','Star cutting','Tide lily',...seq('RMRRRRMM',{R:'Ridge → Grove',M:'Grove → Shore'}),'Listen','Shore','Ridge','Grove','Shore'],
 ['Living Reef restored','The Living Reef','Survey beds',...seq('102120',['Arch','Pool','Crest']),'Arch','Sea fan','Crest','Antler coral','Pool','Shelf coral',...['Sky ray','Lanternfish','Sailfish'].flatMap(k=>[k,'Log sighting'])],
 ['Family reunited','Turtle Passage','Build shelters',...seq('00111222',['Dune','Bend','Cove']),...seq('SSRSSRSS',{S:'Swim *',R:'Rest *'})],
 ['Living Shores complete','Lantern Tide','Lay cable',...[...'235467'].map(n=>'Link '+n),...seq('010210202012',radio)],
 ['Cloud Harbour open','Cloud Harbour','Board Skylark',...[...'22323'].map(n=>'Cell +'+n),'Pine −2','Falls −1','Dock −2','Ember −3','Dock −3','Frame','Lens','Crown'],
 ['First flight','Wind Nursery','Survey wind','Sail 3','Sail 1','Sail 2',...seq('012020',['1 + 2','2 + 3','1 + 3'])],
 ['Skyrail open','Skyrail Crossing','Build line','A → B','C → A','A → B','C → A','Coast 1','Drive 1','Brake 1','Brake 1','Drive 1','Coast 1','Coast 1','Brake 1'],
 ['Sky Islands complete','Aurora Passage','Align gates','Turn AB','Turn BC','Turn BC','Turn CA',...seq('121020',['Jade +1','Amber +2','Iris +3'])],
 ['First Thaw complete','First Thaw','Lay pipes','North A1','East B1','East C1','South C2','South C3','East D3','North D2',...seq('LPLPPL',{L:'Lodge *',P:'Pool *'})],
 ['Lantern Bridge complete','Lantern Bridge','Start bridge','Plank *','Arch *','Plank *',...seq('ABACDBAB',{A:'Flick *',B:'Moss *',C:'Fern *',D:'Rune *'})],
 ['Snowbreak Ridge complete','Snowbreak Ridge','Survey ridge','Centre',...seq('0012210',['West','Centre','East'])],
 ['Frostline Basin complete','Beacon Run','Load convoy',...[...'153426'].map(n=>'Cell '+n),...seq('001201212',['Ember','Tide','Sun'])],
 ['Twin Springs online','Twin Springs','Build station',...seq('01201122012011220',tank),'Start turbines'],
 ['Foundry online','Steamworks','Start shift',...seq('WESEWESW',{W:'West −4',E:'East −4',S:'Split −2/−2'})],
 ['Lift drive ready','Foundry Line','Fire up',...['ABC','AABCC','ABACCCA'].flatMap((s,i)=>[...[...s].map(k=>k+' → *'),'Forge '+['Sun','Reef','Flame'][i]])],
 ['Ember Isles complete','Summit Lift','Load water',...['RF','FSF','RFSFS'].flatMap((s,i)=>[...seq(s,{R:'Reef +2',F:'Flame +3',S:'Sun +1'}),'Unload '+['water','seeds','beacon'][i]])],
];
async function play(browser,mobile){
 const mode=mobile?'mobile':'desktop',errors=[];
 const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1280,height:720},isMobile:mobile,hasTouch:mobile});
 if(!process.env.BASE_URL)await context.route('**/*',route=>{
   const u=new URL(route.request().url()),root=path.resolve('public/games');
   const file=path.resolve('public','.'+u.pathname);
   if(u.origin!==new URL(url).origin||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
   return route.fulfill({path:file});
 });
 let page;
 const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const open=async()=>{
   if(page)await page.close();
   page=await context.newPage();
   page.setDefaultTimeout(100000);
   page.on('pageerror',e=>{console.error(e.message.slice(0,180));errors.push(e.message.slice(0,180))});
   page.on('response',res=>{if(res.status()>=400)errors.push(res.status()+' '+res.url().slice(0,140))});
   await page.goto(url);await page.waitForSelector('main',{state:'visible'});
   // Slow software WebGL runners can draw on demand. Keep the simulation,
   // input, HUD and storage running normally between captured frames.
   if(process.env.ON_DEMAND)await page.evaluate(()=>{
     const scene=BABYLON.EngineStore.LastCreatedScene;
     const render=scene.render.bind(scene);
     let requested=false;
     window.requestScene=()=>{requested=true};
     scene.render=(...args)=>{if(requested){requested=false;render(...args)}};
   });
 };
 const capture=async label=>{
   await page.waitForTimeout(1200);
   if(process.env.ON_DEMAND)await page.evaluate(()=>new Promise(resolve=>{
     window.requestScene();requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)));
   }));
   await page.screenshot({path:path.join(dir,mode+'-'+label+'.jpg'),quality:93});
 };
 async function press(name,heading=false){
   const start=Date.now();
   while(true){
     const r=await page.evaluate(({name,heading})=>{
       const title=document.getElementById('title').textContent;
       const buttons=[...document.querySelectorAll(name.startsWith('@')?'#zones button':'#actions button')];
       const text=b=>b.textContent.trim();
       const el=buttons.find(b=>text(b)==='Skip animation')||(!heading&&buttons.find(b=>name.endsWith('*')?text(b).startsWith(name.slice(0,-1)):text(b)===name.replace(/^@/,'')));
       if(heading&&title===name)return {ok:true};
       if(!el||el.disabled)return {title,buttons:buttons.map(text)};
       const rect=el.getBoundingClientRect(), x=rect.left+rect.width/2,y=rect.top+rect.height/2;
       if(!el.contains(document.elementFromPoint(x,y)))return {title,blocked:text(el),x,y};
       return {x,y,press:text(el)};
     },{name,heading});
     if(r.ok)return;
     if(r.press){
       if(mobile)await page.touchscreen.tap(r.x,r.y);else await page.mouse.click(r.x,r.y);
       if(r.press!=='Skip animation')return;
     }else if(Date.now()-start>120000||r.buttons?.length&&r.title!=='Rover on the move'&&!r.title.startsWith('To ')){
       await capture('error');throw Error(mode+' needs '+name+' '+JSON.stringify(r));
     }else await page.waitForTimeout(100);
   }
 }
 await open();assert.equal(await state(),null);
 for(const [i,[heading,...actions]] of route.entries()){
   const id=(1+Math.floor(i/4))+'.'+(1+i%4);
   console.log(mode,'starting',id);
   for(const a of actions)await press(a);
   await press(heading,true);
   const item=await state();
   assert.ok(item);
   const awards=await page.evaluate(()=>{
     const book=window.WgaPassport, game=window.PlanetCampaign;
     return [book.readStamp('planet-builders',false)!==null,game.medals(localStorage),game.card(localStorage)?.title];
   });
   assert.deepEqual(awards,[true,Math.floor((i+1)/4),id+' '+(await page.evaluate(i=>window.PlanetCampaign.missions[i],i))]);
   fs.writeFileSync(path.join(dir,mode+'-'+id+'.json'),JSON.stringify(item));
   if(i%4===3||i===0||i===5||i===8)await capture(id);
   if(i%4===3){
     await open();await press(heading,true);assert.deepEqual(await state(),item);
     console.log(mode,'reopened',id);
   }
   assert.deepEqual(errors,[]);
   console.log(mode,id,'PASS',heading);
 }
 assert.equal((await state()).summit.best,'RFDFSFDRFSFSD');
 await context.close();
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
 try{
   if(process.env.ONLY!=='mobile')await play(browser,false);
   if(process.env.ONLY!=='desktop')await play(browser,true);
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,850));process.exitCode=1});
