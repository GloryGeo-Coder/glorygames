'use strict';
const DispatchRules=(()=>{
 const guides=['Naledi','Sipho'],routes=['River Bend','Grassland Loop'];
 const shifts=[
   {name:'First light',hour:6,request:[0,2],closed:[[1],[0]],clear:1,traffic:['Impalas','Zebras'],count:23,
     call:'The zebras are clear of Grassland Loop. Impalas are still on River Bend.'},
   {name:'High sun',hour:12,request:[2,0],closed:[[0],[2]],clear:0,traffic:['Giraffes','Impalas'],count:25,
     call:'The giraffes have left River Bend. Impalas are entering Grassland Loop.'},
   {name:'Last light',hour:17,request:[1,3],closed:[[0,3],[0,1]],clear:0,traffic:['Elephants','Elephants'],count:27,
     call:'The calf is past River Bend. Keep Grassland Loop closed until the family clears it.'}
 ];
 const clock=(j,i)=>String(shifts[j].hour).padStart(2,'0')+':'+String(i*15).padStart(2,'0');
 const fresh=({cash,health,tank})=>({active:true,base:{cash,health,tank},log:[],slots:[-1,-1],release:null,stage:'plan',u:0});
 const durations={out:10,pass:9,home:8};
 function conflict(j,slots){
   const d=shifts[j];
   if(slots.includes(-1))return 'Choose one time for each guide.';
   if(slots[0]===slots[1])return 'One boarding bay. Give the jeeps different departure times.';
   for(const i of [0,1])if(d.closed[i].includes(slots[i]))return d.traffic[i]+' need '+routes[i]+' at '+clock(j,slots[i])+'. Move '+guides[i]+' to another time.';
   return '';
 }
 const validSlots=(slots,min)=>Array.isArray(slots)&&slots.length===2&&[0,1].every(i=>Number.isInteger(slots[i])&&slots[i]>=min&&slots[i]<4);
 const onTime=(j,slots)=>slots.filter((slot,i)=>slot===shifts[j].request[i]).length;
 function fare(j,{slots,release}){
   if(!shifts[j]||!validSlots(slots,0)||conflict(j,slots)||![2,shifts[j].clear].includes(release))throw Error('Invalid shift');
   return 160+15*onTime(j,slots)+(release===2?0:20);
 }
 function read(p){
   const {active,base,log,slots,release,stage,u}=p;
   const {cash,health,tank}=base;
   if(typeof active!=='boolean'||!Number.isSafeInteger(cash)||cash<100||cash>Number.MAX_SAFE_INTEGER-630||
     !Number.isInteger(health)||health<75||health>100||!Number.isInteger(tank)||tank<1||tank>9||
     !Array.isArray(log)||log.length>3||!['plan','out','radio','pass','home','arrived'].includes(stage)||
     !Number.isFinite(u)||u<0||u>=1||(!Object.hasOwn(durations,stage)&&u!==0))throw Error('Invalid shift save');
   const j=log.length;
   if((j===3&&stage!=='arrived')||(!j&&stage==='arrived')||!validSlots(slots,-1)||
      (stage==='arrived'&&slots.some(s=>s!==-1))||
      (!['arrived','plan'].includes(stage)&&conflict(j,slots))||
      (['pass','home'].includes(stage)?![2,shifts[j].clear].includes(release):release!==null))throw Error('Invalid dispatch');
   const fares=log.map((entry,i)=>fare(i,entry));
   return {cash:cash+fares.reduce((a,b)=>a+b,0),health:Math.min(100,health+j),tank,fares,
     requests:log.reduce((n,e,i)=>n+onTime(i,e.slots),0),priority:log.filter(e=>e.release!==2).length};
 }
 return {fresh,shifts,guides,routes,clock,conflict,durations,read,fare,onTime};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=DispatchRules;
