const assert=require('node:assert/strict');
const {test}=require('node:test');
const grid=require('../public/games/planet-builders/night.js');

test('all four-hour schedules: conservation, capacity and cooling',()=>{
  for(const site of [1,2]){
    const winning=[];
    for(let i=0;i<16;i++){
      const log=i.toString(2).padStart(4,'0').replaceAll('0','S').replaceAll('1','T');
      const result=grid.simulate(site,log);
      if(!result)continue;
      assert.ok(!log.includes('TT'));
      assert.ok(result.charge>=0&&result.charge<=16);
      assert.equal(result.charge+result.spill+4*4+8*result.sent,16+grid.wind[site].reduce((a,b)=>a+b));
      if(result.won)winning.push(log);
    }
    assert.deepEqual(winning,site===1?['TSST','TSTS']:['STST','TSST']);
  }
});
test('restoring keeps two independent sites and rejects impossible dispatches',()=>{
  const state={done:true,lots:['wind','hab','relay','wind','hab','relay'],salvage:[true,true]};
  assert.deepEqual(grid.restore(state),grid.fresh());
  const night={site:2,active:true,orders:['TSTS','TS']};
  assert.deepEqual(grid.restore({...state,night}),night);
  for(const log of ['TT','SSSSS','TSSTx',true,null,'TSTS']){
    assert.deepEqual(grid.restore({...state,night:{...night,orders:['',log]}}),grid.fresh());
  }
  const remodel={...state,night,lots:state.lots.map(k=>k==='hab'?'wind':k)};
  assert.deepEqual(grid.restore(remodel),{...night,active:false});
  assert.equal(grid.ready({...state,done:false}),false);
});
