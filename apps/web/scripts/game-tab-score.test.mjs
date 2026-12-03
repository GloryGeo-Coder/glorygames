import {arenaHistory,rememberScore,receiveResult,rivalries,recordFor,GAME_START_BUTTONS,encodeMatch,decodeMatch,compare,readMatch,startMatch,recordMatch,matches} from "../public/games/_shared/friend-match.mjs";
import {mountGameTab} from "../public/games/_shared/game-tab.mjs";
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseGameScore, createStandaloneScoreBridge, createGameScoreTransport, subscribeGameTabScores, STORAGE_PREFIX } from '../public/games/_shared/game-tab-score.mjs';

function clock() { let id = 0; const tasks = new Map(); return { tasks, setTimeout(fn, delay) { tasks.set(++id, { fn, delay }); return id; }, clearTimeout(key) { tasks.delete(key); } }; }
const event = (score, final = false) => ({ type: 'GG_SCORE', slug: 'brick-blaster', score, final });
const response = (ok = true, user = null) => ({ ok, async json() { return { user }; } });

test('legacy flat/nested SDK payloads and the Space Dodger alias map to their canonical game', () => {
  for (const data of [event(12), { type: 'gg:score', payload: { value: '12', gameSlug: 'brick-blaster' } }, { type: 'GG_SUBMIT_DAILY_SCORE', score: 12 }]) assert.equal(parseGameScore(data, 'brick-blaster').score, 12);
  assert.deepEqual(parseGameScore({ type: 'GG_SCORE', game: 'space-dodger-starfall-odyssey', score: 41, final: true }, 'space-dodger'), { score: 41, final: true });
  for (const data of [event(NaN), event(Infinity), event(-1), event(''), event({}), event(Number.MAX_SAFE_INTEGER + 1), { ...event(2), slug: 'word-dash' }, { ...event(2), type: 'chat' }]) assert.equal(parseGameScore(data, 'brick-blaster'), null);
});

test('guests submit once to daily challenge; duplicate event variants and lower rounds do not duplicate writes', async () => {
  const calls = [], timers = clock();
  const bridge = createStandaloneScoreBridge({ networkEnabled: true, slug: 'brick-blaster', origin: 'https://example.test', timers,
    fetcher: async (url, options) => { calls.push({ path: url.pathname, options }); return response(); } });
  await bridge.connect(); assert.equal(calls.length, 1);
  bridge.report(event(0)); assert.equal(timers.tasks.size, 0);
  bridge.report(event(20)); bridge.report({ type: 'gg:score', payload: { value: 20 } });
  assert.equal(timers.tasks.size, 1); await bridge.flush();
  assert.equal(calls.filter(c => c.options.method === 'POST').length, 1);
  assert.equal(JSON.parse(calls[1].options.body).score, 20);
  assert.equal(calls[1].options.credentials, 'same-origin');
  assert.equal(calls[1].options.keepalive, true);
  bridge.report(event(0)); bridge.report(event(9, true)); await bridge.flush();
  assert.equal(calls.filter(c => c.options.method === 'POST').length, 1);
  bridge.dispose();
});

test('signed-in games retain both endpoints and retry only a failed board', async () => {
  const calls = [], timers = clock(); let dailyFails = true;
  const bridge = createStandaloneScoreBridge({ networkEnabled: true, slug: 'brick-blaster', origin: 'https://example.test', timers,
    fetcher: async (url, options) => {
      calls.push({ path: url.pathname, options });
      return response(options.method === 'GET' || !url.pathname.includes('daily-challenge') || !dailyFails, { id: 'player-1', displayName: 'Player One' });
    } });
  await bridge.connect(); bridge.report(event(35, true)); await bridge.flush();
  assert.equal(bridge.state().lastGlobal, 35); assert.equal(bridge.state().lastDaily, 0);
  dailyFails = false; await bridge.flush();
  assert.equal(calls.filter(c => c.path.endsWith('/score')).length, 1);
  assert.equal(calls.filter(c => c.path.includes('daily-challenge')).length, 2);
  assert.equal(JSON.parse(calls.find(c => c.path.includes('daily-challenge')).options.body).playerName, 'Player One');
  bridge.dispose();
});

