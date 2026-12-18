const assert=require('node:assert/strict');
const {runs,turn,flow,preview}=require('../public/games/safari-tycoon/water-grid.js');
let boards=0,valid=0;
for(const r of runs){
 const a=r.initial.slice();
 assert.equal(flow(r,a).connected,false);
 const check=i=>{
   if(i===r.path.length){
     boards++;
     if(flow(r,a).connected){valid++;assert.deepEqual(a,r.goal)}
     return;
   }
   const n=r.path[i],v=a[n];
   do{check(i+1);a[n]=turn(a[n])}while(a[n]!==v);
 };
 check(0);
}
assert.equal(valid,3);
console.log('PASS',boards,'pipe configurations, one complete solution per route');
let ends=0,denied=0;
function test(v,j,choices){
 if(j===3){
   assert.ok(v.health>=70&&v.tank>=1&&v.cash>=0);
   if(choices==='111')assert.equal(v.tank,3);
   ends++;return;
 }
 const before=ends;
 for(let i=0;i<3;i++){
   const q=preview(v,j,i);
   if(q.issue){denied++;continue}
   test(q,j+1,choices+i);
 }
 assert.ok(ends>before,'no safe continuation at '+choices);
}
for(let h=70;h<=100;h++)for(const cash of [260,300,330,400,500,1000]){
 const v={health:h,cash,tank:6};
 test(v,0,'');
 let q=v;
 for(let j=0;j<3;j++){q=preview(q,j,1);assert.ok(!q.issue)}
 assert.equal(q.tank,3);
}
console.log('PASS',ends,'viable supply schedules,',denied,'invalid choices blocked across 186 opening conditions, Windwise reachable throughout');
