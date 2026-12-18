'use strict';
const CorridorRules=(()=>{
 const routes=['Ridge','Meadow'],limit=5;
 const herds=[
   {name:'Zebras',size:3,alert:'An elephant family has stopped on Meadow. Divert the zebras at the fork.'},
   {name:'Giraffes',size:2,alert:'Loose stones narrow Ridge by two spaces. Check both exits before moving.'},
   {name:'Impalas',size:3,alert:'Cranes take three Meadow spaces. Ridge loses one to rubble. Hold if both exits fill.'}
 ];
 const free=(loads,id)=>limit-loads[id];
 function open(base){
   const {cash,tank,health}=base;
   if(!Number.isSafeInteger(cash)||cash<100||cash>Number.MAX_SAFE_INTEGER-200||!Number.isInteger(tank)||tank<1||tank>9||
     !Number.isInteger(health)||health<75||health>100)throw Error('Invalid opening balance');
   return {cash,tank,health,loads:[3,0],round:0,diversions:0,holds:0};
 }
 function issue(v,route){
   if(![0,1].includes(route)||!herds[v.round])throw Error('Invalid trail');
   if(v.round===0&&v.entry!==undefined&&route===1)return 'Meadow is closed for the elephant family. Take Ridge.';
   const {size}=herds[v.round];
   return free(v.loads,route)<size?routes[route]+' has '+free(v.loads,route)+' free of five. Keep all '+size+' animals together. '+(v.entry!==undefined&&v.round&&!v.held?'Switch trails or hold for space.':'Use the other trail.'):'';
 }
 function fork(v,entry,held){
   if(issue(v,entry)||typeof held!=='boolean'||(held&&!v.round))throw Error('Invalid approach');
   const blocked=[[0,5],[2,0],[1,3]][v.round];
   // Unused approaches clear two places. The radio report affects the exits only.
   const loads=v.loads.map((n,i)=>Math.max(0,Math.min(limit,Math.max(0,n-(i===entry?0:2))+blocked[i])-(held?2:0)));
   return {...v,entry,held,loads,cash:v.cash-(held?15:0),holds:v.holds+Number(held)};
 }
 function cross(v,plan){
   if(!Array.isArray(plan)||plan.length!==3)throw Error('Invalid plan');
   const [a,b,held]=plan,q=fork(v,a,held);
   if(issue(q,b))throw Error('Trail too busy');
   const diverted=a!==b;
   // Temporary closures end overnight. Only animal traffic carries forward.
   const loads=v.loads.map((n,i)=>Math.max(0,Math.max(0,n-(i===a?0:2)-(held?2:0))+(i===b?herds[v.round].size:0)-1));
   return {round:v.round+1,loads,cash:q.cash+60,tank:q.tank,health:Math.min(100,v.health+(diverted?3:2)),
     holds:q.holds,diversions:v.diversions+Number(diverted)};
 }
 function read(p){
   if(!Array.isArray(p.history)||p.history.length>3||!Array.isArray(p.path)||p.path.length>2||
      typeof p.active!=='boolean'||typeof p.held!=='boolean'||!['plan','walk','fork','arrived'].includes(p.stage)||
      !Number.isFinite(p.progress)||p.progress<0||p.progress>=1||(p.stage!=='walk'&&p.progress!==0))throw Error('Invalid checkpoint');
   const v=p.history.reduce(cross,open(p.base));
   if((p.stage==='arrived'&&!v.round)||(v.round===3&&p.stage!=='arrived')||
      (p.stage==='fork'&&p.path.length!==1)||(p.stage==='walk'&&!p.path.length)||
      (['plan','arrived'].includes(p.stage)&&p.path.length)||(p.held&&p.stage!=='fork'&&p.path.length!==2))throw Error('Invalid phase');
   if(!p.path.length)return v;
   const q=fork(v,p.path[0],p.held);
   if(p.path.length===2&&issue(q,p.path[1]))throw Error('Invalid exit');
   return p.stage==='walk'&&p.path.length===1?v:q;
 }
 return {routes,herds,free,issue,open,fork,cross,read};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=CorridorRules;
