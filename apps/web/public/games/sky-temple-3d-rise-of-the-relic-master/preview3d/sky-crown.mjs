// All coordinates below use engine Y-up space. Static detail is batched per material.
function paint(B,scene,name,hex,glow=0){
  const m=new B.StandardMaterial(name,scene);
  m.diffuseColor=B.Color3.FromHexString(hex);
  m.specularColor=new B.Color3(.17,.14,.12);
  m.emissiveColor=m.diffuseColor.scale(glow);
  return m;
}
function workshop(B,scene){
  const batches=new Map();
  function part(mesh,m,x,y,z){
    mesh.position.set(x,y,z);
    mesh.material=m;
    mesh.isPickable=false;
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(mesh);
    return mesh;
  }
  const drum=(m,x,y,z,top,bottom,height,n=8)=>part(B.MeshBuilder.CreateCylinder("flute",{diameterTop:top,diameterBottom:bottom,height,tessellation:n},scene),m,x,y,z);
  function oval(m,x,y,z,w,h,d){
    return part(B.MeshBuilder.CreateSphere("inlay",{segments:5,diameterX:w,diameterY:h,diameterZ:d},scene),m,x,y,z);
  }
  function finish(parent){
    for(const [mat,parts] of batches){
      const mesh=B.Mesh.MergeMeshes(parts,true,true);
      mesh.name="Crown "+mat.name;
      mesh.isPickable=false;
      if(parent)mesh.parent=parent;
      else mesh.freezeWorldMatrix();
    }
    batches.clear();
  }
  return {drum,oval,finish,part};
}

function sky(B,scene,world){
  // Directional sky so the cloud banks always stay beyond the playable islands.
  const m=new B.ShaderMaterial("Daybreak",scene,{
    vertexSource:`precision highp float;
    attribute vec3 position;
    uniform mat4 worldViewProjection;
    varying vec3 ray;
    void main(){ray=position;gl_Position=worldViewProjection*vec4(position,1.);}`,
    fragmentSource:`precision highp float;
    varying vec3 ray;
    uniform float time;
    uniform vec3 zenith;
    float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float noise(vec2 p){
      vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hash(a),hash(a+vec2(1.,0.)),f.x),
                 mix(hash(a+vec2(0.,1.)),hash(a+1.),f.x),f.y);
    }
    void main(){
      vec3 d=normalize(ray);
      float sun=max(dot(d,normalize(vec3(-.21,.22,-1.))),0.);
      vec3 air=mix(vec3(.61,.80,1.),zenith,smoothstep(-.19,.36,d.y));
      vec2 p=d.xz*3.5/(abs(d.y+.04)+.13)+vec2(time*.024,0.);
      float cloud=noise(p)*.55+noise(p*2.19)*.27+noise(p*4.52)*.12+noise(p*9.1)*.06;
      float bank=smoothstep(.37,.66,cloud-d.y*.22);
      vec3 fog=mix(vec3(.51,.66,.91),vec3(1.,.985,.95),smoothstep(.35,.72,cloud));
      vec3 col=mix(air,fog,bank)+vec3(.5,.29,.09)*pow(sun,13.)+vec3(1.,.9,.78)*pow(sun,330.);
      gl_FragColor=vec4(col,1.);
    }`
  },{attributes:["position"],uniforms:["worldViewProjection","time","zenith"]});
  m.backFaceCulling=false;
  m.setColor3("zenith",B.Color3.FromHexString({garden:"#1859c1",crystal:"#39158a",storm:"#271764",solar:"#df6742"}[world]));
  const dome=B.MeshBuilder.CreateSphere("Moving cloud sea",{diameter:500,segments:18},scene);
  dome.infiniteDistance=true;dome.isPickable=false;dome.material=m;
  return m;
}

