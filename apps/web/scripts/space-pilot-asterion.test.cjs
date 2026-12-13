'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../public/games/space-pilot-platformer'),A=require(path.join(root,'asterion')),P=require(path.join(root,'pilot-progress'));
test('five chapter missions grow in length and opposition with distinct backgrounds, objectives and a final boss',()=>{assert.equal(A.levels.length,5);assert.equal(new Set(A.levels.map(l=>l.bg)).size,5);assert.equal(new Set(A.levels.map(l=>l.kind)).size,5);A.levels.forEach((l,i)=>{assert.ok(l.width>=4400);assert.ok(l.briefing.length>=2);if(i){assert.ok(l.width>A.levels[i-1].width);assert.ok(l.enemies>A.levels[i-1].enemies);}const w=A.createLevel(i);assert.equal(w.objectives.length,l.count);assert.equal(w.enemies.filter(e=>e.type==='boss').length,i===4?1:0);assert.ok(w.cores.length>l.cores);});});
test('lower routes, required cores and every interaction use stable, reachable platforms',()=>{for(let i=0;i<5;i++){const w=A.createLevel(i),route=w.platforms.filter(p=>p.type==='ground');assert.equal(route[0].x,0);for(let j=1;j<route.length;j++){assert.ok(route[j].x-route[j-1].x-route[j-1].w<=50);assert.ok(Math.abs(route[j].y-route[j-1].y)<65);}for(const node of w.objectives)assert.ok(route.some(p=>node.x>p.x+25&&node.x<p.x+p.w-25&&Math.abs(node.y-(p.y-29))<40));for(const core of w.cores.slice(0,w.spec.cores))assert.ok(route.some(p=>core.x>=p.x&&core.x<=p.x+p.w&&Math.abs(core.y-(p.y-29))<42));assert.ok(route.some(p=>w.portal.x>p.x&&w.portal.x<p.x+p.w));}});
test('repair and rescue require a sustained nearby interaction, reset if interrupted and award only once',()=>{const w=A.createLevel(2),n=w.objectives[0],p={x:n.x,y:n.y};A.interact(w,p,true,.4);assert.equal(n.done,false);A.interact(w,p,false,.1);assert.equal(n.charge,0);A.interact(w,{x:n.x+500,y:n.y},true,1);assert.equal(n.done,false);assert.equal(A.interact(w,p,true,.8).completed,n);assert.equal(n.done,true);assert.equal(A.interact(w,p,true,1).completed,null);assert.equal(A.ready(w),false);w.objectives.forEach(n=>n.done=true);assert.equal(A.ready(w),true);});
test('objective completion and combat state recover together; partial charges cannot bypass the gate',()=>{const w=A.createLevel(4);w.objectives[0].done=true;w.objectives[1].charge=.79;w.cores.forEach(c=>c.taken=true);w.enemies.forEach(e=>e.hp=0);const s={world:w,level:4,score:1234,time:50,health:67,shield:18,lives:2,status:'playing'},saved=P.snapshot(s,P.checkpoint(w,0,80)),next=A.createLevel(4),r=P.restore(saved,next,4);assert.equal(r.score,1234);assert.equal(next.objectives[0].done,true);assert.equal(next.objectives[1].done,false);assert.equal(next.objectives[1].charge,0);assert.equal(next.portal.open,false);saved.objectives=[true,true];P.restore(saved,next,4);assert.equal(next.portal.open,true);});
test('new chapter saves cannot overwrite original-route progress and malformed storage remains safe',()=>{const values=new Map(),storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)},chapter=P.scope(A.saveKey),original=P.clean(null,8);original.current=0;original.score=988;P.save(storage,original);const n=chapter.clean(null,5);n.completed[0]=true;n.current=1;chapter.save(storage,n);assert.equal(P.load(storage,8).score,988);assert.equal(chapter.load(storage,5).current,1);assert.equal(chapter.load({getItem(){throw Error('blocked');}},5).current,0);assert.equal(chapter.save(null,n),false);assert.equal(values.size,2);});
test('both entries resolve local scripts and no unbuilt worlds are advertised as playable',()=>{for(const entry of ['index.html','original-route.html']){const h=fs.readFileSync(path.join(root,entry),'utf8');for(const [,ref]of h.matchAll(/(?:src|href)="(\.\/[^"?#]+)"/g))assert.ok(fs.existsSync(path.join(root,ref)),ref);assert.doesNotMatch(h,/demo|prototype|coming soon|30 playable/i);}const h=fs.readFileSync(path.join(root,'index.html'),'utf8');assert.match(h,/storyDialog/);assert.match(h,/original-route.html/);const j=JSON.parse(fs.readFileSync(path.join(root,'game.json')));assert.equal(j.features.levels,5);assert.equal(j.features.originalLevels,8);for(const n of ['pilot','objects','devices','crash','salvage','refuge','relay','gate'])assert.ok(fs.statSync(path.join(root,'assets/asterion/'+n+'.webp')).size>10000);});

test('salvage needs a centred hook and a continuous pull, with no free progress on re-entry',()=>{
  const w=A.createLevel(1),n=w.objectives[0],p={x:n.x,y:n.y};
  const pull=(dx,held=true)=>A.interact(w,{...p,x:n.x+dx},held,1);
  assert.equal(pull(-42).completed,null);
  assert.equal(pull(0).completed,null);
  pull(-15,false);
  assert.equal(pull(-42).completed,null);
  pull(0);pull(90);assert.equal(pull(-42).completed,null);
  pull(0);assert.equal(pull(-42).completed,n);
  assert.equal(pull(-42).completed,null);
});
test('relay directions alternate and a capsule restores shield once',()=>{
  const w=A.createLevel(3);
  w.objectives.forEach((node,i)=>{
    const align=dx=>A.interact(w,{x:node.x+dx,y:node.y},true,1);
    const side=i%2?1:-1;
    assert.equal(align(-38*side).completed,null);
    assert.equal(align(38*side).completed,node);
  });
  const rescue=A.createLevel(2),p=rescue.objectives[0];
  assert.equal(A.interact(rescue,p,true,1).shield,25);
  assert.equal(A.interact(rescue,p,true,1).shield,undefined);
});
test('a hot anchor requires release and a second hold, leaving its radius cancels the vent',()=>{
  const w=A.createLevel(4),n=w.objectives[0];
  A.interact(w,n,true,1);
  assert.match(A.interact(w,n,true,1).blocked,/Release/);
  A.interact(w,n,false,.1);
  A.interact(w,{x:0,y:0},false,.1);
  assert.equal(A.interact(w,n,true,1).completed,null);
  A.interact(w,n,false,.1);
  assert.equal(A.interact(w,n,true,.45).completed,n);
});

test('rift rings stay within the portal during negative countdowns and clock wrap',()=>{
  const SpacePilotArt={draw:()=>true},radii=[];
  require('node:vm').runInNewContext(fs.readFileSync(path.join(root,'orbit-depth.js'),'utf8'),{SpacePilotArt});
  const ctx=new Proxy({
    createRadialGradient:()=>({addColorStop(){}}),
    arc(x,y,r){radii.push(r);}
  },{get:(target,key)=>target[key]??(()=>{})});
  for(const time of [-8,-1,-.01,0,4.0625,120]){
    radii.length=0;
    SpacePilotArt.draw('background',{ctx,settings:{},images:{},view:{width:390,height:800},
      state:{time,cameraX:0,cameraY:0,world:{spec:{kind:'anchor'}}}});
    assert.equal(radii.length,8);
    assert.ok(radii.slice(1).every(r=>r>=.15 && r<=.8));
  }
});
