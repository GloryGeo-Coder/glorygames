import {festivalStage} from "./festival-stage.mjs";
import {reboundGym} from "./rebound-gym.mjs";

const navy=0x233849, gold=0xe5ab4e, mint=0x65e5c6, felt=0xa64251, cream=0xffe5b9;
const metals=[0xd38a61,0xc6d9e4,0xf1bf57];
export function trainEchoScene(canvas,existing){
  const {engine,scene,sky,cam,s,sign,root,hero}=festivalStage(canvas,existing,true,"sky.webp");
  sky.isEnabled=false;scene.clearColor=new BABYLON.Color4(.65,.79,.81,1);
  scene.fogColor=new BABYLON.Color3(.70,.74,.72);scene.lights[2].intensity=.72;
  const animateHall=reboundGym(s,root,sign);
  const {box,ball,tube,joint,round,panel}=s;
  for(let x=-15;x<=55;x+=5){
    box(root,navy,x,-.36,0,5.02,.72,5.44);
    panel(root,"wood.webp",x,.009,0,5.01,5.4,Math.PI/2);
    box(root,gold,x,-.12,-2.74,5.02,.11,.08);
  }
  // The paired bars can be read by shape, with the sound muted or without colour.
  function marker(parent,x,y,z,n){
    const plate=joint(parent,x,y,z);round(plate,navy,0,0,0,.94,.54,.12);
    for(let i=0;i<=n;i++)box(plate,cream,(i-n/2)*.19,0,-.071,.087,.32,.03);
    return plate;
  }
  function chime(parent,n,x,y,z){
    const bell=joint(parent,x,y,z),metal=metals[n];
    tube(bell,navy,0,.30,0,.075,.36,.075);
    ball(bell,metal,0,-.04,0,.64,.62,.6);
    tube(bell,metal,0,-.27,0,.78,.11,.70);
    tube(bell,cream,0,-.28,0,.79,.036,.71);
    ball(bell,navy,0,-.41,0,.16,.16,.16);
    return bell;
  }
  const low=joint(root);
  round(low,navy,0,.10,0,1.68,.18,1.85);
  box(low,mint,0,.21,0,.94,.035,1.01);
  tube(low,gold,-.62,.83,.85,.10,1.6,.10);box(low,navy,-.30,1.62,.85,.78,.12,.17);
  const lowNotes=metals.map((_,n)=>({bell:chime(low,n,.03,1.19,.82),plate:marker(low,-.60,2.02,.82,n)}));
  const upper=[0,1].map(()=>{
    const stand=joint(root);round(stand,navy,0,.11,0,1.93,.21,1.87);
    const top=joint(stand,0,.24,0);
    round(top,0x387980,0,0,0,1.80,.15,1.73);
    for(const dx of [-.57,.57])box(top,cream,dx,.089,0,.10,.033,1.56);
    const lit=joint(top);box(lit,mint,0,.10,0,.68,.036,1.15);
    tube(stand,navy,1.08,2.32,.85,.13,4.64,.13);
    box(stand,gold,.57,4.65,.85,1.2,.13,.18);
    const notes=metals.map((_,n)=>({bell:chime(stand,n,.04,4.16,.85),plate:marker(stand,1.08,3.45,.76,n)}));
    return {stand,top,lit,notes};
  });
  const rail=joint(root);box(rail,navy,0,5.56,1.32,1,.13,.22);
  const trolley=joint(root);round(trolley,navy,0,5.63,1.32,.82,.29,.41);
  for(const dx of [-.27,.27])ball(trolley,gold,dx,5.52,1.2,.22,.22,.14);
  const hood=joint(trolley,0,0,0);
  tube(hood,cream,0,4.93,.89,.09,.85,.09);
  round(hood,felt,0,4.32,.86,1.0,.80,.93);
  box(hood,navy,0,4.09,.38,.96,.15,.05);
  for(const side of [-1,1])box(hood,cream,side*.39,4.32,.38,.055,.60,.03);
  const keeper=s.person(root,8,0,1.91,3),coach=s.person(root,2.6,0,1.62,2);
  // A wheeled conductor's desk and felt apron distinguish the Keeper from the waiting crew.
  const desk=joint(root);box(desk,navy,0,.49,0,1.24,.66,.60);
  box(desk,felt,0,.56,-.31,1.1,.40,.06);
  for(const x of [-.46,.46])ball(desk,navy,x,.13,0,.27,.27,.22);
  for(let i=0;i<3;i++)ball(desk,metals[i],-.38+i*.38,.86,-.08,.20,.11,.19);
  const echo=s.hero(),ripple=joint(root);ripple.scaling.setAll(.9);
  s.glow(ripple,0x69fdeb,0,1,0,1.62,2.4);
  const gate=joint(root,31,0,2.53);
  for(const x of [0,4.1])tube(gate,navy,x,1.43,0,.16,2.86,.16);
  box(gate,navy,2.04,2.88,0,4.23,.18,.23);
  sign(gate,"EXHIBITION",2.12,3.2,-.09,2.95,.55);
  const prizeNotes=metals.map((_,n)=>{
    const mount=joint(gate,.9+n*1.16,2.51,.14);
    const bell=chime(mount,n,0,-.22,0);
    marker(mount,0,-.96,0,n);
    return {mount,bell};
  });
  const curtain=joint(gate,0,2.69,0);
  for(let i=0;i<10;i++)round(curtain,i%2?felt:0x8b3945,.20+i*.4,-1.05,0,.48,2.1,.18);
  const shadow=joint(root);s.shadow(shadow,0,.046,0,1.15,.60);
  s.flush();let cx,bossX;
  return {engine,scene,render(g,dt,reduced){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const scale=Math.min(devicePixelRatio,1.5,1600/w);engine.setSize(Math.round(w*scale),Math.round(h*scale));
    const look=g.x+g.face*.7;
    cx=cx==null||reduced||Math.abs(cx-look)>6?look:cx+(look-cx)*(1-Math.exp(-10*dt));
    cam.position.set(cx,4.85,-13);cam.setTarget(new BABYLON.Vector3(cx,2.6,0));cam.fov=2*Math.atan(Math.max(14,9.8*w/h)/26);
    const t=reduced?0:g.t,p=g.pair;
    animateHall(t);low.position.x=p.low;
    function show(notes,id,ring){
      notes.forEach(({bell,plate},n)=>{
        bell.setEnabled(n===id);plate.setEnabled(n===id);bell.rotation.z=ring ? .19*Math.sin(t*10):0;
      });
    }
    show(lowNotes,g.note,g.recorded);
    upper.forEach(({stand,top,lit,notes},i)=>{
      stand.position.x=p.upper[i];lit.setEnabled(g.glow>0 && g.socket===i);
      top.position.y=lit.isEnabled() ? .16 : .24;show(notes,p.notes[i],g.won||g.ringAge>0);
    });
    const left=Math.min(...p.upper),right=Math.max(...p.upper);
    rail.position.x=(left+right)/2;rail.scaling.x=right-left+1;
    // The hood rises for transit; only a fully lowered hood can muffle a note.
    const parked=p.upper[p.match],other=p.upper[1-p.match],closed=.22+.055*g.pairIndex;
    const u=Math.min(1,Math.max(0,(g.phase-closed)/(1-closed)));
    const travel=g.won?1:g.assist ? .5 : g.open?Math.sin(Math.PI*u)**2:0;
    trolley.position.x=parked+(other-parked)*travel;
    hood.position.y=g.won||g.open ? .96 : 0;
    const targetX=(left+right)/2+1.7;
    bossX=bossX==null||reduced?targetX:bossX+(targetX-bossX)*(1-Math.exp(-3*dt));
    keeper.root.position.x=bossX;desk.position.set(bossX+.48,0,1.3);
    keeper.animate(t,g.won?"dance":"mix",-1);coach.animate(t,g.won?"dance":"point",1);
    echo.root.setEnabled(g.recorded);ripple.setEnabled(g.recorded);
    if(g.recorded){
      echo.animate({...g,x:p.low,y:0,vx:0,vy:0,on:true,face:1},t);
      echo.root.position.z=.68;ripple.position.set(p.low,0,.16);
    }
    curtain.scaling.x=g.won ? .13 : 1;
    prizeNotes.forEach(({mount,bell},n)=>{
      mount.setEnabled(g.won);
      bell.rotation.z=n===g.lastSound ? .38*g.ringAge*Math.sin(t*19) : 0;
    });
    shadow.position.x=g.x;
    hero.animate(g,g.t);scene.render();
  }};
}
