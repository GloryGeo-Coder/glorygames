'use strict';
const TrapRules=(()=>{
 const sites=['Windmill','Reed bed','Lodge'];
 const posts=[467,1136,812];
 const animals=[
   {name:'Caracal',height:0,clue:'Small paw prints under a low branch',mark:'ear flick',hint:'Look for long black ear tufts and a plain coat.'},
   {name:'Spotted hyena',height:1,clue:'Tall shoulder rub and deep claw prints',mark:'sniff',hint:'Look for a sloping back, rounded ears and dark spots.'},
   {name:'Leopard',height:1,clue:'High scratch marks and broad cat prints',mark:'crouch',hint:'Look for ring-shaped rosettes and a long curling tail.'}
 ];
 const trails=['towards the turning sails','down to the water’s edge','towards the veranda lights'];
 const draft=()=>({site:-1,height:-1,tag:false,wrong:0,photo:''});
 const fresh=(base,seed=Math.floor(Math.random()*6))=>({base,seed,stage:'plan',log:[],active:true,u:0,...draft()});
 const route=(seed,j)=>(seed+(seed<3?j:2*j))%3;
 const clock=(j,u=0)=>{
   const minutes=180+j*50+Math.floor(u*50);
   return String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
 };
 const windowOpen=u=>u>=.41&&u<.71;
 function plan(seed,j,charge,o){
   const cost=o.height===2?2:1,left=charge-cost;
   const reason=o.site===-1?'Choose a camera site.':o.site!==route(seed,j)?'Check the direction of the tracks.':
    o.height===-1?'Set the beam height.':left<2-j?'Keep one cell per remaining watch.':
    o.height!==2&&o.height!==animals[j].height?'The beam would miss these tracks.':'';
   return {reason,left};
 }
 function read(p){
   const {stage,log,u,seed,base:b}=p;
   const check=x=>{if(!x)throw Error('Invalid camera survey')};
   const range=(x,a,z)=>Number.isSafeInteger(x)&&x>=a&&x<=z;
   check(typeof p.active==='boolean'&&range(seed,0,5)&&range(b.cash,0,Number.MAX_SAFE_INTEGER)&&
    range(b.health,75,100)&&[13,17].includes(b.capacity)&&range(b.tank,3,b.capacity)&&[6,8,10,12].includes(b.habitat)&&
    range(b.spill,2,4)&&range(b.battery,0,1)&&typeof b.covered==='boolean'&&typeof b.installed==='boolean'&&range(b.guests,0,21));
   check(Array.isArray(log)&&log.length<=3&&['plan','watch','review','report'].includes(stage)&&
    (stage==='report'?log.length>0:log.length<3)&&Number.isFinite(u)&&u>=0&&u<1&&(stage==='watch'||u===0));
   const v={charge:4,tags:0,misses:0};
   function valid(o){
     check(range(o.site,-1,2)&&range(o.height,-1,2)&&typeof o.tag==='boolean'&&range(o.wrong,0,99));
     check(typeof o.photo==='string'&&o.photo.length<150000&&(!o.photo||/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(o.photo)));
   }
   function apply(o,i){
     valid(o);const q=plan(seed,i,v.charge,o);check(!q.reason);v.charge=q.left;
     v.tags+=Number(o.tag);v.misses+=o.wrong;
   }
   log.forEach(apply);valid(p);
   if(stage==='watch'||stage==='review')apply(p,log.length);
   else check(!p.photo&&!p.tag&&!p.wrong);
   if(stage==='watch')check(!p.wrong&&(!p.tag||u>=.41)&&(!p.photo||u>=.48));
   if(stage==='report')check(p.site===-1&&p.height===-1);
   return v;
 }
 return {sites,posts,animals,trails,clock,windowOpen,route,draft,fresh,plan,read};
})();
if(typeof module!=='undefined')module.exports=TrapRules;
