window.BayWetFilm=function(pc,app,group,camera,compact,layer,vehicles){
  const feed=new pc.Entity('Wet road camera');group.addChild(feed);
  const buffer=new pc.Texture(app.graphicsDevice,{width:compact?288:640,height:compact?160:360,mipmaps:false,format:pc.PIXELFORMAT_RGBA8});
  const target=new pc.RenderTarget({colorBuffer:buffer,depth:true});
  feed.addComponent('camera',{priority:-22,nearClip:.14,farClip:234,layers:[layer.id],
    clearColor:new pc.Color(.04,.073,.14),renderTarget:target,aspectRatioMode:pc.ASPECT_MANUAL});
  const film=new pc.ShaderMaterial({
    uniqueName:'BayRoadReflection26',attributes:{vertex_position:pc.SEMANTIC_POSITION},
    vertexGLSL:`
      attribute vec3 vertex_position;
      uniform mat4 matrix_model;
      uniform mat4 matrix_viewProjection;
      varying vec4 clip;
      varying vec3 street;
      void main(){
        vec4 p=matrix_model*vec4(vertex_position,1.);
        street=vec3(vertex_position.x,vertex_position.y,p.z);
        clip=matrix_viewProjection*p;
        gl_Position=clip;
      }`,
    fragmentGLSL:`
      uniform sampler2D reflected;
      uniform float tide;
      uniform float saturation;
      uniform vec2 roadOrigin;
      varying vec4 clip;
      varying vec3 street;
      float rand(vec2 v){
        vec3 a=fract(v.xyx*vec3(.1093,.113,.101));
        a+=dot(a,a.yzx+31.1);
        return fract((a.x+a.y)*a.z);
      }
      void main(){
        vec2 uv=.5+.5*clip.xy/clip.w;
        uv.y=1.-uv.y;
        bool sea=street.y<0.;
        vec2 p=street.xz+roadOrigin;
        // A sloped ribbon encodes the distance across each gutter. Grates repeat at eight metres.
        if(street.y>.023){
          float side=clamp((street.y-.027)/.014,0.,1.);
          float run=mod(8.-p.y-1.+4.,8.)-4.;
          float flow=abs(run)+tide*(.78+1.25*saturation);
          float strand=sin(side*44.+sin(flow*5.)*.92+sin(flow*9.+side*5.));
          float foam=pow(max(0.,strand),8.)*(.34+.66*smoothstep(.0,.78,sin(flow*14.)));
          float edge=smoothstep(.07,.4,side)*(1.-smoothstep(.87,1.,side));
          float drain=smoothstep(.46,.92,abs(run));
          vec3 gleam=texture2D(reflected,uv+vec2(.0,strand*.008)).rgb;
          gl_FragColor=vec4(gleam*.63+vec3(.075,.151,.217)+vec3(.4,.58,.69)*foam,
            saturation*edge*drain*(.37+.55*foam));
          return;
        }
        float grain=rand(floor(p*70.));
        float row=rand(vec2(floor(p.y*26.),2.))-.5;
        float ripple=sin(p.y*12.+sin(p.x*3.1)+tide*2.);
        float basin=.45+.22*sin(3.7*p.x+sin(1.7*p.y))+.18*cos(6.1*p.x+.67*p.y)+.1*sin(2.8*p.y-p.x)+.05*grain;
        float pool=smoothstep(.68-.4*saturation,.78-.4*saturation,basin);
        vec2 cell=p*2.2;
        float phase=fract(rand(floor(cell))+tide*1.65);
        vec2 local=fract(cell)-.5;
        float ring=sin(86.*(length(local)-phase*.44))*exp(-42.*abs(length(local)-phase*.44))*(1.-phase);
        if(sea){
          vec2 wave=vec2(sin(dot(p,vec2(.48,.21))-2.27*tide),cos(dot(p,vec2(-.29,.89))-3.05*tide));
          uv+=wave*(.013+.009*saturation);
          ripple+=.45*sin(dot(p,vec2(3.1,2.8))+wave.x+4.*tide);
        }
        float rough=sea?.026:mix(.024,.002,pool);
        if(!sea)uv+=local*.045*ring*pool*saturation;
        uv+=vec2(.39*row,(grain-.5)+.55*row+(sea?ripple:0.))*rough;
        vec2 dy=vec2(0.,rough*.86);
        vec3 c=texture2D(reflected,uv).rgb*.4;
        c+=.2*(texture2D(reflected,uv-dy).rgb+texture2D(reflected,uv+dy).rgb);
        c+=.1*(texture2D(reflected,uv-dy*2.).rgb+texture2D(reflected,uv+dy*2.).rgb);

        float shine=smoothstep(.21,.81,max(c.r,max(c.g,c.b)));
        float alpha=sea?.83:clamp((.08+.41*pool+.33*shine+.08*grain)*saturation,.0,.84);
        // Stretch bright signs along wet aggregate, preserving dark gaps between lights.
        vec2 streak=vec2(row*.004,(.013+.011*grain)*(1.-.55*pool));
        vec3 glint=max(texture2D(reflected,uv+streak).rgb,texture2D(reflected,uv-streak).rgb);
        float grazing=pow(clamp(1.-abs(2.*uv.y-1.),0.,1.),2.);
        vec3 bloom=max(glint-.46,vec3(0.))*(.22+.44*grazing);
        vec3 reflectedLight=c*(.83+.36*grain+.17*shine)+bloom;
        alpha+=sea?0.:saturation*(.08*grazing+.09*length(bloom));
        gl_FragColor=vec4(reflectedLight+vec3(.012,.022,.036),min(.88,alpha));
      }`
  });
  film.setParameter('reflected',buffer);film.setParameter('tide',0);
  film.blendType=pc.BLEND_NORMAL;film.depthWrite=false;film.cull=pc.CULLFACE_NONE;
  app.on('prerender',()=>{
    if(!group.enabled||!feed.enabled)return;
    const p=camera.getPosition(),f=camera.forward;
    feed.setPosition(p.x,-p.y,p.z);
    feed.lookAt(p.x+f.x,-p.y-f.y,p.z+f.z);
    feed.camera.fov=camera.camera.fov;
    feed.camera.aspectRatio=app.graphicsDevice.width/app.graphicsDevice.height;
  });
  // Share exterior geometry with the mirror. Never feed the cockpit monitor back into itself.
  const reflected=new Set(),bodies=new WeakMap();
  function syncCars(active){
    if(!vehicles)return;
    const visible=new Set();
    if(active)for(const car of vehicles()){
      const model=car.importedModel;
      if(!model||!car.enabled||Math.abs(car.getLocalPosition().z)>64)continue;
      let meshes=bodies.get(model);
      if(!meshes){
        meshes=model.findComponents('render').filter(r=>{
          for(let e=r.entity;e&&e!==model;e=e.parent)if(e===model.touring)return false;
          return !/monitor|pilot|glass panel/i.test(r.entity.name);
        });
        bodies.set(model,meshes);
      }
      for(const render of meshes){
        if(!render.enabled||!render.entity.enabled)continue;
        visible.add(render);
        if(!reflected.has(render)){
          if(!render.layers.includes(layer.id))render.layers=[...render.layers,layer.id];
          reflected.add(render);
        }
      }
    }
    for(const render of reflected)if(!visible.has(render)){
      if(render.entity?.render===render)render.layers=render.layers.filter(id=>id!==layer.id);
      reflected.delete(render);
    }
  }
  const origin=new Float32Array(2);
  let wet=0,age=0;
  function update(s,dt,amount=1){
    const target=Math.max(0,Math.min(1,amount));
    wet=dt>0?wet+(target-wet)*(1-Math.exp(-dt*(target>wet?1.7:.32))):target;
    age+=dt||0;
    syncCars(wet>.008);
    origin[0]=0;origin[1]=-s;
    film.setParameter('roadOrigin',origin);
    film.setParameter('tide',age);
    film.setParameter('saturation',wet);
    return wet;
  }
  update(0,0,0);
  return {film,feed,update,syncCars};
};
// First Green: eight recycled blocks follow the existing route centreline.
window.VeyraDistricts=function(pc,app,root,camera,quality,route,atlas,vehicles){
  const group=new pc.Entity('Veyra Bay waterfront');
  root.addChild(group);
  const {line,geometry,slope,bandDrain}=window.RacerTour;
  const scale=window.RacerDriving.DISTANCE_SCALE;
  const compact=quality.compact;
  const layer=new pc.Layer({name:'Veyra lights'});
  app.scene.layers.push(layer);
  const lightLayers=[pc.LAYERID_WORLD,layer.id];
  const street=window.VeyraStreet(pc,app,group,route,quality,lightLayers,vehicles);
  const neon=['ff7938','ff378a','ffc27c','5bcfff','46f4e4'];
  const names=['BAYLINE','NIGHT MARKET','ORBIT CINEMA','AZURE','MERIDIAN','PORT  28','SKYLINE','MARINA'];
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
  const ctx=canvas.getContext('2d');
  ctx.drawImage(atlas.getSource(),0,0);
  names.forEach((text,i)=>{
    const x=512+256*(i%2);
    const c=['#ff9144','#ffa951','#ff2791','#21edff','#ffbd52','#64faff','#ff4570','#35e5ef'][i];
    ctx.save();ctx.translate(x,512+(i>>1)*88);ctx.scale(1,88/124);ctx.fillStyle='#0a1423';ctx.fillRect(0,0,256,124);
    ctx.shadowBlur=10;ctx.shadowColor=c;ctx.strokeStyle=c;ctx.lineWidth=3;
    ctx.strokeRect(6,6,244,111);ctx.strokeRect(11,11,234,101);
    ctx.fillStyle=c;ctx.textAlign='center';ctx.font='bold italic 34px Arial';
    ctx.fillText(text,128,71,218);ctx.font='bold 12px Arial';ctx.fillStyle='#fff4da';
    ctx.fillText('V E Y R A    /    B A Y',128,94);
    ctx.fillRect(102,25,52,2);ctx.restore();
  });
  // Warm interior bays with pendants, transoms and stocked shelves.
  ctx.save();ctx.translate(512,350);
  for(let j=0;j<8;j++){
    const x=j*64;
    const light=ctx.createLinearGradient(0,515,0,655);
    light.addColorStop(0,'#643332');light.addColorStop(.36,j%3?'#ffbc5a':'#ef7945');
    light.addColorStop(1,'#442328');ctx.fillStyle=light;ctx.fillRect(x,515,64,140);
    ctx.fillStyle='#49313a';ctx.fillRect(x,515,4,140);ctx.fillRect(x,542,64,5);
    ctx.fillRect(x+31,515,2,50);ctx.fillStyle='#fff3b1';ctx.fillRect(x+19,565,26,5);
    for(let y=595;y<645;y+=17){
      ctx.fillStyle='#371e28';ctx.fillRect(x,y,64,3);
      for(let k=0;k<6;k++){
        ctx.fillStyle=['#9e4b20','#593434','#b57443','#ffe2a0'][(k+j+y)%4];
        ctx.fillRect(x+6+k*9,y-6-(k*j)%6,6,6+(k*j)%6);
      }
    }
  }
  ctx.restore();
  const tex=new pc.Texture(app.graphicsDevice,{width:1024,height:1024,mipmaps:true});
  tex.setSource(canvas);
  const masonry=new pc.StandardMaterial();
  masonry.useLighting=false;masonry.emissiveVertexColor=true;masonry.emissive.set(1,1,1);
  masonry.diffuse.set(0,0,0);masonry.emissiveMap=tex;masonry.cull=pc.CULLFACE_NONE;masonry.update();
  // Only the district meshes and Blender landmarks enter the mirrored view.
  const wetRoad=window.BayWetFilm(pc,app,group,camera,compact,layer,vehicles),film=wetRoad.film;
  const blocks=[];
  function batch(name,material,layers){
    const entity=new pc.Entity(name),mesh=new pc.Mesh(app.graphicsDevice);
    const g=geometry(true);g.box(0,-20,0,1,1,1,'ffffff');g.upload(mesh);
    const mi=new pc.MeshInstance(mesh,material);mi.cull=false;
    entity.addComponent('render',{meshInstances:[mi],castShadows:false,layers});
    group.addChild(entity);
    return {entity,fill(data){mesh.clear(true,false);data.upload(mesh)}};
  }
  for(let i=0;i<8;i++)blocks.push({city:batch('Veyra architecture',masonry,lightLayers),water:batch('Rain and bay',film,[pc.LAYERID_WORLD])});
  // One facade per frontage. The windows sit behind a projecting fascia and canopy.
  function shop(g,x,z,side,id,accent){
    const X=d=>x+side*d;
    const wall=(d,w,y,h,c,tile)=>{
      const a=X(d),b=z+side*w/2,e=z-side*w/2;
      g.quad([a,y,e],[a,y,b],[a,y+h,b],[a,y+h,e],c,c,tile);
    };
    g.box(X(.28),0,z,1,5.7,12.7,'151d2b');
    g.box(X(1.9),.22,z,3.1,5.18,12.68,'273246');
    for(const q of [-1,1])for(let j=0;j<4;j++){
      g.box(X(.21+j*.8),1.19,z+q*6.39,.61,1.94,.06,j%2?'995242':'ce8348');
      g.box(X(.21+j*.8),4.28,z+q*6.39,.59,.11,.06,accent);
    }
    wall(-.26,12.4,.39,3.15,id===3?'89bcee':'fff3e7',[515,867,1020,999]);
    for(const dir of [-1,1]){
      const end=z+dir*6.4;
      const loc=X(-.56);
      g.quad([loc-1,.24,end],[loc+1,.24,end],[loc+1,3.38,end],[loc-1,3.38,end],'d89266','ffd79d',[516,866,643,996]);
      for(let j=0;j<3;j++){
        const dz=z+dir*(2.45+1.12*j);
        g.box(X(-1.29),3.12,dz,.038,.55,.038,'181826');
        g.cone(X(-1.29),2.58,dz,.13,.18,'ff5426',8,.279);
        g.cone(X(-1.29),2.76,dz,.28,.32,'ffaf51',8,.228);
        g.cone(X(-1.29),3.08,dz,.23,.12,'fb5812',8,.11);
      }
    }
    if(id===1||id===6){
      for(let j=-8;j<=8;j++){
        const dx=X(-.47),dz=z+.71*j;
        g.quad([dx,3.48,dz],[dx,3.48,dz+.71],[X(-1.68),3.08,dz+.71],[X(-1.68),3.08,dz],j%2?'d73f28':'783028');
      }
    }
    for(let j=-5;j<=5;j++){
      g.box(X(-.31),.34,z+j*1.15,.16,3.28,.093,'485364');
      if(j%2===0)g.box(X(-.44),2.64,z+j*1.15,.09,.61,.19,id%2?'ffab49':'68edff');
    }
    for(const [y,c] of [[.29,'677685'],[3.45,'182035'],[3.74,accent],[5.91,accent]]){
      g.box(X(-.46),y,z,1.28,c===accent?.087:.31,12.8,c);
    }
    for(let j=-7;j<=7;j++)g.box(X(-.99),3.38,z+j*.8,.1,.063,.18,'ffe1a0');
    const u=512+(id%2)*256,v=512+(id>>1)*88;
    wall(-.41,6.8,3.85,2.01,'ffffff',[u+2,v+2,u+253,v+85]);
    const a=X(-1.22),b=z+5.9;
    g.box(a,3.62,b,2.41,1.35,.16,'151924');
    g.quad([a-1.16,3.7,b+.1],[a+1.16,3.7,b+.1],[a+1.16,4.88,b+.1],[a-1.16,4.88,b+.1],'ffffff','ffffff',[u+2,v+2,u+253,v+85]);
    if(id===2||id===3)for(let j=0;j<4;j++){
      g.box(X(-.31),5.93,z+3+j*.4,.14,3.2+j*1.35,.16,j%2?accent:'48efff');
    }
  }
  function palm(g,x,z,h){
    g.box(x,.08,z,1.74,.55,1.77,'595960');
    g.box(x,.62,z,1.8,.08,1.84,'a7825b');
    g.cone(x,.7,z,.66,.57,'1d563f',9,.48);
    g.cone(x,.71,z,.205,h-.72,'996240',8,.107);
    for(let j=0;j<11;j++){
      const a=j*2.4,dx=Math.cos(a),dz=Math.sin(a);
      const leaf=(t,side)=>[x+dx*t-dz*side,h+1.8*t-.96*t*t+j%3*.21,z+dz*t+dx*side];
      for(let k=0;k<4;k++){
        const a=k*.54,b=a+.54,w=.29*Math.sin(k*Math.PI/4),v=.29*Math.sin((k+1)*Math.PI/4);
        g.quad(leaf(a,-w),leaf(a,w),leaf(b,v),leaf(b,-v),j%2?'1c4b43':'196457',k===3?'0e3033':'418074');
      }
    }
  }
  function build(b,j){
    const g=geometry(true),water=geometry(),start=j*48;
    const pos=k=>line(route,start+k);
    const sector=k=>{const m=(start+k)*scale;return m<300?0:m<650?1:m<1000?2:m<1350?3:4};
    const band=(k,a,d,y,c,mesh=g)=>{
      const x=pos(k),X=pos(k+2);
      mesh.quad([x+a,y,-k],[x+d,y,-k],[X+d,y,-k-2],[X+a,y,-k-2],c);
    };
    for(let k=0;k<48;k+=2){
      const district=sector(k),x=pos(k),z=-k;
      band(k,-6.4,6.4,.007,'ffffff',water);
      for(const side of [-1,1])if(side<0||district<2)bandDrain(water,x,pos(k+2),k,side);
      if(district>=2)band(k,7.15,82,-.035,'ffffff',water);
      for(const side of [-1,1]){
        const a=x+side*7.35;
        if(side===-1||district<2){
          band(k,side*7,side*19,.07,k%6?'32394a':'3b4653');
          window.RacerTour.promenade(g,x,pos(k+2),z,side,start+k,.07);
          band(k,side*7.22,side*7.37,.087,'a4b1b3');
          band(k,side*8.1,side*8.16,.089,'edbc75');
        }
        if(k%4===0){
          g.box(a,.18,z,.09,1.22,.11,'7f8b98');
          g.beam(a,.41,a,1.23,z,.045,'ffffff');
          for(let h of [.89,1.28]){
            const e=pos(k+4)+side*7.35;
            g.quad([a,h,z],[e,h,z-4],[e,h+.046,z-4],[a,h+.046,z],'7e8998');
          }
        }
        if(k%16===0&&!street.tube((start+k)*scale)&&!street.stand((start+k)*scale)){
          const pole=x+side*7.8;
          g.box(pole,0,z,.125,6.45,.135,'38495b');
          g.beam(pole,5.48,pole-side*1.29,6.57,z,.127,'708394');
          g.box(pole-side*1.45,6.53,z,1.01,.135,.39,'fff1c2');
          g.box(pole,.35,z,.2,1.27,.21,neon[district]);
        }
      }
    }
    for(let k=8;k<48;k+=16){
      if(street.tube((start+k)*scale))continue;
      const district=sector(k),z=-k,x=pos(k),n=j*3+(k-8)/16;
      for(const side of [-1,1]){
        const id=Math.abs(13*n+side*7),light=neon[district];
        const tower=(d,h,w,l,c)=>{
          const X=x+d*side;
          window.RacerCityArt.tower(g,X,z,side,h,w,l,c,null);
          const rear=z-l*.5;
          g.quad([X-w/2,0,rear],[X+w/2,0,rear],[X+w/2,h,rear],[X-w/2,h,rear],'677892','99abc2',[3,518,506,1017]);
          if(h>32){
            const crown=id%3===0?'e5a750':id%3===1?'63cee3':'ef5587';
            g.box(X,h+1.3,z,w*.58,.19,l*.61,crown);
            if(id%4===1){
              g.box(X,h,z,.28,8,.28,'718cb6');
              g.box(X,h+8,z,.44,.42,.44,'ff505a');
            }
            g.box(X-side*(w*.5+.03),h*.42,z+l*.37,.13,h*.58,.18,crown);
          }
        };
        const waterSide=side===1&&district>=2;
        const far=waterSide?76:42;
        if(!waterSide||id%3===1)tower(far,waterSide?13+id*13%44:33+id*17%62,13,15,id%3?'50baca':'df438e');
        if(!compact&&(!waterSide||id%3===0))tower(far+21,48+id*31%59,15,18,'ffd8a1');
        if(side<0&&Math.abs((start+k)*scale-711)<15)continue;
        if(waterSide||street.stand((start+k)*scale))continue;
        if(!(district===1&&n%3!==0)&&(district!==0||n%3===0)&&district!==3){
          palm(g,x+side*9.52,z,4.8+id%3*.58);
          for(let q of [-1,1]){
            g.box(pos(k-q*2.85)+side*9.75,.09,z+q*2.85,.71,.59,2.78,'51515a');
            for(let t=-2;t<=2;t++){
              g.cone(pos(k-q*2.85-t*.54)+side*9.75,.66,z+q*2.85+t*.54,.43,.41,'1f6243',5,.26);
              g.box(pos(k-q*2.85-t*.54)+side*9.59,1.06,z+q*2.85+t*.54,.12,.14,.18,t%2?'fa488a':'f5ab84');
            }
          }
        }
        const height=12+(id*7%24)+(district===2?28:0);
        tower(23,height,10,14,light);
        if(district===3){
          g.box(x+side*11,.1,z,2.1,1.22,9.4,'3d4759');
          g.box(x+side*11,1.32,z,2.16,.16,9.5,'efc38d');
          continue;
        }
        if(district===1||district===4||district===0&&n%3===0){
          const store=district===0?0:district===4?6+id%2:1+id%3;
          const bend=Math.max(0,(pos(k-6)-x)*side,(pos(k+6)-x)*side);
          shop(g,x+side*(12.45+bend*.66),z,side,store,store%2?'52eeff':'ff3596');
        }else{
          tower(14,height*.76,6,13,'ffbf74');
          if(district===2){
            const a=x+side*10.94;
            g.quad([a,.36,z-6.45],[a,.36,z+6.45],[a,10,z+6.45],[a,10,z-6.45],'a4663b','fff0b8',[516,865,1022,1003]);
          }
          for(let m=-2;m<=2;m++)g.box(x+side*10.89,.22,z+m*2.4,.38,height*.74,.24,'32455c');
          for(let m=1;m<5;m++)g.box(x+side*10.64,m*1.19,z,.33,.09,12.9,'ffd387');
        }
      }
    }
    if(j===16||j===19){
      g.box(pos(24),8.35,-24,120,.96,4.7,'455364');
      g.box(pos(24),9.2,-21.6,120,.12,.14,'6acaff');
      for(const q of [-1,1])g.box(pos(24)+q*9.5,0,-24,1,8.5,1.66,'6c7487');
    }
    for(const metres of [1040,1180,1310]){
      const at=metres/scale;
      if(at<start||at>=start+48)continue;
      const yaw=-Math.atan(slope(route,at));
      for(const side of [-1,1])for(let i=1;i<=8;i++)for(const d of [-1,1]){
        const off=side*(2.7+i*.24),end=at+d*(i*3.3+4);
        const A=[line(route,at)+off*Math.cos(yaw),31-i*1.22,start-at-off*Math.sin(yaw)];
        const B=[line(route,end)+side*7.58,1.24,start-end];
        const offset=(p,u)=>[p[0]+u,p[1],p[2]];
        g.quad(offset(A,-.045),offset(A,.045),offset(B,.045),offset(B,-.045),'ffd49f','ffa454');
        g.box(B[0],.06,B[2],.36,1.22,.31,'515760');
      }
    }
    street.architecture(g,start,pos);
    b.city.fill(g);b.water.fill(water);b.index=j;
  }
  const ferries=[767,1125,1430];
  const fixtures=[];
  let time=0,progress=0;
  app.assets.loadFromUrl('assets/bayline/district.glb','container',(err,asset)=>{
    if(err){console.warn('District landmarks unavailable',err);return}
    const kit=asset.resource.instantiateRenderEntity();
    function put(name,at,offset=0,y=0,angle=0,size=1){
      const part=kit.findByName(name).clone();
      part.enabled=false;group.addChild(part);
      part.setLocalScale(size,size,size);
      for(const r of part.findComponents('render')){
        r.layers=lightLayers;r.castShadows=false;
        r.meshInstances.forEach(mi=>{mi.material.cull=pc.CULLFACE_NONE;mi.material.update()});
      }
      fixtures.push({part,at:at/scale,offset,y,angle,name});
    }
    for(const m of [21,65,118,274,491,628])put('Viaduct',m,0,0,m%2?12:-9);
    for(const m of [792*scale,936*scale])put('CoastalRail',m,0,11.05);
    for(const m of [1040,1180,1310])put('SkyPylon',m);
    for(let m=734;m<1760;m+=44)if(!ferries.some(at=>Math.abs(at-m)<29))put('MarinaYacht',m,17+m%15,0,-26+(m%41),.84);
    for(const m of [1510,1668]){
      put('BayWheel',m,40,17.84,-41);
      put('WheelStand',m,40,-.16,-41);
    }
    kit.destroy();
    position(progress);
  });
  app.assets.loadFromUrl('assets/bayline/landmarks.glb','container',(err,asset)=>{
    if(err){console.warn('District landmarks unavailable',err);return}
    const kit=asset.resource.instantiateRenderEntity();
    function put(name,at,offset=0,y=0,angle=0,size=1){
      const part=kit.findByName(name).clone();
      part.enabled=false;group.addChild(part);
      part.setLocalScale(size,size,size);
      for(const r of part.findComponents('render')){
        r.layers=lightLayers;r.castShadows=false;
        r.meshInstances.forEach(mi=>{mi.material.cull=pc.CULLFACE_NONE;if(mi.material.name==='Lantern')mi.material.emissiveVertexColor=true;
          if(mi.material.name==='Ocean glass'&&name==='Exchange'){
          const glass=mi.material.clone();
          glass.opacity=.24;glass.blendType=pc.BLEND_NORMAL;glass.depthWrite=false;
          mi.material=glass;
        }
        mi.material.update()});
      }
      fixtures.push({part,at:at/scale,offset,y,angle,name});
    }

    for(let n=0;n<50;n++){
      const at=(n*16+8)*scale;
      if(at<300||at>=650||n%3===0||street.tube(at))continue;
      for(const side of [-1,1])put('Market'+((n+(side>0?1:0))%2),at,side*10.57,.1,-side*90-Math.atan(slope(route,at/scale))*180/Math.PI);
    }
    put('Exchange',711,-20.3,.01,83);
    for(const m of ferries)put('FerryHall',m,31,-.45,-74);
    put('HarbourClock',812,23,-.4,-32);
    kit.destroy();position(progress);
  });
  const lights=[];
  const shades=[[.55,.78,1],[1,.59,.26],[1,.16,.45],[.21,.76,1]].map(c=>new pc.Color(...c));

  for(let i=0;i<(compact?1:3);i++){
    const e=new pc.Entity('Street spill');
    e.addComponent('light',{type:'omni',range:13,intensity:1.8,castShadows:false});
    group.addChild(e);lights.push(e);
  }
  function position(s){
    const base=line(route,s);
    for(const {part,at,offset,y,angle,name} of fixtures){
      const z=8+s-at;
      const cart=name.startsWith('Market');
      part.enabled=z>-(cart?(compact?48:86):217)&&z<(cart?21:offset?62:35);
      if(!part.enabled)continue;
      const train=name==='CoastalRail',wheel=name==='BayWheel';
      const shift=train?Math.sin(time*.53)*30:0;
      part.setLocalPosition(line(route,at)-base+offset+shift,y,z);
      part.setLocalEulerAngles(0,angle-(offset||train?0:Math.atan(slope(route,at))*180/Math.PI),0);
      if(wheel)part.rotateLocal(0,0,time*3.7);
    }
    lights.forEach((e,i)=>{
      const index=Math.floor((s+8)/16)+i-1,at=index*16,d=at*scale;
      const side=index%2?-1:1;
      e.setLocalPosition(line(route,at)-base+side*4.55,4.77,8+s-at);
      const market=d>=300&&d<650,atrium=Math.abs(d-711)<26;
      const tone=street.tube(d)?0:atrium?1:market?(side<0?2:1):d>=1000?3:1;
      e.light.color=shades[tone];
      e.light.intensity=(atrium?3.8:market?2.7:1.9)*Math.max(0,1-Math.abs(s-at)/25);
      e.light.range=atrium?18:13;
    });
  }
  function update(s,car,slip,dt,amount){
    street.update(s,car,slip,dt);
    time+=Math.max(0,s-progress)/31;
    progress=s;position(s);
    wetRoad.update(s,dt,amount);
    const first=Math.floor(s/48)-1;
    for(let j=first;j<first+8;j++){
      const b=blocks[(j+8)%8];
      if(b.index!==j)build(b,j);
      for(const part of [b.city,b.water])part.entity.setLocalPosition(-line(route,s),0,8+s-j*48);
    }
  }
  return {update,show(value){group.enabled=value;if(!value)wetRoad.syncCars(false)}};
};
