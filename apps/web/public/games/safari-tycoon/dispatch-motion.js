'use strict';
const DispatchMotion=(()=>{
 const paths=typeof module!=='undefined'&&module.exports?require('./tour-motion'):TourMotion;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const windowAt=(x,a,b)=>clamp((x-a)/(b-a));
 const smooth=x=>x*x*(3-2*x);
 // The checkpoint stores one clock. Reconstruct every vehicle, gait and
 // crossing from that clock even if a tab closes during the radio handover.
 function view(p){
   const {stage,u,log}=p,arrived=stage==='arrived',shift=log.length-Number(arrived);
   const {slots,release}=arrived?log[shift]:p;
   const out=stage==='plan'?0:stage==='out'?u:1;
   const pass=stage==='pass'?u:stage==='home'||arrived?1:0;
   const home=stage==='home'?u:arrived?1:0;
   const cars=slots.map((slot,i)=>{
     const start=slot*.13;
     const depart=smooth(windowAt(out,start,start+.58));
     const finish=release===i?smooth(pass):smooth(release===2?windowAt(home,i*.19,.81+i*.19):home);
     const x=169+229*depart+989*finish;
     return {x,y:i?644:439,yaw:0,k:i?56:43,distance:x-169,stage:(depart>0&&depart<1)||(finish>0&&finish<1)?'approach':'gate'};
   });
   const easeTail=q=>q<.82?q/.91:1-(1-q)*(1-q)/.3276;
   const progress=(a,b)=>easeTail(out)*a+(1-easeTail(1-pass))*b;
   return {tour:true,dispatch:true,day:2,route:1,shift,stage,out,pass,home,cars,release,traffic:'Dispatch',
     impala:shift===0?progress(.42,.58):shift===1?progress(.38,.62):null,
     zebra:shift===0?windowAt(out,0,.91):shift===2?windowAt(out,0,.54):null,
     giraffe:shift===1?windowAt(out,0,.96):shift===2?windowAt(out,.02,.55):null,
     family:shift===2?.755*easeTail(windowAt(out,.21,1))+.245*(1-easeTail(1-pass)):null};
 }
 function pose(g,type,i){
   if(g[type]===null)return null;
   const traffic={impala:'Impalas',zebra:'Zebras',giraffe:'Giraffes',family:'Elephants'}[type];
   const route=Number(type==='zebra'||(type==='impala'&&g.shift===1));
   const a=paths.crossing({traffic,route,crossing:g[type]},i);
   // Two smaller groups use the near clearing before the elephants arrive.
   if(g.shift===2&&type!=='family'){
     a.x=type==='giraffe'?a.x*.64-80+i*78:478+(a.x-840)*.48+[-18,13,55][i];
     a.k*=type==='giraffe'?.83:.66;
   }
   if(type==='family')a.x+=[-25,-40,46][i];
   else if(g.shift!==2&&type!=='giraffe')a.x+=[-100,-112,33][i];
   // Brake into the radio pause, settle the feet and ease back into the stride.
   if(type==='impala'||type==='family'){
     const weight=clamp((1-g.out+g.pass)*9);
     a.step*=weight;a.stepping*=weight;a.lead*=weight;a.idle=1-a.step;
   }
   return a;
 }
 return {view,pose};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=DispatchMotion;
