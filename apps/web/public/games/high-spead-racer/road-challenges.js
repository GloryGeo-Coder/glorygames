/* Distance gates shared by the ladder, tour and career. */
window.RacerChallenges=(()=>{
  function schedule(length,level,police=[]){
    const gates=[];
    for(let i=0,start=34;start+188<length;i++,start+=Math.max(258,338-level*3)){
      const lane=i?(i+level)%3:1;
      const free=(at,r)=>police.every(e=>Math.abs(e.at-at)>r);
      const trail={hits:0};
      for(let k=0;k<5;k++)gates.push({kind:'coin',lane,at:start+k*7,trail});
      if(free(start+44,55))gates.push({kind:'bomb',lane:(lane+1+i%2)%3,at:start+44});
      if(free(start+70,92))gates.push({kind:'ramp',lane,at:start+70});
      if(free(start+184,66))gates.push({kind:'bomb',lane:(lane+i+1)%3,at:start+184});
    }
    return gates;
  }
  function simulation(state,pay,notice){
    let ramp,vy,chain;
    function reset(){
      ramp=null;vy=chain=state.jumpHeight=state.jumpPitch=state.runCoins=0;
    }
    function collect(count,label){
      state.runCoins+=count;
      pay(count);notice(label+' +'+count);
    }
    function step(dt,gate,x){
      const aligned=lane=>Math.abs(x-state.laneX[lane])<1.55;
      if(gate&&aligned(gate.lane)&&!ramp){
        if(gate.kind==='bomb'){
          state.roadSpeed*=.5;state.impactFactor=Math.min(state.impactFactor,.48);
          chain=0;notice('BOMB · SPEED CUT');
        }else if(gate.kind==='coin'){
          const full=++gate.trail.hits===5;
          if(full)chain=Math.min(3,chain+1);
          collect(full?1+4*chain:1,full?'CLEAN TRAIL ×'+chain:'COIN');
        }else {ramp=gate;vy=null;}
      }else if(gate?.kind==='coin')chain=0;
      if(!ramp)return;
      if(vy===null){
        const t=Math.min(1,(state.levelDistance-ramp.at)/9.2);
        state.jumpHeight=1.6*t*t;state.jumpPitch=t*17;
        if(t>=1)vy=9;
      }else{
        vy-=14*dt;
        state.jumpHeight+=vy*dt;state.jumpPitch=vy*1.35;
        if(state.jumpHeight<=0){
          if(aligned(ramp.lane))collect(5,'PRECISION LANDING');
          else notice('LANDED');
          ramp=null;state.jumpHeight=state.jumpPitch=vy=0;
        }
      }
      return ramp?.lane;
    }
    return {step,reset};
  }
  function shape(kind){
    const g=window.RacerTour.geometry();
    const point=(i,r,z,y=0)=>[r*Math.sin(i*Math.PI/12),y+r*Math.cos(i*Math.PI/12),z];
    function ring(r,s,z,y,c,d){
      for(let i=0;i<24;i++)g.quad(point(i,r,z,y),point(i+1,r,z,y),point(i+1,s,z,y),point(i,s,z,y),c,d);
    }
    if(kind==='coin'){
      for(let i=0;i<24;i++)g.quad(point(i,.56,-.1),point(i+1,.56,-.1),point(i+1,.56,.1),point(i,.56,.1),'b75800','ffad00');
      for(const z of [-.105,.105]){
        ring(.56,.48,z,0,'fffce1','ffbb00');ring(.48,.42,z,0,'a14b04','ff9900');
        ring(.42,0,z,0,'ffb300','ffdf31');
        for(let i=-1;i<=1;i+=2)g.beam(-.21*i,-.13,0,.17,z*1.12,.095,'fffad1');
      }
    }else if(kind==='bomb'){
      for(let i=0;i<10;i++){
        const a=j=>Math.PI*(j/10-.5);
        g.cone(0,.69+.66*Math.sin(a(i)),0,.66*Math.cos(a(i)),.66*(Math.sin(a(i+1))-Math.sin(a(i))),i===4||i===5?'ff182c':i>6?'45405d':'17152c',16,.66*Math.cos(a(i+1)));
      }
      g.cone(0,1.31,0,.21,.16,'cd4924',10,.21);
      g.beam(0,1.47,.27,1.78,0,.07,'ffdc75');
      g.box(.28,1.69,0,.18,.22,.18,'fffce0');
      for(let i=0;i<24;i++){
        const p=(n,r)=>[r*Math.cos(n*Math.PI/12),.079,r*Math.sin(n*Math.PI/12)];
        g.quad(p(i,1.18),p(i+1,1.18),p(i+1,.98),p(i,.98),'ff103a','ff8542');
      }
      g.box(0,.63,.667,.11,.4,.03,'ffffff');g.box(0,.42,.66,.12,.12,.03,'ffffff');
    }else{
      const p=(x,t,h=0)=>[x,.05+1.6*t*t+h,-10*t];
      for(let i=0;i<10;i++){
        const a=i/10,b=a+.1;
        g.quad(p(-2,a),p(2,a),p(2,b),p(-2,b),'1c2940','375182');
        for(const s of [-1,1]){
          g.quad(p(s*2,a),p(s*2,b),p(s*2,b,-1.6*b*b),p(s*2,a,-1.6*a*a),'243454','0f1932');
          g.quad(p(2*s,a,.02),p(1.8*s,a,.02),p(1.8*s,b,.02),p(2*s,b,.02),'00ffff','ddffff');
          if(i%2===0)g.quad(p(1.52*s,a,.04),p(0,a+.09,.04),p(0,a+.16,.04),p(1.52*s,a+.07,.04),'00beff','aaffff');
        }
      }
    }
    return g;
  }
  // Resolve shared objects in crossing order. A swept test also works at Nitro speeds.
  function firstHit(g,cars,offset){
    let first=null,t=Infinity;
    for(const c of cars){
      if(c.y>1.45||c.prev>=g.at||c.d<g.at)continue;
      const f=(g.at-c.prev)/(c.d-c.prev);
      if(f<t&&Math.abs(c.x-offset)<1.58){first=c;t=f;}
    }
    return first;
  }
  function choose(gates,d,lane,blocked,driver){
    for(const g of gates){
      if(g.spent||g.at<d||g.at>d+(driver?.scan??48))continue;
      if(g.kind==='bomb'&&g.lane===lane)
        return [1,0,2].find(l=>l!==lane&&!blocked.has(l))??lane;
      if(g.kind==='ramp'&&driver?.style!=='clean'&&!blocked.has(g.lane)&&!gates.some(b=>b.kind==='bomb'&&!b.spent&&b.lane===g.lane&&b.at>d&&b.at<g.at))return g.lane;
    }
    return lane;
  }
  function weave(lane,d){
    return -(lane-1)*1.05*Math.sin(Math.max(0,d)*Math.PI*2/51)**2;
  }
  // Keep junctions clear of police gates. If a leg conflicts, continue the chain
  // at the next available junction instead of making the bonus impossible.
  function planStreets(gates,length,events){
    const streets=[];
    for(let base=0;base+315<length;base+=594){
      for(const step of [235,337,522]){
        const at=base+step;
        if(at+90>=length||events.some(e=>Math.abs(e.at-at-25)<78))continue;
        if(gates.some(g=>g.kind==='ramp'&&g.at>=at-64&&g.at<at+56))continue;
        const group=Math.floor(streets.length/3),leg=streets.length%3;
        const lane=(group+leg)%2?2:0;
        streets.push({kind:'fork',at,lane,leg,group});
        for(const gate of gates)if(gate.at>=at-12&&gate.at<at+55){
          if(gate.kind==='coin')gate.lane=lane;
          if(gate.kind==='bomb'){
            gate.at=at+76;
            gate.lane=1;
          }
        }
      }
    }
    return streets;
  }
  function deck(u){
    return .92*Math.sin(Math.PI*Math.max(0,Math.min(1,u/51)))**2;
  }
  function risk({pc,app,root,state,playerCar,rivalCars,trafficCars,laneWorldX,driving,audio,quality,director,optionsHit=()=>{}},mat,notice){
    let gates=[],objects=[],bursts=[],previous=new WeakMap(),nextCut=18;
    const mesh=new pc.Mesh(app.graphicsDevice),scene=new pc.Entity('Road works and blast effects');
    const init=window.RacerTour.geometry();
    init.box(0,-20,0,.01,.01,.01,'000000');init.upload(mesh);
    const instance=new pc.MeshInstance(mesh,mat);instance.cull=false;
    scene.addComponent('render',{meshInstances:[instance],castShadows:false});
    root.addChild(scene);scene.enabled=false;
    // The route moves by translation. Cache the detailed shops in junction space.
    const blocks=[];
    function placeBlock(o,z){
      let item=blocks.find(b=>b.id===o);
      if(!item){
        item=blocks.find(b=>!b.used&&Math.abs(b.id.at-state.levelDistance)>120);
        if(!item){
          const e=new pc.Entity('Junction architecture');
          const m=new pc.Mesh(app.graphicsDevice);init.upload(m);
          const mi=new pc.MeshInstance(m,mat);mi.cull=false;
          e.addComponent('render',{meshInstances:[mi],castShadows:false});
          root.addChild(e);item={e,m};blocks.push(item);
        }
        item.id=o;
        const g=window.RacerTour.geometry(),x0=laneWorldX(1,z);
        const [points,polys]=window.BayCrossings[['Lantern','Transit','Freight'][o.leg]];
        for(const offset of (quality.compact?[14,26,38]:[11,18,25,32,39])){
          const Z=-offset/.92;
          const v=points.map(([x,y,q])=>[laneWorldX(1,z+Z+q)-x0+x,y+.12,Z+q]);
          for(const [color,a,b,c,e] of polys)g.quad(v[a],v[b],v[c],v[e],color);
          g.box(laneWorldX(1,z+Z)-x0,0,Z,3.1,.2,5.95,'4c4853');
        }
        g.upload(item.m);
      }
      item.e.setLocalPosition(laneWorldX(1,z),0,z);
      item.used=item.e.enabled=true;
    }
    function reset(list,length){
      for(const b of blocks)b.id={at:-999};
      gates=list;objects=[];bursts=[];previous=new WeakMap();nextCut=18;
      state.fork=null;state.shortBoost=0;state.out=false;state.cutText='';
      for(let i=0,start=0;start+320<length;i++,start+=594){
        const safe=(at,r)=>state.events.every(e=>Math.abs(e.at-at)>r)&&
          gates.every(g=>g.kind!=='ramp'||Math.abs(g.at-at)>r);
        const side=i%2?2:0;
        if(safe(start+181,38))objects.push({kind:'works',at:start+181,lane:side});
        for(let k=0;k<3;k++)objects.push({kind:'drum',at:start+306+5*k,lane:2-side});
      }
      objects.push(...planStreets(gates,length,state.events));
      objects.sort((a,b)=>a.at-b.at);
      gates.sort((a,b)=>a.at-b.at);state.linkGroup=-1;state.links=0;
      return {junctions:objects.filter(o=>o.kind==='fork'),gates,exclusions:objects.filter(o=>o.kind!=='fork')};
    }
    function burst(at,x,fire){
      if(Math.abs(state.levelDistance-at)>165)return;
      bursts.push({at,x,fire,t:0});
      if(fire)audio.sfxBlast(x/6);else audio.sfxCrash();
    }
    // Camera-facing soft fire and smoke. Fade before the camera enters the blast.
    const fx=new pc.Entity('Bomb fire and smoke'),cloud=new pc.Mesh(app.graphicsDevice);
    const fire=new pc.ShaderMaterial({
      uniqueName:'BayExplosion9',
      attributes:{vertex_position:pc.SEMANTIC_POSITION,vertex_color:pc.SEMANTIC_COLOR,vertex_texCoord0:pc.SEMANTIC_TEXCOORD0},
      vertexGLSL:`attribute vec3 vertex_position;
        attribute vec4 vertex_color;
        attribute vec2 vertex_texCoord0;
        uniform mat4 matrix_viewProjection;
        varying vec2 uv;
        varying vec4 rgba;
        void main(){
          uv=vertex_texCoord0;rgba=vertex_color;
          gl_Position=matrix_viewProjection*vec4(vertex_position,1.);
          rgba.a*=smoothstep(1.5,5.,gl_Position.w);
        }`,
      fragmentGLSL:`varying vec2 uv;
        varying vec4 rgba;
        void main(){
          float r=length(uv);
          float noise=sin(uv.x*14.+sin(uv.y*8.))*sin(uv.y*11.+cos(uv.x*5.));
          float a=1.-smoothstep(.04,1.,r+.1*noise);
          gl_FragColor=vec4(rgba.rgb,rgba.a*a);
        }`
    });
    fire.blendType=pc.BLEND_NORMAL;fire.cull=pc.CULLFACE_NONE;fire.depthWrite=false;fire.update();
    const verts=[],uv=[],colors=[],faces=[];
    function puff(x,y,z,r,color,alpha){
      const n=verts.length/3;
      for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        verts.push(x+a*r,y+b*r,z);uv.push(a,b);colors.push(...color,Math.round(255*Math.max(0,alpha)));
      }
      faces.push(n,n+1,n+2,n,n+2,n+3);
    }
    function upload(){
      cloud.setPositions(verts);cloud.setUvs(0,uv);cloud.setColors32(colors);cloud.setIndices(faces);cloud.update();
      verts.length=uv.length=colors.length=faces.length=0;
    }
    puff(0,-30,0,.1,[0,0,0],0);upload();
    const mi=new pc.MeshInstance(cloud,fire);mi.cull=false;
    fx.addComponent('render',{meshInstances:[mi],castShadows:false});root.addChild(fx);fx.enabled=false;

    function drawFx(b,g,dt){
      b.t+=dt;
      const z=driving.visibleZ(b.at,state.levelDistance),x=laneWorldX(1,z)+b.x;
      const t=b.t,scale=quality.reducedMotion?.55:1;
      if(b.fire){
        const r=scale*Math.min(1,t*9+.34)*Math.max(0,1-t*1.75);

        for(let i=0;i<15;i++){
          const a=i*2.4,X=x+Math.cos(a)*(1+t)*scale,Z=z+Math.sin(a)*.86;
          if(t>.14)puff(X,.35+t*3.4+i%3*.5,Z,.95+t,[68,60,68],.26*(1-t));
          if(r>0){
            const y=.55+t*2+i%4*.47;
            puff(X,y,Z,2.15*r,[255,65,8],.72*r);
            puff(X,y,Z,.98*r,[255,173,23],r);
            puff(X,y,Z,.51*r,[255,251,192],r);
          }
        }
        const rad=.75+7*t;
        if(t<.38)for(let i=0;i<32;i++){
          const p=(j,r)=>[x+r*Math.cos(j*Math.PI/16),.12,z+r*Math.sin(j*Math.PI/16)];
          g.quad(p(i,rad),p(i+1,rad),p(i+1,rad-.24),p(i,rad-.24),'ff4800','fffcab');
        }
      }
      for(let i=0;i<(quality.compact?10:24);i++){
        const a=i*2.4,v=scale*(3+i%6),y=.65+t*(3+i%7)-10*t*t;
        if(y<0)continue;
        const X=x+Math.cos(a)*v*t,Z=z+Math.sin(a)*v*t;
        g.box(X,y,Z,b.fire?.078:.22,.11,b.fire?.4:.23,i%3?'ff791c':'fff7bb');
      }
    }
    function branch(car,d){
      car.deck=0;
      for(const o of objects)if(o.kind==='fork'&&d>o.at-27&&d<o.at+51){
        if(car.branch==null){
          const style=car.personality?.style;
          const push=style==='attack'||style==='late'&&d>state.levelDistance-45;
          car.branch=push?o.lane:style==='clean'?2-o.lane:car.laneIndex===1?2-o.lane:car.laneIndex;
        }
        car.laneIndex=car.branch;
        if(car.branch!==o.lane)car.deck=deck(d-o.at);
        return car.branch===o.lane?0:weave(car.branch,d-o.at);
      }
      car.branch=null;
      return 0;
    }
    function steer(car){
      if(car.air){car.bend=branch(car,car.progress);return;}
      const d=car.progress;
      const blocked=new Set([ ...trafficCars,...rivalCars ].filter(v=>v!==car&&Math.abs(v.getLocalPosition().z-car.getLocalPosition().z)<10).map(v=>v.laneIndex));
      if(Math.abs(state.levelDistance-d)<11)blocked.add(state.targetLaneIndex);
      const lane=choose(gates,d,car.laneIndex,blocked,car.personality);
      if(lane!==car.laneIndex)car.laneIndex=lane;
      car.bend=branch(car,d);
    }
    function fly(car,dt){
      const a=car.air;if(!a)return;
      const q=Math.min(1,(car.progress-a.at)/9.2);
      if(q>=1)a.t+=dt;
      car.lift=1.6*q*q+9*a.t-7*a.t*a.t;
      car.pitch=q<1?17*q:12-18*a.t;
      if(car.lift<=0&&a.t>0){car.air=null;car.lift=car.pitch=0;}
    }
    function update(dt){
      const d=state.levelDistance;
      const cars=[playerCar,...rivalCars,...trafficCars].map(car=>{
        const p=car.getLocalPosition(),player=car===playerCar;
        const along=player?d:car.progress??d+(8-p.z)*driving.DISTANCE_SCALE;
        const prev=previous.get(car)??along-.01;
        previous.set(car,along);
        return {car,player,prev,d:along,x:p.x-laneWorldX(1,p.z),y:p.y};
      });
      const slow=(c,f)=>{
        const v=c.player?state:c.car;
        v.impactFactor=Math.min(v.impactFactor,f);
        if(c.player)state.roadSpeed*=f;
        else if(v.rivalSpeed!=null)v.rivalSpeed*=f;
        else v.baseSpeed*=f;
      };
      for(const o of gates){
        if(o.spent||o.kind==='coin')continue;
        const x=state.laneX[o.lane];
        if(o.kind==='ramp'){
          for(const c of cars)if(c.car.rivalSpeed!=null&&firstHit(o,[c],x))c.car.air={at:o.at,t:0};
          continue;
        }
        const hit=firstHit(o,cars,x);
        if(!hit)continue;
        o.spent=true;slow(hit,.5);burst(o.at,x,true);
        if(hit.player){director?.hit(x,18);optionsHit(x,18);state.nearMissChain=0;notice('BOMB · SPEED CUT');}
        else if(Math.abs(o.at-d)<90)notice(hit.car.rivalSpeed!=null?'RIVAL HIT A BOMB':'TRAFFIC HIT A BOMB');
      }
      const g=window.RacerTour.geometry();
      let visible=window.BayGrid?.equipment(g,state,playerCar,rivalCars,laneWorldX,driving)||false,hint='';
      const pit=state.pitList?.find(at=>at>d-55)??state.serviceAt;
      if(pit!=null&&pit-d<170){
        const z=driving.visibleZ(pit,d);
        if(z<11&&!state.serviceTime)window.CityRun.stamp(g,'Service',laneWorldX(1,z),z);
        for(let i=-44;i<40;i+=2){
          const Z=z-i/.92,N=z-(i+2)/.92;
          const mark=(a,b,h,c)=>g.quad(...[[Z,a],[Z,b],[N,b],[N,a]].map(([t,x])=>[laneWorldX(1,t)+x,h,t]),c);
          mark(2.22,6,.076,i%4?'103a40':'10373c');
          mark(2.22,2.34,.081,'57ffd1');mark(5.9,6,.081,'57ffd1');
          if(i%8===0&&(!state.serviceTime||Math.abs(i)>4)){
            const x=laneWorldX(1,Z);
            g.box(x+2.24,.08,Z,.11,.51,.11,'ff9648');
            g.box(x+2.24,.59,Z,.13,.13,.13,'fffce8');
            for(const dir of [-1,1])g.quad(...[[0,0],[dir,1],[dir,1.45],[0,.45]].map(([a,b])=>[x+4.26+a,.09,Z+b]),'74ffdf');
          }
          if((i===4||i===20)&&Z<9&&(!state.serviceTime||i===20))window.CityRun.stamp(g,'Bay',laneWorldX(1,Z)+4.18,Z);
        }
        visible=true;
      }
      for(const b of blocks)b.used=false;
      state.deck=0;
      state.shortBoost=Math.max(0,state.shortBoost-dt);
      for(const o of objects){
        const delta=o.at-d;
        if(o.kind==="fork"&&state.fork?.start===o.at&&delta< -51)state.fork=null;
        if(o.spent||delta>155||delta< -84)continue;
        const z=driving.visibleZ(o.at,d),cx=laneWorldX(1,z),side=o.lane-1;
        visible=true;
        if(o.kind==='fork'){
          // Two dedicated lanes diverge around a tapered island and merge again.
          const u=-delta;
          const sideName=side<0?'LEFT':'RIGHT';
          const name=['Lantern Row','Station Way','Dock Street'][o.leg];
          if(delta<88&&delta>10&&!hint)hint=name+' · '+sideName+' '+Math.ceil(delta+0.01)+' m';
          if(u>=-10&&u<51){
            if(!state.fork){
              const lane=state.targetLaneIndex===1?2-o.lane:state.targetLaneIndex;
              state.fork={lane,start:o.at,fast:lane===o.lane};
              if(state.linkGroup!==o.group){state.links=0;state.linkGroup=o.group;}
              state.links=lane===o.lane?state.links+1:0;
              if(lane===o.lane){
                state.shortBoost=2.45;
                if(state.links===3){state.score+=300;notice('THREE STREETS +300');}
                else notice(name+' · FAST ×'+state.links);
              }
              else {state.nitro=Math.min(100,state.nitro+16);notice(name+' · +16 NITRO');}
            }
            state.targetLaneIndex=state.fork.lane;
            state.deck=state.fork.fast?0:deck(u);
          }else if(u>=51)state.fork=null;
          if(delta<118&&delta> -62)placeBlock(o,z);
          for(let k=0;k<51;k+=3){
            const P=(i,s,w,h)=>{
              const Z=z-i/.92,X=laneWorldX(1,Z),r=Math.sin(Math.PI*i/51);
              return [X+s*(w*r),h,Z];
            };
            for(const s of [-1,1]){
              const c=s===side?'3cffbc':'ffc75a';
              g.quad(P(k,s,0,.55),P(k,s,1.68,.55),P(k+3,s,1.68,.55),P(k+3,s,0,.55),'344158','152336');
              g.quad(P(k,s,1.68,.05),P(k,s,1.68,.56),P(k+3,s,1.68,.56),P(k+3,s,1.68,.05),k%2?c:'192337');
              if(k%9===0){
                const [X,Y,Z]=P(k,s,1.46,.56);
                g.box(X,Y,Z,.13,.48,.14,'3e4655');
                g.box(X,Y+.46,Z,.18,.14,.18,c);
              }
              const path=(i,w,ground=false)=>{const Z=z-i/.92;return [laneWorldX(1,Z)+s*(4.35+w-(s===side?0:1.05*Math.sin(i*Math.PI*2/51)**2)),.074+(ground||s===side?0:deck(i)),Z]};
              g.quad(path(k,-1.38),path(k,1.38),path(k+3,1.38),path(k+3,-1.38),s===side?'135155':'433a42');
              // Raised outer rails follow the deck. Reflectors mark each branch without changing collision bounds.
              if(k>=3&&k<48){
                const rail=(i,y)=>{const p=path(i,1.59);p[1]+=y;return p};
                g.quad(rail(k,.32),rail(k+3,.32),rail(k+3,.47),rail(k,.47),'334458',c);
                if(k%6===0){
                  g.box(...rail(k,0),.11,.69,.11,'536478');
                  g.box(...rail(k,.69),.15,.095,.15,c);
                }
              }
              if(s!==side)for(const w of [-1.38,1.49])
                g.quad(path(k,w,true),path(k,w),path(k+3,w),path(k+3,w,true),'283943','ae8956');
              for(const w of [-1.38,1.38])g.quad(path(k,w),path(k,w+.105),path(k+3,w+.105),path(k+3,w),c);
            }
          }
          continue;
        }
        const work=o.kind==='works',x=work?side*(2.12+2.12*Math.sin(state.raceTime*2.25)):side*5.72;
        const hit=firstHit(o,cars,x);
        if(hit){
          if(work){slow(hit,.65);if(hit.player)director?.hit(x,10);if(hit.player)optionsHit(x,10);if(hit.player)notice('WORK ZONE · SLOWED');}
          else {o.spent=true;burst(o.at,x,false);if(hit.player){state.score+=75;notice('SMASH +75');}continue;}
        }
        const X=cx+x;
        if(work){
          if(delta>0&&delta<68)hint='MOVING BARRIER · '+Math.ceil(delta)+' m';
          for(const s of [-1,1])g.cone(X+s,1.28,z,.14,.26,Math.sin(state.elapsed*12)>0?'ffff81':'ff5e08',8,.13);
        }
        const [verts,faces]=window.BayProps[work?'Barricade':'Drum'];
        const points=verts.map(([u,v,w])=>[X+u,v,z+w]);
        for(const [color,a,b,c,e] of faces)g.quad(points[a],points[b],points[c],points[e],color);
      }
      for(const b of blocks)if(!b.used)b.e.enabled=false;
      for(const b of bursts)drawFx(b,g,dt);
      if(state.damageFX>=10&&!state.inDriver){
        const p=playerCar.getLocalPosition(),side=state.scars.at(-1)?.sign||1;
        const strength=Math.min(1,state.damageFX/52);
        for(let j=0;j<(quality.compact?5:10);j++){
          const t=(state.raceTime*.95+j*.193)%1;
          const X=p.x+side*(.67+.25*Math.sin(j*6.4+t*4));
          const Y=p.y+.75+t*(1.55+strength),Z=p.z-1.3+t*4.8;
          puff(X,Y,Z,.3+t*.81,strength>.65?[67,68,79]:[198,209,222],(.29+.44*strength)*(1-t));
        }
      }
      fx.enabled=verts.length>0;if(fx.enabled)upload();
      scene.enabled=visible||bursts.length>0;
      if(scene.enabled){g.box(0,-30,0,.01,.01,.01,'000000');g.upload(mesh);}
      bursts=bursts.filter(b=>b.t<.96);
      return hint;
    }
    function cut(){
      if(state.format!=='cut'||!rivalCars.length)return false;
      state.cutText='LAST OUT '+Math.max(1,Math.ceil(nextCut-state.raceTime))+'s · ';
      if(state.raceTime+1e-8<nextCut)return false;
      nextCut+=18;
      const last=rivalCars.reduce((a,b)=>a.progress<b.progress?a:b);
      if(state.levelDistance<last.progress){state.out=true;return true;}
      rivalCars.splice(rivalCars.indexOf(last),1);last.destroy();
      state.rivalsTotal=rivalCars.length;
      state.racePosition=1+rivalCars.filter(c=>c.progress>state.levelDistance).length;
      notice('RIVAL ELIMINATED');
      return !rivalCars.length;
    }
    return {reset,update,steer,branch,fly,cut,hide(){for(const b of blocks)b.e.enabled=false;fx.enabled=scene.enabled=false;}};
  }

  function create(options){
    const {pc,app,root,state,playerCar,profile,saveProfile,audio,laneWorldX,driving}=options;
    const cue=document.createElement('div');
    cue.id='trailCue';cue.style.cssText='position:absolute;top:17%;left:50%;transform:translateX(-50%);border-bottom:2px solid currentColor;background:#07101ed9;padding:5px 12px;font:bold clamp(10px,1.5vw,15px) system-ui;white-space:nowrap;pointer-events:none;z-index:5';

    document.querySelector('canvas').parentNode.appendChild(cue);
    cue.hidden=true;
    const mat=new pc.StandardMaterial();
    mat.useLighting=false;mat.diffuse.set(0,0,0);mat.emissiveVertexColor=true;
    mat.emissive.set(1,1,1);mat.cull=pc.CULLFACE_NONE;mat.update();
    const stock={},pool=[];
    let gates=[],cursor=0,msg='',until=0;
    const events=risk(options,mat,s=>{msg=s;until=state.elapsed+1.2;});
    const sim=simulation(state,n=>{
      profile.coins=Math.min(9999999,profile.coins+n);saveProfile();audio.sfxPickup();
    },s=>{
      if(s.startsWith('BOMB'))audio.sfxCrash();
      msg=s;until=state.elapsed+(s==='COIN +1'?.35:1.2);
    });
    function take(kind){
      if(!stock[kind]){
        const mesh=new pc.Mesh(app.graphicsDevice);shape(kind).upload(mesh);
        stock[kind]=mesh;
      }
      const e=new pc.Entity('Road '+kind);
      e.addComponent('render',{meshInstances:[new pc.MeshInstance(stock[kind],mat)],castShadows:false});
      root.addChild(e);pool.push(e);return e;
    }
    function hide(){events.hide();cue.hidden=true;for(const e of pool)e.enabled=false}
    function reset(length){
      hide();sim.reset();cursor=until=0;
      gates=schedule(length,state.level,state.events);const plan=events.reset(gates,length);
      const pits=window.CityRun?.pitPlan(length,state.events,plan.junctions,gates)||[];
      for(const o of gates)if(o.lane===2&&pits.some(p=>o.at>p-50&&o.at<p+42))o.lane=0;
      for(const o of plan.exclusions||[]){
        if(pits.some(p=>o.at>=p-50&&o.at<p+47))o.spent=true;
      }
      return plan;
    }
    function update(dt){
      const d=state.levelDistance,x=playerCar.getLocalPosition().x-laneWorldX(1,8);
      let target,hint=events.update(dt);
      do{
        const hit=gates[cursor]?.at<=d?gates[cursor++]:null;
        target=sim.step(dt,hit?.kind==='bomb'?null:hit,x);dt=0;
        if(!hit)break;
      }while(gates[cursor]?.at<=d);
      for(const e of pool)e.used=false;

      for(let i=Math.max(0,cursor-1);i<gates.length;i++){
        const {kind,at,lane}=gates[i],delta=at-d;
        if(delta>145)break;
        if(gates[i].spent)continue;
        if(state.inDriver&&delta<2.6&&Math.abs(x-state.laneX[lane])<1.68)continue;
        if(delta<0&&(kind!=='ramp'||delta< -14))continue;
        const e=pool.find(v=>!v.used&&v.name==='Road '+kind)||take(kind);
        e.used=e.enabled=true;
        const z=driving.visibleZ(at,d),px=laneWorldX(lane,z);
        const yaw=-Math.atan((laneWorldX(lane,z-10)-px)/10);
        const coin=kind==='coin';
        e.setLocalPosition(px,coin?1.32+.12*Math.sin(state.elapsed*5+i):.02,z);
        e.setLocalEulerAngles(0,coin?54*Math.sin(state.elapsed*4+i*.5):yaw*180/Math.PI,0);
        if(kind==='bomb')e.setLocalScale(1,1+.065*Math.sin(state.elapsed*15),1);
        if(!hint&&!coin&&delta<76&&delta>0)hint=(kind==='bomb'?'BOMB ':'JUMP ')+['LEFT','CENTRE','RIGHT'][lane]+' · '+Math.ceil(delta)+' m';
      }
      for(const e of pool)if(!e.used)e.enabled=false;
      const note=state.serviceTime>0?(state.serviceTime>1.88?'PIT · LOOSENING WHEELS':state.serviceTime>.69?'PIT · FITTING '+state.nextTyre.toUpperCase():'PIT · SECURING WHEELS'):state.crossCue|| (target!=null?'LAND '+['LEFT','CENTRE','RIGHT'][target]+' +5':state.elapsed<until && (!hint || !msg.startsWith('COIN'))?msg:hint);
      const label=state.cutText+'◉ '+state.runCoins+(note?'   /   '+note:'');
      if(cue.textContent!==label){
        cue.textContent=label;
        cue.style.color=note.startsWith('GREEN')?'#75ffba':note.startsWith('RED')||note.startsWith('BOMB')?'#ff8179':/^(JUMP|LAND)/.test(note)?'#75faff':'#ffda62';
      }
      cue.hidden=false;
    }
    return {reset,update,hide,branch:events.branch,steer:events.steer,fly:events.fly,cut:events.cut};
  }
  // A clean double must involve two distinct moving rivals in a single stage.
  function doublePass(state,rivals){
    if(state.rivalsTotal<2)return;
    const now=state.raceTime;
    const clear=!(state.serviceTime>0||state.contactCooldown>0||state.impactFactor<.96);
    if(!clear||state.passUntil<=now)state.passTarget=null;
    for(const [index,rival] of rivals.entries()){
      const gap=rival.progress-state.levelDistance;
      const crossed=rival.previousGap>=0&&gap<0;
      rival.previousGap=gap;
      if(!clear||!crossed||rival.stop>0||rival.box||rival.contactCooldown>0||
         !rival.enabled||rival.rivalSpeed<5||index+1===state.passTarget)continue;
      if(state.passTarget){
        state.cleanDoubles++;
        state.passTarget=null;
        state.doubleAt=now;
      }else{
        state.passTarget=index+1;
        state.passUntil=now+8;
      }
    }
  }
  return {doublePass,create,schedule,simulation,firstHit,choose,risk,planStreets,deck};
})();
