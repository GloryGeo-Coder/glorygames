// The crawler drives up the chosen cutting, pushes a bow wave and reverses.
// The save records the ploughed result immediately, even mid-animation.
function createRidgeView({B,P,X,scene,root,part,finish,put,ice,timber,pipe,woods,mist,shadow,reduced}){
  const pass=new B.TransformNode('Snowbreak Ridge',scene);
  pass.parent=root;
  function add(name,x,y,z,mat,size=1,cast=true){
    const m=part(name,x,y,z,mat,size,root,cast);
    m.parent=pass;
    return m;
  }
  const snow=finish('Snowpack','THERMAL POWDER'),lamp=finish('Sodium','VESSEL WICK');
  const glow=finish('Flare','AUREOLE',true);
  glow.backFaceCulling=false;
  add('SnowPass',0,0,0,finish('Groomed tracks','THERMAL POWDER RIDGE'),1,false);
  add('SnowSpurs',0,0,0,ice);
  add('FrostLodge',4.86,1.41,0,timber,.73).rotation.y=-.68;
  for(const [i,x] of [-5.4,5.92,-4.74,5.38].entries())
    add('SnowPines',x,i<2?3.7:-3.4,i<2?.24:0,woods,i<2?.85:.46).rotation.y=i;
  const lanes=[-2.8,0,2.8].map(x=>({
    bank:add('SnowDrift',x,1.12,0,snow),
    post:add('SnowStaff',x-1.12,1.04,0,lamp)
  }));
  const fence=add('Baffle',0,2.21,0,timber);
  const rig=add('Snowcat',0,-1,0,pipe),blade=add('Blade',0,0,0,pipe);
  blade.parent=rig;
  const flare=add('RoofFlare',0,-1,1.29,lamp,1,false);
  const contact=shadow(X,-1,.98,.83);contact.parent=pass;
  function sprite(name,mat,size){
    const m=B.MeshBuilder.CreatePlane(name,{size},scene);
    m.parent=pass;m.material=mat;m.isPickable=false;m.billboardMode=B.Mesh.BILLBOARDMODE_ALL;
    return m;
  }
  const light=sprite('Amber scatter',glow,1.41);
  const snowdust=Array.from({length:12},()=>sprite('Blade spray',mist,.79));
  let active=false,state,prior,clock=1;
  const loc=i=>(i-1)*2.8;
  const ease=x=>x<0?0:x>1?1:x*x*(3-2*x);
  function show(v){
    const move=active&&v.active&&v.runs.length===state.runs.length+1;
    active=v.active;pass.setEnabled(active);
    if(!active){clock=1;return}
    prior=state;
    state={...Snowbreak.read(v.fence,v.runs),runs:v.runs};
    if(!move)prior=state;
    clock=move&&!reduced?0:1;
    fence.setEnabled(!!v.fence);fence.position.x=X+loc(+v.fence);
  }
  function draw(time,dt){
    if(!active)return;
    clock=Math.min(1,clock+dt/2.75);
    const turn=ease(clock/.46),push=ease((clock-.41)/.28),back=ease((clock-.73)/.27);
    const x=X+loc(prior.at)+(loc(state.at)-loc(prior.at))*turn,y=-1.22+1.67*(push-back);
    const yaw=-Math.sign(state.at-prior.at)*1.33*Math.sin(Math.PI*turn);
    put(rig,x,y,0,yaw);put(contact,x,y,.019,yaw);
    put(blade,0,.816,.075*(1-push+back));
    put(flare,x,y,1.29,time*5);
    put(light,x,y,1.43);light.scaling.setAll(.84+.32*Math.sin(time*6.1));
    lanes.forEach(({bank},i)=>{
      const load=prior.depth[i]+prior.snow[i]*ease(clock/.46);
      bank.scaling.y=.46*(load+(state.depth[i]-load)*push);
      bank.setEnabled(bank.scaling.y>.001);
    });
    const spray=Math.sin(push*Math.PI)*Math.min(1,prior.load[state.at]);
    snowdust.forEach((p,i)=>{
      const k=(time*2.22+i*.37)%1,side=i%2?1:-1;
      put(p,x+side*(.55+k*.53),y+.88+.24*k,.12+.67*k);
      p.scaling.setAll(spray*(1-k)*1.56);
      p.setEnabled(spray>.001);
    });
  }
  function pose(i,time){
    const t=time*(.34+i*.031)+i*2.31+.38*Math.sin(time*.74+i);
    return {px:(i-2)*1.86+.42*Math.sin(t),py:-3.68+.43*Math.cos(t),yaw:-t};
  }
  function framing(roam){
    if(roam==='watch')return {target:P(X,-3.68,.52),span:2.69,pitch:.24};
    return {target:P(X,.12,.76),span:roam?7.45:5.92,pitch:roam?.4:.48};
  }
  pass.setEnabled(false);
  return {show,draw,pose,framing,get active(){return active},get moving(){return clock<1},skip(){clock=1;draw(0,0)}};
}
