'use strict';
const TourRules=(()=>{
 const routes=['River Bend','Grassland Loop'];
 const drives=[
   {requested:0,animals:15,traffic:['Impalas','Zebras']},
   {requested:1,animals:18,traffic:['Giraffes','Zebras']},
   {requested:0,animals:21,traffic:['Elephants','Elephants']}
 ];
 function initial({cash,health,tank}){
   if(!Number.isSafeInteger(cash)||cash<100||cash>Number.MAX_SAFE_INTEGER-400||!Number.isInteger(health)||health<75||health>100||
      !Number.isInteger(tank)||tank<1||tank>9)throw Error('Invalid balance');
   return {cash,health,tank,day:0,visits:[0,0],photos:0,detours:0};
 }
 function issue(v,route,detour){
   if(![0,1].includes(route)||!drives[v.day]||typeof detour!=='boolean')throw Error('Invalid tour');
   if(detour&&v.day===2)return 'The elephant family needs both roads. Switch off the engine and let the calf cross.';
   if(v.visits[route^Number(detour)]>=2)return 'The other road still needs a tour. Choose '+routes[1-route]+'.';
   return '';
 }
 function quote(v,route,detour,photo){
   const problem=issue(v,route,detour);
   if(problem||typeof photo!=='boolean'||(detour&&photo))throw Error(problem||'Invalid photo');
   const road=route^Number(detour),visits=v.visits.slice();
   const fare=80+(road===drives[v.day].requested?20:0)+(photo?15:0)-(detour?20:0);
   visits[road]++;
   return {day:v.day+1,cash:v.cash+fare,health:Math.min(100,v.health+(detour?1:3)),tank:v.tank,
     visits,photos:v.photos+Number(photo),detours:v.detours+Number(detour),fare};
 }
 const valid=image=>image===null||(typeof image==='string'&&image.length<250000&&/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(image));
 function read(p){
   if(p.auto!==undefined&&(typeof p.auto!=='boolean'||p.stage!=='watch'))throw Error('Invalid shutter');
   if(!Array.isArray(p.log)||p.log.length>3||typeof p.active!=='boolean'||!Number.isFinite(p.u)||p.u<0||p.u>=1||
     !['plan','approach','gate','watch','bypass','clear','finish','arrived'].includes(p.stage))throw Error('Invalid save');
   const v=p.log.reduce((v,e)=>{
     if(!valid(e.image))throw Error('Invalid picture');
     return quote(v,e.route,e.detour,!!e.image);
   },initial(p.base));
   if((v.day===3&&p.stage!=='arrived')||(!v.day&&p.stage==='arrived')||
     (!['approach','watch','bypass','finish'].includes(p.stage)&&p.u!==0))throw Error('Invalid stage');
   if(['plan','arrived'].includes(p.stage)){
     if(p.trip!==null)throw Error('Unexpected trip');
   }else{
     const {route,detour,image}=p.trip;
     if(issue(v,route,detour)||issue(v,route,false)||!valid(image)||(detour&&!['bypass','finish'].includes(p.stage))||
        (p.stage==='bypass'&&!detour)||(image&&(detour||!['watch','clear','finish'].includes(p.stage))))throw Error('Invalid drive');
   }
   return v;
 }
 return {routes,drives,read,issue,quote,initial};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=TourRules;
