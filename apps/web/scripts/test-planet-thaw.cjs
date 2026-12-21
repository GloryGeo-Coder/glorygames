const {test}=require('node:test');
const assert=require('node:assert/strict');
const t=require('../public/games/planet-builders/thaw.js');
const previous={aurora:{active:true,guides:'121020'}};
const save=(patch={},pre=previous)=>t.restore({...pre,thaw:{
  active:true,started:true,pipe:'NEESSEN',heat:'LPLPPL',...patch
}});
test('Frostline Basin follows the validated escort and survives a Sky Islands visit',()=>{
  assert.deepEqual(t.restore(previous),t.fresh());
  assert.deepEqual(save({},{aurora:{active:true,guides:'12102'}}),t.fresh());
  assert.deepEqual(save({},{aurora:{active:false,guides:'121020'}}),{...save(),active:false});
  assert.deepEqual(save({started:false,pipe:'',heat:''}),{...t.fresh(),active:true});
});
test('corrupt and out of sequence logs cannot warm the lodge',()=>{
  for(const bad of [{started:1},{started:false},{pipe:'NS'},{pipe:'EEEE'},{pipe:'NEESSENS'},
     {pipe:'N'},{pipe:null},{heat:'LL'},{heat:'LPLPPLL'},{heat:'Z'},{heat:[]}]){
    assert.deepEqual(save(bad),t.fresh());
  }
});
function explore(stage,choices){
  const logs=[''];
  for(const log of logs){
    const state=stage(log);
    for(const k of choices)assert.equal(!!stage(log+k),state.next.includes(k));
    for(const k of state.next)logs.push(log+k);
  }
  const winners=logs.filter(l=>stage(l).done);
  for(const log of logs){
    const best=winners.find(w=>w.startsWith(log));
    assert.equal(t.hint(log,stage),best===undefined?null:best.slice(log.length));
    const patch=stage===t.route?{pipe:log,heat:''}:{heat:log};
    const saved=save(patch);
    for(const k in patch)assert.equal(saved[k],patch[k]);
  }
  return {logs,winners};
}
test('all routes stay on the grid without doubling back, and five reach both coils and D2',()=>{
  const {logs,winners}=explore(t.route,'NESW');
  assert.equal(logs.length,110);
  assert.deepEqual(winners,['NEESSEN','NESESEN','NESSENE','NESSEEN','ENESSEN']);
  for(const log of logs){
    const {path,at,done}=t.route(log);
    assert.equal(new Set(path).size,path.length);
    assert.equal(done,at===7&&path.includes(1)&&path.includes(10));
    for(let j=1;j<path.length;j++){
      const x=path[j-1],y=path[j];
      assert.ok(y>=0&&y<12);
      assert.equal(Math.abs(x%4-y%4)+Math.abs((x>>2)-(y>>2)),1);
    }
  }
});
test('all 261 storm states respect heat limits and 42 finish warm enough',()=>{
  const {logs,winners}=explore(t.shift,'LPS');
  assert.equal(logs.length,261);assert.equal(winners.length,42);
  for(const log of logs){
    const {stocks,done}=t.shift(log);
    assert.ok(stocks.every(v=>v>=1&&v<=5));
    assert.equal(done,log.length===6&&Math.min(...stocks)>=3);
    assert.equal(stocks[0]+stocks[1],8+3*log.length-log.split('S').length+1-
      t.losses.slice(0,log.length).flat().reduce((n,v)=>n+v,0));
  }
  assert.equal(t.shift('LPLPPS').done,false);
  assert.equal(t.shift('LPLPPL').done,true);
});
