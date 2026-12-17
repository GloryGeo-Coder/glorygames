'use strict';
// Forage units are a reserve planning scale, with one unit protected per patch.
const GrassRules=(()=>{
 const days=[
   {need:[3,2],title:'Room to Roam',hint:'Feed both herds for three days. Zebras need 3 grass today. Leave at least one to regrow.'},
   {need:[1,2],title:'Before the heat',hint:'Zebras need just 1 grass today and 3 tomorrow. Giraffes need a dawn start.'},
   {need:[3,3],title:'The last green shoots',hint:'Zebras need 3 grass. Give the foal a cool walk by sending the zebras at dawn.'}
 ];
 const names=['West','East'],orders=['Together','Zebras first','Giraffes first'];
 const patch=i=>i?'leaves':'grass';
 function initial({cash,health,tank}){
   if(!Number.isSafeInteger(cash)||cash<100||cash>Number.MAX_SAFE_INTEGER-300||
     !Number.isInteger(health)||health<75||health>100||!Number.isInteger(tank)||tank<1||tank>9)throw Error('Invalid reserve');
   return {cash,health,tank,stock:[[5,3],[5,4]],split:0,shared:0};
 }
 function shortage(v,d,i,side){
   const n=days[d].need[i],available=v.stock[i][side];
   return available>n?'':names[side]+' has '+available+' units of '+patch(i)+'. You need '+n+' for food and one left to regrow. Try '+names[1-side]+'.';
 }
 function forecast(v,d,plan){
   if(!days[d]||!Array.isArray(plan)||plan.length!==3||![0,1].includes(plan[0])||![0,1].includes(plan[1])||![0,1,2].includes(plan[2]))throw Error('Invalid trail plan');
   const [z,g,order]=plan,shared=z===g;
   const issue=shortage(v,d,0,z)||shortage(v,d,1,g)||
     (shared&&!order?'The '+names[z]+' trail is too narrow for both herds at once. Let one herd pass first.':
      d===1&&order===1?'The giraffes would miss the shade. Give them a dawn start.':
      d===2&&order===2?'The foal would have to walk in the heat. Start the zebras at dawn.':'');
   if(issue)return {issue};
   const stock=v.stock.map((pair,i)=>pair.map((n,k)=>k===plan[i]?n-days[d].need[i]:Math.min(5,n+2)));
   const income=order?40:60,care=shared?4:2;
   return {income,care,stock,cash:v.cash+income,health:Math.min(100,v.health+care),tank:v.tank,
     split:v.split+Number(!order),shared:v.shared+Number(shared)};
 }
 function ledger(base,history){
   if(!Array.isArray(history)||history.length>days.length)throw Error('Invalid season');
   return history.reduce((v,plan,d)=>{
     const next=forecast(v,d,plan);
     if(next.issue)throw Error(next.issue);
     return next;
   },initial(base));
 }
 return {days,names,orders,shortage,forecast,ledger};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=GrassRules;