export function buildCrown(B,scene,world,route,original){
  if(!B.ShaderMaterial || !B.Mesh?.MergeMeshes)return;
  const air=sky(B,scene,world);
  const cut=new B.Plane(0,0,1,-1000);
  for(const material of scene.materials){
    if(original.meshes.some(m=>m.material===material) || material.name.startsWith("Atlas "))material.clipPlane=cut;
  }
  scene.fogDensity=.0075;
  scene.fogColor=new B.Color3(.79,.85,1);
  scene.imageProcessingConfiguration.exposure=.99;
  scene.imageProcessingConfiguration.contrast=1.24;
  scene.lights[0].intensity=.8;
  scene.lights[0].groundColor=new B.Color3(.36,.34,.56);
  const {drum,part,oval,finish}=workshop(B,scene);
  const stone=paint(B,scene,"Sunstone","#dfc8a6"),slate=paint(B,scene,"Lapis","#283354");
  const gold=paint(B,scene,"Bronze","#e59732",.19),blue=paint(B,scene,"Aether",route.light,.54);
  const rock=paint(B,scene,"Crag",route.dark),leaf=paint(B,scene,"Cypress",world==="garden"?"#197654":route.stone);
  const water=paint(B,scene,"Cascade","#e0ffff",.24);
  const tex=scene.getEngine().getRenderingCanvas?.()?.getContext
    ? new B.DynamicTexture("Flow bands",{width:128,height:256},scene,false) : null;
  if(tex){
    const c=tex.getContext();
  c.fillStyle="#0b99c6";c.fillRect(0,0,128,256);
  for(let i=0;i<260;i++){
    const x=(i*53)%128,y=i*i*31%256,len=8+i%48;
    c.fillStyle=["#b7fffca8","#1484cabc","#ffffff77","#4ffffdc0"][i%4];
    for(const dy of [0,-256])c.fillRect(x,y+dy,1+i%4,len);
  }
  tex.update();water.diffuseTexture=tex;water.backFaceCulling=false;
  }
  for(const mesh of original.meshes){
    // Sky Garden's old ornamental portal stands behind the spawn and cuts
    // through the follow camera. Exclude its elevated, non-playable triangles.
    if(world==="garden" && mesh.name.startsWith("V3")){
      const p=mesh.getVerticesData("position"), indices=mesh.getIndices();
      const visible=[];
      const behind=k=>p[k*3+1]<-17.78 && Math.abs(p[k*3]+12)<5.5 && p[k*3+2]>.64;
      for(let i=0;i<indices.length;i+=3){
        if([indices[i],indices[i+1],indices[i+2]].some(behind))continue;
        visible.push(indices[i],indices[i+1],indices[i+2]);
      }
      if(visible.length===0)mesh.setEnabled(false);
      else if(visible.length!==indices.length)mesh.setIndices(visible);
    }
    if(/water_near|water_far/.test(mesh.name))mesh.material=water;
    const mat=mesh.material;
    if(mat?.albedoColor){
      if(/canopy|leaf/.test(mesh.name))mat.albedoColor.scaleInPlace(.64);
      if(/grass/.test(mesh.name))mat.albedoColor=B.Color3.FromHexString("#4a9f68");
      if(/gold/.test(mesh.name))mat.albedoColor=B.Color3.FromHexString("#e59524");
    }
  }
  function fall(x,y,z,r){
    // Taper downstream and push the lip out over the edge.
    const paths=[];
    for(let i=0;i<6;i++){
      const t=i/5, width=r*(.26-.06*t);
      paths.push([-1,0,1].map(k=>new B.Vector3(k*width,-t*r*4.6,r*(.91+.33*Math.sqrt(t)-.03*k*k))));
    }
    part(B.MeshBuilder.CreateRibbon("Water curtain",{pathArray:paths},scene),water,x,y+.07,z);
    for(let j=-2;j<=2;j++)oval(blue,x+j*r*.105,y+.04,z+r*.92,r*.14,r*.06,r*.16);
  }
  function palace(x,y,z,r,playable=false){
    if(!playable){
      drum(rock,x,y-r*.81,z,2*r,.32*r,r*1.5,9);
      drum(leaf,x,y-r*.07,z,2*r,1.92*r,r*.14,12);
      for(let i=0;i<9;i++){
        const a=i*2.4;
        drum(i%3?rock:slate,x+Math.cos(a)*r*.72,y-r*.48,z+Math.sin(a)*r*.72,.54*r,.03,r*(.8+i%4*.22),5);
      }
    }
    for(const side of [-1,1]){
      const px=x+side*r*.71;
      for(let i=0;i<3;i++){
        drum(leaf,px+side*r*i*.08,y+r*(.23+i*.04),z+r*(i*.32-.33),0,r*.25,r*(.65+i*.13),7);
      }
    }
    for(let i=0;i<8;i++){
      if(playable && i<4)continue; // open portico facing the jumping route
      const a=(i+.5)*Math.PI/4, px=x+Math.cos(a)*r*.57,pz=z+Math.sin(a)*r*.57;
      drum(stone,px,y+r*.51,pz,r*.115,r*.156,r*.99);
      for(const h of [.12,.87,.98])drum(gold,px,y+r*h,pz,r*.19,r*.2,r*.068);
      drum(slate,px,y+r*.06,pz,r*.26,r*.28,r*.12);
    }
    if(playable){
      for(const side of [-1,1]){
        const px=x+side*r*.68;
        drum(stone,px,y+r*.5,z,r*.11,r*.19,r);
        drum(gold,px,y+r*.89,z,r*.22,r*.18,r*.08);
        drum(gold,px,y+r*.14,z,r*.2,r*.23,r*.08);
      }
    }
    drum(slate,x,y+r*1.03,z,r*1.56,r*1.46,r*.13);
    drum(gold,x,y+r*1.12,z,r*1.57,r*1.59,r*.05);
    drum(stone,x,y+r*1.24,z,r*.92,r*1.52,r*.21);
    drum(slate,x,y+r*1.47,z,r*.30,r*1.06,r*.33);
    drum(gold,x,y+r*1.87,z,.01,r*.38,r*.65);
    oval(blue,x,y+r*2.16,z,r*.11,r*.19,r*.11);
    if(!playable)fall(x,y,z,r);
  }
  // Paving and a sun compass mark the first safe jumping-off point.
  const [ox,oy,oh]=route.origin;
  const brass=paint(B,scene,"Sun rays","#e9b345",.24);
  const opal=paint(B,scene,"Inlaid jade","#1c7188",.18);
  const dial=world==="garden"?2.75:2.15;
  drum(slate,ox,oh+.054,-oy,dial*2,dial*2,.105,32);
  drum(brass,ox,oh+.115,-oy,dial*1.95,dial*1.95,.025,32);
  drum(opal,ox,oh+.134,-oy,dial*1.87,dial*1.87,.02,32);
  drum(slate,ox,oh+.148,-oy,dial*1.55,dial*1.55,.015,32);
  for(let i=0;i<32;i++){
    const a=i*Math.PI/16;
    const mark=part(B.MeshBuilder.CreateBox("Sun tick",{width:i%4 ? .055:.14,height:.018,depth:dial*(i%4 ? .12:.23)},scene),
      i%4?brass:blue,ox+Math.sin(a)*dial*.83,oh+.16,-oy+Math.cos(a)*dial*.83);
    mark.rotation.y=a;
  }
  for(let j=0;j<8;j++){
    const angle=j*Math.PI/4;
    const ray=drum(brass,ox+Math.sin(angle)*dial*.49,oh+.164,-oy+Math.cos(angle)*dial*.49,.02,.29,dial*.47,4);
    ray.rotation.x=Math.PI/2;
    ray.rotation.y=angle;
    ray.scaling.z=.064;
  }
  const crown=route.islands.at(-1);
  palace(crown.x,crown.h,-crown.y,crown.r,true);
  const [sx,sy]=route.origin;
  for(const [u,v,h,r] of [[-13,46,8,8],[20,60,12,12],[43,44,6,9],[-44,59,15,10],[56,7,11,8],[-63,8,9,9],[6,-46,7,12]]){
    palace(sx+u,h,-sy-v,r);
  }
  for(const isle of route.islands.slice(0,2))fall(isle.x,isle.h,-isle.y,isle.r);
  for(const isle of route.islands.slice(2)){
    drum(blue,isle.x,isle.h+.03,-isle.y,isle.r*.96,isle.r*.96,.04,12);
    drum(slate,isle.x,isle.h+.06,-isle.y,isle.r*.84,isle.r*.84,.04,12);
  }
  // A tiered summit rises above the far approach in each world.
  const highX=sx+3,highZ=-sy-50;
  palace(highX,5,highZ,6);
  for(const side of [-1,1]){
    const x=highX+side*4;
    drum(slate,x,10,highZ,1.65,2,10);
    drum(gold,x,15,highZ,2,2,.4);
    drum(blue,x,16,highZ,.02,1.5,2);
  }
  finish();
  const shade=paint(B,scene,"Footfall","#070b23");
  shade.alpha=.54;
  const shadow=B.MeshBuilder.CreateDisc("Contact",{radius:.68,tessellation:30},scene);
  shadow.rotation.x=Math.PI/2;shadow.material=shade;shade.backFaceCulling=false;
  shadow.isPickable=false;
  const prize=B.MeshBuilder.CreatePolyhedron("Zenith star",{type:1,size:.57},scene);
  prize.position.set(crown.x,crown.h+1.35,-crown.y);prize.material=blue;
  return (time,claimed,hero,yaw,floor)=>{
    // Cut only foreground architecture behind the courier, never the rig.
    if(hero){
      shadow.setEnabled(Boolean(floor));
      if(floor){
        const atDial=Math.hypot(hero.x-ox,hero.y-oy)<dial;
        shadow.position.set(hero.x,floor.height+(atDial ? .18:.11),-hero.y);
        shadow.scaling.setAll(1/(1+Math.max(0,hero.h-floor.height)*.35));
      }
      cut.normal.set(-Math.sin(yaw),.64,Math.cos(yaw));
      cut.d=-(cut.normal.x*hero.x+cut.normal.y*hero.h-cut.normal.z*hero.y+2.59);
    }
    air.setFloat("time",time);
    if(tex)tex.vOffset=(time*.63)%1;
    prize.rotation.y=time*1.5;
    prize.position.y=crown.h+(claimed?3:1.35)+Math.sin(time*2)*.15;
    prize.material=claimed?gold:blue;
  };
}

