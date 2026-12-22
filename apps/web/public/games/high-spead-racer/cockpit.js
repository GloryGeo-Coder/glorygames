/* First Green driver and cabin. All control outputs are visual only. */
function contactSolver(current){
  const vec=(...args)=>new pc.Vec3(...args);
  function aim(joint,point,target){
    const pivot=joint.getPosition(),a=point.clone().sub(pivot).normalize(),b=target.clone().sub(pivot).normalize();
    const axis=vec().cross(a,b);
    if(axis.lengthSq()<1e-9)return;
    const rotation=new pc.Quat().setFromAxisAngle(axis.normalize(),Math.acos(Math.max(-1,Math.min(1,a.dot(b))))*180/Math.PI);
    joint.setRotation(rotation.mul(joint.getRotation()));
  }
  // Solve both limb segments in the original bend plane. Reset before every
  // solve so a stationary grip cannot accumulate rotation while paused.
  function solve(l,target){
    const {a,b,c,tip}=l;
    if(!l.bind)l.bind=[a,b,c].map(n=>n.getLocalRotation().clone());
    [a,b,c].forEach((n,i)=>n.setLocalRotation(l.bind[i]));
    const A=a.getPosition().clone(),B=b.getPosition().clone(),C=c.getPosition().clone();
    const aLen=A.distance(B),bLen=B.distance(C);
    const offset=l.foot ? current().getRotation().transformVector(vec(0,-.021,-.135)) : tip.getPosition().clone().sub(C);
    // Roll the hand with its rim contact and gradually release toward the lever.
    const roll=l.roll?new pc.Quat().setFromAxisAngle(current().getRotation().transformVector(vec(0,0,1)),l.roll):null;
    const wrist=c.getRotation().clone();
    if(roll)roll.transformVector(offset,offset);
    const end=target.clone().sub(offset),direction=end.clone().sub(A);
    const distance=Math.max(.001,Math.min(direction.length(),aLen+bLen-.0001));
    direction.normalize();
    const pole=B.sub(A);
    pole.sub(direction.clone().mulScalar(pole.dot(direction))).normalize();
    const along=(aLen*aLen-bLen*bLen+distance*distance)/(2*distance);
    const elbow=A.add(direction.mulScalar(along)).add(pole.mulScalar(Math.sqrt(Math.max(0,aLen*aLen-along*along))));
    aim(a,b.getPosition(),elbow);
    aim(b,c.getPosition(),end);
    if(roll)c.setRotation(roll.mul(wrist));
    aim(c,tip.getPosition(),target);
  }
  return solve;
}
function ease(t){
  t=Math.max(0,Math.min(1,t));
  return t*t*(3-2*t);
}
window.AstrionCabin=function(app,camera,state,car,bay,driver,selection,quality={}){
  const button=document.getElementById('cabinCamera');
  const vec=(...args)=>new pc.Vec3(...args);
  const world=(node,...p)=>node.getWorldTransform().transformPoint(vec(...p));
  let mode=0, model, rig, parts={}, limbs=[], priorGear=1, shift=0, wheel=0;
  let rain,mirror,brake=0,reach=0,last=1,sweep=0;
  const views=['Chase','Driver','Passenger','Pedals'];
  const current=()=>car.importedModel?.touring||car.importedModel;
  const active=()=> ['running','countdown','paused'].includes(state.mode);
  function change(){
    if(!active()||!parts.Steering||state.mode==='paused')return;
    mode=(mode+1)%views.length;
    button.textContent='◉  '+views[mode]+'  ·  C';
    if(!mode)camera.camera.fov=58;
  }
  button.addEventListener('click',e=>{e.stopPropagation();change();button.blur()});
  window.addEventListener('keydown',e=>{if(e.code==='KeyC'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)change()});
  function mount(){
    rain?.(false,0,0);rain=null;
    mirror=null;
    model=current();
    mode=0;parts={};rig=null;limbs=[];wheel=0;shift=0;priorGear=last=1;brake=reach=sweep=0;
    camera.camera.nearClip=.1;
    button.textContent='◉  Chase  ·  C';
    if(!model)return;
    model.forEach(n=>{parts[n.name]=n});
    if(!parts.Steering)return;
    trimCabin(app,model);
    parts.Steering.setLocalPosition(-.46,.898,-.229);
    const lamp=new pc.Entity('Cabin bounce');
    lamp.addComponent('light',{type:'omni',color:new pc.Color(1,.72,.5),intensity:.78,range:1.66});
    model.addChild(lamp);lamp.setLocalPosition(.14,1.36,-.12);
  }
  function rearView(){
    const feed=new pc.Entity('Astrion rear camera');
    const tex=new pc.Texture(app.graphicsDevice,{width:quality.compact?288:512,height:quality.compact?88:152,mipmaps:false,format:pc.PIXELFORMAT_RGBA8});
    const target=new pc.RenderTarget({colorBuffer:tex,depth:true});
    feed.addComponent('camera',{priority:-10,fov:38,nearClip:.12,farClip:quality.compact?88:155,renderTarget:target});
    model.addChild(feed);
    feed.setLocalPosition(0,1.35,2.57);feed.setLocalEulerAngles(-4,180,0);
    // One rear render target, three horizontally flipped crops.
    const surfaces=[];
    function pane(name,x,y,z,w,h,yaw,u,v){
      const panel=new pc.Entity(name);
      model.addChild(panel);panel.addComponent('render',{type:'plane',castShadows:false});
      panel.setLocalPosition(x,y,z);panel.setLocalScale(w,1,h);
      panel.setLocalEulerAngles(90,yaw,0);
      const finish=new pc.StandardMaterial();
      finish.useLighting=false;finish.diffuse.set(0,0,0);finish.emissive.set(.94,.97,1);
      finish.emissiveMap=tex;finish.emissiveMapTiling.set(-u,-.63);
      finish.emissiveMapOffset.set(v,.795);finish.update();
      panel.render.meshInstances[0].material=finish;
      surfaces.push(panel);model.once('destroy',()=>finish.destroy());
    }
    pane('Rear monitor',0,1.43,-.409,.29,.081,0,.63,.815);
    const touring=!!model.profile;
    for(const side of [-1,1]){
      if(!touring&&side===1)continue;
      pane(side<0?'Left mirror':'Right mirror',side*1.14,1.14,touring?-.534:-.542,
        touring?.207:.183,touring?.099:.081,0,.388,side<0?1:.388);
    }
    model.once('destroy',()=>{target.destroy();tex.destroy()});
    return {feed,surfaces};
  }
  function seat(){
    const body=driver(),asset=bay.actor(body);
    if(!asset)return;
    const track=asset.animations.find(a=>a.resource?.name==='DrivingFit')?.resource;
    if(!track)return;
    rig=asset.instantiateRenderEntity();
    model.addChild(rig);
    window.BayStreet?.illuminate(rig);
    rig.name='Astrion pilot';
    rig.findByName('SeatFit').enabled=false;
    rig.setLocalEulerAngles(0,180,0);
    const female=body==='female';
    if(female)parts.Webbing?.setLocalScale(1,.946,.94);
    rig.setLocalPosition(-.46,female?-.339:-.391,female ? .204 : .24);
    rig.addComponent('anim',{activate:true});
    rig.anim.assignAnimation('DrivingFit',track);
    const bone=n=>rig.findByName(n);
    rig.curl=[];
    for(let i=1;i<=4;i++)for(const side of ['L','R'])for(const end of ['', 'Tip']){
      const joint=bone('Digit'+i+side+end);
      if(joint)rig.curl.push({joint,side,end});
    }
    for(const [side,sign] of [['L',-1],['R',1]]){
      limbs.push({a:bone('Arm'+side),b:bone('Forearm'+side),c:bone('Hand'+side),tip:bone('Digit2'+side),sign});
      limbs.push({a:bone('Thigh'+side),b:bone('Shin'+side),c:bone('Foot'+side),tip:bone('Toe'+side),sign,foot:true});
    }
  }
  const solve=contactSolver(()=>model);
  app.on('prerender',()=>{
    if(!active()||!rig||model!==current()||rig.anim.baseLayer.activeState!=='DrivingFit')return;
    for(const f of rig.curl){
      f.base??=f.joint.getLocalRotation().clone();
      const release=f.side==='R'?.56*Math.sin(Math.PI*reach):0;
      f.joint.setLocalRotation(f.base.clone().mul(new pc.Quat().setFromEulerAngles((f.end?17:8)-release*55,0,0)));
    }
    for(const l of limbs){
      if(!l.foot){
        const grip=world(parts.Steering,.181*l.sign,0,.008);
        if(l.sign>0 && reach>0 && parts.Selector){
          grip.lerp(grip,world(parts.Selector,0,.12,.036),reach);
          grip.y+=.065*Math.sin(Math.PI*reach);
        }
        l.roll=wheel*(l.sign>0?1-reach:1);
        solve(l,grip);
      }else{
        const pad=n=>world(n,0,-.177,.217);
        const toe=l.sign<0?pad(parts.Clutch):vec().lerp(pad(parts.Throttle),pad(parts.Brake),brake);
        if(l.sign>0){
          const lift=Math.sin(Math.PI*brake);
          toe.y+=.031*lift;
          toe.add(model.getRotation().transformVector(vec(0,0,.048*lift)));
        }
        solve(l,toe);
      }
    }
  });
  return function update(dt){
    const shell=car.importedModel;
    if(active()&&shell&&!shell.touring&&!shell.findByName('Steering')){
      shell.exterior??=shell.findComponents('render').filter(r=>!/^Wheel/.test(r.entity.name));
      window.Touring?.install(shell,selection());
    }
    if(model!==current())mount();
    if(shell?.touring){
      const inside=active()&&!!mode;
      if(shell.inside!==inside){
        shell.inside=inside;model.profile.enabled=inside;
        const scale=model.getLocalScale().x;
        model.setLocalScale(scale,inside?scale:scale*.87,scale);
        for(const r of shell.exterior)r.enabled=!inside;
        for(const n of ['Trim','DriverDoor','Headliner','Wiper0','Wiper1'])parts[n].enabled=inside;
      }
    }
    const visible=active()&&!!parts.Steering;
    if(visible&&(mode===1||mode===2)&&!mirror&&parts.MirrorGlass)mirror=rearView();
    if(mirror){
      const show=visible&&(mode===1||mode===2);
      mirror.feed.enabled=show;
      for(const surface of mirror.surfaces)surface.enabled=show;
    }
    button.hidden=!visible||state.mode==='paused';
    state.inDriver=visible&&mode===1;
    if(!visible){
      if(rain||rig){const veil=document.getElementById('rainVeil');if(veil)veil.style.opacity=''}
      rain?.(false,0,0);
      if(mode){mode=0;camera.camera.nearClip=.1;camera.camera.fov=58}
      return false;
    }
    if(!rig && bay)seat();
    if(rig&&shell?.touring)rig.findByName('SeatFit').enabled=!mode;
    if(state.mode!=='paused'){
      const speed=state.roadSpeed;
      // Separate the upshift and downshift points on rolling starts and bends.
      const raw=Math.max(1,Math.min(6,Math.floor((speed-4)/11)+1));
      const gear=state.mode==='countdown'?raw:raw<priorGear&&speed>4+11*(priorGear-1)-2?priorGear:raw;
      if(state.mode==='countdown')priorGear=last=gear;
      if(gear!==priorGear && !shift){shift=.82;last=priorGear;priorGear=gear}
      shift=Math.max(0,shift-dt);
      const t=1-shift/.82;
      reach=ease(t/.31)*ease((1-t)/.32);
      const lane=g=>Math.floor((g-1)/2)-1;
      const cross=ease((t-.43)/.14);
      parts.Selector?.setLocalEulerAngles(13*((last%2?1:-1)*(1-ease((t-.3)/.14))+
        (priorGear%2?1:-1)*ease((t-.56)/.14)),0,-12*(lane(last)*(1-cross)+lane(priorGear)*cross));
      brake=Math.max(0,Math.min(1,brake+(state.brakeHeld?1:-1)*dt*6));
      sweep=(sweep+dt*(.32+.72*(state.weatherAmount??.57)))%1;
      const arc=new pc.Quat().setFromAxisAngle(vec(0,.811,-.585),33*(1-Math.cos(sweep*Math.PI*2)));
      parts.Wiper0?.setLocalRotation(arc);
      parts.Wiper1?.setLocalRotation(arc);
      const rev=Math.min(1,gear===1?speed/15:(speed-4-(gear-1)*11)/(gear===6?38:11));
      const load=state.brakeHeld?0:state.boostFactor>1?1:state.contactCooldown>.25?.28:.76;
      const rpm=state.mode==='running'?Math.max(1150,Math.min(8050,(gear===1?1350:4100)+rev*(gear===1?5150:2450)+load*480)):1150;
      parts.Speed.setLocalEulerAngles(0,0,222-264*Math.min(1,speed*3.6/240));
      parts.Tach.setLocalEulerAngles(0,0,222-264*Math.min(1,rpm/8000));
      for(let i=1;i<=6;i++)parts['Gear'+i].enabled=i===(t<.5?last:priorGear);
      wheel+=(-state.steer*3.6-wheel)*Math.min(1,dt*15);
      parts.Steering.setLocalEulerAngles(0,0,wheel);
      parts.Brake.setLocalEulerAngles(16*brake,0,0);
      parts.Throttle.setLocalEulerAngles(state.brakeHeld?0:8*load,0,0);
      parts.Clutch.setLocalEulerAngles(16*reach,0,0);
    }
    const covered=state.careerJob?.id==="first-green"&&!!window.inBayTunnel?.(state.levelDistance);
    if(mode===1&&!rain)rain=rainPane(app,model,camera,covered);
    const veil=document.getElementById('rainVeil');
    if(veil)veil.style.opacity=covered?'0':String(.18*(state.weatherAmount??1));
    rain?.(mode===1,state.mode==='paused'?0:dt,sweep,covered,state.weatherAmount??1);
    camera.camera.nearClip=mode ? .018 : .1;
    if(!mode)return false;
    const portrait=innerHeight>innerWidth;
    const [eye,focus,fov]=[
      null,[[-.46,1.43,.032],[-.46,1.158,-1.28],portrait?103:91],
      [[.79,1.246,.189],[-.39,1.096,-.092],portrait?105:65],
      [[-.836,.625,-.364],[-.453,.382,-.611],portrait?96:74]
    ][mode];
    camera.camera.fov=fov;
    camera.setPosition(world(model,...eye));
    camera.lookAt(world(model,...focus));
    return true;
  };
};


