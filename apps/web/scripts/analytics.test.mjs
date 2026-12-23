import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { buildSync } from 'esbuild';
import { createRequire } from 'node:module';
import { init,add,read } from '../analytics/totals.mjs';
import { playClock } from '../public/games/_shared/play-meter.mjs';

function bundle(path) {
  const out = buildSync({entryPoints:[path],bundle:true,write:false,platform:'node',format:'cjs',
    external:['@/lib/metricsServer','@opennextjs/cloudflare','./auth','server-only'],
    define:{'process.env.NEXT_PUBLIC_GA4_ENABLED':'"true"'}});
  const mod={exports:{}};
  const native=createRequire(import.meta.url);
  Function('module','exports','require',out.outputFiles[0].text)(mod,mod.exports,n=>({
    '@/lib/metricsServer':{metricsEnv:()=>bindings},'server-only':{},'@opennextjs/cloudflare':{},'./auth':{getSessionUser:async()=>account}
  })[n] || native(n));
  return mod.exports;
}
const {createPublicAnalytics,analyticsPage}=bundle('src/lib/publicAnalytics.ts');
const {GAME_CATALOG}=bundle('src/lib/gameCatalog.ts');
const {gameLaunchPath}=bundle('src/lib/gameLaunchPath.ts');
let account,bindings;
test('catalogue and launch coverage',()=>{
  assert.equal(Object.keys(GAME_CATALOG).length,27);
  for(const slug of Object.keys(GAME_CATALOG)){
    const path='/play/'+slug;
    assert.equal(analyticsPage(path).path,path);
    const file=gameLaunchPath(slug);
    assert.equal(readFileSync('public'+file+(file.endsWith('.html')?'':'.html'),'utf8').split('play-meter.mjs').length,2);
  }
  for(const p of ['/play/no-such-game','/studio/analytics','/my-arcade','/games/stack-tower/index.html','/play/stack-tower?email=private']) assert.equal(analyticsPage(p),null);
});
test('consent and matching launch only, rejects duplicates, stops on withdrawal',()=>{
  const calls=[];let script,click,bus;
  const win={location:{hostname:'webgamearena.com',pathname:'/games',origin:'https://webgamearena.com',reload(){}},
    fetch:async (_,req)=>{assert.equal(req.credentials,'omit');calls.push(JSON.parse(req.body))}};
  const doc={createElement:()=>({remove(){}}),head:{appendChild(s){script=s}},addEventListener(k,f){if(k==='click') click=f},removeEventListener(){}};
  globalThis.document=doc;globalThis.window=win;globalThis.location=win.location;
  win.BroadcastChannel=globalThis.BroadcastChannel=class {constructor(){bus=this}postMessage(){}close(){this.closed=true}};
  const c=createPublicAnalytics(win,doc,true);
  assert.equal(c.grant(false),false);assert.equal(script,undefined);assert.deepEqual(calls,[]);
  assert.ok(c.grant(true));script.onload();c.sync('/games');
  const slug='stack-tower', id='x'.repeat(36);
  const signal=(kind,seconds=0)=>bus.onmessage({data:{slug,id,kind,seconds}});
  signal('ready');signal('start');
  assert.equal(calls.length,1);
  click({isTrusted:true,button:0,target:{closest:()=>({origin:location.origin,dataset:{arcadeLaunch:slug}})}});
  signal('ready');signal('time',15);signal('start');signal('start');signal('time',100);signal('time',15);
  signal('next');signal('ready');signal('start');
  assert.deepEqual(calls.map(x=>x.kind),['visit','launch','start','time']);
  assert.deepEqual(win.dataLayer.filter(x=>x[0]==='event').map(x=>x[1]),['page_view','game_launch','game_start','game_time']);
  assert.ok(win.dataLayer.filter(x=>x[0]==='consent').every(x=>x[2].ad_storage==='denied'));
  c.stop(true);signal('time',10);assert.equal(calls.length,4);assert.ok(bus.closed);assert.equal(win.gtag,undefined);
  c.grant(true);script.onerror();assert.equal(win.gtag,undefined);c.sync('/studio/analytics');assert.ok(bus.closed);
});
test('active time, idle cutoff, visibility and suspended tab',()=>{
  const events=[],clock=playClock((k,s)=>events.push([k,s]));
  clock.input(0);for(let i=1;i<=40;i++)clock.tick(i*1000,true);
  clock.tick(42000,false);clock.input(99000);clock.tick(102000,true,true);clock.tick(152000,true,true);
  assert.deepEqual(events,[['start',0],['time',15],['time',15],['time',3]]);
});
test('only the configured signed-in owner can read',async()=>{
  const {isOwner}=bundle('src/lib/metricsServer.ts');
  delete process.env.WGA_ANALYTICS_OWNER_ID;
  account={id:'owner'};assert.equal(await isOwner(),false);
  process.env.WGA_ANALYTICS_OWNER_ID='owner';assert.equal(await isOwner(),true);
  account={id:'other'};assert.equal(await isOwner(),false);
  account=null;assert.equal(await isOwner(),false);
});
test('no foreign origins, arbitrary fields, unknown games, oversized time or unlimited writes',async()=>{
  const {POST}=bundle('src/app/api/metrics/route.ts');
  let writes=0,success=true;
  bindings={counter:{count(){writes++}},limit:{limit:()=>({success})}};
  const post=async(data,origin='https://webgamearena.com')=>{
    const body=JSON.stringify(data);
    return (await POST(new Request('https://webgamearena.com/api/metrics',{method:'POST',body,headers:{
      origin,'sec-fetch-site':'same-origin','content-type':'application/json','cf-connecting-ip':'192.0.2.1'
    }}))).status;
  };
  const a={kind:'time',game:'stack-tower',seconds:15};
  assert.equal(await post(a,'https://example.com'),403);
  for(const patch of [{game:'unknown'},{seconds:99},{user:'name'},{seconds:-1},{kind:'xp'}])assert.equal(await post({...a,...patch}),400);
  assert.equal(await post({...a,game:'x'.repeat(180)}),413);
  assert.equal(await post(a),204);success=false;assert.equal(await post(a),429);assert.equal(writes,1);
});
test('SQLite sums and 30-day deletion',()=>{
  const db=new DatabaseSync(':memory:');const sql={exec:(q,...args)=>db.prepare(q).all(...args)};
  init(sql);
  for(const day of ['2026-11-22','2026-12-18','2026-12-22']){
    add(sql,day,'visit','',0);add(sql,day,'start','stack-tower',0);add(sql,day,'time','stack-tower',15);
  }
  assert.equal(read(sql,'2026-12-22',1)[0].seconds,15);
  assert.equal(read(sql,'2026-12-22',7)[0].seconds,30);
  assert.equal(read(sql,'2026-12-22',30)[1].visits,2);
  assert.equal(sql.exec('SELECT * FROM daily').length,4);db.close();
});
test('traffic uses one whole-period query and fails closed on partial responses',async t=>{
  const {siteTraffic}=bundle('src/lib/siteTraffic.ts');
  const saved=process.env;
  process.env={...saved,WGA_TRAFFIC_ZONE:'test-zone',WGA_TRAFFIC_TOKEN:'fixture'};
  t.after(()=>{process.env=saved});
  const row={uniq:{uniques:14},sum:{pageViews:80}};
  const result={data:{viewer:{zones:[{httpRequests1dGroups:[row]}]}}};
  const mock=t.mock.method(globalThis,'fetch',async (url,init)=>{
    assert.equal(init.cache,'no-store');
    const {start,end}=JSON.parse(init.body).variables;
    assert.equal(Date.parse(end)-Date.parse(start),6*86400000);
    return Response.json(result);
  });
  assert.equal(await siteTraffic(90),null);
  assert.deepEqual(await siteTraffic(7),{ips:14,views:80});
  result.errors=[{message:'restricted'}];
  assert.equal(await siteTraffic(7),null);
  delete process.env.WGA_TRAFFIC_TOKEN;
  assert.equal(await siteTraffic(7),null);
  assert.equal(mock.mock.callCount(),2);
});
