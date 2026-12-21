// All four chapters share a renderer. This valley has its own moving sky,
// shadow volume and camera origin beyond the Sky Islands draw distance.
function createThawView({B,P,scene,mesh,cam,reduced,put,shade,shadow}){
  const X=-810,root=new B.TransformNode('Frostline Basin',scene),casters=[];
  const finish=(name,type,alpha=false)=>shade(name,'HARBOUR '+type,alpha);
  const snow=finish('Snow crystals','THERMAL POWDER'),stone=finish('Glacier ridges','ALPINE');
  const water=finish('Mineral spring','THERMAL THAW'),timber=finish('Lodge windows','THERMAL LODGE');
  const pipe=finish('Heat loop','VESSEL'),hide=finish('Star hart coat','FUR FLANK');
  const fur=finish('Winter coat','FUR'),ice=finish('Glacier ice','SERAC');
  const flow=finish('Thermal flow','THERMAL VESSEL CONDUIT');
  const woods=finish('Frosted boughs','GRASS GROVE'),mist=finish('Steam','SPRAY',true);
  mist.backFaceCulling=false;
  const sky=B.MeshBuilder.CreateSphere('Polar sky',{diameter:260,segments:36},scene);
  sky.parent=root;sky.material=finish('Northern lights','CLOUDS');
  sky.material.setFloat('curtain',.65);
  // A single batch of gently drifting flakes. No particle timers during pause.
  const flurry=new B.Mesh('Basin snowfall',scene),flakeData=new B.VertexData();
  const positions=[],indices=[],normals=[],colors=[];
  for(let i=0;i<620;i++){
    const radius=.009+.012*(i%7)/6;
    for(const [x,y] of [[-1,-.6],[1,-.6],[0,1]]){
      positions.push((i*7.821%19)-9.5+x*radius,(i*5.746%8)+y*radius,(i*3.714%14)-7);
      normals.push(0,0,1);colors.push(i*5.746%8,.96,1,(i%13)/13);
      indices.push(indices.length);
    }
  }
  Object.assign(flakeData,{positions,indices,normals,colors});flakeData.applyToMesh(flurry);
  flurry.material=finish('Drifting snow','FLAKE',true);flurry.material.backFaceCulling=false;
  flurry.parent=root;flurry.position.x=X;
  // One reusable batch. Each hoof leaves a split impression which fades
  // back into the snow. Colour carries the footprint UV and creation time.
  const tracks=new B.Mesh('Hart tracks',scene),marks=new B.VertexData();
  tracks.parent=root;tracks.position.x=X;tracks.isPickable=false;
  tracks.material=finish('Soft impressions','TRACK',true);
  tracks.material.backFaceCulling=false;tracks.alphaIndex=-1;
  const count=64;
  marks.positions=new Float32Array(count*12);
  marks.colors=new Float32Array(count*16);
  marks.normals=new Float32Array(count*12);
  marks.indices=[];
  for(let j=0;j<count;j++){
    const i=j*4;
    marks.indices.push(i,i+1,i+2,i,i+2,i+3);
    for(let k=0;k<4;k++)marks.normals[j*12+k*3+1]=1;
  }
  marks.applyToMesh(tracks,true);
  let nextMark=0,dirty=false;
  function imprint(hoof,yaw,size){
    const p=B.Vector3.TransformCoordinates(P(.014-hoof.position.x,0,-.356),hoof.computeWorldMatrix(true));
    if(Math.hypot((p.x-X-poolX)/1.63,(p.z+poolY)/1.06)<1.04)return;
    const c=Math.cos(yaw)*size,s=Math.sin(yaw)*size;
    for(let i=0;i<4;i++){
      const x=i===1||i===2?1:-1,y=i>1?1:-1,k=nextMark*4+i;
      marks.positions.set([p.x-X+.095*x*c-.068*y*s,.005,p.z-.095*x*s-.068*y*c],k*3);
      marks.colors.set([x,y,time,1],k*4);
    }
    nextMark=(nextMark+1)%count;dirty=true;
  }
  const used=new Set();
  function part(name,x,y,z,material=pipe,size=1,parent=root,cast=true){
    const o=used.has(name)?mesh[name].clone(name+' instance',null,true):mesh[name];
    used.add(name);
    o.parent=parent;o.isPickable=false;o.material=material;o.scaling.setAll(size);
    o.setEnabled(true);
    if(cast)casters.push(o);
    return put(o,x+(parent===root?X:0),y,z);
  }
  const mask=(x,y,w,d)=>{
    const m=shadow(X+x,y,w,d,.018);m.parent=root;return m;
  };
  const apron=part('DriftField',0,0,-.007,snow,1,root,false);
  const skyline=[];
  for(let i=0;i<29;i++){
    const a=i*2.4,r=18+6*Math.sin(11*i)+3*(i%4);
    const ridge=part('IcePeak'+i%2,r*Math.sin(a),r*Math.cos(a),-1.74,stone,1,root,false);
    ridge.scaling.set(8+2*Math.sin(i),5.73+5.14*(.5+.5*Math.cos(i*5.4)),8.6);
    ridge.rotation.y=i*.916;
    skyline.push({ridge,a,height:ridge.scaling.y});
  }
  for(let i=0;i<24;i++){
    const a=i*2.4,d=8.49+3.51*Math.cos(i*3.4)**2;
    if(Math.cos(a)<-.42)continue;
    const trees=part('SnowPines',d*Math.sin(a),d*Math.cos(a),.43,woods,.7+.36*Math.sin(i*2.05),root,i%2===0);
    trees.rotation.y=a;
  }
  for(let i=0;i<9;i++){
    const a=i*2.4;
    if(Math.cos(a)<-.42)continue;
    part('BlueSeracs',8.12*Math.sin(a),8.12*Math.cos(a),.15,ice,.68+.58*Math.sin(a*4)**2).rotation.y=a;
  }
  const basinStart=root.getChildren().length;
  part('FrostLodge',4.45,.52,0,timber).rotation.y=-.23;
  part('HeatPump',-4.22,0,0);
  mask(4.45,.52,1.91,1.84);mask(-4.22,0,1.47,1.35);
  const poolX=-3.29,poolY=-2.7;
  part('PoolRim',poolX,poolY,0,snow);
  part('MineralPool',poolX,poolY,0,water).scaling.z=.65;
  const vapour=[];
  function vent(x,y,z,kind){
    for(let i=0;i<3;i++){
      const puff=B.MeshBuilder.CreatePlane('Plume',{size:1},scene);
      puff.billboardMode=B.Mesh.BILLBOARDMODE_ALL;puff.material=mist;puff.parent=root;
      vapour.push({puff,x:X+x,y,z,kind,seed:i/3+kind*.16});
    }
  }
  vent(-4.22,0,1.97,0);vent(5.29,.72,3.58,1);vent(poolX,poolY,.16,2);
  const pin=i=>[X+(i%4-1.5)*1.42,(1-(i>>2))*1.42,.28];
  function link(x,y,length,angle=0){
    const o=part('HotPipe',x,y,.252,flow);
    o.scaling.x=length/1.42;o.rotation.y=angle;return o;
  }
  link(-2.86,0,1.46);link(2.8,0,1.34);
  link(-4.22,-1.0,1.95,Math.PI/2);
  const sockets=Array.from({length:12},(_,i)=>{
    const [x,y]=pin(i),coil=i===1||i===10;
    const pad=part(coil?'ThermalCoil':'ColdSocket',x-X,y,0);
    const hub=part('LoopJoint',x-X,y,coil?.24:0);
    return {pad,hub,coil};
  });
  const pipes=Array.from({length:7},()=>link(0,0,1.42));
  const cursor=B.MeshBuilder.CreateTorus('Pipe cursor',{diameter:.83,thickness:.047,tessellation:40},scene);
  cursor.material=new B.StandardMaterial('Pipe marker',scene);
  cursor.material.emissiveColor=new B.Color3(1,.68,.09);cursor.parent=root;
  const basin=new B.TransformNode('Spring apron',scene);
  for(const child of [apron,...root.getChildren().slice(basinStart)])child.parent=basin;
  basin.parent=root;
  const convoy=createConvoyView({B,P,X,scene,root,part,finish,put,ice,timber,pipe,woods,mist,shadow,reduced});
  const ridge=createRidgeView({B,P,X,scene,root,part,finish,put,ice,timber,pipe,woods,mist,shadow,reduced});
  const bridge=createBridgeView({B,P,X,scene,root,part,finish,put,ice,timber,pipe,mist,reduced});
  // Keep a clear lane for the calf, including when the adult is at the water.
  const herd=[[-.16,-2.61,.69,.31,.83],[1.12,-3.88,.88,.34,.64],
    [1.98,3.06,1.22,.48,.87],[-2.31,3.17,1.43,.51,.59],[-.25,4.62,2.38,.36,.76]];
  const animals=herd.map(([x,y,rx,ry,size],i)=>{
    const body=part('StarHart',x,y,0,hide,size);
    const neck=part('HartNeck',.29,0,.91,fur,1,body);
    const head=part('HartHead',.246,0,.406,fur,1,neck);
    const ears=[-1,1].map(side=>part('HartEar',-.034,side*.105,.157,fur,1,head));
    const eyes=part('HartEyes',0,0,.102,fur,1,head,false);
    const tail=part('HartTail',-.585,0,.935,fur,1,body);
    const horns=part('SkyAntlers',0,0,0,fur,i===3?.42:1,head);
    horns.setEnabled(i!==1);
    const legs=[];
    for(let k=0;k<2;k++)for(const side of [-1,1]){
      const bend=k?-.13:.1;
      const thigh=part('HartThigh'+k,k?-.43:.322,side*.129,.8,fur,1,body);
      const hoof=part('HartHoof'+k,bend,0,-.4,fur,1,thigh);
      legs.push({thigh,hoof,k,side,bend,rest:Math.atan2(bend,.4),reach:2*Math.hypot(bend,.4)});
    }
    const breath=B.MeshBuilder.CreatePlane('Winter breath',{size:1},scene);
    breath.parent=root;breath.material=mist;breath.billboardMode=B.Mesh.BILLBOARDMODE_ALL;
    breath.isPickable=false;
    return {x,y,rx,ry,size,body,head,neck,ears,eyes,tail,legs,breath,contact:mask(x,y,.93*size,.37*size),
      theta:i*1.914+.57,stride:i*.183,walk:0};
  });
  const clamp=v=>Math.max(0,Math.min(1,v));
  const ease=v=>clamp(v)**2*(3-2*clamp(v));
  const arc=(from,to)=>Math.atan2(Math.sin(to-from),Math.cos(to-from));
  function animateHart(a,i,dt,snap){
    const {x,y,rx,ry,size,body,head,neck,tail,eyes,ears,contact,legs}=a;
    const wave=time*(.79+.11*i)+i*3.43;
    const pace=ease((Math.sin(wave)+.71)*1.66);
    // Stop before turning toward the spring. The calf follows a beat later.
    const t=!bridge.active&&i<2?clamp((arrival-i*.13)/(i?.87:.8)):0;
    a.theta+=dt*(.39+.062*i)*pace*(1-ease(t*10))/
      Math.max(.56,Math.hypot(rx*Math.sin(a.theta),ry*Math.cos(a.theta)));
    const loopX=x+rx*Math.cos(a.theta),loopY=y+ry*Math.sin(a.theta);
    const homeX=i?-1.96:-1.25,homeY=i?-3.68:-2.37;
    const approach=ease((t-.18)/.79);
    const pose=convoy.active?convoy.pose(i,time):ridge.active?ridge.pose(i,time):bridge.active?bridge.pose(i,time):null;
    const px=pose?pose.px:loopX+(homeX-loopX)*approach,py=pose?pose.py:loopY+(homeY-loopY)*approach;
    const tangent=Math.atan2(ry*Math.cos(a.theta),-rx*Math.sin(a.theta));
    const heading=Math.atan2(homeY-loopY,homeX-loopX);
    const homeAngle=Math.atan2(poolY-homeY-(i?.27:0),poolX-homeX);
    const yaw=pose?pose.yaw:tangent+arc(tangent,heading)*ease(t/.22)+arc(heading,homeAngle)*ease((t-.76)/.24);
    // A complete stride advances 0.55 model metres. Use actual travel so
    // changes in speed, scale and corner radius don't change the foot speed.
    if(dt>0&&!snap&&a.px!==undefined){
      const travel=Math.hypot(px-a.px,py-a.py)/size+.21*Math.abs(arc(body.rotation.y,yaw));
      a.stride+=travel/.55;
      a.walk+=(clamp(travel/(dt*.34))-a.walk)*(1-Math.exp(-dt*14));
    }else if(snap||reduced)a.walk=0;
    a.px=px;a.py=py;
    const nod=ease((t-.85)/.15)*ease(.79+.62*Math.sin(wave*1.51+i));
    const bob=.009*Math.sin(4*Math.PI*a.stride)*a.walk+.004*Math.sin(2.6*wave);
    put(body,X+px,py,size*(bob-.016*nod),yaw);
    neck.rotation.z=-(i?1.85:1.94)*nod+.042*Math.cos(wave*2.1)+.04*a.walk*Math.sin(4*Math.PI*a.stride);
    head.rotation.z=.64*nod+.061*Math.cos(wave)-.29*(1-pace)*(1-nod);
    head.rotation.y=.31*Math.sin(1.26*wave+i)*(1-.89*nod);
    tail.rotation.y=.39*Math.sin(4.1*wave);
    tail.rotation.z=.72-.59*Math.max(0,Math.sin(wave*2.7))**6;
    eyes.scaling.y=1-.97*Math.max(0,Math.cos(wave*1.92))**120;
    ears.forEach((ear,j)=>{
      const flick=Math.max(0,Math.cos(wave*(2.3+.5*j)+j*4))**12;
      ear.rotation.x=(2*j-1)*(.75+.13*Math.sin(wave*2+j)+.53*flick);
      ear.rotation.y=(2*j-1)*(.29*Math.sin(wave+j)+.27*flick);
    });
    contact.position.set(X+px,.018,-py);contact.rotation.y=yaw;
    const exhale=(time*(.39+i*.023)+.39*i)%1;
    const visible=!reduced&&exhale<.52&&nod<.8;
    a.breath.setEnabled(visible);
    if(visible||i<2){
      const muzzle=B.Vector3.TransformCoordinates(P(.391,0,-.071),head.computeWorldMatrix(true));
      if(visible){
        const age=exhale/.52;
        a.breath.position.copyFrom(muzzle);
        a.breath.position.x+=size*age*(.38*Math.cos(yaw)+.21);
        a.breath.position.z-=size*age*.38*Math.sin(yaw);
        a.breath.position.y+=.28*age*age;
        a.breath.scaling.setAll(size*.67*Math.sin(age*Math.PI));
      }
      if(i<2)water.setVector3(i?'calfSip':'leadSip',new B.Vector3(muzzle.x,muzzle.z,
        ease((.21-muzzle.y)/.09)*nod));
    }
    for(const leg of legs){
      const {thigh,hoof,k,side,bend,reach,rest}=leg;
      // Four-beat walk. The planted hoof travels back linearly in model
      // space, then lifts through a curved swing. Solve both joints together.
      const phase=(a.stride+(side<0?.5:0)+k*.24)%1;
      const swing=clamp((phase-.57)/.43);
      const dx=.55*a.walk*(.285-Math.min(.57,phase)+.57*ease(swing));
      const drop=.794+bob-.016*nod-.115*a.walk*Math.sin(Math.PI*swing)**2;
      const fold=Math.sign(bend)*Math.acos(clamp(Math.hypot(dx,drop)/reach))-rest;
      thigh.rotation.z=Math.atan2(dx,drop)+fold;
      hoof.rotation.z=-2*fold;
      if(phase<leg.previous&&dt>0&&a.walk>.35&&(!bridge.active||Math.abs(px)>3.15))imprint(hoof,yaw,a.size);
      leg.previous=phase;
    }
  }
  let active=false,time=0,building=false,won=false,roam=null,started=false;
  let fuel=0,thaw=0,desired=0,charge=0,span=0,pitch=0,arrival=0;
  const aim=P(X,0,1);
  function show(t,v,w,c){
    const entering=!active||convoy.active!==c.active||ridge.active!==(w.active&&!c.active)||bridge.active!==(v.active&&!w.active);
    active=t.active;root.setEnabled(active);
    convoy.show(c);
    ridge.show(c.active?{active:false}:w);
    bridge.show(w.active?null:v);
    basin.setEnabled(!bridge.active&&!ridge.active&&!convoy.active);
    sky.material.setFloat('curtain',convoy.active&&convoy.lit?1.16:.65);
    if(!active){roam=null;return}
    if(entering||!t.started){
      marks.positions.fill(0);dirty=true;
    }
    const r=FirstThaw.route(t.pipe),h=FirstThaw.shift(t.heat);
    started=t.started;building=started&&!r.done;won=h.done;
    flurry.setEnabled((convoy.active&&!convoy.lit||ridge.active&&!Snowbreak.read(w.fence,w.runs).done||r.done&&!won||bridge.active&&!LanternBridge.cross(v.trips).done)&&!reduced);
    desired=won?1.3:r.done?.08+t.heat.length*.095+h.stocks[1]*.045:0;
    charge=r.done?.21+.15*h.stocks[0]:.02;
    if(entering||reduced){fuel=charge;thaw=desired;arrival=+won}
    if(!won)arrival=0;
    sockets.forEach(({pad,hub,coil},i)=>{
      pad.setEnabled(building||coil);hub.setEnabled(started&&r.path.includes(i));
    });
    pipes.forEach((o,i)=>{
      o.setEnabled(t.pipe.length>i);
      if(!o.isEnabled())return;
      const [x,y]=pin(r.path[i]),[u,v]=pin(r.path[i+1]);
      o.position.set((x+u)*.5,.252,-(y+v)*.5);
      o.rotation.y=Math.atan2(v-y,u-x);
    });
    cursor.setEnabled(building);
    const [x,y]=pin(r.at);cursor.position.set(x,.24,-y);
    draw(0,entering);
  }

  function draw(dt,snap=false){
    if(!active)return;
    if(reduced)dt=0;
    time+=dt;
    bridge.draw(time,dt);convoy.draw(time,dt);ridge.draw(time,dt);
    const blend=reduced||snap?1:1-Math.exp(-dt*4.4);
    if(won)arrival=Math.min(1,arrival+dt*.19);
    fuel+=(charge-fuel)*blend;thaw+=(desired-thaw)*blend;
    timber.setFloat('stroke',fuel);water.setFloat('stroke',thaw);
    flow.setFloat('stroke',fuel);snow.setFloat('stroke',thaw);
    for(const {puff,x,y,z,kind,seed} of vapour){
      const t=(time*(.31+.047*kind)+seed)%1;
      puff.position.set(x+.61*t*t+.078*Math.sin(seed*14+time),z+1.32*t,-y);
      puff.scaling.setAll(.61+1.72*t);
      puff.visibility=Math.sin(t*Math.PI)*[1,fuel,thaw*.68][kind];
    }
    animals.forEach((a,i)=>animateHart(a,i,dt,snap));
    if(dirty){
      tracks.updateVerticesData(B.VertexBuffer.PositionKind,marks.positions,true);
      tracks.updateVerticesData(B.VertexBuffer.ColorKind,marks.colors);
      dirty=false;
    }
    tracks.material.setFloat('stroke',time);
    tracks.setEnabled(!reduced);
    const follow=roam==='herd',wide=roam==='wide';
    const frame=convoy.active?convoy.framing(roam):ridge.active?ridge.framing(roam):bridge.active?bridge.framing(roam):null;
    const target=frame?frame.target:follow?animals[0].body.position.add(P(-.31,-.45,.64)):building?P(X,0,.21):
      wide?P(X,0,1):won?P(X-2.03,poolY,.58):P(X,0,1.13);
    const targetPitch=frame?frame.pitch:follow?.28:building?1.13:wide?.46:won?.383:started?.49:.291;
    const targetSpan=frame?frame.span:follow?1.92:building?3.76:wide?7.65:won?3.88:6.98;
    B.Vector3.LerpToRef(aim,target,blend,aim);
    pitch+=(targetPitch-pitch)*blend;span+=(targetSpan-span)*blend;
  }
  function camera(angle,up,zoom,ratio){
    const portrait=ratio<1,free=!!roam;
    // The narrow-screen camera backs through the mountain ring. Lower
    // near-side peaks below the viewing corridor as the camera orbits.
    for(const {ridge,a,height} of skyline){
      const k=Math.max(0,Math.min(1,(Math.cos(a+angle)+.64)*2.5));
      ridge.setEnabled(k>0);
      ridge.scaling.y=height*k*k*(3-2*k);
    }
    const tilt=Math.min(1.49,Math.max(.086,pitch+up));
    const distance=zoom*Math.max(span*(portrait?1:1.67),span/((portrait?1:.72)*ratio*Math.tan(cam.fov/2)));
    const shift=portrait||free?0:distance*(ratio>1.42?.19:.09);
    const lower=portrait&&!free?distance*(innerHeight<640?.19:.148):0;
    const centre=aim.add(P(-shift*Math.cos(angle)+lower*Math.sin(tilt)*Math.sin(angle),
      -shift*Math.sin(angle)-lower*Math.sin(tilt)*Math.cos(angle),-lower*Math.cos(tilt)));
    cam.position=centre.add(P(distance*Math.sin(angle)*Math.cos(tilt),-distance*Math.cos(angle)*Math.cos(tilt),distance*Math.sin(tilt)));
    cam.setTarget(centre);sky.position.copyFrom(cam.position);
  }
  root.setEnabled(false);
  return {show,draw,camera,pin,casters,bridge,ridge,convoy,look(mode){roam=mode},get active(){return active}};
}