// Skippable pre-grid sequence, isolated from the active race and player car.
window.AstrionEntry=function(app,stage,camera,vehicle,actor,body,mat,bay,dialog){
  const car=vehicle.instantiateRenderEntity(),pilot=actor.instantiateRenderEntity();
  stage.addChild(car);trimCabin(app,car);car.addChild(pilot);
  const part=n=>car.findByName(n),v=(...p)=>new pc.Vec3(...p);
  const point=(node,...p)=>node.getWorldTransform().transformPoint(v(...p));
  const near=camera.camera.nearClip;
  camera.camera.nearClip=.018;
  const materials=[];
  function color(r,g,b){
    const m=new pc.StandardMaterial();m.diffuse.set(r,g,b);m.update();materials.push(m);return m;
  }
  function shape(type,m,...size){
    const n=new pc.Entity();car.addChild(n);n.addComponent('render',{type});
    n.setLocalScale(...size);n.render.meshInstances[0].material=m;return n;
  }
  car.findComponents('render').forEach(r=>r.meshInstances.forEach(mi=>{
    if(mi.material.name!=='Midnight glass')return;
    const glass=mi.material.clone();materials.push(glass);
    glass.opacity=.14;glass.blendType=pc.BLEND_NORMAL;glass.depthWrite=false;glass.update();mi.material=glass;
  }));
  mat.emissiveMap=bay;
  mat.emissiveMapTiling.set(.32,.68);mat.emissiveMapOffset.set(.005,.26);mat.emissive.set(.46,.53,.62);mat.update();
  const wall=shape('plane',mat,16,1,12);
  wall.setLocalEulerAngles(90,-52,0);wall.setLocalPosition(3,1.2,-2);
  const sideWall=shape('plane',mat,28,1,13);
  sideWall.setLocalPosition(-6,1,-2);sideWall.setLocalEulerAngles(90,90,0);
  part('Steering').setLocalPosition(-.46,.898,-.229);
  const street=shape('plane',color(.14,.17,.21),30,1,30);
  street.setLocalPosition(0,-.008,0);
  shape('sphere',color(.018,.024,.032),2.48,.04,4.88).setLocalPosition(0,.001,0);
  for(let i=2;i<7;i++)part('Gear'+i).enabled=false;
  pilot.findByName('SeatFit').enabled=false;
  const bones=[];
  pilot.forEach(n=>{if(n.children.length||n.name.startsWith('Digit'))bones.push([n,n.getLocalRotation().clone()])});
  pilot.addComponent('anim',{activate:true});
  pilot.anim.assignAnimation('DrivingFit',actor.animations.find(a=>a.resource.name==='DrivingFit').resource);
  const solve=contactSolver(()=>car);
  const arms=['L','R'].map(s=>({a:part('Arm'+s),b:part('Forearm'+s),c:part('Hand'+s),tip:part('Digit2'+s)}));
  const strap=color(.045,.05,.061),buckle=color(.69,.66,.57);
  const tongue=shape('box',buckle,.043,.058,.016);
  const ribbons=[0,1].map(()=>shape('box',strap,1,1,1));
  const female=body==='female',start=performance.now();
  const door=part('DriverDoor'),belt=part('Webbing');
  let ready=false;
  function frame(){
    const t=(performance.now()-start)/1000,phase=(a,b)=>ease((t-a)/(b-a));
    const open=phase(.28,1.34)-phase(3.1,4.03),sit=phase(1.38,3.06),slide=phase(1.98,3.05);
    door.setLocalEulerAngles(0,-66*open,0);
    pilot.setLocalPosition(-1.53-.12*open*(1-slide)+1.07*slide,
      (female?-.339:-.391)*phase(1.79,3.02),.57+((female?.204:.24)-.57)*slide);
    if(!ready&&pilot.anim.baseLayer.activeState==='DrivingFit'){
      for(const pair of bones)pair.push(pair[0].getLocalRotation().clone());
      ready=true;
    }
    if(ready)for(const [bone,rest,drive] of bones)bone.setLocalRotation(new pc.Quat().slerp(rest,drive,/^(Thigh|Shin|Foot|Toe)/.test(bone.name)?phase(1.34,2.45):sit));
    pilot.setLocalEulerAngles(-10*Math.sin(Math.PI*sit),102+78*sit,0);
    const pull=phase(4.44,5.84),latched=pull===1;
    if(female)belt.setLocalScale(1,.946,.94);
    belt.enabled=latched;
    tongue.enabled=!latched;
    const latch=v().lerp(v(-.674,female?1.048:1.117,.09),v(-.185,female?.565:.597,.168),pull);
    latch.z-=.15*Math.sin(pull*Math.PI);
    tongue.setLocalPosition(latch);
    [v(-.81,1.181,.419),v(-.671,.577,.12)].forEach((a,i)=>{
      const strip=ribbons[i];strip.enabled=!latched;
      strip.setLocalPosition(v().lerp(a,latch,.5));strip.lookAt(point(car,...latch.toArray()));
      strip.setLocalScale(.048,.009,a.distance(latch));
    });
    if(ready){
      const hand=(i,goal,weight)=>{
        const arm=arms[i],from=arm.tip.getPosition().clone();
        arm.bind=null;
        solve(arm,v().lerp(from,goal,weight));
      };
      const wheel=part('Steering');
      const left=phase(2.65,3.17)-phase(3.79,4.14);
      hand(0,v().lerp(point(wheel,-.181,0,.008),point(door,.157,-.02,.77),left),phase(1.64,2.42));
      const grab=phase(.02,.4)-phase(1.05,1.44);
      const fasten=phase(3.99,4.5)-phase(5.84,6.47);
      const aim=v().lerp(point(wheel,.181,0,.008),point(car,...latch.toArray()),fasten);
      hand(1,v().lerp(aim,point(door,-.071,.181,1.14),grab),grab+phase(2.54,3.1));
    }
    const inside=t>3.94;
    if(inside){
      const text=latched?'Ready for the grid.':'Buckle up.';
      const line=dialog.querySelector('p');
      if(line.textContent!==text)line.textContent=text;
    }
    camera.camera.fov=inside?69:40;
    camera.setPosition(inside?point(car,.59,1.234,-.291):point(car,-4.9+.55*sit,1.68,2.94));
    camera.lookAt(inside?point(car,-.43,.959,.104):point(car,-.79,.918,.05));
  }
  app.on('prerender',frame);
  return ()=>{app.off('prerender',frame);camera.camera.nearClip=near;materials.forEach(m=>m.destroy())};
};

