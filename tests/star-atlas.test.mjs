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
