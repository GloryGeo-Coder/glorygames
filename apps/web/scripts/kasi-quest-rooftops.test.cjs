const {test} = require('node:test');
const assert = require('node:assert/strict');
const {boot} = require('./helpers/kasi-runtime.cjs');

test('Lebo speaks just below the mission display on portrait phones',async()=>{
  for(const width of [320,390]){
    const r=await boot({width,height:width===320?568:844,rooftops:true});
    await r.startOrRestart();
    r.player.x=120;
    r.calls.length=0;
    r.frame();
    const prompt=r.calls.find(c=>c[0]==='fillText' && String(c[1]).includes('Help the spaza'));
    assert.ok(prompt);
    assert.ok(Math.abs(prompt[3]*r.state.display.scale-(r.state.cameraInsets.top+4))<.01);
  }
});

test('the new robot uses the animation state without loading redundant hero sheets',async()=>{
  const r=await boot({rooftops:true});
  await r.startOrRestart();
  assert.ok(!r.requests.some(s=>s.includes('player-')||s.includes('player_')));
  assert.equal(r.animation.has('enemy'),true);
  for(const clip of ['idle','run','jump','fall','land','shoot','hurt','defeat']){
    if(['land','shoot','hurt','defeat'].includes(clip))r.animation.play(r.player,'player',clip);
    Object.assign(r.player,{onGround:!['jump','fall'].includes(clip),vx:clip==='run'?350:0,vy:clip==='jump'?-300:300});
    r.updateActorAnimations(.016);
    assert.equal(r.animation.snapshot(r.player,'player').clip,clip);
    r.calls.length=0;
    r.render();
    assert.ok(r.calls.some(c=>c[0]==='ellipse'&&c[3]===17.5),'helmet visible during '+clip);
    assert.equal(r.calls.filter(c=>c[0]==='save').length,r.calls.filter(c=>c[0]==='restore').length);
    assert.ok(!r.calls.flat().some(Number.isNaN));
    r.animation.reset();
  }
});
test('all campaign roofs clip the new tile faces to the original solids and keep Lebo on the floor',async()=>{
  const saved=new Map([['wga_kasi_quest_v3_campaign','{"unlocked":20}']]);
  const r=await boot({saved,rooftops:true,width:390,height:844});
  for(let n=1;n<=20;n++){
    await r.loadLevel(n);r.resetLevelState({resetScore:true});
    const {solids,npcs}=r.state.level;
    assert.equal(npcs[0].y+2,solids[0].y);
    const before=JSON.stringify(solids);
    r.calls.length=0;r.render();
    assert.ok(r.calls.some(c=>c[0]==='rect'&&c[3]===solids[0].w*32&&c[4]===solids[0].h*32));
    assert.ok(r.calls.some(c=>c[0]==='clip'));
    assert.equal(JSON.stringify(solids),before);
  }
});
test('existing saves and first flag survive a change from legacy sprites to the new renderer',async()=>{
  const r=await boot();await r.startOrRestart();
  r.collectCoin(0);r.collectCollectible(0);
  r.player.x=r.state.level.checkpoints[0].x*32;
  r.updatePlayer(.016);
  assert.equal(r.state.checkpoint.x,83);
  const next=await boot({saved:r.saved,rooftops:true});
  await next.startOrRestart();
  assert.equal(next.state.checkpoint.x,83);
  assert.equal(next.state.level.coins.length,r.state.level.coins.length);
  assert.equal(next.state.wallet,r.state.wallet);
  next.render();
});
test('a missing animator still leaves a playable sprite and the new scenery',async()=>{
  const r=await boot({rooftops:true,noAnimation:true});await r.startOrRestart();
  r.render();assert.ok(r.calls.some(c=>c[0]==='drawImage'&&c[1].url.includes('player_idle')));
});
