import {festivalStage} from "./festival-stage.mjs";
import {hillside, sail, wovenTrim} from "./umlazi-glide-art.mjs";
import {decks, lanes} from "./delivery.mjs";
const {sin,cos,PI}=Math;
const reed=0xbc7937, straw=0xffcf75, ink=0x23364a, cream=0xffefbb, teal=0x07867c, coral=0xd83d59, lime=0xa6d948;
export function deliveryScene(canvas,existing){
  const {engine,scene,sky,cam,s,sign,root,hero}=festivalStage(canvas,existing,true,"umlazi-vista.webp");
  const D=BABYLON,{joint:J,box:b,tube:T,ball:B,gem:G,panel}=s,motion=[];
  hillside(D,scene,root,s,motion,18);
  scene.fogEnd=68;
  function strand(parent,color,ax,ay,bx,by,z,thick=.05){
    return b(parent,color,(ax+bx)/2,(ay+by)/2,z,Math.hypot(bx-ax,by-ay),thick,thick,Math.atan2(by-ay,bx-ax));
  }
  function hamper(parent,r){
    const body=J(parent);
    B(body,reed,0,0,0,2*r,1.4*r,1.4*r);
    for(let row=0;row<5;row++)
      T(body,row%2?reed:straw,0,(row-2)*r*.19,0,(1.7+row*.07)*r,.12*r,(1.13+row*.055)*r);
    for(let col=-3;col<=3;col++)
      strand(body,straw,col*r*.2,-r*.46,col*r*.24,r*.42,-r*(.67-.033*Math.abs(col)),r*.05);
    return body;
  }
  for(let i=0;i<3;i++){
    const x=decks[i],last=i===2,left=-3.6,right=last?6.5:3.6,w=right-left;
    const deck=J(root,x,i,0),mid=(left+right)/2;
    b(deck,ink,mid,-6,1,w,11.9,4.5);
    panel(deck,"brick.webp",mid,-3,-1.28,w,6);
    panel(deck,"wood.webp",mid,.02,0,w,2.6,PI/2);
    b(deck,straw,mid,-.14,-1.34,w,.24,.12);
    for(let j=0;j<12;j++)G(deck,j%2?cream:teal,left+(j+.5)*w/12,-.17,-1.44,.25,.19,.05);
    const booth=J(deck,last?3.55:-1.05,0,2.3);
    for(const side of [-1,1])T(booth,reed,side*1.52,1.43,0,.11,2.9,.11);
    for(let j=0;j<8;j++){
      b(booth,j%2?cream:i===1?teal:coral,(j-3.5)*.45,2.95,0,.46,.13,2.1,0,.14);
      G(booth,j%2?cream:coral,(j-3.5)*.45,2.65,-.99,.46,.44,.07);
    }
    b(booth,teal,0,.72,0,2.98,.28,.95);
    sign(booth,["DISPATCH","PRODUCE","FLOWERS"][i],0,.68,-.54,2.3,.48);
    const vendor=s.person(booth,.94,0,.76,i+1);
    motion.push((g,t)=>vendor.animate(t,g.step>=2*i?"dance":"point",-1));
    const goods=J(booth,0,1,0);
    for(let k=0;k<11;k++){
      const cx=(k%5-2)*.34,cy=.12+Math.floor(k/5)*.17;
      if(i!==2)B(goods,k%3?lime:coral,cx,cy,0,.34,.33,.35);
      else{T(goods,teal,cx,cy,0,.04,.43,.04);G(goods,k%2?coral:straw,cx,cy+.23,0,.25,.26,.18)}
    }
    motion.push(g=>goods.setEnabled(g.step>=2*i));
    if(!i)continue;
    const lane=lanes[i-1],color=i===1?teal:coral;
    const gantry=J(deck,0,0,1.15);
    for(const side of [-1,1]){
      b(gantry,ink,side*3.35,2.53,0,.15,5.06,.19);
      strand(gantry,straw,side*3.35,3.77,side*2.23,5.06,0,.1);
    }
    b(gantry,reed,0,5.08,0,6.9,.22,.23);
    for(let j=0;j<6;j++)b(gantry,j%2?cream:color,lane,1.2+j*.54,.02,.1,.28,.13);
    for(const side of [-1,1])strand(gantry,straw,lane+side*.4,2.17,lane,1.77,.04,.14);
    const net=J(deck,0,1.05,-.67);
    for(const z of [-.36,.36]){
      b(net,straw,0,0,z,1.96,.1,.09);
      for(let k=-4;k<=4;k++){
        const u=k/4;
        strand(net,cream,u*.96,0,u*.58-.14,-.53+.19*u*u,z,.044);
        strand(net,color,u*.96,0,u*.58+.14,-.53+.19*u*u,z-.025,.05);
      }
    }
    for(const side of [-1,1])b(net,reed,side*.95,0,0,.09,.12,.81);
    const load=J(deck,0,4,-.64);
    hamper(load,.46);
    for(let k=0;k<4;k++)B(load,i===1?lime:coral,(k-1.5)*.14,.24,0,.22,.24,.21);
    const carriage=J(deck,lane,5.08,1.15);
    b(carriage,teal,0,0,-.9,.26,.17,2.03);
    T(carriage,straw,0,-.03,-1.79,.32,.19,.32,0,PI/2);
    const rope=J(deck,0,0,-.64);
    b(rope,ink,0,0,0,.038,1,.04);
    motion.push(g=>{
      const active=g.destination===i && !g.won,done=g.step>=2*i;
      net.position.x=done?lane:active?g.netX-x:0;
      load.setEnabled(!done);
      const phase=active&&g.catching?g.swing:0;
      load.position.set(lane+1.25*sin(2*PI*phase)*(1-phase),4.55-3.47*phase,-.64);
      carriage.position.x=load.position.x;
      const hook=load.position.y+.27;
      rope.position.set(load.position.x,(5.05+hook)/2,-.64);
      rope.scaling.y=5.05-hook;
      rope.setEnabled(!done);
    });
  }
  const baron=J(root),head=hamper(baron,.94);
  for(const side of [-1,1]){
    B(head,ink,side*.37,.04,-.65,.34,.37,.13);
    B(head,cream,side*.37,.07,-.73,.14,.18,.06);
    strand(head,ink,side*.95,0,side*1.54,-.31,.04,.13);
    G(head,teal,side*1.57,-.31,.04,.42,.43,.36);
  }
  T(head,teal,0,.58,0,2.44,.14,1.62);
  T(head,straw,0,.76,0,1.32,.37,1);
  for(let j=-2;j<=2;j++)G(head,j%2?coral:straw,j*.24,.99,0,.23,.33,.23);
  sign(baron,"BASKET BARON",0,1.53,0,2.45,.49);
  const wing=J(root),cloth=J(wing,0,2.72,0);
  cloth.rotation.x=-.62;
  const wings=[-1,1].map(side=>{
    T(wing,straw,side*.55,2.04,0,.05,1.79,.05,-side*.58);
    return sail(D,scene,J,cloth,side,1.82,1.49,true);
  });
  const trim=wovenTrim(s,cloth);
  const display=J(root,43.7,4.88,1.5);
  display.rotation.x=-.85;
  for(const side of [-1,1])sail(D,scene,J,display,side,1.82,1.49,true);
  wovenTrim(s,display);
  const drafts=decks.slice(0,2).map((x,i)=>{
    const group=J(root,x+6.5,i,0);
    for(let j=0;j<10;j++){
      const arrow=J(group,(j%3-1)*1.15,0,.7+.14*j);
      for(const side of [-1,1])strand(arrow,cream,side*.22,-.18,0,0,0,.064);
      motion.push((g,t)=>arrow.position.y=.6+(j*.51+t*1.64)%4.8);
    }
    return group;
  });
  const shadow=J(root);s.shadow(shadow,0,0,0,1.3,.58);
  s.flush();
  let cx,cy;
  return {engine,scene,render(g,dt,reduced){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const scale=Math.min(devicePixelRatio,1.5,1600/w);
    engine.setSize(Math.round(w*scale),Math.round(h*scale));
    const t=reduced?0:g.t;
    const tx=g.catching?decks[g.station]:g.x+(g.won?0:2.8),ty=g.station+2.78+Math.max(0,g.y-g.station)*.38;
    const mix=reduced||cx==null||Math.abs(tx-cx)>9?1:1-Math.exp(-12*dt);
    cx=cx==null?tx:cx+(tx-cx)*mix;cy=cy==null?ty:cy+(ty-cy)*mix;
    cam.position.set(cx,cy+3.8,-13);cam.setTarget(new D.Vector3(cx,cy,0));
    cam.fov=2*Math.atan(Math.max(17,11.7*w/h)/27);
    sky.texture.uScale=Math.min(.98,w/h/3);sky.texture.uOffset=(1-sky.texture.uScale)*cx/70;
    motion.forEach(f=>f(g,t));
    drafts.forEach((d,i)=>d.setEnabled(!g.won&&!g.catching&&i===g.station));
    const bossX=g.catching?decks[g.station]-lanes[g.station-1]:g.x+4.1;
    baron.position.set(bossX+.44*sin(t*2),g.station+4.11+.24*cos(t*2),2.35);
    head.rotation.z=.11*sin(t*2);baron.setEnabled(!g.won);
    wing.position.set(g.x,g.y,0);wing.setEnabled(g.gliding);wings.forEach(f=>f(t,true));
    trim.setEnabled(g.p.delivery.step===4);display.setEnabled(g.won);
    display.rotation.z=.06*sin(t*2);
    shadow.setEnabled(g.on);shadow.position.set(g.x,g.y+.06,0);
    hero.animate(g,g.t);scene.render();
  }};
}
