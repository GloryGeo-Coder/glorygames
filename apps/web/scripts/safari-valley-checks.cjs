'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const R=require('../public/games/safari-tycoon/valley-rules.js');
const scene=vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,'../public/games/safari-tycoon/valley-scene.js'),'utf8')+'\nValleyScene',{ValleyRules:R});
const base={cash:0,guests:9,health:75,tank:3,capacity:13,habitat:6,covered:false,installed:false,seed:5};
let accepted=0,frames=0;
for(let i=0;i<27;i++){
 const tiles=[Math.floor(i/9),Math.floor(i/3)%3,i%3];
 const draft={...R.fresh(base),tiles};
 assert.equal(R.read(draft).cash,200);
 const ready={...draft,stage:'ready'};
 if(![14,25].includes(i)){assert.throws(()=>R.read(ready));continue}
 const funded=i===25;
 assert.equal(R.read(ready).cash,funded?70:20);
 assert.equal(R.read({...ready,stage:'radio',u:R.stop}).cash,R.read(ready).cash);
 const pass={...ready,stage:'pass',u:R.stop,traffic:1};
 if(!funded)assert.throws(()=>R.read(pass));else assert.equal(R.read(pass).cash,20);
 const end={...pass,traffic:+funded,stage:'report',u:1,logged:true};
 assert.equal(R.read(end).cash,funded?100:20);
 assert.equal(R.read({...end,traffic:0}).cash,funded?70:20);
 for(const bad of [{u:.99},{traffic:-1},{base:{...base,cash:-1}},{stage:'survey'},{logged:1},{tiles:[1,3,1]},{active:null}])assert.throws(()=>R.read({...end,...bad}));
 for(const u of [0,R.stop,1])for(let j=0;j<3;j++)assert.ok(scene.pose({...R.plan(ready),u},j).walk<1e-10);
 const last=[];
 for(let f=0;f<=1440;f++){
   const w={...R.plan(ready),u:f/1440};
   for(let j=0;j<3;j++){
     const a=scene.pose(w,j);
     assert.ok(Object.values(a).every(Number.isFinite));
     assert.ok(Math.abs(a.x-scene.position(w.u,j))<.001);
     assert.ok(Math.abs(a.turn)<.95);
     if(f){
       const b=last[j];
       assert.ok(a.x>=b.x&&a.x-b.x<1.1&&Math.abs(a.turn-b.turn)<.035);
       assert.ok(a.distance>=b.distance-1e-6);
     }
     if(a.x>=650&&a.x<=950)assert.ok(Math.abs(a.y-(633+23*(w.west-1+(w.east-w.west)*(a.x-650)/300)))<25);
     last[j]=a;
   }
   assert.ok(last[2].x-last[0].x>152&&last[1].x-last[2].x>135);
   frames++;
 }
 assert.ok(last[0].x>1046);accepted++;
}
assert.equal(accepted,2);
console.log('PASS 27 layouts, 2 valid bridges, zero starting cash, detour lock, settlement, invalid checkpoints and',frames,'herd frames including stops, spacing, turns and deck alignment');
