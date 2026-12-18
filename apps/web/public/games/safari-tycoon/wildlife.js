'use strict';
// World-space coordinates on the fixed camera plates, in 1600 x 900 units.
async function createReserve() {
  const B=BABYLON,V=B.Vector3,$=id=>document.getElementById(id);
  const engine=new B.Engine($('wild'),true,{alpha:true,preserveDrawingBuffer:true,stencil:true});
  const scene=new B.Scene(engine);
  scene.useRightHandedSystem=true;
  scene.clearColor=new B.Color4(0,0,0,0);
  const camera=new B.FreeCamera('Hide',new V(0,0,1800),scene);
  camera.setTarget(V.Zero()); camera.mode=B.Camera.ORTHOGRAPHIC_CAMERA;
  Object.assign(camera,{orthoLeft:-800,orthoRight:800,orthoBottom:-450,orthoTop:450,maxZ:4000});
  const sky=new B.HemisphericLight('Sky',new V(0,1,0),scene);
  sky.diffuse=new B.Color3(.9,.92,1);sky.groundColor=new B.Color3(.54,.37,.34);sky.intensity=.88;
  const sun=new B.DirectionalLight('Sun',new V(.9,-.55,.2),scene);
  sun.diffuse=new B.Color3(1,.73,.39);sun.intensity=1.65;
  const glow=new B.DirectionalLight('Rim',new V(-.5,-.3,.9),scene);
  glow.diffuse=new B.Color3(1,.64,.29);glow.intensity=1.9;
  const asset=window.safariAsset||'wildlife.glb';
  const {meshes}=await B.SceneLoader.ImportMeshAsync('', '',asset,scene,null,'.glb');
  const mat=new B.StandardMaterial('Earth',scene);
  mat.backFaceCulling=false;mat.forceDepthWrite=true;
  mat.specularColor=new B.Color3(.085,.064,.056);
  for(const m of meshes.slice(1)){m.material=mat;m.rotationQuaternion=null;m.parent=null}
  const hide=scene.getMeshByName('Hide'),jeep=scene.getMeshByName('Jeep');
  const parts=meshes.slice(1).filter(m=>/^(Head|Torso|Foot|Ear|Tusks|Eyes|Tail)/.test(m.name));
  for(const m of meshes.slice(1).filter(m=>!parts.includes(m))){
    const c=m.getVerticesData("color");
    for(let i=0;i<c.length;i++)if(i%4!==3)c[i]=c[i]**.56;
    m.setVerticesData("color",c);
  }
  // Keep markings in bind space. A stripe across the knee remains attached
  // to both skin patches, even as the lower leg rotates independently.
  const coat=new B.ShaderMaterial('Savanna coats',scene,{
    vertexSource:`precision highp float;
    attribute vec3 position,normal;
    attribute vec4 color,bindCoat;
    uniform float variation;
    uniform mat4 worldViewProjection,world;
    varying vec3 pos,N,base;
    varying float kind,seed;
    void main(){
      N=normalize(mat3(world)*normal);
      pos=bindCoat.xyz;
      kind=bindCoat.w;
      seed=variation;
      base=color.rgb;
      gl_Position=worldViewProjection*vec4(position,1.);
    }`,
    fragmentSource:`precision highp float;
    varying vec3 pos,N,base;
    varying float kind,seed;
    vec2 hash2(vec2 p){
      vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));
      a+=dot(a,a.yzx+33.33);
      return fract((a.xx+a.yz)*a.zy);
    }
    // Interpolated bind-space noise for short, directional hairs. No
    // screen-space sampling, so markings stay attached through every turn.
    float fibres(vec2 q){
      vec2 i=floor(q),u=fract(q);
      u=u*u*(3.-2.*u);
      return mix(mix(hash2(i).x,hash2(i+vec2(1,0)).x,u.x),
                 mix(hash2(i+vec2(0,1)).x,hash2(i+vec2(1,1)).x,u.x),u.y)-.5;
    }
    // Irregular dark islands separated by thin, pale hair.
    float coatIsland(vec2 p){
      vec2 cell=floor(p),uv=fract(p);
      float d=10.,d2=10.;
      for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
        vec2 k=vec2(float(i),float(j));
        vec2 diff=k+.19+.62*hash2(cell+k)-uv;
        float v=dot(diff,diff);
        d2=min(d2,max(d,v));d=min(d,v);
      }
      return smoothstep(.067,.171,sqrt(d2)-sqrt(d));
    }
    void main(){
      vec3 n=normalize(N),c=base;
      float x=pos.x,h=pos.y,z=abs(pos.z);
      float hairs=hash2(floor(vec2(x*191.+h*93.,h*371.+z*267.))).x-.5;
      if(kind>.5&&kind<1.5){
        float hip=1.-smoothstep(-.77,-.12,x);
        float trunk=26.*x+hip*(h-1.)*14.+2.1*sin(h*4.8+2.*x)+1.7*z;
        float neck=h*34.-12.*x+3.*sin(6.*x);
        float stripes=mix(trunk,neck,smoothstep(.54,.81,x));
        float stocking=smoothstep(.32,.49,abs(x))*(1.-smoothstep(.63,.97,h));
        stripes=mix(stripes,h*46.+x*4.,stocking);
        stripes+=seed*2.+.15*sin(h*19.+seed)+.13*hairs;
        float dark=smoothstep(-.31,.29,sin(stripes)+.18*sin(stripes*.51));
        dark*=smoothstep(.17,.42,h)*(.23+.77*max(stocking,smoothstep(.76,.954,h)))*(1.-smoothstep(1.07,1.37,x)*.86);
        c=mix(vec3(.883,.805,.659),vec3(.134,.101,.077),dark);
      }else if(kind>1.5&&kind<2.5){
        vec2 q=vec2(x+z*.57+.14*sin(h*3.),h+z*.33)*3.79;
        q+=.044*sin(7.*q.yx+seed)+.03*hairs;
        float dark=coatIsland(q+seed*13.)*smoothstep(.55,1.16,h)*(1.-smoothstep(3.63,4.07,h));
        c=mix(vec3(.934,.735,.454),vec3(.537,.281,.124)+.065*sin(11.*x+4.*h),dark);
      }
      if(kind>3.5&&kind<4.5){
        float flow=h-.085*sin(3.8*x+z)-.15*x*x;
        vec2 uv=vec2(x+z*.45,flow+.6*z);
        float undercoat=fibres(uv*vec2(9.,18.)+seed);
        float grain=fibres(uv*vec2(44.,198.)+seed*5.);
        float line=h+.017*grain+.031*undercoat;
        float saddle=smoothstep(1.04,1.49,line-.11*x*x);
        float flank=smoothstep(.904,1.05,line+.23*x*x);
        vec3 fur=mix(vec3(.897,.584,.272),vec3(.52,.221,.105),saddle);
        fur+=vec3(.087,.067,.04)*(undercoat+seed-.5);
        float darkBack=smoothstep(1.382,1.47,line)*(1.-smoothstep(.32,.64,abs(x)));
        fur*=1.-.24*darkBack;
        vec3 lightFur=mix(vec3(.993,.908,.749),fur,flank);
        float chestnut=smoothstep(.32,.52,base.r)*(1.-smoothstep(.34,.53,base.b));
        float body=smoothstep(.81,1.02,h)*(1.-smoothstep(1.38,1.73,h));
        c=mix(base,lightFur,chestnut*body);
        c*=1.+grain*.21+.06*undercoat;
        // A dark, ringed keratin surface with a polished outside edge.
        if(h>1.94&&base.r<.2&&x>.45){
          float band=sin(146.*h+z*17.);
          c+=vec3(.13,.108,.085)*(.5+.5*band)*smoothstep(1.94,2.01,h)*(1.-smoothstep(2.32,2.62,h));
        }
      }else if(kind>2.5){
        // Submerge the toes and tint the lowest part of the crane's shins.
        if(kind>4.5){
          if(h<.13)discard;
          c=mix(vec3(.19,.45,.43),c,smoothstep(.13,.21,h));
          float wing=smoothstep(.8,.96,h)*(1.-smoothstep(1.22,1.32,h))*(1.-smoothstep(.15,.34,x));
          float shaft=x*.76+h*.65;
          float vane=h*.76-x*.65;
          float floss=fibres(vec2(shaft*53.,vane*231.));
          float plume=fibres(vec2((x+z)*132.,h*21.));
          c*=1.+.26*mix(plume,floss,wing);
          float pearl=smoothstep(.5,.82,base.b);
          c+=vec3(.037,.064,.109)*max(n.y,0.)*(1.-pearl);
          if(h>1.91&&base.r>.53)c+=vec3(.19,.118,.021)*smoothstep(1.91,2.13,h);
        }
        float barb=sin(pos.x*188.-pos.y*96.+hairs);
        c*=vec3(.94,.91,.98)*(.98+.083*barb);
        c+=.08*max(n.y,0.)*vec3(.17,.36,.52);
      }
      float sun=max(0.,dot(n,normalize(vec3(-.73,.66,.24))));
      float rim=pow(1.-abs(n.z),3.);
      vec3 light=vec3(.76,.729,.676)*(.92+.22*n.y)+sun*vec3(.59,.452,.27);
      gl_FragColor=vec4(c*light*(1.+(kind>3.5?.061:.106)*hairs)+vec3(1.,.697,.37)*rim*(.08+.27*sun),1.);
    }`
  },{attributes:['position','normal','color','bindCoat'],uniforms:['world','worldViewProjection','variation']});
  coat.forceDepthWrite=true;coat.backFaceCulling=false;
  for(const m of meshes.slice(1).filter(m=>/^(Zebra|Giraffe|Roller|Crane|Impala)/.test(m.name))){
    const color=m.getVerticesData('color'),xyz=m.getVerticesData('position');
    const attribute=new Float32Array(color.length);
    const type=m.name.startsWith('Giraffe')?2:m.name.startsWith('Zebra')?1:
      m.name.startsWith('Impala')?4:m.name.startsWith('Crane')?5:3;
    for(let i=0;i<color.length;i+=4){
      const j=i/4*3;
      const marking=type===1?color[i+2]>.54&&color[i]>.71:color[i]>.704&&color[i+1]>.46;
      attribute.set([xyz[j]+m.position.x,xyz[j+1]+m.position.y,xyz[j+2]+m.position.z,
        type>=3||marking?type:0],i);
    }
    m.setVerticesData('bindCoat',attribute,false,4);
    m.material=coat;
  }
  // Object-space hide grain, warm edge light, cool sky fill.
  const skin=new B.ShaderMaterial("Sunlit skin",scene,{
    vertexSource:`precision highp float;
    attribute vec3 position,normal;
    attribute vec4 color;
    uniform mat4 worldViewProjection,world;
    varying vec3 n,p,c;varying float groundHeight;
    void main(){n=normalize(mat3(world)*normal);p=position;c=color.rgb;
    groundHeight=color.a;
    gl_Position=worldViewProjection*vec4(position,1.0);}`,
    fragmentSource:`precision highp float;
    varying vec3 n,p,c;varying float groundHeight;
    float hash(vec3 q){q=fract(q*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float noise(vec3 q){
      vec3 a=floor(q),b=fract(q);b=b*b*(3.-2.*b);
      return mix(mix(mix(hash(a),hash(a+vec3(1,0,0)),b.x),mix(hash(a+vec3(0,1,0)),hash(a+vec3(1,1,0)),b.x),b.y),
      mix(mix(hash(a+vec3(0,0,1)),hash(a+vec3(1,0,1)),b.x),mix(hash(a+vec3(0,1,1)),hash(a+vec3(1,1,1)),b.x),b.y),b.z);}
    void main(){
      vec3 N=normalize(n);
      vec3 albedo=pow(max(c,vec3(0.)),vec3(.51));
      float detail=noise(p*102.)-.5;
      float dust=noise(p*3.6);
      float worn=noise(p*16.+dust);
      float contour=p.y*56.+sin(p.x*3.+p.z*5.)*4.+dust*10.+worn*3.+detail;
      float furrow=pow(abs(sin(contour)),12.);
      float crossgrain=pow(abs(sin(p.x*52.+p.z*21.+noise(p*7.)*8.+detail)),9.);
      float dry=furrow*(.31+.55*worn)+crossgrain*.23;
      dry+=.36*pow(1.-abs(2.*noise(p*30.+worn)-1.),7.);
      float wet=1.-smoothstep(.06,.85,groundHeight+.19*(dust-.5));
      float mask=step(.20,albedo.r)*(1.-step(.86,albedo.r));
      vec3 umber=vec3(.529,.401,.312);
      vec3 stone=vec3(.445,.392,.354);
      vec3 hide=mix(stone,umber,dust)*(.94+.18*worn+.11*(dust-.5));
      hide*=clamp(albedo.r/.562,.69,1.25);
      hide*=1.-.26*wet;
      vec3 pigment=mix(albedo,hide,mask);
      vec3 toSun=normalize(vec3(-.82,.62,.14));
      float direct=max(dot(N,toSun),0.);
      float rim=pow(1.-abs(N.z),3.);
      vec3 sun=vec3(1.,.722,.403);
      vec3 sky=vec3(.73,.724,.736)*(.866+.25*N.y);
      float wrap=max(0.,dot(N,normalize(vec3(-.61,.70,.49))));
      vec3 lit=pigment*(sky+sun*direct*.89+vec3(.095,.068,.039));
      float spec=pow(wrap,11.)*(.095+.32*wet);
      lit+=sun*(rim*(.066+direct*.64)+spec);
      lit+=vec3(.21,.175,.13)*wet*pow(max(0.,(detail+.5)*.6+worn*.4),4.);
      lit+=vec3(.73,.772,.755)*wet*.068*pow(1.-abs(N.z),1.4);
      float grain=(1.+mask*(detail*.195-dry*.19+.099*(worn-.5)));
      gl_FragColor=vec4(lit*grain,1.);
    }`},{attributes:["position","normal","color"],uniforms:["world","worldViewProjection"]});
  skin.backFaceCulling=false;
  skin.forceDepthWrite=true;
  for(const m of parts){
    m.material=skin;
    // Height above the soles is fixed in the rest pose, even while stepping.
    const colors=m.getVerticesData('color'),xyz=m.getVerticesData('position');
    for(let v=0;v<colors.length;v+=4)colors[v+3]=Math.min(1,Math.max(0,m.position.y+xyz[v/4*3+1]));
    m.setVerticesData('color',colors);
    m.hasVertexAlpha=false;
  }
  const herd=[0,1,2].map(i=>{
    const root=new B.TransformNode('herd'+i,scene),p={};
    for(const part of parts){
      const m=p[part.name]=i?part.clone(part.name+i,null,true):part;
      m.parent=root;
    }
    if(i===2){
      p.Tusks.setEnabled(false);
      p.Head.scaling.setAll(1.06);
      for(const side of [-1,1])p['Ear'+side].scaling.set(.87,.81,.71);
      p.Torso.scaling.x=.89;
    }
    return {root,p,curve:Array.from({length:41},()=>new V())};
  });
  for(const id of ['under','over']){$(id).width=1600;$(id).height=900}
  const bg=$('under').getContext('2d'),fx=$('over').getContext('2d');
  const {sin,cos,PI}=Math;
  function place(obj,x,y,k,turn,pitch,z=0){
    obj.position.set(x-800,450-y,z);
    obj.scaling.setAll(k);
    obj.rotationQuaternion=B.Quaternion.RotationAxis(B.Axis.X,pitch).multiply(B.Quaternion.RotationAxis(B.Axis.Y,turn));
  }
  function shadow(x,y,w,h,alpha=.75){
    bg.save();bg.translate(x,y);bg.scale(w,h);
    const g=bg.createRadialGradient(0,0,.1,0,0,1);
    g.addColorStop(0,'rgba(37,18,6,'+alpha+')');g.addColorStop(1,'rgba(37,18,6,0)');
    bg.fillStyle=g;bg.fillRect(-1,-1,2,2);bg.restore();
  }
  function ripple(x,y,k,t){
    for(let i=0;i<3;i++){
      const r=((t+i)%3)/3;
      fx.strokeStyle='rgba(255,227,166,'+(.71-r*.68)+')';fx.lineWidth=Math.max(.8,k*.013);
      fx.beginPath();
      const radius=k*(.47+r);
      for(let j=0;j<=57;j++){
        const a=j*.079+.04;
        const dx=cos(a)*radius;
        const dy=sin(a)*k*(.08+r*.14)+sin(j*1.7+t*3.4)*k*.006;
        fx.lineTo(x+dx,y+dy);
      }
      fx.stroke();
    }
  }
  function animal(i,x,y,k,turn,pitch,time,walk,splash,wet,distance=0,stop=0,lead=0){
    const {root,p}=herd[i];
    const t=time*[.817,1.073,1.36][i]+[2.1,5.8,.3][i];
    const beat=distance*PI/(k*[1.43,1.31,1.23][i])+i*2;
    const sniff=gesture(110+i,time,6.63+i*.32,2.4);
    const glance=gesture(117+i,time,4.87+i*.6,2.17);
    const tail=gesture(126+i,time,3.56+i*.74,1.13);
    place(root,x,y-k*.04*sin(beat*2)*walk,k,turn,pitch,i===2?420:i*40);
    shadow(x,y,k*2.25,k*(wet?.31:.53));
    p.Torso.scaling.y=1+.011*sin(t*1.88+i);
    p.Torso.rotation.x=.019*walk*cos(beat);
    if(!wet)shadow(x+.45*k,y+.045*k,k*2.5,k*.311,.59);
    p.Head.rotation.z=.041*sin(t*1.83)+.03*walk*cos(beat*2)+.195*splash-.071*wet+.095*sniff-.12*stop;
    p.Head.rotation.y=.049*sin(t*1.315)+.16*glance-.078*stop+lead;
    p.Eyes.scaling.y=1-.953*gesture(131+i,time,4.1+i*.44,.258);
    p.Tail.rotation.x=.19*sin(t*1.61)+tail*.53*sin(t*5.2);
    p.Tail.rotation.z=-.12+.075*sin(t*3.1);
    p.Tail.rotation.y=-lead*.62;
    for(const side of [-1,1]){
      const flap=gesture(140+i*3+side,time,3.56+.39*i+side*.23,1.13);
      p['Ear'+side].rotation.y=side*(.021+.063*sin(t*2+side)+.28*flap*sin(t*5.29));
      p['Ear'+side].rotation.z=.026*sin(t*2.1+side)+.052*flap;
      for(const j of [0,1]){
        const foot=p['Foot'+j+side],phase=beat+j*PI+(side===1?PI:0)+j*.55;
        foot.rotation.z=.4*walk*sin(phase);
        foot.position.y=1.7+walk*(.18*Math.max(0,cos(phase))-.126*sin(phase)**2);
      }
    }
    const e=herd[i],curve=e.curve;
    const wave=sin(t*1.65+i);
    const curl=sniff*.54+(wet&&i!==2?.49+.34*sin(t*.9):0);
    for(let j=0;j<curve.length;j++){
      const u=j/40,a=1-u;
      const x=.96*a*a*a+3*a*a*u*1.38+3*a*u*u*(1.02+.13*wave)+u*u*u*(1.72-.44*curl+.21*stop);
      const y=.08*a*a*a-3*a*a*u*.74-3*a*u*u*2.28-u*u*u*(2-.38*curl+.04*stop);
      // Roll the adult's tip back towards the mouth after a dip.
      const tip=smooth((u-.71)/.29)*Math.min(1,curl);
      const reach=.96+1.42*u+.181*sin(PI*u);
      const lift=.08-1.2*u+2.02*u*u;
      curve[j].set(x+(reach-x)*splash-.31*tip*(1-splash),y+(lift-y)*splash+.25*tip*(1-splash),.14*sin(u*4-t*1.8)*u);
    }
    const first=!e.tube;
    e.tube=B.MeshBuilder.CreateTube("Trunk",{path:curve,radiusFunction:j=>(.265-.0044*j)*(1+.029*cos(j*PI)),tessellation:18,cap:B.Mesh.CAP_ALL,updatable:true,instance:e.tube},scene);
    if(first){
      e.tube.parent=p.Head;e.tube.material=skin;
      const tint=new Float32Array(e.tube.getTotalVertices()*4);
      for(let v=0;v<tint.length;v+=4)tint.set([.265,.197,.164,1],v);
      e.tube.setVerticesData("color",tint);
    }
    if(wet){
      ripple(x,y,k,t+i);
      if(splash>.1){

        const pt=V.TransformCoordinates(curve[40],p.Head.computeWorldMatrix(true));
        fx.fillStyle='#fff6d9';
        for(let j=0;j<215;j++){
          const q=(j*.31787+t*.94)%1;
          const dx=q*(-.19+sin(j*17)*1.37)*k,dy=k*q*(7.71*q-4.04+sin(j)*.85)*splash;
          fx.globalAlpha=(1-q*.62)*splash;
          fx.beginPath();fx.arc(800+pt.x+dx,450-pt.y+dy,.58+(j%5)*.39,0,PI*2);fx.fill();
        }
        for(let j=0;j<84;j++){
          const f=(j*.137+t*1.78)%1;
          fx.globalAlpha=(1-f)*.89*splash;
          fx.beginPath();
          fx.arc(x+k*(.83*sin(j*71)+.21*f),y-k*(.49+.19*sin(j))*4*f*(1-f),.85+j%2,0,PI*2);
          fx.fill();
        }
        fx.globalAlpha=1;
      }
    }
  }
  function line(points,color,width,dashes=[]){
    bg.beginPath();bg.strokeStyle=color;bg.lineWidth=width;bg.lineJoin=bg.lineCap='round';
    bg.setLineDash(dashes);for(const pt of points)bg.lineTo(...pt);bg.stroke();bg.setLineDash([]);
  }
  // Clone the authored joints before linking the parent pivots. Position
  // in the file is bind pose, in the renderer it is relative to the joint.
  function joint(parent,child){
    child.position.subtractInPlace(parent.position);
    child.parent=parent;
  }
  for(const {p} of herd){
    for(const m of [p.Eyes,p.Tusks,p['Ear1'],p['Ear-1']])joint(p.Head,m);
  }
  const group=(name,count=1)=>{
    const originals=meshes.slice(1).filter(m=>m.name.startsWith(name));
    return Array.from({length:count},(_,i)=>{
      const root=new B.TransformNode(name+'Rig'+i,scene),p={};
      for(const m of originals){
        const part=i?m.clone(m.name+':'+i,null,true):m;
        p[m.name.slice(name.length)||'body']=part;
        part.parent=root;
      }
      return {root,p};
    });
  };
  const [tree,...grove]=group('Acacia',6);
  const [roller]=group('Roller'),allTall=group('Giraffe',3),allStriped=group('Zebra',5);
  const browsers=allTall.slice(0,2),grazers=allStriped.slice(0,3),extra=[allTall[2],...allStriped.slice(3)];
  coat.setFloat('variation',.17);
  const individualCoat=({p},i)=>{
    const fur=coat.clone('Individual coat '+i);
    fur.setFloat('variation',.11+i*.237);
    fur.forceDepthWrite=true;fur.backFaceCulling=false;
    for(const part of Object.values(p))part.material=fur;
  };
  [...browsers,...grazers,...extra].forEach(individualCoat);
  for(const {p} of [...browsers,...grazers,...extra]){
    for(let i=0;i<4;i++)joint(p[i],p['Lower'+i]);
  }
  const walkers=[...group('Guide'),...group('Guest'),...group('Birder')];
  for(const {p} of walkers)for(const d of [1,-1]){
    joint(p['Leg'+d],p['Shin'+d]);
    joint(p['Arm'+d],p['Hand'+d]);
  }
  const clothing=mat.clone('Warm bounce from the deck');
  clothing.emissiveColor=new B.Color3(.13,.104,.075);
  for(const actor of walkers){
    for(const mesh of Object.values(actor.p))mesh.material=clothing;
    actor.p.Head.scaling.setAll(1.11);
  }
  const truck=new B.TransformNode('Cruiser',scene);
  jeep.parent=truck;
  const passengers=meshes.filter(m=>m.name.startsWith("Passenger"));
  for(const head of passengers){head.parent=jeep;head.material=clothing}
  const wheels=meshes.filter(m=>m.name.startsWith('Wheel'));
  for(const w of wheels)w.parent=truck;
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  const {gesture,itinerary,crossing,bendPose}=SafariMotion;
  const walks=[itinerary(1,2.81,4.1,.7),itinerary(2,4.55,5.7,3.8),itinerary(3,4.02,7.1,1.4)];
  const boardWalk=itinerary(4,5.1,3.82,1.2);
  const ranges=[...SafariMotion.ranges,itinerary(401,5.1,4.4,2.2,3.64),
    itinerary(402,3.3,4.9,4.8,2.21),itinerary(403,4.2,4.1,6.3,2.95)];
  const meadow=[[84,554,42],[338,538,37],[705,774,58],[878,814,51],[1060,761,46],
    [1510,368,35],[774,366,34],[622,363,31]];
  function tourPose(g,i,pose,plan){
    if(g.dispatch){
      const a=i<5&&DispatchMotion.pose(g,i<2?'giraffe':'zebra',i<2?i:i-2);
      if(a)return a;
      const [x,y,k]=[[55,545,36],[525,528,34],[570,535,37],[888,328,31],[1100,316,31],
        [1480,356,34],[509,362,31],[715,376,34]][i];
      return {...plan,...pose,x:x+pose.dx*.59,ground:y+pose.depth*.21,k,depth:(y-500)*1.65+pose.depth};
    }
    if(i<5&&g.traffic===(i<2?'Giraffes':'Zebras'))return TourMotion.crossing(g,i<2?i:i-2);
    // Keep the far herd away from the lower road's landing meadow.
    const south=g.day===2||g.route===1;
    const [x,y,k]=(south&&[[84,554,42],[338,538,37],[678,780,48],[777,742,41],[720,538,43],
      [1505,532,32],[261,329,32],[540,367,30]][i])||meadow[i];
    return {...plan,...pose,x:x+pose.dx*.72,ground:y+pose.depth*.22,k,depth:(y-500)*1.65+pose.depth};
  }
  function staff(t,built,bank=false,relay=null){
    const routes=bank?[[242,732,380,746]]:[built?[679,695,879,719]:[343,653,436,664],[302,625,401,622],[520,641,642,619]];
    walkers.forEach(({root,p},i)=>{
      if(bank&&i!==0)return;
      const side=relay?relay.picks.indexOf(i):-1;
      if(relay&&side<0)return;
      const [a,b,c,d]=relay?(side?[1001,762,1071,770]:[530,770,600,762]):routes[i];
      const k=relay?54:bank?73:[36,30,33][i];
      const {u,yaw,walk,idle,pivot,interest}=(built&&i===0?boardWalk:walks[i])(t);
      const x=a+(c-a)*u,y=b+(d-b)*u+sin(u*PI)*[3,1,5][i];
      const beat=u*Math.hypot(c-a,d-b)*PI/(k*[.64,.55,.61][i])+i*.8;
      const v=t*[1.03,.82,1.22][i]+i*4.32,step=Math.max(walk,pivot*.28);
      const glance=gesture(35+i,t,4.71+i*.49,1.6);
      const shift=idle*.047*sin(v*1.7);
      place(root,x,y+k*(.025*walk*cos(2*beat)-.012*step),k,
        yaw+(.5+shift)*(yaw/PI*2+1)*-1,.14,relay?705:245+i*5);
      shadow(x+9,y+1,k*.88,k*.166,.45);
      shadow(x,y,k*.46,k*.116,.68);
      for(const side of [-1,1]){
        const foot=side*k*.31*walk*sin(beat)*cos(yaw);
        shadow(x+foot,y+side*.017*k,k*.154,k*.045,.73);
      }
      p.body.rotation.y=.106*sin(beat)*walk+shift;
      p.body.rotation.z=-.064*walk+.03*idle*sin(v*2);
      p.body.scaling.y=1+.006*sin(v*2.16);
      p.Head.rotation.y=.088*sin(v*1.69)+.53*glance+idle*(interest-.5)*1.23;
      p.Head.rotation.z=.027*sin(v*2.5)+idle*[.145,-.11,.075][i]+.019*cos(beat*2)*walk;
      p.Head.rotation.x=.042*sin(v*.83)+.095*glance;
      for(const side of [-1,1]){
        const phase=beat*(yaw< -PI/2?-1:1);
        const f=sin(phase)*side,pass=Math.max(0,cos(phase)*side);
        const right=side<0;
        // Naledi indicates the crossing, the photographer waves, the
        // birder stops to shade his eyes. The other arm stays relaxed.
        const reach=idle*(i===0?(right?1.22:.12):i===1?(right?.11:.96):right?1.13:.28);
        const bend=idle*(i===0?(right?.36:.23):i===1?(right?.36:1.24):right?1.5:.24);
        p['Leg'+side].rotation.z=step*(f*.365+.11*pass)+shift*side;
        p['Shin'+side].rotation.z=-.62*pass*step-.06*idle*(right?1:0);
        p['Arm'+side].rotation.z=-.34*walk*f+reach+.028*sin(v*2+side);
        p['Arm'+side].rotation.x=-.055*side+.018*sin(v*2);
        p['Hand'+side].rotation.z=.14+.19*walk*pass+bend;
        if(relay?.wait&&right){
          p['Arm'+side].rotation.z=1.52+.21*sin(v*4);
          p['Hand'+side].rotation.z=.67;
        }
        p['Hand'+side].rotation.x=i===1&&!right?idle*.69*sin(6.3*v):.04*side;
      }
    });
  }
  // The impala and cranes use their own feeding grounds and gait clocks.
  // Distances are measured along curved paths, including the return bend.
  const antelopes=group('Impala',7),birds=group('Crane',6);
  antelopes.forEach(({p},i)=>{
    individualCoat({p},i+1);
    for(const m of [p.Horns,p.Ear1,p['Ear-1']])joint(p.Neck,m);
    p.Horns.setEnabled(i===0);
    for(let j=0;j<4;j++)joint(p[j],p['Lower'+j]);
  });
  for(const {p} of birds){
    joint(p.Neck,p.Head);
    for(let j=0;j<2;j++)joint(p[j],p['Lower'+j]);
  }
  const roam=[itinerary(301,3.8,4.8,1,2.85),itinerary(302,4.7,3.1,4.8,2.43),
    itinerary(303,2.9,5.2,7.1,2.05),itinerary(304,6.81,4.8,1.4,3.75),itinerary(305,5.5,3.63,6.1,3.3),
    itinerary(306,3.8,5.1,3.3,2.8),itinerary(307,3.2,3.9,1.2,2.6),itinerary(308,4.5,3.7,4.1,3.6),
    itinerary(309,4.2,3.8,2.4,2.7),itinerary(310,6.1,4.7,1.1,2.4),itinerary(311,5.7,5.6,3.8,2.6),
    itinerary(312,4.9,5.7,7,3.1),itinerary(313,4.1,4.2,2.2,3.8)];
  // Path start, ground, animal scale, roaming span, depth. Keep off the
  // detour, the repair sites and the elephants' final approach.
  const habitat={
    grass:[[644,786,58,69,423],[981,790,54,71,436],[828,774,38,35,406],
           [636,320,34,61,-337],[1085,318,37,61,-352]],
    lodge:[[1135,830,53,51,290],[1347,810,45,60,253],[1256,790,32,32,226],
           [1174,487,36,76,32],[1364,470,34,73,18]],
    bank:[[1291,265,29,44,-175],[1431,237,24,46,-190],[1391,272,18,29,-160],
          [279,487,41,62,35],[1147,481,38,89,22]],
    spring:[[487,778,47,54,310],[754,773,42,69,295],[638,744,30,32,263],
            [938,652,42,61,63],[1167,679,44,77,95]],
    patrol:[[505,759,50,58,315],[769,769,43,77,298],[674,782,32,30,321],
            [1097,664,42,53,66],[1252,678,46,62,97]],
    herd:[[550,299,26,48,-201],[897,361,26,63,-171],[1017,369,18,36,-160],
          [1408,616,34,39,-130],[1521,581,32,32,-118]]
  };
  function neighbours(t,s){
    const w=s.water;
    const c=s.grass?.corridor?s.grass:null;
    const tour=s.grass?.tour?s.grass:null;
    const habitatNow=w?.dry?[
      [99,535,43,33,20],[220,510,40,36,10],[167,548,30,19,35],
      [856,408,33,20,-186],[935,416,29,24,-176],
      [551,356,30,29,-316],[618,363,32,24,-301],
      [1181,362,28,28,-325],[1272,364,31,26,-309],
      [1437,496,36,21,-161],[1508,512,29,15,-142],
      [872,w.sharing?344:312,22,36,-375],[944,w.sharing?352:303,25,19,-392]]:tour?.dispatch?[
      [121,764,52,36,417],[294,766,54,34,434],[201,795,36,23,471],
      [617,312,32,32,-322],[704,315,31,25,-309],
      [tour.shift===2?430:194,tour.shift===2?333:751,tour.shift===2?30:49,23,tour.shift===2?-295:415],[400,777,46,35,443],
      [54,535,40,25,65],[178,544,33,21,76],
      [537,826,39,24,546],[608,803,41,23,512],
      [1162,305,28,23,-321],[1250,293,29,17,-339]]:tour?[[223,767,67,60,438],[410,781,61,42,451],[317,803,42,26,490],
      [691,312,34,38,-340],[766,322,37,30,-325],[457,555,46,32,74],[620,527,41,29,54]]:c?[[610,737,55,50,366],[984,753,48,58,407],[801,749,36,33,390],
      [845,c.group===2?515:338,34,35,-125],[973,c.group===2?651:337,35,36,247]]:
      s.grass?habitat.grass:w?(w.shift===2?habitat.herd:w.patrol?habitat.patrol:habitat.spring):
      s.bank?habitat.bank:habitat.lodge;
    if(w?.valley){
      habitatNow[3][0]=604;
      habitatNow[11][0]=1045;
      if(w.relay)habitatNow[12][0]=1150;
    }
    function locate(root,i){
      root.setEnabled(!s.photo);
      if(s.photo)return;
      if(w?.relay&&w.j===1&&i<3){
        const a=RelayScene.pose(w,i),bob=.014*a.step*sin(a.beat*2);
        place(root,a.x,a.ground-a.k*bob,a.k,a.yaw,.234,a.depth);
        shadow(a.x,a.ground,a.k*.94,a.k*.18,.63);
        return {...a,y:a.ground,bob};
      }
      if((c?.group===2||tour?.traffic==='Impalas'||(tour?.dispatch&&tour.impala!==null))&&i<3){
        const a=tour?.dispatch?DispatchMotion.pose(tour,'impala',i):tour?TourMotion.crossing(tour,i):TrailMotion.pose(c,2,i),bob=.014*a.step*sin(a.beat*2);
        place(root,a.x,a.ground-a.k*bob,a.k,a.yaw,.234,a.depth);
        shadow(a.x,a.ground,a.k*.94,a.k*.18,.63);
        return {...a,y:a.ground,bob};
      }
      const [x0,y0,k,span,z]=habitatNow[i];
      const plan=roam[i](t),pose=bendPose(plan,span,k,false);
      const x=x0+pose.dx,y=y0+pose.depth*.232;
      const beat=pose.beat+i*1.68;
      const bob=.014*pose.step*sin(beat*2);
      place(root,x,y-k*bob+(i>=3&&!s.grass&&!w?.dry ? .13*k : 0),k,pose.yaw,.234,z+pose.depth);
      shadow(x+k*.12,y,k*((i<3?.52:.22)+.52*Math.abs(cos(pose.yaw))),k*.157,i<3?.75:.38);
      return {...plan,...pose,k,x,y,beat,bob};
    }
    antelopes.forEach(({root,p},i)=>{
      if(!w?.dry&&((i>=3&&tour?.day!==2)||(i>=5&&!(tour?.dispatch&&tour.shift>=1)))){root.setEnabled(false);return}
      const pose=locate(root,i>=3?i+2:i);
      if(!pose)return;
      const {k,beat,step,bob,stepping,lead,idle,interest}=pose;
      const v=t*(1+i*.127)+i*3;
      const flick=gesture(312+i,t,3.7,.81);
      const nibble=idle*(interest>.35?1:.16);
      p.body.scaling.y=1+.009*sin(v*2.9);
      p.body.rotation.x=.025*step*sin(beat);
      // Ease the shoulders down as the head reaches for grass.
      p.body.rotation.z=-.139*nibble;
      p.body.position.y=-.062*nibble;
      p.body.position.x=-.16*nibble;
      p.Neck.position.y=1.226-.176*nibble;
      p.Neck.rotation.z=.034*cos(beat*2)*step+.039*sin(v*1.89)-nibble*(1.93+.067*sin(v*4.7));
      p.Neck.rotation.y=-.49*lead+(.14*sin(v*1.3)+.47*gesture(320+i,t,4.26,1.62))*(1-nibble);
      p.Tail.rotation.z=-.1-.51*flick;
      p.Tail.rotation.x=.12*sin(v*2.6)+.71*flick*sin(v*9);
      for(const d of [-1,1]){
        p['Ear'+d].rotation.x=d*(.13+.31*gesture(340+i*3+d,t,2.21,.37)+.07*sin(v*3+d));
      }
      hoofStep(p,i,k,false,beat,step,stepping,bob);
    });
    birds.forEach(({root,p},i)=>{
      if(!w?.dry&&i>=2&&(!tour?.dispatch||(i>=4&&tour.shift<2))){root.setEnabled(false);return}
      const pose=locate(root,i>=2?i+7:i+3);
      if(!pose)return;
      const {x,y,k,beat,bob,step,idle,lead}=pose;
      const v=t*[1.14,.83,1.26,.97,.78,1.07][i]+i*4.62;
      const dip=idle*gesture(366+i,t,3.17,2.21);
      p.body.scaling.y=1+.012*sin(v*2.4);
      p.body.rotation.z=.025*cos(beat*2)*step-.15*dip;
      p.Neck.rotation.z=-.102-.064*step*cos(beat*2)+.066*sin(v*1.87)-2.23*dip;
      p.Neck.rotation.y=-.25*lead+.099*sin(v*1.4);
      p.Head.rotation.z=.054*sin(v*2.82)+.79*dip+.055*step*cos(beat*2);
      p.Head.rotation.y=(.47*sin(v*1.37)+.62*gesture(370+i,t,4.3,1.96))*(1-dip);
      for(let j=0;j<2;j++){
        const phase=beat+j*PI;
        const swing=step*sin(phase)*.22+.07*(1-step)*(j?1:-1);
        const lift=step*Math.max(0,cos(phase))**1.5;
        const a=swing-.47*lift,b=swing+.47*lift;
        p[j].rotation.z=a;
        p['Lower'+j].rotation.z=b-a;
        p[j].position.y=.515*cos(a)+.485*cos(b)+.103*sin(a)-.084*sin(b)-bob+.066*lift;
      }
      if(s.grass)return;
      // Broken reflections stay on the plate, below the moving legs.
      bg.save();bg.translate(x,y);
      for(let j=0;j<11;j++){
        const span=k*(.044+.17*sin(j*.28))*Math.abs(cos(pose.yaw));
        bg.fillStyle='rgba(15,49,49,'+(.32-.026*j)+')';
        bg.fillRect(sin(3*t+j*2.52)*k*.091-span-k*.065,j*k*.051,span*2+k*.13,k*.032);
      }
      bg.restore();
      ripple(x,y,k*.55,t+i);
    });
  }
  function hoofStep(p,i,k,tall,beat,step,stepping,bob){
    for(let leg=0;leg<4;leg++){
      // The shoulder leads the opposite hip. Each hoof stays low on
      // the return stroke and the inner pair shortens its reach.
      const phase=beat+[0,PI,1.76,PI+1.76][leg]+i*1.43;
      const limb=p[leg],lower=p['Lower'+leg],h=tall?2.18:1.18;
      const inside=leg%2===1?1:-1;
      const lift=step*Math.max(0,cos(phase))**1.6;
      const reach=step*(1-.24*inside*stepping);
      const flex=(leg<2?-.5:.4)*lift;
      // Leave a small stagger between the planted feet while browsing.
      const stance=(leg<2?1:-1)*inside*(tall?.064:.104);
      const swing=reach*(tall?.133:.212)*sin(phase)+stance*(1-step);
      limb.rotation.z=swing-flex*.51;
      lower.rotation.z=flex;
      limb.rotation.x=stepping*(leg<2?1:-1)*.105*sin(phase);
      // Hold the sole on the terrain through stance and lift during swing.
      const bendHeight=-lower.position.y;
      const a=limb.rotation.z,b=a+flex;
      const thigh=bendHeight*cos(a)-lower.position.x*sin(a);
      const shin=(h-bendHeight)*cos(b)+(lower.position.x-.033)*sin(b);
      limb.position.y=thigh+shin-bob+.098*lift;
      const hoof=V.TransformCoordinates(new V(.033-lower.position.x,bendHeight-h,0),lower.computeWorldMatrix(true));
      shadow(800+hoof.x,450-hoof.y+.7,k*.164,k*.054,.65*(1-lift));
    }
  }
  function wildlife(t,photo,built,water=null,grass=null){
    tree.root.setEnabled(!photo);
    place(tree.root,water?.sharing?1064:753,water?.sharing?310:279,145,-.23,.18,-490);
    tree.p.body.material=breeze;
    if(!photo&&!grass)shadow(water?.sharing?1085:774,water?.sharing?310:279,71,8,.64);
    roller.root.setEnabled(photo);
    if(photo){
      place(roller.root,245,365,102,-.22,0,380);
      roller.p.Head.rotation.y=.17*sin(t*2.3)+.81*gesture(82,t,3.47,1.52)-.48*gesture(83,t,2.21,.59);
      roller.p.Head.rotation.z=.062*sin(t*3.4)-.43*gesture(84,t,3.9,.69);
      roller.p.Tail.rotation.z=.2*sin(t*2.1);
      roller.p.body.scaling.y=1+.025*sin(5*t);
    }
    [...browsers,...grazers,...(water?.dry||grass?.tour&&grass.day?extra:[])].forEach(({root,p},i)=>{
      const tall=i<2||i===5,j=tall?i:i-2,v=t*[.73,1.22,.89,1.06,1.31,.85,1.18,.96][i]+i*3.7;
      const plan=ranges[i](t);
      const [a,y,size]=water?.valley?
        [[1380,395,31],[1100,305,30],[425,390,32],[1280,375,28],[1022,410,27],[184,328,32],[323,441,31],[514,471,29]][i]:water?.dry?[[1360,415,31],[1090,333,32],[702,412,34],[818,463,29],[1022,399,27],[183,339,32],[312,410,31],[508,438,28]][i]:water?(tall?[733,309,34]:[918+159*j,326-j*18,31-j*3]):
        photo?(tall?[365+91*j,390-17*j,21-j*6]:[511+80*j,412-8*j,15-j])
        :(tall?[579+j*220,253-j*28,32-j*5]:[885+j*143,built?238-j*17:662-j*10,built?24-j*3:42-j*5]);
      const span=photo?40:tall?79:63;
      const pose=bendPose(plan,span,grass?.tour?meadow[i][2]:size,tall);
      const onTrail=grass?.corridor;
      const migrating=water?.relay&&(water.j===0&&i<2||water.j===2&&!tall);
      const {idle,interest,lead,stepping,yaw,depth,beat,step,x,ground,k}=migrating?RelayScene.pose(water,i<2?i:i<5?i-2:i-3):grass?.tour?tourPose(grass,i,pose,plan):onTrail
        ?(grass.group===Number(tall)?TrailMotion.pose(grass,grass.group,j):{
          ...plan,...pose,x:(tall?425+j*209:1030+166*j)+pose.dx*.62,
          ground:(tall?328-j*29:713-5*j)+pose.depth*.16,k:tall?34-j*5:43-j*6,depth:tall?-345:268
        }):grass?foragePose(grass,i,t):water&&!water.valley&&j===0
        ?visitor(water,i,t):{...plan,...pose,x:a+pose.dx,ground:y+pose.depth*.233,k:size};
      const flick=gesture(51+i,t,2.52+.23*i,.71);
      const look=gesture(65+i,t,3.19+.64*i,1.63);
      const feeding=idle*(interest<.21?.18:1);
      const bob=.014*step*sin(beat*2);
      place(root,x,ground-k*bob,k,yaw,.234,(grass?0:photo?-580:tall||built?-240:48)+depth);
      const extent=Math.abs(cos(yaw));
      shadow(x+k*.29,ground,k*(.71+extent*.71),k*(.32-extent*.11),.46);
      shadow(x,ground,k*(.46+extent*.41),k*(.26-extent*.13),.61);
      p.body.scaling.y=1+.006*sin(v*2.6);
      p.body.rotation.y=-lead*.087;
      p.body.rotation.x=.028*step*sin(beat)-.045*stepping;
      p.Neck.rotation.z=.042*sin(v*2.2)+.046*step*cos(beat*2)+.067*look
        -feeding*(tall?.41+.16*sin(v*2):1.46+.051*sin(v*4));
      p.Neck.rotation.y=-lead*(tall?.32:.43)+(.075*sin(v*1.45)+look*(i%2?-.37:.38))*(1-lead);
      p.Tail.rotation.x=.14*sin(v*2.71)+flick*.84*sin(v*7)+stepping*.23;
      p.Tail.rotation.y=.18*lead;
      p.Tail.rotation.z=-.17*flick;
      hoofStep(p,i,k,tall,beat,step,stepping,bob);
    });
  }
  const original={truck,jeep,wheels,passengers};
  function drive(progress,route,t,closeUp,tour=null,{truck,jeep,wheels,passengers}=original){
    const stops=[[512,405],[598,455],[703,512],[774,585],[851,629],[979,713],[1290,766],[1570,733],[1695,696]];
    const f=route?progress*8:0,i=Math.min(7,Math.floor(f));
    const [x0,y0]=stops[i],[x1,y1]=stops[i+1],x=x0+(f-i)*(x1-x0),y=y0+(f-i)*(y1-y0);
    const a=j=>Math.atan2(stops[j][1]-stops[j+1][1],stops[j+1][0]-stops[j][0]);
    const yaw=a(i)+(a(Math.min(7,i+1))-a(i))*smooth(f-i);
    if(tour)place(truck,tour.x,tour.y,tour.k,tour.yaw,.234,(tour.y-500)*1.65);
    else place(truck,x,y,30,closeUp?-.39:yaw,closeUp?.138:.33,132);
    jeep.position.y=tour&&!['approach','finish','bypass'].includes(tour.stage)?0:.013*sin(t*14);
    passengers.forEach((head,j)=>{
      const v=t*(.64+.155*j)+j*2.39;
      const look=gesture(91+j,t,4.12+j*.32,1.65+j*.157);
      head.rotation.y=.12*sin(v)+look*(j%2?.69:-.54);
      head.rotation.z=.032*sin(v*2.6)+.14*gesture(104+j,t,3.94,.91);
      head.rotation.x=.025*sin(v*2.2)+look*.103;
    });
    for(const w of wheels)w.rotation.z=tour?-tour.distance/(.46*tour.k):-(x-512)/14;
    if(tour)shadow(tour.x,tour.y+2,tour.k*(1.38+1.63*Math.abs(cos(tour.yaw))),tour.k*.72);else shadow(x,y+2,89,23);
    for(const w of wheels){
      const foot=V.TransformCoordinates(new V(w.position.x,0,w.position.z),truck.computeWorldMatrix(true));
      shadow(800+foot.x,450-foot.y,14,4,.72);
    }
  }
  const breeze=new B.ShaderMaterial('Wind in the grass',scene,{
    vertexSource:`precision highp float;
    attribute vec3 position;
    attribute vec4 color;
    uniform mat4 worldViewProjection,world;
    uniform float time;
    varying vec3 tint;
    void main(){
      vec3 q=position;
      float phase=world[3].x*.014+world[3].y*.033;
      float wave=sin(time*1.7+phase)+.4*sin(time*3.14+phase+position.x*3.);
      float gust=.54+.33*sin(time*.73+phase*.44);
      float flex=world[3].z < -489.0 ? .095 : 1.;
      q.x+=flex*q.y*q.y*(.075+gust*.23*wave);
      q.z+=flex*.061*q.y*sin(phase+time*2.+position.z*6.);
      q.y-=flex*q.y*q.y*.031*wave*wave;
      float grain=fract(sin(dot(position.xz,vec2(146.43,404.17)))*1731.);
      tint=color.rgb*vec3(1.32,1.09,.78)*(.43+.52*q.y+.049*wave+.39*grain);
      gl_Position=worldViewProjection*vec4(q,1.);
    }`,
    fragmentSource:`precision mediump float;varying vec3 tint;void main(){gl_FragColor=vec4(tint,1.);}`
  },{attributes:['position','color'],uniforms:['worldViewProjection','world','time']});
  breeze.backFaceCulling=false;breeze.forceDepthWrite=true;
  function plant(name,land,hide){
    const patches=group(name,land.length+hide.length);
    [...land,...hide].forEach(([x,y,k,z=510],i)=>{
      const {root,p}=patches[i];p.body.material=breeze;
      place(root,x,y,k,i*2.4,.03,z);
    });
    return photo=>patches.forEach(({root},i)=>{
      root.setEnabled(photo===(i>=land.length));
      if(root.isEnabled()){
        const {position:v,scaling:k}=root;
        shadow(v.x+800,450-v.y,k.x*.68,k.x*.129,.48);
      }
    });
  }
  const reeds=plant('Sedge',[
    [894,499,53],[945,458,32],[1128,537,53],[1162,533,38],[1242,556,67],
    [1274,556,42],[1390,562,39],[1462,556,52],[1550,563,56],[1599,570,79],
    [48,918,118],[340,904,64],[431,886,36],[1452,916,91],[1571,908,87],
    [749,281,16,-210],[763,278,19,-230],[966,292,38,-210],[502,221,26,-210]
  ],[[165,706,114],[224,697,91],[303,715,65],[429,735,37],[520,743,33],[1510,806,137],[1578,808,199],[1443,785,85],[1389,784,49],
    [501,479,62,-480],[576,482,65,-480],[691,479,42,-480],[1310,488,89,-480]]);
  const bushes=plant('Thorn',[[20,735,108],[109,857,62],[591,710,44],[652,699,31],
    [938,450,33],[1495,925,130],[1590,876,126],[137,302,48,-430],[1450,294,53,-430]],
    [[128,478,40],[189,420,24],[305,379,25],[554,486,49,-320],[374,467,38,-310],[1463,488,45,-310]]);
  function reflections(t){
    // Sample the rendered silhouettes in broken, widening bands below water.
    const canvas=$('wild'),sx=canvas.width/1600,sy=canvas.height/900;
    fx.save();fx.globalCompositeOperation='destination-over';
    for(const [x,y,w,h] of [[555,642,409,104],[1001,602,599,160]]){
      for(let j=0;j<h;j+=3){
        const dx=sin(t*3+j*.17)*(3+j*.09)+sin(t*4+j)*5;
        fx.globalAlpha=(.43+.13*sin(j*7+t*3))*(1-j/h);
        fx.drawImage(canvas,x*sx,(y-j*1.65)*sy,w*sx,5*sy,x+dx,y+j,w,3);
      }
    }
    fx.restore();
  }
  const fences=group('BankHurdle',3),[gauge]=group('BankGauge');
  const rushes=Array.from({length:24},(_,i)=>{
    const item=scene.getMeshByName('Sedge').clone('Rush'+i,null,true);
    item.parent=null;item.material=breeze;return item;
  });
  const bankObjects=[gauge.root,...fences.map(o=>o.root),...rushes];
  function shoreline(b,t){
    hide.setEnabled(false);truck.setEnabled(false);
    reeds(null);bushes(null);
    walkers.forEach(({root},i)=>root.setEnabled(i===0));
    staff(t,true,true);wildlife(t,false,true);
    herd[0].root.setEnabled(true);
    const storm=b.days.length===1,level=storm?30:b.days.length===2?14:0;
    const edge=548+level;
    if(storm){
      fx.fillStyle='#0a385e33';fx.fillRect(0,0,1600,900);
      fx.strokeStyle='#e7faff69';fx.lineWidth=1.3;fx.beginPath();
      for(let j=0;j<200;j++){
        const y=(t*(590+73*(j%4))+j*93.61)%920;
        const x=(j*437.6+1800-y*.23)%1650;
        fx.moveTo(x,y);fx.lineTo(x-3,y+13);
      }
      fx.stroke();
      for(let j=0;j<18;j++)ripple(220+j*67,350+((j*81)%180),8,t*2+j*.71);
    }else if(b.days.length>=2){
      const dusk=fx.createLinearGradient(0,0,0,900);
      dusk.addColorStop(0,'#ff762832');dusk.addColorStop(.6,'#ffac1108');dusk.addColorStop(1,'#79363626');
      fx.fillStyle=dusk;fx.fillRect(0,0,1600,900);
    }
    // Rippling wet sand follows the height on the painted staff gauge.
    for(let layer=0;layer<3;layer++){
      bg.beginPath();
      for(let j=0;j<=120;j++){
        const x=168+j*10.5;
        const y=edge+layer*4-14*((x-800)/630)**2+3*sin(t*2+x*.032)+2*sin(t*3-x*.051);
        bg.lineTo(x,y);
      }
      bg.lineTo(1428,524);bg.lineTo(168,524);bg.closePath();
      const g=bg.createLinearGradient(0,524,0,edge+12);
      g.addColorStop(0,'#0f758200');g.addColorStop(1,layer===2?'#ffa94730':'#237972a6');
      bg.fillStyle=g;bg.fill();
    }
    for(let j=0;j<162;j++){
      const x=116+(j*111.2%1360),y=315+(j*73.74%(220+level));
      bg.fillStyle='rgba(255,246,191,'+(.32+.3*sin(t*3+j))+')';
      bg.fillRect(x+sin(t*1.3+j)*12,y,9+8*sin(t+j),1.65);
    }
    gauge.root.setEnabled(true);place(gauge.root,1000,555,66,-.24,.22,218);
    shadow(1005,555,21,7);
    ripple(1000,550,16,t);
    fences.forEach(({root},i)=>{
      root.setEnabled(i<b.work[0]);
      const x=314+i*112,y=559+i*6;
      if(root.isEnabled()){
        shadow(x,y,93,14);place(root,x,y,63,-.18+.06*i,.21,244);
        ripple(x,y-3,29,t+i);
      }else if(b.placing&&b.site===0&&i===b.work[0]){
        line([[x-50,y],[x+50,y+6]],'#fff5b7',6,[12,7]);
      }
    });
    rushes.forEach((mesh,j)=>{
      const border=j>=15;
      mesh.setEnabled(border||j<b.work[2]*5);
      if(!mesh.isEnabled())return;
      const x=border?[105,155,208,1423,1480,1542,1374,245,1302][j-15]:1042+j*20;
      const y=border?551+22*cos(j*47):559+13*sin(j*1.4);
      const size=(border?88:68+b.days.length*10)+19*cos(j*23);
      place(mesh,x,y,size,j*2.41,.09,b.cross<.6?-135:258+j);
      shadow(x,y,size*.63,11,.64);
    });
    if(b.placing&&b.site===2){
      const x=1082+100*b.work[2];
      line([[x-40,568],[x+40,568]],'#fff5b7',6,[10,6]);
    }
    if(!b.work[1]){
      for(const points of [[[676,596],[743,603],[822,589],[878,592]],[[757,599],[793,580],[804,567]],[[723,600],[698,617]]]){
        line(points,'#63300f',12);line(points.map(([x,y])=>[x,y-3]),'#be8041',5);
      }
    }
    // Each animal approaches on a curve. Match its stride to ground distance
    // and anticipate the bend with the head, including the calf's hesitation.
    for(let i=0;i<3;i++){
      const {u,walk,stopped}=crossing(i,b.cross);
      const {x,y,yaw,distance,lead}=SafariMotion.bankPaths[i](u);
      const wet=y<edge;
      const splash=wet&&i===2?gesture(180,t,4.5,1.7):0;
      animal(i,x,y,[54,56,41][i],yaw,.32,t,walk,splash,wet,distance,stopped,lead);
    }
    scene.render();
  }
  const [tower,fan,tank,spout]=['MillTower','MillFan','Cistern','Spout'].map(n=>scene.getMeshByName(n));
  const works=[tower,fan,tank,spout];
  let fittings,secondTank,seasonSpin=0,lastWind=0;
  const blind=scene.getMeshByName('PatrolBlind'),scope=scene.getMeshByName('PatrolScope');
  function dusk(w,t){
    place(blind,387,540,87,.23,.17,88);
    place(scope,387,420,87,.32+.49*sin(.55*t),.17,99);
    shadow(395,543,182,36,.94);
    const light=w.light;
    const wash=fx.createLinearGradient(0,0,0,900);
    wash.addColorStop(0,'rgba(51,29,105,'+(.07+.39*light)+')');
    wash.addColorStop(.31,'rgba(240,99,42,'+(.07+.12*light)+')');
    wash.addColorStop(.59,'rgba(72,39,96,'+(.01+.19*light)+')');
    wash.addColorStop(1,'rgba(29,21,69,'+(.14+.35*light)+')');
    fx.fillStyle=wash;fx.fillRect(0,0,1600,900);
    fx.save();fx.globalCompositeOperation='lighter';
    for(const x of [258,482]){
      const lamp=fx.createRadialGradient(x,402,1,x,402,49);
      lamp.addColorStop(0,'rgba(255,201,92,'+(.42+.28*light)+')');
      lamp.addColorStop(1,'rgba(220,90,0,0)');
      fx.fillStyle=lamp;fx.fillRect(x-50,352,100,100);
    }
    for(let i=0;i<56;i++){
      const x=825+753*sin(i*54)+24*sin(t*.7+i),y=636+139*cos(i*29)+18*cos(.84*t+i);
      fx.globalAlpha=light*(.5+.49*sin(t*2.5+i));
      fx.fillStyle='#ffcf5b';fx.beginPath();fx.arc(x,y,2.2,0,PI*2);fx.fill();
      fx.globalAlpha*=.22;fx.beginPath();fx.arc(x,y,6,0,PI*2);fx.fill();
    }
    fx.restore();
    for(let i=0;i<7;i++){
      const x=(t*42+95*i+202)%2100-100,y=91+31*sin(t*.36+i)+11*i;
      const wing=8*sin(5*t+.9*i);
      fx.beginPath();fx.moveTo(x-15,y-wing);fx.quadraticCurveTo(x-4,y-4,x,y+3);
      fx.quadraticCurveTo(x+7,y-5,x+14,y-wing);fx.strokeStyle='#352439';fx.lineWidth=2.5;fx.stroke();
    }
  }
  // The front zebra and browsing giraffe leave the plain on different shifts.
  // Walk distance is integrated on the ground, including the camera tilt.
  function visitor(w,i,t){
    const tall=i===0,j=tall?1:0;
    const p=w.shift>j?1:w.shift<j||!w.watering?0:w.progress;
    const u=smooth(p),move=smooth(p*6)*smooth((1-p)*6);
    const dx=tall?-205:219,dy=tall?68:110;
    const arc=tall?17:32;
    const x=(tall?1360:702)+dx*u,y=(tall?415:412)+dy*u+arc*sin(PI*u);
    const k=(tall?31:34)+u*(tall?16:23);
    const heading=q=>-Math.atan2(dy+arc*PI*cos(PI*q),dx*sin(.234))+(tall?.2:-.18)*smooth((q-.74)/.26);
    let distance=0;
    for(let n=0;n<16;n++){
      const q=u*(n+.5)/16;
      distance+=Math.hypot(dx,(dy+arc*PI*cos(PI*q))/sin(.234))*u/16;
    }
    return {x,ground:y,k,yaw:heading(u),step:move,idle:1-move,stepping:0,
      interest:.5,lead:heading(Math.min(1,u+.1))-heading(u),
      beat:distance*2*PI/(tall?39:47),depth:0};
  }
  let peakCrowd;
  function valley(w,t){
    nightScene?.(null,t);
    for(const m of [hide,...works,...bankObjects,...walkers.map(h=>h.root)])m.setEnabled(false);
    reeds(null);bushes(null);wildlife(t,false,true,w);
    if(w.peak){
      const ride=PeakScene.jeep(w);
      truck.setEnabled(ride.x<1710);
      if(truck.isEnabled())drive(0,null,t,false,ride);
      peakCrowd??=PeakScene.crowd(B,scene,walkers,place,shadow);
      peakCrowd(w,t);
      herd.forEach(({root},i)=>{
        root.setEnabled(w.j===3);
        if(w.j!==3)return;
        const a=ValleyScene.pose(w,i);
        const pause=i===2?smooth((w.u-.35)/.045)*smooth((.44-w.u)/.045):0;
        const salute=i===2?smooth((w.u-.43)/.09)*smooth((.74-w.u)/.13):0;
        animal(i,a.x,a.y,a.k,a.turn,.24,t,a.walk,salute,false,a.distance,pause,a.lead);
        root.position.z=[446,446,672][i];
      });
      scene.render();return;
    }
    if(w.relay){
      for(const {root} of herd)root.setEnabled(false);
      truck.setEnabled(false);
      walkers.forEach(({root},i)=>root.setEnabled(w.picks.includes(i)));
      staff(t,false,false,w);
      scene.render();return;
    }
    const advance=w.traffic===1?smooth((w.u-ValleyRules.stop)*3):0;
    truck.setEnabled(advance<1);
    if(advance<1)drive(0,null,t,false,{x:1190+591*advance,y:468-36*advance,k:32,yaw:.24,distance:610*advance,stage:advance?'bypass':'parked'});
    herd.forEach(({root},i)=>{
      const a=ValleyScene.pose(w,i);
      root.setEnabled(true);
      const salute=i===2?smooth((w.u-.422)/.056)*smooth((.64-w.u)/.055):0;
      const hesitate=i===2?smooth((w.u-.35)/.045)*smooth((.438-w.u)/.043):0;
      animal(i,a.x,a.y,a.k,a.turn,.24,t,a.walk,salute,false,a.distance,hesitate,a.lead);
      root.position.z=[446,446,672][i];
    });
    scene.render();
  }
  let nightScene;
  function spring(w,t){
    hide.setEnabled(false);truck.setEnabled(false);reeds(null);bushes(null);
    walkers.forEach(({root},i)=>root.setEnabled(i===0));
    staff(t,true,true);
    if(w.patrol||w.dry)walkers[0].root.position.z=w.dry?290:-97;
    wildlife(t,false,true,w);
    for(const m of works)m.setEnabled(!w.patrol||m===spout||m===tank);
    place(tower,401,596,76,-.21,.17,105);
    place(fan,410,229,76,-.21,.17,148);
    let spin=t*.64+.35*sin(.66*t);
    if(w.season){
      seasonSpin+=Math.min(.1,t-lastWind)*(.12+w.weather.wind*.27+.09*sin(1.6*t));
      lastWind=t;spin=seasonSpin;
      if(w.capacity>9){
        secondTank??=tank.clone('Seasonal cistern',null,true);
        secondTank.setEnabled(true);
        const k=w.capacity===17?56:43;
        place(secondTank,191,710,k,.06,.19,180);
        shadow(200,709,k*1.53,k*.38);
      }
      seasonStorage(bg,w,t);
    }
    fan.rotationQuaternion=fan.rotationQuaternion.multiply(B.Quaternion.RotationAxis(B.Axis.Z,-spin));
    place(tank,608,613,72,.06,.19,w.patrol?-140:140);
    place(spout,763,607,67,0,.26,w.patrol?-105:202);
    if(!w.patrol)shadow(428,599,120,20,.54);shadow(615,613,106,27);shadow(766,607,41,12);
    const pipes=[w.patrol?[543,615]:[391,590],w.patrol?[561,626]:[465,614],[615,637],[703,620],[769,605]];
    line(pipes,'#613516bb',16);line(pipes.map(([x,y])=>[x,y-5]),'#394a41',12);
    line(pipes.map(([x,y])=>[x,y-8]),'#d5aa6f',3);
    if(!w.season)for(let j=0;j<9;j++){
      fx.fillStyle=j<w.tank?'#62f8ff':'#273d34';fx.fillRect(609,552-j*11.1,7,8);
    }
    rushes.forEach((m,j)=>{
      const [x,y]=[[122,665],[1359,537],[w.dry?288:553,w.dry?584:648],[1325,805],[524,382],[1544,716]][j%6];
      // The elephants cross in front of the tank and its verge.
      m.setEnabled(true);place(m,x+32*(j%4),y+8*cos(j*12.71),35+19*(1+sin(j*19)),j*2.2,.15,y<700?-160:215);
    });
    if(w.dry)season.hardware(w,t);
    else for(let j=0;j<124;j++){
      const x=1180+sin(j*27.6)*389,y=609+85*cos(j*1.4)*Math.sqrt(Math.max(0,1-((x-1180)/396)**2));
      bg.fillStyle='rgba(255,251,180,'+(.35+.33*sin(t*3+j))+')';
      bg.fillRect(x+sin(t+j)*9,y,8+6*sin(j+t),1.6);
    }
    if(w.dry?w.watering&&w.progress<.65:w.watering||w.shift>0){
      const power=w.watering?1:.46;
      for(let j=0;j<54;j++){
        const q=(j*.177+t*1.53)%1;
        const x=805+q*(59*power+6*sin(j*9)),y=557+59*q*q+sin(j)*3;
        bg.fillStyle=j%3?'#93eee9bd':'#fffaddcf';bg.beginPath();bg.ellipse(x,y,2.2,3.5+q*1.5,-.45,0,PI*2);bg.fill();
      }
      ripple(805+59*power,617,21,t*1.6);
    }
    const pct=w.shift===2&&w.watering?w.progress:0;
    herd.forEach(({root},i)=>{
      root.setEnabled(pct>0);
      if(!pct)return;
      const {u,walk,stopped}=crossing(i,pct);
      const x0=[-802,-180,-485][i],dx=[1428,1430,1456][i];
      const x=x0+dx*u,dy=[-63,-125,-121][i],y=[845,807,814][i]+dy*u+26*sin(u*PI);
      const k=[62,62,43][i],heading=q=>-Math.atan2(dy+26*PI*cos(PI*q),dx*sin(.24))-.36*smooth((q-.84)/.16);
      let distance=0;
      for(let n=0;n<12;n++)distance+=u/12*Math.hypot(dx,(dy+26*PI*cos((n+.5)*u*PI/12))/sin(.24));
      animal(i,x,w.night?[639,621,650][i]:y,w.night?k*.81:k,heading(u),.24,t,walk,i===2&&u>.99?gesture(231,t,4.1,1.6):0,
        i>0&&x>(i===2?907:1080),distance,stopped,heading(Math.min(1,u+.075))-heading(u));
    });
    if(w.dry&&pct>0){
      // The crossing passes on the camera side of the spout and tank.
      herd.forEach(({root},i)=>root.position.z=[690,446,573][i]);
    }
    if(w.patrol)dusk(w,t);
    if(w.night)(nightScene??=nightWildlife(B,scene,place,shadow,fx,bg))(w,t);
    else {
      nightScene?.(null,t);
      if(w.gate)gateSky(bg,fx,w,t);
      else if(w.season)seasonWeather(bg,fx,w,t);
    }
    scene.render();
  }
  // Each herd has a time slot. Delays and stride lengths are per animal.
  const gathering=[[696,468,59,-.27],[909,410,49,-2.91],[792,648,74,-.34],[1010,583,61,-2.8],[598,592,49,-.24]];
  const feedingSites=[[309,429,56],[452,365,46],[336,616,70],[514,548,58],[166,537,47]];
  function foragePose(g,i,t){
    const tall=i<2,[x0,y0,k0,face]=gathering[i],[target,y1,k1]=feedingSites[i];
    const side=g.plan[tall?1:0]||0,order=g.plan[2];
    const second=order&&(tall?order===1:order===2);
    const time=order?g.progress*2-Number(second):g.progress;
    const delay=[.03,.14,.09,.18,.01][i];
    const phase=(time-delay)/(.96-delay);
    const u=smooth((phase-.14)/.86),stride=smooth((phase-.12)*7)*smooth((1-phase)*7);
    const dx=(side?1600-target:target)-x0,dy=y1-y0;
    // A curved approach to the verge. Ease away from the path to graze.
    const arc=tall?-19:-74+i*6,grade=q=>dy+arc*PI*cos(PI*q);
    const heading=q=>-Math.atan2(grade(q),dx*sin(.234));
    const delta=(a,b)=>Math.atan2(sin(b-a),cos(b-a));
    const start=heading(0),end=side?-.09:-PI+.09;
    const yaw=face+delta(face,start)*smooth(phase/.18)+delta(start,heading(u))+delta(heading(1),end)*smooth((u-.8)*5);
    let distance=0;
    for(let n=0;n<12;n++){
      const q=(n+.5)*u/12;
      distance+=Math.hypot(dx,grade(q)/sin(.234))*u/12/(k0+(k1-k0)*q);
    }
    const turn=smooth(phase*17)*smooth((.21-phase)*16)*Math.abs(delta(face,start))/PI;
    const ground=y0+dy*u+arc*sin(PI*u);
    return {x:x0+dx*u,ground,k:k0+(k1-k0)*u,yaw,depth:(ground-500)*1.65,
      lead:delta(yaw,heading(Math.min(1,u+.1)))*stride,stepping:turn,step:Math.max(turn,stride),
      beat:distance*2*PI/(tall?1.36:1.12)+smooth(phase/.2)*4* Math.abs(delta(face,start)),
      idle:smooth((phase-.89)*9)*(1-.82*gesture(411+i,t,5+i*.43,1.5)),interest:.8};
  }
  function grassland(g,t){
    for(const node of [hide,truck,...works,...bankObjects,...herd.map(h=>h.root),...walkers.map(h=>h.root)])node.setEnabled(false);
    reeds(null);bushes(null);breeze.setFloat('time',t);
    wildlife(t,false,false,null,g);
    const stands=[[198,411,251],[351,355,189],[94,348,157]];
    [tree,...grove].forEach(({root,p},i)=>{
      const side=Number(i>=3),[a,y,k]=stands[i%3],x=side?1600-a:a;
      root.setEnabled(true);p.body.material=breeze;
      place(root,x,y,k,i*1.67,.16,-516+(y-411));
      root.scaling.x*=.84+.032*g.stock[1][side];
      shadow(x+24,y,89,13,.55);shadow(x+61,y+9,k*.58,k*.09,.29);
    });
    rushes.forEach((m,j)=>{
      const side=j%2,h=j>>1,x=96+(h*173)%485,y=566+83*sin(h*2.32+side);
      const size=17+g.stock[0][side]*(4.4+1.7*cos(h*4.2));
      m.setEnabled(true);place(m,side?1600-x:x,y,size,j*1.6,.08,(y-500)*1.65-20);
      shadow(side?1600-x:x,y,size*.54,size*.12,.43);
    });
    // Delineate the feeding patches with moving blades and show the booked trail.
    bg.save();bg.lineCap='round';
    for(let side=0;side<2;side++){
      const dir=side?1:-1;
      for(let j=0;j<280;j++){
        const a=j*2.39996,r=Math.sqrt(j/280),x=800+dir*(441+241*cos(a)*r),y=588+69*sin(a)*r;
        const height=(2+g.stock[0][side]*2.65)*(.77+.32*cos(j*3.61));
        const bend=height*(.21*sin(t*2.6+x*.021)+.21);
        bg.lineWidth=1.9;bg.strokeStyle=['#626722af','#d5bc44dc','#eee674bb','#7c8c2cce'][j%4];
        bg.beginPath();bg.moveTo(x-3,y-height*.7);bg.lineTo(x,y);bg.quadraticCurveTo(x,y-height*.6,x+bend,y-height);bg.stroke();
      }
      if(g.progress===0&&g.plan[0]===side){
        bg.strokeStyle='#fff5bc';bg.lineWidth=5;bg.shadowBlur=3;bg.shadowColor='#854d0a';
        bg.setLineDash([4,16]);bg.lineDashOffset=-t*24;
        bg.beginPath();bg.moveTo(797,521);bg.quadraticCurveTo(800+dir*144,423,800+dir*441,389);bg.stroke();
        bg.setLineDash([]);bg.shadowBlur=0;
      }
    }
    bg.restore();
  }
  // Traffic on the far side of the fork. Keep the actual herd rigs, coat
  // shaders and weight-bearing leg animation from the grassland.
  function corridor(g,t){
    for(const m of [hide,truck,...works,...bankObjects,...walkers.map(h=>h.root)])m.setEnabled(false);
    reeds(null);bushes(null);breeze.setFloat('time',t);
    wildlife(t,false,false,null,g);
    const stands=[[91,352,228],[227,321,130],[531,302,91],[1103,303,98],[1405,338,193],[1536,344,246]];
    [tree,...grove].forEach(({root,p},i)=>{
      const [x,y,k]=stands[i];root.setEnabled(true);p.body.material=breeze;
      place(root,x,y,k,1.7*i,.17,-520-i);shadow(x+28,y,k*.53,k*.084,.61);
    });
    for(const [i,r] of rushes.entries()){
      const x=(i*349)%1570+15,y=i<12?733+63*cos(i*7.2):331+14*sin(i*27);
      const size=i<12?54+25*cos(i*1.2):25;
      r.setEnabled(true);place(r,x,y,size,1.65*i,.08,i<12?431:-334);
      shadow(x,y,size*.48,size*.12,.36);
    }
    herd.forEach(({root},i)=>{
      root.setEnabled(g.group===0);
      if(!root.isEnabled())return;
      const [x,y,k]=[[1193,557,46],[1433,564,44],[1307,605,32]][i];
      animal(i,x,y,k,i===0?-.32:-2.94,.23,t,0,0,false);
    });
    bg.save();
    if(g.group>0){
      // The rockfall closes part of Ridge. Cast shadows before the stones.
      for(let i=0;i<19;i++){
        const x=975+8.4*i,y=TrailMotion.curve(x,0).y-21+sin(i*5)*9,r=(g.group===1?10:6)+4*cos(i*23);
        shadow(x+3,y+4,r*1.61,6,.66);
        const c=bg.createLinearGradient(x-r,y-r,x+1,y+4);
        c.addColorStop(0,'#ffcb83');c.addColorStop(.47,'#ac643d');c.addColorStop(.5,'#6c3b2a');c.addColorStop(1,'#542f1e');
        bg.fillStyle=c;bg.beginPath();bg.moveTo(x-r,y);bg.lineTo(x-r*.57,y-r*.77);
        bg.lineTo(x+r*.31,y-r);bg.lineTo(x+r,y);bg.lineTo(x,y+r*.31);bg.fill();
      }
    }
    if(g.stage==='plan'||g.stage==='fork'){
      const exit=g.stage==='fork';
      bg.lineCap='round';bg.lineWidth=5;bg.shadowColor='#653315';bg.shadowBlur=4;
      for(const side of [0,1]){
        const open=5-g.loads[side]>=CorridorRules.herds[g.group].size;
        bg.strokeStyle=open?'#fff9bb':'#ff865e';
        bg.setLineDash(open?[7,17]:[3,12]);bg.lineDashOffset=open?-t*23:0;
        bg.beginPath();
        for(let x=exit?834:430;x<=(exit?1280:770);x+=4)bg.lineTo(x,TrailMotion.curve(x,side).y);
        bg.stroke();
      }
    }
    bg.restore();
    // Fine, windblown seed heads along the near verge.
    bg.save();bg.lineWidth=1.6;
    for(let i=0;i<280;i++){
      const x=(i*91.33)%1600,y=795+89*sin(i*11.6)+16*cos(i*5),h=13+11*sin(i);
      const bend=6+5*sin(t*1.6+.028*x)+2*cos(t*2+i);
      bg.strokeStyle=i%3?'#f9d073ba':'#637226cd';bg.beginPath();bg.moveTo(x,y);
      bg.quadraticCurveTo(x,y-h*.68,x+bend,y-h);bg.stroke();
    }
    bg.restore();
  }
  // Long elastic neck, two hinged legs and layered white wing tips.
  let flock,ostriches;
  function makeOstriches(){
    flock=new B.TransformNode('Ostriches',scene);
    const plumage=['#302e32','#766151','#ead8b9','#c39379','#281c18','#dbad89'].map(hex=>{
      const m=new B.StandardMaterial(hex,scene);
      m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.setAll(.04);return m;
    });
    return [[1142,808,61],[1405,743,51],[484,821,54]].map(([x,y,k],i)=>{
      const pivot=(name,parent,a,b,c=0)=>{
        const node=new B.TransformNode(name,scene);node.position.set(a,b,c);node.parent=parent;return node;
      };
      function form(parent,x,y,z,w,h,d,shade,tilt=0,name='Plume'){
        const m=B.MeshBuilder.CreateSphere(name,{segments:6,diameter:1},scene);
        m.parent=parent;m.position.set(x,y,z);m.scaling.set(w,h,d);
        m.rotation.z=tilt;m.material=plumage[shade];return m;
      }
      const root=pivot('OstrichRig'+i,flock,0,0),body=pivot('Brisket',root,0,1.08);
      const path=itinerary(440+i,3.75+i*.93,4.7-i*.8,2.4*i,2.8+i*.44);
      form(body,0,0,0,1.01,.69,.63,i?1:0,-.1);
      for(let j=0;j<5;j++)form(body,-.48,.04+j*.054,0,.47,.13,.36,j<2?2:+!!i,-.26-j*.092);
      const neck=pivot('Cervical',body,.29,.18);
      form(neck,.06,.28,0,.148,.72,.14,3,-.19,'OstrichNeck'+i);
      const upper=pivot('Throat',neck,.114,.58);
      form(upper,-.024,.204,0,.116,.56,.112,5,.11);
      const head=pivot('Beak',upper,-.04,.452);
      form(head,.037,0,0,.255,.22,.18,5);
      form(head,.178,-.047,0,.201,.077,.11,3,-.21);
      const legs=[],wings=[];
      for(const d of [-1,1]){
        form(head,.083,.022,d*.079,.056,.056,.044,4);
        const wing=pivot('Fan',body,.19,.077,.218*d);wings.push(wing);
        for(let j=0;j<6;j++)form(wing,-.26-j*.019,.069-j*.055,d*.049,.699,.19,.166,j<4?+!!i:2,.10+j*.081);
        const leg=pivot('Hip',root,0,1.042,.115*d),shin=pivot('Hock',leg,0,-.484);
        form(leg,0,-.224,0,.097,.584,.095,3);
        form(leg,0,-.49,0,.128,.118,.123,1);
        form(shin,0,-.266,0,.072,.618,.071,5);
        const foot=form(shin,.063,-.565,0,.23,.084,.068,1);
        legs.push({leg,shin,foot,d});
      }
      return (g,t)=>{
        root.setEnabled(i<2||g.day===2);if(!root.isEnabled())return;
        const walk=path(t),pose={...walk,...bendPose(walk,i===2?35:56,k,false)};
        const {step,beat,idle,yaw,lead}=pose,u=t*(1.33+i*.15)+i*4.3;
        const north=g.day===2||g.route===1;
        const px=(g.dry?[71,672,1481][i]:g.dispatch?[768,90,101][i]:north?[799,434,484][i]:x)+pose.dx*.65,py=(g.dry?[395,g.sharing?345:295,815][i]:g.dispatch?[313,332,832][i]:north?[373,401,821][i]:y)+pose.depth*.21;
        place(root,px,py,north&&i<2?k*.65:k,yaw,.234,(py-500)*1.64+pose.depth);
        shadow(px,py,k*(north&&i<2?.56:.86),k*.165,.75);
        const peck=idle*gesture(541+i,t,6.1+i*.47,3.2);
        neck.rotation.z=-.14+.105*sin(u*1.35)-.081*step*sin(beat)-2.53*peck;
        upper.rotation.z=.095*cos(u*1.75)-.39*peck;
        head.rotation.z=-neck.rotation.z-upper.rotation.z-.61*peck;
        head.rotation.y=.44*sin(u*.89)+lead*.49;
        body.position.y=1.08+.019*step*sin(2*beat)-.18*peck;
        body.rotation.z=-.31*peck+.027*sin(u*1.28);
        wings.forEach((w,j)=>w.rotation.x=(j?1:-1)*(.05+.18*gesture(571+i,t,5.7+i,1.5)));
        for(const {leg,shin,foot,d} of legs){
          const f=beat+d*PI*.5,bend=.36+step*(.64*Math.max(0,sin(f)));
          leg.rotation.z=-bend*.53+.39*step*cos(f);shin.rotation.z=bend;
          foot.rotation.z=-bend-leg.rotation.z;
        }
      };
    });
  }
  let second;
  function secondJeep(){
    const root=new B.TransformNode('SiphoCruiser',scene);
    const body=jeep.clone('TealJeep',root,true);
    body.makeGeometryUnique();
    const c=body.getVerticesData('color'),p=body.getVerticesData('position');
    // Only paint the canopy, fenders and side panels. Passengers, glass,
    // mirrors, rear spare tyre and headlights keep their original materials.
    for(let i=0;i<p.length/3;i++){
      const y=p[i*3+1],x=p[i*3];
      if(y>2.25||(y>.58&&y<1.48&&x>-2.24&&x<2.21&&c[i*4+1]>.19)){
        const q=c[i*4+1];
        c[i*4]=q*.14;c[i*4+1]=q*1.36;c[i*4+2]=q*1.32;
      }
    }
    body.setVerticesData('color',c);
    return {truck:root,jeep:body,passengers:passengers.map(h=>h.clone('Teal'+h.name,body,true)),
      wheels:wheels.map(w=>w.clone('Teal'+w.name,root,true))};
  }
  function convoy(g,t){
    second??=secondJeep();
    g.cars.forEach((car,i)=>{
      drive(0,'',i?t*1.09+2.41:t,false,car,i?second:original);
      const {x,y,k}=car,colour=i?'#7af2dc':'#ffdf87';
      if(car.stage==='approach'){
        bg.save();
        for(let n=0;n<23;n++){
          const u=(t*1.34+n*.117)%1;
          bg.fillStyle='rgba(239,191,120,'+(.16*(1-u))+')';
          bg.beginPath();bg.arc(x-k*(1.42+u*2.9),y-k*(.12+u*(.57+.37*sin(n*38))),k*(.08+u*.29),0,2*PI);bg.fill();
        }
        bg.restore();
      }
      if(g.stage==='arrived')return;
      const label=i?'SIPHO':'NALEDI';
      fx.save();fx.translate(x-24,y-2.65*k-22);
      fx.beginPath();fx.roundRect(-56,-16,112,32,15);
      fx.fillStyle='#082d29ed';fx.fill();fx.strokeStyle=colour;fx.lineWidth=2;fx.stroke();
      fx.font='bold 18px Trebuchet MS, sans-serif';fx.textAlign='center';fx.fillStyle=colour;
      fx.fillText(label,0,6);fx.restore();
    });
  }
  function safariDrive(g,t){
    for(const m of [hide,...works,...bankObjects,...walkers.map(h=>h.root)])m.setEnabled(false);
    reeds(null);bushes(null);breeze.setFloat('time',t);
    bg.save();
    if(g.detour){
      for(const [w,color] of [[32,'#ad773563'],[24,'#ecb56ba8'],[15,'#df974a8a'],[3,'#ab793e66']]){
        bg.strokeStyle=color;bg.lineWidth=w;bg.lineCap='round';
        bg.beginPath();
        for(let i=0;i<=100;i++){
          const {x,y}=TourMotion.link(g.route,i/100);bg.lineTo(x,y);
        }
        bg.stroke();
      }
    }
    if(['gate','watch','approach','plan'].includes(g.stage)){
      const both=g.stage==='plan'||g.day===2;
      for(const road of both?[0,1]:[g.route]){
        const y=road?644:440;
        bg.strokeStyle='#fff1ac';bg.lineWidth=4;bg.setLineDash([7,18]);bg.lineDashOffset=-t*23;
        bg.beginPath();bg.moveTo(338,y);bg.lineTo(750,y);bg.stroke();bg.setLineDash([]);
        if(g.stage!=='plan'){
          bg.fillStyle='#692d0e';bg.fillRect(749,y-22,10,44);
          bg.fillStyle='#ffe682';bg.fillRect(751,y-20,6,40);
        }
      }
    }
    bg.restore();
    wildlife(t,false,false,null,g);
    const stands=[[54,384,196],[202,327,83],[549,316,83],[915,309,75],[1384,307,94],[1580,347,174]];
    [tree,...grove].forEach(({root,p},i)=>{
      const [x,y,k]=stands[i];root.setEnabled(true);p.body.material=breeze;
      place(root,x,y,k,1.7*i,.17,-520-i);shadow(x+28,y,k*.53,k*.084,.54);
    });
    for(const [i,r] of rushes.entries()){
      const x=(i*313)%1570+15,y=i<12?844+37*cos(i*7.2):323+11*sin(i*27);
      const size=i<12?48+24*cos(i*1.2):24;
      r.setEnabled(true);place(r,x,y,size,1.65*i,.08,i<12?666:-404);
      shadow(x,y,size*.48,size*.12,.36);
    }
    herd.forEach(({root},i)=>{
      root.setEnabled(true);
      if(g.dispatch?g.family!==null:g.day===2){
        const a=g.dispatch?DispatchMotion.pose(g,'family',i):TourMotion.crossing(g,i);
        animal(i,a.x,a.ground,a.k,a.yaw,.234,t,a.step,0,false,a.distance,0,a.lead);
        root.position.z=a.depth;
      }else{
        const [x,y,k]=[[222,354,29],[411,337,25],[326,375,19]][i];
        animal(i,x,y,k,i===1?-2.88:-.32,.234,t,0,0,false);
        root.position.z=(y-500)*1.65;
      }
    });
    if(!flock)ostriches=makeOstriches();
    for(const animate of ostriches)animate(g,t);
    truck.setEnabled(true);
    if(g.dispatch)convoy(g,t);else drive(0,'',t,false,g);
  }
  const season=drySeason(B,scene,place,bg,fx);
  function render(s,t){
    bg.clearRect(0,0,1600,900);fx.clearRect(0,0,1600,900);
    for(const {root} of extra)root.setEnabled(!!(s.water?.dry||s.grass?.tour&&s.grass.day));
    if(s.water?.season)fittings??=tankFittings(B,scene);
    fittings?.(s.water);
    if(secondTank&&!(s.water?.season&&s.water.capacity>9))secondTank.setEnabled(false);
    if(!s.water?.peak)peakCrowd?.(null,t);
    season.sky(s.water,t);
    if(s.water?.dry){
      if(s.water.valley)ValleyScene.paint(bg,s.water,t);else season.basin(s.water,t);
      if(s.water.week)weekWeather(bg,fx,s.water,t);
      if(s.water.peak)PeakScene.stands(bg,fx,s.water,t);
      else if(s.water.relay)RelayScene.posts(bg,s.water,t);
      if(s.water.gate)gateBanks(bg,s.water,t);
      if(!flock)ostriches=makeOstriches();
      flock.setEnabled(true);
      for(const animate of ostriches)animate({day:2,dry:true,sharing:s.water.sharing},t);
    }else if(flock)flock.setEnabled(!!s.grass?.tour);
    if(second)second.truck.setEnabled(!!s.grass?.dispatch);
    neighbours(t,s);
    const {photo,site,route,stage,rot,progress}=s;
    blind.setEnabled(!!s.water?.patrol);scope.setEnabled(!!s.water?.patrol);
    if(s.grass){
      if(s.grass.tour)safariDrive(s.grass,t);else if(s.grass.corridor)corridor(s.grass,t);else grassland(s.grass,t);
      scene.render();return;
    }
    for(const {root} of grove)root.setEnabled(false);
    if(s.water){
      for(const {root} of fences)root.setEnabled(false);
      gauge.root.setEnabled(false);breeze.setFloat('time',t);
      if(s.water.valley)valley(s.water,t);else spring(s.water,t);
      return;
    }
    for(const m of works)m.setEnabled(false);
    for(const {root} of herd)root.setEnabled(true);
    if(s.bank){breeze.setFloat('time',t);shoreline(s.bank,t);return}
    for(const obj of bankObjects)obj.setEnabled(false);
    const crossed=progress>=1;
    hide.setEnabled(!photo && (stage==='build'||s.built));
    for(const {root} of walkers)root.setEnabled(!photo);
    truck.setEnabled(!photo && (!route||route==='detour')&&!crossed);
    wildlife(t,photo,s.built);
    breeze.setFloat('time',t);
    reeds(photo);bushes(photo);
    herd[0].root.setEnabled(!photo);
    const path=[[306,331],[517,336],[785,331],[1025,309],[1150,358]];
    if(!photo){
      staff(t,s.built);
      if(route==='detour'){
        const track=[[775,560],[851,629],[979,713],[1290,766],[1570,733],[1625,700]];
        line(track,'#8b552775',31);line(track,'#e4a362c9',26);
        line(track,'#ad693694',11);line(track,'#efb771cf',6);
        bg.fillStyle='#ffdf89';
        for(let i=0;i<115;i++)bg.fillRect(875+i*5,642+Math.min(106,i*1.47)+sin(i*19)*9,2,1);
      }
      if(!s.lodge&&(stage==='route'||stage==='build')){
        line(path,'#06503d35',58);line(path,'#43ffc66c',53);
        bg.lineDashOffset=-t*24;line(path,'#fbffe6',4,[9,17]);bg.lineDashOffset=0;
      }
      if(truck.isEnabled())drive(progress,route,t,s.lodge===3);
      if(hide.isEnabled()){
        const [x,y]=site;
        const board=[[667,690],[788,721],[x-80,y+10],[x,y]];
        line(board,'#4f3019',31);
        bg.lineCap='butt';bg.lineJoin='round';bg.setLineDash([7,1]);
        bg.lineWidth=26;bg.strokeStyle='#c78847';bg.stroke();
        bg.setLineDash([]);line(board.map(([u,v])=>[u,v-10]),'#754425',3);
        for(let x0=679;x0<x-88;x0+=38){
          const y0=x0<788?690+(x0-667)*31/121:721+(x0-788)*(y-711)/(x-868);
          line([[x0,y0-11],[x0,y0-33]],'#613a1a',5);
          line([[x0,y0-32],[x0,y0-35]],'#ffcd70',6);
        }
        line(board.map(([u,v])=>[u,v-30]),'#71411e',3);
        shadow(x+21,y,156,55);
        place(hide,x,y,37,rot?.39:-.32,.34,160);
        if(stage==='build'){
          for(let j=-3;j<=3;j++)line([[x+j*44,y-44],[x+j*44,y+44]],'#afffe1ac',2);
          bg.strokeStyle='#7dffcf';bg.lineWidth=3;
          for(let j=-2;j<=2;j++)line([[x-134,y+j*22],[x+134,y+j*22]],'#afffe1ac',2);
        }
      }
      if(route){
        line([[424,397],[487,372]],'#622b16',10);
        line([[424,396],[487,371]],'#ffd66a',8,[7,10]);
        for(const [a,b] of [[424,397],[487,372]])line([[a,b-4],[a,b+18]],'#6c3a1e',5);
      }
      for(const [i,x,y,k] of [[0,299,284,26],[1,387,339,31],[2,352,365,17]]){
        const {u,walk,stopped}=crossing(i,progress);
        const dist=u*[815,848,803][i];
        const h=y+u*[62,41,51][i]-sin(u*PI)*[24,36,28][i];
        // Follow the path tangent. The adult by the near bank angles
        // toward the calf as the family settles into the shallows.
        const heading=q=>-Math.atan2([62,41,51][i]-PI*[24,36,28][i]*cos(PI*q),
          [815,848,803][i]*sin(.23))+[.28,-.41,.16][i]*smooth((q-.81)/.19);
        const yaw=heading(u)-.067*stopped;
        const lead=heading(Math.min(1,u+.088))-heading(u);
        animal(i,x+dist,h,k,yaw,.23,t,walk,0,u>=1,dist,stopped,lead);
      }
    }else{
      animal(1,1456,602,170,-2.67,.045,t,0,0,true);
      animal(2,748,647,Math.max(48,Math.min(80,144*innerWidth/innerHeight)),-.48,.05,t,0,s.splash,true);
    }
    for(let j=0;j<66;j++){
      const x=(photo?350:1140)+(j*103.2%(photo?1060:445)),y=(photo?510:398)+(j*74.51%(photo?159:110));
      fx.fillStyle='rgba(255,240,171,'+(.3+.29*sin(t*3+j))+')';
      if(!photo||y>605||x<563||x>935&&x<1024)fx.fillRect(x+sin(t+j)*6,y,5+5*sin(j+t),1.7);
    }
    if(!photo)for(let i=0;i<6;i++){
      const v=t*(.78+.139*i)+i*2.91;
      const x=(t*(24+i*3.91)+i*157)%1910-169;
      const y=116+sin(v*.47)*18+i*12;
      const glide=gesture(172+i,t,3.8+i*.51,1.58);
      const flap=(1-glide)*sin(v*6.67)*6-glide*2;
      const span=7+i%4;
      fx.strokeStyle='#442910';fx.lineWidth=1.75;fx.beginPath();
      fx.moveTo(x-span,y+flap);
      fx.quadraticCurveTo(x-span*.4,y-3+flap*.22,x,y);
      fx.quadraticCurveTo(x+span*.45,y-3+flap*.34,x+span,y+flap);
      fx.stroke();
    }
    scene.render();
    if(photo)reflections(t);
  }
  function frame(crop){
    const style=$('wild').style;
    if(crop){
      const {x,y,w,h}=crop;
      style.left=x/16+'%';style.top=y/9+'%';
      style.width=w/16+'%';style.height=h/9+'%';
      Object.assign(camera,{orthoLeft:x-800,orthoRight:x+w-800,orthoTop:450-y,orthoBottom:450-y-h});
      engine.setSize(innerWidth,innerHeight);
    }else if(style.left){
      style.left=style.top=style.width=style.height='';
      Object.assign(camera,{orthoLeft:-800,orthoRight:800,orthoTop:450,orthoBottom:-450});
      engine.resize();
    }
  }
  return {render,frame,resize:()=>engine.resize()};
}
