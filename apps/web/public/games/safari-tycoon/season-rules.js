'use strict';
const SeasonRules=(()=>{
 const weeks=[
   {name:'Last storm',rain:9,wind:3,heat:0,herd:2,shift:0},
   {name:'Trade winds',rain:0,wind:5,heat:0,herd:3,shift:1},
   {name:'Still heat',rain:0,wind:1,heat:1,herd:3,shift:0},
   {name:'Dust front',rain:0,wind:2,heat:0,herd:4,shift:1},
   {name:'Dry peak',rain:0,wind:1,heat:1,herd:4,shift:2},
   {name:'First shower',rain:4,wind:3,heat:0,herd:4,shift:2}
 ];
 const budget=120,order=()=>({add:0,cover:false,pump:false,pan:false});
 const fresh=({cash,tank,health,installed})=>({active:true,base:{cash,tank,health,installed},stage:'plan',u:0,log:[],...order()});
 const side=j=>j>=2&&j<=4;
 function allocate(j,v,o){
   const d=weeks[j];
   if(!d||![0,4,8].includes(o.add)||(j&&o.add)||[o.cover,o.pump,o.pan].some(k=>typeof k!=='boolean')||
      (v.covered&&o.cover)||(!side(j)&&o.pan))throw Error('Invalid seasonal plan');
   const capacity=v.capacity+o.add,covered=v.covered||o.cover;
   const cost=(o.add===8?70:o.add===4?40:0)+(o.cover?20:0)+(o.pump?25:0);
   const supply=v.tank+d.rain+d.wind+(o.pump?3:0),spill=Math.max(0,supply-capacity);
   const loss=covered?0:d.heat,draw=d.herd+1+loss+Number(o.pan);
   return {capacity,covered,cost,left:v.left-cost,supply,spill,loss,draw,tank:supply-spill-draw};
 }
 // Once the second tank is built, only pumping and covers can help a future week.
 // Check both against the actual capacity before allowing an irreversible order.
 const cache=new Map();
 function viable(j,v){
   if(j===weeks.length)return true;
   const key=[j,v.capacity,v.tank,v.left,+v.covered].join('/');
   if(!cache.has(key)){
     let ok=false;
     for(const pump of [false,true])for(const cover of v.covered?[false]:[false,true]){
       const q=allocate(j,v,{...order(),pump,cover});
       if(q.left>=0&&q.tank>=1&&viable(j+1,q))ok=true;
     }
     cache.set(key,ok);
   }
   return cache.get(key);
 }
 function quote(j,v,o){
   const q=allocate(j,v,o);
   const reason=!j&&!o.add?'Choose a second tank before the storm.':
     q.left<0?'Over budget by '+(-q.left)+' coins.':
     q.tank<1?'Need '+(1-q.tank)+' more to keep 1 in reserve.':
     !viable(j+1,q)?'Later weeks would run dry. Save more water or coins.':'';
   return {...q,reason};
 }
 const valid=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
 function read(p){
   const {active,base,stage,log,u}=p;
   if(typeof active!=='boolean'||!valid(base.cash,budget,Number.MAX_SAFE_INTEGER)||!valid(base.health,75,100)||
     !valid(base.tank,1,9)||typeof base.installed!=='boolean'||!Array.isArray(log)||log.length>weeks.length||
     !['plan','flow','report'].includes(stage)||(stage==='report'&&!log.length)||(log.length===weeks.length&&stage!=='report')||
     !Number.isFinite(u)||u<0||u>=1||(stage!=='flow'&&u!==0)||
     (stage==='report'&&Object.entries(order()).some(([k,v])=>p[k]!==v)))throw Error('Invalid seasonal save');
   let v={capacity:9,tank:base.tank,left:budget,covered:false};
   const rows=[];
   function apply(o){
     const q=quote(rows.length,v,o);
     if(q.reason)throw Error('Invalid drought allocation');
     rows.push(q);v=q;
   }
   for(const o of log)apply(o);
   if(stage==='flow')apply(p);
   if(stage==='plan')allocate(log.length,v,p);
   return {...v,rows,cash:base.cash-budget+v.left,health:base.health};
 }
 return {weeks,budget,order,side,fresh,quote,read};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=SeasonRules;
