const {test}=require('node:test');
const assert=require('node:assert/strict');
const {boot}=require('./helpers/jungle-runtime.cjs');

for(const [width,height] of [[1280,720],[390,844]]){
  test('all 25 projected routes leave collision boxes unchanged at '+width,async()=>{
    const r=await boot({width,height});
    r.startGame();
    r.state.unlockedLevel=25;
    for(let index=0;index<25;index++){
      r.state.levelIndex=index;
      r.buildLevel();
      await r.ready();
      r.continueCutscene();
      r.update(1/120);
      const before=JSON.stringify([r.game.platforms,r.game.items,r.game.enemies]);
      r.calls.length=0;
      r.draw();
      assert.equal(JSON.stringify([r.game.platforms,r.game.items,r.game.enemies]),before);
      const count=op=>r.calls.filter(([name])=>name===op).length;
      assert.ok(count('lineTo')>20);
      assert.equal(count('save'),count('restore'));
      assert.ok(r.calls.every(row=>row.every(v=>typeof v!=='number'||Number.isFinite(v))));
    }
  });
}

test('projected edges match the exact landing width for banks, stones and moving ledges',async()=>{
  const r=await boot();
  const depth=r.win.JungleDepth.create(r.ctx,r.doc);
  depth.biome(1);
  for(const type of ['ground','stone','moving']){
    const p={type,w:154,h:type==='ground'?1200:28};
    for(const left of [-42,100,540]){
      r.calls.length=0;
      depth.platform(p,left,490,620,844,1);
      assert.ok(r.calls.some(([op,x,y,w,h])=>op==='fillRect'&&x===left&&y===490&&w===154&&h>0&&h<4));
    }
  }
});

test('reduced motion holds scenery still and regular play reuses cached paint',async()=>{
  const r=await boot();
  const depth=r.win.JungleDepth.create(r.ctx,r.doc);
  const render=(x,reduce)=>{
    r.calls.length=0;
    depth.scenery({x,y:0},800,720,r.LEVELS[0],0,reduce);
    depth.canopy({x,y:0},800,720,0,reduce);
    return JSON.stringify(r.calls.filter(([op])=>['translate','moveTo','lineTo'].includes(op)));
  };
  // The mock logs offscreen tile construction to the same array as screen calls.
  render(0,true);
  assert.equal(render(0,true),render(480,true));
  const size=r.canvases.length;
  assert.notEqual(render(0,false),render(480,false));
  assert.equal(r.canvases.length,size);
});
