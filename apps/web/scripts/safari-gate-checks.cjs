'use strict';
const assert=require('node:assert/strict');
const {stages,fresh,draft,trace,hint,rotate,read,quote}=require('../public/games/safari-tycoon/gate-rules');
const season=require('../public/games/safari-tycoon/season-rules');
const solved=stages.map((d,j)=>{
 const g=draft(j).grid;
 assert.equal(trace(j,g).linked,false);
 // A hint must repair any rotation without modifying already correct tiles.
 const solve=grid=>{
   for(let i=0;i<grid.length&&!trace(j,grid).linked;i++){
     const {i:k,n}=hint(j,grid);grid[k]=rotate(grid[k],n);
   }
   assert.ok(trace(j,grid).linked);return grid;
 };
 const solution=solve(g.slice());
 assert.deepEqual(trace(j,solution).wet,d.path);
 for(let k=0;k<g.length;k++)for(let n=1;n<=3;n++){
   const x=solution.slice();x[k]=rotate(x[k],n);solve(x);
 }
 return solution;
});
const states=new Map();
function collect(p){
 const w=season.read(p),j=p.log.length;
 if(j===6){
   const base={cash:w.cash,covered:w.covered,capacity:w.capacity,tank:w.tank,health:w.health,installed:p.base.installed};
   states.set([base.tank,base.capacity,base.covered,base.installed].join('/'),base);
   return;
 }
 for(const add of j?[0]:[4,8])for(const cover of w.covered?[false]:[false,true])
 for(const pump of [false,true])for(const pan of season.side(j)?[false,true]:[false]){
   const o={add,cover,pump,pan};
   if(!season.quote(j,w,o).reason)collect({...p,stage:'report',log:[...p.log,o]});
 }
}
for(let tank=1;tank<=9;tank++)for(const installed of [true,false])collect(season.fresh({tank,installed,cash:1200,health:88}));
let decisions=0,refused=0,wins=0,both=0,blocked=0;
function test(p){
 const v=read(p),j=p.log.length;
 if(j===3){
   assert.ok(v.tank>=3&&v.habitat>=6&&v.left>=0);
   wins++;if(v.habitat>=10&&v.left>=50)both++;
   return;
 }
 let count=0;
 for(const extra of [true,false])for(const pump of [true,false]){
   const o={grid:solved[j],extra,pump},q=quote(j,v,o),flow={...p,...o,stage:'flow',u:.43};
   decisions++;
   if(q.reason){refused++;if(q.reason.startsWith('Later'))blocked++;assert.throws(()=>read(flow));continue}
   const report={...p,stage:'report',grid:[],extra:false,pump:false,log:[...p.log,o]};
   const paid=read(JSON.parse(JSON.stringify(flow)));
   assert.deepEqual(paid,read(report));
   assert.equal(paid.cash,v.cash-25*Number(pump));
   assert.equal(paid.health,p.base.health);
   assert.equal(paid.tank,Math.min(v.capacity,v.tank+[6,4,9][j]+3*pump)-[3,4,5][j]-(v.installed?1:2)-
     Number(!v.covered&&j===1)-(j+1)-2*extra);
   assert.equal(paid.habitat,v.habitat+j+1+2*extra);
   test(report);count++;
 }
 assert.ok(count,'stranded repair');
}
for(const base of states.values())test(fresh(base));
assert.ok(both&&refused);
const p=fresh({cash:500,tank:6,installed:true,capacity:17,health:90,covered:true});
const bad=[{grid:[]},{grid:[...p.grid,4]},{grid:p.grid.map(()=>15)},{stage:'flow'},{stage:'report'},{active:0},
 {log:[null]},{log:[draft(0)]},{pump:'false'},{extra:1},{u:.5},{u:NaN},{base:{...p.base,tank:18}},{base:{...p.base,capacity:12}}];
bad.forEach(x=>assert.throws(()=>read({...p,...x})));
console.log('PASS',states.size,'3.3 equipment and water combinations,',decisions,'orders,',wins,'winning routes,',both,'double bonuses,',refused,'refusals including',blocked,'future shortfalls, hint repairs, cash, replay and',bad.length,'invalid saves');
