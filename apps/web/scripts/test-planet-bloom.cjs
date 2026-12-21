const test=require('node:test');
const assert=require('node:assert/strict');
const bloom=require('../public/games/planet-builders/bloom.js');
const colony=()=>({flight:{stage:4,active:false},water:{active:false},night:{active:false}});
const flow='RMRRRRMM';
test('six litres conserved on every legal route, with reversible overwatering',()=>{
  let wins=0;
  function visit(path){
    const result=bloom.irrigate(path);
    if(!result)return;
    const {levels,balanced,stranded}=result;
    assert.equal(levels.reduce((a,b)=>a+b),6);
    assert.ok(levels.every(n=>n>=0));
    if(balanced){
      wins++;
      assert.equal(path.length,8);
      assert.deepEqual(levels,[1,2,3]);
      assert.equal(bloom.irrigate(path+'M'),null);
    }else if(stranded){
      assert.ok(bloom.irrigate(path.slice(0,-1)));
    }else{
      visit(path+'R');visit(path+'M');
    }
  }
  visit('');
  assert.equal(wins,28);
  assert.equal(bloom.irrigate('M'),null);
  assert.equal(bloom.irrigate('RRRRRR').stranded,true);
  assert.equal(bloom.irrigate('RRRRMMMM').stranded,true);
  assert.equal(bloom.irrigate('RRRRRRMM'),null);
  assert.equal(bloom.irrigate('RRRRMMMMR'),null);
});
test('legacy chapter, partial planting, irrigation, call and completion restore',()=>{
  const s=colony();
  assert.deepEqual(bloom.restore(s),bloom.fresh());
  for(const [stage,f,song] of [[2,'',''],[4,'RMR',''],[5,flow,'20'],[6,flow,bloom.call]]){
    s.bloom={stage,flow:f,song,active:true};
    assert.deepEqual(bloom.restore(s),s.bloom);
  }
  s.flight.active=true;
  assert.deepEqual(bloom.restore(s),{...s.bloom,active:false});
  s.flight.stage=3;
  assert.deepEqual(bloom.restore(s),bloom.fresh());
});
test('failed validation leaves the spaceport and earlier records alone',()=>{
  for(const [stage,f,song] of [[4,null,''],[2,'R',''],[5,'R',''],[6,flow,'2'],[5,flow,bloom.call],[4,flow,'2'],[5,flow,'21'],[7,flow,bloom.call]]){
    const s={...colony(),bloom:{active:true,stage,flow:f,song}};
    assert.deepEqual(bloom.restore(s),bloom.fresh());
    assert.deepEqual(s.flight,colony().flight);
  }
});
