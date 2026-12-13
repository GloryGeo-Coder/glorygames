import test from 'node:test';
import assert from 'node:assert/strict';
import { trails, createTrial, WORLDS } from '../apps/web/public/games/sky-temple-3d-rise-of-the-relic-master/preview3d/star-atlas.mjs';

for(const world of WORLDS){
  test(world+' restores seals in order and resumes each step',()=>{
    const memory=new Map(), storage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)};
    const awarded=[];
    const open=()=>createTrial(world,storage,n=>awarded.push(n));
    let trial=open();
    const route=trails[world];
    trial.step({...route.nodes[2],grounded:true},.05,true);
    assert.equal(trial.seals,0);
    for(const [i,node] of route.nodes.entries()){
      const hero={...node,grounded:true};
      if(node.action==='jump'){
        trial.step(hero,.05);assert.equal(trial.seals,i);
        trial.step({...hero,grounded:false,h:node.h+1},.05);
      }else if(node.action==='blast'){
        trial.step(hero,.05);assert.equal(trial.seals,i);trial.step(hero,.05,true);
      }else if(node.action==='hold'){
        for(let tick=0;tick<10;tick++)trial.step(hero,.1);
        trial.step({...hero,x:hero.x+5},.1);
        for(let tick=0;tick<5;tick++)trial.step(hero,.1);
        assert.equal(trial.seals,i);
        for(let tick=0;tick<10;tick++)trial.step(hero,.1);
      }else trial.step(hero,.05);
      trial=open();assert.equal(trial.seals,i+1);
    }
    assert.deepEqual(awarded,[1,2,3]);assert.match(trial.hint,/crest restored/);
  });
  test(world+' both bridges and all three seals have continuous supporting floors',async()=>{
    const dir=world==='garden'?'':world+'/';
    const {floorAt}=await import('../apps/web/public/games/sky-temple-3d-rise-of-the-relic-master/preview3d/'+dir+'world-logic.mjs');
    const route=trails[world];
    for(const {from,to} of route.bridges){
      for(let i=0;i<=40;i++){
        const [x,y,h]=from.map((a,j)=>a+(to[j]-a)*i/40);
        assert.ok(Math.abs(floorAt(x,y,h,.65)?.height-h)<.4);
      }
    }
    for(const node of route.nodes)assert.ok(Math.abs(floorAt(node.x,node.y,node.h,.65)?.height-node.h)<.4);
  });
}

for(const world of WORLDS){
  test(world+' Zenith route needs three jumps and has a landable summit',async()=>{
    const base='../apps/web/public/games/sky-temple-3d-rise-of-the-relic-master/preview3d/';
    const physics=await import(base+(world==='garden'?'':world+'/')+'world-logic.mjs');
    const {atSummit,hasStar,zenithKey}=await import(base+'star-atlas.mjs');
    const path=trails[world].islands.slice(1);
    assert.equal(path.length,4);
    for(let i=1;i<path.length;i++){
      const from=path[i-1],to=path[i];
      const length=Math.hypot(to.x-from.x,to.y-from.y);
      const gap=length-from.r-to.r;
      assert.ok(gap>1.4);
      const start=from.r-.5;
      let h=from.h,v=physics.JUMP_VELOCITY,d=start,landed=false;
      for(let frame=0;frame<120;frame++){
        const prev=h;
        v=Math.max(-2.6,v-(v<0?5:physics.GRAVITY)/60);
        h+=v/60;d=Math.min(length,d+physics.RUN_SPEED/60);
        const floor=physics.floorAt(from.x+(to.x-from.x)*d/length,from.y+(to.y-from.y)*d/length,Math.max(h,prev),.15);
        if(floor && v<=0 && h<=floor.height && prev>=floor.height-.2){
          assert.equal(floor.id,to.id);
          landed=true;break;
        }
      }
      assert.ok(landed);
    }
    const summit=path.at(-1);
    assert.equal(atSummit(world,{...summit,grounded:false}),false);
    assert.equal(atSummit(world,{...summit,grounded:true}),true);
    assert.equal(hasStar(world,{getItem:k=>k===zenithKey(world)?'1':null}),true);
    assert.equal(hasStar(world,null),false);
  });
}