export function dressCourier(B,scene,character){
  const head=character.transformNodes?.find(n=>n.name==="Head");
  if(!head)return;
  const {drum,oval,finish,part}=workshop(B,scene);
  const hair=paint(B,scene,"Midnight","#201731"),rim=paint(B,scene,"Violet edge","#402570");
  const gold=paint(B,scene,"Crown gold","#fdb031",.23),gem=paint(B,scene,"Heartstone","#12dffc",.6);
  const iris=paint(B,scene,"Iris","#230e39"),white=paint(B,scene,"Glint","#ffefd7",.12);
  const velvet=paint(B,scene,"Indigo","#35136a",.09);
  const palette={VioletCape:"#451789",DarkCloth:"#251944",GoldArmor:"#f7a62c",LightGold:"#ffda66",IndigoArmor:"#303680",Skin:"#da834e",CyanGem:"#0edfff"};
  for(const mesh of character.meshes){
    const m=mesh.material;
    if(!m)continue;
    if(["Hair","Eyes","VioletCape","CapeTrim"].includes(m.name))mesh.setEnabled(false);
    if(palette[m.name]){
      m.albedoColor=B.Color3.FromHexString(palette[m.name]);
      m.metallic=.16;m.roughness=.39;
    }
  }
  oval(hair,0,.21,-.13,1.09,.94,1.01);
  for(let i=-5;i<=5;i++){
    const u=i/5;
    const lock=drum(i%3?hair:rim,u*.45,.52-.22*u*u,-.24,0,.38,.93-.23*Math.abs(u),6);
    lock.rotation.x=-.55;lock.rotation.z=-u*.73-.24;
    const fringe=drum(hair,u*.42,.31-.19*u*u,.22-.18*u*u,.29,0,.43,5);
    fringe.rotation.z=-.45+u*.55;
  }
  oval(velvet,0,.17,0,1.01,.24,.94);
  for(const side of [-1,1]){
    oval(white,.17*side,-.014,.346,.205,.125,.059);
    oval(iris,.158*side,-.014,.373,.105,.122,.034);
    oval(white,.16*side,.01,.393,.032,.032,.017);
    oval(hair,.17*side,.059,.384,.246,.045,.04).rotation.z=.21*side;
    oval(gold,.22*side,.19,.404,.50,.062,.07).rotation.z=side*.23;
  }
  for(const [mat,size,z] of [[gold,.195,.48],[gem,.127,.548]]){
    const d=part(B.MeshBuilder.CreateBox("Diadem",{size},scene),mat,0,.192,z);
    d.rotation.z=.785;d.scaling.z=.42;
  }
  finish(head);
  const chest=character.transformNodes.find(n=>n.name==="Chest");
  if(chest){
    oval(velvet,0,.28,0,1.21,.4,1.06);
    oval(gold,0,.25,-.54,.42,.4,.13);
    oval(gem,0,.25,-.61,.27,.28,.1);
    finish(chest);
  }
  for(const side of ["L","R"]){
    const arm=character.transformNodes.find(n=>n.name==="UpperArm."+side);
    if(!arm)continue;
    oval(gold,0,-.04,0,.69,.55,.74);
    oval(velvet,0,.03,0,.64,.48,.74);
    for(const dir of [-1,1])oval(gem,0,0,.37*dir,.234,.205,.077);
    finish(arm);
  }
  if(chest)return mantle(B,scene,chest);
}