// Glass coordinates in metres along the same sloped plane as the two blades.
function rainPane(app,model,camera,underCover){
  const mesh=new pc.Mesh(app.graphicsDevice);
  mesh.setPositions([-1,1.055,-1.247, 1,1.055,-1.247, .803,1.568,-.536, -.803,1.568,-.536]);
  mesh.setIndices([0,1,2,0,2,3]);mesh.update();
  const material=new pc.ShaderMaterial({
    uniqueName:'AstrionRain5',attributes:{vertex_position:pc.SEMANTIC_POSITION},
    vertexGLSL:`
      attribute vec3 vertex_position;
      uniform mat4 matrix_model;
      uniform mat4 matrix_viewProjection;
      varying vec2 pane;
      void main(){
        pane=vec2(vertex_position.x,(vertex_position.y-1.069)/.585);
        gl_Position=matrix_viewProjection*matrix_model*vec4(vertex_position,1.);
      }`,
    fragmentGLSL:`
      varying vec2 pane;
      uniform sampler2D uSceneColorMap;
      uniform float clockRain;
      uniform float rainfall;
      uniform float cycle;
      float hash(vec2 p){
        vec3 q=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
        q+=dot(q,q.yzx+19.19);
        return fract((q.x+q.y)*q.z);
      }
      // Invert the cosine stroke. Both crossings matter, including on frames
      // skipped by slower devices. The blade rides 65 mm above its pivot.
      float age(float pivot){
        vec2 v=vec2(pivot-pane.x,pane.y);
        float r=length(v);
        float angle=atan(v.y,v.x)-asin(clamp(.065/max(.07,r),0.,1.));
        if(r<.164||r>.778||angle<-.012||angle>1.164)return 2.;
        float pass=acos(clamp(1.-angle/.57595865,-1.,1.))*.15915494;
        return min(fract(cycle-pass),fract(cycle+pass))/.73;
      }
      vec4 beads(vec2 p,float density,float time,float wet){
        vec2 tile=p*density;
        vec2 key=floor(tile);
        float h=hash(key);
        vec2 loc=fract(tile)-.5-vec2(h-.5,hash(key+5.2)-.5)*.58;
        float radius=.048+.151*pow(hash(key+7.1),2.);
        float born=fract(h*127.+floor(time*.58+h)*.732);
        float growth=smoothstep(0.,.065,fract(time*.58+h))*smoothstep(0.,.08,1.-fract(time*.58+h));
        float alive=smoothstep(born*.95,born*.95+.05,wet)*growth;
        vec2 n=loc*vec2(1.08,.91)/radius;
        float r=length(n);
        float mask=(1.-smoothstep(.78,1.,r))*alive;
        float shine=pow(max(0.,1.-length((n-vec2(-.26,.43))*1.9)),2.);
        return vec4(n*mask,mask,mask*(shine+.34*smoothstep(.55,.86,r)));
      }
      void main(){
        float since=min(age(-.14),age(.75));
        float wet=smoothstep(.035,1.05,since)*rainfall;
        vec2 p=pane;
        float stream=hash(vec2(floor((p.x+1.)*19.),3.));
        p.x+=.0018*sin(p.y*37.+stream*30.);
        p.y+=clockRain*(.012+.075*stream*stream);
        vec4 drop=beads(pane,48.,clockRain,wet)+beads(p,19.,clockRain*.65,wet);
        drop+=.72*beads(pane+1.4,94.,clockRain,wet);
        float streak=beads(p*vec2(1.,.153),19.,clockRain*.65,wet).z;
        float trace=rainfall*exp(-since*11.)*(.14+.17*hash(floor(vec2(length(pane-vec2(pane.x<-.14?-.14:.75,0.))*610.,1.))));
        float opacity=clamp(drop.z*.97+trace+.13*streak+.027*wet,0.,1.);
        vec2 uv=gl_FragCoord.xy/vec2(textureSize(uSceneColorMap,0));
        vec3 scene=texture2D(uSceneColorMap,clamp(uv-drop.xy*vec2(.009,.015),.002,.998)).rgb;
        vec3 color=mix(scene,vec3(.52,.72,.9),.075+trace+.04*streak);
        color+=vec3(.84,.96,1.)*drop.w*1.25;
        // Sample the lower dash and peripheral lamps from the opaque camera pass.
        vec2 q=vec2(.5+(uv.x-.5)*.88,.028+.29*(1.-uv.y));
        vec3 dash=(texture2D(uSceneColorMap,q).rgb*2.+texture2D(uSceneColorMap,q+vec2(.003,.004)).rgb+
                   texture2D(uSceneColorMap,q-vec2(.003,.004)).rgb)*.25;
        float edge=smoothstep(.18,.52,abs(uv.x-.5));
        float reflection=.052+.18*edge+.07*(1.-smoothstep(.35,.62,uv.y));
        color+=dash*vec3(.87,.94,1.)*reflection/max(.24,opacity);
        gl_FragColor=vec4(color,max(.24,opacity));
      }`
  });
  material.blendType=pc.BLEND_NORMAL;material.depthWrite=false;material.cull=pc.CULLFACE_NONE;
  const pane=new pc.Entity('Rain film');
  pane.enabled=false;model.addChild(pane);
  pane.addComponent('render',{meshInstances:[new pc.MeshInstance(mesh,material)],castShadows:false});
  let acquired=false,elapsed=0;
  model.once('destroy',()=>{
    if(acquired)camera.camera.requestSceneColorMap(false);
    material.destroy();
  });
  let rainLevel=underCover?0:1;
  return (show,dt,cycle,covered,amount=1)=>{
    if(show!==acquired){camera.camera.requestSceneColorMap(show);acquired=show;pane.enabled=show}
    rainLevel=Math.max(0,Math.min(1,rainLevel+Math.max(-1.4*dt,Math.min(1.75*dt,(covered?0:amount)-rainLevel))));
    if(!show)return;
    elapsed+=dt;
    material.setParameter('rainfall',rainLevel);
    material.setParameter('clockRain',elapsed);
    material.setParameter('cycle',cycle);
  };
}

