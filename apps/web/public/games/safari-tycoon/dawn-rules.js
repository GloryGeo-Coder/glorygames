'use strict';
const DawnRules=(()=>{
 const legs=[
   {name:'Caracal',spill:3,noise:1,seats:6,clear:[.79],seconds:9},
   {name:'Spotted hyena',spill:1,noise:3,seats:7,clear:[.81],seconds:10},
   {name:'Leopard family',spill:1,noise:1,seats:8,clear:[.54,.72,.97],seconds:18}
 ];
 const codes=['short · short · long','long · short · short','short · long · short'];
 const blank=()=>({light:-1,tour:-1,errors:0,early:false});
 const fresh=(base,tune=0)=>({base,tune,stage:'signal',active:true,u:0,photo:'',log:[],...blank()});
 const station=(p,j)=>(p.base.seed+(p.base.seed<3?j:2*j))%3;
 const code=(p,i)=>(i+p.tune)%3;
 const clearCount=(j,u)=>legs[j].clear.filter(x=>x<=u).length;
 function forecast(j,cells,{light,tour}){
   const leg=legs[j],cost=Number(light===1)+Number(tour===1);
   const guests=leg.seats-2*Number(light===2)-2*Number(tour===2);
   const problem=light<0?'Choose the path lighting.':tour<0?'Choose a visitor plan.':
    [3,1,0][light]>leg.spill?'Too bright. Shield the lamps or close the deck.':
    [3,1,0][tour]>leg.noise?'Too loud. Issue headsets or split the tour.':
    cost>cells?'Out of cells. Close the deck or split the tour.':'';
   return {problem,guests,cost};
 }
 function read(p){
   const {base:b,active,log,stage,u,tune}=p;
   const check=x=>{if(!x)throw Error('Invalid dawn patrol')};
   const int=(x,m)=>Number.isInteger(x)&&x>=0&&x<=m;
   check(typeof active==='boolean'&&int(tune,2)&&int(b.seed,5)&&int(b.spare,1)&&int(b.tags,3));
   check(int(b.cash,Number.MAX_SAFE_INTEGER-105)&&int(b.guests,21)&&int(b.health,100)&&b.health>=75&&
    [13,17].includes(b.capacity)&&int(b.tank,b.capacity)&&b.tank>=3&&[6,8,10,12].includes(b.habitat)&&
    typeof b.covered==='boolean'&&typeof b.installed==='boolean'&&int(b.battery,1)&&[2,3,4].includes(b.spill));
   check(Array.isArray(log)&&log.length<=3&&['signal','plan','watch','report'].includes(stage));
   check(stage==='report'?log.length>0:log.length<3);
   check(Number.isFinite(u)&&u>=0&&u<=1&&(stage==='watch'||u===0));
   check(typeof p.photo==='string'&&p.photo.length<245000&&(!p.photo||
    (/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(p.photo)&&
    ((stage==='watch'&&log.length===2&&u>=.58)||(stage==='report'&&log.length===3)))));
   const v={cash:b.cash,cells:3+b.spare,guests:0,errors:0,early:0};
   function valid(o){
     check((o.light===-1||int(o.light,2))&&(o.tour===-1||int(o.tour,2))&&int(o.errors,99)&&typeof o.early==='boolean');
   }
   function apply(o,j,complete){
     valid(o);
     const q=forecast(j,v.cells,o);
     check(!q.problem);v.cells-=q.cost;
     if(complete){v.guests+=q.guests;v.cash+=q.guests*5;v.errors+=o.errors;v.early+=Number(o.early)}
   }
   log.forEach((o,j)=>apply(o,j,true));
   valid(p);
   if(stage==='watch')apply(p,log.length,false);
   else check(!p.early);
   if(stage==='signal'||stage==='report')check(p.light===-1&&p.tour===-1);
   if(stage==='report')check(!p.errors);
   return v;
 }
 return {legs,codes,station,code,clearCount,blank,fresh,forecast,read};
})();
if(typeof module!=='undefined')module.exports=DawnRules;