test('an identity response arriving after a final score still schedules the authenticated board', async () => {
  const timers = clock(); let resolveUser; const posts = [];
  const bridge = createStandaloneScoreBridge({ networkEnabled: true, slug: 'brick-blaster', origin: 'https://example.test', timers,
    fetcher: (url, options) => options.method === 'GET' ? new Promise(resolve => { resolveUser = resolve; }) : (posts.push(url.pathname), Promise.resolve(response())) });
  const connecting = bridge.connect(); await Promise.resolve();
  bridge.report(event(22, true)); await bridge.flush();
  assert.equal(posts.length, 1);
  resolveUser(response(true, { id: 'u', displayName: 'A' })); await connecting;
  assert.equal(timers.tasks.size, 1); await bridge.flush();
  assert.equal(posts.filter(p => p.endsWith('/score')).length, 1); bridge.dispose();
});

test('in-flight flush coalesces newer scores; request failures and unavailable storage never break gameplay', async () => {
  let release; const timers = clock(), updates = [], scores = [];
  const bridge = createStandaloneScoreBridge({ networkEnabled: true, slug: 'brick-blaster', origin: 'https://example.test', timers,
    storage: { getItem() { throw Error('blocked'); } }, onScore: s => updates.push(s),
    fetcher: async (_url, options) => {
      if (options.method === 'GET') return response();
      const value = JSON.parse(options.body).score; scores.push(value);
      if (value === 10) await new Promise(resolve => { release = resolve; });
      return response();
    } });
  await bridge.connect(); bridge.report(event(10)); const first = bridge.flush(); await Promise.resolve();
  bridge.report(event(25)); release(); await first; await bridge.flush();
  assert.deepEqual(scores, [10, 25]); assert.deepEqual(updates, [10, 25]); bridge.dispose();
  const offline = createStandaloneScoreBridge({ networkEnabled: true, slug: 'brick-blaster', origin: 'https://example.test', timers: clock(), fetcher: async () => { throw Error('offline'); } });
  await offline.connect(); offline.report(event(3)); await offline.flush(); assert.equal(offline.state().best, 3); offline.dispose();
});

test('practice/unsupported protocols produce no API calls, and disposal blocks later scores', async () => {
  let calls = 0;
  const bridge = createStandaloneScoreBridge({ networkEnabled: true, slug: 'brick-blaster', origin: 'file://', timers: clock(), fetcher: async () => { calls++; } });
  await bridge.connect(); bridge.report(event(10)); await bridge.flush(); bridge.dispose();
  assert.equal(bridge.report(event(20)), false); assert.equal(calls, 0);
});

test('storage fallback recovers scores, validates game identity/age and removes subscriptions', () => {
  const handlers = new Map(), store = new Map(), values = [];
  const win = { localStorage: { setItem(k, v) { store.set(k, v); }, getItem: k => store.get(k) }, addEventListener: (k, fn) => handlers.set(k, fn), removeEventListener: k => handlers.delete(k) };
  const transport = createGameScoreTransport({ window: win, slug: 'brick-blaster' });
  transport.emit(17); const close = subscribeGameTabScores({ window: win, slug: 'brick-blaster', onScore: e => values.push(e) });
  assert.equal(values[0].score, 17);
  transport.emit(23, 'submitted'); handlers.get('storage')({ key: STORAGE_PREFIX + 'brick-blaster', newValue: store.get(STORAGE_PREFIX + 'brick-blaster') });
  assert.equal(values.at(-1).status, 'submitted');
  const stored = JSON.parse(store.get(STORAGE_PREFIX + 'brick-blaster'));
  for (const bad of [{ ...stored, slug: 'word-dash' }, { ...stored, score: Infinity }, { ...stored, at: 0 }]) handlers.get('storage')({ key: STORAGE_PREFIX + 'brick-blaster', newValue: JSON.stringify(bad) });
  assert.equal(values.length, 2); close(); transport.close(); assert.equal(handlers.size, 0);
});

test('BroadcastChannel carries current scores when device storage is blocked', () => {
  const channels = [], received = [];
  class Channel {
    constructor(name) { this.name = name; channels.push(this); }
    postMessage(data) { for (const peer of channels) if (peer !== this && !peer.closed) peer.onmessage?.({ data }); }
    close() { this.closed = true; }
  }
  const win = { BroadcastChannel: Channel, get localStorage() { throw Error('unavailable'); }, addEventListener() {}, removeEventListener() {} };
  const close = subscribeGameTabScores({ window: win, slug: 'brick-blaster', onScore: data => received.push(data) });
  const transport = createGameScoreTransport({ window: win, slug: 'brick-blaster' });
  transport.emit(42); transport.emit(42, 'submitted');
  assert.deepEqual(received.map(data => [data.score, data.status]), [[42, 'live'], [42, 'submitted']]);
  close(); transport.close(); assert.ok(channels.every(channel => channel.closed));
});

