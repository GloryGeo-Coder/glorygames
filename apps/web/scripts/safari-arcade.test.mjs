import test from 'node:test';
import assert from 'node:assert/strict';
import {safariCard,safariKeys} from '../src/lib/safariCard.mjs';
import {capture,storageView,seal,openFile,apply,undo} from '../src/lib/guestTransfer.mjs';
import {owner,validateGame} from '../src/lib/transferGames.mjs';

const [first,bank,water,patrol]=safariKeys;
const start={cash:2200,health:68,lot:0,stage:'walk',route:'close',ledger:[],progress:0.14,day:1};
const crossing={[first]:JSON.stringify(start)};
const device=values=>{
  const entries=new Map(Object.entries(values));
  return {get length(){return entries.size},key:i=>[...entries.keys()][i],
    getItem:k=>entries.get(k)??null,setItem:(k,v)=>entries.set(k,v),removeItem:k=>entries.delete(k)};
};

test('A guest must start a real crossing before Continue appears',()=>{
  for(const data of [{}, {[first]:'{'},{[first]:JSON.stringify({...start,stage:'route'})},
    {[first]:JSON.stringify({...start,day:2})},{[bank]:JSON.stringify({active:true,base:{cash:1200},days:[]})}]){
    assert.equal(safariCard(storageView(data)),null);
  }
  assert.equal(safariCard(storageView(crossing)).title,'1.1 · Quiet Crossing');
  for(const k of safariKeys){
    assert.equal(owner(k),'safari-tycoon');
    assert.equal(owner(k+'.practice'),null);
  }
});

test('An inactive previous chapter and later remnants cannot steal Continue',()=>{
  const data={ [first]: JSON.stringify({...start,stage:'done',day:3,ledger:[{},{},{}]}),
    [bank]:JSON.stringify({active:false,base:{cash:1200},days:[1,2,3]}),
    [water]:JSON.stringify({active:true,base:{cash:1200},history:[]}) };
  assert.equal(safariCard(storageView(data)).title,'1.1 · Quiet Crossing');
  data[bank]=JSON.stringify({active:true,base:{cash:1200},days:[1,2,3]});
  assert.match(safariCard(storageView(data)).title,/^1\.3 /);
});

test('Broken chains and untrusted frame data cannot replace a reserve',async()=>{
  await assert.rejects(seal({...crossing,[water]:JSON.stringify({active:true,base:{cash:5},history:[]})}));
  for(const photo of ['https://example.invalid/a','data:image/svg+xml;base64,AAAA','data:image/jpeg;base64,/9j/AAAA']){
    assert.throws(()=>validateGame(patrol,JSON.stringify({active:true,base:{cash:1},photos:[photo]})));
  }
  const bad=capture(storageView({...crossing,[bank]:'{'}));
  assert.deepEqual(bad.skipped,['Safari Tycoon']);
  assert.equal(bad.values[first],undefined);
});

test('Encrypted import and undo leave unrelated records untouched',async()=>{
  const {file,code}=await seal(crossing);
  const imported=await openFile(file,code);
  const dest=device({arenaXp:'separate','other-game':'other'});
  apply(dest,capture(dest).raw,imported,['safari-tycoon']);
  assert.equal(dest.getItem(first),crossing[first]);
  undo(dest);
  assert.equal(dest.getItem(first),null);
  assert.equal(dest.getItem('arenaXp'),'separate');
  assert.equal(dest.getItem('other-game'),'other');
});
