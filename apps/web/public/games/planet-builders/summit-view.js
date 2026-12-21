// One lift, two suspension ropes and a travelling counterweight.
// All offsets here are relative to the ThermalDeck, in Blender metres.
function createSummitView({B,scene,X,P,root,part,shade,lit,needle,alloy,enamel,reduced}){
  const rig=new B.TransformNode('Summit Lift',scene);
  rig.parent=root;
  const make=(name,x,y,z,mat=enamel,cast=true)=>part(name,X+x,y-.4,z+.31,mat,cast,rig);
  make('SummitTower',0,0,0);
  make('SummitCrown',0,0,11.08);
  const star=make('SummitStar',0,0,11.08,lit,false);
  const cabin=make('SummitCar',0,0,0),weight=make('Ballast',0,1.28,9.3);
  const cables=[-.65,.65].map(x=>[make('HoistCable',x,0,0),make('HoistCable',x,1.28,0)]);
  const gears=['SunGear','ReefGear','FlameGear'].map((n,i)=>make(n,1.26*(i-1),-1.1,10.66,alloy));
  gears.forEach(gear=>gear.setEnabled(true));
  const boxes=['CisternCrate','SeedCrate','BeaconCrate'].map(name=>make(name,0,0,0));
  const pitch=.385,side=i=>i===1?-1:1;
  const ports=SummitLift.stops.map(({at},i)=>make('LandingLight',3.28*side(i),-.75,.94+at*pitch,needle,false));
  const red=shade('Steam relief','ISLES VENT');
  const vents=SummitLift.stops.flatMap(d=>d.vents.map(h=>make('VentSign',-1.42,-.64,.24+h*pitch,red,false)));
  const carLights=[-1,1].map(x=>make('LandingLight',x,-.72,1.46,lit,false));
  let state=null,height=0,from=0,elapsed=0,clock=0,delivered=0;
  function show(value,snap){
    const next=value.active?SummitLift.read(value.moves):null;
    rig.setEnabled(!!next);
    if(next){
      if(!state||snap||reduced){height=next.height;delivered=next.stage}
      if(!state||state.height!==next.height||snap){from=height;elapsed=0}
      star.setEnabled(next.done);
      ports.forEach((light,i)=>{light.material=i<next.stage?lit:needle});
      carLights.forEach(light=>{light.material=next.fault?red:next.ready||next.done?lit:needle});
    }
    state=next;
    if(state)draw(0);
  }
  function draw(dt){
    if(!state)return;
    if(!reduced)clock+=dt;
    elapsed+=dt;
    const u=Math.min(1,elapsed/(.39+.092*Math.abs(state.height-from)));
    height=from+(state.height-from)*u*u*(3-2*u);
    const h=pitch*height,w=9.48-h;
    cabin.position.y=.31+h;weight.position.y=.31+w;
    for(const [a,b] of cables){
      a.position.y=.31+h+1.62;a.scaling.y=10.55-h-1.62;
      b.position.y=.31+w+.43;b.scaling.y=10.55-w-.43;
    }
    carLights.forEach(light=>light.position.y=.31+h+1.46);
    // Keep the crane load on the car until the deck is level.
    if(Math.abs(state.height-height)<.005||state.height>SummitLift.stops[Math.floor(delivered)]?.at)
      delivered=Math.min(state.stage,delivered+dt*1.68);
    for(let i=0;i<boxes.length;i++){
      const box=boxes[i],a=Math.max(0,Math.min(1,delivered-i));
      const active=i===state.stage;
      box.setEnabled(i<state.stage||active&&delivered===i);
      box.position.x=X+side(i)*2.42*a*a*(3-2*a);
      box.position.y=.55+(active?h:Math.min(h,ports[i].position.y-1.25));
    }
    gears.forEach((gear,i)=>gear.rotation.z=i===1?Math.PI/16+h/.63:-h/.63);
    star.rotation.y=clock*.71;
    star.scaling.setAll(1+.063*Math.sin(clock*2.3));
    vents.forEach((v,i)=>v.scaling.z=1+.085*Math.sin(clock*3+i));
  }
  function framing(mode){
    if(!state)return null;
    if(mode==='summit')return [P(X,-.42,11.42),2.78,.14];
    if(mode==='ride')return [P(X,-.4,height*pitch+1.07),2.27,.08];
    if(mode==='overview'||state.done)return [P(X,0,6.22),8.84,.15];
    return [P(X,-.4,Math.min(9.07,Math.max(2.55,height*pitch+1.56))),4.96,.136];
  }
  rig.setEnabled(false);
  return {show,draw,framing};
}
