const test=require('node:test');
const assert=require('node:assert/strict');
global.Waterworks=require('../public/games/planet-builders/water.js');
const flight=require('../public/games/planet-builders/homecoming.js');
const colony=(crew=8)=>({water:{stage:6,crew,orders:'BEBME'},night:{active:false}});
test('all 729 combinations enforce battery limits, both gates and lane boundaries',()=>{
  let wins=0,misses=0;
  for(let i=0;i<729;i++){
    const path=i.toString(3).padStart(6,'0').replace(/./g,d=>'LCR'[d]);
    const run=flight.simulate(path);
    if(run?.miss)misses++;
    if(!run?.clear)continue;
    wins++;
    assert.equal(run.coolant,0);
    assert.equal(run.lane,0);
    assert.equal(run.charge,0);
    assert.equal(flight.simulate(path.slice(0,3)).lane,0);
    assert.equal(path.slice(0,3).replaceAll('C',''),'LL');
    assert.equal(path.slice(3).replaceAll('C',''),'RR');
  }
  assert.equal(wins,6);
  assert.ok(misses>0);
  assert.equal(flight.simulate('LLL'),null);
  assert.equal(flight.simulate('RCC').miss,'edge');
  assert.equal(flight.simulate('CCC').miss,'gate');
  assert.equal(flight.simulate('CCCL'),null);
});
test('every winning water schedule funds both gates, even for the largest manifest',()=>{
  for(const crew of [4,8,12]){
    let wins=0;
    for(let mask=0;mask<16;mask++){
      const order=mask.toString(2).padStart(4,'0').replace(/./g,d=>'EB'[d]);
      const s=colony(crew);
      s.water.orders=order.slice(0,3)+'M'+order[3];
      if(flight.reserve(s)){
        wins++;
        assert.ok(Waterworks.simulate(crew,s.water.orders).litres>=4);
        assert.equal(flight.simulate('LLCRCR').clear,true);
      }
    }
    assert.ok(wins);
  }
});
test('upgrade and resume recompute the flight, rejecting invalid wins and collisions',()=>{
  const s=colony(),complete={stage:4,orders:'LLCRCR',active:true};
  assert.deepEqual(flight.restore(s),flight.fresh());
  for(const bad of [{stage:4,orders:'CCC'},{stage:1,orders:'L'},{stage:3,orders:'LLC'},
                    {stage:2,orders:'X'},{stage:9,orders:''},{stage:2,orders:null}]){
    assert.deepEqual(flight.restore({...s,flight:bad}),flight.fresh());
  }
  s.flight=complete;
  assert.deepEqual(flight.restore(s),complete);
  s.water.active=true;
  assert.deepEqual(flight.restore(s),{...complete,active:false});
  s.water.orders='EEEM';
  assert.deepEqual(flight.restore(s),flight.fresh());
  assert.deepEqual(s.flight,complete);
});