function device(){
  const data=new Map();
  return {get length(){return data.size},key:i=>[...data.keys()][i],getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
}
test("only known games, preset names and positive integer snapshots round trip",()=>{
  const a={name:0,score:450},b={name:255,score:449};
  for(const slug of Object.keys(GAME_START_BUTTONS)){
    for(const reply of [null,b])assert.deepEqual(decodeMatch(encodeMatch(slug,a,reply)),{slug,host:a,reply});
  }
  for(const tail of ["word-dash.256.27","unknown.1.20","word-dash.1.0","word-dash.1.-1","word-dash.1.5.9","word-dash.1.05","word-dash.1.3.0.4.extra","word-dash.1.999999999999999999999","constructor.1.20","word-dash.NaN.44"]){
    assert.equal(decodeMatch("#duel=1."+tail),null);
  }
  assert.deepEqual(compare(a,b),{winner:"host",gap:1});
  assert.deepEqual(compare(b,a),{winner:"reply",gap:1});
  assert.deepEqual(compare(a,a),{winner:"tie",gap:0});
});
test("attempts retain only their own highest score and the last 12 entries",()=>{
  const s=device(),id="a".repeat(32);
  startMatch(s,id,"word-dash",1,null,1);
  assert(!recordMatch(s,id,"brick-blaster",40));
  assert(recordMatch(s,id,"word-dash",25));
  assert(!recordMatch(s,id,"word-dash",24));
  assert(!recordMatch(s,id,"word-dash",NaN));
  assert.equal(readMatch(s,id).score,25);
  for(let i=1;i<=12;i++)startMatch(s,String(i).padStart(32,"0"),"brick-blaster",2,null,i+1);
  assert.equal(matches(s).length,12);
  assert.equal(readMatch(s,id),null);
  assert(!recordMatch(s,id,"word-dash",100));
});
test("all supported game bridges isolate challenge runs from public writes and normal tab scores",async()=>{
 for(const slug of Object.keys(GAME_START_BUTTONS)){
  const id="b".repeat(32),storage=device(),calls=[];
  startMatch(storage,id,slug,0,null);
  const doc=Object.assign(new EventTarget(),{documentElement:{dataset:{}},getElementById:()=>null});
  const win=Object.assign(new EventTarget(),{document:doc,Event,localStorage:storage,location:{origin:"https://example.test",pathname:"/games/"+slug+"/index.html",search:"?duel="+id},fetch:async url=>{calls.push(url);return response()}});
  win.self=win;win.top=win;
  mountGameTab(win);
  win.GG.setScore(10);win.GG.endRound({score:21});win.GG.setScore(0);
  await win.__wgaGameTab.scoreBridge.flush();
  assert.equal(readMatch(storage,id).score,21,slug);
  assert.equal(storage.getItem(STORAGE_PREFIX+slug),null);
  assert.deepEqual(calls,[]);
  win.__wgaGameTab.scoreBridge.dispose();
 }
});

test("a returned result belongs to its original browser, deduplicates and only improves",()=>{
 const a=device(),b=device(),observer=device(),slug="word-dash",id="a".repeat(32);
 startMatch(a,id,slug,1,null);recordMatch(a,id,slug,30);
 const host=readMatch(a,id);rememberScore(a,slug,host);
 assert(!encodeMatch(slug,host).includes(id));
 startMatch(b,id,slug,1,host);
 const reply=score=>{recordMatch(b,id,slug,score);return decodeMatch(encodeMatch(slug,host,readMatch(b,id)))};
 const first=reply(10);
 assert(!receiveResult(observer,first));
 assert(!receiveResult(a,{...first,slug:"brick-blaster"}));
 assert(!receiveResult(a,{...first,host:{...first.host,score:31}}));
 assert(receiveResult(a,first));assert(!receiveResult(a,first));
 assert.equal(arenaHistory(a)[0].outcome,"win");
 assert.equal(arenaHistory(b)[0].outcome,"loss");
 const rematch={slug,host:first.reply,reply:{name:1,score:12,ref:"c".repeat(32)}};
 assert(receiveResult(b,rematch));
 assert(!receiveResult(b,rematch));
 assert(receiveResult(a,reply(30)));assert.equal(arenaHistory(a)[0].outcome,"draw");
 assert(receiveResult(a,reply(40)));assert(!receiveResult(a,first));
 assert.deepEqual(recordFor(arenaHistory(a)),{win:0,loss:1,draw:0});
 assert.deepEqual(recordFor(arenaHistory(b)),{win:1,loss:1,draw:0});
 const another={...first,reply:{...first.reply,ref:"f".repeat(32)}};
 assert(receiveResult(a,another));
 assert.equal(rivalries(arenaHistory(a))[0].count,2);
 assert.equal(decodeMatch(encodeMatch(slug,host)+".1.30."+host.ref),null);
 assert(!receiveResult(a,decodeMatch("#duel=1.word-dash.1.30.1.40")));
});
test("same-device results count once, history is bounded and survives attempt expiry",()=>{
 const s=device(),slug="word-dash",host={name:1,score:10,ref:"a".repeat(32)};
 rememberScore(s,slug,host);
 for(let i=0;i<101;i++){
  const id=i.toString(16).padStart(32,"0");
  startMatch(s,id,slug,2,host,i+1);recordMatch(s,id,slug,15);
  assert(!receiveResult(s,decodeMatch(encodeMatch(slug,host,readMatch(s,id)))));
 }
 assert.equal(matches(s).length,12);
 assert.deepEqual(recordFor(arenaHistory(s)),{win:100,loss:0,draw:0});
});

import {edition,editionAt,countdown,trophy,aliasFor,aliasPattern,prepare,recordRun,localEntry} from "../public/games/_shared/tournament.mjs";
test("weekly schedule turns over exactly at Monday UTC, with eight distinct games",()=>{
 const games=new Set();
 for(let n=1;n<=8;n++){
  const e=edition(n);games.add(e.slug);
  assert(Object.hasOwn(GAME_START_BUTTONS,e.slug));
  assert.equal(new Date(e.start).getUTCDay(),1);
  assert.equal(editionAt(e.end-1),n);assert.equal(editionAt(e.end),n+1);
  assert.equal(edition(n+8).slug,e.slug);
 }
 assert.equal(games.size,8);
 assert.equal(countdown(86400001),"1d 00:00:01");
 assert.equal(countdown(-10),"0d 00:00:00");
 assert.deepEqual([1,2,3,4].map(trophy),["Gold","Silver","Bronze","Finisher"]);
});
test("weekly nicknames are stable for the edition and change next week",async()=>{
 const seed="b".repeat(32),name=await aliasFor(1,seed);
 assert.match(name,new RegExp(aliasPattern));assert(!name.includes(seed));
 assert.equal(name,await aliasFor(1,seed));assert.notEqual(name,await aliasFor(2,seed));
 await assert.rejects(aliasFor(1,"Guest"));
});
test("a run must belong to the current game and week and improve the local best",()=>{
 const s=device(),t=edition(1);
 assert(!recordRun(s,1,t.slug,100,t.start));prepare(s,1,0);
 assert(!recordRun(s,1,"brick-blaster",100,t.start));
 assert(!recordRun(s,1,t.slug,100,t.start-1));
 assert(!recordRun(s,1,t.slug,2000000001,t.start));
 assert(recordRun(s,1,t.slug,100,t.end-1));
 assert(!recordRun(s,1,t.slug,90,t.end-1));
 assert(!recordRun(s,1,t.slug,200,t.end));
 const e=localEntry(s,1);prepare(s,1,0);assert.deepEqual(localEntry(s,1),e);
 assert.equal(e.best,100);assert.equal(e.alias,undefined);
});
test("each tournament game reports privately until explicit publication",async()=>{
 for(let n=1;n<=8;n++){
  const {slug,start}=edition(n),storage=device(),calls=[];
  prepare(storage,n,start+100000-Date.now());
  const doc=Object.assign(new EventTarget(),{documentElement:{dataset:{}},getElementById:()=>null});
  const win=Object.assign(new EventTarget(),{document:doc,Event,localStorage:storage,location:{origin:"https://example.test",pathname:"/games/"+slug+"/index.html",search:"?scores=0&tournament="+n},fetch:async url=>{calls.push(url);return response()}});
  win.self=win;win.top=win;mountGameTab(win);
  win.GG.setScore(15);win.GG.endRound({score:82});win.GG.setScore(3);
  await win.__wgaGameTab.scoreBridge.flush();
  assert.equal(localEntry(storage,n).best,82,slug);
  assert.equal(storage.getItem(STORAGE_PREFIX+slug),null);
  assert.deepEqual(calls,[]);win.__wgaGameTab.scoreBridge.dispose();
 }
});
