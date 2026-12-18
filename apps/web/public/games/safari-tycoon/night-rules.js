'use strict';
const NightRules=(()=>{
 const stops=[
  {site:'Mill trail',time:'19:30',species:'Cape porcupine',clue:'Look for long claws and parallel quill marks.',fact:'Follow the pale quills as the porcupine leaves its daytime shelter.',need:2,hide:0,x:422},
  {site:'Reed bend',time:'21:00',species:'Small-spotted genet',clue:'Find the little paw with a long tail sweep.',fact:'A ringed tail balances the genet as it slips between the reeds.',need:3,hide:2,x:1135},
  {site:'Lodge path',time:'23:30',species:'Serval',clue:'Find a broad cat pad with four toes and no claw marks.',fact:'Tall ears swivel to follow rustling in the grass.',need:4,hide:1,x:815}
 ];
 const draft=()=>({found:false,tries:0,lamps:[0,0,0],shade:false});
 function fresh({cash,health,tank,capacity,habitat,installed,covered}){
   return {active:true,base:{cash,health,tank,capacity,habitat,installed,covered},stage:'track',log:[],u:0,...draft()};
 }
 // A hood shields both lamps for one stop. Carry charge and cumulative spill
 // across the night. A legal patrol must leave a viable route to the lodge.
 function light(lamps,shade){
   const white=lamps.filter(v=>v===2).length,amber=lamps.filter(v=>v===1).length;
   return {lux:amber+white*3,charge:amber+white*2,spill:white*(shade?1:2),cost:shade?15:0};
 }
 function quote(j,v,p){
   const d=stops[j],q=light(p.lamps,p.shade);
   const battery=v.battery-q.charge,spill=v.spill+q.spill,cash=v.cash-q.cost;
   const reason=!p.found?'Identify the trail first.':p.lamps[d.hide]?'Switch off the lamp beside the tracks.':
     q.lux<d.need?'The path needs '+(d.need-q.lux)+' more light.':
     p.shade&&!q.spill?'Remove the hood. Only white lamps need it.':
     cash<0?'Remove the hood to stay within budget.':
     battery<[5,3,0][j]?'Save charge for the rest of the patrol.':
     spill>4?'Too much spill. Use amber or fit a hood.':
     spill+2*(2-j)-Math.min(2-j,Math.floor(cash/15))>4?'Leave more darkness for the next patrol.':'';
   return {...q,battery,spill,cash,reason};
 }
 function read(p){
   const b=p.base,range=(v,a,z)=>Number.isSafeInteger(v)&&v>=a&&v<=z,check=x=>{if(!x)throw Error('Invalid night patrol')};
   check(typeof p.active==='boolean'&&range(b.cash,0,Number.MAX_SAFE_INTEGER)&&range(b.health,75,100)&&
     [13,17].includes(b.capacity)&&range(b.tank,3,b.capacity)&&range(b.habitat,6,12)&&b.habitat%2===0&&
     [b.installed,b.covered].every(x=>typeof x==='boolean'));
   const {stage,log,u}=p;
   check(Array.isArray(log)&&log.length<=3&&['track','watch','report'].includes(stage)&&
     (stage==='report'?log.length>0:log.length<3)&&Number.isFinite(u)&&u>=0&&u<1&&(stage==='watch'||u===0));
   const v={cash:b.cash,battery:8,spill:0,misses:0};
   function validate(o){
     check(Array.isArray(o.lamps)&&o.lamps.length===3&&o.lamps.every(n=>range(n,0,2))&&
       typeof o.found==='boolean'&&typeof o.shade==='boolean'&&range(o.tries,0,99));
     if(!o.found)check(!o.lamps.some(Boolean)&&!o.shade);
   }
   function apply(o,i){
     validate(o);const q=quote(i,v,o);check(!q.reason);
     Object.assign(v,{cash:q.cash,battery:q.battery,spill:q.spill,misses:v.misses+o.tries});
   }
   log.forEach(apply);validate(p);
   if(stage==='watch')apply(p,log.length);
   if(stage==='report')check(!p.found&&!p.tries);
   return v;
 }
 return {stops,draft,fresh,read,quote,light};
})();
if(typeof module!=='undefined')module.exports=NightRules;
