const assert=require('node:assert/strict');
const {test}=require('node:test');
global.NightShift=require('../public/games/planet-builders/night.js');
const grid=require('../public/games/planet-builders/water.js');
const old={done:true,night:{active:false,orders:['TSTS','']}};
const plant={active:true,crew:8,stage:6,turns:[2,1,3],orders:'BEBM'};

test('legacy upgrade, one or two completed sites, invalid saves and night priority',()=>{
  assert.deepEqual(grid.restore(old),grid.fresh());
  assert.equal(grid.unlock(old),true);
  assert.equal(grid.unlock({...old,night:{orders:['','STST']}}),true);
  assert.equal(grid.unlock({...old,night:{orders:['TS','ST']}}),false);
  assert.deepEqual(grid.restore({...old,water:plant}),plant);
  assert.equal(grid.restore({...old,night:{...old.night,active:true},water:plant}).active,false);
  for(const change of [{crew:16},{stage:7},{stage:3},{turns:[2,0,3]},{turns:[]},{orders:'BB'},{orders:'BEM'},{orders:'BEBMEZ'}]){
    assert.deepEqual(grid.restore({...old,water:{...plant,...change}}),grid.fresh());
  }
});
test('only one of the 32 physical pipe layouts connects all sockets',()=>{
  for(let a=0;a<4;a++)for(let b=0;b<2;b++)for(let c=0;c<4;c++)
    assert.equal(grid.aligned({turns:[a,b,c]}).every(Boolean),a===2&&b===1&&c===3);
});
test('all possible starting populations have a winning schedule and cannot skip servicing',()=>{
  for(const n of [4,8,12]){
    const winning=grid.simulate(n,'BEBME');
    assert.equal(winning.won,true);
    assert.equal(winning.litres,16-n);
    assert.equal(grid.simulate(n,'BEB').litres,28);
    assert.equal(grid.simulate(n,'BEBM').litres,28-(n+6));
    assert.equal(grid.simulate(n,'BEBMB'),null);
    assert.equal(grid.simulate(n,'EEEEE'),null);
    assert.equal(grid.simulate(n,'BB'),null);
    assert.equal(grid.simulate(n,'EEEM').won,false);
    assert.equal(grid.simulate(n,'BEBM').won,false);
    assert.deepEqual(winning.loads,[n,n+2,n+4,n+6,n+8]);
  }
  // 4 L primer + 30 L production - (8 + 10 + 12) L = 4 L before servicing.
  assert.equal(grid.simulate(8,'EEE').litres,4);
  assert.equal(grid.simulate(8,'EEEM').short,10);
  assert.equal(grid.simulate(8,'EEEMB'),null);
  assert.equal(grid.simulate(8,'BEEMB').won,true);
  assert.equal(grid.simulate(8,'BEEME').short,4);
});
