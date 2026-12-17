'use strict';
// Sunbird's actors have individual itineraries. Sample by game time so
// pausing freezes all behaviour and sampling is independent of frame rate.
const SafariMotion=(()=>{
  const {sin,PI}=Math;
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  function pick(id,n){
    let x=Math.imul(id+235,2654435761)^Math.imul(n+89,1597334677);
    x=Math.imul(x^(x>>>16),0x45d9f3b);
    x=Math.imul(x^(x>>>16),0x45d9f3b);
    return ((x^(x>>>16))>>>0)/4294967296;
  }
  // Small independent looks, tail flicks and blinks. Both onset and
  // duration vary between intervals, with a smooth return to rest.
  function gesture(id,t,interval,length){
    const v=t+interval*pick(id,-2),n=Math.floor(v/interval);
    const span=length*(.68+.32*pick(id,n*2));
    const u=(v-n*interval-(interval-span)*pick(id,n*2+1))/span;
    return ease(u*4)*ease((1-u)*4);
  }
  function itinerary(id,pace,dwell,offset,bend=0){
    const legs=[];
    let elapsed=0,last=pick(id,0)*.15;
    for(let n=0;n<32;n++){
      const end=(n%2?0:1)+(n%2?1:-1)*pick(id,n*4+1)*.38;
      const seconds=Math.abs(last-end)*pace*(.83+pick(id,n*4+2)*.38);
      const linger=dwell*(.45+pick(id,n*4+3)*1.08);
      const turn=bend?bend*(.95+.21*pick(id+47,n)):Math.min(1.25,linger*.46);
      legs.push({start:elapsed,last,end,seconds,linger:bend?linger+turn:linger,
        turn,interest:pick(id,n*4+4)});
      elapsed+=seconds+linger+(bend?turn:0);
      last=end;
    }
    // Close the long loop without changing position at the wrap.
    legs[0].last=last;
    return t=>{
      const now=(t+offset)%elapsed;
      let leg=legs[0];
      for(const item of legs){if(item.start>now)break;leg=item}
      const {last,end,seconds,linger,turn,interest}=leg;
      const q=now-leg.start,rest=q-seconds;
      const r=Math.min(1,q/seconds),ramp=Math.min(.2,.35/seconds);
      // Integrate the acceleration and braking ramps. Distance, rather
      // than the wall clock, controls foot placement.
      const f=(r<ramp?r*r/(2*ramp):r>1-ramp?1-ramp-(1-r)**2/(2*ramp):r-ramp*.5)/(1-ramp);
      const walk=Math.min(1,r/ramp,(1-r)/ramp);
      const action=linger-turn;
      const flip=ease((rest-action)/turn);
      const idle=ease(rest*3)*ease((action-rest)*3);
      if(bend){
        // Graze, look into the bend, then follow a semicircle on foot.
        // The second half of the loop is on a different depth plane.
        const dir=end>last?1:-1,angle=PI*flip;
        const fturn=(rest-action)/turn;
        const stepping=ease(fturn*5)*ease((1-fturn)*5);
        const lead=ease((rest-action+.46)/.69)*ease((turn-rest+action)/.78);
        return {u:last+(end-last)*f,dir,angle,walk,idle,interest,lead,stepping,
          straight:Math.abs(end-last)*f,initial:dir>0?0:PI};
      }
      return {u:last+(end-last)*f,walk,idle,interest,
        yaw:-PI*(end>last?flip:1-flip),pivot:sin(flip*PI)};
    };
  }
  function bendPose(plan,span,k,tall){
    const {u,dir,angle,straight,initial,walk,stepping}=plan;
    const radius=(tall?.83:.73)*k;
    const yaw=-initial-angle;
    const depth=-dir*Math.cos(angle)*radius;
    const travel=straight*span+angle*radius;
    const stride=(tall?.98:.76)*k;
    return {yaw,dx:u*span+dir*radius*sin(angle),depth,travel,
      beat:2*PI*travel/stride,step:walk+stepping};
  }
  // Staggered departures and arrivals with a short inspection stop
  // for the calf. Persist only the mission's existing crossing fraction.
  function crossing(i,progress){
    const begin=[.053,0,.098][i],end=[.951,.901,1][i];
    const v=Math.max(0,Math.min(1,(progress-begin)/(end-begin)));
    const stopped=i===2?ease((v-.34)/.044)*ease((.46-v)/.044):0;
    const loss=i===2?.076:0;
    const delay=loss*(Math.max(0,v-.34)**2-Math.max(0,v-.384)**2-Math.max(0,v-.416)**2+Math.max(0,v-.46)**2)/(.088*.076);
    const f=v===1?1:(v-delay)/(1-loss);
    const u=f+[.012,.017,.01][i]*sin(f*2*PI)*sin(f*PI);
    return {u,walk:ease(v*23)*ease((1-v)*21)*(1-stopped),stopped};
  }
  // Cubic bends measured on the ground plane. Look up arc distance so that
  // projected foreshortening doesn't make the herd accelerate through turns.
  const bankPaths=[
    [[535,703],[735,716],[775,424],[495,458]],
    [[1230,712],[892,747],[874,407],[1156,456]],
    [[914,761],[745,777],[653,494],[839,521]]
  ].map(points=>{
    const lift=sin(.32);
    function point(q){
      const r=1-q,weights=[r*r*r,3*r*r*q,3*r*q*q,q*q*q];
      const sum=j=>weights.reduce((a,w,i)=>a+w*points[i][j],0);
      const derivative=j=>[r*r,2*r*q,q*q].reduce((a,w,i)=>a+w*(points[i+1][j]-points[i][j]),0);
      const yaw=Math.atan2(-derivative(1),derivative(0)*lift);
      return {x:sum(0),y:sum(1),yaw:yaw< -PI/2?yaw+2*PI:yaw};
    }
    const lengths=[0];
    let p=point(0);
    for(let j=1;j<=160;j++){
      const n=point(j/160);
      lengths.push(lengths[j-1]+Math.hypot(n.x-p.x,(n.y-p.y)/lift));p=n;
    }
    return u=>{
      // Ease into the first stride and settle before drinking.
      const ramp=.12;
      const travel=u<ramp?u*u/(2*ramp):u>1-ramp?1-ramp-(1-u)**2/(2*ramp):u-ramp/2;
      const distance=lengths[160]*travel/(1-ramp);
      let j=1;
      while(j<160&&lengths[j]<distance)j++;
      const q=(j-1+(distance-lengths[j-1])/(lengths[j]-lengths[j-1]))/160;
      const pos=point(q);
      return {...pos,distance,lead:(point(Math.min(q+.052,1)).yaw-pos.yaw)*.52};
    };
  });
  const ranges=[itinerary(11,5.94,6.36,.92,3.49),itinerary(12,8.1,3.82,7.03,3.23),
    itinerary(13,4.98,6.12,3.72,2.99),itinerary(14,7.6,4.4,8.64,2.75),itinerary(15,3.51,7.8,8.81,2.91)];
  return {gesture,itinerary,crossing,bendPose,ranges,bankPaths};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=SafariMotion;
