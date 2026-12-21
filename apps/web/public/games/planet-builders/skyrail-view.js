// The same sag curve drives both the cable geometry and its travelling grip.
// Coordinates are Blender east/north/up until conversion through P.
function createSkyrailView({B,P,X,root,scene,place,casters,rock,grove,surface,glow,reduced}){
  const rail=surface('Railway enamel','VESSEL MILL RAIL');
  const petals=surface('East garden','GRASS GROVE');
  const objects=[];
  const add=(...args)=>{
    const o=place(...args);
    objects.push(o);casters.push(o);
    return o;
  };
  const step=2.24,front=-9.64,base=-.48;
  const xAt=u=>(u-2)*step;
  const lamps=[],supports=[];
  let garden;
  for(let i=0;i<5;i++){
    const x=xAt(i),station=i===0||i===4,y=front+.82;
    if(station){
      add('SkyCrag',x,y,0,1.45,rock,root,i*.56);
      add('CloudGrove',x,y,0,1.38,grove,root,0);
      add('SkyStation',x,y,.025,1,rail);
      if(i===4)garden=add('SunOrchard',x,y,.027,1,petals);
    }else{
      add('SkyCrag',x,y-.15,base,.644,rock,root,i*1.47);
      const shaft=add('RailTrestle',x,y-.15,base,1,rail);
      const head=add('RailGrip',x,y-.15,1,1,rail);
      const lamp=B.MeshBuilder.CreateSphere('Tower lock '+i,{diameter:.164,segments:10},scene);
      lamp.material=glow;lamp.parent=head;lamp.position.set(0,0,.785);
      supports.push({shaft,head});lamps.push(lamp);
    }
  }
  const wire=new B.StandardMaterial('Braided cable',scene);
  wire.emissiveColor=new B.Color3(.122,.169,.223);
  const points=Array.from({length:65},()=>new B.Vector3());
  let levels=[1,2,1,4,1],wireMesh;
  function height(u){
    const k=Math.min(3,Math.floor(u)),t=u-k;
    return 1.666+.59*(levels[k]*(1-t)+levels[k+1]*t-1)-.39*t*(1-t);
  }
  function shape(){
    supports.forEach(({shaft,head},i)=>{
      head.position.y=height(i+1);
      shaft.scaling.y=head.position.y-base;
    });
    for(let j=0;j<points.length;j++){
      const u=j/16;
      points[j].set(X+xAt(u),height(u),-front);
    }
    wireMesh=B.MeshBuilder.CreateTube('Sky cable',{path:points,radius:.026,tessellation:8,updatable:true,instance:wireMesh},scene);
    wireMesh.material=wire;wireMesh.parent=root;
  }
  shape();
  const car=add('SkyCab',xAt(0),front,height(0),1,rail);
  const freight=place('SeedTray',0,-.411,-.962,1,rail,car);
  const aim=P(0,0,0);
  let active=false,setup=false,finished=false,riding=false,delivered=false;
  let from=0,to=0,at=0,trip=1,phase=0,elapsed=0,desired=levels.slice(),sprout=0;
  function show(r,entering){
    const start=entering||!active;
    active=r.active;
    for(const o of objects)o.setEnabled(active);
    wireMesh.setEnabled(active);
    if(!active){riding=false;return}
    const rig=Skyrail.build(r.rig),ride=Skyrail.ride(r.drive);
    setup=r.started&&!rig.ready;finished=ride.done;
    desired=[1,...rig.heights,1];
    lamps.forEach((o,i)=>o.setEnabled(rig.heights[i]===Skyrail.goal[i]));
    delivered=r.drive.length>=4;
    freight.setEnabled(!delivered);
    garden.setEnabled(delivered);
    if(start||reduced){
      levels=desired.slice();shape();
      sprout=Number(delivered);from=to=at=ride.at;trip=1;phase=0;
    }else if(ride.at!==to){
      from=at;to=ride.at;trip=0;phase=0;
    }
    draw(0);
  }
  function draw(dt){
    if(!active)return;
    elapsed+=dt;
    if(levels.some((h,j)=>h!==desired[j])){
      levels=levels.map((h,j)=>Math.abs(h-desired[j])<.005?desired[j]:h+(desired[j]-h)*(1-Math.exp(-7*dt)));
      shape();
    }
    trip=Math.min(1,trip+dt*.88);
    if(finished&&trip===1&&!reduced){
      phase+=dt*.455;
      at=2-2*Math.cos(phase);
    }else at=from+(to-from)*trip*trip*(3-2*trip);
    car.position.set(X+xAt(at),height(at),-front);
    car.rotation.z=.022*Math.sin(elapsed*2.05)+.081*Math.sin(2*Math.PI*trip)*Math.sign(to-from);
    if(delivered)sprout=Math.min(1,sprout+dt*.68);
    garden.scaling.y=Math.max(.008,sprout*sprout*(3-2*sprout));
    if(setup||finished&&!riding)aim.set(X,1.61,-front-.26);
    else aim.set(car.position.x,car.position.y-.54,car.position.z);
  }
  return {show,draw,aim,look(mode){riding=mode==='ride'},
    get active(){return active},
    get wide(){return setup||finished&&!riding},
    get span(){return this.wide?6.12:riding?1.65:2.21}};
}