// Reuse one repeating texture per surface, including across the seat panels.
function trimCabin(app,car){
  const palette=new Map();
  car.findComponents('render').forEach(r=>r.meshInstances.forEach(mi=>{
    const src=mi.material,n=src.name;
    if(!['Herringbone','Grained anthracite','Nappa'].includes(n))return;
    if(!palette.has(n)){
      const m=src.clone(),cloth=n==='Herringbone',grain=n==='Grained anthracite';
      const tex=new pc.Texture(app.graphicsDevice,{width:256,height:256,format:pc.PIXELFORMAT_RGBA8,mipmaps:true});
      const data=tex.lock();
      let seed=902;
      for(let y=0;y<256;y++)for(let x=0;x<256;x++){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        const weave=Math.cos((y+(x%32<16?x:-x))*Math.PI*.5);
        const c=cloth?181+weave*33+(seed>>>26):255-(seed>>>(grain?25:26));
        const i=4*(y*256+x);
        data[i]=data[i+1]=data[i+2]=c;data[i+3]=255;
      }
      tex.unlock();
      m.diffuseMap=tex;const k=cloth?1.36:1.14;m.diffuse.set(src.diffuse.r*k,src.diffuse.g*k,src.diffuse.b*k);
      m.update();palette.set(n,m);
      car.once('destroy',()=>{m.destroy();tex.destroy()});
    }
    mi.material=palette.get(n);
  }));
  const light=new pc.Entity('Amber fascia bounce');
  light.addComponent('light',{type:'omni',range:.59,intensity:.23,color:new pc.Color(1,.43,.13),castShadows:false});
  car.addChild(light);light.setLocalPosition(-.385,1.061,-.331);
}
