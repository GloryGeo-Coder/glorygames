import {festivalStage} from "./festival-stage.mjs";
import {reboundGym} from "./rebound-gym.mjs";
import {stadium} from "./stadium.mjs";
import {matchDay} from "./match-day.mjs";

const ink=0x203443, teal=0x166962, brass=0xeeb750, ivory=0xffe6bc, cherry=0xbc454a, mint=0x8bffdb;
export function reboundScene(canvas,existing,game){
  const outside=game.a.terrace;
  const {engine,scene,sky,cam,s,sign,root,hero}=festivalStage(canvas,existing,true,outside?"mamelodi-vista.webp":"sky.webp");
  const {joint,box,tube,ball,panel}=s;
  const animateGym=outside?null:reboundGym(s,root,sign);
  const terraceMotion=[];
  let match;
  if(outside){
    stadium(s,root,(x,z)=>joint(root,x,0,z),sign,terraceMotion,[-7,25,40]);
    match=matchDay(s,root,false);
  }
  if(!outside){
    sky.isEnabled=false;
    scene.clearColor=new BABYLON.Color4(.65,.79,.81,1);
    scene.fogColor=new BABYLON.Color3(.70,.74,.72);
    scene.lights[0].diffuse=new BABYLON.Color3(.94,.94,.98);
    scene.lights[2].intensity=.72;
  }
  const apron=15;
  for(let x=-apron;x<=game.course.at(-1).x+5+apron;x+=5){
    box(root,ink,x,-1.32,0,5.02,2.62,5.2);
    panel(root,"wood.webp",x,.003,0,5.01,5.18,Math.PI/2);
    box(root,teal,x,-.3,-2.62,5,.46,.08);
    panel(root,"brick.webp",x,-3.12,-2.5,5.02,5.3);
    if(outside){
      box(root,ink,x,.5,3.1,.075,1.04,.075);
      box(root,ivory,x,.99,3.1,5.01,.07,.07);
    }
  }
  sign(root,outside?"MAMELODI":"SPRING STEP",2.15,5.38,4.24,3.85,.58);
  if(!outside)sign(root,"SPRING JACK",28.8,5.36,4.24,4.15,.58);
  const crew=[2,9,16,...(outside?[]:[22,30])].map((x,i)=>s.person(root,x,0,outside?2.38:2.15,i%4));
  const stations=game.course.map(({x,height},i)=>{
    const base=outside?i*1.55:0;
    const pad=joint(root,x,base,0);
    box(pad,ink,0,.065,0,2.04,.12,1.72);
    const springs=[];
    for(const side of [-.72,.72]){
      for(let k=0;k<4;k++)springs.push(tube(pad,k%2?ink:brass,side,.12+k*.035,0,.31,.07,.35));
    }
    const top=joint(pad,0,.21,0);
    box(top,teal,0,0,0,1.92,.14,1.65);
    for(const side of [-1,1])box(top,ivory,side*.60,.084,0,.1,.04,1.55);
    const glow=joint(top);box(glow,mint,0,.12,0,1.14,.06,1.05);
    box(root,ink,x,base+(height+1.05)/2,1.36,.13,height+1.05,.14);
    box(root,brass,x,base+height+1.05,.8,.13,.13,1.25);
    const bell=joint(root,x,base+height+1.02,.22);
    ball(bell,brass,0,-.31,0,.59,.57,.54);tube(bell,brass,0,-.54,0,.69,.11,.60);
    ball(bell,ink,0,-.64,0,.16,.17,.16);
    const halo=joint(root,x,base+height+.44,.52);
    for(let k=0;k<10;k++){
      const a=k*Math.PI/5;box(halo,mint,.51*Math.cos(a),.51*Math.sin(a),0,.16,.08,.09,a);
    }
    let deck;
    if(outside){
      const left=x-1.1,right=(game.course[i+1]?.x??x+4.2)-1.1;
      deck=joint(root,left,base+1.55,0);
      box(deck,teal,(right-left)/2,-.12,0,right-left,.24,2.36);
      box(deck,brass,(right-left)/2,-.11,-1.19,right-left,.12,.07);
    }
    return {top,glow,bell,halo,deck};
  });
  const jack=joint(root,26,0,1.55),body=joint(jack,0,.95,0);
  box(jack,ink,0,.18,0,1.45,.34,1.05);
  tube(jack,ink,0,.75,0,.34,1.04,.35);
  const coilPath=Array.from({length:73},(_,i)=>{
    const angle=i*Math.PI/9;
    return new BABYLON.Vector3(.34*Math.cos(angle),.31+i*.012,.34*Math.sin(angle));
  });
  const coil=BABYLON.MeshBuilder.CreateTube("Jack’s return spring",{path:coilPath,radius:.056,tessellation:7},scene);
  coil.parent=jack;coil.material=new BABYLON.StandardMaterial("Polished brass",scene);
  coil.material.diffuseColor=BABYLON.Color3.FromHexString("#d8ad59");
  box(body,cherry,0,.62,0,1.15,1.1,.74);ball(body,brass,0,1.62,0,.82,.74,.73);
  box(body,ivory,0,.64,-.38,.85,.73,.12);
  for(const side of [-1,1])box(body,cherry,side*.17,.7,-.46,.41,.11,.06,side*.52);
  box(body,ink,0,1.64,-.34,.73,.22,.12);
  for(const side of [-1,1]){
    ball(body,mint,side*.22,1.66,-.42,.13,.09,.1);
    box(body,teal,side*.74,.83,0,.58,.22,.27,side*.28);
    ball(body,ivory,side*.99,.95,0,.44,.44,.43);
  }
  s.flush();let cx;
  return {engine,scene,render(g,dt,reduced){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const scale=Math.min(devicePixelRatio,1.5,1600/w);engine.setSize(Math.round(w*scale),Math.round(h*scale));
    const target=g.x+.8;
    cx=cx==null||reduced||Math.abs(cx-target)>6?target:cx+(target-cx)*(1-Math.exp(-10*dt));
    const floor=g.floorHeight();
    cam.position.set(cx,4.85+floor,-13);cam.setTarget(new BABYLON.Vector3(cx,2.65+floor,0));
    const width=Math.max(14,9.8*w/h);
    cam.fov=2*Math.atan(width/26);
    const t=reduced?0:g.t;
    if(animateGym)animateGym(t);
    if(outside){
      sky.texture.uScale=Math.min(.98,w/h/3);
      sky.texture.uOffset=(1-sky.texture.uScale)*(.25+.45*cx/22);
      for(const tick of terraceMotion)tick(t);
      match(cx,width,t,g.won);
    }
    crew.forEach((a,i)=>a.animate(t+i*.33,g.won?"dance":"point",i%2?-1:1));
    jack.setEnabled(!outside);if(g.fight)jack.position.x=g.target.x+1.18;
    body.position.y=1.01+.28*Math.sin(t*3);body.rotation.z=.12*Math.sin(t*3);
    stations.forEach(({top,glow,bell,halo,deck},i)=>{
      const active=i===g.step;
      glow.setEnabled(active && g.glow>0);
      top.position.y=active && g.glow>0?.12:.21;
      top.rotation.z=active && g.fight && !g.open?.16:0;
      halo.setEnabled(active && g.open);
      bell.rotation.z=i<g.step?.14*Math.sin(t*4+i):0;
      if(deck)deck.setEnabled(i<g.step);
    });
    hero.animate(g,g.t);scene.render();
  }};
}
