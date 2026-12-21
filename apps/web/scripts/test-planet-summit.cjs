const {test}=require('node:test');
const assert=require('node:assert/strict');
const {read,restore,hint,fresh}=require('../public/games/planet-builders/summit.js');
const foundry=require('../public/games/planet-builders/foundry.js');
const record='RFDFSFD'+'RFSFSD';
const ordinary='RFDFSFD'+'RSRSFSD';
const forge={active:true,started:true,moves:'ABCFAABCCFABACCCAF'};
const save=(moves,best='')=>({active:true,started:true,moves,best});
test('Summit Lift requires three forged gears, migrates older saves and preserves a previous best',()=>{
  assert.equal(foundry.read(forge.moves).done,true);
  assert.deepEqual(restore({foundry:forge},foundry),fresh());
  assert.deepEqual(restore({foundry:{...forge,moves:forge.moves.slice(0,-1)},summit:save(record)},foundry),fresh());
  for(const moves of ['SD','RDD','FRDFF',record+'R','RFDFFR',null,{},'S'.repeat(10000)])
    assert.deepEqual(restore({foundry:forge,summit:save(moves)},foundry),fresh());
  for(const [moves,best,expected] of [[ordinary,record,record],[record,ordinary,record],['R','R',''],['RFD',record,record],[record,'',record]]){
    assert.deepEqual(restore({foundry:forge,summit:save(moves,best)},foundry),save(moves,expected));
  }
  assert.equal(restore({foundry:{...forge,active:false},summit:save('RFD')},foundry).active,false);
});
test('A fault cannot move the lift, consume steam or cost a delivered crate',()=>{
  for(const [moves,fault,checkpoint] of [['SRS','Overpressure',''],['RFDR','Hot vent','RFD'],['RFDFSFDFRF','No steam','RFDFSFD'],['RFDFSFDFS','Hot vent','RFDFSFD']]){
    const p=read(moves),before=read(moves.slice(0,-1));
    assert.equal(p.fault,fault);
    assert.equal(p.height,before.height);
    assert.equal(p.steam,before.steam);
    assert.equal(moves.slice(0,p.checkpoint),checkpoint);
    assert.equal(hint(moves),null);
    assert.equal(read(moves+'D'),null);
    assert.deepEqual(restore({foundry:forge,summit:save(moves)},foundry),save(moves));
  }
});
test('Every solvable prefix has a shortest next-dock hint and the ten-shift star is achievable',()=>{
  const wins=[],faults=new Set();
  function check(path){
    const p=read(path);
    if(!p)return null;
    if(p.done){wins.push(path);assert.equal(p.height,22);assert.equal(p.star,p.shifts===10);return ''}
    if(p.fault){faults.add(p.fault);return null}
    if(p.ready){
      assert.ok(p.steam>=p.stop.min);
      assert.equal(hint(path),'D');
      check(path+'D');
      return 'D';
    }
    assert.equal(read(path+'D'),null);
    if(p.last)assert.equal(read(path+p.last),null);
    const ways=[];
    for(const key of 'SRF'){
      const tail=check(path+key);
      if(tail!==null)ways.push(key+tail);
    }
    const guess=hint(path);
    if(!ways.length)assert.equal(guess,null);
    else {
      assert.ok(ways.includes(guess));
      assert.equal(guess.length,Math.min(...ways.map(w=>w.length)));
    }
    return guess;
  }
  check('');
  assert.equal(wins.length,72);
  assert.equal(Math.min(...wins.map(w=>w.length-3)),10);
  assert.ok(wins.includes(record)&&wins.includes(ordinary));
  assert.deepEqual(faults,new Set(['Past dock','Brake locked','Hot vent','Overpressure','No steam']));
});
