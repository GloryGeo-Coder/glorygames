import {festivalStage} from "./festival-stage.mjs";
import {drills} from "./footwork.mjs";

const teal=0x126962, red=0xaf393a, gold=0xf6be50, dark=0x253540, cream=0xffecd2;
export function footworkScene(canvas,existing){
  const {engine,scene,sky,cam,s,sign,root,hero}=festivalStage(canvas,existing,true,"sky.webp");
  const {joint,box,tube,ball,panel}=s;
  function beam(o,c,x1,y1,x2,y2,z,w){
    box(o,c,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1),w,w,Math.atan2(y2-y1,x2-x1));
  }
  // Timber roof bays, open clerestory and a painted club wall behind the training floor.
  for(let x=-3;x<=46;x+=7){
    box(root,dark,x,-.34,0,7.03,.64,5.7);
    panel(root,"wood.webp",x,.004,0,7.02,5.68,Math.PI/2);
    box(root,teal,x,-.20,-2.87,7.03,.27,.10);
    box(root,dark,x,-3.35,.4,7.04,6.05,5.4);
    panel(root,"brick.webp",x,-2.36,-2.35,7.04,3.55);
    box(root,teal,x,.32,4.83,7.05,.63,.21);
    panel(root,"brick.webp",x,2,5.1,7.05,4.1);
    box(root,dark,x,4.1,5.0,7.05,.18,.25);
    for(const offset of [-2.36,0,2.36]){
      box(root,teal,x+offset,5.31,5.01,.09,2.35,.12);
      beam(root,dark,x+offset-1.09,4.17,x+offset+1.1,6.37,5.02,.055);
    }
    box(root,cream,x,6.39,3.48,2,.12,.31);
    box(root,dark,x,6.54,3.48,2.28,.16,.44);
    box(root,dark,x-3.45,3.4,4.7,.22,6.8,.28);
    beam(root,dark,x-3.45,6.7,x,7.6,4.7,.16);
    beam(root,dark,x,7.6,x+3.55,6.7,4.7,.16);
    box(root,gold,x,6.4,4.5,5,.06,.13);
  }
  panel(root,"club-mural.webp",13,3.1,4.73,13.2,6.0);
  sign(root,"MDANTSANE",4,4.2,3.9,5.9,1);
  sign(root,"FOOTWORK CLUB",25,4.6,3.9,6.0,.92);
  sign(root,"ROPE ROCKET",35,4.65,3.9,5.3,.94);
  for(const [x,number] of [[28,"I"],[32,"II"],[37.4,"III"]]){
    box(root,teal,x,3.06,4.76,1.3,1.65,.10);
    box(root,gold,x,3.86,4.65,1.46,.09,.16);
    sign(root,number,x,3.22,4.65,.8,.52);
    for(const side of [-1,1])beam(root,gold,x+side*.56,2.57,x,2.26,4.66,.08);
  }
  const coach=s.person(root,3.2,0,1.45,2);
  const squad=[10,18,27.4,37].map((x,i)=>s.person(root,x,0,2.2,i+1));
  for(const x of [26.2,39]){
    tube(root,red,x,1.16,1.85,.23,2.32,.23);
    for(const y of [.65,1.14,1.7])ball(root,cream,x,y,1.85,.42,.31,.4);
  }
  for(const y of [.65,1.14,1.7])box(root,y===1.14?cream:red,32.6,y,1.85,12.8,.066,.067);
  const markers=new Map();
  for(const {x} of drills){
    if(markers.has(x))continue;
    const tile=joint(root,x,.032,0);box(tile,gold,0,0,0,1.65,.045,1.75);const lamps=joint(root,x,.105,0);
    for(const side of [-1,1])box(lamps,0x83ffe8,side*.85,0,0,.14,.07,1.70);
    markers.set(x,lamps);
    box(root,teal,x,.066,0,1.05,.03,1.27);
    for(const dx of [-.21,.21])ball(root,cream,x+dx,.084,0,.20,.025,.50);
  }
  function rig(x,heavy){
    const axle=joint(root,x,heavy?3.9:1.98,0);
    if(heavy){
      box(root,dark,x,3.96,.70,2,.13,2.4);
      tube(axle,cream,0,-.46,0,.06,.92,.06);
      tube(axle,red,0,-1.75,0,.85,1.72,.85);
      for(const y of [-1.18,-2.29])tube(axle,gold,0,y,0,.87,.14,.87);
      ball(axle,red,0,-2.6,0,.79,.27,.79);
    }else{
      for(const z of [-1.22,1.22])tube(root,teal,x,.96,z,.10,1.92,.10);
      // A curved skipping rope turns about its two handles.
      const points=Array.from({length:19},(_,j)=>{
        const u=j/18;return new BABYLON.Vector3(0,-1.88*Math.sin(Math.PI*u),2.44*u-1.22);
      });
      const cord=BABYLON.MeshBuilder.CreateTube("Braided rope",{path:points,radius:.065,tessellation:8},scene);
      cord.parent=axle;cord.material=new BABYLON.StandardMaterial("Saffron braid",scene);
      cord.material.diffuseColor=BABYLON.Color3.FromHexString("#ffc04a");
    }
    return axle;
  }
  const warm=[6,11,16].map(x=>rig(x,false)),bag=rig(21,true);
  const bossRope=rig(30,false),bossArm=rig(35,true);
  const boss=joint(root,30,0,1.3);
  box(boss,teal,0,1.15,0,1.34,1.4,.83);ball(boss,gold,0,2.2,0,1.08,.82,.88);
  for(const dx of [-.35,.35]){
    tube(boss,dark,dx,.31,0,.44,.56,.44);
    ball(boss,cream,dx*.58,2.22,-.41,.14,.15,.1);
    ball(boss,red,dx*2.45,1.47,-.20,.62,.65,.58);
  }
  box(boss,cream,0,1.24,-.44,.89,.77,.13);
  sign(boss,"RR",0,1.36,-.52,.64,.30);
  for(let i=0;i<3;i++)box(boss,dark,0,.99-i*.087,-.53,.53-i*.06,.038,.07);
  box(boss,dark,0,2.2,-.37,.91,.31,.2);
  for(const side of [-1,1]){
    ball(boss,0x80ffee,side*.24,2.24,-.50,.20,.13,.12);
    tube(boss,red,side*.48,2.22,.02,.38,.27,.40,Math.PI/2);
    beam(boss,gold,side*.55,1.6,side*.93,1.39,-.06,.22);
  }
  const wheel=joint(boss,0,1.35,.66);
  for(let i=0;i<6;i++)box(wheel,gold,0,0,0,1.65,.09,.09,i*Math.PI/6);
  const bells=[25,40].map(x=>{
    const stand=joint(root,x,0,.9);box(stand,teal,-.6,1.28,0,.13,2.56,.18);
    box(stand,dark,-.24,2.53,0,.83,.1,.18);const bell=joint(stand,.07,2.45,0);
    ball(bell,gold,0,-.31,0,.58,.54,.54);tube(bell,gold,0,-.53,0,.66,.12,.61);ball(bell,dark,0,-.63,0,.14,.16,.14);
    return bell;
  });
  const gate=joint(root,25,0,3.5);box(gate,teal,1.2,1.25,0,2.4,2.5,.15);
  sign(gate,"CLUB ENTRY",1.2,1.65,-.12,1.85,.47);
  const shadow=joint(root);s.shadow(shadow,0,.035,0,1.28,.58);s.flush();
  let cx;
  return {engine,scene,render(g,dt,reduced){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const scale=Math.min(devicePixelRatio,1.5,1600/w);engine.setSize(Math.round(w*scale),Math.round(h*scale));
    const t=reduced?0:g.t;
    const target=g.x+(g.step>=8&&!g.won?-1.4:1.4);
    cx=cx==null||reduced||Math.abs(cx-target)>6?target:cx+(target-cx)*(1-Math.exp(-10*dt));
    cam.position.set(cx,4.1,-12.6);cam.setTarget(new BABYLON.Vector3(cx,1.95,0));cam.fov=2*Math.atan(Math.max(14,9.2*w/h)/26);
    sky.texture.uScale=.68;sky.texture.uOffset=.13+cx*.002;
    const phase=g.clock/g.period,turn=2*Math.PI*phase;
    warm.forEach((r,i)=>{r.rotation.z=g.step===i?turn:.65*Math.sin(t*2+i)});
    bag.rotation.z=.36*Math.sin(g.step===3?turn:t*2);
    const drill=g.target;
    bossRope.setEnabled(g.fight && drill.move==="jump");
    bossArm.setEnabled(g.fight && drill.move==="slide");
    if(g.fight){boss.position.x=drill.x;bossRope.position.x=bossArm.position.x=drill.x}
    bossRope.rotation.z=turn;bossArm.rotation.z=.52*Math.sin(turn);
    boss.rotation.z=.05*Math.sin(t*5);
    coach.animate(t*.9,g.won?"dance":"point",1);
    squad.forEach((a,i)=>a.animate(t*.9+i*.29,g.won?"dance":"point",(i%2)*2-1));
    wheel.rotation.z=t*2.4;
    for(const [x,lamps] of markers)lamps.setEnabled(drill?.x===x && (drill.move==="bell" || g.ready));
    gate.rotation.y=g.won?-1.45:0;
    bells.forEach((bell,i)=>bell.rotation.z=(g.won||drill?.move==="bell") ? .14*Math.sin(t*5+i):0);
    shadow.position.x=g.x;hero.animate(g,g.t);scene.render();
  }};
}
