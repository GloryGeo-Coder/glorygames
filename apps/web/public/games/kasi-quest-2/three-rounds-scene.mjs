import {festivalStage} from "./festival-stage.mjs";
import {reboundGym} from "./rebound-gym.mjs";
import {roundsCourse} from "./three-rounds.mjs";

const navy=0x243448, red=0xb54145, blue=0x35788c, gold=0xe7ac4d, linen=0xffe5b5, mint=0x75e6c1;
const laneZ=[.50,-.70];
export function threeRoundsScene(canvas,existing){
  const {engine,scene,sky,cam,s,sign,root,hero}=festivalStage(canvas,existing,true,"sky.webp");
  sky.isEnabled=false;scene.clearColor=new BABYLON.Color4(.65,.79,.81,1);
  scene.fogColor=new BABYLON.Color3(.70,.74,.72);scene.lights[2].intensity=.72;
  const animateHall=reboundGym(s,root,sign);
  const {box,tube,ball,joint,round,panel}=s;
  for(let x=-15;x<=50;x+=5){
    box(root,navy,x,-.35,0,5.02,.7,5.4);
    panel(root,"wood.webp",x,.008,0,5.01,5.36,Math.PI/2);
    box(root,gold,x,-.09,-2.72,5.01,.09,.08);
    for(const z of [-1.34,-.1,1.16])box(root,linen,x,.026,z,4.72,.028,.055);
  }
  const bells=new Map();
  for(const [i,x] of [17,4,23].entries()){
    const color=[red,blue,gold][i];
    tube(root,navy,x+1.26,2.27,1.1,.15,4.54,.15);
    box(root,color,x+.65,4.5,1.1,1.47,.16,.19);
    const bell=joint(root,x,4.46,1.1);
    ball(bell,gold,0,-.34,0,.73,.62,.63);tube(bell,linen,0,-.58,0,.77,.09,.66);
    ball(bell,navy,0,-.72,0,.17,.2,.17);bells.set(x,bell);
    round(root,color,x,.10,0,1.88,.16,2.13);
    for(const dx of [-.65,.65])box(root,linen,x+dx,.19,0,.10,.04,1.82);
    sign(root,["I","II","III"][i],x+1.26,2.91,1.0,.57,.56);
  }
  const strips=joint(root);
  for(const dx of [-.70,.70])box(strips,mint,dx,.21,0,.12,.04,1);
  const cueLights=joint(strips);
  for(const dx of [-.40,0,.40])box(cueLights,linen,dx,.23,0,.22,.04,.15);
  for(const z of laneZ)for(const side of [-1,1]){
    const shoe=joint(root,28+side*.22,.08,z);shoe.rotation.y=side*.18;
    ball(shoe,linen,0,0,0,.17,.045,.43);
  }
  const coach=s.person(root,2.7,0,1.8,2);
  const skippers=[-1,1].map((d,i)=>s.person(root,28+d*1.86,0,-.05,i+1));
  const posts=[-1,1].map(side=>{
    const post=joint(root);tube(post,blue,side*1.6,.81,0,.12,1.62,.12);
    ball(post,gold,side*1.6,1.51,0,.24,.23,.24);return post;
  });
  function rope(color){
    const axle=joint(root);
    const path=Array.from({length:25},(_,i)=>{
      const u=i/24;return new BABYLON.Vector3(3.2*(u-.5),-1.43*Math.sin(Math.PI*u),0);
    });
    const mesh=BABYLON.MeshBuilder.CreateTube("Turning skipping rope",{path,radius:.063,tessellation:8},scene);
    mesh.parent=axle;mesh.material=new BABYLON.StandardMaterial("Braided cord",scene);
    mesh.material.diffuseColor=BABYLON.Color3.FromHexString(color);
    mesh.material.emissiveColor=mesh.material.diffuseColor.scale(.2);
    for(const side of [-1,1]){
      round(axle,navy,side*1.57,0,0,.31,.13,.14);
      box(axle,linen,side*1.5,0,-.065,.055,.11,.025);
    }
    return axle;
  }
  const ropes=[rope("#f5bb53"),rope("#7ee7db")];
  const gate=joint(root);tube(gate,navy,0,.35,0,.24,.7,.24);
  const paddle=joint(gate,0,.72,0);
  round(paddle,red,.61,0,0,1.33,.22,.34);
  box(paddle,linen,1.03,0,-.18,.12,.19,.035);
  const clock=joint(root);box(clock,navy,0,-.4,0,.9,.91,.32);
  tube(clock,navy,0,-1.5,0,.10,1.62,.10);
  box(clock,gold,0,-.02,-.17,.88,.08,.08);
  for(let i=0;i<3;i++)box(clock,linen,0,-.35-.13*i,-.18,.49-i*.075,.033,.03);
  const arm=joint(clock);box(arm,gold,0,.48,-.21,.07,1.05,.08);
  ball(arm,linen,0,.82,-.22,.22,.14,.14);
  const flags=[];
  for(let i=0;i<8;i++){
    const flag=joint(root,22+i*1.6,5.9,3.65);
    box(flag,navy,0,0,0,1.62,.05,.06);
    box(flag,[red,blue,gold][i%3],0,-.25,0,.83,.47,.06);
    flags.push(flag);
  }
  const shadow=joint(root);s.shadow(shadow,0,.045,0,1.13,.62);
  s.flush();let cx,lane;
  return {engine,scene,render(g,dt,reduced){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const scale=Math.min(devicePixelRatio,1.5,1600/w);engine.setSize(Math.round(w*scale),Math.round(h*scale));
    const target=g.x+(g.face<0?-.65:.65);
    cx=cx==null||reduced||Math.abs(cx-target)>6?target:cx+(target-cx)*(1-Math.exp(-10*dt));
    cam.position.set(cx,4.85,-13);cam.setTarget(new BABYLON.Vector3(cx,2.50,0));cam.fov=2*Math.atan(Math.max(14,9.8*w/h)/26);
    const t=reduced?0:g.t,station=g.target,turn=g.clock/g.period*Math.PI*2;
    animateHall(t);coach.animate(t,g.won?"dance":"point",1);
    skippers.forEach((p,i)=>p.animate(t+i*.47,g.won?"dance":g.step>=9?"turnRope":"point",i?-1:1,-1,turn+i*Math.PI));
    flags.forEach((f,i)=>f.rotation.x=.11*Math.sin(t*2.4+i));
    for(const [x,b] of bells){
      const rung=roundsCourse.slice(0,g.step).some(v=>v.type==="bell" && v.x===x);
      b.rotation.z=rung ? .12*Math.sin(t*4+x) : 0;
    }
    const ropeTurn=station?.type==="rope"||station?.type==="duo";
    ropes.forEach((r,i)=>{
      r.setEnabled(ropeTurn && (!i || station.type==="duo"));
      if(!ropeTurn)return;
      const activeLane=station.lane??g.lane;
      const laneIndex=station.type==="duo"?i:activeLane;
      r.position.set(station.x,1.51,laneZ[laneIndex]);
      r.rotation.x=laneIndex===activeLane?turn:-turn*(g.step===9?1.4:.72)+Math.PI;
    });
    posts.forEach(p=>{p.setEnabled(station?.type==="rope");if(ropeTurn)p.position.set(station.x,0,laneZ[station.lane??g.lane])});
    gate.setEnabled(station?.type==="lane");
    if(station?.type==="lane"){gate.position.set(station.x,0,laneZ[1-station.lane]);paddle.rotation.y=turn}
    strips.setEnabled(!!station);
    cueLights.setEnabled(g.cue||g.glow>0||g.ready);
    if(station){
      strips.position.set(station.x,0,laneZ[station.lane??g.lane]);
      clock.position.set(station.x+1.95,2.32,2.35);
    }
    clock.setEnabled(!!station && station.type!=="bell");arm.rotation.z=.57*Math.cos(turn);
    lane=lane==null||reduced?laneZ[g.lane]:lane+(laneZ[g.lane]-lane)*(1-Math.exp(-15*dt));
    shadow.position.set(g.x,0,lane);hero.animate(g,g.t);hero.root.position.z=lane;scene.render();
  }};
}
