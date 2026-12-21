const test=require('node:test'),assert=require('node:assert/strict');
const line=require('../public/games/planet-builders/foundry.js');
const steam=require('../public/games/planet-builders/steamworks.js');
const station={started:true,active:true,moves:'WESEWESW'};
const recover=(moves,fields={},s=station)=>line.restore({steam:s,foundry:{started:true,active:true,moves,...fields}},steam);

test('all heat outcomes, target locks, budget and shortest hints across three batches',()=>{
  const cases=[['',[2,2,3],4],['ABCF',[3,4,5],6],['ABCFAABCCF',[6,6,5],8]];
  const counts=[];
  for(const [gear,[start,target,limit]] of cases.entries()){
    let matches=0;
    function visit(path,values){
      const moves=start+path,q=line.read(moves);
      assert.deepEqual(q.heat,values);
      assert.equal(q.turn,path.length);
      assert.equal(q.gear,gear);
      const ready=values.every((v,i)=>v===target[i]);
      const trip=Math.max(...values)>6;
      const fail=trip?'Overheated':!ready&&path.length===limit?'Steam depleted':'';
      assert.equal(q.failed,fail);
      assert.equal(q.match,ready);
      const hint=line.hint(moves);
      assert.equal(recover(moves).moves,moves);
      if(fail){
        assert.equal(hint,null);
        for(const k of 'ABCF')assert.equal(line.read(moves+k),null);
        return Infinity;
      }
      if(ready){
        matches++;
        assert.equal(hint,'F');
        assert.equal(line.read(moves+'F').gear,gear+1);
        assert.equal(line.read(moves+'A'),null);
        return 1;
      }
      assert.equal(line.read(moves+'F'),null);
      const reverse=gear===1||gear===2&&path.length%2===1;
      const lengths=['A','B','C'].map((button,i)=>{
        const after=values.slice();
        after[i]+=2;
        after[(i+(reverse?2:1))%3]++;
        const other=(i+(reverse?1:2))%3;
        after[other]=Math.max(0,after[other]-1);
        assert.deepEqual(q.previews[i],after);
        return 1+visit(path+button,after);
      });
      const best=Math.min(...lengths);
      assert.equal(hint?.length??Infinity,best);
      if(hint)assert.equal(line.read(moves+hint).gear,gear+1);
      return best;
    }
    assert.equal(visit('',[0,0,0]),limit);
    counts.push(matches);
  }
  assert.deepEqual(counts,[2,3,18]);
});
test('old saves, travel to earlier levels and failed gear retries keep their boundaries',()=>{
  assert.deepEqual(line.restore({steam:station},steam),line.fresh());
  for(const moves of [null,[],'F','ABCA','ABCFF','AAAAA','a','ABCFAABCCFZ','ABCFAABCCFABACCCAFA','A'.repeat(300)])
    assert.deepEqual(recover(moves),line.fresh());
  assert.deepEqual(recover('ABCF',{started:false}),line.fresh());
  assert.deepEqual(recover('ABCF',{}, {...station,moves:'WESEWES'}),line.fresh());
  assert.deepEqual(recover('ABCF',{}, {...station,active:false}),{active:false,started:true,moves:'ABCF'});
  assert.equal(line.read(recover('ABCFABCABC').moves).failed,'Steam depleted');
  assert.equal(line.read(recover('ABCF',{done:true,perfect:true}).moves).done,false);
});
test('the efficiency star requires all three gears in 15 strokes',()=>{
  for(const [moves,perfect] of [['ABCFAABCCFABACCCAF',true],['ACBFAACBCFAABABABBF',false]]){
    const p=line.read(recover(moves).moves);
    assert.equal(p.done,true);assert.equal(p.perfect,perfect);
    assert.equal(line.hint(moves),'');
    assert.equal(line.read(moves+'F'),null);
  }
});
