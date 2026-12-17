'use strict';
const GateRules=(()=>{
 // Each path starts at a west inlet and ends at an east outlet. A tile
 // uses one bit per port, clockwise from north. Turns never change its type.
 const stages=[
   {name:'The zebra ford',herd:3,rain:4,wind:2,heat:0,path:[4,5,1,2,3],turns:[1,1,0,1,1,3,2,1]},
   {name:'Acacia bend',herd:4,rain:0,wind:4,heat:1,path:[0,4,5,9,10,6,7],turns:[3,1,2,1,0,3,3,0,1,2,3,1]},
   {name:'The elephant gate',herd:5,rain:8,wind:1,heat:0,path:[8,4,0,1,5,6,2,3,7,11],turns:[2,3,0,3,1,3,2,1,1,2,3,3]}
 ];
 const rotate=(mask,n=1)=>((mask<<n)|(mask>>(4-n)))&15;
 const offsets=[-4,1,4,-1];
 const boards=stages.map(({path,turns})=>{
   const target=turns.map((_,i)=>{
     const k=path.indexOf(i);
     if(k<0)return [3,5,9,6][i%4];
     const port=delta=>1<<offsets.indexOf(delta);
     return port(k?path[k-1]-i:-1)|port(k===path.length-1?1:path[k+1]-i);
   });
   return {target,start:target.map((m,i)=>rotate(m,turns[i]))};
 });
 function trace(j,grid){
   const {path}=stages[j],wet=[];
   let i=path[0],enter=3;
   while(i>=0&&i<grid.length&&!wet.includes(i)&&(grid[i]&(1<<enter))){
     wet.push(i);
     const exit=Math.log2(grid[i]^(1<<enter));
     if(exit===1&&i%4===3)return {wet,linked:i===path.at(-1)};
     if(exit===3&&i%4===0)break;
     i+=offsets[exit];enter=(exit+2)%4;
   }
   return {wet,linked:false};
 }
 function hint(j,grid){
   const {target}=boards[j];
   for(const i of stages[j].path){
     if(target[i]===grid[i])continue;
     for(let n=1;n<=3;n++)if(rotate(grid[i],n)===target[i])return {i,n};
   }
 }
 const budget=75;
 const draft=j=>({grid:boards[j]?.start.slice()||[],extra:false,pump:false});
 const fresh=({cash,tank,health,capacity,covered,installed})=>({
   base:{cash,tank,health,capacity,covered,installed},active:true,stage:'plan',u:0,log:[],...draft(0)
 });
 function split(j,v,o){
   const d=stages[j],lodge=v.installed?1:2,heat=v.covered?0:d.heat;
   const reeds=j+1+(o.extra?2:0),cost=o.pump?25:0;
   const supply=v.tank+d.rain+d.wind+(o.pump?3:0),spill=Math.max(0,supply-v.capacity);
   return {...v,lodge,heat,reeds,cost,supply,spill,tank:supply-spill-d.herd-lodge-heat-reeds,
     cash:v.cash-cost,left:v.left-cost,habitat:v.habitat+reeds};
 }
 function feasible(j,v){
   if(j===stages.length)return true;
   return [false,true].some(pump=>{
     const q=split(j,v,{pump,extra:false});
     return q.left>=0&&q.tank>=(j===2?3:1)&&feasible(j+1,q);
   });
 }
 function quote(j,v,o){
   const q=split(j,v,o),min=j===2?3:1;
   const reason=q.left<0?'Not enough coins.':q.tank<min?'Short by '+(min-q.tank)+'. Keep '+min+' in reserve.':
     !feasible(j+1,q)?'Later herds would run short. Save water or pump now.':'';
   return {...q,reason};
 }
 function validate(j,o){
   const b=boards[j]?.start;
   if(!b||!Array.isArray(o.grid)||o.grid.length!==b.length||b.some((m,i)=>![0,1,2,3].some(n=>rotate(m,n)===o.grid[i]))||
     typeof o.extra!=='boolean'||typeof o.pump!=='boolean')throw Error('Invalid valve settings');
 }
 const valid=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
 function read(p){
   const {base,log,stage,u,active}=p;
   if(!valid(base.cash,budget,Number.MAX_SAFE_INTEGER)||!valid(base.health,75,100)||![13,17].includes(base.capacity)||
     !valid(base.tank,1,base.capacity)||[base.covered,base.installed,active].some(x=>typeof x!=='boolean')||
     !Array.isArray(log)||log.length>3||!['plan','flow','report'].includes(stage)||(stage==='report'&&!log.length)||
     (log.length===3&&stage!=='report')||!Number.isFinite(u)||u<0||u>=1||(stage!=='flow'&&u!==0))throw Error('Invalid gate save');
   let v={...base,left:budget,habitat:0};
   const rows=[];
   const apply=o=>{
     const j=rows.length;validate(j,o);
     const q=quote(j,v,o);
     if(!trace(j,o.grid).linked||q.reason)throw Error('Invalid gate release');
     rows.push(q);v=q;
   };
   for(const o of log)apply(o);
   if(stage==='flow')apply(p);
   else if(stage==='plan')validate(log.length,p);
   else if(!Array.isArray(p.grid)||p.grid.length||p.extra!==false||p.pump!==false)throw Error('Unsettled gate');
   return {...v,rows};
 }
 return {stages,budget,rotate,trace,hint,draft,fresh,quote,read};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=GateRules;
