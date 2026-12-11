import {festivalStage} from "./festival-stage.mjs";
import {hillside, sail, wovenTrim} from "./umlazi-glide-art.mjs";
import {pipes,beatLength} from "./wind-organ.mjs";
const {PI,cos,sin}=Math;
const ink=0x193546, copper=0xb9673b, gold=0xfbc45b, pale=0xffefca, mint=0x64fed1, rose=0xf27292;
export function windOrganScene(canvas,existing) {
  const {engine,scene,sky,cam,s,sign,root,hero}=festivalStage(canvas,existing,true,"umlazi-vista.webp");
  const {joint:J,box:b,tube:T,ball:B,gem:G,panel}=s,D=BABYLON,motion=[];
  hillside(D,scene,root,s,motion,21);scene.fogEnd=68;
  function bar(o,c,ax,ay,bx,by,z,w){
    b(o,c,(ax+bx)/2,(ay+by)/2,z,Math.hypot(bx-ax,by-ay),w,w,Math.atan2(by-ay,bx-ax));
  }
  function ring(o,c,r,z,w,n=16){
    for(let j=0;j<n;j++){
      const a=2*PI*j/n,h=2*PI*(j+1)/n;
      bar(o,c,r*cos(a),r*sin(a),r*cos(h),r*sin(h),z,w);
    }
  }
  for(let x=-3;x<51;x+=3){
    b(root,ink,x,-4,1,3.06,7.92,4.8);
    panel(root,"brick.webp",x,-2.2,-1.43,3.05,4.35);
    panel(root,"wood.webp",x,.015,0,3.04,2.74,PI/2);
    b(root,copper,x,-.14,-1.46,3.07,.2,.15);
    b(root,gold,x,1.09,2.24,3.15,.09,.09);T(root,ink,x, .55,2.24,.095,1.12,.095);
  }
  for(const [i,p] of pipes.entries()){
    const base=J(root,p.mouth,0,0);
    T(base,ink,0,.03,0,3.64,.12,2.15);
    for(let k=-4;k<=4;k++)b(base,copper,k*.34,.12,0,.14,.09,1.84);
    // Each mouth has a flared bell, folded bellows, a spinning grille and an open jet.
    const blower=J(base,-1.05,.3,1.37);
    for(let k=0;k<5;k++)T(blower,k%2?ink:p.colour,0,k*.16,0,1.1+k*.14,.19,.85+k*.10);
    T(blower,gold,0,.81,0,1.88,.18,1.5);
    T(blower,ink,0,.92,0,1.54,.08,1.21);
    const grille=J(blower,0,.98,0);
    for(let j=0;j<5;j++){const blade=J(grille);blade.rotation.y=2*PI*j/5;b(blade,gold,.3,0,0,.53,.065,.12)}
    const arrows=Array.from({length:12},(_,k)=>{
      const arrow=J(base);
      for(const side of [-1,1])bar(arrow,i===2?gold:mint,side*.2,-.16,0,0,0,.066);
      return arrow;
    });
    sign(base,p.name.toUpperCase(),0,1.7,2.2,2.3,.49);
    const v=J(root,p.valve,p.height,0);
    b(v,ink,0,-.22,.22,3.24,.4,2.95);panel(v,"wood.webp",0,0,0,3.22,2.59,PI/2);
    b(v,gold,0,-.15,-1.3,3.28,.15,.12);
    for(const side of [-1,1]){
      b(v,copper,side*1.28,-p.height*.52,1.21,.21,p.height,.27);
      bar(v,gold,side*1.28,-1.66,0,-.24,1.22,.16);
    }
    const body=J(v,0,.06,1.3);
    b(body,p.colour,0,.91,0,3.19,1.81,.79);
    for(const y of [.14,1.64])b(body,copper,0,y,-.42,3.20,.13,.11);
    for(const side of [-1,1]){
      b(body,gold,side*1.45,.94,-.46,.094,1.55,.083);
      G(body,pale,side*1.19,.98,-.47,.19,.31,.08);
      for(let j=0;j<3;j++)b(body,ink,side*.93,.52+j*.19,-.46,.43,.059,.06);
    }
    const keys=J(body,0,.32,-.57); keys.rotation.x=-.28;
    for(let k=0;k<13;k++){
      b(keys,pale,(k-6)*.194,0,0,.181,.09,.37);
      if(![2,6].includes(k%7)&&k<12)b(keys,ink,(k-5.5)*.194,.07,.055,.094,.08,.23);
    }
    const tubes=[];
    for(let k=-2;k<=2;k++){
      const height=3.15+(2-Math.abs(k))*1.02+i*.16,pipe=J(body,k*.57,0,0);
      T(pipe,p.colour,0,height/2,0,.51,height,.51);
      for(const y of [.36,height*.65,height-.35])T(pipe,copper,0,y,0,.565,.13,.565);
      T(pipe,gold,0,height,0,.70,.18,.70);T(pipe,ink,0,height+.1,0,.53,.025,.53);
      const opening=J(pipe,0,height-.45,-.267);
      b(opening,ink,0,0,0,.27,.27,.052);b(opening,gold,0,-.11,-.03,.26,.05,.055);
      tubes.push(pipe);
    }
    const valve=J(body,.70,1.13,-.70);
    ring(valve,gold,.52,0,.10);
    for(let k=0;k<3;k++){const spoke=J(valve);spoke.rotation.z=k*PI/3;b(spoke,copper,0,0,0,1.03,.08,.1)}
    const echo=J(valve,0,0,-.04);
    ring(echo,mint,.61,0,.046);
    const meter=J(body,0,2.29,-.63);
    const restLamp=J(meter);sign(restLamp,"REST",0,.49,0,1.72,.48,"#93ffd5");
    const singing=J(meter);sign(singing,"LISTEN",0,.49,0,1.72,.48);
    const complete=J(meter);sign(complete,"TUNED",0,.49,0,1.72,.48,"#93ffd5");
    const lights=[];
    b(meter,ink,0,0,.08,2.69,.42,.16);
    for(let k=0;k<8;k++){
      const restBeat=k===[2,4,6][i];
      const lamp=J(meter,(k-3.5)*.31,0,0);
      B(lamp,restBeat?mint:gold,0,0,0,.22,.22,.13);
      if(restBeat)ring(lamp,pale,.17,-.04,.031,8);
      lights.push(lamp);
    }
    const player=s.person(base,2.65,0,1.68,i+1);
    motion.push((g,t)=>{
      const done=!!(g.a.tuned & (1<<i)),down=i===2 && g.suction;
      const active=g.rail===i,rest=active && g.rest;
      if(t && grille.last)grille.rotation.y+=(t-grille.last)*(down?-5:6)*(done?.3:1);
      grille.last=t;
      arrows.forEach((arrow,k)=>{
        const f=(k/12+t*.53)%1;
        arrow.position.set(.78*sin(k*2.6+f*(i+1)),.38+(down?1-f:f)*(p.height+2.16),.51+.32*cos(k));
        arrow.rotation.z=down?PI:0;arrow.scaling.setAll(.67+.37*sin(PI*f));
      });
      tubes.forEach((tube,k)=>tube.scaling.y=1+(rest||done?0:.029*sin(t*2*PI/beatLength+k)));
      valve.rotation.z=done?1.43:rest?0:.09*sin(t*4);
      echo.setEnabled(active && g.pulseAge>0);
      echo.scaling.setAll(1+(1-g.pulseAge/.34)*1.1);
      singing.setEnabled(!done&&!rest);restLamp.setEnabled(!done&&rest);complete.setEnabled(done);
      lights.forEach((o,k)=>o.scaling.setAll(k===Math.floor(g.phase)?1.32:.53));
      player.animate(t/(2*beatLength),done?"dance":"point",1);
    });
  }
  const troupe=J(root);
  const flautist=s.person(troupe,-1.16,0,.74,2), amahle=s.person(troupe,1.27,0,.87,3);
  T(flautist.head,gold,.46,-.1,-.31,.066,1.09,.066,1.57);
  for(let j=0;j<5;j++)B(flautist.head,ink,.28+j*.12,-.1,-.35,.047,.045,.028);
  const wing=J(root), cloth=J(wing,0,2.73,0);
  cloth.rotation.x=-.62;const wings=[-1,1].map(side=>{
    T(wing,gold,side*.53,2.04,0,.05,1.78,.05,-side*.57);
    return sail(D,scene,J,cloth,side,1.82,1.49,true);
  });wovenTrim(s,cloth);
  const shadow=J(root);s.shadow(shadow,0,0,0,1.28,.58);s.flush();
  let cx,cy;
  return {engine,scene,render(g,dt,reduced){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const scale=Math.min(devicePixelRatio,1.5,1600/w);engine.setSize(Math.round(w*scale),Math.round(h*scale));
    const t=reduced?0:g.t,tx=g.rail>=0?pipes[g.rail].valve:g.x+2.1,ty=2.65+g.y*.82;
    const mix=reduced||cx==null||Math.abs(tx-cx)>8?1:1-Math.exp(-12*dt);
    cx=cx==null?tx:cx+(tx-cx)*mix;cy=cy==null?ty:cy+(ty-cy)*mix;
    cam.position.set(cx,cy+3.75,-13);cam.setTarget(new D.Vector3(cx,cy,0));
    cam.fov=2*Math.atan(Math.max(16.6,11.5*w/h)/27);
    sky.texture.uScale=Math.min(.98,w/h/3);sky.texture.uOffset=(1-sky.texture.uScale)*cx/72;
    motion.forEach(f=>f(g,t));
    troupe.setEnabled(g.won);troupe.position.set(pipes[g.lane].valve,g.y,0);
    flautist.animate(t/(2*beatLength),"flute",0);amahle.animate(t/(2*beatLength),"dance",-1);
    wing.position.set(g.x,g.y,0);wing.setEnabled(g.gliding);wings.forEach(f=>f(t,true));
    shadow.setEnabled(g.on);shadow.position.set(g.x,g.y+.06,0);hero.animate(g,g.t);scene.render();
  }};
}
