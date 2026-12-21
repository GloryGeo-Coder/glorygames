const test=require('node:test'),assert=require('node:assert/strict');
const h=require('../public/games/planet-builders/harbour.js');

test('balance the bow and stern without overflowing either tank',()=>{
  const pass=[];
  function fill(p){
    const l=h.lift(p);
    if(l.full){pass.push(p);assert.equal(l.bow,8);assert.equal(l.stern,8);return}
    if(l.stuck){assert.equal(h.lift(p+'2'),null);assert.equal(h.lift(p+'3'),null);return}
    for(const n of '23')if(h.lift(p+n))fill(p+n);
  }
  fill('');
  assert.deepEqual(pass,['22323','22332','23223','23232','32223','32232']);
  for(const p of ['333','22333','223232',2,'12',null])assert.equal(h.lift(p),null);
});

test('two feasible freight schedules, safe guidance at every port',()=>{
  const success=[];
  function sail(p){
    const r=h.trip(p);
    assert.ok(r.hold<=3&&r.energy>=0);
    if(r.done){assert.equal(r.at,0);assert.equal(r.energy,1);success.push(p)}
    const next=r.next.filter(i=>sail(p+i));
    const hint=h.guide(p);
    if(r.done)assert.equal(hint,'');
    else if(next.length)assert.ok(h.trip(p+hint).done&&next.includes(+hint[0]));
    else assert.equal(hint,null);
    return r.done||next.length>0;
  }
  sail('');
  assert.deepEqual(success,['12030','30120']);
  assert.deepEqual(h.trip('12'),{at:2,hold:3,energy:9,delivered:0,next:[0],done:false});
  assert.deepEqual(h.trip('2103').next,[]);
  for(const log of ['13','31','11','101','00','120303','21030','4',true])assert.equal(h.trip(log),null);
});

test('earlier chapters remain intact if a save is missing, interrupted, malformed or inconsistent',()=>{
  const s={lantern:{notes:'2012'},night:{},water:{},flight:{},bloom:{},reef:{},passage:{}};
  const win={active:true,started:true,cells:'22323',legs:'12030',built:3};
  const empty=h.fresh();assert.deepEqual(h.restore(s),empty);
  for(const patch of [{legs:'12'},{legs:'13'},{started:false},{cells:'222'},{built:-1},{built:4},{built:1.1},{legs:0}]){
    s.harbour={...win,...patch};assert.deepEqual(h.restore(s),empty);
  }
  s.harbour={...win,built:0,legs:'2103'};
  assert.deepEqual(h.restore(s),s.harbour);
  s.harbour=win;s.lantern.active=true;
  assert.deepEqual(h.restore(s),{...win,active:false});
  s.lantern.notes='201';assert.deepEqual(h.restore(s),empty);
  assert.equal(s.lantern.notes,'201');
});
