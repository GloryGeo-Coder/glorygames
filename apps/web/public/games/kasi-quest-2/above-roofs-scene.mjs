import {choirCourse} from "./kite-choir-course.mjs";
import {signalCourse} from "./signal-clouds-course.mjs";
import {workshopCourse} from "./tailwind-course.mjs";
import {crosswindCourse} from "./crosswind-course.mjs";
import {lookoutStreet} from "./lookout-street.mjs";
import {avenue} from "./trees.mjs";
import {festivalStage} from "./festival-stage.mjs";
import {decks,flags,knotPosts} from "./above-roofs.mjs";

const coal=0x293348,linen=0xffe6b9,coral=0xef7256,teal=0x26beb1,gold=0xf6c156,purple=0x914b84;
const dyes=[teal,coral,gold];
export function choirScene(canvas,existing){return rooftopStage(canvas,existing,"choir")}
export function crosswindScene(canvas,existing){return rooftopStage(canvas,existing,"wind")}
export function workshopScene(canvas,existing){return rooftopStage(canvas,existing,"workshop")}
export function cloudsScene(canvas,existing){return rooftopStage(canvas,existing,"clouds")}
export function aboveRoofsScene(canvas,existing){return rooftopStage(canvas,existing,"roofs")}
function rooftopStage(canvas,existing,course){
  const wind=course==="wind",workshop=course==="workshop",clouds=course==="clouds",choir=course==="choir";
  const {engine,scene,sky,cam,s,sign,root,hero}=festivalStage(canvas,existing,true,"khayelitsha-vista.webp");
  const {box,ball,tube,joint,panel,round,gem}=s;
  sky.isEnabled=false;scene.fogColor=new BABYLON.Color3(.85,.65,.68);
  // Use a world-space cyclorama so the panorama is drawn in standalone and hosted WebGL.
  const vista=panel(root,"khayelitsha-vista.webp",0,-2.8,26,85,36);
  vista.material.disableLighting=true;vista.material.emissiveTexture=vista.material.diffuseTexture;
  vista.material.fogEnabled=false;
  const motion=[];
  function woodBeam(parent,x,y,z,length,angle){
    box(parent,0x895537,x,y,z,length,.14,.16,angle);
  }
  function kite(parent,id,scale=1,tailLinks=4){
    const spar=joint(parent);spar.scaling.setAll(scale);
    // Four sewn panels share a raised spine, so the cloth catches sunset light as it turns.
    const verts=[0,.91,0,.72,.10,0,0,-.83,0,-.72,.10,0,0,.10,-.19];
    const positions=[],colors=[],indices=[];
    for(let i=0;i<4;i++){
      const col=[dyes[id],linen,dyes[id],coal][i];
      for(const k of [i,(i+1)%4,4]){
        positions.push(...verts.slice(k*3,k*3+3));
        colors.push((col>>16)/255,((col>>8)&255)/255,(col&255)/255,1);
        indices.push(indices.length);
      }
    }
    const mesh=new BABYLON.Mesh("Stitched kite sail",scene),data=new BABYLON.VertexData(),normals=[];
    BABYLON.VertexData.ComputeNormals(positions,indices,normals);
    Object.assign(data,{positions,indices,normals,colors});data.applyToMesh(mesh);mesh.parent=spar;
    mesh.material=sailMaterial;mesh.isPickable=false;
    box(spar,gold,0,.03,-.20,.034,1.72,.036);
    const folds=[];let tip=spar;
    for(let i=0;i<tailLinks;i++){
      tip=joint(tip,0,i?-.33:-.81,0);folds.push(tip);
      box(tip,linen,0,-.16,0,.035,.34,.035);
      if(i<=id)for(const side of [-1,1])gem(tip,dyes[id],side*.12,-.23,-.02,.27,.17,.07,side*.36);
    }
    motion.push(t=>folds.forEach((link,i)=>link.rotation.z=.2+.20*Math.sin(t*3-i*.82+id)));
    return spar;
  }
  const sailMaterial=new BABYLON.StandardMaterial("Dyed woven cloth",scene);
  sailMaterial.backFaceCulling=false;sailMaterial.emissiveColor=new BABYLON.Color3(.16,.13,.12);
  motion.push(lookoutStreet(s,scene,root,decks));
  const plant=avenue(s,scene);
  for(const [i,x] of [-5,8.5,20,33,45.5,58].entries()){
    motion.push(plant(root,x,6.5+(i%2)*2,5.8+i%3*.4,i,i%3===0,-4.65));
  }
  for(const [left,right] of decks){
    const mid=(left+right)/2,w=right-left;
    box(root,coal,mid,-.30,0,w,.57,3.6);panel(root,"wood.webp",mid,.007,0,w,3.54,Math.PI/2);
    box(root,coral,mid,-.17,-1.83,w,.12,.12);
    for(let x=left+.32;x<right;x+=2){
      box(root,0x795740,x,-2.65,1.48,.22,5.3,.22);
      woodBeam(root,x+.69,-1.21,1.49,2.05,.81);
      tube(root,coal,x,.52,1.65,.078,1.04,.078);
    }
    box(root,gold,mid,1.05,1.65,w,.08,.08);
  }
  const table=joint(root,3,0,.88);
  for(const x of [-.85,.85])for(const z of [-.35,.35])box(table,coal,x,.49,z,.14,.98,.14);
  box(table,0xa26944,0,1,0,2.2,.15,1.1);panel(table,"wood.webp",0,1.083,0,2.15,1.06,Math.PI/2);
  for(let i=0;i<3;i++){tube(table,dyes[i],-.72+.32*i,1.24,0,.23,.31,.23);tube(table,linen,-.72+.32*i,1.41,0,.27,.035,.27)}
  const sample=kite(table,0,.54);sample.position.set(.62,1.65,.23);
  sign(root,choir?"APHIWE · KITE CHOIR":clouds?"SIGNAL SCHOOL":wind?"APHIWE · WIND SCHOOL":"APHIWE · KITE TABLE",3.1,3.0,1.65,3.4,.52);
  const maker=s.person(root,4.25,0,1.12,0);
  const crew=[s.person(root,17.45,0,1.18,4),s.person(root,31.98,0,1.15,1),s.person(root,57.7,0,1.15,3)];
  const signals=course!=="roofs"?[]:flags.map((f,i)=>{
    round(root,coal,f.mat,.08,0,2.45,.15,2.3);
    for(const d of [-.72,0,.72])box(root,gold,f.mat+d,.18,0,.15,.055,2.05);
    // Repeat each landmark's tail pattern along its flight path.
    for(let j=0;j<=i;j++){
      const u=(j+1)/(i+2),x=f.mat+(f.mast-f.mat)*u,y=2.8+Math.sin(u*Math.PI)*.75;
      const guide=joint(root,x,y,.9);
      if(i===0)gem(guide,teal,0,0,0,.43,.52,.10);
      if(i===1)for(const d of [-.1,.1])box(guide,coral,d,0,0,.095,.46,.09,-.18);
      if(i===2)for(const side of [-1,1])gem(guide,gold,side*.12,0,0,.32,.27,.10,side*.35);
      motion.push(t=>guide.rotation.z=.14*Math.sin(t*2+j));
    }
    const lamps=joint(root,f.mat,.2,0);box(lamps,teal,0,0,0,.92,.06,1.44);
    tube(root,coal,f.mast,1.95,1,.13,3.9,.13);ball(root,gold,f.mast,3.90,1,.25,.25,.25);
    const flag=kite(root,i,.77);flag.position.set(f.mast+.48,2.98,1);
    sign(root,["I","II","III"][i],f.mast,1.75,.79,.66,.52);
    return {lamps,flag};
  });
  const ambient=[];
  for(let i=0;i<9;i++){
    const art=kite(root,i%3,.46+i%3*.14);ambient.push(art);
    art.position.set(-10+i*9,5+i%3*.6,10+i%4*1.4);
  }
  // The boss trails two knotted ribbons behind its folded sail and shows which end is slack.
  const creature=joint(root,53.9,3.5,1.4),head=kite(creature,1,1.13);head.rotation.z=.23;
  for(const dx of [-.23,.23]){ball(creature,linen,dx,.13,-.24,.22,.20,.14);ball(creature,coal,dx,.13,-.32,.08,.09,.05)}
  creature.setEnabled(course==="roofs");
  const ribbons=course!=="roofs"?[]:knotPosts.map((x,i)=>{
    tube(root,coal,x,.84,.54,.12,1.68,.12);
    const knot=joint(root,x,1.61,.54);for(const side of [-1,1])gem(knot,dyes[i],side*.22,0,0,.53,.39,.22,side*.35);
    sign(root,i?"II":"I",x,.91,.39,.49,.42);
    const links=[];for(let j=0;j<7;j++){const u=(j+.5)/7;
      const link=joint(root,53.9+(x-53.9)*u,3.26-1.6*u,.95);
      box(link,j%2?linen:dyes[i],0,0,0,.54,.14,.075,i?-.5:.5);links.push(link)}
    return {knot,links};
  });
  const chart=joint(root,56.3,2.95,1.43);
  round(chart,coal,0,0,0,3.32,1.50,.13);box(chart,linen,0,0,-.09,3.13,1.29,.04);
  sign(chart,"WIND CHART",0,.42,-.14,2.05,.34);
  for(let i=0;i<3;i++){
    const x=(i-1)*.93,y=-.12+Math.sin(i*2)*.17;
    if(i<2)box(chart,coal,x+.46,y,-.125,.96,.06,.04,i===0?.16:-.3);
    gem(chart,dyes[i],x,y,-.17,.33,.36,.09);
  }
  const windCourse=choir?choirCourse(s,root,sign,kite):clouds?signalCourse(s,root,sign,kite):workshop?workshopCourse(s,root,sign,kite):wind?crosswindCourse(scene,s,root,sign,kite):null;
  const sail=kite(root,0,1.02);sail.rotation.x=1.11;sail.scaling.x=1.75;
  const trim=joint(sail);
  for(const side of [-1,1])for(let i=0;i<3;i++)gem(trim,dyes[i],side*(.22+i*.13),.08+i*.03,-.24,.13,.13,.04);
  const shadow=joint(root);s.shadow(shadow,0,.035,0,1.05,.62);
  s.flush();let cx;
  return {engine,scene,render(g,dt,reduced){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const scale=Math.min(devicePixelRatio,1.5,1600/w);engine.setSize(Math.round(w*scale),Math.round(h*scale));
    const look=g.x+1.2*g.face;
    cx=cx==null||reduced||Math.abs(cx-look)>8?look:cx+(look-cx)*(1-Math.exp(-10*dt));
    const cameraY=wind?2.35+Math.max(0,g.y-1)*.84:2.32+Math.max(0,g.y-.85)*.48;
    cam.position.set(cx,4.12+cameraY,-13.4);cam.setTarget(new BABYLON.Vector3(cx,cameraY,0));
    cam.fov=2*Math.atan(Math.max(14.5,9.8*w/h)/26.8);
    vista.position.x=7+cx*.73;
    vista.scaling.setAll(Math.max(1,1.28*h/w));
    vista.position.y=-2.8+cameraY-2.32;
    const t=reduced?0:g.t;
    motion.forEach(fn=>fn(t));ambient.forEach((k,i)=>{k.position.y=5+i%3*.6+.31*Math.sin(t*1.3+i);k.rotation.z=.25*Math.sin(t+i)});
    maker.animate(t,g.step?"point":"mix",g.step?1:-1);crew.forEach((n,i)=>n.animate(t+i,g.step>i+1?"dance":"point",-1));
    signals.forEach(({lamps,flag},i)=>{lamps.setEnabled(g.step===i+1&&g.charge>0);
      flag.position.y=g.step>i+1?3.26:2.1;flag.rotation.z=g.step>i+1?.22*Math.sin(t*3+i):.68});
    chart.setEnabled(course==="roofs"&&g.won);
    if(windCourse)windCourse(g,t);
    creature.position.y=3.59+.23*Math.sin(t*2.4)+(g.won?.85:0);creature.rotation.z=.14*Math.sin(t*2);
    ribbons.forEach(({knot,links},i)=>{const tied=g.step<=4+i;
      knot.setEnabled(tied);knot.rotation.z=g.knotOpen?.3:1.2;links.forEach((p,j)=>{p.setEnabled(tied);p.rotation.z=.13*Math.sin(t*(g.knotOpen?2:6)-j);p.position.z=.95+.14*Math.sin(t*2-j)})});
    trim.setEnabled(g.p.workshop?.step===10);hero.animate(g,g.t);sail.setEnabled(g.gliding||(wind&&!g.on&&g.flare>.05));sail.position.set(g.x,g.y+2.45,.02);sail.rotation.z=.12*g.face;
    shadow.position.x=g.x;shadow.setEnabled(workshop||decks.some(([l,r])=>g.x>=l&&g.x<=r));scene.render();
  }};
}
