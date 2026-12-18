'use strict';
const LodgeRules=(()=>{
 const days=[
   {animal:'Zebras',wind:6,need:3},
   {animal:'Giraffes',wind:5,need:4},
   {animal:'Elephants',wind:5,need:5}
 ];
 const budget=90,goal=4;
 const services=['Basic','Laundry','Full lodge'];
 const fresh=({cash,health,tank})=>({active:true,base:{cash,health,tank},log:[],stage:'plan',service:1,filter:false,pump:false,u:0});
 const valid=(n,l,h)=>Number.isSafeInteger(n)&&n>=l&&n<=h;
 function allocate(j,v,o){
   const {service,filter,pump}=o,d=days[j];
   if(!d||!valid(service,0,2)||typeof filter!=='boolean'||typeof pump!=='boolean'||(filter&&v.installed))throw Error('Invalid lodge order');
   const installed=filter||v.installed,reuse=Number(installed&&service>0);
   const use=1+service-reuse,cost=55*Number(filter)+35*Number(pump);
   const raw=v.tank+d.wind+(pump?2:0),spill=Math.max(0,raw-9);
   return {tank:raw-spill-use-d.need,left:v.left-cost,stars:v.stars+service,installed,reuse,use,spill,cost};
 }
 // Find the best possible guest score with the remaining water and money.
 const cache=new Map();
 function best(j,v){
   if(j===days.length)return v.stars;
   const k=[j,v.tank,v.left,v.stars,+v.installed].join('/');
   if(!cache.has(k)){
     let score=-1;
     for(const service of [0,1,2])for(const pump of [false,true])for(const filter of v.installed?[false]:[false,true]){
       const next=allocate(j,v,{service,pump,filter});
       if(next.tank>=1&&next.left>=0)score=Math.max(score,best(j+1,next));
     }
     cache.set(k,score);
   }
   return cache.get(k);
 }
 function quote(j,v,o){
   const q=allocate(j,v,o);
   const reason=q.left<0?'Over budget by '+(-q.left)+' coins.':
     q.tank<1?'Short by '+(1-q.tank)+(q.tank===0?' unit.':' units.')+' Keep 1 in reserve.':
     best(j+1,q)<goal?(j===2?'Guests need 4 stars. Raise service.':'This leaves too little for 4 stars and the herds.'):'';
   return {...q,reason};
 }
 function read(p){
   const {active,base,stage,log,u}=p;
   if(typeof active!=='boolean'||!valid(base.cash,budget,Number.MAX_SAFE_INTEGER)||!valid(base.health,75,100)||!valid(base.tank,1,9)||
     !Array.isArray(log)||log.length>3||!['plan','flow','report'].includes(stage)||(!log.length&&stage==='report')||
     (log.length===3&&stage!=='report')||!Number.isFinite(u)||u<0||u>=1||(stage!=='flow'&&u!==0)||
     (stage==='report'&&(p.service!==1||p.filter!==false||p.pump!==false)))throw Error('Invalid lodge save');
   let v={tank:base.tank,left:budget,stars:0,installed:false};
   const rows=[];
   function apply(o){
     const next=quote(rows.length,v,o);
     if(next.reason)throw Error('Unsafe water release');
     rows.push(next);v=next;
   }
   log.forEach(apply);
   if(stage==='flow')apply(p);
   if(stage==='plan')allocate(log.length,v,p);
   return {...v,rows,cash:base.cash-budget+v.left,health:base.health};
 }
 return {days,services,goal,budget,fresh,read,quote};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=LodgeRules;
