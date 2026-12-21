// A separate dive origin keeps the underwater camera and materials out of
// the surface frustum. Coordinates here are east, north and height.
function createReefView({B,P,scene,mesh,cam,stone,reduced,put}){
  const X=600, q=(x,y,z)=>P(X+x,y,z);
  const group=new B.TransformNode('Living Reef',scene);
  const mats=[];
  function material(kind,transparent=false){
    const mat=new B.ShaderMaterial('Dive '+kind,scene,{
      vertexSource:`precision highp float;
        attribute vec3 position,normal;attribute vec4 color;
        uniform mat4 world,viewProjection;uniform float t;
        uniform vec3 stroke;
        varying vec3 pos,n,c,local;
        void main(){
          vec3 u=position;
          local=u;
          vec3 norm=normal;
          #ifdef JELLY
            float pulse=sin(stroke.x+.95*u.y);
            float tip=max(0.,-u.y);
            u.xz*=1.+.158*pulse;
            u.y*=1.-.176*pulse;
            u.x+=tip*(.21*sin(stroke.x+u.y*3.24)+.13*cos(stroke.y+t*.84));
            u.z+=tip*.19*cos(u.y*4.25+stroke.x*.73+u.x*2.);
          #endif
          #ifdef FROND
            u.x+=.043*u.y*u.y*sin(t*1.22+world[3].x*1.37+u.y);
            u.z+=.045*u.y*cos(t*1.63+u.x+world[3].x);
          #endif
          #ifdef KELP
            u.x+=.16*u.y*u.y*sin(t*1.43+world[3].x*.86+u.z+u.y);
          #endif
          #ifdef FISH
            float tail=1.-smoothstep(-.76,.24,u.x);
            float beat=stroke.x+u.x*5.7;
            float bend=stroke.y*sin(beat)+stroke.z;
            float fin=smoothstep(.168,.31,abs(u.z))*(1.-smoothstep(.10,.25,abs(u.x)));
            u.y+=fin*.067*sin(stroke.x*.71+u.z*4.)+.009*sin(beat*.5);
            u.z+=tail*tail*bend+fin*u.z*.18*cos(stroke.x*.71);
            norm.x-=norm.z*tail*(tail*stroke.y*5.7*cos(beat)-2.1*bend);
            u.z+=.044*smoothstep(.36,.57,u.y)*sin(beat*.55);
          #endif
          #ifdef RAY
            float wing=abs(u.z);
            float flap=stroke.x-wing*1.68+u.x*1.03+u.z*.17;
            float flex=stroke.y*pow(wing*.65,1.86);
            u.y+=flex*sin(flap);
            norm.z-=norm.y*sign(u.z)*flex*(1.86*sin(flap)/max(.03,wing)-1.68*cos(flap));
            float tail=1.-smoothstep(-2.24,-.46,u.x);
            u.z+=tail*(.24*sin(stroke.x*.89+u.x*2.1)+stroke.z*2.);
            u.y+=tail*.094*cos(stroke.x*.78+u.x*2.3);
          #endif
          vec4 p=world*vec4(u,1.);
          pos=p.xyz-vec3(600.,0.,0.);c=sqrt(max(color.rgb,vec3(0.)));
          n=mat3(world)*norm;gl_Position=viewProjection*p;
        }`,
      fragmentSource:`precision highp float;
        varying vec3 pos,n,c,local;
        uniform float t,night;uniform vec3 eye;uniform sampler2D stone;
        uniform vec3 stroke;
        float caustic(vec2 p){
          vec2 d=texture2D(stone,p*.094+vec2(.017*t,-.013*t)).rg;
          p+=d*.76;
          vec2 a=sin(p*3.2+sin(p.yx*4.3+t*.73)+.57*t);
          vec2 b=cos(p.yx*3.47+sin(p*2.5-t*.6));
          return pow(max(0.,1.-abs(dot(a,b))*.84),6.);
        }
        // Separate bands of sunlight refract at different rates under the surface.
        float shaft(float x,float freq,float sway,float phase){
          float wave=x*freq+phase+sin(x*7.+sway)*.73+.46*sin(sway*.53+phase);
          float band=.5+.5*cos(wave);
          return band*band*band*band*(.71+.29*sin(sway+phase+x*5.));
        }
        void main(){
          vec3 dir=normalize(pos-eye);
          vec3 water=mix(vec3(.012,.265,.40),vec3(.095,.81,.84),smoothstep(-.41,.65,dir.y));
          float u=dir.x+.365*dir.y+.026*sin(.34*t+dir.y*3.4);
          float ray=.64*shaft(u,25.,t*.62,1.9)+.47*shaft(u-.08*dir.y,54.,-t*.84,4.3)
                    +.28*shaft(u+.05*dir.y,103.,t*1.16,2.1);
          ray*=.81+.19*cos(t*.42+dir.y*4.+u*12.);
          water+=vec3(.13,.54,.53)*smoothstep(-.4,.6,dir.y)*ray;
          water=mix(water,water*vec3(.52,.27,.54),night);
          #ifdef DOME
            vec2 uv=dir.xz/max(.04,dir.y);
            float sun=pow(max(0.,dot(dir,normalize(vec3(-.4,.5,-.9)))),14.);
            water+=(1.-night*.73)*vec3(.56,.9,.87)*(sun*.69+
              (.22+.48*caustic(uv*1.62))*smoothstep(.225,.64,dir.y));
            gl_FragColor=vec4(water,1.);return;
          #endif
          #ifdef BUBBLE
            float glint=pow(1.-abs(dot(normalize(n),dir)),2.);
            gl_FragColor=vec4(.68,.99,1.,.16+.78*glint);return;
          #endif
          float dist=length(pos-eye);
          vec3 N=normalize(n);
          if(!gl_FrontFacing)N=-N;
          float lit=max(0.,dot(N,normalize(vec3(-.38,1.,.26))));
          float rim=pow(1.-clamp(dot(N,-dir),0.,1.),3.);
          #ifdef JELLY
            float crest=.5+.5*sin(stroke.x*1.5+local.y*8.);
            vec3 tint=mix(vec3(.12,.83,1.),vec3(1.,.28,.69),.5+.5*cos(stroke.y));
            vec3 glow=mix(c*tint,tint,.55)*(.94+.25*crest)+c*(.31+rim*.84);
            gl_FragColor=vec4(glow,.61+.28*rim+.09*crest);return;
          #endif
          float ripple=caustic(pos.xz*.74+pos.y*.22);
          vec3 col=c*(vec3(.41,.62,.78)+lit*vec3(.71,.69,.51));
          #if defined(FISH) || defined(RAY) || defined(TURTLE)
            vec3 halfDir=normalize(vec3(-.38,1.,.26)-dir);
            float gleam=pow(max(0.,dot(N,halfDir)),28.);
            col+=vec3(.33,.54,.57)*gleam+vec3(.051,.16,.21)*rim;
            #ifdef FISH
              vec2 grid=local.xy*vec2(108.,154.);
              float scales=sin(grid.x+1.7*sin(grid.y*.5))*cos(grid.y);
              col*=1.+.065*scales*(1.-smoothstep(.06,.29,abs(local.x)));
            #endif
          #endif
          #ifdef SILT
            float grit=texture2D(stone,pos.xz*1.29+pos.y*.86).g;
            col=mix(vec3(.37,.18,.118),vec3(.98,.79,.49),grit)*(.56+.72*lit);
          #endif
          #if defined(SAND) || defined(STONE)
            float grain=texture2D(stone,(pos.xz+pos.y*.58)*.83).g;
            col*=.63+.7*grain;
          #endif
          #ifdef SAND
            col*=.84+.1*sin(pos.z*19.+sin(pos.x*2.2)+grain*1.4);
            col*=vec3(.62,.86,.87);
            float edge=min(length(pos.xz-vec2(0.,.52)),length(vec2(abs(pos.x)-2.62,pos.z+.46)));
            col*=.36+.64*smoothstep(.89,2.,edge);
          #endif
          col+=vec3(.14,.36,.33)*ripple*lit+rim*vec3(.043,.15,.17);
          col*=mix(vec3(1.),vec3(.28,.43,.7),night);
          #ifdef COMPASS
            col+=c*(.57+.13*sin(t*2.+local.x*2.))+vec3(.52,.35,.09)*rim;
          #endif
          #if defined(CORAL) || defined(FISH) || defined(RAY) || defined(TURTLE) || defined(FROND)
            col+=c*(.154+night*(.36+.21*sin(t*2.+pos.x*3.)))*max(c.r,c.b);
          #endif
          float haze=1.-exp(-max(0.,dist-6.)*.099);
          col=mix(col,water,haze);
          col+=vec3(.054,.166,.197)*ray*smoothstep(0.,13.,dist);
          gl_FragColor=vec4(col,1.);
        }`
    },{attributes:['position','normal','color'],uniforms:['world','viewProjection','eye','t','night','stroke'],
      samplers:['stone'],defines:['#define '+kind],needAlphaBlending:transparent});
    mat.setTexture('stone',stone);mat.backFaceCulling=false;
    if(kind==='JELLY')mat.onBindObservable.add(o=>{
      mat.getEffect().setFloat3('stroke',o.jelly.beat,o.jelly.seed,0);
    });
    if(kind==='FISH'||kind==='RAY'){
      mat.onBindObservable.add(o=>{
        const {beat,power,bend}=o.swim;
        mat.getEffect().setFloat3('stroke',beat,power,bend);
      });
    }
    if(transparent||kind==='DOME')mat.disableDepthWrite=true;
    mats.push(mat);return mat;
  }
  function add(o,mat,x=0,y=0,z=0,scale=1,a=0){
    o.parent=group;o.material=mat;o.scaling.setAll(scale);return put(o,X+x,y,z,a);
  }
  const dome=add(B.MeshBuilder.CreateSphere('Blue deep',{diameter:130,segments:22},scene),material('DOME'));
  const rock=material('STONE'),coral=material('CORAL'),kelp=material('KELP');
  add(mesh.LagoonSand,material('SAND'));add(mesh.Canyon,rock);add(mesh.ReefBeds,rock);
  const origins=[[-2.62,.46,.74],[0,-.52,.38],[2.62,.46,.94]];
  const pins=origins.map(([x,y,h])=>[X+x,y,h+.57]);
  const colonies=['SeaFan','PetalShelf','Antler'].map((key,i)=>add(mesh[key],coral,...origins[i]));
  for(let i=0;i<24;i++){
    const side=i%2?1:-1,r=3.94+Math.sin(i*5.2)*.48;
    const x=side*(r+.62*Math.cos(i*2.39)),y=-1.82+(i%12)*.55;
    const key=['RibbonKelp','Flutes','RibbonKelp','Antler','SeaFan','PetalShelf'][i%6];
    add(mesh[key].clone('Fringe '+i),key==='RibbonKelp'?kelp:coral,x,y,y<0?-.1:.09,.51+.32*Math.sin(i)**2,i*2.4);
  }
  for(let i=0;i<11;i++){
    add(mesh.RibbonKelp.clone('Kelp '+i),kelp,i*.72-3.6,3+.51*Math.cos(i*1.7),-.15,.82+.6*Math.cos(2.4*i)**2,i);
  }
  add(mesh.RibbonKelp,kelp,-4.73,-.48,.18,1.46);
  add(mesh.Flutes,coral,4.48,-1.07,.31,1.14);
  const amber=new B.StandardMaterial('Reef locator',scene);
  amber.emissiveColor=new B.Color3(1,.74,.16);
  const aqua=new B.StandardMaterial('Clean bed',scene);
  aqua.emissiveColor=new B.Color3(.11,.99,.85);
  const targets=origins.map(([x,y,z])=>add(B.MeshBuilder.CreateTorus('Survey',{diameter:1.56,thickness:.036,tessellation:42},scene),amber,x,y,z+.085));
  const siltMat=material('SILT');
  const drift=Array.from({length:16},(_,j)=>add(B.MeshBuilder.CreateSphere('Drift',{diameter:.058,segments:4},scene),siltMat,0,0,0,.73+.51*Math.sin(j)**2));
  const silt=origins.map(([x,y,h])=>Array.from({length:8},(_,k)=>{
    const a=k*2.4;return add(B.MeshBuilder.CreateSphere('Silt',{diameter:.71,segments:5},scene),siltMat,
      x+.48*Math.cos(a),y+.49*Math.sin(a),h+.095+k*.034);
  }));
  const matFish=material('FISH'),matRay=material('RAY');
  // Mesh, population, arrival, body size, cruise speed, fin cadence,
  // height, distance north, patrol half-width and turning radius.
  const species=[
    ['Lanternfish',8,1,.91,1.09,10.6,1.46,-1.81,2.51,.71],
    ['Sailfish',7,2,.88,1.28,9.1,2.28,-1.08,2.76,.81],
    ['SkyRay',1,3,1,.98,2.28,3.56,.49,3.05,1.62],
    ['SunButterfly',4,4,.79,.83,8.3,1.89,-1.61,2.71,.86],
    ['Pennant',3,4,.79,.92,8.9,2.8,.08,2.53,1.02],
    ['JewelWrasse',5,4,.92,1.68,12.7,1.13,-2.05,2.87,.61],
    ['MoonPuffer',2,4,.95,.57,6.9,.73,-1.97,1.93,.54]
  ];
  const shoal=[],subjects=[];
  species.forEach(([key,count,stage,size,speed,cadence,h,north,width,radius],kind)=>{
    for(let j=0;j<count;j++){
      const id=shoal.length,seed=(id+1)*2.399963;
      const variation=k=>Math.sin(seed*k);
      const far=kind<2&&j>=count-2;
      const obj=add(j?mesh[key].clone(key+' '+j):mesh[key],kind===2?matRay:matFish);
      if(!j)subjects.push(obj);
      obj.swim={
        seed,kind,stage:far?0:stage,
        size:j?size*(.56+.13*variation(4.2)):size,
        speed:speed*(1+.17*variation(1.4)),cadence:cadence*(1+.11*variation(2.8)),
        h:far?2.83+.48*variation(1.91):j?1.94+.62*variation(1.27):h,
        north:far?3.48:j?1.94+.37*variation(1.34):north,
        width:far?3.74:width+.23*variation(1.57),
        radius:far?.54:j?.79:radius,
        phase:seed,sign:variation(1.8)<0?-1:1,
        beat:seed*1.71,power:0,bend:0,lift:0,
        arrived:false,entry:0
      };
      shoal.push(obj);
    }
  });
  // Advance along a curved track by distance. Each swimmer has its own
  // burst/glide cycle, depth changes, bank, tail lag and response to neighbours.
  function swim(dt,t){
    for(const o of shoal){
      if(!o.isEnabled())continue;
      const f=o.swim,{seed,kind,width,radius}=f;
      const ray=kind===2;
      const surge=.5+.32*Math.sin(t*(.86+.14*Math.cos(seed))+seed)+.18*Math.cos(t*1.71+seed*3);
      const speed=f.speed*(.5+surge);
      const arc=Math.hypot(width*Math.cos(f.phase),radius*Math.sin(f.phase));
      f.phase+=dt*f.sign*speed/(.35+.72*arc);
      const a=f.phase,drift=.39*t+seed,turn=Math.sin(a);
      const x=width*turn+.19*Math.sin(drift);
      const y=f.north+radius*Math.cos(a)+.17*Math.sin(a*2+seed)+(passage.active&&f.north<1?3.36:0);
      const z=f.h+.19*Math.sin(a*2+seed+t*.41)+.086*Math.sin(drift*2);
      const pace=f.sign*speed/(.35+.72*arc);
      const dx=width*Math.cos(a)*pace+.0741*Math.cos(drift);
      const dy=(-radius*turn+.34*Math.cos(a*2+seed))*pace-5.328*(1-f.entry);
      const yaw=Math.atan2(dy,dx);
      let clearance=0;
      if(f.arrived&&!reduced){
        for(const other of shoal){
          if(o===other||!other.isEnabled()||!other.swim.arrived)continue;
          const d2=B.Vector3.DistanceSquared(o.position,other.position);
          const gap=.49*(f.size+other.swim.size);
          if(d2<gap*gap)clearance+=Math.sign(o.position.y-other.position.y)*(1-d2/(gap*gap));
        }
      }
      const ease=1-Math.exp(-dt*4.8);
      f.lift+=ease*(Math.max(-.31,Math.min(.31,.55*clearance))-f.lift);
      const height=z+f.lift;
      if(!f.arrived){
        o.rotation.set(0,yaw,0);
        o.position.copyFrom(q(x,y,height));
        f.arrived=true;
      }
      const delta=yaw-o.rotation.y;
      const steer=Math.atan2(Math.sin(delta),Math.cos(delta));
      const pitch=Math.atan2(height-o.position.y,Math.max(.001,dt*speed));
      o.rotation.y+=steer*(1-Math.exp(-dt*(ray?4.6:7.5)));
      o.rotation.z+=(Math.min(.36,Math.max(-.36,pitch))-o.rotation.z)*ease;
      o.rotation.x+=(-.44*Math.tanh(steer*1.5)+.043*Math.sin(f.beat*.52)-o.rotation.x)*ease;
      f.beat+=dt*f.cadence*(.58+.86*surge);
      f.bend=.151*Math.tanh(steer*2);
      f.power=ray?.41+.19*surge:.069+.119*surge;
      f.entry=Math.min(1,f.entry+dt*.74);
      o.position.set(X+x,height,-y-(1-f.entry)**2*3.6);
    }
  }
  const drone=add(mesh.Pip.clone('Dive Pip'),coral,-1,1,2,.8);
  const locator=add(B.MeshBuilder.CreateTorus('Sonar',{diameter:1.7,thickness:.038,tessellation:36},scene),aqua);
  const bubbleMat=material('BUBBLE',true);
  const bubbles=Array.from({length:38},(_,i)=>add(B.MeshBuilder.CreateSphere('Oxygen',{diameter:.11,segments:5},scene),
    bubbleMat,0,0,0,.35+.69*Math.sin(i*7.1)**2));
  let active=false,order=0,mode=-1,focus=-1,diveTime=0,blast=0,aim=0,current=1,tracking=0;
  const follow=P(0,0,0);
  const passage=createPassageView({B,scene,mesh,group,add,material,kelp,coral,aqua,amber,X,reduced});
  const lantern=createLanternView({B,scene,mesh,group,add,material,aqua,amber,X,reduced});
  function show(s){
    const r=s.reef,sim=LivingReef.flow(r.jets);
    const entering=!active||lantern.active!==s.lantern.active||passage.active!==(s.passage.active||s.lantern.active);
    group.setEnabled(active=r.active||s.passage.active||s.lantern.active);
    passage.show(s);
    lantern.show(s);
    mesh.ReefBeds.setEnabled(!passage.active);
    if(!active)return;
    if(entering){blast=0;focus=-1;aim=1;tracking=0;follow.setAll(0)}
    if(!entering&&r.jets.length>order){blast=1;aim=+r.jets.at(-1)}
    order=r.jets.length;
    mode=!r.started?-1:!sim.clear?0:r.beds!==7?1:2;
    current=sim.tide;
    const planted=[0,1,2].filter(i=>r.beds&(1<<i));
    for(const [i,o] of colonies.entries()){
      const on=!passage.active&&planted.includes(i);
      if(!o.isEnabled()||entering)o.scaling.setAll(reduced||entering?1:.035);
      o.setEnabled(on);
      silt[i].forEach((v,k)=>{v.setEnabled(k<sim.silt[i]);v.scaling.y=.43});
      targets[i].setEnabled(!passage.active&&!on&&mode>=0);
      targets[i].material=sim.silt[i]?amber:aqua;
    }
    const stage=r.seen===7?4:planted.length;
    for(const o of shoal){
      const f=o.swim,visible=f.stage<=stage;
      if(!visible||entering)f.arrived=false;
      if(!f.arrived)f.entry=entering||reduced?1:0;
      o.scaling.setAll(f.size);
      o.setEnabled(visible);
    }
    if(entering)drone.position.copyFrom(q(-3.42,1.86,2.64));
  }
  function watch(i){focus=i}
  function camera(angle,up,zoom,ratio){
    const portrait=ratio<1;
    const span=portrait?(passage.active?4.82:4.19):4.59;
    const dist=zoom*Math.max(8.55,span/(ratio*Math.tan(cam.fov*.5)))*(1-.23*tracking);
    const pitch=Math.max(.105,Math.min(1.22,.261+up));
    const shift=portrait?0:dist*(ratio>1.42?.188:.07);
    const lift=portrait?dist*(innerHeight<640?.194:.156):0;
    const centre=q(-shift*Math.cos(angle)+lift*Math.sin(pitch)*Math.sin(angle),
      -shift*Math.sin(angle)-lift*Math.sin(pitch)*Math.cos(angle),1.69-lift*Math.cos(pitch));
    if(tracking>.001)centre.addInPlace(follow.scale(tracking));
    cam.position=centre.add(P(dist*Math.sin(angle)*Math.cos(pitch),-dist*Math.cos(angle)*Math.cos(pitch),dist*Math.sin(pitch)));
    cam.setTarget(centre);dome.position.copyFrom(cam.position);
  }
  function draw(dt,night){
    if(!active)return;
    if(!reduced)diveTime+=dt;
    const t=diveTime;
    passage.draw(dt);
    lantern.draw(dt);
    if(lantern.active)night=Math.min(1,night+lantern.surge);
    for(const mat of mats)mat.setVector3('eye',cam.position.subtract(q(0,0,0))).setFloat('t',t).setFloat('night',night);
    for(const [i,o] of colonies.entries()){
      if(o.isEnabled())o.scaling.setAll(reduced?1:Math.min(1,o.scaling.x+dt*.93));
      if(targets[i].isEnabled())targets[i].scaling.setAll(.98+.073*Math.sin(t*3+i));
    }
    swim(reduced?0:dt,t);
    const [x,y,z]=origins[aim];
    const busy=mode===0||blast>0;
    const dest=busy?q(x,y+.6,z+1.68):q(-3.42+.44*Math.sin(t*.63),1.86+.36*Math.cos(t*.82),2.64);
    dest.y+=.106*Math.sin(t*2.41)+.051*Math.cos(t*1.17);
    drone.rotation.y=.37*Math.sin(t*.94)+.13*Math.cos(t*1.52);
    drone.rotation.z=.061*Math.sin(t*2.17);
    if(reduced)drone.position.copyFrom(dest);
    else drone.position=B.Vector3.Lerp(drone.position,dest,1-Math.exp(-dt*6));
    blast=Math.max(0,blast-dt*1.12);
    // The last plume travels with the current that carried the sediment.
    // The arrow in the controls shows the next tide.
    drift.forEach((p,i)=>{
      p.setEnabled(!reduced&&blast>0);
      if(!p.isEnabled())return;
      const j=aim-current,next=origins[j]||[x-current*2.62,y,z-.38];
      const u=Math.min(1,(1-blast)*(1.47-.028*i));
      put(p,X+x+(next[0]-x)*u+.17*Math.cos(i*2.38),y+(next[1]-y)*u+.26*Math.sin(i*3.6),
          z+.13+(next[2]-z)*u+Math.sin(Math.PI*u)*(.7+.029*i));
    });
    tracking+=((focus<0?0:1)-tracking)*(reduced?1:1-Math.exp(-dt*4.5));
    locator.setEnabled(blast>0||focus>=0);
    if(blast>0){
      locator.position.copyFrom(q(x,y,z+.11+.17*blast));
      locator.scaling.setAll(reduced?1:1.36-blast);
    }else if(focus>=0){
      const subject=lantern.active?lantern.leader.position:passage.active?passage.adult.position:subjects[focus].position;
      locator.position.copyFrom(subject);
      const target=subject.subtract(q(0,0,1.69));
      target.x*=.88;target.z*=.63;
      follow.copyFrom(B.Vector3.Lerp(follow,target,reduced?1:1-Math.exp(-dt*5.7)));
      locator.position.y-=.3;locator.scaling.setAll(focus===2?1.42:.76);
      if(passage.active)locator.setEnabled(false);
    }
    for(const [i,b] of bubbles.entries()){
      const k=(i*.617+t*(.142+.021*(i%4)))%1;
      const from=origins[i%3];
      put(b,X+from[0]+.57*Math.sin(i*2.43)+.18*Math.sin(7*k+i),from[1]+1.07*Math.cos(i),from[2]+6.7*k);
    }
  }
  group.setEnabled(false);
  return {show,draw,camera,pins,watch,passage,lantern,get active(){return active}};
}
