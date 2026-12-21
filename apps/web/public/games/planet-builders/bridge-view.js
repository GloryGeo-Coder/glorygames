// The gorge shares the basin's lighting, mountains and articulated herd.
function createBridgeView({B,P,X,scene,root,part,finish,put,ice,timber,pipe,mist,reduced}){
  const {cross,build,kits}=LanternBridge;
  const group=new B.TransformNode('Lantern Bridge',scene);
  const place=(name,x,y,z,mat,size=1,cast=true)=>{
    const o=part(name,x,y,z,mat,size,root,cast);
    o.parent=group;
    return o;
  };
  const river=finish('Ice current','RUNOFF'),falls=finish('Falling water','FALLS');
  const beacon=finish('Golden wicks','VESSEL WICK'),deck=finish('Cedar and copper','VESSEL DECK');
  const halo=finish('Lamplight','AUREOLE',true);
  halo.backFaceCulling=false;
  const bank=finish('Lantern snow','POWDER THERMAL RIVERBANK');
  place('RiftBanks',0,0,0,bank,1,false);
  place('RiftCliffs',0,0,0,ice);
  place('GlacialRun',0,0,0,river,1,false);
  place('VeilFalls',0,0,0,falls,1,false);
  place('FrostLodge',4.37,3.48,.07,timber,.79).rotation.y=-.37;
  for(const sign of [-1,1]){
    place('WatchLight',sign*2.97,1.21,0,beacon);
    place('BridgePier',sign*.9,0,0,pipe);
  }
  function glow(name,material,x,y,z,size){
    const m=B.MeshBuilder.CreatePlane(name,{size},scene);
    m.parent=group;m.billboardMode=B.Mesh.BILLBOARDMODE_ALL;
    m.material=material;m.isPickable=false;
    return put(m,X+x,y,z);
  }
  const lamps=[-1,1].map(sign=>glow('Beacon glow',halo,sign*2.97,1.21,2.18,1.74));
  const spray=Array.from({length:8},()=>glow('Glacial spray',mist,0,5.4,-1,1.95));
  const floes=Array.from({length:14},(_,i)=>place('IceRaft',0,0,-1.36,bank,.24+.32*((i*7)%11)/10,false));
  const guide=place('GuideLantern',-3,0,1.64,beacon,1,false);
  const gleam=glow('Lantern glow',halo,-3,0,1.64,1.62);
  const spans=[-1.8,0,1.8].map(x=>Object.fromEntries(Object.entries(kits).map(([k,name])=>
    [k,place('Span'+name,x,0,0,deck)])));
  const slots=[[-3.78,-.78],[-4.92,-1.57],[-4.84,.42],[-4.09,1.69],[5.36,-.64]];
  const letters='ABCD';
  let active=false,stage,party,prior,lanes,elapsed=0,duration=0,built=0,placing=1;
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  function show(v){
    const entering=!active;
    active=!!v?.active;group.setEnabled(active);
    if(!active){duration=0;return}
    const before=stage;
    stage={...v};party=cross(v.trips);
    // Use bank order for the lanes even when the pair is picked in reverse.
    lanes=[...party.last].sort((a,b)=>slots[letters.indexOf(a)][1]-slots[letters.indexOf(b)][1]);
    built=v.spans.length;
    placing=!reduced&&!entering&&built>before.spans.length?0:1;
    spans.forEach((options,i)=>{
      for(const [k,o] of Object.entries(options))o.setEnabled(k===v.spans[i]);
    });
    const forward=!entering&&v.trips.length===before.trips.length+1&&!party.first;
    prior=forward?cross(before.trips):party;
    elapsed=0;duration=forward&&!reduced?3.6+.15*(prior.charge-party.charge):0;
    guide.setEnabled(build(v.spans).done);gleam.setEnabled(guide.isEnabled());
  }
  function pose(i,time){
    const k=letters[i],east=i===4||party.east.includes(k);
    const [west,y]=slots[i],x=east?Math.abs(west):west;
    const facing=east?Math.PI:0;
    const idle=Math.sin(time*(.53+.14*i)+i*3.2)*.21;
    const lane=lanes.indexOf(k);
    if(!duration||lane<0)return {px:x,py:y,yaw:facing+idle};
    // Approach the near abutment before converging on the two clear lanes.
    // Don't steer diagonally across the open water at either end.
    const side=east?1:-1;
    const t=Math.max(0,Math.min(1,(elapsed-lane*.19)/(duration-.19)));
    const distance=Math.abs(x);
    const u=t*(2*distance+1.7)-.43;
    const along=Math.max(-distance,Math.min(distance,u-distance));
    const line=party.last.length===1?0:lane===0?-.374:.374;
    const bend=smooth((Math.abs(along)-2.62)/(distance-2.62));
    const py=line+(y-line)*bend;
    const heading=east?0:Math.PI;
    const turn=Math.atan2((line-y)*1.14,distance-2.62)*side;
    const tilt=turn*Math.sin(bend*Math.PI)*-Math.sign(along);
    return {px:side*along,py,yaw:heading+tilt+Math.PI*smooth((t-.885)/.115)+idle*smooth((t-.9)/.1)};
  }
  function draw(time,dt){
    if(!active)return;
    placing=Math.min(1,placing+dt*1.84);
    spans.forEach((options,j)=>{
      const piece=options[stage.spans[j]];
      if(piece)piece.position.y=j===built-1?1.06*(1-smooth(placing)):0;
    });
    floes.forEach((f,i)=>{
      const t=(time*(.58+i%4*.054)+i*7.49)%16;
      put(f,X+1.58*Math.sin(i*21.4)+.19*Math.cos(t+i),4.95-t,-1.353+.009*Math.sin(3*t+i),i+.19*t);
    });
    spray.forEach((p,i)=>{
      const k=(time*.55+i*.377)%1;
      put(p,X+1.39*Math.sin(i*7.8)+.16*k,5.34-k,-1.38+k*1.26);
      p.scaling.setAll(1.68*Math.sin(k*Math.PI));
    });
    lamps.forEach((p,i)=>p.scaling.setAll(.94+.07*Math.cos(i+time*3.1)));
    if(duration)elapsed=Math.min(duration,elapsed+dt);
    const step=duration?smooth(elapsed/duration):1;
    const origin=prior.returning?2.22:-2.22,dest=party.returning||party.done?2.22:-2.22;
    put(guide,X+origin+(dest-origin)*step,.04,1.77+.126*Math.sin(time*2.24)+.36*Math.sin(step*Math.PI),.36*Math.sin(time));
    gleam.position.copyFrom(guide.position);
    if(elapsed>=duration)duration=0;
  }
  function framing(roam){
    if(duration){
      const zoom=Math.sin(elapsed/duration*Math.PI)**2;
      return {target:P(X+(guide.position.x-X)*zoom,0,.26+.3*zoom),span:6.28-2.63*zoom,pitch:.372-.119*zoom};
    }
    const close=roam==='watch';
    const target=close?P(X+4.14,.12,.63):P(X,.15,.26);
    return {target,span:close?2.42:roam?7.64:6.28,pitch:close?.24:roam?.46:.372};
  }
  group.setEnabled(false);
  return {show,draw,pose,framing,skip(){duration=0},get active(){return active},get moving(){return duration>0}};
}
