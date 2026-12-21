const {test}=require('node:test');
const assert=require('node:assert/strict');
const bridge=require('../public/games/planet-builders/bridge.js');
const {read,restore,path,fresh,weather}=require('../public/games/planet-builders/ridge.js');
const save=(ridge,trips='ABACDBAB',active=true)=>restore({bridge:{active,trips},ridge},bridge);
test('Ridge saves require a complete crossing, valid build and reachable plough history',()=>{
  const v={active:true,started:true,fence:'1',runs:'0012210'};
  assert.deepEqual(save(undefined),fresh());
  assert.deepEqual(save(v,'ABACDBA'),fresh());
  assert.deepEqual(save(v,undefined,false),{...v,active:false});
  for(const edit of [{started:false},{runs:'02'},{runs:'00000'},{runs:'1!'},{runs:[]},
    {runs:'00122101'},{fence:''},{fence:'11'},{fence:2}])assert.deepEqual(save({...v,...edit}),fresh());
  for(let i=0;i<8;i++){
    const partial={...v,runs:v.runs.slice(0,i)};
    assert.deepEqual(save(partial),partial);
  }
});
test('Fence intercepts heavy snow only. Plough clears after snow and never crosses two lanes.',()=>{
  assert.deepEqual(weather('1',0),[2,1,0]);
  assert.deepEqual(weather('1',1),[0,1,3]);
  assert.deepEqual(read('1','0').depth,[0,1,0]);
  assert.deepEqual(read('1','0').next,['0','1']);
  assert.equal(read('1','0000').failed,true);
  assert.equal(read('1','0012210').done,true);
});
test('Every legal prefix has a correct hint or an explicit undo. Check every possible road schedule.',()=>{
  let buried=0,late=0;
  function walk(f,p){
    const d=read(f,p);
    if(d.failed){if(Math.max(...d.depth)>4)buried++;else late++}
    const wins=d.done?1:d.next.reduce((n,k)=>n+walk(f,p+k),0);
    const tail=path(f,p);
    if(wins)assert.ok(read(f,p+tail).done);
    else assert.equal(tail,null);
    return wins;
  }
  assert.deepEqual(['0','1','2'].map(k=>walk(k,'')),[2,7,2]);
  assert.ok(late&&buried);
});
