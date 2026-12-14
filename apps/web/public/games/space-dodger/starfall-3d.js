/* Original GLBs augment the existing Babylon scene. Solid geometry remains usable if a download fails. */
(() => {
  'use strict';
  const FILES={player:'sunskipper.glb',scout:'skate.glb',darter:'needle.glb',turret:'bastion.glb',heavy:'mantle.glb',shield:'halo.glb',crescent:'crescent.glb',orchid:'orchid.glb',boss:'sovereign_citadel.glb',rock:'lava_asteroid.glb',ice:'cryo_shard.glb',relay:'command_relay.glb',ark:'dawn_ark.glb',ring:'orbital_ring.glb',pod:'escape_pod.glb'};
  function create(B,scene,quality,onStatus=()=>{}){
    const containers=new Map(),pending=new Map(),roots=new Set(),decor=[];let disposed=false;
    const key=new B.DirectionalLight('Starfall key light',new B.Vector3(-.4,-.8,.6),scene);key.diffuse=B.Color3.FromHexString('#e3edff');key.intensity=1.65;
    const rim=new B.DirectionalLight('Starfall blue rim',new B.Vector3(.6,.3,-1),scene);rim.diffuse=B.Color3.FromHexString('#75bfff');rim.intensity=.8;
    let glow=null;if(!quality.compact&&B.GlowLayer){glow=new B.GlowLayer('Starfall reactor glow',scene,{mainTextureFixedSize:512,blurKernelSize:24});glow.intensity=.38;}
    // Hangar 07. Local coordinates keep the armour seams attached while banking.
    const finishes=new Map();
    // A translucent additive corona follows the reactor rather than the camera.
    const corona=new B.ShaderMaterial('Carrier corona',scene,{
      vertexSource:`precision highp float;
        attribute vec3 position;
        uniform mat4 worldViewProjection;
        varying vec2 uv;
        void main(){uv=position.xy;gl_Position=worldViewProjection*vec4(position,1.);}`,
      fragmentSource:`precision highp float;
        varying vec2 uv;
        uniform float pulse;
        void main(){
          float r=length(uv);
          float glow=exp(-2.3*r)*pulse;
          float flare=.26*exp(-abs(uv.y)*28.-abs(uv.x)*1.4);
          float ring=1.-smoothstep(.018,.055,abs(r-.39));
          vec3 c=vec3(1.,.055,.27)*(glow+ring+flare);
          c+=vec3(1.,.81,.92)*(1.-smoothstep(.04,.27,r));
          gl_FragColor=vec4(c,1.);
        }`
    },{attributes:['position'],uniforms:['worldViewProjection','pulse'],needAlphaBlending:true});
    corona.backFaceCulling=false;corona.alphaMode=B.Engine.ALPHA_ADD;corona.disableDepthWrite=true;
    function finish(container){
      const tones={'Solar enamel':[.7,.78,.96],'Carbon':[.13,.18,.31],
        'Ivory ceramic':[.49,.57,.74],'Titanium':[.26,.36,.56],'Polar glass':[.023,.04,.11],
        'Citadel armour':[.19,.16,.29],'Titanium ribs':[.32,.3,.44]};
      for(const mesh of container.meshes){
        const name=mesh.material?.name, tone=tones[name];
        if(!tone)continue;
        if(!finishes.has(name)){
          const paint=new B.ShaderMaterial(name+' flight finish',scene,{
            vertexSource:`precision highp float;
              attribute vec3 position,normal;
              uniform mat4 world,worldViewProjection;
              varying vec3 p,n,w;
              void main(){p=position;n=mat3(world)*normal;w=(world*vec4(position,1.)).xyz;
                gl_Position=worldViewProjection*vec4(position,1.);}`,
            fragmentSource:`precision highp float;
              varying vec3 p,n,w;
              uniform vec3 tint,cameraPosition;
              float panel(vec2 uv){
                vec2 d=abs(fract(uv)-.5);
                return smoothstep(.456,.498,max(d.x,d.y));
              }
              void main(){
                vec3 N=normalize(n),V=normalize(cameraPosition-w),R=reflect(-V,N);
                float edge=pow(1.-abs(dot(V,N)),3.);
                float x=abs(p.x);
                vec2 uv=vec2(x+.12*p.z,p.z+x*.55+p.y*.7)*vec2(3.,2.);
                float joint=panel(uv);
                float metal=fract(sin(dot(floor(uv),vec2(19.3,31.7)))*127.);
                vec3 paint=tint*(.82+.23*metal-.34*joint);
                if(tint.g<tint.r){
                  vec2 cell=fract(vec2(p.x+p.z*.53,p.y+p.z*.41)*vec2(6.,8.));
                  float port=step(.62,cell.x)*step(.77,cell.y)*step(.43,metal);
                  paint+=vec3(1.,.072,.21)*port*1.3;
                }else if(tint.r<.04){
                  paint=tint+vec3(.025,.08,.23)*smoothstep(.12,.55,p.y);
                  if(abs(p.z-.24)<.025||abs(p.z-1.01)<.023)paint=vec3(.28,.35,.5);
                }else if(x>1.01){
                  if(abs(x-2.14)<.067||abs(p.z+x*.58-.1)<.036)paint=vec3(.94,.035,.085);
                  if(abs(x-1.96)<.022)paint=vec3(.81,.94,1.);
                }
                float light=.44+.64*max(0.,dot(N,normalize(vec3(-.48,.89,-.32))));
                vec3 c=paint*light;
                c+=vec3(.32,.54,1.)*(edge*.7+pow(max(0.,1.-abs(R.y-.52)),12.)*.46);
                c+=vec3(1.,.23,.44)*pow(max(0.,dot(R,normalize(vec3(.91,.34,.21)))),8.);
                c+=vec3(.85,.92,1.)*pow(max(0.,dot(R,normalize(vec3(-.12,.78,.62)))),38.);
                gl_FragColor=vec4(c,1.);
              }`
          },{attributes:['position','normal'],uniforms:['world','worldViewProjection','cameraPosition','tint']});
          paint.setColor3('tint',new B.Color3(...tone));
          finishes.set(name,paint);
        }
        mesh.material=finishes.get(name);
      }
    }
    // Staggered banks in the upper sky stay well outside the live target lane.
    function convoy(index){
      const flagship=new B.TransformNode('Horizon carrier',scene);
      flagship.rotation.y=Math.PI;
      flagship.metadata={fleet:-1};decor.push(flagship);
      void attach(flagship,'boss');
      const light=B.MeshBuilder.CreatePlane('Carrier heart',{size:4.5},scene);
      light.material=corona;light.parent=flagship;light.isPickable=false;
      // Centre on the GLB reactor face at z=2.44, including oblique views.
      light.position.set(0,.03,2.46);
      for(let i=0;i<(quality.compact?4:6);i++){
        const wing=new B.TransformNode('Vanguard '+i,scene);
        wing.metadata={fleet:i};decor.push(wing);
        void attach(wing,['crescent','orchid','scout'][(index+Math.floor(i/2))%3]);
      }
      formation(0);
    }
    function formation(t){
      corona.setFloat("pulse",1.12+.27*Math.sin(t*3));
      const aspect=scene.getEngine().getRenderWidth()/scene.getEngine().getRenderHeight();
      const narrow=aspect<1;
      for(const root of decor){
        const i=root.metadata?.fleet;
        if(i===undefined)continue;
        const side=carrierSide;
        if(i<0){
          root.position.set(side*(narrow?11:aspect*32)+Math.sin(t*.22)*4,(narrow?44:39)+3*Math.cos(t*.3),151+8*Math.sin(t*.21));
          root.rotation.z=.08*Math.sin(t*.31);
          root.scaling.setAll(narrow?4.65:8.3);
          continue;
        }
        const row=Math.floor(i/2),sign=i%2?1:-1;
        const phase=(t*.065+row*.32+(i%2)*.09)%1;
        const z=126-104*phase;
        // A split flyby. Ships peel out beyond the viewport before recycling.
        const s=Math.sin(phase*Math.PI);
        const x=sign*(z+14)*aspect*(.19+.32*phase**4+.045*Math.sin(t*.64+row));
        root.position.set(x,(z+14)*((narrow ? .145:.178)+.038*Math.sin(row*3+t*.84)+.15*phase**4)+2,z);
        root.rotation.set(.13*Math.cos(t+i),Math.PI-sign*.55*s,sign*(.52*Math.sin(t+row)+phase*.62));
        root.scaling.setAll((narrow ? .78:1.55)*s);
      }
    }
    let carrierSide=1;
    async function load(kind){
      const file=FILES[kind];if(!file||disposed)return null;
      if(containers.has(file))return containers.get(file);if(pending.has(file))return pending.get(file);
      const request=B.SceneLoader.LoadAssetContainerAsync('assets/models/starfall/',file+'?v=4.1',scene,undefined,'.glb').then(c=>{
        if(disposed||scene.isDisposed){c.dispose();return null;}if(kind==='player'||kind==='boss')finish(c);containers.set(file,c);onStatus(file,true);return c;
      }).catch(()=>{onStatus(file,false);return null;}).finally(()=>pending.delete(file));pending.set(file,request);return request;
    }
    async function attach(root,kind,scale=1){
      if(!root||disposed)return false;
      const fallback=root.getChildMeshes().filter(m=>!['playerShieldRing','shieldEnemyRing'].includes(m.name));
      roots.add(root);root.onDisposeObservable.add(()=>roots.delete(root));
      const container=await load(kind);
      if(!container||disposed||root.isDisposed())return false;
      const entry=container.instantiateModelsToScene(name=>'StarfallGLB_'+name,false,{doNotInstantiate:kind==='player'||kind==='boss'});
      for(const node of entry.rootNodes){node.parent=root;node.scaling.scaleInPlace(scale);node.getChildMeshes().forEach(mesh=>{mesh.isPickable=false;mesh.alwaysSelectAsActiveMesh=false;});}
      fallback.forEach(mesh=>mesh.setEnabled(false));root.metadata={...(root.metadata||{}),starfallGLB:kind};
      return true;
    }
    function clearDecor(){while(decor.length)decor.pop().dispose();}
    // Modelled on the two aft reactor outlets of the Sunskipper GLB.
    function thrusters(root,scale){
      const blue=new B.StandardMaterial('Ion exhaust sheath',scene);
      blue.disableLighting=true;blue.emissiveColor=B.Color3.FromHexString('#2066ff');blue.alpha=.52;blue.alphaMode=B.Engine.ALPHA_ADD;
      const white=new B.StandardMaterial('Ion exhaust core',scene);
      white.disableLighting=true;white.emissiveColor=B.Color3.FromHexString('#92edff');white.alpha=.93;
      const mount=new B.TransformNode('Sunskipper exhaust',scene);mount.parent=root;
      mount.position.set(0,0,-1.89*scale);mount.scaling.setAll(scale);
      for(const [radius,length,mat] of [[.285,2.45,blue],[.138,1.77,white]]){
        const pair=[-.69,.69].map(x=>{
          const jet=B.MeshBuilder.CreateCylinder('Ion jet',{diameterTop:0,diameterBottom:radius*2,height:length,tessellation:10},scene);
          jet.position.set(x,0,-length*.5);jet.rotation.x=-Math.PI/2;jet.material=mat;return jet;
        });
        const mesh=B.Mesh.MergeMeshes(pair,true);mesh.parent=mount;mesh.isPickable=false;
      }
      return mount;
    }
    // Keep the flight envelope clear. These broken transit arches and the
    // outer belt are scenery, never objectives or invisible collision walls.
    // One vertex-coloured mesh per arch, including its seams and guide lights.
    function arch(index,variant){
      const positions=[],indices=[],colors=[];
      const blue=[.08,.87,1],amber=[1,.53,.09],light=[blue,amber,[.44,1,.75]][index%3];
      function panel(a,b,inner,outer,front,back,color,lit=false){
        const base=positions.length/3;
        for(const z of [front,back])for(const [angle,r] of [[a,inner],[b,inner],[b,outer],[a,outer]]){
          positions.push(Math.cos(angle)*r,Math.sin(angle)*r,z);
          const k=lit?1:(z===back?.32:r===inner?.69:1)*(.85+.15*Math.sin(angle));
          colors.push(color[0]*k,color[1]*k,color[2]*k,1);
        }
        for(const [i,j,k,l] of [[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]])
          indices.push(base+i,base+j,base+k,base+i,base+k,base+l);
      }
      for(let i=0;i<48;i++){
        if((i+variant*3)%12<2 || (variant && i>8&&i<20))continue;
        const a=i*Math.PI/24,b=a+Math.PI/24-.006;
        const rib=i%4===0;
        panel(a,b,16,18.3,-1,1.7,[.105,.16,.235]);
        panel(a+.004,b-.004,16.46,18,-1.14,-1,[.38,.47,.57]);
        panel(a,b,16.04,16.20,-1.23,-1,light,true);
        panel(a,b,16.02,16.16,.92,1.12,light,true);
        if(rib){
          panel(a,b,15.6,19.2,-1.33,2.2,[.14,.2,.28]);
          for(let j=0;j<3;j++)panel(a+.026,b-.026,16.4+j*.43,16.57+j*.43,-1.36,-1.33,amber,true);
        }else{
          panel(a+.018,b-.018,17.12,17.7,-1.17,-1.14,[.055,.09,.14]);
          for(let j=0;j<4;j++)panel(a+.023+j*.019,a+.032+j*.019,17.28,17.43,-1.2,-1.17,light,true);
        }
      }
      const mesh=new B.Mesh('Transit arch '+variant,scene),data=new B.VertexData();
      Object.assign(data,{positions,indices,colors});data.applyToMesh(mesh);
      mesh.material=alloy;mesh.isPickable=false;mesh.position.y=.6;
      // Keep the dark structural panels out of the reactor bloom pass.
      if(glow){
        glow.addExcludedMesh(mesh);
        mesh.onDisposeObservable.add(()=>glow.removeExcludedMesh(mesh));
      }
      mesh.rotation.z=index*.7+variant*.42;return mesh;
    }
    const alloy=new B.StandardMaterial('Transit panels',scene);
    alloy.disableLighting=true;alloy.emissiveColor=B.Color3.White();alloy.backFaceCulling=false;
    // Stream particles in world coordinates. Perspective makes nearby flecks
    // accelerate past the camera. Reuse the same vertex buffer throughout.
    const count=quality.compact?88:172;
    const trails=B.MeshBuilder.CreateLineSystem('Flight dust',{
      lines:Array.from({length:count},()=>[B.Vector3.Zero(),B.Vector3.One()]),updatable:true
    },scene);
    trails.color=new B.Color3(.72,.91,1);trails.alpha=.72;
    trails.alwaysSelectAsActiveMesh=true;trails.isPickable=false;
    const points=new Float32Array(count*6);
    let distance=0;
    // Three split, pitted silhouettes share one object-space stone shader.
    // The grain travels with each rock. Only the outer scenery uses this
    // subdued material so incoming collision hazards remain distinct.
    const stone=new B.ShaderMaterial('Belt mineral',scene,{
      vertexSource:`precision highp float;
        attribute vec3 position,normal;
        uniform mat4 world,worldViewProjection;
        uniform vec3 eye;
        varying vec3 p,n,v;
        void main(){
          p=position;n=mat3(world)*normal;v=eye-(world*vec4(position,1.)).xyz;
          gl_Position=worldViewProjection*vec4(position,1.);
        }`,
      fragmentSource:`precision highp float;
        varying vec3 p,n,v;
        uniform vec3 mineral;
        float hash(vec3 q){q=fract(q*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
        float grain(vec3 q){
          vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
          vec3 x=vec3(1.,0.,0.),y=x.zxy,z=x.yzx;
          return mix(mix(mix(hash(i),hash(i+x),f.x),mix(hash(i+y),hash(i+x+y),f.x),f.y),
                     mix(mix(hash(i+z),hash(i+x+z),f.x),mix(hash(i+y+z),hash(i+x+y+z),f.x),f.y),f.z);
        }
        void main(){
          vec3 N=normalize(n),V=normalize(v);
          float broad=grain(p*4.2),detail=grain(p*19.+broad*2.);
          float grit=grain(p*62.+detail);
          float ridge=abs(broad+.25*detail+.08*grit-.66);
          float vein=1.-smoothstep(.0,.025,ridge);
          float sun=max(0.,dot(N,normalize(vec3(-.52,.78,-.35))));
          float rim=pow(1.-abs(dot(N,V)),3.);
          vec3 rock=mix(vec3(.022,.032,.07),mineral,.22+.78*sun);
          rock*=.25+.5*broad+.49*detail+.28*grit;
          float seam=(1.-smoothstep(.004,.062,ridge))*smoothstep(.38,.69,detail);
          rock+=vec3(1.,.18,.027)*seam*(.56+1.7*vein)+mineral*vein*(.05+.18*sun)+vec3(.12,.34,.52)*rim;
          gl_FragColor=vec4(rock,1.);
        }`
    },{attributes:['position','normal'],uniforms:['world','worldViewProjection','eye','mineral']});
    const shapes=[];
    function beltRock(i){
      const variant=i%3;
      if(!shapes[variant]){
        const mesh=B.MeshBuilder.CreateIcoSphere('Belt template',{subdivisions:6,flat:false},scene);
        const coords=mesh.getVerticesData(B.VertexBuffer.PositionKind),normals=[];
        for(let j=0;j<coords.length;j+=3){
          const x=coords[j],y=coords[j+1],z=coords[j+2];
          const pit=Math.max(0,1-6*((x-.35)**2+(y-.22)**2+(z+.91)**2));
          const scale=.94+.12*Math.sin(4*x+variant)*Math.cos(5*y)+.085*Math.cos(6*z+2*y+variant)
            +.045*Math.sin(13*x+8*z-5*y)-.21*pit;
          coords[j]*=scale;coords[j+1]*=scale;coords[j+2]*=scale;
        }
        B.VertexData.ComputeNormals(coords,mesh.getIndices(),normals);
        mesh.setVerticesData(B.VertexBuffer.PositionKind,coords);
        mesh.setVerticesData(B.VertexBuffer.NormalKind,normals);
        mesh.material=stone;mesh.isPickable=false;mesh.setEnabled(false);shapes.push(mesh);
      }
      const rock=shapes[variant].clone('Asteroid horizon');rock.setEnabled(true);return rock;
    }
    async function theme(index){
      clearDecor();distance=0;
      const palettes=[['#ffe7c6','#78baff'],['#ffd7ae','#b1a3ee'],['#fae0ff','#8ee0fb'],
        ['#ffe0ab','#a3bedf'],['#e0ffef','#8acfff'],['#ffd4bc','#a3bedf']];
      const [sun,edge]=palettes[index%palettes.length];
      key.diffuse=B.Color3.FromHexString(sun);rim.diffuse=B.Color3.FromHexString(edge);
      trails.setEnabled(false);
      for(let i=0;i<2;i++){
        const gate=arch(index,i);
        gate.metadata={travel:{offset:64+i*208,period:416,spin:i?-.014:.012}};
        gate.position.z=gate.metadata.travel.offset;decor.push(gate);
      }
      carrierSide=index%2?-1:1;convoy(index);
      stone.setColor3('mineral',B.Color3.FromHexString(['#7093ab','#bb8765','#9272ac','#77918b'][index%4]));
      stone.setVector3('eye',scene.activeCamera.position);
      const total=quality.compact?12:18;
      for(let i=0;i<total;i++){
        const rock=beltRock(i),phase=i*2.39996+index*.75;
        const radius=2+(i*7%9)*.61,offset=7+i*248/total;
        rock.metadata={travel:{offset,period:248,spin:.06*Math.cos(phase)}};
        rock.scaling.set(radius*1.12,radius*.84,radius);
        rock.rotation.set(phase*.37,phase*.61,phase*.19);
        rock.position.set((i%2?1:-1)*(16+radius+7*(1+Math.cos(phase))),Math.sin(phase)*13,offset);
        // Some rocks pass overhead or beneath the ship, visible even in portrait.
        if(i%4===2)rock.position.set(7*Math.sin(phase),(i%8===2?1:-1)*(12+radius),offset);
        decor.push(rock);
      }
    }
    function update(dt,state){
      trails.setEnabled(!quality.reducedMotion&&state.status==='playing');
      if(state.status!=='playing'||quality.reducedMotion)return;
      stone.setVector3('eye',scene.activeCamera.position);
      const boosting=state.input.boost&&state.boostEnergy>2;
      const speed=(30+state.levelIndex*.65)*(boosting?1.75:1)*(state.slowMo>0?.65:1);
      distance+=speed*dt;formation(distance/30);
      for(const root of decor){
        const travel=root.metadata?.travel;if(!travel)continue;
        const {offset,period,spin}=travel;
        root.position.z=(offset+32+period-distance%period)%period-32;
        root.rotation.z+=spin*dt;
        if(root.name==='Asteroid horizon')root.rotation.y+=dt*.09;
      }
      for(let i=0;i<count;i++){
        const j=i*6,z=(i*47%113+113-distance%113)%113-19;
        points[j]=points[j+3]=Math.sin(i*91.71)*(5+i%29);
        points[j+1]=points[j+4]=Math.cos(i*13.63)*(4+i%15);
        points[j+2]=z;points[j+5]=z+(boosting?4.1:.63)*(1+i%4*.19);
      }
      trails.updateVerticesData(B.VertexBuffer.PositionKind,points,false,false);
    }
    function dispose(){if(disposed)return;disposed=true;clearDecor();trails.dispose();alloy.dispose();shapes.forEach(m=>m.dispose());stone.dispose();corona.dispose();finishes.forEach(m=>m.dispose());glow?.dispose();containers.forEach(c=>c.dispose());containers.clear();key.dispose();rim.dispose();roots.clear();}
    scene.onDisposeObservable.add(dispose);
    return {attach,thrusters,theme,update,dispose,containers,pending,roots,quality,load};
  }
  window.Starfall3D=Object.freeze({create,FILES});
})();
