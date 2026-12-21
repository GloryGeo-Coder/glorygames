const test=require('node:test');
const assert=require('node:assert/strict');
const n=require('../public/games/planet-builders/nursery.js');
const restore=(extra={},built=3,active=true)=>n.restore({harbour:{built,active},nursery:{
  active:true,started:true,sails:'312',orders:'012020',...extra
}});
test('only a complete harbour opens the nursery, including legacy saves',()=>{
  assert.deepEqual(n.restore({harbour:{built:3,active:true}}),n.fresh());
  for(const built of [0,1,2])assert.deepEqual(restore({},built),n.fresh());
  assert.equal(restore({},3,false).active,false);
  assert.equal(restore({},3,false).orders,'012020');
});
test('sail combinations respect wind on each island and save intermediate towers',()=>{
  for(const sails of ['','3','31','312'])assert.equal(restore({sails,orders:''}).sails,sails);
  for(const sails of ['1','32','313','3122',312,null,'301'])
    assert.deepEqual(restore({sails,orders:''}),n.fresh());
  assert.deepEqual(restore({started:false}),n.fresh());
  assert.deepEqual(restore({sails:'31'}),n.fresh());
});
test('no repeated valve, overheating or extra gusts allowed',()=>{
  for(const orders of ['00','01020','0120201','2x','43',null,12,[]]){
    assert.equal(n.flow(orders),null);
    assert.deepEqual(restore({orders}),n.fresh());
  }
  assert.deepEqual(n.flow('0102').next,[]);
  assert.equal(n.advice('0102'),null);
  assert.deepEqual(n.flow('01202').fill,[5,4,5]);
});
test('every reachable save replays exactly and hints complete every solvable prefix',()=>{
  let wins=0;
  function visit(s){
    const f=n.flow(s),path=n.advice(s);
    assert.equal(restore({orders:s}).orders,s);
    if(f.done){
      wins++;assert.deepEqual(f.fill,[6,5,5]);assert.equal(path,'');return true;
    }
    const can=f.next.map(i=>visit(s+i)).some(Boolean);
    assert.equal(path!==null,can);
    if(can)assert.equal(n.flow(s+path).done,true);
    return can;
  }
  assert.ok(visit(''));assert.equal(wins,10);
});
