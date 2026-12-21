// The sky archipelago has its own horizon beyond the valley camera range.
function createHarbourView({B,P,scene,mesh,cam,reduced,put,shade,shadow}){
  const root=new B.TransformNode('Sky Islands',scene),X=-410;
  const finishes=[],casters=[];
  function surface(name,kind,alpha=false){
    const mat=shade(name,'HARBOUR '+kind,alpha);
    finishes.push(mat);
    return mat;
  }
  const metal=surface('Brass and enamel','VESSEL'),rock=surface('Weathered basalt','CRAG');
  const timber=surface('Oiled oak','DOCK'),lens=surface('Fresnel glass','LENS');
  const dome=B.MeshBuilder.CreateSphere('Cloud sea',{diameter:240,segments:32},scene);
  dome.material=surface('Cloud banks','CLOUDS');dome.parent=root;
  const grove=surface('Wind in the trees','GRASS GROVE'),falls=surface('Island springs','CASCADE',true);
  const vapor=surface('Windblown mist','SPRAY',true);
  function haze(name,mat,x,y,z,size){
    const plane=B.MeshBuilder.CreatePlane(name,{size:1},scene);
    plane.material=mat;mat.backFaceCulling=false;plane.parent=root;
    plane.billboardMode=B.Mesh.BILLBOARDMODE_ALL;
    plane.scaling.setAll(size);
    return put(plane,X+x,y,z);
  }
  const used=new Set();
  function place(key,x,y,z,scale=1,mat=metal,parent=root,a=0){
    const m=used.has(key)?mesh[key].clone(key+' copy',null,true):mesh[key];
    used.add(key);m.parent=parent;m.material=mat;m.scaling.setAll(scale);
    return put(m,x+(parent===root?X:0),y,z,a);
  }
  function island(x,y,z,r,a,near=false){
    const crag=place('SkyCrag',x,y,z,r,rock,root,a);
    if(!near){
      crag.scaling.y*=.58+.36*Math.cos(a*5);
      crag.scaling.x*=1.12+.47*Math.sin(a*8);
    }
    const trees=place(near?'CloudGrove':'RidgeFirs',x,y,z,r,grove,root,a);
    trees.scaling.x=crag.scaling.x;
    trees.scaling.y*=near?.83+.2*Math.sin(x*2):.44+.23*Math.cos(x);
    if(near)casters.push(crag,trees,place('CloudPier',x,y,z,r*.92,timber));
    if(near){
      const theta=x>1?-.7:.65;
      const spring=place('MistFalls',x+.08*r*Math.sin(theta),y-.08*r*Math.cos(theta),z+.037,r*.83,falls,root,theta);
      spring.scaling.x*=x>0&&x<1?1.8:.84;
      haze('Spray',vapor,x+1.32*r*Math.sin(theta),y-1.32*r*Math.cos(theta),z-2.21*r,2.8*r);
      const shadeUnder=shadow(X+x,y+.31*r,r*.91,r*.61,z+.04);
      shadeUnder.parent=root;
    }
  }
  // Offset silhouette and height around the horizon so orbiting reveals new land.
  for(let k=0;k<15;k++){
    const a=2.4*k,d=14+(k*13%23);
    island(d*Math.sin(a),d*Math.cos(a),-4.7+10.8*(.5+.5*Math.sin(2.53*k)),.86+.24*(k*7%12),a);
  }
  const sites=[[0,-2.1,-.78,1.59],[-4.2,.26,.62,1.28],[.15,3.3,1.43,1.51],[4.18,.5,.35,1.22]];
  const pins=[],berths=[],boxes=[];
  sites.forEach(([x,y,z,r],i)=>{
    island(x,y,z,r,[.05,-.24,.18,.42][i],true);
    pins.push([X+x,y-.3,z+.97]);
    berths.push(P(X+x,y-r*1.08,z+1.13));
    if(i)boxes.push(place('Freight',x,y-.18,z+.13,.98,timber));
  });
  const tower=['BeaconBase','BeaconCore','BeaconCrown'].map((key,i)=>place(key,0,-2.1,i?1.24:-.68,1.13));
  const glow=new B.StandardMaterial('Signal fire',scene);
  glow.emissiveColor=new B.Color3(.46,.96,1);tower[1].material=lens;
  casters.push(...boxes,...tower);
  const halo=haze('Beacon glow',surface('Glow','SCATTER',true),0,-2.1,1.65,3.32);
  const beam=B.MeshBuilder.CreateCylinder('Sweeping beacon',{height:2,diameterBottom:.32,diameterTop:1.29,tessellation:32},scene);
  beam.material=surface('Light in mist','BEAM',true);
  beam.scaling.y=2.9;
  const axis=new B.TransformNode('Lighthouse turntable',scene);
  axis.parent=root;put(axis,X,-2.1,1.65);
  beam.parent=axis;beam.rotation.z=-Math.PI/2;beam.position.x=2.9;
  const rings=[0,1,2].map(()=>{
    const m=B.MeshBuilder.CreateTorus('Signal wave',{diameter:1,thickness:.018,tessellation:54},scene);
    m.material=glow;m.parent=root;return put(m,X,-2.1,1.61);
  });
  const hull=place('Skylark',0,0,0);
  place('Linen',0,0,0,1,surface('Woven envelope','CANVAS'),hull);
  const prop=place('SkylarkRotor',-.863,0,-.498,1,metal,hull);
  const crates=[-.34,0,.34].map(x=>place('Freight',x,0,-.814,.6,timber,hull));
  const pod=Array.from({length:7},(_,i)=>{
    const mat=surface('Sky whale '+i,'WHALE');
    const whale=place('CloudWhale',0,0,0,i===0?1.12:.31+.082*i,mat);
    whale.alwaysSelectAsActiveMesh=true;
    // Concentric flight paths leave room for fins. Neighbours can accelerate
    // independently without overtaking or drifting into the lead whale.
    const lane=Math.ceil(i/3);
    return {whale,lane,rate:[.148,.131,.107][lane],phase:2*Math.PI*i/3+.57+.74*lane,r:4.2+2.5*lane};
  });
  // Three generators share a shaft height, but wind speed and sail span
  // differ. Keep each pivot in the hub so the blades clear the tower.
  const enamel=surface('Painted spruce','VESSEL MILL');
  const mills=sites.slice(1).map(([x,y,z],i)=>{
    const mast=place('GustTower',x,y,z+.03,1,enamel);
    const rotor=place('SunSails',x,y-.59,z+1.71,1,enamel);
    rotor.rotation.z=.31+i*.57;
    casters.push(mast,rotor);
    return {mast,rotor};
  });
  const deck=place('WindDeck',0,-5.75,1.3,1,timber);
  casters.push(deck);
  const cradles=WindNursery.targets.map((goal,i)=>{
    const x=(i-1)*1.015,y=i===1?-5.6:-6.04;
    const nest=place('PetalNest',x,y,1.38);
    const pigment=['JADE','AMBER','IRIS'][i];
    const egg=place('AetherEgg',x,y,1.976,1,surface('Shell '+i,'EGG '+pigment));
    const ray=place('SunRay',0,0,0,1,surface('Ray '+i,'MANTA '+pigment));
    ray.alwaysSelectAsActiveMesh=true;
    const lamps=Array.from({length:goal},(_,j)=>{
      const a=(j-(goal-1)*.5)*.44;
      const lamp=B.MeshBuilder.CreateSphere('Heat bead',{diameter:.088,segments:7},scene);
      lamp.parent=root;lamp.material=glow;
      return put(lamp,X+x+.47*Math.sin(a),y-.47*Math.cos(a),1.474);
    });
    casters.push(nest,egg);
    const spark=haze('Hatch glow',halo.material,x,y-.12,1.98,1);
    return {nest,egg,ray,lamps,spark,launch:1};
  });
  let nursery=false,subject=-1,focus=-1,hatched=false;
  function showNursery(n,entering){
    const switching=entering||nursery!==n.active;
    nursery=n.active;
    if(switching)subject=-1;
    const f=WindNursery.flow(n.orders);
    hatched=f.done;
    focus=n.started&&n.sails.length<3?n.sails.length:-1;
    deck.setEnabled(nursery);
    mills.forEach(({mast,rotor},i)=>{
      mast.setEnabled(nursery&&n.started);
      rotor.setEnabled(nursery&&i<n.sails.length);
      rotor.scaling.setAll(.54+.18*Number(n.sails[i]||1));
    });
    cradles.forEach((c,i)=>{
      const full=f.fill[i]===WindNursery.targets[i];
      c.nest.setEnabled(nursery);
      c.egg.setEnabled(nursery&&!full);
      c.egg.material.setFloat('stroke',f.fill[i]/WindNursery.targets[i]);
      c.lamps.forEach((lamp,j)=>lamp.setEnabled(nursery&&j<f.fill[i]));
      if(!c.ray.isEnabled()&&full)c.launch=switching||reduced?1:0;
      c.ray.setEnabled(nursery&&full);
      c.spark.setEnabled(nursery&&full&&c.launch<1);
    });
    if(!nursery)return;
    target=focus<0?P(X,-5.75,hatched?2.67:2.03):mills[focus].mast.position.add(P(0,0,1.39));
  }
  function flyRays(dt){
    mills.forEach(({rotor},i)=>{
      rotor.rotation.z-=dt*(.36+.24*WindNursery.wind[i]);
    });
    cradles.forEach((c,i)=>{
      const {egg,ray}=c;
      const beat=time*(1.61+i*.194)+i*2.37;
      egg.rotation.z=.05*Math.sin(beat);
      if(!ray.isEnabled())return;
      c.launch=Math.min(1,c.launch+dt*.43);
      const k=c.launch*c.launch*(3-2*c.launch);
      c.spark.scaling.setAll(.2+2.8*Math.sin(c.launch*Math.PI));
      if(c.launch===1&&c.spark.isEnabled())c.spark.setEnabled(false);
      const a=time*(.32+.047*i)+2.094*i+.17*Math.sin(beat*.39);
      const rx=1.66+.61*i,ry=1.04+.33*i;
      const dest=P(X+rx*Math.cos(a),-5.6+ry*Math.sin(a),2.91+.57*i+.197*Math.sin(beat));
      B.Vector3.LerpToRef(egg.position,dest,k,ray.position);
      ray.position.y+=.55*Math.sin(k*Math.PI);
      ray.rotation.y=Math.atan2(ry*Math.cos(a),-rx*Math.sin(a));
      ray.rotation.x=.31+.15*Math.sin(a*2);
      ray.rotation.z=.15*Math.cos(beat)+.39*(1-k);
      ray.scaling.setAll((.21+.49*k)*(1-.085*i));
      ray.material.setFloat('stroke',beat*1.37);
    });
  }
  const line=createSkyrailView({B,P,X,root,scene,place,casters,rock,grove,surface,glow,reduced});
  const passage=createAuroraView({B,P,X,root,scene,place,casters,rock,grove,surface,cradles,dome,reduced});
  function framing(){
    if(passage.active)return passage.span;
    if(line.active)return free&&subject===-1&&!watch&&line.wide?7.3:line.span;
    if(subject>=0)return 1.21;
    if(watch)return 2.25;
    if(free)return 6.3;
    if(nursery)return focus>=0?2.47:hatched?3.44:2.26;
    return mode===1?6.42:mode===0?2.55:3.84;
  }
  let active=false,time=0,mode=0,watch=false,free=false,at=-1,bank=0,arrival=1;
  let start=P(0,0,0),end=start,aim=P(0,0,0),target=aim,distance=0,span=0;
  function show(s){
    const h=s.harbour,entering=!active;
    root.setEnabled(active=h.active);
    if(!active)return;
    if(entering)watch=free=false;
    const lift=CloudHarbour.lift(h.cells),trip=CloudHarbour.trip(h.legs);
    mode=trip.done?2:lift.full?1:0;
    const dest=trip.at;
    if(entering||dest!==at){
      at=dest;
      start=hull.position.clone();end=berths[at].clone();
      if(trip.done)end.addInPlace(P(1.9,.32,1.22));
      arrival=entering||reduced?1:0;
      if(arrival===1)hull.position.copyFrom(end);
    }
    bank=lift.full?0:(lift.bow-lift.stern)*.041;
    boxes.forEach((o,i)=>o.setEnabled(!h.legs.includes(String(i+1))));
    crates.forEach((o,i)=>o.setEnabled(i<trip.hold));
    tower.forEach((o,i)=>o.setEnabled(i<h.built));
    axis.setEnabled(h.built===3);halo.setEnabled(h.built===3);
    for(const mat of finishes)mat.setFloat('beacon',Number(h.built===3));
    rings.forEach(o=>o.setEnabled(h.built===3));
    pod.forEach(({whale},i)=>whale.setEnabled(i>3||h.built===3));
    target=mode===0?P(X,-3.35,.48):mode===1?P(X,0,.94):P(X,-2.1,1.58);
    showNursery(s.nursery,entering);
    line.show(s.rail,entering);
    passage.show(s.aurora,entering);
    if(passage.active)target=passage.aim;
    else if(line.active)target=line.aim;
    if(entering||reduced){aim=target.clone();span=framing()}
  }
  function draw(dt){
    if(reduced)dt=0;
    time+=dt;
    if(nursery)flyRays(dt);
    line.draw(dt);
    passage.draw(dt);
    arrival=Math.min(1,arrival+dt*.62);
    const f=arrival*arrival*(3-2*arrival),arch=Math.sin(Math.PI*f);
    B.Vector3.LerpToRef(start,end,f,hull.position);
    hull.position.y+=arch*1.87+.068*Math.sin(time*1.67);
    hull.rotation.z=bank+.035*Math.sin(time*1.18)+.18*Math.sin(f*2*Math.PI);
    const heading=Math.atan2(start.z-end.z,end.x-start.x);
    hull.rotation.y=.16*Math.sin(.64*time)+arch*heading;
    prop.rotation.x+=dt*(6+arch*14);
    axis.rotation.y=.34+time*.67;
    for(const mat of [rock,grove,timber])mat.setVector3('airship',hull.position);
    rings.forEach((o,i)=>{
      const u=(time*.32+i/3)%1;
      o.scaling.set(1.13+u*3,1,1.13+u*3);
      o.position.y=1.56+u*.7;o.visibility=.88*(1-u);
    });
    for(const [i,{whale,lane,phase,rate,r}] of pod.entries()){
      const t=time*rate+phase,side=lane===1?1:-1;
      const a=t+.19*Math.sin((1.4+i*.14)*t+phase),w=side*r,d=2.28+2.46*lane;
      const z=4.32+.43*Math.sin(t*1.67+phase)+.12*Math.sin(t*5)+.29*(i%3);
      put(whale,X+w*Math.cos(a),d*Math.sin(a)+5.4,z,Math.atan2(d*Math.cos(a),-w*Math.sin(a)));
      whale.rotation.z=.105*Math.cos(t*1.67+phase);
      whale.rotation.x=side*.21*Math.cos(a)+.074*Math.sin(t*3.1);
      whale.material.setFloat('stroke',time*(1.01+.093*i)+phase+.18*Math.sin(a));
    }
    const blend=reduced?1:1-Math.exp(-dt*4);
    const size=framing();
    span+=(size-span)*blend;
    const point=passage.active?target:line.active&&free&&line.wide?P(X,-5,1.47):subject>=0?cradles[subject].ray.position:watch?pod[0].whale.position:free&&!line.active?P(X,nursery?-1:0,1):target;
    B.Vector3.LerpToRef(aim,point,blend,aim);
  }
  function camera(angle,up,zoom,ratio){
    const portrait=ratio<1;
    const pitch=Math.min(1.27,(passage.active?passage.pitch:line.active?(line.wide?.24:.118):subject>=0?.39:watch?.14:mode===1||nursery&&focus<0?.395:.19)+up);
    distance=zoom*Math.max(span*(portrait?1:1.71),span/((portrait?1:.72)*ratio*Math.tan(cam.fov/2)));
    const shift=portrait||free?0:distance*(ratio>1.42?.19:.09);
    const lower=portrait&&!free?distance*(innerHeight<640?.18:.153):0;
    const centre=aim.add(P(-shift*Math.cos(angle)+lower*Math.sin(pitch)*Math.sin(angle),
      -shift*Math.sin(angle)-lower*Math.sin(pitch)*Math.cos(angle),-lower*Math.cos(pitch)));
    cam.position=centre.add(P(distance*Math.sin(angle)*Math.cos(pitch),-distance*Math.cos(angle)*Math.cos(pitch),distance*Math.sin(pitch)));
    cam.setTarget(centre);dome.position.copyFrom(cam.position);
  }
  root.setEnabled(false);
  return {show,draw,camera,pins,casters,look(mode){
    line.look(mode);
    passage.look(mode);
    free=mode!==null;watch=mode==='follow';subject=Number.isInteger(mode)?mode:-1;
  },get windDriven(){return nursery&&mills[0].rotor.isEnabled()},get active(){return active}};
}
