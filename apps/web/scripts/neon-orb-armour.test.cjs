const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {boot, root} = require('./helpers/orb-runtime.cjs');

test('the rig uses one compact atlas, preloaded by the game and shared with the briefing', () => {
  const bytes = fs.readFileSync(path.join(root,'assets/fort-nova-armour.webp'));
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert.ok(bytes.length < 350000);
  const html = fs.readFileSync(path.join(root,'index.html'),'utf8');
  assert.match(html,/rel="preload" as="image" href="\.\/assets\/fort-nova-armour\.webp"/);
  assert.doesNotMatch(fs.readFileSync(path.join(root,'orb-renderer.js'),'utf8'),/defender-run-sheet/);
});

test('the rig switches from fallback to textured parts, mirrors and articulates without changing gameplay', () => {
  class Image {
    set src(value){if(value.includes('fort-nova-armour')) Image.atlas=this;}
  }
  const r=boot({ImageClass:Image}),hero=r.win.OrbHero;
  const p={...r.probe.state.player}, calls=[];
  const c=new Proxy({}, {get:(_,name)=>(...args)=>{
    if(name==='createRadialGradient')return {addColorStop(){}};
    calls.push([name,...args]);
  }});
  assert.equal(hero.draw(c,p,true),false);
  assert.ok(!calls.some(([name])=>name==='drawImage'));
  Image.atlas.naturalWidth=1254;
  function render(overrides,quiet=false){
    calls.length=0;
    const player={...p,...overrides},before={...player};
    assert.equal(hero.draw(c,player,quiet),true);
    assert.deepEqual(player,before);
    const plates=calls.filter(([name])=>name==='drawImage');
    assert.equal(plates.length,10);
    assert.equal(new Set(plates.map(a=>a.slice(2,6).join(','))).size,6);
    for(const [,image,x,y,w,h,...dest] of plates){
      assert.equal(image,Image.atlas);
      assert.ok(x>=0&&y>=0&&x+w<=1254&&y+h<=1254);
      assert.ok(dest.every(Number.isFinite)&&dest[2]>0&&dest[3]>0);
    }
    assert.equal(calls.filter(a=>a[0]==='save').length,calls.filter(a=>a[0]==='restore').length);
    return calls.filter(a=>['translate','rotate','scale'].includes(a[0]));
  }
  assert.ok(render({facing:-1}).find(a=>a[0]==='scale')[1]<0);
  assert.notDeepEqual(render({vx:120,stepPhase:1}),render({vx:120,stepPhase:4}));
  assert.notDeepEqual(render({fireCd:1,aimAngle:-1.57}),render({fireCd:1,aimAngle:0}));
  assert.deepEqual(render({anim:1,stepPhase:1,vx:120},true),render({anim:4,stepPhase:4,vx:120},true));
});
