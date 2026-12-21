const {test}=require('node:test');
const assert=require('node:assert/strict');
const thaw=require('../public/games/planet-builders/thaw.js');
const {build,cross,hint,fresh,restore}=require('../public/games/planet-builders/bridge.js');
const level={active:true,started:true,spans:'PAP',trips:'ABACDBAB'};
const saved=(bridge,heat='LPLPPL')=>restore({bridge,thaw:{active:true,heat}},thaw);

test('pre-bridge saves, partial pair and earlier chapter progress',()=>{
  assert.deepEqual(saved(undefined),fresh());
  for(let n=0;n<=8;n++){
    const v={...level,trips:level.trips.slice(0,n)};
    assert.deepEqual(saved(v),v);
    assert.deepEqual(restore({thaw:{active:false,heat:'LPLPPL'},bridge:v},thaw),{...v,active:false});
  }
  assert.deepEqual(saved(level,'LPLPP'),fresh());
  assert.deepEqual(saved(level,'LPLPPS'),fresh());
  for(const edit of [{started:false},{trips:'AA'},{trips:'ABC'},{trips:'ABACDBABA'},
    {trips:'DAAD'},{spans:'PP'},{spans:'PPP'},{spans:'PATX'},{spans:'AAA'},
    {trips:null},{trips:'AX'},{trips:'ABACDBAD'},{spans:'AAT'}]){
    assert.deepEqual(saved({...level,...edit}),fresh());
  }
});
test('enumerate legal budgets, neighbouring arch support and every span hint',()=>{
  const winning=[];
  function check(s){
    const b=build(s),h=hint(s,build);
    const paid=[...s].reduce((v,k)=>v+'PTA'.indexOf(k),0);
    assert.equal(b.left,3-paid);
    if(h!==null)assert.ok(build(s+h).done);
    if(b.done)winning.push(s);
    for(const k of 'PTA'){
      assert.equal(b.next.includes(k),s.length<3&&paid+'PTA'.indexOf(k)<=3);
      if(b.next.includes(k))check(s+k);
      else assert.equal(build(s+k),null);
    }
  }
  check('');
  assert.deepEqual(winning.sort(),['PAP','PAT','TAP']);
});
test('all trips spend the correct light, conserve the herd and offer safe hints',t=>{
  let seen=0,won=0;
  function check(log,west,east,battery,back,first){
    const p=cross(log),path=hint(log,cross);
    seen++;
    assert.equal(p.charge,battery);
    assert.equal([...p.east].sort().join(''),[...east].sort().join(''));
    assert.equal(p.done,!west.length);
    assert.equal(p.first,first);
    if(p.done)won++;
    let solvable=p.done;
    for(const k of 'ABCD'){
      const time=c=>[1,2,5,8]['ABCD'.indexOf(c)];
      if(!(back?east:west).includes(k)||first===k||time(k)>battery){
        assert.equal(cross(log+k),null);continue;
      }
      const ok=back?check(log+k,west+k,east.replace(k,''),battery-time(k),false,''):
        first?check(log+k,west.replace(first,'').replace(k,''),east+first+k,battery-Math.max(time(k),time(first)),true,''):
        check(log+k,west,east,battery,false,k);
      solvable||=ok;
    }
    assert.equal(path!==null,solvable);
    if(solvable)assert.ok(cross(log+path).done);
    return solvable;
  }
  check('','ABCD','',15,false,'');
  assert.equal(won,16);
  t.diagnostic(seen+' crossing states, '+won+' winning orders');
});
