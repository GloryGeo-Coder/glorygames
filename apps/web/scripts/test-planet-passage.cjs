const test=require('node:test'),assert=require('node:assert/strict');
const p=require('../public/games/planet-builders/passage.js');
test('the linked pump puzzle is reversible and solvable within the limit',()=>{
 const keys=new Set(),queue=[''];
 for(const taps of queue){
   const {levels,built}=p.pumps(taps);
   if(keys.has(levels.join('')))continue;
   keys.add(levels.join(''));
   if(built){assert.equal(taps.length,8);continue}
   for(const ch of '012')queue.push(taps+ch);
 }
 assert.equal(keys.size,64);
 assert.deepEqual(p.pumps('00111222'),{levels:[2,1,2],built:true});
 assert.equal(p.pumps('001112220'),null);
 assert.equal(p.pumps('0'.repeat(13)),null);
});
test('all three safe routes, the final tide and refusing impossible swims',()=>{
 const wins=[];
 function solve(log){
   const row=p.cross(log);
   if(!row)return;
   assert.ok(row.energy>=0&&row.energy<=4);
   if(row.done){wins.push(log);assert.equal(p.cross(log+'S'),null);return}
   if(row.stranded)return;
   solve(log+'S');solve(log+'R');
 }
 solve('');
 assert.deepEqual(wins,['SSRSSSRS','SSRSSRSS','SSRSRSSS']);
 assert.equal(p.cross('SRSRSRSR').stranded,true);
 assert.equal(p.cross('SSS'),null);assert.equal(p.cross('R'),null);
});
test('pre-passage saves, invalid inputs and conflicting missions cannot grant passage',()=>{
 const s={night:{},water:{},flight:{},bloom:{},reef:{seen:7}};
 assert.deepEqual(p.restore(s),p.fresh());
 const completed={active:true,started:true,taps:'00111222',moves:'SSRSSRSS'};
 s.passage=completed;assert.deepEqual(p.restore(s),completed);
 s.reef.active=true;assert.deepEqual(p.restore(s),{...completed,active:false});
 s.reef.active=false;
 for(const bad of [{started:false},{taps:null},{taps:'01'},{moves:'XYZ'},{moves:'SSS'},{moves:0}]){
   s.passage={...completed,...bad};assert.deepEqual(p.restore(s),p.fresh());
 }
 s.passage=completed;s.reef.seen=3;assert.deepEqual(p.restore(s),p.fresh());
});
