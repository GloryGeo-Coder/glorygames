/* First Green. Keep the race clock stopped until the director returns control. */
window.Bayline = function(app,camera,quality,vehicle){
  const dialog=document.getElementById('bayScene');
  const cache=new Map(), base='assets/bayline/';
  function request(key,actor=false){
    if(cache.has(key))return;
    cache.set(key,null);
    app.assets.loadFromUrl(base+key+(actor?'.glb?v=2':'.jpg'),actor?'container':'texture',(err,asset)=>{
      if(err){cache.delete(key);return;}
      cache.set(key,asset.resource);
    });
  }
  function prepare(body){
    if(quality.reducedMotion || !dialog.showModal)return;
    [body,'mara','ivo'].forEach(k=>request(k,true));
    request('bay');
  }
  let finish;
  dialog.oncancel=e=>{e.preventDefault();finish?.()};
  dialog.querySelector('button').onclick=()=>finish?.();
  dialog.onkeydown=e=>{
    e.stopPropagation();
    if(e.target.closest('#fitTools') && e.key!=='Escape')return;
    if(['Enter',' ','Escape'].includes(e.key)){e.preventDefault();finish?.()}
  };
  const tools=document.getElementById('fitTools'),angle=document.getElementById('fitAngle');
  const pose=document.getElementById('fitPose'),skip=document.getElementById('baySkip');
  function inspect(body){
    if(!dialog.showModal)return;
    request(body,true);request('bay');
    play(body,false,()=>document.getElementById('driverPreview').focus(),true);
  }
  function play(body,won,done,preview=false){
    if((quality.reducedMotion && !preview) || !dialog.showModal)return done();
    if(finish)return;
    let seated=false,figure=null;
    tools.hidden=!preview;
    skip.textContent=preview?'Close':'Skip ›';
    dialog.classList.toggle('inspect',preview);
    dialog.setAttribute('aria-label',preview?'Inspect driver':'First Green');
    const frames=preview?[['bay',body==='female'?'Teal jacket':'Copper jacket','',[body]]]:won?[
      ['finish','Marina   /   P1','First Green · 1,650 m'],
      [body==='male'?'win':'bay','Mara','You did it. We’re keeping the doors open.',body==='female'?[body,'mara']:null]
    ]:[
      ['shop','Bayline Motor Works   /   Mara','I got her running. You’ll have to do the rest.'],
      ['bay','Mara','Ivo brakes early. Stay in his draft until you see CHANGE LANE.',[body,'mara']],
      ['bay','Ivo','Still driving the family car?',[body,'ivo']],
      [body==='male'?'grid':'bay','First Green   /   1,650 m','Beat Ivo to the marina. Pull out into a clear lane, then hold Nitro.',body==='female'?[body,'ivo']:null]
    ];
    const previous=[camera.getLocalPosition().clone(),camera.getLocalRotation().clone(),camera.camera.fov];
    const overlay=document.getElementById(preview?'careerPanel':won?'gameOverOverlay':'startOverlay');
    const menu=document.getElementById('startOverlay');
    const oldMenu=menu?.style.visibility;
    if(preview && menu)menu.style.visibility='hidden';
    const visibility=overlay?.style.visibility;
    document.body.classList.add("bay-playing");
    if(overlay)overlay.style.visibility='hidden';
    const stage=new pc.Entity('Bayline cast');
    app.root.addChild(stage);
    stage.setPosition(0,3000,0);
    const fill=new pc.Entity();
    stage.addChild(fill);
    fill.addComponent('light',{type:'omni',range:5,intensity:.67});
    fill.setLocalPosition(0,2,1.8);
    const mat=new pc.StandardMaterial();
    mat.useLighting=false;
    mat.cull=pc.CULLFACE_NONE;
    const rim=new pc.Entity('Harbour bounce');
    stage.addChild(rim);
    rim.addComponent('light',{type:'omni',range:3.5,intensity:2.6,color:new pc.Color(.34,.68,1)});
    rim.setLocalPosition(-.9,2.1,-.72);
    fill.light.color=new pc.Color(1,.78,.63);
    let timer,index=0,disposeEntry;
    let controls=[],elapsed=0,back=0;
    // These channels are local to a shot. Never change the shared GLB morph.
    function animate(dt){
      if(preview || !controls.length)return;
      elapsed+=Math.min(dt,.1);
      camera.setPosition(0,3001.36,back-.055*Math.min(elapsed,4));
      for(const {morph,speaker,i,id} of controls){
        const t=elapsed+i*.27;
        const blink=Math.max(0,1-Math.abs((t%2.96)-1.98)/.095);
        const talking=speaker && elapsed>.18 && elapsed<3.25;
        const lips=talking ? .44+.24*Math.sin(t*16)+.22*Math.cos(t*25) : 0;
        const mood=won ? .87 : id==='mara' ? .18 : 0;
        morph.setWeight('Blink',blink);
        morph.setWeight('Smile',mood);
        morph.setWeight('Speak',lips);
        morph.setWeight('Focus',won?0:id==='ivo' ? .78 : .28);
      }
    }
    app.on('update',animate);
    finish=()=>{
      pose.onclick=angle.oninput=null;
      app.off('update',animate);
      controls=[];
      clearTimeout(timer);
      finish=null;
      disposeEntry?.();stage.destroy();mat.destroy();
      camera.setLocalPosition(previous[0]);camera.setLocalRotation(previous[1]);camera.camera.fov=previous[2];
      if(preview && menu)menu.style.visibility=oldMenu;
      if(overlay)overlay.style.visibility=visibility;
      document.body.classList.remove("bay-playing");
      dialog.close();done();
    };
    let shot;
    function cut(){
      if(index===frames.length){
        if(!won&&!preview&&vehicle?.()&&cache.get(body)&&cache.get('bay')&&window.AstrionEntry){
          controls=[];shot?.destroy();
          delete dialog.dataset.still;
          dialog.querySelector('strong').textContent='Astrion   /   RZ-280';
          dialog.querySelector('p').textContent='Bayline Motor Works';
          try{
            disposeEntry=window.AstrionEntry(app,stage,camera,vehicle(),cache.get(body),body,mat,cache.get('bay'),dialog);
            timer=setTimeout(finish,6900);
            return;
          }catch(error){console.warn('Entry unavailable',error)}
        }
        return finish();
      }
      const [bg,who,line,roles]=frames[index++];
      if(preview && (!cache.get(body)||!cache.get(bg))){
        dialog.dataset.still='bay';
        dialog.style.setProperty('--still','url("'+base+'bay.jpg")');
        dialog.querySelector('strong').textContent=who;
        const loading=cache.has(body)&&cache.has(bg);
        dialog.querySelector('p').textContent=loading?'Loading 3D model…':'Model unavailable. Close to return.';
        tools.hidden=true;
        index=0;
        if(loading)timer=setTimeout(cut,120);
        return;
      }
      tools.hidden=!preview;
      dialog.querySelector('strong').textContent=who;
      dialog.querySelector('p').textContent=line;
      dialog.style.setProperty('--still','url("'+base+bg+'.jpg")');
      dialog.dataset.still=bg;
      controls=[];elapsed=0;
      shot?.destroy();
      if(roles && cache.get(bg) && roles.every(k=>cache.get(k))){
        try {
          shot=new pc.Entity();stage.addChild(shot);
          const ratio=innerWidth/innerHeight;
          const distance=preview?Math.max(3.42,(seated?2.38:1.66)/ratio):Math.max(1.56,1.49/ratio);back=distance;
          camera.setPosition(0,preview?(seated?3001.06:3000.82):3001.32,distance);camera.setEulerAngles(0,0,0);camera.camera.fov=47;
          const wall=new pc.Entity();
          shot.addChild(wall);
          wall.addComponent('render',{type:'plane'});
          wall.setLocalEulerAngles(90,0,0);
          wall.setLocalPosition(0,preview?(seated?1.06:.82):1.32,-2);
          const height=(distance+2)*Math.max(.91,ratio*.51);
          wall.setLocalScale(height*1.778,1,height);
          mat.emissiveMap=preview?null:cache.get(bg);
          if(preview)mat.emissive.set(.105,.15,.205);
          else mat.emissive.set(.64,.64,.64);mat.diffuse.set(0,0,0);mat.update();
          wall.render.meshInstances[0].material=mat;
          roles.forEach((id,i)=>{
            const resource=cache.get(id),person=resource.instantiateRenderEntity();
            shot.addChild(person);
            const buck=person.findByName('SeatFit');
            if(buck)buck.enabled=preview && seated;
            // Retain the turnaround lighting on the face in the night scene.
            person.findComponents("render").forEach(render=>render.meshInstances.forEach(mi=>{
              if(mi.morphInstance)controls.push({morph:mi.morphInstance,speaker:who.toLowerCase()===id,i,id});
              const fabric=mi.material;
              if(fabric.diffuseMap && !fabric.emissiveMap){
                fabric.emissiveMap=fabric.diffuseMap;
                fabric.emissive.set(.57,.57,.57);fabric.specular.set(.01,.01,.01);fabric.glossInvert=false;fabric.gloss=.16;
                fabric.diffuse.set(.37,.37,.37);
                fabric.update();
              }
            }));
            person.setLocalPosition(i ? .37 : -.37,0,0);
            person.setLocalEulerAngles(0,i?-14:14,0);
            if(preview){
              figure=person;
              person.setLocalPosition(0,0,seated?-.12:0);
              person.setLocalEulerAngles(0,Number(angle.value),0);
            }
            const clip=preview && seated?'DrivingFit':'GridIdle';
            const track=(resource.animations.find(a=>a.resource?.name===clip)||resource.animations.at(-1))?.resource;
            if(track){
              person.addComponent('anim',{activate:true});
              person.anim.assignAnimation(clip,track);
              person.anim.speed=quality.reducedMotion?0:i ? .87 : 1;
            }
          });
          delete dialog.dataset.still;
        }catch(e){console.warn('Cast unavailable',e)}
      }
      if(preview)return;
      timer=setTimeout(cut,line.length>50?4200:2800);
    }
    if(preview){
      pose.textContent='Sit';
      angle.value=0;
      pose.onclick=()=>{
        seated=!seated;
        angle.value=seated?64:0;
        pose.textContent=seated?'Stand':'Sit';
        index=0;cut();
      };
      angle.oninput=()=>figure?.setLocalEulerAngles(0,Number(angle.value),0);
    }
    dialog.showModal();cut();
  }
  return {actor(id){request(id,true);return cache.get(id)},prepare,play,inspect,get active(){return !!finish}};
};


