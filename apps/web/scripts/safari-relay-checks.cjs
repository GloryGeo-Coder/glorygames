'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const R=require('../public/games/safari-tycoon/relay-rules.js');
const source=n=>fs.readFileSync(path.resolve(__dirname,'../public/games/safari-tycoon/'+n+'.js'),'utf8');
const V=require('../public/games/safari-tycoon/valley-rules.js');
const scene=vm.runInNewContext(source('valley-scene')+'\n'+source('relay-scene')+'\nRelayScene',{ValleyRules:V,RelayRules:R});
const b={cash:20,guests:0,health:75,tank:3,capacity:13,habitat:6,covered:false,installed:false,seed:5,span:1};
const initial=R.fresh(b);
let legal=0,balanced=0,frames=0;
for(let n=0;n<729;n++){
 const log=R.waves.map((w,j)=>({picks:[Math.floor(n/9**j)%3,Math.floor(n/(3*9**j))%3],calls:[[1],[0],[1,0]][j],errors:0}));
 const p={...initial,stage:'report',u:1,log};
 const ok=log.every(({picks:[x,y]},j)=>x!==y&&[[0,2],[1,2],[0,2]][j].includes(x)&&[[1,2],[0,2],[0,2]][j].includes(y));
 if(!ok){assert.throws(()=>R.read(p));continue}
 legal++;
 const v=R.read(p);
 const overtime=v.used.filter(n=>n===3).length*25;
 if(!overtime)balanced++;
 assert.equal(v.cash,200-overtime);assert.equal(v.count,10);
 assert.deepEqual(R.read(JSON.parse(JSON.stringify(p))),v);
 log[2].errors=1;assert.equal(R.read(p).cash,190-overtime);
 log[2].calls=[1,1];assert.throws(()=>R.read(p));
}
assert.equal(legal,18);assert.ok(balanced>0);
const ready={...initial,picks:[0,1],stage:'cross',u:.47};
for(const bad of [{calls:[0]},{u:.5},{calls:[1],u:.1},{u:1},{errors:-1},{picks:[1,0]},{picks:[2,2]},{base:{...b,span:0}},{stage:'report'}]){
 assert.throws(()=>R.read({...ready,...bad}));
}
for(const bridge of V.bridges.slice(1))for(const [j,wave] of R.waves.entries()){
 const last=[];
 for(let f=0;f<=1000;f++){
   const w={wave,j,u:f/1000,west:bridge.from,east:bridge.to};
   for(let i=0;i<wave.n;i++){
     const a=scene.pose(w,i),prev=last[i];
     assert.ok(Object.values(a).every(Number.isFinite));
     if(prev){
       assert.ok(Math.abs(a.x-prev.x)<1.6&&Math.abs(a.yaw-prev.yaw)<.04);
       assert.ok((a.x-prev.x)*(wave.dest?1:-1)>=-1e-5);
       assert.ok(a.distance>=prev.distance-1e-4);
     }
     if(wave.stops.includes(w.u))assert.ok(a.step<.00001);
     if(i)assert.ok(Math.abs(last[i-1].x-a.x)>[153,114,82][j]);
     if(f===1000)assert.ok(wave.dest?a.x>1000:a.x<600);
     last[i]=a;
   }
   if(wave.stops.slice(1,-1).includes(w.u))assert.ok(Math.abs(scene.follow(w)-800)<115);
   frames++;
 }
}
console.log('PASS 729 rosters,',legal,'valid plans,',balanced,'overtime-free, bonuses, malformed checkpoints, both bridge types,',frames,'frames of stagger, radio stops, turns and spacing');
