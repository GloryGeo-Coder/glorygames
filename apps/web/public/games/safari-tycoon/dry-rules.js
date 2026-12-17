'use strict';
const DryRules=(()=>{
 const budget=165,capacity=9;
 const days=[
   {animal:'Zebras',need:3,wind:3,fault:1,pressure:2},
   {animal:'Giraffes',need:4,wind:2,fault:0,pressure:4},
   {animal:'Elephants',need:5,wind:2,fault:2,pressure:3}
 ];
 const joints=['Intake','Tank','Outlet'];
 const kits=[{name:'Patch',cost:15,loss:1},{name:'New joint',cost:35,loss:0}];
 const sources=[{name:'Wind',extra:0,cost:0},{name:'Pump',extra:2,cost:20},{name:'Tanker',extra:4,cost:50}];
 const fresh=({cash,health,tank})=>({active:true,base:{cash,health,tank},log:[],stage:'survey',dial:0,kit:0,source:0,u:0});
 const index=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
 function flow(j,tank,kit,source){
   const d=days[j],k=kits[kit],s=sources[source];
   const raw=tank+d.wind+s.extra,overflow=Math.max(0,raw-capacity);
   return {tank:raw-overflow-k.loss-d.need,overflow,cost:k.cost+s.cost,loss:k.loss};
 }
 // Work backwards from the emergency reserve to avoid accepting an unwinnable plan.
 const floor=[[ ],[ ],[ ]];
 for(let j=2;j>=0;j--)for(let t=0;t<=capacity;t++){
   let best=Infinity;
   for(const k of [0,1])for(const s of [0,1,2]){
     const f=flow(j,t,k,s);
     if(f.tank>=1)best=Math.min(best,f.cost+(j===2?0:floor[j+1][f.tank]));
   }
   floor[j][t]=best;
 }
 function quote(j,{tank,left},{kit,source}){
   if(!days[j]||!index(kit,2)||!index(source,3))throw Error('Invalid order');
   const f=flow(j,tank,kit,source),balance=left-f.cost;
   const min=j===2||f.tank<1?0:floor[j+1][f.tank];
   const reason=f.tank<1?'Short by '+(1-f.tank)+'. Keep one unit in reserve.':
     balance<0?'Over budget by '+(-balance)+' coins.':
     balance<min?'Leave '+min+' coins for later repairs and water.':'';
   return {...f,left:balance,min,reason};
 }
 function read(p){
   const {stage,base,active,u,log,dial,kit,source}=p;
   const {tank,cash,health}=base;
   if(typeof active!=='boolean'||!Number.isSafeInteger(cash)||cash<budget||!index(tank,10)||tank<1||
     !index(health,101)||health<75||!Array.isArray(log)||log.length>3||!index(dial,6)||!index(kit,2)||!index(source,3)||
     !['survey','repair','plan','water','arrived'].includes(stage)||!Number.isFinite(u)||u<0||u>=1||
     (stage!=='water'&&u!==0)||(!log.length&&stage==='arrived')||(log.length===3&&stage!=='arrived')||
     (['survey','arrived'].includes(stage)&&dial!==0)||(!['water','plan'].includes(stage)&&(kit||source))||
     (['water','plan'].includes(stage)&&dial!==days[log.length].pressure))throw Error('Invalid water save');
   const v={tank,cash,health,left:budget,rows:[],loss:0};
   const apply=(order,j)=>{
     const f=quote(j,v,order);
     if(f.reason)throw Error('Invalid water ledger');
     v.rows.push(f);v.tank=f.tank;v.cash-=f.cost;v.left=f.left;v.loss+=f.loss;
   };
   log.forEach(apply);
   if(stage==='water')apply(p,log.length);
   return v;
 }
 return {days,joints,kits,sources,budget,fresh,read,quote};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=DryRules;
