// The winter road shares the Frostline sky, contact shadows and herd rig.
function createConvoyView({B,P,X,scene,root,part,finish,put,ice,timber,pipe,woods,mist,shadow,reduced}){
  const group=new B.TransformNode('Beacon Run',scene);
  group.parent=root;
  function add(name,x,y,z,mat,size=1,cast=true){
    const m=part(name,x,y,z,mat,size,root,cast);
    m.parent=group;
    return m;
  }
  const snow=finish('Tarn snow','THERMAL POWDER TARN');
  const deck=finish('Winter bridge','BRONZE DECK');
  const gold=finish('Heated gallery','BRONZE'),glass=finish('Polar lens','POLARLENS');
  const halo=finish('Beacon glow','AUREOLE',true);
  halo.backFaceCulling=false;
  add('TarnShore',0,0,0,snow,1,false);
  add('TarnRim',0,0,0,ice);
  add('MirrorTarn',0,0,0,finish('Meltwater','RUNOFF'),1,false);
  add('WinterRoad',0,0,0,deck);
  add('NorthBeacon',4.65,3,0,gold);
  const lens=add('Fresnel',4.65,3,2.77,glass,1,false);
  const beam=add('Searchlight',4.65,3,2.77,finish('Rotating beam','SEARCHLIGHT',true),1,false);
  beam.material.backFaceCulling=false;
  add('FrostLodge',-4.65,3.53,0,timber,.77).rotation.y=.52;
  for(const [i,x] of [-5.93,-4.46,4.52,5.97].entries())
    add('SnowPines',x,5.52,.19,woods,.52+.095*(i%2)).rotation.y=i*1.84;
  for(const x of [-1.5,1.5])add('BlueSeracs',x,6.6,.56,ice,.56).rotation.y=x;
  function sprite(label,mat,size){
    const m=B.MeshBuilder.CreatePlane(label,{size},scene);
    m.parent=group;m.material=mat;m.billboardMode=B.Mesh.BILLBOARDMODE_ALL;m.isPickable=false;
    return m;
  }
  const bloom=sprite('Beacon bloom',halo,4);
  put(bloom,X+4.65,3,2.77);
  const jets=Array.from({length:9},()=>sprite('Tower steam',mist,1.1));
  const fleet=['EMBER','TIDE','SUN'].map((colour,i)=>{
    const y=(i-1)*1.08;
    const rig=add('Snowcat',0,y,.067,finish(colour,'BRONZE '+colour),.61);
    const cargo=add('HeatSled',0,y,.064,pipe,.61);
    const light=add('RoofFlare',0,y,.86,gold,.64,false);
    const contact=shadow(X,y,1.21,.49,.074);contact.parent=group;
    const enamel=finish('Cargo '+colour,'BRONZE '+colour);
    const cells=[0,1].map(()=>add('HeatCell',0,y,.24,enamel,.61));
    const gleam=sprite('Cab light',halo,.94);
    return {rig,cargo,y,light,contact,cells,gleam};
  });
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  let active=false,previous,current,t=1;
  function show(v){
    const advancing=v.active&&active&&v.moves.length===current.moves.length+1;
    active=v.active;group.setEnabled(active);
    if(!active){t=1;return}
    previous=current;
    current={...v,...(BeaconRun.drive(v.cells,v.moves)||{legs:[0,0,0],heat:[0,0,0]})};
    if(!advancing)previous=current;
    t=advancing&&!reduced?0:1;
    fleet.forEach(({cells},i)=>cells.forEach((cell,j)=>{
      const rating=Number(v.cells[2*i+j]);
      cell.setEnabled(!!rating);
      if(rating)cell.scaling.y=.36+.073*rating;
    }));
  }
  function draw(time,dt){
    if(!active)return;
    t=Math.min(1,t+dt/2.52);
    fleet.forEach(({rig,cargo,y,light,contact,cells,gleam},i)=>{
      const travel=current.legs[i]-previous.legs[i];
      const x=X-3.91+2.8*(previous.legs[i]+travel*ease(t));
      const bounce=travel*.018*Math.sin(t*Math.PI)*Math.sin(52*t);
      put(rig,x,y,.061+bounce,-Math.PI/2);
      put(light,x,y,.847+bounce,time*5+i);
      put(cargo,x-.86,y,.053);
      put(contact,x-.38,y,.075);
      cells.forEach((m,j)=>put(m,x-1.048+.363*j,y,.233));
      gleam.position.copyFrom(light.position);
      gleam.scaling.setAll(.32+.08*current.heat[i]+.11*Math.sin(time*4.2+i));
      gleam.setEnabled(current.heat[i]>0);
    });
    const level=current.legs.filter(n=>n===3).length;
    const ignition=level===3?ease((t-.5)*2):0;
    snow.setFloat('stroke',ignition);
    lens.setEnabled(level>0);
    lens.rotation.y=time*.73;
    beam.rotation.y=lens.rotation.y;
    beam.setEnabled(ignition>.02);
    beam.scaling.x=Math.max(.07,ignition);
    lens.scaling.y=.3+.23*level;
    bloom.setEnabled(level>0);
    put(bloom,X+4.65,2.46,2.77);
    bloom.scaling.setAll((level*.13+.36*ignition)*(.88+.14*Math.cos(time*3)));
    jets.forEach((m,i)=>{
      const a=i*2.4,u=(time*.34+i*.417)%1;
      const r=.96+.59*u;
      put(m,X+4.65+r*Math.sin(a)+.39*u,3+r*Math.cos(a),.4+u*1.72);
      m.scaling.setAll(1+u);
      m.visibility=.7*ignition*Math.sin(u*Math.PI);
      m.setEnabled(ignition>0&&!reduced);
    });
  }
  function pose(i,time){
    const a=time*(.28+i*.052)+i*2.39+.28*Math.sin(time*.74+i);
    return {px:(i-2)*1.86+.41*Math.sin(a),py:-3.68+.46*Math.cos(a),yaw:-a};
  }
  function framing(roam){
    if(roam==='tower')return {target:P(X+4.36,2.52,2.15),span:2.76,pitch:.14};
    if(roam==='watch')return {target:P(X,-3.65,.48),span:2.85,pitch:.21};
    const focus=Math.sin(Math.PI*t)**2;
    const rig=fleet[Number(current.moves.at(-1))]?.rig;
    return {target:P(X+((rig?.position.x??X)-X)*focus,0,.69-.21*focus),
      span:roam?7.65:6.44-3.59*focus,pitch:roam?.34:.485-.19*focus};
  }
  group.setEnabled(false);
  return {show,draw,pose,framing,get active(){return active},get lit(){return !!current?.done},get moving(){return t<1},skip(){t=1;draw(0,0)}};
}
