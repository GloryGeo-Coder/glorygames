const test=require('node:test'),assert=require('node:assert/strict');
const tide=require('../public/games/planet-builders/lantern.js');
test('a single strand visits every lantern and never crosses the collapsed span',()=>{
  const wins=[];
  function walk(route){
    const {linked,next}=tide.links(route);
    if(linked){wins.push(route);assert.equal(next.length,0)}
    for(const n of next)walk(route+n);
  }
  walk('1');
  assert.deepEqual(wins,['1235467','1324567','1324657']);
  for(const seq of ['1234','121','14','12357','13245671','1235467x',true,0])assert.equal(tide.links(seq),null);
  assert.equal(tide.hint('124',true),null);
  assert.equal(tide.hint('123',true),'5');
});
test('the wave hints are legal, respect cooldowns and never recommend a dead end',()=>{
  let wins=0;
  function solve(p){
    const run=tide.storm(p);
    assert.ok(run.power.every(v=>v>=0&&v<=5));
    if(run.clear||run.out>=0){
      if(run.clear)wins++;
      assert.equal(tide.storm(p+'0'),null);
      return run.clear;
    }
    if(p)assert.equal(tide.storm(p+p.at(-1)),null);
    const good=[...'012'].filter(k=>k!==p.at(-1)&&solve(p+k));
    assert.equal(tide.hint(p,false),good[0]??null);
    return good.length>0;
  }
  solve('');assert.equal(wins,13);
  assert.equal(tide.storm('21').out,0);
  assert.deepEqual(tide.storm('01021020').power,[4,2,1]);
});
test('load a pre-finale save and reject bypassed stages without disturbing the family',()=>{
  const s={passage:{started:true,moves:'SSRSSRSS'},night:{},water:{},flight:{},bloom:{song:'2012'},reef:{}};
  const won={route:'1235467',charges:'01021020',notes:'2012',active:true};
  const empty=tide.fresh();
  assert.deepEqual(tide.restore(s),empty);
  for(const patch of [{route:''},{route:'1234'},{charges:'0102'},{charges:'00'},{charges:'21'},{notes:'202'},{notes:0},{charges:null}]){
    s.lantern={...won,...patch};assert.deepEqual(tide.restore(s),empty);
  }
  s.lantern={...won,compass:false};assert.deepEqual(tide.restore(s),won);
  s.passage.active=true;assert.deepEqual(tide.restore(s),{...won,active:false});
  s.passage.moves='SSR';assert.deepEqual(tide.restore(s),empty);
  assert.equal(s.passage.moves,'SSR');
});
