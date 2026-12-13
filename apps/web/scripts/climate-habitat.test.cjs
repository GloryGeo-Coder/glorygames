const {test}=require('node:test');
const assert=require('node:assert/strict');
const {boot}=require('./helpers/climate-runtime.cjs');
const {target}=require('../public/games/climate-rescue-quest/habitat.js');

test('Sprig tracks the lowest visible unmet quota, ignoring hazards and power-ups',()=>{
 const sample={good:true,kind:'tree',warning:0,y:60};
 const s={counts:{tree:1},items:[{...sample,y:30},sample,{...sample,kind:'battery',y:95},
  {...sample,power:true,y:90},{...sample,good:false,y:80},{...sample,warning:.1,y:65},{...sample,y:-5}]};
 const level={quota:{tree:2}};
 assert.equal(target(s,level),sample);
 s.counts.tree++;
 assert.equal(target(s,level),null);
});
test('running advances only with movement and resets at the next mission',()=>{
 const r=boot(),p=r.probe.state.player;
 r.probe.begin();r.step(.2);
 assert.equal(p.stride,0);
 r.win.emit('keydown',{key:'ArrowRight'});
 r.step(.18);
 assert.ok(p.stride>0);
 r.step(.9);const edge=p.stride;
 r.step(.1);assert.equal(p.stride,edge);
 r.probe.pause();r.step(.2);assert.equal(p.stride,edge);
 r.probe.prepare(1);assert.equal(p.stride,0);assert.ok(p.caughtAt<0);
});
test('all 25 habitats render at both motion settings without changing simulation or campaign state',()=>{
 for(const reducedMotion of [false,true]){
  const r=boot({reducedMotion});
  for(let i=0;i<25;i++){
   r.probe.prepare(i);r.probe.begin();r.step(2.75);
   const snapshot=JSON.stringify([r.probe.state,r.probe.progress]);
   r.probe.renderer.draw();r.probe.renderer.draw();
   assert.equal(JSON.stringify([r.probe.state,r.probe.progress]),snapshot);
   assert.ok(r.probe.renderer.sceneCount<=2);
  }
 }
});
test('missing city art falls back to the original city background',()=>{
 const requests=[];
 class Image {
  set src(path){requests.push(path);if(path.endsWith('solstice.webp'))return this.onerror();
   this.naturalWidth=1280;this.naturalHeight=720;this.onload();}
 }
 const r=boot({ImageClass:Image});
 assert.deepEqual(requests.slice(-2),['./assets/backgrounds/solstice.webp',r.probe.engine.level().background]);
 r.probe.renderer.draw();
});
