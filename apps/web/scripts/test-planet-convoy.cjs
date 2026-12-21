const {test}=require('node:test');
const assert=require('node:assert/strict');
const ridge=require('../public/games/planet-builders/ridge.js');
const {pack,drive,fresh,hint,restore}=require('../public/games/planet-builders/convoy.js');
const route='001201212',cargo='153426';
const full={active:true,started:true,cells:cargo,moves:route};
const saved=(convoy,runs='0012210',active=true)=>restore({ridge:{active,fence:'1',runs},convoy},ridge);

test('Beacon Run activates only after a successful seventh shift and preserves inactive progress',()=>{
  assert.deepEqual(saved(undefined),fresh());
  assert.deepEqual(saved(full,'001221'),fresh());
  assert.deepEqual(saved(full,'0000'),fresh());
  assert.deepEqual(saved(full,'0012210',false),{...full,active:false});
  for(const edit of [{started:false},{cells:[]},{cells:'11'},{cells:'15'},{cells:'123456'},
    {moves:'0001'},{moves:123},{moves:'001200'},{moves:'x'},{moves:route+'0'}])
    assert.deepEqual(saved({...full,...edit}),fresh());
  for(let j=0;j<=15;j++){
    const v={...full,cells:cargo.slice(0,j),moves:route.slice(0,Math.max(0,j-6))};
    assert.deepEqual(saved({...v,earned:true,heat:[6,6,6]}),v);
  }
});
test('Cold fronts chill only waiting engines and an arrival is protected immediately',()=>{
  assert.deepEqual(pack(cargo).heat,[5,4,6]);
  assert.deepEqual(drive(cargo,'00').heat,[6,2,4]);
  assert.equal(drive(cargo,'00').loss,3);
  assert.equal(drive(cargo,'000').frozen,1);
  assert.deepEqual(drive(cargo,'001').heat,[3,4,1]);
  assert.equal(drive(cargo,'001201').loss,3);
  assert.deepEqual(drive(cargo,route).heat,[4,3,4]);
  assert.deepEqual(drive(cargo,route).legs,[3,3,3]);
  assert.equal(drive(cargo,route).done,true);
});
test('Check every packing order, dispatch and hint, including dead ends',t=>{
  const loadouts=new Map();
  let states=0;
  function visit(cells,moves){
    states++;
    const b=pack(cells),d=b.ready?drive(cells,moves):null;
    const tail=hint(cells,moves);
    const wins=d?.done?1:(d||b).next.reduce((n,k)=>n+(d?visit(cells,moves+k):visit(cells+k,'')),0);
    if(wins){
      const plan=cells+moves+tail;
      assert.ok(drive(plan.slice(0,6),plan.slice(6)).done);
    }else assert.equal(tail,null);
    if(b.ready&&moves==='')loadouts.set(cells,wins);
    return wins;
  }
  const wins=visit('','');
  assert.equal(loadouts.size,16);
  for(const n of loadouts.values())assert.equal(n,10);
  assert.equal(wins,160);
  t.diagnostic(states+' states, '+wins+' complete plans');
});
