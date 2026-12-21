// Blender coordinates are east, north, up. Babylon glTF imports east, up, south.
async function createValley(canvas){
  const B=BABYLON, P=(x,y,h)=>new B.Vector3(x,h,-y), asset=n=>window.PACK?.[n]||n;
  const engine=new B.Engine(canvas,true,{stencil:false,preserveDrawingBuffer:false});
  const scene=new B.Scene(engine);
  scene.useRightHandedSystem=true;
  scene.clearColor=new B.Color4(.12,.24,.38,1);
  const cam=new B.FreeCamera('Observatory',P(0,-11,4),scene);
  cam.minZ=.1;cam.maxZ=320;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const textures=['helios.jpg','regolith.jpg','harbour.png'].map(n=>new B.Texture(asset(n),scene,false,true));
  textures[0].wrapV=B.Texture.CLAMP_ADDRESSMODE;
  // The orthographic light pass covers the construction site. RG stores
  // depth so the same map also works on GPUs without floating-point targets.
  const mapSize=innerWidth<900?768:1536;
  const light=new B.RenderTargetTexture('Sunlight',mapSize,scene,false,true,B.Constants.TEXTURETYPE_UNSIGNED_BYTE,false,B.Texture.NEAREST_SAMPLINGMODE);
  light.clearColor=new B.Color4(1,1,1,1);
  light.renderList=[];
  scene.customRenderTargets.push(light);
  const projection=`
    const vec3 sun=vec3(-.48,.60,-.64);
    vec3 toLight(vec3 p){
      if(p.x < -700.){
        p-=vec3(p.x < -1100.?-1210.:-810.,1.,0.);
        return vec3(dot(p,vec3(-.8,0.,.6))/10.,dot(p,vec3(.36,.8,.48))/9.,-dot(p,sun)/15.);
      }
      if(p.x < -300.){
        p-=vec3(-410.,1.,0.);
        p.z-=4.;
        return vec3(dot(p,vec3(-.8,0.,.6))/12.,dot(p,vec3(.36,.8,.48))/11.,-dot(p,sun)/15.);
      }
      p-=vec3(-4.2,0.,4.8);
      return vec3(dot(p,vec3(-.8,0.,.6))/19.,dot(p,vec3(.36,.8,.48))/19.,-dot(p,sun)/21.);
    }`;
  const depth=new B.ShaderMaterial('Solar depth',scene,{
    vertexSource:`precision highp float;
      attribute vec3 position;
      uniform mat4 world;
      ${projection}
      void main(){gl_Position=vec4(toLight((world*vec4(position,1.)).xyz),1.);}`,
    fragmentSource:`precision highp float;
      void main(){float d=gl_FragCoord.z*255.;gl_FragColor=vec4(floor(d)/255.,fract(d),0.,1.);}`
  },{attributes:['position'],uniforms:['world']});
  depth.backFaceCulling=false;
  const materials=[];
  function shade(name,kind,alpha=false){
    const mat=new B.ShaderMaterial(name,scene,{
      vertexSource:`
      precision highp float;
      attribute vec3 position,normal;
      attribute vec4 color;
      uniform mat4 world,worldViewProjection,viewProjection;
      uniform float clock;
      #ifdef HARBOUR
        varying vec3 objectPoint;
      #endif
      #if defined(WHALE) || defined(MANTA)
        uniform float stroke;
      #endif
      varying vec3 pos,N,tint;
      varying vec2 local;
      void main(){
        vec4 p=world*vec4(position,1.);
        #ifdef FLAKE
          // Wrap the particle centre, keeping every triangle intact.
          p.y+=mod(color.r-clock*(.65+.59*color.a),8.)-color.r;
          p.x+=.76*sin(clock*(.59+color.a)+p.z);
          p.z+=.37*cos(clock*.48+p.x);
        #endif
        #ifdef HARBOUR
          objectPoint=position;
        #endif
        #ifdef WHALE
          vec3 q=position;
          float fin=smoothstep(.36,1.36,abs(q.z));
          q.y+=.29*sin(stroke+q.x*2.1)*smoothstep(.12,1.65,-q.x)
              +fin*.42*sin(.78*stroke+abs(q.z)*1.45+q.z*.19);
          q.z+=.074*cos(stroke+q.x)*smoothstep(.12,1.65,-q.x);
          p=world*vec4(q,1.);
        #endif
        #ifdef MANTA
          vec3 q=position;
          float spread=smoothstep(.1,1.,abs(q.z));
          float ripple=stroke+1.7*q.x-1.4*abs(q.z);
          q.y+=spread*.395*sin(ripple)+.105*sin(stroke+q.x*4.)*smoothstep(.46,1.13,-q.x);
          q.z*=1.-spread*.103*abs(sin(ripple));
          p=world*vec4(q,1.);
        #endif
        #ifdef CASCADE
          p.x+=.052*sin(4.*p.y+clock*4.+p.x*3.)*smoothstep(.04,2.,-position.y);
        #endif
        #ifdef GRASS
          #ifdef GROVE
            p.xz+=vec2(.047,.017)*sin(p.z*2.3+clock*1.57+p.x*1.4)*smoothstep(.08,.94,position.y);
          #else
            p.xz+=vec2(.09,.044)*sin(p.z*1.3+clock*1.95+p.x*1.4)*smoothstep(.15,.89,position.y);
          #endif
        #endif
        local=position.xz;
        #ifdef CASCADE
          local.y=position.y;
        #endif
        pos=p.xyz;N=mat3(world)*normal;tint=color.rgb;
        gl_Position=viewProjection*p;
      }`,
      fragmentSource:`
      precision highp float;
      varying vec3 pos,N,tint;
      varying vec2 local;
      uniform vec3 eye;
      uniform float heat;
      uniform float dusk;
      uniform float night;
      uniform float clock;
      uniform sampler2D sky,stone;
      ${projection}
      uniform sampler2D solarDepth;
      float direct(vec3 p){
        vec3 coord=toLight(p)*.5+.5;
        if(max(abs(coord.x-.5),abs(coord.y-.5))>.496)return 1.;
        float visibility=0.;
        for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
          vec2 offset=vec2(float(i),float(j))/${mapSize}.;
          vec2 packedDepth=texture2D(solarDepth,coord.xy+offset).rg;
          visibility+=step(coord.z-.00155,packedDepth.x+packedDepth.y/255.);
        }
        return visibility/9.;
      }
      vec3 atmosphere(vec3 d){
         vec3 skyColor=texture2D(sky,vec2(.5+atan(d.x,-d.z)/6.283185+.004*sin(clock*.05),clamp((asin(d.y)+.403)/1.37,.001,.999))).rgb;
         float sunset=pow(max(0.,dot(d,normalize(vec3(-.61,.16,-.81)))),16.);
         vec3 after=skyColor*vec3(.29,.31,.63)+vec3(.89,.23,.095)*exp(-abs(d.y)*7.)*(.29+.71*sunset);
         vec3 base=mix(skyColor+vec3(.16,.081,.025)*sunset,after,dusk);
         if(night>.001){
           vec3 deep=skyColor*vec3(.115,.145,.34)+vec3(.038,.043,.13);
           vec2 p=vec2(atan(d.x,-d.z),asin(clamp(d.y,-1.,1.)));
           vec2 grid=p*88.;
           float r=fract(sin(dot(floor(grid),vec2(123.1,87.71)))*4375.542);
           float star=(1.-smoothstep(.01,.112,length(fract(grid)-.5)))*step(.901,r);
           deep+=star*(.65+.28*sin(r*200.+clock*1.3))*smoothstep(0.,.29,p.y);
           // Two moving curtains above the horizon. Vertical streaks follow
           // the folds instead of sliding with the camera.
           float u=p.x+.057*sin(clock*.18+p.x*5.);
           float arc=p.y-.285-.074*sin(u*5.)-.043*sin(u*11.+clock*.21);
           float curtain=exp(-abs(arc)*9.)*smoothstep(-.04,.012,arc);
           float fringe=.72+.16*sin(170.*u)+.12*sin(89.*u);
           deep+=mix(vec3(.01,.88,.7),vec3(.51,.19,.94),smoothstep(0.,.18,arc))*curtain*fringe;
           deep+=vec3(.31,.075,.21)*exp(-abs(d.y)*9.);
           base=mix(base,deep,night);
         }
         return base;
      }
      ${harbourLighting}
      void main(){
        vec3 view=normalize(eye-pos);
        #ifdef HARBOUR
          #ifdef CLOUDS
            gl_FragColor=vec4(cloudSea(-view),1.);
          #else
            gl_FragColor=harbourSurface(view);
          #endif
        #else
        #ifdef SKY
          gl_FragColor=vec4(atmosphere(-view),1.);return;
        #endif
        #ifdef SHADOW
          float s=1.-smoothstep(.12,1.,length(local));
          gl_FragColor=vec4(.08,.038,.05,.63*s);return;
        #endif
        vec3 n=normalize(N);
        vec3 col=sqrt(max(tint,vec3(0.)));

        float alpha=1.;
        float dist=distance(pos,eye);
        #ifdef GRASS
          if(dot(n,view)<0.)n=-n;
          n=normalize(n+vec3(0.,.86,0.));
        #endif
        #ifdef ROCK
          vec2 uv=pos.xz+vec2(.26,.92)*pos.y;
          vec3 a=texture2D(stone,uv*.21).rgb;
          vec3 b=texture2D(stone,uv*1.06).rgb;
          float grain=a.r*.68+b.g*.29+b.b*.24-.585;
          vec3 c=texture2D(stone,uv*3.1).rgb;
          n=normalize(n+vec3(b.r-.5,0.,a.g-.5)*.85+vec3(c.r-.5,.01,c.g-.5)*.54);
          col*=.81+.29*c.r+.15*(c.b-.5);
          col=mix(col,col*vec3(.84,.9,1.12),smoothstep(.44,.69,a.r));
          col*=max(.39,1.+grain*1.54);
          #ifdef CLIFF
            float beds=texture2D(stone,vec2(uv.x*.027,pos.y*.71+.014*b.r+.048*a.r)).g;
            col*=.56+.8*beds;
            col+=vec3(.146,.096,.058)*smoothstep(.56,.74,beds);
            col*=.65+.35*smoothstep(-.39,1.27,pos.y);
          #endif
        #endif
        float rim=pow(1.-clamp(dot(n,view),0.,1.),3.);
        vec3 l=vec3(.46,.54,.68)+n.y*.154+max(0.,dot(n,sun))*vec3(.75,.53,.31);
        l+=max(0.,dot(n,vec3(.42,.38,.82)))*vec3(.24,.21,.15);
        float sunlit=1.;
        #if !defined(WATER) && !defined(GRASS)
          if((abs(pos.x+4.2)<19.&&abs(pos.z-4.8)<19.)||abs(pos.x+1210.)<10.)sunlit=direct(pos);
        #endif
        vec3 result=col*l*mix(vec3(.39,.52,.68),vec3(1.),sunlit);

        #ifdef METAL
          float spec=pow(max(0.,dot(n,normalize(view+sun))),30.);
          result+=vec3(1.,.87,.6)*spec*.82*sunlit+rim*vec3(.21,.33,.46);
          vec3 env=atmosphere(reflect(-view,n));
          float gloss=smoothstep(.03,.19,col.b-col.r);
          result+=env*(gloss*.37+.05)*(.35+rim);
          result*=.96+.09*texture2D(stone,pos.xz+pos.yy).b;
          if(col.b>.90&&col.g>.84&&col.r<.7)result=vec3(.46,1.,1.);
        #endif
        #ifdef GLASS
          result=atmosphere(reflect(-view,n))+.14;
          alpha=.21+.56*rim;
        #endif
        #ifdef RESERVOIR
          float wake=sin(10.*pos.x+clock*2.8)+cos(9.*pos.z-clock*2.);
          float glint=pow(max(0.,dot(reflect(-view,n),sun)),24.);
          result=mix(vec3(.005,.36,.57),vec3(.04,.91,.94),.42+.28*n.y+.1*wake);
          result+=vec3(.17,.57,.68)*(rim+glint);
          result+=.12*sin(31.*pos.y+wake+clock*1.7);
        #endif
        #ifdef WATER
          vec2 a=pos.xz*vec2(.049,.19);
          vec3 wave=texture2D(stone,a+vec2(clock*.013,clock*.009)).rgb;
          vec3 crest=texture2D(stone,a*2.1-vec2(.018*clock,0.)).rgb;
          n=normalize(vec3((wave.r-.49)*.56,1.,(crest.g+wave.r-1.)*.61));
          vec3 ref=reflect(-view,n);
          float f=pow(max(0.,1.-abs(dot(view,n))),3.);
          float shore=max(pos.x-5.34-.31*sin(pos.z*1.24),-pos.z-6.5+.51*sin(pos.x*.8));
          float shore2=min(length(pos.xz),min(length(pos.xz-vec2(-10.,1.)),length(pos.xz-vec2(-3.,11.))));
          #ifdef ISLES
          shore=length(pos.xz+vec2(1210.,0.))-6.3+.23*sin(3.*pos.x+pos.z);
          #else
          shore=max(shore,shore2-6.19+.34*sin(pos.x*1.16-pos.z*.59));
          #endif
          result=mix(vec3(.13,.87,.76),vec3(.012,.39,.52),smoothstep(.4,3.8,shore));
          result=mix(result,atmosphere(ref),.16+.71*f);
          result+=vec3(1.,.87,.57)*pow(max(0.,dot(ref,sun)),320.)*1.6;
          result+=.53*(1.-smoothstep(.56,.8,shore+.16*wave.r+.055*sin(clock*2.)));
        #endif
        #ifdef METAL
          vec3 patina=texture2D(stone,vec2(pos.x+pos.y*.43,pos.z+pos.y)*2.41).rgb;
          result*=.922+.13*patina.g+.056*patina.b;
          result+=vec3(.96,.52,.19)*pow(max(dot(reflect(-view,n),sun),0.),23.)*.36*sunlit;
        #endif
        result=mix(result,result*vec3(.40,.46,.78)+vec3(.24,.058,.01)*max(dot(n,sun),0.)*sunlit,dusk);
        #ifdef METAL
          if(col.b>.88&&col.g>.82&&col.r<.7)result+=dusk*vec3(.22,.92,1.);
          if(col.b-col.r>.122 && col.b<.7)result+=dusk*vec3(.85,.44,.09)*(.64+.36*max(0.,n.y));
        #endif
        #ifdef ROCK
          float pools=0.;
          for(int j=0;j<7;j++){
            vec2 pt=j==0?vec2(-3.,-1.1):j==1?vec2(-12.7,-.68):j==2?vec2(-7.74,-.68):j==3?vec2(-7.74,3.):j==4?vec2(-5.65,9.19):j==5?vec2(-1.64,9.04):vec2(-1.63,12.87);
            vec2 delta=pos.xz-pt;
            pools+=max(0.,1.-dot(delta,delta)*.158);
          }
          result+=dusk*pools*vec3(.29,.17,.065);
        #endif
        result*=mix(vec3(1.),vec3(.72,.85,1.13),night);
        #ifdef WING
          result+=dusk*col*(.7+.18*sin(clock*3.+pos.x));
        #endif
        #ifdef ISLES
          #ifdef CLIFF
            float hot=smoothstep(.59,.91,tint.r);
            float pulse=sin(pos.y*4.+clock*2.+pos.x*2.1)*.14;
            result=mix(result,vec3(1.48,.32+tint.g+pulse,.042),hot);
            result+=vec3(.31,.058,.013)*smoothstep(4.,10.,pos.y);
          #endif
          #ifdef ENAMEL
            // Warm task lighting on the shaded faces of the regulator and dials.
            float face=smoothstep(-.35,.84,n.z);
            result+=col*vec3(.51,.39,.27)*(.15+.85*dusk)*(.52+.48*face);
            if(col.r>.84 && col.b<.26 && col.g<.42)result+=vec3(.86,.09,.01);
          #endif
          #ifdef ALLOY
            vec3 ray=reflect(-view,n);
            float band=pow(max(0.,cos(ray.y*13.+ray.x*5.)),12.);
            float edge=pow(1.-abs(dot(view,n)),3.);
            result=result*.56+col*(.41+.27*band)+vec3(.95,.86,.64)*(.35*edge+.13*band);
          #endif
          #ifdef VENT
            result=vec3(1.7,.13,.027);
          #endif
          #ifdef BILLET
            float fire=clamp(heat/6.,0.,1.);
            float scale=texture2D(stone,pos.xz*1.9+pos.yy*.71).r;
            vec3 molten=vec3(1.95,.09+.94*fire*fire,.015+.29*pow(fire,5.));
            result=mix(result*.37,molten*(.71+.44*scale+.09*sin(clock*4.+pos.x*3.)),smoothstep(0.,.78,fire)*.74+.25*fire);
          #endif
          #ifdef NEEDLE
            result=mix(vec3(1.,.76,.12),vec3(1.,.97,.65),tint.b);
          #endif
          #ifdef LAMP
            result=vec3(.41,1.,.73)*(.94+.15*sin(clock*5.));
          #endif
          #ifdef MIST
            float density=texture2D(stone,pos.xy*.76-vec2(clock*.063,clock*.23)).g;
            alpha=(.16+.38*density)*(1.-rim);
            result=mix(vec3(.93,.89,.81),vec3(.89,.45,.33),dusk*.64);
          #endif
          #ifdef RESERVOIR
            result+=vec3(.01,.26,.28);
          #endif
        #endif
        float haze=1.-exp(-max(0.,dist-13.)*.019);
        vec3 air=mix(vec3(.42,.73,.95),vec3(1.,.79,.61),smoothstep(.35,1.,dot(-view,sun)));
        result=mix(result,mix(air,vec3(.24,.2,.42),dusk),haze);
        result=pow(max(vec3(.001),result),vec3(1.06,1.055,1.04));
        float glow=pow(max(dot(-view,normalize(vec3(-.61,.16,-.81))),0.),11.);
        result+=glow*vec3(.185,.093,.03);
        gl_FragColor=vec4(result,alpha);
        #endif
      }`
    },{attributes:['position','normal','color'],uniforms:['world','viewProjection','worldViewProjection','eye','clock','dusk','night','heat','stroke','beacon','curtain','airship','leadSip','calfSip'],samplers:['sky','stone','solarDepth','detail'],defines:kind.split(' ').map(x=>'#define '+x),needAlphaBlending:alpha});
    mat.backFaceCulling=!kind.split(' ').some(k=>['GRASS','SKY','WATER','SHADOW','CLOUDS','CASCADE'].includes(k));
    if(kind.includes('HARBOUR'))mat.setTexture('detail',textures[2]);
    mat.setTexture('solarDepth',light);mat.setTexture('sky',textures[0]);mat.setTexture('stone',textures[1]);
    if(alpha||kind==='SKY')mat.disableDepthWrite=true;
    materials.push(mat);return mat;
  }
  const sky=B.MeshBuilder.CreateSphere('Sky',{diameter:460,segments:24},scene);
  sky.material=shade('Dawn','SKY');
  const sea=B.MeshBuilder.CreateGround('Lagoon',{width:200,height:200},scene);
  sea.position.y=-.41;sea.material=shade('Tide','WATER');
  const packed=await fetch(asset('valley.bin'));
  if(!packed.ok)throw Error('Valley missing');
  const bytes=await new Response(packed.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const uri=URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'}));
  const result=await B.SceneLoader.ImportMeshAsync('', '',uri,scene,undefined,'.glb');
  URL.revokeObjectURL(uri);
  const mesh=Object.fromEntries(result.meshes.map(m=>[m.name,m]));
  const metal=shade('Enamel','METAL'),rock=shade('Regolith','ROCK'),cliff=shade('Strata','ROCK CLIFF'),plants=shade('Plants','GRASS');
  for(const m of result.meshes.slice(1)){
    m.material=['Meadow','Scree','TideShelf'].includes(m.name)?rock:['Mesa','Ranges'].includes(m.name)?cliff:
      ['Sedges','Aloe','Sprouts','ShoreGrass','Sunbell','TideLily'].includes(m.name)?plants:
      ['Glass','GaugeGlass'].includes(m.name)?shade('Dew','GLASS',true):metal;
    m.rotationQuaternion=null;
    m.isPickable=false;
    m.hasVertexAlpha=false; // Blender's COLOR_0 has a constant opaque fourth channel.
  }
  function put(obj,x,y,h=0,a=0){
    obj.position.copyFrom(P(x,y,h));obj.rotation.y=a;return obj;
  }
  const shadowMat=shade('Occlusion','SHADOW',true);
  function shadow(x,y,w,d,h=.024){
    const obj=B.MeshBuilder.CreateGround('Contact',{width:2,height:2},scene);
    obj.scaling.set(w,1,d);obj.material=shadowMat;obj.alphaIndex=-2;
    return put(obj,x,y,h);
  }
  put(mesh.Beacon,-3,2.65,0,.25);put(mesh.Dish,-3,2.65,3.94);
  shadow(-3,2.65,2.68,2.61);shadow(-2.4,1.82,1.95,2.56);
  for(let i=0;i<4;i++)shadow(-3+2*Math.cos(.25+Math.PI*(.25+i*.5)),2.65+2*Math.sin(.25+Math.PI*(.25+i*.5)),.53,.53);
  const rover=put(mesh.Scout,0,-2.92,0,.91),under=shadow(0,-2.92,1.41,1.83);
  const wheels=Array.from({length:6},(_,i)=>{
    const o=i?mesh.Tire.clone('wheel'+i):mesh.Tire;
    o.parent=rover;
    return put(o,i<3?-.86:.86,(i%3-1)*.86,.35);
  });
  put(mesh.Pip,-.75,.3,1.66);
  for(const [i,name] of ['Quartz','Copper'].entries()){
    put(mesh[name],i?3.75:-3.75,-2);
    mesh[name].contact=shadow(i?3.75:-3.75,-2,.94,.89);
  }
  // The three districts share one continuous landscape and power budget.
  const lots=[[-12.7,.68],[-7.74,.68],[-7.74,-3],[-5.65,-9.19],[-1.39,-9.04],[-1.19,-12.87]];
  const districts=[[0,0],[-10,-1],[-3.6,-11],[-4.4,-5.3]];
  const stock=['Habitat','Relay','Antenna','Turbine','Rotor','Cache','Platform'];
  for(const key of stock)mesh[key].setEnabled(false);
  const copy=(name,num,p,z=0)=>{
    const o=mesh[name].clone(name+num);
    put(o,...p,z);o.setEnabled(true);
    return o;
  };
  const pads=lots.map((p,i)=>{
    const pad=copy('Platform',i,p);
    const parts=['Habitat','Relay','Antenna','Turbine','Rotor'].map(k=>copy(k,i,p,.108));
    const [habitat,relay,antenna,turbine,rotor]=parts;
    antenna.position.y=2.02;
    antenna.rotation.x=.51;
    rotor.position.y=3.78;rotor.position.z+=.44;
    const occlusion=shadow(...p,1.83,1.77);
    return {parts,pad,rotor,antenna,occlusion};
  });
  const sockets=[[-12.2,-3],[-5.93,-12.78]];
  const caches=sockets.map((p,i)=>copy('Cache',i,p));
  mesh.Accumulator.setEnabled(false);
  const cellLight=new B.StandardMaterial('Stored charge',scene);
  cellLight.emissiveColor=new B.Color3(.12,1,.89);
  const batteries=sockets.map(([x,y],i)=>{
    const body=copy('Accumulator',i,[x,y]),shade=shadow(x,y,1.42,1.4);
    const bars=Array.from({length:4},(_,j)=>{
      const bar=B.MeshBuilder.CreateBox('Charge',{width:.50,height:.134,depth:.026},scene);
      bar.material=cellLight;
      return put(bar,x,y-.99,.65+.24*j);
    });
    const ring=B.MeshBuilder.CreateTorus('Uplink',{diameter:1,thickness:.033,tessellation:42},scene);
    ring.material=cellLight;
    put(ring,x,y,2.24);
    return {body,shade,bars,ring};
  });
  let watch=0,dark=0,blackout=false,transmitting=false,windRate=1,spin=0;
  function updateBatteries(s){
    const n=s.night;
    watch=n.active?n.site:0;
    blackout=false;transmitting=false;windRate=1;
    batteries.forEach(({body,shade,bars,ring},i)=>{
      const log=n.orders[i],run=NightShift.simulate(i+1,log),here=watch===i+1;
      body.setEnabled(here||run.won);shade.setEnabled(here||run.won);
      bars.forEach((o,j)=>o.setEnabled((here||run.won)&&(run.won||j*4<run.charge)));
      if(here){
        blackout=!run.won;
        transmitting=log.endsWith('T')||run.won;
        windRate=(NightShift.wind[watch][log.length]??8)/8;
        if(run.won)evening=false;
      }
      ring.setEnabled(here&&transmitting&&!reduced);
    });
  }
  let zone=0,route,focus=P(0,0,0),evening=false,lightMix=0;
  const pilotShadow=shadow(-.75,.3,.48,.4);
  const landing=[0,-2.92],west=[-10.38,-4.28],south=[-3.94,-13.1];
  function moveBase(i){
    const [x,y]=districts[i===3?0:i];
    put(mesh.Pip,x-.75,y+.3,1.66);
    put(pilotShadow,x-.75,y+.3,.024);
  }
  function visit(i,arrived){
    reset();
    const origin=zone;
    zone=i;moveBase(i);
    const to=P(...districts[i],0);
    if(!arrived||reduced){
      focus=to;
      const p=[landing,west,south,landing][i];
      put(rover,...p,0,.91);light.resetRefreshCounter();
      arrived?.();return;
    }
    // The southern road enters from the west side of the plots.
    const points=[landing,[0,-6.5],[-.5,-7],[-3.5,-7],[-3.94,-7.55],south];
    const paths=[[landing],[landing,[-1.8,-4.14],west],points,[landing]];
    const road=[...paths[origin]].reverse().concat(paths[i].slice(1));
    const lengths=road.slice(1).map(([x,y],j)=>Math.hypot(x-road[j][0],y-road[j][1]));
    route={road,lengths,dist:lengths.reduce((a,b)=>a+b,0),start:focus.clone(),to,arrived,t:0};
  }
  function ride(dt){
    const r=route;
    const t=r.t=Math.min(1,r.t+dt/(.82+r.dist*.098));
    const smooth=t*t*(3-2*t);
    focus=B.Vector3.Lerp(r.start,r.to,smooth);
    const old=rover.position.clone();
    let d=smooth*r.dist;
    for(let j=0;j<r.lengths.length;j++){
      if(d<=r.lengths[j]||j===r.lengths.length-1){
        const [x,y]=r.road[j],[a,b]=r.road[j+1];
        const k=d/r.lengths[j],bearing=Math.atan2(a-x,y-b);
        const turn=bearing-rover.rotation.y;
        put(rover,x+(a-x)*k,y+(b-y)*k,0,rover.rotation.y+Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*11));
        for(const tire of wheels)tire.rotation.x+=B.Vector3.Distance(old,rover.position)/.35;
        break;
      }
      d-=r.lengths[j];
    }
    light.resetRefreshCounter();
    if(t===1){route=null;r.arrived()}
  }
  function renderLots(s,preview){
    pads.forEach(({parts,pad,occlusion},i)=>{
      const item=preview?.slot===i?preview.kind:s.lots[i];
      pad.setEnabled(s.done);occlusion.setEnabled(!!item);
      parts.forEach((o,j)=>o.setEnabled(['hab','relay','relay','wind','wind'][j]===item));
    });
    caches.forEach((o,i)=>o.setEnabled(s.done&&!s.salvage[i]));
    light.resetRefreshCounter();
  }
  function lighting(value){evening=value}
  const dock=[10.6,-1.5],rear=dock[1]+.984,front=dock[1]-1.386;
  const pipePins=[8.3,10.6,12.9].map(x=>[x,front,.7]);
  put(mesh.Pier,...dock);
  put(mesh.Purifier,8.3,rear);
  put(mesh.Impeller,8.3,rear,2.59);
  const fluid=shade('Clean water','RESERVOIR');
  const tanks=[10.6,12.9].map((x,i)=>{
    const tank=i?copy('Cistern',1,[x,rear]):put(mesh.Cistern,x,rear);
    const glass=i?copy('GaugeGlass',1,[x,rear]):put(mesh.GaugeGlass,x,rear);
    const fill=B.MeshBuilder.CreateCylinder('Filtered water',{diameter:1.59,height:1,tessellation:40},scene);
    fill.material=fluid;
    put(fill,x,rear,.47);
    return {tank,glass,fill,target:0,height:0};
  });
  const amber=new B.StandardMaterial('Disconnected',scene);
  amber.emissiveColor=new B.Color3(1,.22,.028);
  const joints=[mesh.Bend,mesh.MainPipe,mesh.Bend.clone('Bend2')].map((part,i)=>{
    const [x,y]=pipePins[i],bulb=B.MeshBuilder.CreateCylinder('Socket light',{height:.06,diameter:.29,tessellation:20},scene);
    put(bulb,x,y,.59);
    put(part,x,y,.29);
    return {part,bulb,target:0};
  });
  let works=false,fitting=false,primed=false,maintenance=false,overhead=0,inspection=0;
  light.renderList=scene.meshes.filter(m=>/^(Purifier|Impeller|Cistern|MainPipe|Bend|Pier|Accumulator|Beacon|Scout|Dish|Tire|wheel|Pip|Aloe|Scree|Quartz|Copper|Solar|Cells|Pump|Garden|Sprouts|Habitat|Relay|Antenna|Turbine|Cache|Platform)/.test(m.name));
  light.setMaterialForRendering(light.renderList,depth);
  light.refreshRate=B.RenderTargetTexture.REFRESHRATE_RENDER_ONCE;
  const builds={solar:['Solar','Cells'],pump:['Pump'],garden:['Garden','Glass','Sprouts']};
  const bases=Object.fromEntries(Object.keys(builds).map(k=>[k,shadow(0,0,k==='garden'?1.64:1.34,k==='garden'?1.64:1.21)]));
  const pipes=[],pulses=[];
  // Point lights travelling along the water line make flow and direction visible.
  const flow=new B.StandardMaterial('Water pulse',scene);
  flow.emissiveColor=new B.Color3(.82,1,1);
  const lens=new B.StandardMaterial('Sampling beam',scene);
  lens.emissiveColor=new B.Color3(.14,1,1);
  const spot=B.MeshBuilder.CreateSphere('Drill spot',{diameter:.19,segments:8},scene);
  spot.material=flow;
  const beam=B.MeshBuilder.CreateCylinder('Sampler',{diameter:.043,height:1,tessellation:8},scene);
  beam.material=lens;beam.setEnabled(false);spot.setEnabled(false);
  function between(o,a,b){
    const dir=b.subtract(a);
    o.scaling.y=dir.length();o.position=B.Vector3.Center(a,b);
    o.rotationQuaternion=B.Quaternion.Identity();B.Quaternion.FromUnitVectorsToRef(B.Axis.Y,dir.normalize(),o.rotationQuaternion);
  }
  function conduit(path,radius,c,run=false){
    const tube=B.MeshBuilder.CreateTube('Conduit',{path,radius,tessellation:10},scene);
    const mat=new B.StandardMaterial('Conduit',scene);mat.emissiveColor=B.Color3.FromHexString(c);
    tube.material=mat;pipes.push(tube);
    if(!run)return;
    const distances=path.map((pt,i)=>i?B.Vector3.Distance(path[i-1],pt):0);
    const length=distances.reduce((a,b)=>a+b);
    for(let i=0;i<Math.ceil(length/1.1);i++){
      const obj=B.MeshBuilder.CreateSphere('Flow',{diameter:radius*2.46,segments:6},scene);
      obj.material=flow;
      pulses.push({obj,at(t){
        let d=(t*2+i*1.1)%length;
        for(let j=1;j<path.length;j++){
          if(d<distances[j]){obj.position=B.Vector3.Lerp(path[j-1],path[j],d/distances[j]);break}
          d-=distances[j];
        }
      }});
    }
  }
  function pipe(a,b,c,run=false){
    const y=b[0]<0?-1.19:(a[1]+b[1])/2;
    const path=[P(...a,.115),P(a[0],y,.115),P(b[0],y,.115)];
    if(y!==b[1])path.push(P(...b,.115));
    conduit(path,.068,c,run);
  }
  let grow=0,tilt=0,zoom=1,angle=0,up=0,clock=0,trip=null;
  const port=[10.6,-9.6];
  const planMat=new B.StandardMaterial('Port blueprint',scene);
  planMat.wireframe=true;planMat.emissiveColor=new B.Color3(.18,.89,1);
  planMat.alpha=.35;
  put(mesh.Spaceport,...port);
  put(mesh.StarTree,port[0]+1.67,port[1]-2.35,.384);
  const vessel=mesh.Courier;
  // A hotter core and a translucent tail stay attached to each moving nozzle.
  const exhaust=new B.ShaderMaterial('Ion wash',scene,{
    vertexSource:`precision highp float;
      attribute vec3 position;uniform mat4 worldViewProjection;
      varying float heat;
      void main(){heat=position.y+.5;gl_Position=worldViewProjection*vec4(position,1.);}`,
    fragmentSource:`precision highp float;
      varying float heat;
      void main(){
        vec3 tint=mix(vec3(.19,.22,1.),vec3(.08,.93,1.),smoothstep(.08,.58,heat));
        gl_FragColor=vec4(mix(tint,vec3(1.),smoothstep(.58,.96,heat)),smoothstep(.0,.72,heat));
      }`
  },{attributes:['position'],uniforms:['worldViewProjection'],needAlphaBlending:true});
  exhaust.disableDepthWrite=true;
  const foot=shadow(...port,2.37,1.94,.068);
  const engines=[-1,1].map(side=>{
    const jet=B.MeshBuilder.CreateCylinder('Ion plume',{diameterTop:.53,diameterBottom:.07,height:1,tessellation:22},scene);
    jet.material=exhaust;jet.parent=vessel;
    return put(jet,side*1.198,-.34,0);
  });
  const gates=[0,1].map(i=>{
    const halo=B.MeshBuilder.CreateTorus('Coolant loop',{diameter:3.75,thickness:.061,tessellation:64},scene);
    halo.material=cellLight;
    return put(halo,...port,.18+i*.19);
  });
  const runway=Array.from({length:5},(_,i)=>{
    const lane=B.MeshBuilder.CreateBox('Lane',{width:i===2?.87:.54,height:.074,depth:.19},scene);
    return put(lane,port[0]+(i-2)*1.03,port[1]-1.82,.126);
  });
  const seeds=Array.from({length:22},(_,i)=>{
    const seed=B.MeshBuilder.CreateSphere('Pollen',{diameter:.029+.013*(i%3),segments:4},scene);
    seed.material=i%3?flow:amber;
    return seed;
  });
  let flying=false,approach=false,planted=false,altitude=0,lateral=0,hover=0,side=0,bloom=0;
  function portState(s){
    const f=s.flight,run=Homecoming.simulate(f.orders);
    const arriving=f.active&&!flying;
    flying=f.active;planted=f.stage===4;
    approach=flying&&f.stage===2;
    if(approach)blackout=true;
    mesh.Spaceport.material=f.stage?metal:planMat;
    mesh.Spaceport.setEnabled(flying||f.stage>=1);
    mesh.StarTree.setEnabled(planted);
    if(!planted)bloom=0;
    else if(arriving||!flying||reduced)bloom=1;
    vessel.setEnabled(approach||f.stage>=3);
    foot.setEnabled(vessel.isEnabled());
    altitude=approach?2.68-f.orders.length*.28:0;
    lateral=approach?1.03*Math.max(-2.45,Math.min(2.45,run.lane)):0;
    if(arriving||!flying||reduced){hover=altitude;side=lateral}
    for(const [i,o] of runway.entries()){
      o.setEnabled(f.stage>=1);
      o.material=approach&&run.lane===i-2?flow:i===2?cellLight:amber;
      o.scaling.y=approach&&run.lane===i-2?3:1;
    }
    gates.forEach((o,i)=>{
      o.setEnabled(approach);
      o.material=run.miss?amber:i<run.coolant/2?cellLight:flow;
    });
    for(const o of seeds)o.setEnabled(planted&&!reduced);
  }
  function animatePort(dt){
    if(!vessel.isEnabled())return;
    const t=reduced?1:1-Math.exp(-dt*3.55);
    const previous=hover;
    hover+=(altitude-hover)*t;
    side+=(lateral-side)*t;
    const lift=hover+(approach?.057*Math.sin(clock*2.84):0);
    const yaw=.044*Math.sin(clock)*Math.min(1,hover)-.32*Math.max(0,1-hover/.94);
    put(vessel,port[0]+side,port[1]+hover*.35,lift,yaw);
    vessel.rotation.z=clamp((side-lateral)*.23,-.32,.32);
    vessel.rotation.x=approach?-.093:.0;
    put(foot,port[0]+side,port[1]+hover*.35,.068);
    if(Math.abs(previous-hover)>.003||Math.abs(side-lateral)>.003)light.resetRefreshCounter();
    engines.forEach((o,i)=>{
      const length=Math.min(.33+lift,.82+.11*Math.sin(clock*19+i));
      o.setEnabled(approach||hover>.046);
      o.scaling.y=length;o.position.y=.36-length/2;
    });
    gates.forEach((o,i)=>{
      const tick=(clock*.65+i*.5)%1;
      o.scaling.x=o.scaling.z=.77+tick*.47;
      o.position.y=.13+.45*tick;
    });
    if(!planted)return;
    if(bloom<1)light.resetRefreshCounter();
    bloom=Math.min(1,bloom+dt*.54);
    const size=Math.max(.001,bloom*bloom*(3-2*bloom));
    mesh.StarTree.scaling.set(size,size,size);
    mesh.StarTree.rotation.z=.033*Math.sin(clock*2.18);
    seeds.forEach((o,i)=>{
      const a=clock*(.45+.13*(i%4))+i*2.4;
      const h=(clock*.24+i*.141)%1;
      const r=(.4+h*.84)*size;
      put(o,port[0]+1.67+r*Math.cos(a),port[1]-2.35+r*Math.sin(a),.49+size*(.83+1.94*h));
      o.scaling.setAll(size*Math.sin(Math.PI*h));
    });
  }
  function waterPlant(s){
    const w=s.water,stage=w.stage;
    works=w.active;fitting=works&&stage===5;primed=stage===6;
    maintenance=primed&&w.orders.length===3;
    mesh.Pier.setEnabled(works||stage>0);
    mesh.Purifier.setEnabled(stage>=1);
    mesh.Impeller.setEnabled(stage>=1);
    if(!works&&!route)moveBase(zone);
    if(!trip){beam.setEnabled(false);spot.setEnabled(false)}
    const fitted=Waterworks.aligned(w);
    // Waterworks displays its recorded shift totals. The flight circuit
    // allocates a separate four litres from that closing reserve.
    const litres=primed?Waterworks.simulate(w.crew,w.orders).litres-(!works&&s.flight.stage>=2?4:0):0;
    tanks.forEach((a,i)=>{
      const built=stage>=4+i;
      a.tank.setEnabled(built);a.glass.setEnabled(built);
      a.target=Math.min(1,Math.max(0,litres/14-i))*1.85;
      if(!built)a.height=0;
    });
    joints.forEach((joint,i)=>{
      const initial=!joint.part.isEnabled();
      joint.part.setEnabled(stage>=5);joint.bulb.setEnabled(stage>=5);
      joint.bulb.material=fitted[i]?cellLight:amber;
      const rotation=(w.turns[i]-[2,1,2][i])*Math.PI/2;
      const period=i===1?Math.PI:2*Math.PI;
      joint.target=rotation+Math.round((joint.target-rotation+.01)/period)*period;
      if(initial||primed||reduced)joint.part.rotation.y=joint.target;
    });
    if(!stage)return;
    const port=P(8.3,rear,.29),last=P(12.9,rear,.29);
    // Separate the amber raw intake and blue treated supply. Return along
    // the back of the dock to the landing station's distribution connection.
    const y=s.pump[1];
    conduit([P(6.32,y,.23),P(6.81,y,.23),P(6.81,rear,.23),port],.105,'#e58423',stage>=2&&!maintenance);
    if(stage>=5){
      conduit([port,P(8.3,front+1.15,.29)],.154,'#069eb3');
      conduit([P(12.9,front+1.15,.29),last,P(10.6,rear,.29)],.154,'#069eb3');
    }
    if(primed){
      const clean=[port,P(8.3,front,.29),P(12.9,front,.29),last,P(10.6,rear,.29)];
      conduit(clean,.145,'#007282',!maintenance);
      conduit([last,P(12.9,.63,.29),P(6.02,.63,.29),P(6.02,2.96,.29),P(4.99,2.96,.29),P(4.99,2.96,-.29)],.082,'#04b4cd',true);
    }
  }
  const island=[11.05,-16.6];
  const beds=[[8.67,-16.13,.91],[11.05,-16.6,.53],[13.43,-17.07,.15]];
  const gardenPins=beds.map(([x,y,h])=>[x,y,h+.84]);
  put(mesh.TideShelf,...island);put(mesh.ShoreGrass,...island);
  const cutting=mesh.StarTree.clone('First cutting');
  const gold=new B.StandardMaterial('Song',scene);
  gold.emissiveColor=new B.Color3(1,.71,.054);
  const rows=beds.map(([x,y,h],i)=>{
    const base=i?copy('GrowBed',i,[x,y],h):put(mesh.GrowBed,x,y,h);
    const plant=put([mesh.Sunbell,cutting,mesh.TideLily][i],x,y,h+.38);
    // Six separately lit segments make each litre visible in the tray.
    const segments=Array.from({length:6},(_,j)=>{
      const arc=B.MeshBuilder.CreateTube('Rain gauge',{path:Array.from({length:10},(_,k)=>{
        const a=(j+.04+.92*k/9)*Math.PI/3;
        return P(x+1.057*Math.sin(a),y-1.057*Math.cos(a),h+.326);
      }),radius:.129,tessellation:9},scene);
      arc.material=fluid;return arc;
    });
    const halo=B.MeshBuilder.CreateTorus('Song ring',{diameter:2.5,thickness:.076,tessellation:48},scene);
    put(halo,x,y,h+.44);halo.material=gold;
    return {base,plant,segments,halo,size:0,target:0,note:0};
  });
  const luminous=shade('Bioluminescence','METAL WING');
  const flock=Array.from({length:7},(_,i)=>{
    const body=i?mesh.Sunwing.clone('Sunwing '+i,null,true):mesh.Sunwing;
    const wings=['WingL','WingR'].map(name=>{
      const obj=i?mesh[name].clone(name+i):mesh[name];
      obj.material=luminous;obj.parent=body;return obj;
    });
    body.scaling.setAll(.59+.07*(i%4));
    return {body,wings};
  });
  let gardening=false,gardenStage=0,litBed=-1;
  function chime(i){
    litBed=i;rows[i].note=.84;
  }
  function showGarden(s){
    const b=s.bloom,arriving=b.active&&!gardening;
    gardening=b.active;gardenStage=b.stage;
    const unlocked=FirstBloom.ready(s);
    if(arriving||!gardening)litBed=-1;
    mesh.TideShelf.setEnabled(unlocked);mesh.ShoreGrass.setEnabled(unlocked);
    const water=FirstBloom.irrigate(b.flow).levels;
    for(const [i,row] of rows.entries()){
      const planted=gardenStage>=2+i;
      row.base.setEnabled(gardenStage>0);row.plant.setEnabled(planted);
      // Preview only while planning the terraces. An early return in the
      // animation loop must never leave floating rings in Helios Valley.
      row.halo.setEnabled(gardening&&gardenStage===0);
      row.target=!planted?0:gardenStage>=5?1:gardenStage===4&&water[i]>=i+1?.76:.39;
      if(!planted||!gardening||arriving||reduced)row.size=row.target;
      row.segments.forEach((seg,j)=>seg.setEnabled(gardenStage>=4&&j<water[i]));
      if(!gardening||arriving)row.note=0;
      if(gardenStage>=1&&i<2){
        const [x,y,h]=beds[i],p=beds[i+1];
        const path=[P(x+.86,y-.88,h+.26),P(x+1.2,y-.93,h+.26),P(p[0]-.91,p[1]-.84,p[2]+.23)];
        conduit(path,.113,'#426574');
        if(gardenStage>=4)conduit(path.map(v=>v.add(P(0,0,.09))),.058,'#20cfc8',water[i]>0);
      }
    }
    flock.forEach(({body},i)=>body.setEnabled(gardenStage===6||gardenStage===5&&i===0));
  }
  function animateGarden(dt){
    if(!gardenStage)return;
    rows.forEach((row,i)=>{
      const [x,y,h]=beds[i];
      if(Math.abs(row.size-row.target)>.008)light.resetRefreshCounter();
      row.size+=(row.target-row.size)*(reduced?1:1-Math.exp(-dt*3.2));
      row.note=Math.max(0,row.note-dt);
      row.halo.setEnabled(gardening&&(row.note>0||gardenStage===i+1));
      row.halo.position.y=h+.46+(reduced?0:.08*Math.sin(clock*4)+.56*row.note);
      row.plant.scaling.setAll(Math.max(.001,row.size)*(1+(reduced?0:row.note*.18)));
      row.plant.rotation.z=.048*Math.sin(clock*1.67+i*2.9);
    });
    for(const [i,{body,wings}] of flock.entries()){
      if(!body.isEnabled())continue;
      const t=clock*(.81+.084*i)+i*2.4;
      const calling=gardenStage===5&&litBed>=0;
      const [x,y,h]=beds[calling?litBed:i%3];
      const dest=P(x+Math.sin(t)*(.75+.06*i),y-.33+.63*Math.cos(t),h+1.71+.37*Math.sin(t*1.68)+.11*i);
      if(!body.position.length()||reduced)body.position.copyFrom(dest);
      else body.position=B.Vector3.Lerp(body.position,dest,1-Math.exp(-dt*(calling?6:3)));
      body.rotation.y=-t+Math.PI/2;
      body.rotation.z=.25*Math.cos(t);
      const flap=.29+.87*Math.sin(clock*(18+i*.74)+i);
      wings[0].rotation.z=-flap;wings[1].rotation.z=flap;
    }
  }
  const reef=createReefView({B,P,scene,mesh,cam,stone:textures[1],reduced,put});
  const valleyCasters=light.renderList;
  const harbour=createHarbourView({B,P,scene,mesh,cam,reduced,put,shade,shadow});
  light.setMaterialForRendering(harbour.casters,depth);
  const frost=createThawView({B,P,scene,mesh,cam,reduced,put,shade,shadow});
  light.setMaterialForRendering(frost.casters,depth);
  const springs=createSpringsView({B,P,scene,mesh,cam,reduced,put,shade});
  light.setMaterialForRendering(springs.casters,depth);
  function show(s,preview,animate=false){
    reef.show(s);
    springs.show(s.springs,s.steam,s.foundry,s.summit);
    frost.show(springs.active?{active:false}:s.thaw,s.bridge,s.ridge,s.convoy);
    harbour.show(frost.active||springs.active?{harbour:{active:false}}:s);
    light.renderList=springs.active?springs.casters:frost.active?frost.casters:harbour.active?harbour.casters:valleyCasters;
    sky.setEnabled(!reef.active&&!harbour.active&&!frost.active);
    for(const [ore,mined] of [[mesh.Quartz,s.quartz],[mesh.Copper,s.copper]]){
      ore.setEnabled(!mined);ore.contact.setEnabled(!mined);
    }
    for(const [k,names] of Object.entries(builds)){
      const p=s[k]||preview?.[k];
      for(const name of names){
        const o=mesh[name];o.setEnabled(!!p);
        if(p)put(o,...p,name==='Cells'?1.23:name==='Sprouts'?.43:0,k==='solar'?-2.48:0);
      }
      bases[k].setEnabled(!!p);
      if(p)put(bases[k],...p,.018);
    }
    renderLots(s,preview);
    updateBatteries(s);
    grow=s.done?(animate ? .02 : 1):0;
    mesh.Sprouts.setEnabled(!!s.done);
    tilt=s.angle*Math.PI/180;
    for(const t of pipes)t.dispose(false,true);
    pipes.length=0;
    light.resetRefreshCounter();
    for(const {obj} of pulses)obj.dispose();
    pulses.length=0;
    if(s.pump){
      const [x,y]=s.pump;
      conduit([P(x,y,.235),P(6.31,y,.235),P(6.63,y,-.045),P(6.63,y,-.67)],.121,'#2b495a');
      conduit([P(x+.86,y,.234),P(6.28,y,.234)],.049,'#ff9618');
      pipe(s.solar,s.pump,'#f5a125');
    }
    if(s.garden)pipe(s.pump,s.garden,s.done?'#028697':'#284763',s.done);
    waterPlant(s);portState(s);showGarden(s);
  }
  function collect(side,finish){
    trip={side,t:0,finish};
  }
  let focused=null;
  const pan=P(0,0,0);
  function reset(){angle=up=0;zoom=1;focused=null;pan.setAll(0)}
  function plan(sun=false){
    reset();up=.51;
    if(sun){focused=mesh.Solar.position;angle=-2.81;up=.39;zoom=.8}
  }
  function orbit(x,y){
    if(zone===3&&!route){
      pan.x=clamp(pan.x-x*4.29,-7.3,6.4);
      pan.z=clamp(pan.z-y*7.54,-6.8,7);
    }else{angle+=x;up=Math.max(-.11,Math.min(.87,up+y))}
  }
  function magnify(f){zoom=Math.max(zone===3?.36:.68,Math.min(1.47,zoom*f))}
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function camera(){
    const ratio=canvas.clientWidth/canvas.clientHeight;
    cam.fov=ratio<1?1.23:1.04;
    if(springs.active){springs.camera(angle,up,zoom,ratio);sky.position.copyFrom(cam.position);return}
    if(frost.active){frost.camera(angle,up,zoom,ratio);return}
    if(harbour.active){harbour.camera(angle,up,zoom,ratio);return}
    if(reef.active){reef.camera(angle,up,zoom,ratio);return}
    const overview=zone===3;
    const d=works?Math.max(8.35,4.41/(ratio*Math.tan(cam.fov*.5)))*zoom:watch?(ratio<1?8.6:7.8)*zoom:overview?Math.max(26,13.5/(ratio*Math.tan(cam.fov*.5)))*zoom:Math.max(focused?8.6:11.8,(focused?3.72:6.22)/(ratio*Math.tan(cam.fov*.5)))*zoom;
    const pitch=works?clamp(.31+up+.75*overhead,.14,1.42):watch?clamp((watch===2?.295:.18)+up,.11,.94):overview?1.08:Math.max((zone||route)?.455:0,(ratio<1?.238:.177)+up,Math.min(.68,Math.max(0,(d-13.2)*.043)),.47*(1-Math.cos(angle))*.5);
    const aim=focused?1.06:overview?.38:zone?1.24:ratio<1?1.64:1.97;
    cam.position=P(d*Math.sin(angle)*Math.cos(pitch),-d*Math.cos(angle)*Math.cos(pitch),aim+d*Math.sin(pitch));
    const centre=P(0,0,aim);
    if(focused){cam.position.addInPlace(focused);centre.addInPlace(focused)}
    // Reserve space for the left-hand brief on short landscape screens.
    if(watch){
      const [x,y]=sockets[watch-1];
      const offset=P(x-districts[watch][0]+(ratio<1?.16:-.77),y-districts[watch][1]+.65,ratio<1?-.96:.17);
      centre.addInPlace(offset);cam.position.addInPlace(offset);
    }
    if(gardening){
      const distance=zoom*Math.max(8.28,4.61/(ratio*Math.tan(cam.fov*.5)));
      const pitch=clamp((gardenStage===4?.68:.45)+up,.18,1.39);
      const shift=ratio<1?0:distance*(ratio>1.42?.184:.092);
      const lift=ratio<1?distance*(innerHeight<640?.206:.163):0;
      centre.copyFrom(P(island[0]-shift*Math.cos(angle)+lift*Math.sin(pitch)*Math.sin(angle),
                         island[1]-shift*Math.sin(angle)-lift*Math.sin(pitch)*Math.cos(angle),1.01-lift*Math.cos(pitch)));
      cam.position.copyFrom(centre).addInPlace(P(distance*Math.sin(angle)*Math.cos(pitch),-distance*Math.cos(angle)*Math.cos(pitch),distance*Math.sin(pitch)));
    }else if(flying){
      const smallFlight=approach&&ratio<1&&innerHeight<680;
      const distance=zoom*Math.max(8.54,(smallFlight?5.44:approach&&ratio<1?4.53:4.07)/(ratio*Math.tan(cam.fov*.5)));
      const pitch=clamp((approach?.29:.352)+up,.09,1.36);
      const shift=ratio<1?0:distance*(ratio>1.42?.178:.098);
      const lift=ratio<1?distance*(smallFlight?.238:approach?.191:innerHeight<640?.167:.136):0;
      const aim=approach?1.59+.21*hover:1.04;
      centre.copyFrom(P(port[0]-shift*Math.cos(angle)+lift*Math.sin(pitch)*Math.sin(angle),
                         port[1]-shift*Math.sin(angle)-lift*Math.sin(pitch)*Math.cos(angle),aim-lift*Math.cos(pitch)));
      cam.position.copyFrom(centre).addInPlace(P(distance*Math.sin(angle)*Math.cos(pitch),-distance*Math.cos(angle)*Math.cos(pitch),distance*Math.sin(pitch)));
    }else if(works){
      const shift=ratio<1?0:ratio>1.42?d*.19:d*.096;
      const lift=ratio<1?d*(innerHeight<640?.145+.042*overhead:.139):0;
      const target=P(dock[0]-shift*Math.cos(angle),dock[1]-shift*Math.sin(angle)-lift*Math.sin(pitch),1.01-lift*Math.cos(pitch));
      cam.position.addInPlace(target.subtract(centre));centre.copyFrom(target);
    }else if(!watch && !focused && !overview && innerHeight<520 && ratio>1.42){
      const offset=P(-1.92*Math.cos(angle),-1.92*Math.sin(angle),0);
      centre.addInPlace(offset);cam.position.addInPlace(offset);
    }
    centre.addInPlace(focus).addInPlace(pan);cam.position.addInPlace(focus).addInPlace(pan);
    cam.setTarget(centre);
    sky.position.copyFrom(cam.position);
  }
  function resize(){
    const size=innerWidth*innerHeight;
    engine.setHardwareScalingLevel(Math.max(1/Math.min(devicePixelRatio,1.6),Math.sqrt(size/1600000)));
    engine.resize();camera();
  }
  addEventListener('resize',resize);resize();
  function project(point){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const p=B.Vector3.Project(P(...point),B.Matrix.IdentityReadOnly,scene.getTransformMatrix(),new B.Viewport(0,0,w,h));
    return [p.x,p.y,p.z>=0&&p.z<=1&&p.x>19&&p.y>44&&p.x<w-19&&p.y<h-35];
  }
  function draw(dt){
    if(!reduced)clock+=dt;
    if(route)ride(dt);
    const transition=reduced?1:Math.min(1,dt*3.4);
    overhead+=(+fitting-overhead)*(reduced?1:Math.min(1,dt*6));
    if(!maintenance&&!reduced)mesh.Impeller.rotation.y+=dt*(primed?2.34:.47);
    for(const a of tanks){
      a.height+=(a.target-a.height)*transition;
      a.fill.setEnabled(a.height>.002);
      a.fill.scaling.y=Math.max(.001,a.height);
      a.fill.position.y=.47+a.height/2;
    }
    for(const joint of joints)joint.part.rotation.y+=(joint.target-joint.part.rotation.y)*(reduced?1:Math.min(1,dt*15));
    lightMix+=(+(blackout||evening)-lightMix)*transition;
    dark+=(+blackout-dark)*transition;
    if(!reduced)spin+=dt*windRate;
    if(watch&&transmitting){
      const {ring}=batteries[watch-1],t=(clock*.63)%1;
      ring.position.y=2.22+t*3.4;
      ring.scaling.set(.27+t*2.5,1,.27+t*2.5);
    }
    for(const [j,pad] of pads.entries()){
      pad.rotor.rotation.z=spin*(1.52+.067*j)+j;
      pad.antenna.rotation.y=.51*Math.sin(clock*.32+j)+.49;
    }
    if(trip){
      const t=trip.t=clamp(trip.t+dt/(reduced ? .13 : 1.68),0,1);
      light.resetRefreshCounter();
      // The rover pivots, approaches, samples, then reverses along its tracks.
      const approach=clamp((Math.min(t,1-t)-.11)/.23,0,1);
      const delta=approach*approach*(3-2*approach);
      const turn=clamp(Math.min(t,1-t)/.12,0,1);
      const mining=t>.34&&t<.66;
      beam.setEnabled(mining);spot.setEnabled(mining);
      const x=delta*2.34*trip.side;
      for(const w of wheels)w.rotation.x+=(x-rover.position.x)*trip.side/.35;
      put(rover,x,-2.92+delta*.79,0,.91+(trip.side*1.9-.91)*turn*turn*(3-2*turn));
      if(mining){
        const finish=P(trip.side*3.65,-2,.93+.21*Math.sin(t*41));
        spot.position=finish;
        const head=rover.position.add(P(.33*Math.sin(-rover.rotation.y),.33*Math.cos(rover.rotation.y),1.97));
        between(beam,head,finish);
      }
      if(t===1){const done=trip.finish;trip=null;done()}
    }
    under.position.x=rover.position.x;under.position.z=rover.position.z;under.rotation.y=rover.rotation.y;
    const bob=Math.sin(clock*2.7)*.095;
    animatePort(dt);
    animateGarden(dt);
    if(gardening){
      const px=island[0]+1.66+.32*Math.sin(clock*.85),py=island[1]+1.22;
      put(mesh.Pip,px,py,2.17+bob);
      put(pilotShadow,px,py,-.06);
    }else if(flying){
      const px=port[0]-2.75+.13*Math.sin(clock),py=port[1]-1.38;
      put(mesh.Pip,px,py,1.69+bob);
      put(pilotShadow,px,py,.099);
    }else if(works){
      inspection+=(+maintenance-inspection)*transition;
      const px=9.65-1.35*inspection+.16*Math.sin(clock*.86),py=-1.03-.07*inspection;
      put(mesh.Pip,px,py,3.62+bob);
      put(pilotShadow,px,py,.024);
      if(maintenance){
        // Trace the stalled impeller, then release the scanner on restart.
        spot.position.copyFrom(P(8.3+.27*Math.sin(clock*3),rear+.27*Math.cos(clock*3),2.77));
        between(beam,spot.position,mesh.Pip.position);
        spot.setEnabled(true);beam.setEnabled(true);
      }
    }else mesh.Pip.position.y=1.66+bob;
    mesh.Pip.rotation.y=.24*Math.sin(clock*1.8)+angle;
    mesh.Dish.rotation.y=Math.sin(clock*.51)*.76;
    if(Math.abs(tilt-mesh.Cells.rotation.x)>.003)light.resetRefreshCounter();
    for(const pulse of pulses)pulse.at(clock);
    mesh.Cells.rotation.x+=(tilt-mesh.Cells.rotation.x)*Math.min(1,dt*7);
    if(grow&&grow<1)light.resetRefreshCounter();
    if(grow)grow=reduced?1:Math.min(1,grow+dt*.46);
    mesh.Sprouts.scaling.y=Math.max(.01,grow);
    if(springs.active||frost.active){
      (springs.active?springs:frost).draw(dt);
      if(!reduced&&Math.floor(clock*12)!==Math.floor((clock-dt)*12))light.resetRefreshCounter();
    }else if(harbour.active){
      harbour.draw(dt);
      // The sailing shadows change even between player inputs. Limit the
      // depth pass to 12 Hz while the farm is turning.
      if(!reduced&&harbour.windDriven&&Math.floor(clock*12)!==Math.floor((clock-dt)*12))light.resetRefreshCounter();
    }
    camera();
    reef.draw(dt,lightMix);
    for(const mat of materials)mat.setVector3('eye',cam.position).setFloat('clock',clock).setFloat('dusk',lightMix).setFloat('night',dark);
    scene.render();
  }
  for(const obj of [mesh.Spaceport,vessel,mesh.StarTree,mesh.TideShelf,...rows.flatMap(r=>[r.plant,r.base])]){
    light.renderList.push(obj);
    light.setMaterialForRendering(obj,depth);
  }
  draw(.016);await scene.whenReadyAsync();
  return {draw,project,visit,lots,districts,pipePins,gardenPins,chime,lighting,reset,plan,orbit,magnify,show,collect,reef,harbour,frost,springs,engine};
}
