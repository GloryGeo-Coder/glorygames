'use strict';
const PatrolRules=(()=>{
 const shifts=[
   {name:'Zebra',clue:'A single rounded hoof left a solid print. Black and white stripes flash between the grasses.',trail:'West trail',need:1,wind:2},
   {name:'Giraffe',clue:'Two long toes left a split print. Freshly stripped leaves hang well above your head.',trail:'Thorn ridge',need:1,wind:1},
   {name:'Elephant',clue:'Round prints cross the mud. A smaller set follows the adults to the pool.',trail:'Calf crossing',need:2,wind:0}
 ];
 const plans=[
   {name:'Quiet watch',cash:0,water:0,health:6},
   {name:'Hide tour',cash:100,water:0,health:-5},
   {name:'Pump shift',cash:-60,water:2,health:4}
 ];
 function open(base){return {...base,cash:base.cash+100,tours:0}}
 function step(v,j,i){
   const p=plans[i],r=shifts[j],tank=Math.min(9,v.tank+r.wind+p.water)-r.need;
   const cash=v.cash+p.cash,health=Math.min(100,v.health+p.health),tours=v.tours+Number(i===1);
   const issue=cash<0?'You need 60 coins to run the pump.':health<70?'The animals need quiet. Keep welfare at 70% or higher.':
     tank<0?'The tank will run dry.':j!==2?'':tank<1?'Keep one unit overnight.':!tours?'Run at least one hide tour.':
     cash<100?'Keep 100 coins for the next patrol.':health<75?'Finish with at least 75% welfare.':'';
   return {cash,health,tank,tours,issue};
 }
 function possible(v,j){
   return j===3||plans.some((_,i)=>{const next=step(v,j,i);return !next.issue&&possible(next,j+1)});
 }
 function preview(v,j,i){
   const q=step(v,j,i);
   if(!q.issue&&!possible(q,j+1))q.issue='That leaves no way to meet the night targets. Try a different shift.';
   return q;
 }
 function ledger(base,choices){
   let v=open(base);
   choices.forEach((i,j)=>{
     if(!Number.isInteger(i)||!plans[i]||j>=3)throw Error('Invalid patrol');
     v=preview(v,j,i);
     if(v.issue)throw Error(v.issue);
   });
   return v;
 }
 return {shifts,plans,open,preview,ledger};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=PatrolRules;
