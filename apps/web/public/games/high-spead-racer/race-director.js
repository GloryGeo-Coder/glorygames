// Shared race rules. No changes to the driver's economic or mission profile.
window.BayDirector=(()=>{
  const styles=[
    {name:'Attacker',pace:1.024,scan:36,delay:.67,style:'attack'},
    {name:'Technician',pace:1.006,scan:63,delay:1.18,style:'clean'},
    {name:'Jumper',pace:.995,scan:56,delay:.89,style:'air'},
    {name:'Finisher',pace:.974,scan:45,delay:1.06,style:'late'}
  ];
  const modes={
    rookie:{pace:.89,scan:.73,delay:1.4},
    sport:{pace:1,scan:1,delay:1},
    expert:{pace:1.075,scan:1.26,delay:.73}
  };
  function personality(i,ivo,mode){
    const s=ivo?{name:'Ivo',pace:1,scan:59,delay:.83,style:'late'}:styles[i%4];
    const m=modes[mode]||modes.sport;
    return {...s,pace:s.pace*m.pace,scan:s.scan*m.scan,delay:s.delay*m.delay};
  }
  function pace(car,fraction,rain,gap){
    const p=car.personality;
    if(!p)return 1;
    const push=p.style==='late'&&fraction>.72?(p.name==='Ivo'?1.024:1.09):
      p.style==='attack'&&gap<0&&gap> -55?1.04:p.style==='air'&&car.air?1.08:1;
    return p.pace*push*(1-rain*(p.style==='clean'?.008:.038));
  }
  function forecast(t,initial){
    const phases=initial==='rain'?[.62,1,.21,0,.79]:
      initial==='fog'?[.08,.16,.85,.34,0]:[0,.18,.94,.46,0];
    const k=t/11,i=Math.floor(k)%5,u=k%1;
    const amount=phases[i]+(phases[(i+1)%5]-phases[i])*u*u*(3-2*u);
    return {amount,mist:initial==='fog'?.65+.25*Math.cos(t*.17):amount*.69,
      name:amount>.78?'Downpour':amount>.38?'Rain':initial==='fog'?'Fog':amount>.1?'Drizzle':'Clear'};
  }
  function setup({app,root,pc,state,quality,playerCar,rivalCars}){
    const select=document.getElementById('driverDifficulty');
    const key='bay-difficulty-v1';
    try{const value=localStorage.getItem(key);if(Object.hasOwn(modes,value))select.value=value;}catch{}
    select.addEventListener('change',()=>{try{localStorage.setItem(key,select.value)}catch{}});
    const canvas=document.querySelector('canvas'),layer=document.createElement('canvas');
    layer.width=quality.compact?640:1152;layer.height=quality.compact?400:720;
    layer.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';
    canvas.parentNode.appendChild(layer);
    const ctx=layer.getContext('2d'),W=layer.width,H=layer.height;
    const hud=document.createElement('div');
    hud.id='conditions';
    hud.style.cssText='position:absolute;right:1.4%;bottom:2.5%;padding:5px 9px;border-right:3px solid #66f5ce;color:#ebfbff;background:#071226cf;font:700 clamp(9px,1.1vw,14px) system-ui;pointer-events:none;z-index:3;text-align:right;line-height:1.35';
    canvas.parentNode.appendChild(hud);
    hud.hidden=layer.hidden=true;
    let base='dry',paint=[],sparks=[],last=-1,previous=100;
    const marks=new pc.Entity('Body impact sparks'),mesh=new pc.Mesh(app.graphicsDevice);
    const mat=new pc.StandardMaterial();
    mat.useLighting=false;mat.diffuse.set(0,0,0);mat.emissive.set(1,1,1);
    mat.emissiveVertexColor=true;mat.cull=pc.CULLFACE_NONE;mat.update();
    const init=RacerTour.geometry();init.box(0,-20,0,.01,.01,.01,'000000');init.upload(mesh);
    const mi=new pc.MeshInstance(mesh,mat);mi.cull=false;
    marks.addComponent('render',{meshInstances:[mi],castShadows:false});
    root.addChild(marks);marks.enabled=false;
    function restore(){
      for(const [mi,source,clone] of paint){
        if(mi.material===clone)mi.material=source;
        clone.destroy();
      }
      paint=[];marks.enabled=false;sparks=[];
    }
    function reset(wet){
      restore();previous=100;last=-1;
      base=state.careerJob?.weather||(wet?'rain':'dry');
      state.weatherAmount=forecast(0,base).amount;
      state.challengeMode=select.value;
      state.damageFX=0;state.scars=[];state.deck=0;
    }
    function hit(side,n){
      const sign=side>=0?1:-1;
      state.damageFX=Math.min(100,Math.max(100-state.condition,state.damageFX+n));
      const p=playerCar.getLocalPosition();
      state.scars.push({sign,at:state.raceTime});if(state.scars.length>5)state.scars.shift();
      for(let i=0;i<(quality.compact?8:21);i++){
        sparks.push({x:p.x+sign*.9,y:p.y+.39,z:p.z+Math.random()*2,t:0,v:1+Math.random()*5,dx:sign*(Math.random()*4-1)});
      }
      // Clone painted surfaces only, so wear cannot darken a shared garage or NPC material.
      if(!paint.length)for(const r of playerCar.findComponents('render')){
        for(const m of r.meshInstances){
          const source=m.material;
          if(!source?.diffuse||!/(body|copper|paint|carros|enamel|exterior|shell)/i.test(source.name))continue;
          const clone=source.clone();clone.name=source.name;paint.push([m,source,clone]);m.material=clone;
        }
      }
      for(const [,source,clone] of paint){
        const k=1-state.damageFX*.0047;
        clone.diffuse.set(source.diffuse.r*k,source.diffuse.g*k,source.diffuse.b*k);
        clone.gloss=Math.max(.12,source.gloss*k);clone.update();
      }
    }
    function update(dt){
      const t=state.raceTime,w=forecast(t,base),covered=state.careerJob?.id==='first-green'&&window.inBayTunnel?.(state.levelDistance);
      const rain=covered?0:w.amount;
      const snow=!state.city&&window.RacerRoutes?.[state.level]?.surface==='snow';
      if(snow)w.name=rain>.7?'Heavy snow':rain>.28?'Snow':'Flurries';
      state.weatherAmount=rain;state.weatherName=w.name;
      app.scene.fog.start=snow?106-36*w.mist:95-66*w.mist;
      app.scene.fog.end=snow?370-154*w.mist:370-207*w.mist;
      if(state.condition<previous&&state.damageFX<100-state.condition)hit(1,previous-state.condition);
      previous=state.condition;
      if(sparks.length){
        const g=RacerTour.geometry();
        for(const s of sparks){
          s.t+=dt;s.x+=s.dx*dt;s.z+=dt*(8+s.v);s.y=Math.max(.054,s.y+(s.v-22*s.t)*dt);
          g.box(s.x,s.y,s.z,.028,.029,.18+s.v*.063,s.v>3?'ffeb94':'ff712a');
        }
        g.upload(mesh);sparks=sparks.filter(s=>s.t<.42);
      }
      marks.enabled=!!sparks.length;
      if(t-last<1/30)return;
      last=t;hud.hidden=layer.hidden=false;
      const rival=rivalCars.reduce((a,b)=>!a||Math.abs(b.progress-state.levelDistance)<Math.abs(a.progress-state.levelDistance)?b:a,null);
      const text=(state.damageFX>=10?'⚠  ':'')+(covered?'Sheltered':w.name)+' · '+select.selectedOptions[0].textContent.split(' · ')[0]+
        (rival?'  /  '+rival.rivalName+' · '+(rival.personality.name==='Ivo'?'Finisher':rival.personality.name):'');
      if(hud.textContent!==text)hud.textContent=text;
      hud.style.borderColor=state.damageFX>30?'#ff9449':'#66f5ce';
      ctx.clearRect(0,0,W,H);
      const fog=ctx.createLinearGradient(0,0,0,H);
      fog.addColorStop(0,'rgba(19,37,60,'+(.46*rain)+')');
      fog.addColorStop(.4,'rgba(143,171,193,'+(w.mist*(covered?.04:.32))+')');
      fog.addColorStop(.72,'rgba(30,50,68,0)');
      ctx.fillStyle=fog;ctx.fillRect(0,0,W,H);
      if(snow){
        const veil=ctx.createLinearGradient(0,0,0,H*.8);
        veil.addColorStop(0,'rgba(182,211,240,'+(.07+.12*rain)+')');
        veil.addColorStop(1,'rgba(178,212,235,0)');
        ctx.fillStyle=veil;ctx.fillRect(0,0,W,H);
        if(!quality.reducedMotion){
          const count=(quality.compact?113:315)*(.38+.62*rain);
          for(let j=0;j<3;j++){
            ctx.fillStyle=['#e6f5ff88','#f6fbffbd','#ffffffed'][j];
            ctx.beginPath();
            for(let i=j;i<count;i+=3){
              const {sin}=Math,drift=22*sin(i+t*1.5)+39*sin(t*.64+i*.05);
              const x=((i*317.42+drift-t*(25+16*j))%W+W)%W;
              const y=(i*173.9+t*(54+43*j+i%27))%H;
              const centre=Math.abs(x/W-.5)<.25&&y/H>.35&&y/H<.86;
              const radius=(.73+j*.6+.35*sin(i))*W/980*(centre?.52:1);
              ctx.moveTo(x+radius,y);ctx.arc(x,y,radius,0,Math.PI*2);
            }
            ctx.fill();
          }
        }
      }else if(!quality.reducedMotion&&rain>.05){
        ctx.strokeStyle='rgba(185,220,254,'+(.09+.23*rain)+')';
        ctx.beginPath();
        for(let i=1;i<rain*(quality.compact?140:370);i++){
          const speed=514+i%9*66,x=((i*313.7-t*speed*.17)%W+W)%W,y=(i*739.13+t*speed)%H;
          ctx.moveTo(x,y);ctx.lineTo(x-2-i%4,y+7+i%21);
        }
        ctx.stroke();
      }
      for(const scar of state.scars){
        const age=t-scar.at;
        if(age<.55&&!quality.reducedMotion){
          const edge=scar.sign>0?W:0,glow=ctx.createLinearGradient(edge,0,edge-scar.sign*W*.28,0);
          glow.addColorStop(0,'rgba(255,75,20,'+(.46*(1-age/.55))+')');glow.addColorStop(1,'transparent');
          ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
        }
        if(!state.inDriver||state.damageFX<12)continue;
        const x=scar.sign>0?W*.642:W*.406,y=H*(.345+.023*Math.sin(scar.at));
        ctx.strokeStyle='#daeffaa0';ctx.beginPath();
        for(let i=0;i<8;i++){
          const a=i*.785+scar.at;ctx.moveTo(x,y);
          for(let j=1;j<=5;j++){
            const r=j*(3.2+state.damageFX*.043+i%3)*H/720,v=a+.14*Math.sin(i*7+j*3);
            ctx.lineTo(x+r*Math.cos(v),y+r*Math.sin(v));
          }
        }
        ctx.stroke();
      }
    }
    function hide(){
      if(!layer.hidden||paint.length)restore();
      hud.hidden=layer.hidden=true;
    }
    return {reset,update,hit,hide,repair(){
      restore();previous=100;state.scars=[];state.damageFX=0;
    }};
  }
  return {personality,pace,forecast,setup};
})();


