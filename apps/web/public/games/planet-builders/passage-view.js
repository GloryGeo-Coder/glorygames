// The shallow nursery shares the reef's light, water and individually animated shoal.
function createPassageView({B,scene,mesh,group,add,material,kelp,coral,aqua,amber,X,reduced}){
  const nursery=new B.TransformNode('Turtle Passage',scene);
  nursery.parent=group;
  const used=new Set();
  function part(key,mat,x,y,h,scale=1,a=0){
    const o=used.has(key)?mesh[key].clone(key+' copy',null,true):mesh[key];
    used.add(key);
    add(o,mat,x,y,h,scale,a);
    o.parent=nursery;
    return o;
  }
  function hoop(x,y,h,d){
    const o=add(B.MeshBuilder.CreateTorus('Passage light',{diameter:d,thickness:.032,tessellation:42},scene),aqua,x,y,h);
    o.parent=nursery;return o;
  }
  const shell=material('TURTLE'),frond=material('FROND');
  // A separate root for every joint keeps the stroke local when the animal banks.
  const family=Array.from({length:4},(_,i)=>{
    const root=new B.TransformNode(i===3?'Sea turtle':'Hatchling '+i,scene);
    root.parent=nursery;
    const joint=(key,x=0,y=0,h=0)=>{
      const o=part(key,shell,0,0,0);
      o.parent=root;o.position.set(x,h,-y);
      return o;
    };
    joint('Shell');
    return {root,head:joint('TurtleHead',.437,0,.028),tail:joint('Rudders'),
      fins:[joint('PortFlipper',.28,-.37),joint('StarFlipper',.28,.37)],
      beat:i*2.71,yaw:0};
  });
  const stations=[-1,1,3].map((x,i)=>{
    const y=i===1?.13:.38;
    const pump=part('FlowPump',coral,x,y,-.093);
    const arch=part('KelpArch',frond,x,y,.08,1,(i-1)*.18);
    const glow=hoop(x,y,.17,1.4);
    const crown=part('Anemone',frond,x,y+1.14,-.06,.74);
    return {pump,arch,glow,crown,pin:[X+x,y,1.1],height:0};
  });
  const route=Array.from({length:7},(_,i)=>hoop(i-3,-1.27,.47,i%2?.22:.48));
  // Ribbons, seed pods and a cluster of warm-coloured shelter anemones.
  for(let i=0;i<17;i++){
    const a=2.4*i;
    part('RibbonKelp',kelp,4.15*Math.cos(a),2.28+Math.sin(a),-.21,1.3+.76*Math.cos(i*.81)**2,a);
  }
  for(let i=0;i<7;i++)part('Anemone',frond,3.97+.48*Math.cos(i*2.4),-1.3+.75*Math.sin(i*2.4),-.17,.72+.21*Math.sin(i),i);
  const nest=part('Anemone',frond,-3.74,-.91,-.19,1.03);
  const spray=Array.from({length:32},(_,i)=>{
    const v=add(B.MeshBuilder.CreateSphere('Plankton',{diameter:.026+.012*Math.sin(i),segments:3},scene),i%4?aqua:amber);
    v.parent=nursery;return v;
  });
  let active=false,step=0,done=false,time=0,effort=1,arrival=0,festival=false;
  function show(s){
    const entering=!active;
    festival=s.lantern.active;
    active=s.passage.active||festival;nursery.setEnabled(active);
    if(!active)return;
    const {levels,built}=TurtlePassage.pumps(s.passage.taps);
    const sim=TurtlePassage.cross(s.passage.moves);
    if(sim.done&&(!done||entering))arrival=entering||reduced?5:0;
    step=sim.step;done=sim.done;effort=sim.cost||1;
    stations.forEach((st,i)=>{
      for(const mesh of [st.arch,st.glow,st.pump])mesh.setEnabled(!festival);
      const on=levels[i]===TurtlePassage.goals[i];
      st.height=on?1:.03+.13*levels[i];
      st.glow.material=on?aqua:amber;
      st.crown.setEnabled(on);
      if(entering||reduced)st.arch.scaling.y=st.height;
    });
    route.forEach((o,i)=>{o.setEnabled(built&&!done);o.material=i<=step?aqua:amber});
    family.forEach(({root},i)=>{
      root.setEnabled(i<3||done);
      if(entering)root.position.setAll(0);
    });
  }
  function draw(dt){
    if(!active)return;
    if(reduced)dt=0;
    time+=dt;
    if(done)arrival+=dt;
    const t=time;
    for(const [i,st] of stations.entries()){
      st.pump.rotation.y+=dt*(.36+st.height+i*.14);
      st.arch.scaling.y+=(st.height-st.arch.scaling.y)*(1-Math.exp(-dt*4.3));
      st.glow.scaling.setAll(1+.034*Math.sin(t*2+i));
    }
    nest.rotation.y=.085*Math.sin(t*.81);
    route.forEach((o,i)=>o.position.y=.47+.06*Math.sin(t*2.76-i));
    spray.forEach((o,i)=>{
      const u=(i*.618+t*(.018+.013*effort+.007*Math.sin(i)))%1;
      o.position.set(X+5-10*u,1.88+1.59*Math.sin(i*1.62+u*.71),1.6*Math.cos(i*5.9)+.43*Math.sin(u*7+i));
      o.scaling.setAll(Math.sin(Math.PI*u));
    });
    for(const [i,f] of family.entries()){
      if(!f.root.isEnabled())continue;
      const adult=i===3,seed=i*2.37;
      const a=done?1.49+.12*i+Math.max(0,arrival-(adult?0:.84+i*.29))*(adult?.335:.44+.069*i):t*(.44+.069*i)+seed;
      const root=f.root,arriving=!root.position.x;
      const atGate=!done||(!adult&&arrival<.84+i*.29);
      const width=adult?2.42:1.96+.217*i;
      const x=atGate?step-3+(i===0?.23:-.21)+.092*Math.sin(t*1.13+seed):width*Math.sin(a)+(adult?3.5*Math.exp(-arrival*1.77):0);
      const y=atGate?-1.43+[0,.41,-.43][i]+.093*Math.sin(t*.84+seed):
        (adult?-.65:-1.61)+(.76+i*.102)*Math.cos(a)+(festival?1.62:0);
      const z=(atGate?1.35+[0,.48,-.417][i]:(adult?2.67:1.03+i*.42))+.114*Math.sin(t*1.28+seed);
      const dx=X+x-root.position.x;
      const moving=!arriving&&!done?Math.min(1,Math.abs(dx)*2):0;
      const turn=atGate?.15*Math.cos(a):Math.atan2(-(.76+i*.102)*Math.sin(a),width*Math.cos(a)-(adult?18*Math.exp(-arrival*1.77):0));
      const delta=turn-f.yaw;
      const ease=reduced||arriving?1:1-Math.exp(-dt*(done?5.1:3.26-i*.44));
      f.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*ease;
      root.position.x+=dx*ease;root.position.y+=(z-root.position.y)*ease;
      root.position.z+=(-y-root.position.z)*ease;
      f.beat+=dt*((adult?2.04:3.02+.27*i)+.65*Math.sin(a*2.17)+moving*3.4);
      root.scaling.setAll(adult?1.09:.553-i*.034);
      root.rotation.set(.097*Math.sin(a+seed),f.yaw,.063*Math.sin(f.beat-.6)+moving*.096);
      f.head.rotation.set(.038*Math.cos(a),.22*Math.sin(a*1.23+seed),.098*Math.sin(f.beat*.67));
      f.tail.rotation.y=.16*Math.sin(f.beat-.68);
      f.fins.forEach((fin,k)=>{
        const s=k?1:-1;
        fin.rotation.x=s*(.18+(.57+.18*moving)*Math.sin(f.beat+s*.16));
        fin.rotation.y=s*.26*Math.cos(f.beat+s*.22);
        fin.rotation.z=.19*Math.sin(f.beat+.66);
      });
    }
  }
  nursery.setEnabled(false);
  return {show,draw,pins:stations.map(st=>st.pin),adult:family[3].root,get active(){return active}};
}
