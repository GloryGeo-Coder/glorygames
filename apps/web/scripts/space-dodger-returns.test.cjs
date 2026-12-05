const test=require('node:test'), assert=require('node:assert/strict');
const {boot}=require('./helpers/starfall-runtime.cjs');
const rules=require('../public/games/space-dodger/starfall-systems.js');
const key=rules.KEY, wait=()=>new Promise(resolve=>setTimeout(resolve,160));
async function close(r){await wait();r.scene?.dispose();r.engine?.dispose();}
const store=m=>({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)});
const base={score:710,hull:83,shield:30,lives:2,levelIndex:0};
test('Continue appears only for a usable flight or unlocked sector and reads legacy medals',async()=>{
  const {adventureCards,adventureKeys}=await import('../src/lib/adventureSaves.mjs');
  assert.ok(adventureKeys.includes(key));
  const m=new Map(),storage=store(m);
  const card=async()=>(await adventureCards(storage)).find(x=>x.slug==='space-dodger');
  assert.equal(await card(),undefined);
  m.set(key,JSON.stringify({unlocked:1,checkpoint:{...base,level:0,flight:{version:1}}}));
  assert.equal(await card(),undefined);
  m.set(key,JSON.stringify({unlocked:2,best:{0:{score:810,medal:2}},checkpoint:{...base,level:1}}));
  assert.match((await card()).title,/Sector 2/);
  assert.equal((await card()).href,'/games/space-dodger/index.html');
  const c=rules.createCampaign(storage);
  c.capture({...base,elapsed:31,cores:6},0,.2,.7,0,0);
  assert.match((await card()).detail,/31s .*6 cores .*1\/18/);
});
test('another tab cannot overwrite a newer flight and denied storage stays playable',()=>{
  const m=new Map(),a=rules.createCampaign(store(m)),b=rules.createCampaign(store(m));
  a.enter(0,base);b.enter(0,{...base,score:0});
  assert.ok(b.blocked);assert.equal(JSON.parse(m.get(key)).checkpoint.score,710);
  const denied=rules.createCampaign({getItem(){throw Error('private')}});
  denied.enter(0,base);assert.ok(denied.blocked);
});
test('only boosted collections count and repair is capped',()=>{
  const run={input:{boost:false},boostEnergy:90,shield:89};
  assert.equal(rules.scoop(run),'');run.input.boost=true;
  rules.scoop(run);rules.scoop(run);assert.equal(run.shield,89);
  rules.scoop(run);assert.equal(run.shield,100);
});
for(const webgl of [true,false])test('active boss survives pause, close and renderer change from '+(webgl?'3D':'canvas'),async()=>{
  const saved=new Map([[key,JSON.stringify({unlocked:18,checkpoint:{...base,level:17}})]]);
  const a=boot({saved,webgl});await wait();
  webgl?a.startGame():a.startGameFallback(true);
  Object.assign(a.state,{elapsed:65,score:1020,cores:7,kills:6,plasma:2,scoops:2});
  if(webgl){a.spawnBoss();a.state.boss.hp=57;}
  else{a.spawnBossFallback();Object.assign(a.fb,{bossHp:57,coreCount:7,killCount:6,levelTime:65});}
  a.elements.get('pauseBtn').click();await close(a);
  const b=boot({saved,webgl:!webgl,width:844,height:390});await wait();
  assert.equal(b.elements.get('startBtn').textContent,'Resume flight');
  webgl?b.startGameFallback(true):b.startGame();
  assert.equal(webgl?b.fb.bossHp:b.state.boss.hp,57);
  assert.deepEqual([b.state.elapsed,b.state.score,b.state.cores,b.state.kills,b.state.plasma,b.state.scoops],[65,1020,7,6,2,2]);
  assert.equal(b.state.invulnerable,2);
  webgl?b.endFallback(false):b.endGame(false);
  const retry=rules.destination(JSON.parse(saved.get(key)));
  assert.equal(retry.kind,'retry');assert.equal(retry.score,710);await close(b);
});
test('new paired formations arrive, autosave, advance and preserve the next sector during the jump',async()=>{
  const r=boot();await wait();r.startGame();r.state.elapsed=12;r.step(.016);
  assert.equal(r.pools.objects.filter(o=>o.type==='crescent').length,2);
  assert.ok(JSON.parse(r.saved.get(key)).checkpoint.flight.elapsed>=12);
  r.state.elapsed=30;r.step(.016);
  assert.equal(r.pools.objects.filter(o=>o.type==='orchid').length,2);
  Object.assign(r.state,{elapsed:46,cores:8,kills:4});r.checkLevelComplete();
  const dest=rules.destination(JSON.parse(r.saved.get(key)));
  assert.equal(dest.level,1);assert.equal(dest.medals,1);await close(r);
});

test('touch compatibility flight saves mid-sector without pausing and banks a completed finale',async()=>{
  const r=boot({webgl:false,width:390,height:844});r.startGameFallback(true);
  for(let i=0;i<75;i++)r.updateFallback(1/30);
  assert.ok(rules.destination(JSON.parse(r.saved.get(key))).flight.elapsed>=2);
  r.campaign.complete(17,r.state);
  const replay=rules.destination(JSON.parse(r.saved.get(key)));
  assert.equal(replay.kind,'replay');assert.equal(replay.score,0);assert.equal(replay.level,17);
  await close(r);
});
