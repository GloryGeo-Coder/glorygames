const { test } = require('node:test');
const assert = require('node:assert/strict');
const {boot} = require('./helpers/jungle-runtime.cjs');

async function running() {
  const r=await boot();
  r.startGame();
  await r.ready();
  r.continueCutscene();
  const pose=(stride,patch={},landing=0)=>r.win.JungleAri.pose(
    {...r.player,vx:300,onGround:true,...patch},stride,landing,0);
  return {r,pose};
}

test('boots trade ground contact and the planted sole stays fixed as the world scrolls',async()=>{
  const {pose}=await running();
  const a=pose(0), b=pose(60);
  assert.equal(a.near[1],0);
  assert.ok(a.far[1]<-35 && b.near[1]<-35);
  assert.equal(b.far[1],0);
  assert.ok(a.shoulder>0 && b.shoulder<0);
  assert.ok(Math.abs((a.near[0]-pose(30).near[0])*.33-30)<.001);
  assert.deepEqual(a,pose(120));
});

test('relic shot raises and recoils the staff without replacing footwork or a jump',async()=>{
  const {pose}=await running();
  for(const onGround of [true,false]) {
    const before=pose(31,{onGround,vy:-350});
    const fire=pose(31,{onGround,vy:-350,shootTimer:.20});
    assert.deepEqual(fire.near,before.near);
    assert.deepEqual(fire.far,before.far);
    assert.ok(fire.staff>1.3 && fire.kick>.8 && fire.gripX<100);
    assert.ok(fire.lean<before.lean);
  }
});

test('jump extends before landing and dash clears the platform surface',async()=>{
  const {pose}=await running();
  const rise=pose(0,{onGround:false,vy:-500}), fall=pose(0,{onGround:false,vy:520});
  assert.ok(rise.near[1]<fall.near[1] && rise.far[1]<fall.far[1]);
  assert.ok(pose(0,{},.07).hip>pose(0).hip);
  for(let i=0;i<120;i++){
    const a=pose(i,{dashTimer:.2});
    const y=a.hip+a.gripX*Math.sin(a.lean)+a.gripY*Math.cos(a.lean)+103*Math.cos(a.staff+a.lean);
    assert.ok(y<0);
  }
});

test('shipped draw uses the articulated cutouts and freezes with the pause clock',async()=>{
  const {r}=await running();
  r.keys.ArrowRight=true;
  for(let i=0;i<30;i++)r.update(1/120);
  const render=()=>{
    r.calls.length=0;
    r.draw();
    return r.calls.filter(c=>c[0]==='drawImage' && c[1]?.width===61 && c[1]?.height===56);
  };
  assert.equal(render().length,2);
  r.shoot();
  assert.equal(render().length,2);
  r.setPaused(true);
  const time=r.game.time, x=r.player.x;
  r.frame(40);
  assert.equal(r.player.x,x);
  assert.equal(r.game.time,time);
});
