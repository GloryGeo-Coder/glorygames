'use strict';
const assert=require('node:assert/strict');
const {forecast,ledger}=require('../public/games/safari-tycoon/grass-rules.js');
const base={cash:100,health:75,tank:1};
let paths=0,bonus=0,retries=0;
function explore(history){
 const v=ledger(base,history),day=history.length;
 assert.equal(v.tank,1);
 assert.ok(v.health<=100&&v.health>=75);
 assert.ok(v.stock.flat().every(n=>n>=1&&n<=5));
 if(day===3){
   assert.equal(v.cash,220+20*v.split);
   paths++;if(v.split&&v.shared)bonus++;
   return;
 }
 let exits=0;
 for(const z of [0,1])for(const g of [0,1])for(const o of [0,1,2]){
   const plan=[z,g,o],next=forecast(v,day,plan);
   const log=history.concat([plan]);
   if(next.issue){assert.throws(()=>ledger(base,log));retries++;continue}
   assert.ok(z!==g||o!==0);
   assert.ok(day!==1||o!==1);assert.ok(day!==2||o!==2);
   assert.deepEqual(next,ledger(base,log));
   assert.equal(next.stock[0][z],v.stock[0][z]-(day===1?1:3));
   assert.equal(next.stock[1][g],v.stock[1][g]-(day===2?3:2));
   assert.equal(next.stock[0][1-z],Math.min(5,v.stock[0][1-z]+2));
   assert.equal(next.stock[1][1-g],Math.min(5,v.stock[1][1-g]+2));
   exits++;explore(log);
 }
 assert.ok(exits>0,'No way out of '+JSON.stringify(history));
}
explore([]);
assert.ok(paths>bonus&&bonus>0);
assert.throws(()=>ledger(base,[[0,0,-1]]));
assert.throws(()=>ledger({...base,tank:0},[]));
assert.throws(()=>ledger(base,[[0,0,1],[1,0,0],[0,1,0],[0,0,1]]));
assert.equal(ledger({...base,health:99},[[0,0,1]]).health,100);
console.log('PASS',paths,'complete plans,',bonus,'Trail Weaver plans,',retries,'rejected transitions, no stranded days');