// Smooth visual heading only. Aim and movement remain immediate.
export function turnCourier(root,hero,dt,reduced){
  const delta=-hero.facing-root.rotation.y;
  const angle=Math.atan2(Math.sin(delta),Math.cos(delta));
  root.rotation.y+=angle*(reduced?1:1-Math.exp(-15*dt));
  if(!reduced){
    const bank=hero.moving?Math.max(-.14,Math.min(.14,angle*.22)):0;
    const lean=hero.grounded?(hero.moving?-.12:0):Math.max(-.19,Math.min(.18,hero.vH*.028));
    root.rotation.z+=(bank-root.rotation.z)*(1-Math.exp(-9*dt));
    root.rotation.x+=(lean-root.rotation.x)*(1-Math.exp(-10*dt));
  }
}

// A woven mantle attached to the chest joint. The shoulder line stays fixed
// while successive rows follow the runner with increasing lag.
function mantle(B,scene,chest){
  const rows=Array.from({length:14},()=>Array.from({length:11},()=>new B.Vector3()));
  function drape(time,motion){
    rows.forEach((row,i)=>row.forEach((v,j)=>{
      const t=i/13, u=j/5-1;
      const fold=Math.cos(u*9.42)*.075;
      const wave=Math.sin(time*5-t*6+u*1.6)*.11;
      v.set(u*(.53+t*.31)+t*Math.sin(time*3)*.065,
        .24-t*(1.65-motion*.58-.35*Math.abs(u))+wave*t,
        -.49-t*(.41+motion*.9)+fold*(.5+t)+wave*t);
    }));
  }
  drape(0,0);
  const mesh=B.MeshBuilder.CreateRibbon("Wind mantle",{pathArray:rows,updatable:true},scene);
  const color=[];
  rows.forEach((row,i)=>row.forEach((v,j)=>{
    const trim=i===12 || j===1 || j===9 || (i===5 && j===5);
    const rune=Math.abs(i-5)+Math.abs(j-5);
    const rgb=rune===3?[.99,.59,.13]:rune<2?[.06,.96,1]:trim?[1,.65,.24]:[.22,.055,.49];
    color.push(...rgb,1);
  }));
  mesh.setVerticesData(B.VertexBuffer.ColorKind,color);
  mesh.material=paint(B,scene,"Woven silk","#ffffff",.11);
  mesh.material.backFaceCulling=false;
  mesh.material.twoSidedLighting=true;
  mesh.parent=chest;mesh.isPickable=false;
  let amount=0;
  return (time,moving,dt)=>{
    amount+=(Number(moving)-amount)*(1-Math.exp(-6*dt));
    drape(time,amount);
    B.MeshBuilder.CreateRibbon("Wind mantle",{pathArray:rows,instance:mesh},scene);
  };
}
