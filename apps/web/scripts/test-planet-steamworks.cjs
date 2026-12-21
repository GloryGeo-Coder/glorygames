const test=require('node:test'),assert=require('node:assert/strict');
const {read,hint,restore,fresh}=require('../public/games/planet-builders/steamworks.js');
const springs={online:true,active:true};
test('Replay every legal prefix, cooling valve, forecast and Pip recommendation',()=>{
  let stars=0,ends=0,wins=0;
  function walk(m,w=4,e=4,peak=0){
    const p=read(m),last=m.slice(-1);
    assert.deepEqual(p.pressure,[w,e]);
    assert.equal(w+e,8);
    assert.equal(p.peak,peak);
    assert.equal(p.trip,w<1||w>7);
    assert.equal(p.done,w===4&&m.length===8);
    assert.equal(p.miss,!p.trip&&!p.done&&m.length===8);
    const steam={active:true,started:true,moves:m};
    assert.deepEqual(restore({springs,steam}),steam);
    const paths=[];
    for(const k of 'WSE'){
      if(p.trip||m.length===8||k===last){
        assert.equal(read(m+k),null);
        assert.ok(!p.next.includes(k));continue;
      }
      assert.ok(p.next.includes(k));
      const change=[4,0,1,1,3,1,2,4][m.length]-{W:4,S:2,E:0}[k];
      const next=walk(m+k,w+change,e-change,Math.max(peak,Math.abs(w+change-4)));
      paths.push(...next);
    }
    if(p.done){wins++;if(peak<=1)stars++;paths.push(peak)}
    if(p.miss)ends++;
    const help=hint(m);
    if(!paths.length)assert.equal(help,null);
    else{
      assert.equal(typeof help,'string');
      assert.ok(read(m+help).done);
      assert.equal(read(m+help).peak,Math.min(...paths));
    }
    return paths;
  }
  walk('');
  assert.equal(wins,24);assert.equal(ends,52);assert.ok(stars>0&&stars<wins);
  console.log({wins,stars,ends});
});
test('Keep completed progress when leaving the deck and ignore fabricated results',()=>{
  const steam={active:true,started:true,moves:'WESEWESW'};
  assert.deepEqual(restore({springs:{online:true,active:false},steam}),{...steam,active:false});
  assert.deepEqual(restore({springs:{online:false,active:true},steam}),fresh());
  assert.deepEqual(restore({springs}),fresh());
  assert.deepEqual(restore({springs,steam:{...steam,moves:'W',done:true,peak:4}}),{...steam,moves:'W'});
  assert.deepEqual(restore({springs,steam:{...steam,started:false}}),fresh());
});
test('Reject invalid inputs and moves made after a cutoff',()=>{
  for(const moves of [null,{},5,[],'X','WW','EW','WSEWSEWSE','w','W\n']){
    assert.equal(read(moves),null);assert.equal(hint(moves),null);
    assert.deepEqual(restore({springs,steam:{active:true,started:true,moves}}),fresh());
  }
});
