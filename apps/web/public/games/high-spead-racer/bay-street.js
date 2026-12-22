// Wheels stay parented to their car. Each service interchanges two render sets.
window.BayStreet=(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ease=x=>clamp(x)**2*(3-2*clamp(x));
 function lift(time){
   return time>0?.165*ease((2.6-time)/.45)*ease(time/.52):0;
 }
 function cart(time){return 1.57+.61*(1-ease((2.6-time)/.39)*ease(time/.48))}
 function wheels(car,remaining){
   if(!car?.glbWheels||!car.wheels?.length)return;
   if(!remaining&&!car.exchange)return;
   if(car.exchange?.model!==car.importedModel)car.exchange=null;
   if(!remaining&&!car.exchange)return;
   if(!car.exchange){
     car.exchange={model:car.importedModel,parts:car.wheels.map(w=>{
       const spare=w.clone();w.parent.addChild(spare);
       spare.name='Spare_'+w.name;spare.enabled=false;
       return {w,spare,base:w.getLocalPosition().clone()};
     })};
   }
   const change=car.exchange;
   for(let i=0;i<change.parts.length;i++){
     const {w,spare,base:b}=change.parts[i];
     const sign=Math.sign(b.x),end=Math.sign(b.z);
     const t=2.6-remaining-(end===1?.065:0);
     const out=ease((t-.47)/.42),away=ease((t-.90)/.54);
     const inPlace=ease((t-1.31)/.54),enter=ease((t-.64)/.61);
     const x=cart(remaining),y=b.y+.19-lift(remaining);
     const mix=(a,b,f)=>a+(b-a)*f;
     w.setLocalPosition(mix(b.x,sign*x,out),mix(b.y,y,out),mix(b.z,end*.48,away));
     const arc=Math.sin(Math.PI*ease((t-.46)/1.39));
     spare.enabled=true;
     spare.setLocalPosition(mix(sign*(x+.52*arc),b.x,inPlace),mix(y+.11*arc,b.y,inPlace),mix(end*.48,b.z,enter));
     spare.setLocalRotation(w.getLocalRotation());
     if(!remaining){
       spare.enabled=true;spare.setLocalPosition(b);spare.name=w.name;
       car.wheels[i]=spare;
       w.destroy();
     }
   }
   if(!remaining)car.exchange=null;
 }
 function pilot(pc,model,asset,body){
   if(!model||model.cityDriver||model.findByName('Steering')||!asset)return;
   const track=asset.animations?.find(a=>a.resource?.name==='DrivingFit')?.resource;
   if(!track)return;
   const rig=asset.instantiateRenderEntity();
   rig.name='City pilot';model.addChild(rig);model.cityDriver=rig;
   const buck=rig.findByName('SeatFit');if(buck)buck.enabled=false;
   rig.setLocalEulerAngles(0,180,0);
   rig.setLocalScale(.84,.84,.84);
   rig.setLocalPosition(-.398,body==='female'?-.18:-.225,.12);
   illuminate(rig);
   rig.addComponent('anim',{activate:true});rig.anim.assignAnimation('DrivingFit',track);
   const seat=new pc.StandardMaterial();seat.diffuse.set(.085,.107,.13);seat.update();
   const cabin=(x,y,z,a,b,c)=>{
     const e=new pc.Entity('Cockpit trim');model.addChild(e);
     e.addComponent('render',{type:'box',material:seat,castShadows:false});
     e.setLocalPosition(x,y,z);e.setLocalScale(a,b,c);
   };
   for(const x of [-.405,.405]){
     cabin(x,.84,.45,.45,.61,.126);cabin(x,1.19,.49,.284,.216,.128);
   }
   cabin(0,.92,-.535,1.6,.15,.24);
   model.once('destroy',()=>seat.destroy());
 }
 function illuminate(rig){
   for(const render of rig.findComponents('render'))for(const mi of render.meshInstances){
     if(!mi.material.diffuseMap)continue;
     const m=mi.material.clone();
     m.diffuse.set(.85,.78,.73);m.emissiveMap=m.diffuseMap;m.emissive.set(.46,.43,.45);
     m.useMetalness=false;m.gloss=.31;m.specular.set(.055,.046,.041);m.update();mi.material=m;
     rig.once('destroy',()=>m.destroy());
   }
 }
 // All walkers remain on the promenade. Rig positions are in metres.
 function walkers(g,s,lane,drive){
   if(!s.city)return false;
   const distance=s.levelDistance,clock=s.raceTime;
   let count=0;
   for(let j=Math.floor(distance/28)-1;j<=Math.floor(distance/28)+3;j++){
     if(j<0)continue;
     for(let k=0;k<3;k++){
       const side=(j+k)%2?1:-1,dir=(j+k*3)%3===0?-1:1;
       const at=j*28+10+k*4+dir*4.3*Math.sin(clock*.31+j*.63+k);
       if(at<distance-5||at>distance+68||s.crossings.some(o=>Math.abs(at-o.at)<8))continue;
       const z=drive.visibleZ(at,distance),x=lane(1,z)+side*(7.85+.62*(k%2));
       const t=clock*6.8+j*2.4+k,step=Math.sin(t)*Math.cos(clock*.31+j*.63+k)*dir;
       const up=.984+.041*Math.abs(step),scale=.89+.055*((j+k)%4);
       const jacket=['de6340','2f6b86','374257','b48656','713b60'][(j*3+k)%5];
       const skin=['945d44','c98562','673e34'][(j+k)%3];
       function part(key,fn){
         const [v,f]=BayKit[key];
         const points=v.map(q=>{const [a,b,c]=fn(...q);return [x+a*scale,.12+b*scale,z+c*scale]});
         for(const [t,a,b,c,d] of f)g.quad(points[a],points[b],points[c],points[d],t==='266377'||t==='24828a'?jacket:t==='bb7956'?skin:t==='ee4b44'?['a03138','204a65','2a243d'][(k+j)%3]:t);
       }
       part('Walker',(a,b,c)=>[c,b+up,a]);
       const umbrella=s.weatherAmount>.34&&k!==2;
       for(const sign of [-1,1]){
         const swing=sign*step;
         function limb(name,h,l,y,v,shift){part(name,(a,b,c)=>[shift+c*.85,h+(l-h)*b,y+(v-y)*b+a*.81])}
         const knee=-.11*dir+.145*swing,foot=.32*swing;
         const lift=.1+.106*Math.max(0,sign*Math.cos(t));
         limb('Leg',up+.07,.51,0,knee,sign*.093);
         limb('Leg',.51,lift,knee,foot,sign*.093);
         g.box(x+sign*.093*scale,.12+scale*(lift-.085),z+scale*(foot-.045*dir),.144,.115,.257,'151b29');
         const hold=umbrella&&sign===1;
         limb('Sleeve',up+.44,up+.155,0,-swing*.136,sign*.202);
         limb('Sleeve',up+.155,up+(hold?.32:-.056),-swing*.136,hold?-.215:-swing*.24-.096,sign*.215);
       }
       if(umbrella)part('Parasol',(a,b,c)=>[a+.215,b+up+.992,c-.215]);
       else if(k===1)g.box(x-side*.25,.13+up*scale,z,.143,.36,.286,'53352c');
       for(let j=0;j<8;j++){
         const spot=a=>[x+.25*Math.cos(a),.129,z+.44*Math.sin(a)];
         g.quad([x,.129,z],spot(j*Math.PI/4),spot((j+.5)*Math.PI/4),spot((j+1)*Math.PI/4),'192331');
       }
       count++;
     }
   }
   s.walkers=count;return count>0;
 }
 function shadows(pc,root,state,player,rivals,traffic=[]){
    const rain=state.weatherAmount||0;
    const phase=(state.roadS||0)*Math.PI/16;
    const lamp=state.city||state.careerJob?.id==='first-green'||rain>.25;
    for(const car of [player,...rivals,...traffic]){
        if(!car.neonShadow)continue;
      if(!car.tyreShade&&car===player){
        car.tyreShade=[];
        for(const side of [-1,1])for(const end of [-1,1]){
          const e=new pc.Entity('Tyre occlusion');
          e.addComponent('render',{type:'plane',material:car.neonShadow.render.material,castShadows:false,receiveShadows:false});
          root.addChild(e);e.side=side;e.end=end;car.tyreShade.push(e);
        }
        car.once('destroy',()=>car.tyreShade.forEach(e=>e.destroy()));
      }

        const loc=car.getLocalPosition(),ground=car.deck||0;
        const deck=car===player?(state.deck||0):ground;
        const lift=Math.max(0,loc.y-deck-.09);
        const rotation=car.getLocalEulerAngles();
        // Project onto the road independently of chassis roll and jump pitch.
        const angle=phase+(8-loc.z)*Math.PI/16;
        const lateral=lamp?Math.cos(angle):-.68;
        const length=lamp?.38+.22*Math.abs(Math.sin(angle)):.56;
        const shade=car.neonShadow;
        if(!shade.personal&&shade.render.material.clone){
          const material=shade.render.material.clone();
          shade.render.material=material;shade.personal=material;
          shade.once('destroy',()=>material.destroy());
        }
        if(shade.personal){
          const opacity=Math.round(16*(1-.16*rain)/(1+.48*lift))/16;
          if(shade.personal.opacity!==opacity){shade.personal.opacity=opacity;shade.personal.update()}
        }
        const offset=length+Math.min(1,lift*.29);
        shade.setPosition(loc.x+lateral*offset,.099+deck,loc.z+offset*.44);
        shade.setEulerAngles(0,rotation.y+lateral*7,0);
        shade.setLocalScale(3.96+lift*.27,1,6.83+length+lift*.28);
        if(car.tyreShade){
          const a=rotation.y*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a);
          for(const e of car.tyreShade){
            const stop=state.serviceTime>0;
            const x=e.side*(stop?1.49:1.06),z=e.end*1.53;
            e.enabled=car.enabled&&lift<.24;
            e.setLocalPosition(loc.x+cs*x+sn*z,.105+deck,loc.z+cs*z-sn*x);
            e.setLocalEulerAngles(0,rotation.y,0);
            e.setLocalScale(stop?1.77:.82,1,stop?1.56:1.24);
          }
        }
    }
 }
 return {lift,cart,wheels,pilot,illuminate,walkers,shadows};
})();
