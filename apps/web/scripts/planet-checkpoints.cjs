// Validate the 40 checkpoints captured from an empty guest on both layouts.
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const game=require('../public/games/planet-builders/campaign.js');
const book=require('../public/games/_shared/arcade-passport.js');
function storage(values={}) {
  const data=new Map(Object.entries(values));
  return {
    get length(){return data.size}, key:i=>[...data.keys()][i]??null,
    getItem:k=>data.get(k)??null, setItem:(k,v)=>data.set(k,v), removeItem:k=>data.delete(k)
  };
}
(async()=>{
  const {capture,apply,seal,openFile,undo}=await import('../src/lib/guestTransfer.mjs');
  const {readResumeCards}=await import('../src/lib/resumeCards.mjs');
  for(const layout of ['desktop','mobile']){
    for(let i=0;i<20;i++){
      const id=(1+Math.floor(i/4))+'.'+(1+i%4);
      const raw=readFileSync(join(process.env.SHOTS,layout+'-'+id+'.json'),'utf8');
      assert.ok(game.matches(raw),id);
      const src=storage({[game.key]:raw});
      game.remember(src,game.parse(raw));
      book.readStamp('planet-builders',true,src);
      const {values,skipped}=capture(src);
      assert.deepEqual(skipped,[]);
      const {file,code}=await seal(values);
      const dest=storage();
      apply(dest,capture(dest).raw,await openFile(file,code),['planet-builders','passport']);
      assert.deepEqual(JSON.parse(dest.getItem(game.key)),JSON.parse(raw));
      assert.equal(readResumeCards(dest)[0].title,id+' '+game.missions[i]);
      assert.equal(game.medals(dest),Math.floor((i+1)/4));
      assert.equal(book.readStamp('planet-builders',false,dest),0);
      undo(dest);
      assert.equal(readResumeCards(dest).length,0);
      assert.equal(game.medals(dest),0);
      console.log(layout,id,'PASS encrypted round trip and undo');
    }
  }
})().catch(e=>{console.error(e.message.slice(0,180));process.exitCode=1});
