const test=require('node:test'),assert=require('node:assert/strict');
const {fresh,restore,capacity,read,hint}=require('../public/games/planet-builders/springs');
const convoy=require('../public/games/planet-builders/convoy');
const clear={active:true,started:true,cells:'153426',moves:'001201212'};
const win='01122012011220';
test('every placement supports the seven-pour solution and an alternate route',()=>{
  for(const layout of ['012','021','102','120','201','210']){
    const route=hint(layout,'');
    assert.equal(route.length,14);
    assert.deepEqual(read(layout,route).water,[4,4,0]);
    const other='02'+hint(layout,'02');
    assert.equal(other.length,16);
    assert.equal(read(layout,other).ready,true);
    assert.equal(hint(layout,other),'');
  }
});
test('legal valve decisions conserve coolant and hints respect charge and source',()=>{
  const queue=[''],seen=new Set();
  for(const taps of queue){
    const p=read('012',taps),id=[p.used,p.from,...p.water].join(':');
    if(seen.has(id))continue;
    seen.add(id);
    assert.equal(p.water.reduce((a,b)=>a+b),8);
    assert.ok(p.water.every((v,i)=>v>=0&&v<=capacity[i]));
    assert.equal(p.used,Math.floor(taps.length/2));
    const plan=hint('012',taps);
    if(plan!==null){
      assert.ok((taps+plan).length<=20);
      assert.equal(read('012',taps+plan).ready,true);
    }
    for(const k of '012'){
      const next=read('012',taps+k);
      assert.equal(!!next,p.next.includes(k));
      if(!next)continue;
      if(p.from!==null)assert.ok(!next.water[p.from]||next.water[k]===capacity[k]);
      if(plan===null)assert.equal(hint('012',taps+k),null);
      queue.push(taps+k);
    }
  }
  assert.ok(seen.size>100);
  console.log(seen.size,'unique states including pending taps and charge');
});
test('ten pours can win on the last drop or stop without spilling',()=>{
  const fail='0110'.repeat(5);
  assert.equal(read('012',fail).empty,true);
  assert.equal(hint('012',fail),null);
  assert.equal(hint('012',fail.slice(0,-1)),null);
  const last=read('012','0220'+'02'+hint('012','02'));
  assert.equal(last.used,10);assert.equal(last.ready,true);assert.equal(last.empty,false);
});
test('saved tanks, pending valves and earned title depend on a completed Beacon Run',()=>{
  const saved={active:true,started:true,layout:'021',taps:win,online:true};
  const load=(v,c=clear)=>restore({springs:v,convoy:c},convoy);
  assert.deepEqual(load(undefined),fresh());
  assert.deepEqual(load(saved,{...clear,moves:'00120121'}),fresh());
  assert.deepEqual(load(saved,{...clear,active:false}),{...saved,active:false});
  assert.deepEqual(load(saved),saved);
  for(let i=0;i<=win.length;i++){
    const v={...saved,taps:win.slice(0,i),online:false};
    assert.deepEqual(load(v),v);
  }
  for(const invalid of [{layout:'001'},{started:false},{online:1},{taps:win+'0'},{taps:'0'},
    {layout:'12'},{taps:'02',online:true},{taps:'0110'.repeat(6)},{taps:null},{layout:12}]){
    assert.deepEqual(load({...saved,...invalid}),fresh());
  }
});
