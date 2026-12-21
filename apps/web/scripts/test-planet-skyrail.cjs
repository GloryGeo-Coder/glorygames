const {test}=require('node:test');
const assert=require('node:assert/strict');
const rail=require('../public/games/planet-builders/skyrail.js');
const restore=(changes={},orders='012020',active=true)=>rail.restore({
  nursery:{active,orders},rail:{active:true,started:true,rig:'ACAC',drive:'CDBBDCCB',...changes}
});
test('a completed nursery unlocks the line and a visit elsewhere retains progress',()=>{
  assert.deepEqual(rail.restore({nursery:{orders:'012020'}}),rail.fresh());
  assert.deepEqual(restore({},'01202'),rail.fresh());
  assert.deepEqual(restore({},'012020',false),{...restore(),active:false});
  assert.deepEqual(restore({started:false,rig:'',drive:''}),{...rail.fresh(),active:true});
});
test('the save cannot skip balancing, overbuild or drive through an unsafe stop',()=>{
  for(const changes of [{started:false},{rig:'AC'},{rig:'ACACA'},{rig:'B'},{rig:'ACABCABA'},
    {drive:'B'},{drive:'CDBD'},{drive:'CDBBDCCBD'},{drive:1},{drive:null},{rig:['A','C']}])
    assert.deepEqual(restore(changes),rail.fresh());
});
test('all movable towers conserve seven sections and Pip chooses a shortest solution',()=>{
  let wins=0;
  function visit(rig){
    const b=rail.build(rig);
    assert.deepEqual(restore({rig,drive:''}).rig,rig);
    assert.equal(b.heights.reduce((a,c)=>a+c),7);
    assert.ok(b.heights.every(h=>h>=1&&h<=4));
    const path=rail.hint(rig,rail.build);
    if(b.ready){wins++;assert.deepEqual(b.heights,[2,3,2]);assert.equal(path,'');return 0}
    const distance=Math.min(...b.next.map(k=>1+visit(rig+k)));
    assert.equal(path===null?Infinity:path.length,distance);
    if(path)assert.ok(rail.build(rig+path).ready);
    return distance;
  }
  assert.equal(visit(''),4);assert.equal(wins,37);
});
test('check both directions, wind, unsafe approaches, hints and every restorable trip',()=>{
  const wins=[];
  function visit(drive){
    const car=rail.ride(drive);
    assert.equal(restore({drive}).drive,drive);
    assert.equal(car.at,4-Math.abs(4-drive.length));
    const hint=rail.hint(drive,rail.ride);
    if(car.done){wins.push(drive);assert.equal(car.speed,1);assert.equal(hint,'');return true}
    for(const k of ['D','C','B']){
      const speed=car.speed+(drive.length%4<2?-1:1)+[0,0,0,0,-1,1,-1,0][drive.length]+{D:1,B:-1,C:0}[k];
      assert.equal(car.speeds[k],speed);
      assert.equal(car.next.includes(k),speed>=1&&speed<=(drive.length%4===3?1:3));
    }
    const canWin=car.next.map(k=>visit(drive+k)).some(Boolean);
    assert.equal(hint!==null,canWin);
    if(hint)assert.equal(rail.ride(drive+hint).done,true);
    return canWin;
  }
  assert.ok(visit(''));
  assert.deepEqual(wins.sort(),['CDBBDCCB','CDBBDDBB','DCBBDCCB','DCBBDDBB']);
});
