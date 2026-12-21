// Lantern Tide uses the same reef and turtle family. The relay cables and
// flowers share their coordinates with the selectable points on the HUD.
function createLanternView({B,scene,mesh,group,add,material,aqua,amber,X,reduced}){
  const root=new B.TransformNode('Lantern Tide',scene);
  root.parent=group;
  function part(o,mat,x,y,z,scale=1){
    add(o,mat,x,y,z,scale);
    o.parent=root;
    return o;
  }
  const metal=material('TURTLE'),enamel=material('COMPASS');
  function light(name,color){
    const mat=new B.StandardMaterial(name,scene);
    mat.emissiveColor=B.Color3.FromHexString(color);
    return mat;
  }
  const low=light('Dormant','#315a73');
  const colors=['#adff7c','#53f4ff','#ffac62'].map((c,i)=>light(LanternTide.places[i],c));
  const dim=light('Unlit cable','#395d7d');
  const sockets=Array.from({length:7},(_,i)=>{
    const x=(i-3)*1.02,z=i%2?2.16:.84;
    const base=part(i?mesh.LotusSocket.clone('Lotus '+i):mesh.LotusSocket,metal,x,-1.31,z,.87);
    const orb=part(i?mesh.TidePearl.clone('Pearl '+i):mesh.TidePearl,low,x,-1.31,z,.82);
    const band=part(B.MeshBuilder.CreateTorus('Signal ring',{diameter:.77,thickness:.027,tessellation:32},scene),
      low,x,-1.31,z-.17);
    const pin=[X+x,-1.31,z+.11];
    return {base,orb,band,pin};
  });
  const wires=[];
  for(let i=0;i<7;i++)for(let j=i+1;j<Math.min(i+3,7);j++){
    if(i===2&&j===3)continue;
    const a=sockets[i].orb.position,b=sockets[j].orb.position,span=b.subtract(a);
    const cable=part(B.MeshBuilder.CreateCylinder('Link '+(i+1)+(j+1),{
      height:span.length(),diameter:.045,tessellation:8},scene),dim,0,0,0);
    cable.position=B.Vector3.Center(a,b);
    cable.rotationQuaternion=B.Quaternion.Identity();
    B.Quaternion.FromUnitVectorsToRef(B.Axis.Y,span.normalize(),cable.rotationQuaternion);
    const spark=part(B.MeshBuilder.CreateSphere('Charge',{diameter:.106,segments:5},scene),amber,0,0,0);
    wires.push({cable,spark,a,b,key:String(i+1)+(j+1)});
  }
  const compass=part(mesh.ShoreCompass,enamel,0,-2.01,1.85);
  const bell=material('JELLY',true);
  const bloom=Array.from({length:12},(_,i)=>{
    const o=part(i?mesh.MoonJelly.clone('Moon jelly '+i):mesh.MoonJelly,bell,0,0,0);
    o.jelly={beat:0,seed:i*2.39996,rate:1.55+.57*Math.sin(i*3.46+.3),scale:i===0?.89:.34+.29*Math.cos(i*2.14)**2};
    return o;
  });
  let active=false,done=false,time=0,reveal=0,linked=false,charge=-1,beat=0,storm=0;
  function show(s){
    const entering=!active;
    root.setEnabled(active=s.lantern.active);
    if(!active)return;
    const {route,charges,notes}=s.lantern;
    const run=LanternTide.storm(charges);
    linked=route.length===7;
    if(notes.length===4&&(!done||entering))reveal=entering||reduced?6:0;
    done=notes.length===4;
    storm=linked&&!run.clear?1:0;
    charge=+(notes.at(-1)??charges.at(-1)??-1);
    beat=entering||reduced?0:1;
    const next=route?LanternTide.links(route).next:['1'];
    sockets.forEach(({orb,base,band},i)=>{
      const index=String(i+1),site=(i-1)/2;
      const on=route.includes(index),power=i%2&&linked?run.power[site]:4;
      const mat=power===0?low:linked&&i%2?colors[site]:on?aqua:next.includes(index)?amber:low;
      orb.material=band.material=mat;
      orb.scaling.setAll(on?.55+.082*power:.46);
      base.setEnabled(!done);orb.setEnabled(!done);band.setEnabled(!done);
    });
    for(const w of wires){
      const reverse=route.includes(w.key[1]+w.key[0]);
      const live=reverse||route.includes(w.key);
      w.reverse=reverse;w.cable.material=live?aqua:dim;
      w.cable.setEnabled(!done);w.spark.setEnabled(!done&&live&&!reduced);
    }
    compass.setEnabled(done);
    bloom.forEach((o,i)=>o.setEnabled(done||i<notes.length));
  }
  function draw(dt){
    if(!active)return;
    if(reduced)dt=0;
    time+=dt;beat=Math.max(0,beat-dt*1.28);
    if(done)reveal=Math.min(6,reveal+dt);
    const t=time;
    sockets.forEach(({base,band},i)=>{
      base.rotation.y=t*(.22+.046*i);
      band.scaling.setAll(1+.086*Math.sin(t*2.25+i)+(linked&&i===1+charge*2?beat*.66:0));
    });
    for(const w of wires){
      if(!w.spark.isEnabled())continue;
      const u=(t*.91+Number(w.key)*.258)%1;
      B.Vector3.LerpToRef(w.a,w.b,w.reverse?1-u:u,w.spark.position);
    }
    if(done){
      const grow=Math.min(1,reveal*.84);
      compass.scaling.setAll(.016+.82*grow);
      compass.position.y=1.86+.094*Math.cos(t*1.4)-(1-grow)*1.42;
      compass.rotation.y=.29*Math.sin(t*.79)+Math.PI*2*(1-grow)**2;
      compass.rotation.x=-.18;
    }
    for(const [i,o] of bloom.entries()){
      if(!o.isEnabled())continue;
      const j=o.jelly,a=j.seed+t*(.19+.016*i);
      j.beat=t*j.rate+j.seed+.24*Math.sin(a*1.75);
      const lift=done?Math.max(0,Math.min(1,(reveal-i*.13)*.59)):1;
      const z=2.4+.76*Math.sin(j.seed+.4)+.27*Math.cos(a*1.74)-.126*Math.cos(j.beat);
      o.position.set(X+(i===0?2.45:3.85)*Math.sin(a),z-3.8*(1-lift),i===0?1.43:.32+1.06*Math.cos(a*1.23));
      o.scaling.setAll(j.scale*(.02+.98*lift));
      o.rotation.set(.12*Math.cos(a),.4*a,-.27*Math.cos(a)+.057*Math.sin(j.beat));
    }
  }
  root.setEnabled(false);
  return {show,draw,pins:sockets.map(s=>s.pin),leader:bloom[0],get active(){return active},
    showCompass(visible){compass.setEnabled(done&&visible)},
    get surge(){return reduced?0:storm*(.09+.083*Math.cos(time*1.56)+.11*beat)}};
}
