// Shared tyre model and race-distance planning. No career data is written.
window.RaceStrategy=(()=>{
 const tyres={
   soft:{name:'Soft',wear:1.64,grip:1.16,rain:.73,pace:1.046,wetPace:.924},
   medium:{name:'Medium',wear:1,grip:1,rain:1,pace:1,wetPace:1},
   hard:{name:'Hard',wear:.63,grip:.95,rain:.83,pace:.983,wetPace:.952},
   wet:{name:'Wet',wear:1.42,grip:.92,rain:1.32,pace:.954,wetPace:1.052}
 };
 function rate(key,rain=0){
   const t=tyres[key]||tyres.medium,w=Math.max(0,Math.min(1,rain));
   return {grip:t.grip+(t.rain-t.grip)*w,pace:t.pace+(t.wetPace-t.pace)*w,wear:t.wear*(key==='wet'?1-.48*w:1)};
 }
 const windows={soft:[74,98],medium:[76,104],hard:[82,112],wet:[48,78]};
 function thermal(key,celsius,dt,speed,wet,slip,brake,boost){
   const [low,high]=windows[key]||windows.medium;
   const load=Math.min(1.4,speed/56),cold=key==='wet'?42:55;
   const target=28+load*(key==='wet'?83:72)+slip*44+brake*26+boost*24-wet*(key==='wet'?45:26);
   const tau=key==='soft'?4:key==='hard'?8:5.7;
   const temp=Math.max(22,Math.min(155,target+((celsius??cold)-target)*Math.exp(-dt/tau)));
   const under=Math.min(1,Math.max(0,(low-temp)/43)),over=Math.min(1,Math.max(0,(temp-high)/32));
   return {temp,grip:1-.17*under-.24*over,wear:1+over*.83,pace:1-.035*under-.06*over,
     label:temp<low?'COLD':temp>high?'HOT':'OPTIMAL'};
 }
 function trafficPose(o){
   const run=o.x*o.dir;
   if(!o.turn)return {x:o.x,advance:0,yaw:-90*o.dir};
   const distance=run+9.85,a=Math.min(Math.PI/2,Math.max(0,distance/5.5));
   if(distance<=0)return {x:o.x,advance:0,yaw:-90*o.dir};
   return {x:o.dir*(-9.85+5.5*Math.sin(a)),advance:5.5*(1-Math.cos(a))+Math.max(0,distance-5.5*Math.PI/2),yaw:o.dir*(a*180/Math.PI-90)};
 }
 function signal(o,dt,d,speed,rivals){
   const remaining=o.at-d;
   if(o.x==null){o.x=-11.8*o.dir;o.elapsed=0;o.phase='amber'}
   o.elapsed=(o.elapsed||0)+dt;
   if(!o.speed&&!o.held){
     const eta=remaining/Math.max(1,speed*.92);
     const busy=rivals.some(v=>v.progress>o.at-31&&v.progress<o.at+9);
     if(eta<1.17||remaining<48)o.held=true;
     else if(o.elapsed>=.42&&!busy){
       o.speed=Math.max(6,Math.min(19,(o.turn?10:14)/Math.max(1,eta-.12)));
     }
   }
   if(o.speed)o.x+=o.speed*dt*o.dir;
   const pose=trafficPose(o);
   const clear=o.held||pose.advance>6||o.x*o.dir>9;
   o.phase=clear?'green':o.speed?'red':'amber';
   return pose;
 }

 function pick(style,left,rain){
   if(rain>.64)return 'wet';
   if(style==='attack'&&left<6000||left<1750&&style!=='clean')return 'soft';
   return left>4450&&style!=='air'?'hard':'medium';
 }
 function decide(car,left,rain,gap){
   if(left<530)return false;
   const dry=car.compound!=='wet',mismatch=dry?rain>.83:rain<.15;
   const stress=car.personality?.style==='attack'?1.35:1;
   const projected=car.tyre-left*.015*stress*rate(car.compound,rain).wear;
   return car.tyre<22||projected<8&&car.tyre<54+(gap>75?9:0)||mismatch&&left>1480&&car.tyre<62;
 }
 function crossings(len,events,pits,forks,gates){
   const out=[];
   for(let t=250;t<len-125;t+=830){
     for(let at=t;at<t+440&&at<len-100;at+=8){
       if(events.some(o=>Math.abs(at-o.at)<90)||pits.some(p=>Math.abs(at-p)<112)||
         forks.some(o=>Math.abs(at-o.at-20)<74)||gates.some(o=>o.kind!=='coin'&&Math.abs(at-o.at)<29))continue;
       out.push({at,turn:out.length%2===0,dir:out.length%2?-1:1});break;
     }
   }
   return out;
 }
 function create({state:s,playerCar,rivalCars,makeCar,collision,laneWorldX,driving,toast}){
   let pits=[],len=0,car,waiting,queue=new Map();
   function reset(length,plan){
     len=length;pits=s.pitList||[];queue.clear();
     if(car)car.enabled=false;
     s.compound=document.getElementById('compound')?.value||'medium';
     s.thermal=thermal(s.compound,null,0,0,0,0,0,0);s.nextTyre=s.compound;s.pitLock=false;
     s.crossings=s.city?crossings(len,s.events,pits,plan.junctions,plan.gates.concat(plan.exclusions||[])):[];
     if(s.city)s.city.crossings=s.crossings;
     for(const v of rivalCars)Object.assign(v,{tyre:100,thermal:null,compound:null,pitIndex:0,stops:0,stop:0,box:false,planned:false});
   }
   const reserve=d=>pits.some(p=>d>=p-45&&d<p+39);
   function rival(v,dt,target,gap){
     const d=v.progress,left=len-d,rain=s.weatherAmount||0,style=v.personality?.style;
     v.compound ||=pick(style,left,rain);
     const f=rate(v.compound,rain);
     v.thermal=thermal(v.compound,v.thermal?.temp,dt,v.rivalSpeed,rain,style==='attack'?.38:.15,0,0);
     if(!v.stop)v.tyre=Math.max(0,v.tyre-dt*v.rivalSpeed*.92*f.wear*v.thermal.wear*(style==='attack'?.022:style==='air'?.019:.015));
     const at=pits[v.pitIndex];
     if(at!=null&&d>=at-76&&!v.planned){
       v.planned=true;
       v.box=decide(v,left,rain,gap)&&(!queue.has(at)||s.raceTime>queue.get(at))&&!(s.booked&&s.serviceAt===at);
       if(v.box)queue.set(at,s.raceTime+4.8);
     }
     if(at!=null&&d>=at){
       if(v.box){
         v.stop=2.6;v.rivalSpeed=0;
         if(Math.abs(gap)<135)toast((v.personality?.name||'Rival')+' pits for tyres');
       }
       v.pitIndex++;v.planned=false;v.box=false;
     }
     if(v.stop){
       v.stop=Math.max(0,v.stop-dt);
       if(!v.stop){v.tyre=100;v.thermal=null;v.compound=pick(style,left,rain);v.stops++;}
       return 0;
     }
     const crossing=s.crossings.find(o=>o.at>d&&o.at-d<60);
     if(crossing&&crossing.phase!=='green')v.laneIndex=crossing.dir>0?2:0;
     return target*f.pace*v.thermal.pace*(1-.32*Math.max(0,40-v.tyre)/40);
   }
   function update(dt){
     const d=s.levelDistance;
     s.thermal=thermal(s.compound,s.thermal?.temp,dt,s.roadSpeed,s.weatherAmount||0,s.corner?.slip||0,Number(!!s.brakeHeld),Number(s.boostFactor>1));
     s.pitLock=!!s.serviceTime||s.booked&&s.serviceAt!=null&&s.serviceAt-d<52;
     if(s.pitLock)s.targetLaneIndex=2;
     else if(pits.some(p=>d>=p-45&&d<p+1)&&s.targetLaneIndex===2)s.targetLaneIndex=1;
     s.crossCue='';
     if(car)car.enabled=false;
     if(waiting)waiting.enabled=false;
     const o=s.crossings.find(c=>c.at>d-(c.turn?72:20)&&c.at<d+185);
     if(!o)return;
     const pose=signal(o,dt,d,s.roadSpeed,rivalCars);
     const dist=o.at+pose.advance-d;
     if(o.at>d&&o.at-d<155){
       const cue=o.phase==='green'?(o.turn&&o.speed?'GREEN · MERGE':'GREEN · CLEAR'):o.phase==='amber'?'AMBER · WATCH':o.turn?'RED · TURNING':'RED · CROSS TRAFFIC';
       s.crossCue=cue+' '+(o.dir>0?'→':'←')+' · '+Math.ceil(o.at-d)+' m';
     }
     const z0=driving.visibleZ(o.at,d);
     waiting ||=makeCar();
     const queued=Math.min(5.2,Math.max(0,11.8+o.x*o.dir));
     waiting.enabled=true;waiting.setLocalPosition(laneWorldX(1,z0)-(17-queued)*o.dir,.07,z0);
     waiting.setLocalEulerAngles(0,-90*o.dir,0);
     if(Math.abs(pose.x)>20||dist>190||dist< -15)return;
     car ||=makeCar();
     const z=driving.visibleZ(o.at+pose.advance,d),x=laneWorldX(1,z)+pose.x;
     car.enabled=true;car.setLocalPosition(x,.07,z);car.setLocalEulerAngles(0,pose.yaw,0);
     car.contactCooldown=0;
     const longitudinal=pose.advance>3?3.7:2.95,lateral=pose.advance>3?2.1:3.18;
     if(!o.hit&&Math.abs(dist)<longitudinal&&Math.abs(x-playerCar.getLocalPosition().x)<lateral&&!(s.jumpHeight>1.5)){
       if(collision(car,pose.advance>3?o.speed:0,true)!==false){o.hit=true;toast('Cross traffic · Impact')}
     }
     for(const v of rivalCars)if(Math.abs(v.progress-o.at-pose.advance)<longitudinal&&Math.abs(v.getLocalPosition().x-x)<lateral&&v.lastCross!==o&&!(v.lift>1.5)){
       v.lastCross=o;v.rivalSpeed*=.55;v.impactFactor=.6;v.tyre=Math.max(0,v.tyre-6);
     }
   }
   return {reset,update,rival,reserve,hide(){if(car)car.enabled=false;if(waiting)waiting.enabled=false}};
 }
 return {thermal,signal,trafficPose,tyres,rate,pick,decide,crossings,create};
})();
