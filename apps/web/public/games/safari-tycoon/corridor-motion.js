'use strict';
// The two approaches meet with an eastward tangent. No animal changes
// position or heading when the player decides on an exit at the fork.
const TrailMotion=(()=>{
 const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
 const tilt=Math.sin(.234);
 function curve(x,side){
   const s=x<800?(800-x)/315:(x-800)/372;
   return {y:472+(side?103:-91)*ease(s)};
 }
 const sizes=[[65,57,47],[55,49],[61,56,40]];
 const cache=new Map();
 function build(type,j,entry,exit,second){
   const gap=[0,176,311][j]*(type===2?.81:1);
   const waiting=407-gap,fork=800-gap;
   const a=second?fork:waiting,b=second?1470-gap:fork;
   function height(x){
     if(x>=800)return curve(x,exit).y;
     const phase=Math.max(0,(x-waiting)/(800-waiting));
     // The leader cuts the inside corner, followers join from further west.
     return 472+(entry?1:-1)*[56,83,99][j]*Math.sin(Math.PI*phase)**2;
   }
   // Sample along the ground plane so the gait stays tied to distance
   // through the bend. Filter the tangent over the length of the torso.
   const path=[];
   let dist=0;
   for(let n=0;n<=128;n++){
     const x=a+(b-a)*n/128,y=height(x)+[0,13,-9][j];
     if(n)dist+=Math.hypot(x-path[n-1].x,(y-path[n-1].y)/tilt);
     path.push({x,y,dist,yaw:0});
   }
   for(let n=0;n<=128;n++){
     const left=path[Math.max(0,n-18)],right=path[Math.min(128,n+18)];
     let angle=-Math.atan2(right.y-left.y,(right.x-left.x)*tilt);
     if(!second)angle*=ease(n/22);
     if(j===0)angle*=ease((second?n:128-n)/17);
     if(j>0){
       const fixed=-Math.atan2(height(fork+62)-height(fork-62),124*tilt);
       angle+=(fixed-angle)*(1-ease((second?n:128-n)/21));
     }
     path[n].yaw=angle;
   }
   return path;
 }
 function pose(g,type,j){
   const second=g.u>=1,phase=g.u-(second?1:0);
   const delay=[.006,.075,.124][j],q=Math.max(0,Math.min(1,(phase-delay)/(.985-delay)));
   const entry=g.entry||0,exit=g.exit||0;
   const key=(((type*3+j)*2+entry)*2+exit)*2+Number(second);
   if(!cache.has(key))cache.set(key,build(type,j,entry,exit,second));
   const path=cache.get(key),k=sizes[type][j];
   const r=.19,progress=(q<r?q*q/(2*r):q>1-r?1-r-(1-q)**2/(2*r):q-r/2)/(1-r);
   const dist=progress*path[128].dist;
   let lo=0,hi=128;
   while(hi-lo>1){const m=(lo+hi)>>1;if(path[m].dist<dist)lo=m;else hi=m}
   const left=path[lo],right=path[hi],f=(dist-left.dist)/(right.dist-left.dist);
   const interp=k=>left[k]+(right[k]-left[k])*f;
   const ground=interp('y'),yaw=interp('yaw'),step=ease(q/r)*ease((1-q)/r);
   const lead=(path[Math.min(128,hi+6)].yaw-yaw)*step;
   return {x:interp('x'),ground,k,yaw,step,lead,stepping:Math.min(1,Math.abs(lead)),
     depth:(ground-500)*1.6,idle:1-step,interest:g.u===2?.8:0,
     beat:dist*2*Math.PI/(k*[1.14,1.42,1.09][type])+j*.8};
 }
 return {pose,curve};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=TrailMotion;
