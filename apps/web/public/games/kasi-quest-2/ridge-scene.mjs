import {festivalStage} from "./festival-stage.mjs";
import {hillside, sail, wovenTrim} from "./umlazi-glide-art.mjs";
import {ridgeBeat, rimX, rimY, valveX} from "./ridge.mjs";
const {PI, sin, cos} = Math;
const brass=0xf8b740, iron=0x264356, copper=0xb45f34, ivory=0xffecd2, water=0x54dce5, green=0x57e6a2, red=0xf56250;
export function ridgeScene(canvas, existing) {
  const {engine,scene,sky,cam,s,sign,root,hero}=festivalStage(canvas,existing,true,"umlazi-vista.webp");
  const {joint:J,box:b,tube:T,ball:B,gem:G,panel}=s;
  const D=BABYLON, motion=[];
  hillside(D,scene,root,s,motion,21);
  scene.fogEnd=69;
  function rail(parent,color,x1,y1,x2,y2,z,thickness){
    b(parent,color,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1),thickness,thickness,Math.atan2(y2-y1,x2-x1));
  }
  function ring(parent,r,color,width,z=0,segments=24){
    for(let j=0;j<segments;j++){
      const a=j*2*PI/segments, c=(j+1)*2*PI/segments;
      rail(parent,color,cos(a)*r,sin(a)*r,cos(c)*r,sin(c)*r,z,width);
    }
  }
  function wheel(parent,r,blades) {
    const rotor=J(parent);
    for(const z of [-.27,.27])ring(rotor,r,brass,r*.084,z);
    for(let j=0;j<blades;j++){
      const spoke=J(rotor);spoke.rotation.z=j*2*PI/blades;
      b(spoke,copper,0,r*.5,0,r*.09,r,.43);
      b(spoke,j%2?iron:copper,0,r*.92,0,r*.36,r*.16,.85,.15);
      B(spoke,ivory,0,r*.84,-.29,r*.09,r*.09,.09);
    }
    B(rotor,brass,0,0,-.16,r*.48,r*.48,.73);
    return rotor;
  }
  for(let i=0;i<4;i++){
    const x=rimX[i], y=rimY[i], tower=J(root,x,y,0);
    const left=-3.3,right=i===3?14.4:3.3,w=right-left,mid=(left+right)/2;
    b(tower,iron,mid,-7,.85,w,13.94,4.5);
    for(let j=0;j<Math.ceil(w/4);j++){
      const n=Math.ceil(w/4), section=w/n;
      panel(tower,"brick.webp",left+(j+.5)*section,-3.1,-1.42,section,6.2);
      panel(tower,"wood.webp",left+(j+.5)*section,.01,-.1,section,2.57,PI/2);
    }
    b(tower,brass,mid,-.12,-1.45,w,.22,.12);
    for(let n=0;n<3;n++)T(tower,n%2?iron:brass,0,.03+n*.012,0,2.12-n*.45,.018,2.12-n*.45);
    if(i===3)continue;
    const roof=J(tower,-1.1,0,2);
    b(roof,copper,0,2.5,.3,3.7,.14,2.28,0,-.22);
    for(let k=-6;k<=6;k++)b(roof,brass,k*.27,2.58,.3,.044,.06,2.26,0,-.22);
    for(const side of [-1,1])b(roof,iron,side*1.52,1.24,.27,.12,2.5,.13);
    const end=1.88;
    rail(roof,iron,-1.85,2.36,end,2.18,-.85,.22);
    b(roof,copper,end,1.46,-.85,.26,1.54,.27);
    const lever=J(roof,end,.89,-1.11);
    b(lever,iron,0,.24,0,.09,.58,.1);B(lever,brass,0,.53,-.01,.24,.24,.21);
    sign(roof,"GUTTER "+(i+1),-.09,1.85,-.91,2.12,.51);
    const stream=J(roof,end,.01,-.85);
    for(let k=0;k<5;k++){
      const drop=J(stream,(k%2)*.07,0,0);
      B(drop,water,0,0,0,.08,.19,.085);
      motion.push((g,t)=>drop.position.y=.69*(1-(t*2+k/5)%1));
    }
    const turbine=J(tower,2.13,-.76,-1.56), fan=wheel(turbine,.94,7);
    const vane=J(tower,2.5,1.12,.44);
    for(const side of [-1,1])rail(vane,ivory,side*.35,0,0,.36,-.15,.11);
    const current=J(tower,4.3,0,.36);
    for(let k=0;k<14;k++){
      const arrow=J(current,(k%3-1)*.52,0,k%2);
      for(const side of [-1,1])rail(arrow,green,side*.16,-.14,0,0,0,.062);
      motion.push((g,t)=>arrow.position.y=.23+(k*.41+t*2.25)%5.8);
    }
    const tender=s.person(tower,-2.3,0,1.23,i+1);
    motion.push((g,t)=>{
      const fed=g.gates>i, lifting=fed && (g.deck!==i || g.gust);
      lever.rotation.z=fed?1.07:-.6;stream.setEnabled(fed);current.setEnabled(lifting);
      vane.rotation.z=lifting?0:PI/2;
      if(!t)fan.rotation.z=0;
      else fan.rotation.z-=(t-(fan.prev??t))*(lifting?4+i:fed?.85:0);
      fan.prev=t;
      tender.animate(t/(2*ridgeBeat),fed?"dance":"point",1);
    });
  }
  // Each feeder joins the elevated main. Moving sight glasses show which spans carry water.
  for (let i=0;i<3;i++){
    const start=rimX[i]+.8, end=rimX[i+1]+.8, low=rimY[i]-.42, high=rimY[i+1]-.42;
    rail(root,iron,start,low,end,high,2.58,.34);
    rail(root,copper,start,low+.09,end,high+.09,2.36,.14);
    b(root,copper,start,low+.24,1.81,.25,.67,.22);
    b(root,copper,start,low+.01,2.13,.26,.24,.92);
    for (const t of [.24,.67]){
      const x=start+(end-start)*t,y=low+(high-low)*t;
      b(root,iron,x,y-3.3,2.58,.24,6.64,.38);
      rail(root,brass,x,y-.85,x+.9,y+.03,2.6,.1);
    }
    for(let k=0;k<4;k++){
      const bead=J(root);B(bead,water,0,0,0,.38,.12,.12);
      motion.push((g,t)=>{
        const u=(t*(.19+.07*i)+k/4)%1;
        bead.setEnabled(g.gates>i);
        bead.position.set(start+(end-start)*u,low+(high-low)*u+.08,2.25);
      });
    }
  }
  const top=rimY[3],machine=J(root,53,top+2.74,3.3);
  for(const side of [-1,1])rail(machine,iron,side*3,-2.8,side*.43,.11,.56,.34);
  rail(root,copper,47.8,top-.42,49.7,top+.47,2.58,.3);
  rail(root,copper,49.7,top+.47,49.7,top+3.91,2.58,.3);
  rail(root,copper,49.7,top+3.91,50.35,top+3.91,2.58,.3);
  const boss=wheel(machine,3.15,12);
  const face=J(machine,0,0,-.58);
  B(face,iron,0,0,0,1.59,1.33,.56);
  for(const side of [-1,1]){
    B(face,water,side*.43,.12,-.28,.34,.32,.12);
    rail(face,brass,side*.15,.32,side*.65,.45,-.32,.13);
  }
  sign(machine,"WHEEL OF RAIN",0,3.82,-.25,3.63,.64);
  const controls=valveX.map((x,i)=>{
    const p=J(root,x,top,0);
    b(p,iron,0,.67,.88,.29,1.34,.43);
    const valve=J(p,0,1.06,.54);ring(valve,.48,red,.1,0,12);
    for(let n=0;n<3;n++){const arm=J(valve);arm.rotation.z=n*PI/3;b(arm,brass,0,0,0,.87,.063,.07)}
    b(p,copper,0,4.18,.68,.52,.41,.54);
    sign(p,String(i+1),0,2.03,.9,.55,.52);
    const jet=J(p,0,0,.28),warning=J(p,0,.05,-.52);
    for(let k=0;k<10;k++){
      const drop=J(jet,(k%3-1)*.21,0,0);
      B(drop,k%3?water:ivory,0,0,0,.19,.58,.24);
      motion.push((g,t)=>drop.position.y=.35+3.7*(1-(t*2.4+k/10)%1));
    }
    B(warning,red,0,0,0,2.14,.04,1.1);
    return (g,t)=>{
      const active=g.fight && i===g.step-6;
      jet.setEnabled(active && g.spray==="burst");
      warning.setEnabled(active && g.spray!=="gap");
      valve.rotation.z=g.step>6+i?1.1:active?.14*sin(4*t):0;
    };
  });
  const organ=J(root,59.15,top+.1,1.5);
  const bells=[];
  for(let i=0;i<7;i++){
    const h=1.4+(3-Math.abs(3-i))*.48,pipe=J(organ,(i-3)*.27,0,0);
    T(pipe,brass,0,h/2,0,.23,h,.23);
    T(pipe,copper,0,h,0,.31,.13,.31);T(pipe,iron,0,h+.08,0,.22,.016,.22);
    const bell=J(pipe,0,h+.3,0);G(bell,ivory,0,0,0,.18,.33,.18);bells.push(bell);
  }
  sign(organ,"RIDGE ORGAN",0,.72,-.32,2.3,.45);
  const wing=J(root),cloth=J(wing,0,2.72,0);cloth.rotation.x=-.62;
  const wings=[-1,1].map(side=>{
    T(wing,brass,side*.54,2.05,0,.05,1.8,.05,-.58*side);
    return sail(D,scene,J,cloth,side,1.82,1.49,true);
  });
  wovenTrim(s,cloth);
  const shadow=J(root);s.shadow(shadow,0,0,0,1.24,.58);s.flush();
  let cx,cy,lastTime=0;
  return {engine,scene,render(g,dt,reduced){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const scale=Math.min(devicePixelRatio,1.5,1600/w);engine.setSize(Math.round(w*scale),Math.round(h*scale));
    const t=reduced?0:g.t, tx=g.x+(g.won?.4:2.5),ty=rimY[g.deck]+2.65+Math.max(0,g.y-rimY[g.deck])*.55;
    const blend=reduced||cx==null||Math.abs(tx-cx)>9?1:1-Math.exp(-12*dt);
    cx=cx==null?tx:cx+(tx-cx)*blend;cy=cy==null?ty:cy+(ty-cy)*blend;
    cam.position.set(cx,cy+3.7,-13);cam.setTarget(new D.Vector3(cx,cy,0));
    cam.fov=2*Math.atan(Math.max(17,11.7*w/h)/27);
    sky.texture.uScale=Math.min(.98,w/h/3);sky.texture.uOffset=(1-sky.texture.uScale)*cx/82;
    motion.forEach(f=>f(g,t));controls.forEach(f=>f(g,t));
    const wheelSpeed=g.won?.39:g.gates*(.55-.065*Math.max(0,g.step-6));
    if(t && lastTime)boss.rotation.z+=(t-lastTime)*wheelSpeed;
    lastTime=t;
    bells.forEach((bell,i)=>{bell.setEnabled(g.won);bell.position.y=2+(3-Math.abs(3-i))*.48+.17*sin(t*4+i)});
    wing.position.set(g.x,g.y,0);wing.setEnabled(g.gliding);wings.forEach(f=>f(t,true));
    shadow.setEnabled(g.on);shadow.position.set(g.x,g.y+.07,0);hero.animate(g,g.t);scene.render();
  }};
}
