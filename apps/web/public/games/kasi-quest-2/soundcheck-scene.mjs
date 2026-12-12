import {soloStage} from "./solo-stage.mjs";
import {rehearsalStage} from "./rehearsal-stage.mjs";
import {prismStage} from "./prism-stage.mjs";
import {leadStage} from "./lead-stage.mjs";
import {festivalStage} from "./festival-stage.mjs";
import {avenue} from "./trees.mjs";
import {plugs,rig} from "./soundcheck.mjs";

const ink=0x27263d,steel=0x526079,clay=0xc97653,cream=0xffdeb3,amber=0xffbd50,aqua=0x34cfc4,pink=0xe95385;
export function soundcheckScene(canvas,existing){return langaCourtyard(canvas,existing,false)}
export function eightScene(canvas,existing){return langaCourtyard(canvas,existing,"solo")}
export function rehearsalScene(canvas,existing){return langaCourtyard(canvas,existing,"rehearsal")}
export function courtyardScene(canvas,existing){return langaCourtyard(canvas,existing,"light")}
export function passLeadScene(canvas,existing){return langaCourtyard(canvas,existing,true)}
function langaCourtyard(canvas,existing,relay){
  const {engine,scene,sky,cam,s,sign,root,hero}=festivalStage(canvas,existing,true,"khayelitsha-vista.webp");
  const {box,round,ball,tube,disc,gem,panel,joint}=s;
  sky.isEnabled=false;scene.fogColor=new BABYLON.Color3(.41,.32,.51);
  const backdrop=panel(root,"khayelitsha-vista.webp",0,-4,27,82,37);
  backdrop.material.disableLighting=true;backdrop.material.emissiveTexture=backdrop.material.diffuseTexture;
  backdrop.material.emissiveColor=new BABYLON.Color3(.66,.52,.79);backdrop.material.fogEnabled=false;
  const trees=avenue(s,scene),leaves=[-3,11,22,35].map((x,i)=>trees(root,x,6+i%2,5.2+i%2*.7,i+31,true,-.48));
  box(root,ink,15,-.32,0,39,.62,4.1);
  panel(root,"wood.webp",15,.004,0,39,4,Math.PI/2);box(root,aqua,15,-.14,-2,39,.11,.1);
  // The stage steps down into a tiled plaza. The crew stands on the rear apron.
  box(root,0xb59482,15,-1.79,0,53,.40,31);
  box(root,0xac815f,15,-.80,4.6,40,1.47,9.15);
  for(let i=0;i<13;i++){
    const x=-4.3+i*3.25;
    box(root,i%2?0xa65d48:0xbc7356,x,-.90,-1.95,3.22,1.36,.22);
    for(let n=0;n<3;n++)box(root,cream,x+(n-1)*.86,-.74,-2.08,.48,.095,.05,(n===1?-.6:.6));
    box(root,ink,x+1.54,-.92,-2.09,.15,1.45,.14);
    box(root,0x806d71,x,-1.575,-7,.05,.04,10);
  }
  for(let n=0;n<6;n++)box(root,0x997c78,15,-1.57,-2.6-n*1.3,49,.035,.055);
  // Broad ceramic bands and individually recessed shop fronts give each maker a place in the courtyard.
  const fronts=[[7.1,"CLAY STUDIO",clay],[16.8,"VOICE LAB",0x316f75],[27,"PATCH BAY",0x875372]];
  const artists=[];
  for(const [i,[x,title,paint]] of fronts.entries()){
    const b=joint(root,x,-.15,4.2);
    box(b,paint,0,1.95,0,8.8,4.1,2.2);
    panel(b,"brick.webp",0,1.94,-1.113,8.65,3.82);
    for(let j=-3;j<=3;j++){
      const xx=j*1.13;box(b,ink,xx,2.12,-1.17,1.05,2.42,.12);
      box(b,0x577486,xx,2.17,-1.26,.85,2.14,.06);
      box(b,cream,xx,2.62,-1.30,.87,.065,.06);
      box(b,steel,xx+.17,2.13,-1.3,.05,2.20,.045);
      for(const side of [-1,1])box(b,j%2?amber:paint,xx+side*.23,.50,-1.23,.25,.43,.07,side*.59);
    }
    box(b,ink,0,3.79,-1.6,9.3,.23,1.3);
    for(let j=-4;j<=4;j++)box(b,j%2?paint:cream,j,3.66,-2.19,.99,.17,.13);
    sign(b,title,0,3.95,-2.28,3.52,.48);
    for(const side of [-1,1]){box(b,clay,side*4.18,1.77,-1.74,.23,3.67,.24);disc(b,amber,side*3.68,3.22,-1.28,.29,.29,.08)}
    artists.push(s.person(root,x+.84,i===2?rig.height:0,1.45,i+1));
  }
  // Hand-painted courtyard frieze seen through the truss and at both ends of the route.
  for(let i=0;i<26;i++){
    const x=-5+i*1.55;
    box(root,i%2?0x2b4259:0x533451,x,1.52,8,1.56,3,.30);
    for(const side of [-1,1])box(root,[pink,aqua,amber][i%3],x+side*.23,1.52,7.77,.28,1.58,.1,side*.62);
  }
  function truss(x,h,z){
    for(const side of [-1,1])box(root,steel,x+side*.24,h/2,z,.11,h,.14);
    for(let i=.32;i<h-.2;i+=.70)box(root,cream,x,i,z,.082,.83,.085,Math.sin(i*4.49)>0?.57:-.57);
  }
  for(const x of [-.55,11.2,23.8,30])truss(x,6.1,2);
  box(root,steel,14.7,6.06,2,31,.27,.29);
  const lamps=Array.from({length:11},(_,i)=>{
    const p=joint(root,.15+i*2.9,5.94,1.98);
    tube(p,ink,0,-.18,0,.35,.48,.35);ball(p,[amber,pink,aqua][i%3],0,-.43,-.02,.29,.10,.29);return p;
  });
  for(const x of [1.0,20.1,29.6]){
    const speaker=joint(root,x,0,2.25);round(speaker,ink,0,1.18,0,.88,2.32,.65);
    for(const y of [.65,1.55]){
      disc(speaker,steel,0,y,-.34,.72,.72,.10);disc(speaker,ink,0,y,-.41,.55,.55,.09);
      disc(speaker,0x81587c,0,y,-.48,.25,.25,.08);
    }
  }
  const low=joint(root,12.6,0,0);box(low,ink,0,1.32,0,2.85,.32,2.35);
  for(let i=-3;i<=3;i++)box(low,i%2?amber:ink,i*.39,1.31,-1.2,.37,.21,.09);
  const hoist=[-1.17,1.17].map(dx=>{
    const wire=joint(root,12.6+dx,6,1.04);box(wire,steel,0,-.5,0,.06,1,.06);return wire;
  });
  // Raised patch bay and striped kick wall. The top bevel shares the collision height.
  box(root,steel,26.55,rig.height/2,.22,5.8,rig.height,2.45);
  panel(root,"fascia.webp",26.55,1.57,-1.02,5.76,2.98);
  box(root,ink,26.55,rig.height-.11,0,5.85,.22,3.05);
  box(root,aqua,26.55,rig.height-.10,-1.54,5.85,.085,.075);
  for(let i=0;i<6;i++)box(root,i%2?cream:amber,23.68,.26+i*.48,-1.12,.30,.12,.1,.45);
  const cradle=joint(root,17,0,.78);box(cradle,ink,0,.59,0,1.8,1.17,.87);
  for(let j=-2;j<=2;j++)box(root,j%2?amber:ink,17+j*.63,.065,0,.35,.07,2.4);
  const wheel=joint(root,8,.93,.54);tube(root,steel,8,.45,.54,.52,.9,.52);
  tube(wheel,ink,0,0,0,1.24,.13,1.24);
  const looseShell=joint(wheel,0,.08,0);pot(looseShell,0,0,0);
  box(root,0x76513f,6.4,.59,1.92,2.75,.14,.69);
  for(const dx of [-1,1])box(root,ink,6.4+dx,.27,1.92,.14,.55,.55);
  for(let i=0;i<3;i++){const vase=joint(root,5.5+i*.78,.67,1.89);vase.scaling.setAll(.67+.12*i);pot(vase,0,0,0)}
  function pot(p,x,y,z){
    for(const [h,w,c] of [[.08,.55,clay],[.25,.84,clay],[.42,.94,0xcd8861],[.58,.77,clay],[.69,.66,amber]]){
      tube(p,c,x,y+h,z,w,.19,w);
    }
    tube(p,ink,x,y+.79,z,.50,.025,.50);
    for(let n=0;n<8;n++){const a=n*Math.PI/4;gem(p,cream,x+.445*Math.sin(a),y+.39,z+.445*Math.cos(a),.095,.16,.07)}
  }
  const shell=joint(cradle,0,.62,0);pot(shell,0,0,0);
  const voice=joint(cradle,0,1.50,0);tube(voice,aqua,0,0,0,.58,.16,.58);
  const beatLamp=joint(cradle,.69,.97,-.5);disc(beatLamp,amber,0,0,0,.24,.24,.08);
  // The pitch display and plug are physical readouts as well as HUD cues.
  const spectrum=joint(root,16.95,2.1,1.85);round(spectrum,ink,0,0,0,1.55,.72,.15);
  const pitchBars=Array.from({length:9},(_,i)=>{
    const bar=joint(spectrum,(i-4)*.142,-.22,-.10);box(bar,aqua,0,.12,0,.085,.24,.04);return bar;
  });
  const fittedLead=joint(cradle,.34,1.2,-.33);
  for(let i=0;i<8;i++)ball(fittedLead,i===0?amber:ink,.075*i,-.31*Math.sin(i/7*Math.PI),0,.115,.12,.11);
  const lead=joint(root,26.4,rig.height+.75,.72);
  disc(lead,ink,0,0,0,.89,.89,.22);disc(lead,amber,0,0,-.16,.67,.67,.10);disc(lead,ink,0,0,-.23,.35,.35,.10);
  const reel=joint(root),spool=joint(reel,0,1.19,0);
  for(const z of [-.28,.28])disc(spool,clay,0,0,z,1.72,1.72,.18);
  disc(spool,ink,0,0,-.39,1.38,1.38,.14);
  for(let i=0;i<6;i++){const a=i*Math.PI/3;box(spool,amber,.46*Math.cos(a),.46*Math.sin(a),-.51,.56,.10,.08,a)}
  box(reel,ink,0,.36,0,1.75,.38,.88);for(const d of [-.58,.58])disc(reel,steel,d,.18,-.35,.33,.33,.20);
  for(const dx of [-.33,.33])ball(reel,aqua,dx,1.38,-.62,.15,.14,.12);
  const sockets=plugs.map(({stripe,x},i)=>{
    const n=joint(root,x,0,.27);box(n,ink,0,.58,0,.70,1.16,.52);disc(n,cream,0,.85,-.30,.37,.37,.08);
    if(relay==="solo"||relay==="light"||relay==="rehearsal")n.setEnabled(false);
    sign(n,["I","II","III"][i],0,.39,-.32,.5,.3);
    const cable=joint(root,stripe,.2,0);for(let j=-3;j<=3;j++)box(cable,j%2?amber:ink,0,.10,j*.33,.24,.18,.32);
    const plug=joint(n,0,.85,-.38);disc(plug,aqua,0,0,0,.30,.30,.12);return {cable,plug};
  });
  const mix=joint(root,3.4,0,.87);box(mix,ink,0,.69,0,2.8,1.38,1.1);
  const meters=Array.from({length:8},(_,i)=>{
    const p=joint(mix,-1.09+i*.31,.58,-.58);box(p,i===7?amber:aqua,0,.22,0,.15,.46,.08);return p;
  });
  sign(mix,relay==="light"?"LIGHT DESK":relay?"MASTER":"CHANNEL 8",0,1.57,0,2.05,.39);
  const crew=[-2,1,5,10,14,19.4,21.5,29].map((x,i)=>s.person(root,x,0,2.69,i));
  const glider=joint(root);
  for(const side of [-1,1])gem(glider,side===1?amber:aqua,side*.55,0,0,1.38,.15,.92,side*.14);
  const shadow=joint(root);s.shadow(shadow,0,.028,0,1.12,.61);
  if(relay==="solo"||relay==="light"||relay==="rehearsal"){
    low.setEnabled(false);hoist.forEach(w=>w.setEnabled(false));spectrum.setEnabled(false);cradle.setEnabled(false);
  }
  const relayRender=relay==="solo"?soloStage(s,root,sign):relay==="rehearsal"?rehearsalStage(s,root,sign):relay==="light"?prismStage(s,root,sign):relay?leadStage(s,root,sign):null;
  s.flush();let cx;
  return {engine,scene,render(g,dt,reduced){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const ratio=Math.min(devicePixelRatio,1.5,1600/w);engine.setSize(Math.round(w*ratio),Math.round(h*ratio));
    const goal=g.x+g.face*.85;cx=cx==null||reduced||Math.abs(goal-cx)>7?goal:cx+(goal-cx)*(1-Math.exp(-10*dt));
    const cy=2.06+Math.max(0,g.y-.5)*.72;
    cam.position.set(cx,cy+3.45,-13.2);cam.setTarget(new BABYLON.Vector3(cx,cy,0));
    cam.fov=2*Math.atan(Math.max(14.6,9.9*w/h)/26.4);
    backdrop.position.x=cx*.75;backdrop.position.y=cy-5;backdrop.scaling.setAll(Math.max(1,1.25*h/w));
    const t=reduced?0:g.t;leaves.forEach(fn=>fn(t));crew.forEach((n,i)=>n.animate(t+i,g.won?"dance":"point",-1));
    artists.forEach((n,i)=>n.animate(t+i,g.step>i*2+1?"dance":"mix",-1));
    lamps.forEach((p,i)=>{p.rotation.z=.27*Math.sin(t*1.3+i);p.rotation.x=-.31});
    const buildStep=relay?13:g.step;
    low.position.y=buildStep>=3?2.64:0;hoist.forEach(w=>w.scaling.y=4.55-low.position.y);
    wheel.rotation.y=t*.95;looseShell.setEnabled(buildStep<2);
    pitchBars.forEach((b,i)=>{b.scaling.y=.6+.94*Math.abs(Math.sin(t*4+i*(buildStep===3?.6+g.a.dial*.38:1.2)))});
    fittedLead.setEnabled(buildStep>=9);
    reel.setEnabled(!relay&&g.boss);if(!relay){reel.position.set(g.reelX,0,.67);spool.rotation.z=-g.reelX}
    sockets.forEach(({cable,plug},i)=>{cable.setEnabled(buildStep===9+i&&!g.passed);plug.setEnabled(buildStep>9+i)});
    shell.setEnabled(buildStep>=7);voice.setEnabled(buildStep>=8);beatLamp.scaling.setAll(g.beat?1.38:.65);
    lead.setEnabled(buildStep<=4);meters.forEach((p,i)=>{p.setEnabled(relay||i<7||g.won);p.scaling.y=.71+.46*Math.sin(t*3+i)});
    glider.setEnabled(g.gliding);glider.position.set(g.x,g.y+2.08,0);
    shadow.position.set(g.x,g.x>=rig.wall?rig.height:0,0);
    if(relayRender)relayRender(g,t,dt,reduced);
    hero.animate(g,g.t);scene.render();
  }};
}
