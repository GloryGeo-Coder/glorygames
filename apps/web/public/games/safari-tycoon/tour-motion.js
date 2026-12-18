'use strict';
const TourMotion=(()=>{
 const clamp=x=>Math.min(1,Math.max(x,0));
 const ease=x=>x*x*(3-2*x);
 const {sin,cos,PI}=Math;
 const angle=sin(.234);
 // Track the same bend for the tyre marks, wheel travel and the driver's heading.
 function link(route,u){
   const y=route?645:439,dy=route?-206:206;
   const f=u*u*u*(10+u*(-15+6*u));
   return {x:495+385*u,y:y+dy*f,yaw:-Math.atan2(dy*30*u*u*(1-u)*(1-u),385*angle)};
 }
 function arc(path){
   const d=[0];
   let last=path(0);
   for(let i=1;i<=100;i++){
     const a=path(i/100);
     d.push(d[i-1]+Math.hypot(a.x-last.x,(a.y-last.y)/angle));last=a;
   }
   return u=>{
     const i=Math.min(99,Math.floor(u*100));
     return d[i]+(u*100-i)*(d[i+1]-d[i]);
   };
 }
 const travel=arc(u=>link(0,u));
 function vehicle(stage,u,route,detour){
   detour=detour&&['bypass','finish','arrived'].includes(stage);
   const f=ease(u);
   let {x,y,yaw}=link(route,detour?(stage==='bypass'?f:1):0);
   let distance=315+(detour?travel(stage==='bypass'?f:1):0);
   if(stage==='plan'||stage==='approach'){distance=stage==='plan'?0:315*f;x=180+distance}
   if(stage==='finish'||stage==='arrived'){
     const dx=(1400-x)*(stage==='finish'?f:1);x+=dx;distance+=dx;
   }
   return {x,y,k:43+(y-439)*.074,yaw,distance};
 }
 const paths=new Map();
 function crossing(g,j){
   const family=g.traffic==='Elephants',tall=g.traffic==='Giraffes',lower=g.route===1&&!family;
   const dir=j===1?-1:1;
   const reach=family?468:lower?227:217;
   const origin=lower?539:321;
   const k=family?[48,44,30][j]:tall?47-j*3:(lower?62:51)-j*4;
   // The calf starts last. All four feet are off the roadway before restart.
   const f=clamp((g.crossing-[0,.115,.237][j])/[.817,.86,.763][j]);
   // Short acceleration and braking ramps keep the herd walking between banks.
   const ramp=q=>q<.18?q*q/.36:q>.82?.82-(1-q)*(1-q)/.36:q-.09;
   const u=clamp(ramp(f)/.82),theta=u*PI;
   const x0=(tall?[970,1320]:[879,1286,1346])[j];
   const span=[109,88,108][j];
   const path=q=>({x:x0+dir*span*q, y:origin+reach*ease(q)+[0,14,-8][j]});
   const key=reach+'-'+j;
   if(!paths.has(key))paths.set(key,arc(path));
   const {x,y:ground}=path(u),distance=paths.get(key)(u);
   const yaw=-Math.atan2(reach*6*u*(1-u),dir*span*angle);
   const step=clamp(sin(f*PI)*2.8);
   const beat=distance*PI/(k*(tall?1.1:.83))+j*2.17;
   return {x,ground,k,yaw,distance,depth:(ground-500)*1.65,beat,step,
     stepping:step*sin(theta)*.15,lead:dir*.35*cos(theta)*step,idle:1-step,interest:.1};
 }
 return {vehicle,crossing,link};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=TourMotion;
