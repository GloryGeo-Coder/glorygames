const test = require('node:test');
const assert = require('node:assert/strict');
const {boot} = require('./helpers/orb-runtime.cjs');
const rules = require('../public/games/neon-orb-defender/orb-levels.js');
const key = rules.SAVE_KEY;
const point = r => rules.destination(JSON.parse(r.saved.get(key)));
const start = r => r.elements.get('startBtn').click();
const cards = async saved => (await import('../src/lib/adventureSaves.mjs')).adventureCards({
  getItem: k => saved.get(k) ?? null
});

test('Continue appears only for real progress and opens the saved run', async () => {
  const r = boot();
  assert.deepEqual(await cards(r.saved), []);
  start(r);
  r.step(2.2);
  assert.ok(point(r).run.levelTime >= 2);
  const [card] = await cards(r.saved);
  assert.match(card.href, /neon-orb-defender\/index.html\?resume=1$/);
  const raw = JSON.parse(r.saved.get(key));
  raw.checkpoint.run.player.health = null;
  r.saved.set(key, JSON.stringify(raw));
  assert.deepEqual(await cards(r.saved), []);
  assert.equal(boot({saved:r.saved}).probe.state.started,false);
});

test('pagehide captures the boss fight, restores paused, clears inputs and adapts to a wider arena', () => {
  const r=boot(); start(r);
  const {state:s,engine:e}=r.probe;
  s.levelTime=e.level().minDuration*.8; s.wave=3;
  e.spawnBoss(); s.boss.health-=12; s.score=813; s.player.armor=17;
  r.event('leftBtn','pointerdown'); r.step(.15);
  r.win.emit('pagehide');
  const restored=boot({saved:r.saved,width:960,height:500}),t=restored.probe.state;
  assert.equal(t.paused,true); assert.equal(t.started,true);
  assert.equal(t.boss.health,s.boss.health); assert.equal(t.player.armor,s.player.armor);
  assert.ok(t.boss.x>=0 && t.boss.x+t.boss.w<=961);
  assert.equal(t.score,s.score); assert.equal(t.levelTime,s.levelTime);
  assert.equal(t.bullets.length,s.bullets.length); assert.equal(Object.keys(t.keys).length,0);
  restored.step(.5); assert.equal(t.levelTime,s.levelTime);
  start(restored); restored.step(.1); assert.ok(t.levelTime>s.levelTime);
});

test('legacy stars lead to the unlocked mission and a failed run retries without farming points', async () => {
  const saved=new Map([[key,JSON.stringify({unlocked:2,stars:[2],best:[455]})]]);
  assert.equal((await cards(saved)).length,1);
  const r=boot({saved}); assert.equal(r.probe.state.levelIndex,1);
  r.probe.prepare(1,455); start(r);
  const s=r.probe.state; s.score=700; s.player.invuln=0; s.player.health=1;
  r.probe.engine.damagePlayer(40); r.probe.events();
  assert.equal(point(r).kind,'retry'); assert.equal(point(r).stars,2);
  const retry=boot({saved}); start(retry);
  assert.equal(retry.probe.state.score,455); assert.equal(retry.probe.state.levelIndex,1);
});

test('completion banks stars before transition, with no nonexistent mission after the finale', () => {
  for(const index of [0,24]){
    const r=boot({saved:new Map([[key,JSON.stringify({unlocked:index+1})]])});
    r.probe.prepare(index); start(r);
    const {engine:e,state:s}=r.probe,l=e.level();
    s.levelTime=l.minDuration;s.mission.kills=l.kills||0;s.mission.rescued=l.rescue||0;
    s.mission.collected={...l.collect};s.bossDefeated=true;
    r.step(.05);r.win.emit('pagehide');
    assert.equal(point(r).kind,index?'replay':'next');
    assert.equal(point(r).index,index||1);assert.ok(point(r).stars>0);
    assert.equal(point(r).score,index?0:s.score);
  }
});

test('a stale tab cannot roll back the newer run, and blocked storage allows play', () => {
  const a=boot(),b=boot({saved:a.saved}); start(a);a.step(3);
  const current=a.saved.get(key);start(b);b.step(1);b.win.emit('pagehide');
  assert.equal(a.saved.get(key),current);
  for(const r of [b,boot({failStorage:true})]){
    start(r);r.step(.1);assert.ok(r.probe.state.started);
    assert.match(r.elements.get('saveStatus').textContent,/Saving stopped/);
  }
});

test('phase dash follows movement, rewards one interception and keeps the cap across reload', () => {
  const r=boot();start(r);
  const {state:s,engine:e}=r.probe,p=s.player;
  p.facing=-1;s.keys.right=true;e.dash();assert.equal(p.dashDir,1);
  const bolt={x:p.x+p.w/2,y:p.y+5,vx:0,vy:0,r:5,damage:5,life:1,color:'pink'};
  s.enemyBullets.push({...bolt},{...bolt});r.step(.025);
  assert.equal(s.score,75);assert.ok(p.shield>1.9);assert.equal(p.health,100);
  r.win.emit('pagehide');
  const again=boot({saved:r.saved});start(again);
  again.probe.state.enemyBullets.push({...bolt,x:again.probe.state.player.x+5});
  again.step(.025);assert.equal(again.probe.state.score,75);
});

test('hero poses follow movement, airtime, landing, dash and pulse with reduced motion support', () => {
  const r=boot(),p={...r.probe.state.player},pose=r.win.OrbHero.pose;
  assert.equal(pose(p).action,'idle');p.vx=100;p.stepPhase=1;
  assert.equal(pose(p).action,'run');assert.ok(pose(p).stride>0);
  assert.equal(pose(p,true).bob,0);
  p.onGround=false;p.vy=-3;assert.equal(pose(p).action,'rise');
  p.vy=4;assert.equal(pose(p).action,'fall');
  p.onGround=true;p.landT=.1;assert.equal(pose(p).action,'land');
  p.dashT=.1;assert.equal(pose(p).action,'dash');
  p.dashT=0;p.pulseT=.2;assert.equal(pose(p).action,'pulse');
});
