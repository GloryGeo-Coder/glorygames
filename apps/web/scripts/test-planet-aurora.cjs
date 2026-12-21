const {test}=require('node:test');
const assert=require('node:assert/strict');
const a=require('../public/games/planet-builders/aurora.js');
const save=(changes={},active=true,drive='CDBBDCCB')=>a.restore({
  rail:{active,drive},aurora:{active:true,started:true,dials:'0112',guides:'120102',...changes}
});
test('a safe return to West unlocks the finale and a visit to the rail keeps progress',()=>{
  assert.deepEqual(a.restore({rail:{drive:'CDBBDCCB'}}),a.fresh());
  assert.deepEqual(save({},true,'CDBBDCC'),a.fresh());
  assert.deepEqual(save({},false),{...save(),active:false});
  assert.deepEqual(save({started:false,dials:'',guides:''}),{...a.fresh(),active:true});
});
test('invalid saves cannot bypass alignment, resting or the last gate',()=>{
  for(const patch of [{started:false},{dials:'011'},{dials:'01122'},{dials:'0112011'},
    {dials:null},{dials:112},{guides:[]},{guides:'01'},{guides:'11'},{guides:'3'},
    {guides:'1201200'},{guides:'120121'}])assert.deepEqual(save(patch),a.fresh());
});
function all(stage){
  const q=[''];
  for(const log of q){
    const s=stage(log);
    for(const k of '012')assert.equal(!!stage(log+k),s.next.includes(k));
    for(const k of s.next)q.push(log+k);
  }
  const wins=q.filter(l=>stage(l).done);
  for(const log of q){
    const best=wins.find(w=>w.startsWith(log));
    const advice=a.hint(log,stage);
    assert.equal(advice,best===undefined?null:best.slice(log.length));
    const patch=stage===a.align?{dials:log,guides:''}:{guides:log};
    const saved=save(patch);
    for(const k in patch)assert.equal(saved[k],patch[k]);
  }
  return wins;
}
test('all reachable bearings have correct shortest guidance or an undo prompt',()=>{
  const wins=all(a.align);
  assert.equal(wins.length,32);
  assert.equal(wins[0].length,4);
  for(const l of wins)assert.ok(a.align(l).turns.every(t=>t%4===0));
});
test('all five flight plans meet the three gates and give every ray a rest',()=>{
  const flights=all(a.escort);
  assert.deepEqual(flights,['120102','120120','121020','210102','210120']);
  for(const log of flights){
    const heights=a.escort(log).heights;
    assert.deepEqual([heights[2],heights[4],heights[6]],[4,2,3]);
    for(let j=0;j<6;j++){
      assert.notEqual(log[j],log[j-1]);
      assert.equal(heights[j+1],heights[j]+Number(log[j])+1-a.wind[j]);
    }
  }
  for(const dead of ['0','212','12101'])assert.deepEqual(a.escort(dead).next,[]);
});
