// The island has its own light-space origin. All coordinates below are in
// metres relative to the platform, including the steam and flight paths.
function createSpringsView({B,P,scene,mesh,cam,reduced,put,shade}){
  const X=-1210,root=new B.TransformNode('Ember Isles',scene),casters=[],used=new Set();
  const shell=shade('Annealed copper','METAL ISLES'),rock=shade('Basalt','ROCK CLIFF ISLES'),
    leaves=shade('Fronds','GRASS GROVE ISLES'),sea=shade('Hot shallows','WATER ISLES'),
    water=shade('Liquid column','RESERVOIR ISLES'),glass=shade('Quartz sleeve','GLASS ISLES',true),
    mist=shade('Spring mist','MIST ISLES',true),lit=shade('Pump lamps','LAMP ISLES');
  function part(name,x,y,z,mat=shell,cast=true,parent=root){
    const o=used.has(name)?mesh[name].clone(name+' instance',null,true):mesh[name];
    used.add(name);o.parent=parent;o.material=mat;o.isPickable=false;
    if(cast)casters.push(o);
    return put(o,x+(parent===root?X:0),y,z);
  }
  for(const name of ['EmberRange','FireStacks','SpringRock'])part(name,0,0,0,rock,false);
  part('CalderaSea',0,0,0,sea,false);
  part('ThermalDeck',0,0,0);
  for(let i=0;i<31;i++){
    const a=i*2.4,r=4.47+.81*(.5+.5*Math.cos(i*3.1)),x=r*Math.cos(a),y=r*Math.sin(a);
    if(Math.abs(x)<4.63&&y<3.9&&y>-3.34)continue;
    const fern=part('FireFern',x,y,-.052,leaves,false);
    fern.scaling.setAll((.84+.33*Math.sin(i*33))*(y<0?.73:1.33));fern.rotation.y=a;
  }
  const plumes=[],fans=[];
  function vent(x,y,z,scale,k){
    for(let j=0;j<6;j++){
      const o=part('SteamCloud',x,y,z,mist,false);
      plumes.push({o,x,y,z,scale,k,seed:(j+.21*k)/6});
    }
  }
  for(const side of [-1,1]){
    const x=side*1.55;
    part('SteamEngine',x,2.57,.2);
    fans.push(part('BrassFan',x,2.57,2.34));
    vent(x,2.57,2.46,.71,side+3);
    part('GeyserLip',side*4.01,1.4,.188);
    vent(side*4.01,1.4,.38,.61,1);
  }
  vent(-3,21,9.15,4.6,0);
  const tanks=TwinSprings.capacity.map((cap,i)=>{
    const base=new B.TransformNode('Tank '+cap,scene);base.parent=root;
    const make=(name,z,mat=shell,cast=true)=>part(name,0,0,z,mat,cast,base);
    make('HydroTank',0);make('Silica',.39,glass,false);
    const ring=make('Band'+i,0),fill=make('Coolant',.39,water,false);
    return {base,ring,fill,level:0,target:0};
  });
  const works=new B.TransformNode('Steamworks deck',scene);
  works.parent=root;
  const enamel=shade('Pressure station','METAL ISLES ENAMEL');
  const needle=shade('Backlit gauge hands','ISLES NEEDLE');
  const machine=(name,x,y,z,mat=enamel)=>part(name,X+x,y,z,mat,true,works);
  const hands=[],pistons=[],jets=[],inspectors=[];
  const wheel=machine('GovernorWheel',0,-1.16,1.61);
  machine('SteamManifold',0,-.6,.31);
  const lamp=machine('StationLight',0,-.6,3.57,lit);
  for(const side of [-1,1]){
    const x=side*2.6;
    machine('PressureDrum',x,-.6,.31);
    hands.push(machine('GaugeHand',x,-1.73,1.68,needle));
    pistons.push(machine('RegulatorPiston',side*.65,-.6,2.12));
    const body=part('Inspector',x,-1,3.78,enamel);
    const props=[-1,1].map(k=>part('SurveyRotor',k*.39,0,.22,shell,false,body));
    inspectors.push({body,props});
    const group=[];
    for(let j=0;j<5;j++)group.push(part('SteamCloud',X+x,-.6,3.34,mist,false,works));
    jets.push(group);
  }
  const line=new B.TransformNode('Foundry line',scene);
  line.parent=root;
  const build=(name,x,y,z,mat=enamel,cast=true)=>part(name,X+x,y,z,mat,cast,line);
  build('ForgeAxles',0,-2.44,.31);
  const alloy=shade('Polished drive','ISLES METAL ALLOY');
  const presses=['SunGear','ReefGear','FlameGear'].map((name,i)=>{
    const x=(i-1)*2.59;
    build('ForgePress',x,-.25,.31);
    const ram=build('ForgeRam',x,-.25,2.25);
    const glow=shade('Tempering '+i,'METAL ISLES BILLET');
    build('ForgeStock',x,-.25,1.37,glow);
    const bars=Array.from({length:6},(_,j)=>build('ForgeBar',x+(j-2.5)*.288,-1.17,3.235,needle,false));
    for(let j=0;j<=i;j++){
      const mark=build('ForgeBar',x+(j-i*.5)*.17,-1.164,2.76,lit,false);
      mark.scaling.set(.44,.84,.59);
    }
    const gear=build(name,(i-1)*1.26,-2.62,1.07,alloy);
    return {ram,glow,bars,gear,heat:0,x};
  });
  const sparks=Array.from({length:18},()=>build('ForgeSpark',0,0,0,needle,false));
  let forge=null,hit=-1,elapsed=1,rotation=0;
  function showLine(f,snap){
    const state=f.active?FoundryLine.read(f.moves):null;
    line.setEnabled(!!state);
    if(state){
      const stroke=!snap&&forge&&f.moves.length>forge.moves.length;
      hit=stroke?'ABCF'.indexOf(f.moves.at(-1)):-1;
      elapsed=hit<0||reduced?1:0;
      presses.forEach((press,i)=>{
        press.gear.setEnabled(i<state.gear);
        press.bars.forEach((bar,j)=>{
          bar.setEnabled(j<state.heat[i]);
          bar.material=state.heat[i]===state.recipe?.target[i]?lit:needle;
        });
        if(snap)press.heat=state.heat[i];
      });
      state.moves=f.moves;
    }
    forge=state;
  }
  function animateLine(k,dt){
    if(!forge)return;
    elapsed+=dt;
    const impact=.19,age=elapsed-impact;
    if(!reduced&&forge.done)rotation+=dt*1.14;
    presses.forEach((press,i)=>{
      press.heat+=(forge.heat[i]-press.heat)*k;
      press.glow.setFloat('heat',press.heat);
      const strike=hit===i||hit===3;
      const travel=strike?Math.max(0,1-Math.abs(age)/(age<0?impact:.41)):0;
      press.ram.position.y=2.25-.76*travel*travel*(3-2*travel);
      press.gear.rotation.z=i===1?Math.PI/16-rotation:rotation;
    });
    sparks.forEach((o,j)=>{
      const t=age-j%3*.019;
      o.setEnabled(t>=0&&t<.46);
      if(!o.isEnabled())return;
      const x=presses[hit===3?j%3:hit].x,dx=(j%2?1:-1)*(1.2+Math.sin(71*j));
      o.position.copyFrom(P(X+x+dx*t,-.7-t*(1.5+Math.cos(j*16)),1.52+(1.9+Math.sin(j*8))*t-6*t*t));
      o.rotation.z=-Math.atan2(dx,1.9-12*t);
      o.scaling.setAll(1-t/.46);
    });
  }
  const lift=createSummitView({B,scene,X,P,root,part,shade,lit,needle,alloy,enamel,reduced});
  let climbing=false;
  let steam=null,phase=0;
  function animateWorks(k,dt){
    if(!steam)return;
    const speed=steam.done?3.6:steam.trip||steam.miss?0:1.13+.4*steam.peak;
    if(!reduced)phase+=dt*speed;
    wheel.rotation.z=phase;
    hands.forEach((o,i)=>{
      const target=(4-Math.max(0,Math.min(8,steam.pressure[i])))*.53;
      o.rotation.z+=(target-o.rotation.z)*k;
      pistons[i].position.y=2.25+.19*Math.sin(phase+i*Math.PI);
      const amount=steam.done?1:speed&&steam.last==='S'?.55:speed&&steam.last===['W','E'][i]?1:.14;
      jets[i].forEach((j,h)=>{
        const u=(time*(.41+i*.06)+h*.2+i*.31)%1;
        j.position.copyFrom(P(X+(i?2.6:-2.6)+u*u*.51,-.6,3.34+u*(.72+amount)));
        j.scaling.setAll((.18+u*.85)*(.42+amount*.43));
        j.visibility=Math.sin(u*Math.PI)*amount;
      });
      const {body,props}=inspectors[i],a=time*(i?.69:.46)+i*2.3;
      body.position.copyFrom(P(X+(i?1:-1)*(3.91+.39*Math.cos(a)),.32+1.67*Math.sin(a),3.47+.42*Math.sin(1.4*a)+.078*Math.cos(3.7*a)));
      body.rotation.y=(i?1:-1)*(.95+.42*Math.sin(a));
      body.rotation.x=.08*Math.sin(4*a);body.rotation.z=.11*Math.cos(a);
      props.forEach((blade,b)=>blade.rotation.y=(b?1:-1)*time*(13+i*2));
    });
  }

  const flock=Array.from({length:5},(_,i)=>{
    const body=part('Skimmer',0,0,0);
    const wings=['PortFin','StarFin'].map(k=>part(k,0,0,0,shell,true,body));
    body.scaling.setAll(.67+.15*(i%3));
    return {body,wings};
  });
  let active=false,online=false,roam=null,time=0,started=false,flow=0;
  const aim=P(X,0,1.3);
  let pitch=.25,span=6.2;
  function show(v,shift,f,ride){
    const snap=!active||reduced||!!steam!==shift.active||!!forge!==f.active||climbing!==ride.active;
    climbing=ride.active;
    steam=shift.active?Steamworks.read(shift.moves):null;
    showLine(f,snap);
    line.setEnabled(!!forge&&!climbing);
    lift.show(ride,snap);
    inspectors.forEach(({body})=>body.setEnabled(!!steam));
    works.setEnabled(!!steam&&!forge);lamp.setEnabled(!!steam?.done);
    active=v.active;root.setEnabled(active);
    if(!active){roam=null;return}
    started=v.started;online=v.online;
    const state=TwinSprings.read(v.layout,v.taps);
    tanks.forEach((t,i)=>{
      const bay=v.layout.indexOf(String(i));
      t.base.setEnabled(!steam&&bay>=0);
      t.base.position.copyFrom(P(X+(bay-1)*3,-.6,.312));
      t.target=state.water[i]/TwinSprings.capacity[i];
      t.ring.material=state.from===i||online&&i!==2?lit:shell;
      if(snap||bay<0)t.level=t.target;
    });
    if(snap){flow=+online;draw(0,true)}
  }
  function draw(dt,snap=false){
    if(!reduced)time+=dt;
    const k=snap||reduced?1:1-Math.exp(-dt*4.7);
    animateWorks(k,dt);
    if(climbing)lift.draw(dt);else animateLine(k,dt);
    flow+=(+online-flow)*k;
    fans.forEach((fan,i)=>fan.rotation.y=(1-2*i)*time*(online?3.2:0));
    for(const t of tanks){
      t.level+=(t.target-t.level)*k;
      t.fill.setEnabled(t.level>.001);
      t.fill.scaling.y=Math.max(.001,1.8*t.level);
    }
    for(const p of plumes){
      const a=(time*(p.k===0?.091:.32+p.k*.026)+p.seed)%1;
      const size=p.scale*(.39+1.42*a);
      p.o.position.copyFrom(P(X+p.x+p.scale*(.78*a*a+.097*Math.sin(p.seed*19+time)),p.y+.17*a,p.z+p.scale*2.32*a));
      p.o.scaling.set(size,size*.92,size);
      p.o.visibility=Math.sin(a*Math.PI)*(p.k<2?1:flow);
    }
    flock.forEach(({body,wings},i)=>{
      const phase=i*1.723+time*(.316+.037*i),a=phase+.15*Math.sin(phase*2+i);
      const w=5.5+.75*i,h=3+i*.37;
      const rise=.48*Math.cos(phase*2.7+i)+.21*Math.sin(time*1.22+i);
      body.position.copyFrom(P(X+w*Math.sin(a),2.9+h*Math.cos(a),3.72+.46*i+rise));
      body.rotation.y=Math.atan2(-h*Math.sin(a),w*Math.cos(a));
      body.rotation.z=-.14*Math.sin(phase*2.7+i);
      body.rotation.x=.28*Math.cos(phase);
      const flap=Math.max(0,Math.sin(phase*3.1+i));
      const beat=.14+.58*Math.sin(time*(6.1+.33*i)+i*3.7)*flap;
      wings[0].rotation.x=-beat;wings[1].rotation.x=beat;
    });
    const bird=roam==='bird',wide=roam==='wide',close=roam==='fans';
    const detail=roam==='wheel',drone=roam==='drone';
    const gears=roam==='gears';
    const liftView=climbing&&roam!=='drone'?lift.framing(roam):null;
    const point=liftView?liftView[0]:gears?P(X,-2.55,1.09):drone?inspectors[0].body.position:detail?P(X,-.9,1.72):steam&&!wide?P(X,0,1.6):bird?flock[0].body.position:close?P(X,2.55,1.74):P(X,0,started?1.28:1.62);
    B.Vector3.LerpToRef(aim,point,k,aim);
    pitch+=((liftView?liftView[2]:gears?.14:forge&&!roam?.20:drone?.16:detail?.19:steam&&!wide?.29:bird?.23:close?.64:wide?.43:started?.36:.2)-pitch)*k;
    span+=((liftView?liftView[1]:gears?2.04:drone?1.82:detail?2.5:steam&&!wide?5.32:bird?2.45:close?3.2:wide?9.4:started?5.16:6.7)-span)*k;
  }
  function camera(angle,up,zoom,ratio){
    const phone=ratio<1,free=!!roam;
    const tilt=Math.min(1.48,Math.max(.12,pitch+up));
    const d=zoom*Math.max(span*(phone?1:1.62),span/((phone?1:.72)*ratio*Math.tan(cam.fov/2)));
    const shift=phone||free?0:d*(ratio>1.42?.19:.09);
    const lower=phone&&!free?d*(innerHeight<640?.21:.17):0;
    const c=Math.cos(angle),s=Math.sin(angle);
    const centre=aim.add(P(-shift*c+lower*Math.sin(tilt)*s,-shift*s-lower*Math.sin(tilt)*c,-lower*Math.cos(tilt)));
    cam.position=centre.add(P(d*s*Math.cos(tilt),-d*c*Math.cos(tilt),d*Math.sin(tilt)));
    cam.setTarget(centre);
  }
  root.setEnabled(false);
  return {show,draw,camera,casters,look(mode){roam=mode},get active(){return active}};
}
