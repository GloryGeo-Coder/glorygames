const test=require('node:test');
const assert=require('node:assert/strict');
const reef=require('../public/games/planet-builders/reef.js');
const colony=()=>({bloom:{stage:6},flight:{active:false},night:{active:false},water:{active:false}});
test('all reachable current choices conserve sediment and allow six clearing routes',()=>{
  const wins=[];
  function visit(log){
    const sim=reef.flow(log);
    if(sim.clear){wins.push(log);return}
    if(!sim.remaining)return;
    assert.equal(sim.tide,log.length%2?-1:1);
    for(let i=0;i<3;i++){
      const next=reef.flow(log+i);
      if(!sim.silt[i]){assert.equal(next,null);continue}
      const delta=Math.min(2,sim.silt[i])-Number(i+sim.tide>=0&&i+sim.tide<3);
      assert.equal(sim.silt.reduce((a,b)=>a+b)-next.silt.reduce((a,b)=>a+b),delta);
      assert.ok(next.silt.every(k=>k>=0&&k<=8));
      visit(log+i);
    }
  }
  visit('');
  assert.equal(wins.length,6);assert.ok(wins.includes('102120'));
  assert.equal(reef.flow('0011122').clear,false);
  assert.equal(reef.flow('00111220'),null);
});
test('restore preserves only reachable dives and journal sightings',()=>{
  const s=colony();
  assert.deepEqual(reef.restore(s),reef.fresh());
  const f={active:true,started:true,jets:'102120',beds:7,seen:7};
  for(let beds=0;beds<=7;beds++)for(let seen=0;seen<=7;seen++){
    s.reef={...f,beds,seen};
    assert.deepEqual(reef.restore(s),beds===7||!seen?s.reef:reef.fresh());
  }
  for(const bad of [{jets:'123'},{jets:'00'},{started:false},{beds:8},{seen:-1},{seen:1.5},{jets:null}]){
    s.reef={...f,...bad};
    assert.deepEqual(reef.restore(s),reef.fresh());
  }
  s.reef=f;s.bloom.active=true;
  assert.deepEqual(reef.restore(s),{...f,active:false});
  s.bloom.stage=5;assert.deepEqual(reef.restore(s),reef.fresh());
  assert.deepEqual(s.reef,f);
});
