'use strict';
const ListenRules=(()=>{
 const stops=[
   {name:'Spotted eagle-owl',time:'00:15',x:498,visitors:6,noise:6,limit:4,clue:'Two rounded hoots',fact:'Watch the owl fold its wings and turn towards the grass.'},
   {name:'Bushbaby',time:'01:20',x:1142,visitors:7,noise:8,limit:4,clue:'Three quick chirps',fact:'The long tail steadies each leap between the branches.'},
   {name:'Black-backed jackal',time:'02:40',x:824,visitors:8,noise:10,limit:3,clue:'A yelp, then a long howl',fact:'The jackal stops to listen before trotting past the water.'}
 ];
 const draft=()=>({sample:-1,found:false,tries:0,brief:false,detour:false,split:false});
 const fresh=(base,seed=Math.floor(Math.random()*6))=>({base,seed,active:true,stage:'scan',log:[],u:0,...draft()});
 // Each shift uses all three receivers once, in a saved order.
 const target=(seed,j)=>(seed+(seed<3?j:2*j))%3;
 const signature=(seed,j,receiver)=>(j+receiver-target(seed,j)+3)%3;
 function plan(j,v,o){
   const d=stops[j],radios=v.radios-Number(o.brief);
   const noise=Math.max(0,d.noise-2*o.brief-3*o.detour-2*o.split);
   const guests=d.visitors-2*o.detour-o.split;
   const reason=!o.found?'Locate the call first.':radios<0?'No radio briefings left.':
    j<2&&radios<1?'Save one briefing for the last watch.':
    noise>d.limit?'Reduce noise by '+(noise-d.limit)+' more.':'';
   return {noise,guests,radios,reason};
 }
 function read(p){
   const check=x=>{if(!x)throw Error('Invalid listening post')};
   const range=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
   const {base:b,log,stage,seed,u}=p;
   check(typeof p.active==='boolean'&&range(seed,0,5)&&range(b.cash,0,Number.MAX_SAFE_INTEGER-105)&&range(b.health,75,100)&&
    [13,17].includes(b.capacity)&&range(b.tank,3,b.capacity)&&[6,8,10,12].includes(b.habitat)&&
    range(b.spill,2,4)&&range(b.battery,0,1)&&typeof b.covered==='boolean'&&typeof b.installed==='boolean');
   check(Array.isArray(log)&&log.length<=3&&['scan','watch','report'].includes(stage)&&
     (stage==='report'?log.length>0:log.length<3)&&Number.isFinite(u)&&u>=0&&u<1&&(stage==='watch'||u===0));
   function valid(o,j){
     check(range(o.sample,-1,2)&&range(o.tries,0,99)&&[o.brief,o.detour,o.split,o.found].every(x=>typeof x==='boolean'));
     if(o.found)check(o.sample===target(seed,j));
     else check(!o.brief&&!o.detour&&!o.split);
   }
   const v={cash:b.cash,guests:0,radios:2,misses:0};
   function add(o,i){
     valid(o,i);const q=plan(i,v,o);check(!q.reason);
     v.cash+=5*q.guests;v.guests+=q.guests;v.misses+=o.tries;v.radios=q.radios;
   }
   log.forEach(add);valid(p,log.length);
   if(stage==='watch')add(p,log.length);
   if(stage==='report')check(p.sample===-1&&!p.found&&!p.tries);
   return v;
 }
 return {stops,draft,fresh,target,signature,plan,read};
})();
if(typeof module!=='undefined')module.exports=ListenRules;
