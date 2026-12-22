// City sprints use their own road profiles, scores and pursuit timeline.
window.CityRun=(()=>{
  const courses=[
    ['prism','Prism Mile',2,3200,'Prism','ff47ac',[0,12,76,30,-43,-62,30,83,55,8,-23,42,77,18,-56,-92,-19,8,-24,-37,0]],
    ['sound','Beacon Sound',6,4100,'Beacon','52eeff',[0,-12,-87,-150,-163,-110,-87,-116,-43,39,106,80,103,161,119,40,-14,20,-20,-33,0]],
    ['forge','Foundry Run',8,4800,'Foundry','ff9956',[0,16,87,111,22,76,-8,-72,-39,-111,-92,-18,72,15,60,35,120,112,22,-58,-107,-26,49,-43,0]]
  ].map(([id,title,base,targetDistance,kit,accent,points],i)=>({id,title,base,targetDistance,kit,accent,points,
    mission:['Run the illuminated financial spine.','Follow the lighthouse road around the bay.','Thread the furnaces and freight yards.'][i]}));
  function lookup(value){return courses.find(c=>'city-'+c.id===value)}
  function line(r,s){
    const c=r.city,n=c.points.length-1,t=s*.92*n/c.targetDistance;
    const i=Math.floor(t),u=t-i;
    const p=j=>c.points[((i+j)%n+n)%n];
    return .5*(2*p(0)+(p(1)-p(-1))*u+(2*p(-1)-5*p(0)+4*p(1)-p(2))*u*u+
      (3*p(0)-p(-1)-3*p(1)+p(2))*u*u*u);
  }
  function police(len){
    const list=[];
    for(let at=420,i=0;at<len-220;at+=i++%2?490:730){
      const lane=(i*2+1)%3,kind=i%2?'block':'chase';
      list.push({at,lane,kind,blocked:i%2?[0,1,2].filter(l=>l!==lane):[]});
    }
    return list;
  }
  function pitPlan(len,events,streets,gates){
    const result=[];
    for(let at=730;at<len-125;at+=1100){
      for(let j=0;j<110;j++){
        const d=at+(j%2?1:-1)*Math.ceil(j/2)*14;
        if(d<260||d>len-110||d-(result.at(-1)??-1000)<640)continue;
        if(events.some(e=>d>e.at-100&&d<e.at+(e.kind==='chase'?240:42)))continue;
        if(streets.some(e=>d>e.at-34&&d<e.at+58))continue;
        if(gates.some(e=>e.kind==='ramp'&&d>e.at-39&&d<e.at+41))continue;
        result.push(d);break;
      }
    }
    return result;
  }
  function wear(dt,s){
    return dt*s.roadSpeed*.92*(.009+.013*Math.abs(s.corner?.bend||0)+.032*(s.corner?.slip||0)+
      (s.boostFactor>1?.013:0)+(s.brakeHeld?.017:0))*(1-.18*(s.weatherAmount||0));
  }
  function stamp(g,name,x,z){
    const [v,f]=window.BayKit[name];
    const points=v.map(([a,b,c])=>[x+a,b,z+c]);
    for(const [color,a,b,c,d] of f)g.quad(points[a],points[b],points[c],points[d],color);
  }
  // Per-instance mesh copies keep the shared imported model and its garage version pristine.
  function panels(pc,app,car){
    const originals=new Map(),hits=new Map();
    function restore(){
      for(const [mi,entry] of originals){
        if(mi.mesh===entry.copy)mi.mesh=entry.src;
        entry.src.decRefCount();
      }
      originals.clear();hits.clear();
    }
    function dent(side,amount,end){
      const key=side+":"+end,n=hits.get(key)||0;
      if(n>=3)return 0;
      hits.set(key,n+1);
      const inverse=new pc.Mat4().copy(car.getWorldTransform()).invert();
      let count=0;
      for(const render of car.findComponents('render')){
        if(!render.entity.enabled)continue;
        for(const mi of render.meshInstances){
          if(!/(paint|body|shell|copper|exterior|enamel)/i.test(mi.material?.name||'')&&!originals.has(mi))continue;
          const src=mi.mesh;
          if(!src?.vertexBuffer||mi.skinInstance||mi.morphInstance)continue;
          const pos=[],idx=[],uv=[],normal=[],colors=[],tangent=[];
          src.getPositions(pos);src.getIndices(idx);
          if(!pos.length)continue;
          if(!idx.length)for(let j=0;j<pos.length/3;j++)idx.push(j);
          const toCar=new pc.Mat4().mul2(inverse,mi.node.getWorldTransform());
          const local=new pc.Mat4().copy(toCar).invert(),v=new pc.Vec3();
          let moved=0;
          for(let j=0;j<pos.length;j+=3){
            v.set(pos[j],pos[j+1],pos[j+2]);toCar.transformPoint(v,v);
            const dx=(v.x-side*.78)/1.12,dy=(v.y-.62)/.72,dz=(v.z-end*1.88)/1.28;
            const f=Math.max(0,1-dx*dx-dy*dy-dz*dz);
            if(!f)continue;
            const depth=Math.min(.24,.045+amount*.008)*f*f/(1+n);
            v.x-=side*depth*.64;v.z-=end*depth;
            v.y+=depth*(.45*Math.sin(v.x*20+v.z*6)-.19);
            local.transformPoint(v,v);pos[j]=v.x;pos[j+1]=v.y;pos[j+2]=v.z;moved++;
          }
          if(!moved)continue;
          count+=moved;
          let entry=originals.get(mi);
          if(!entry){
            src.getNormals(normal);src.getUvs(0,uv);src.getColors(colors);src.getVertexStream(pc.SEMANTIC_TANGENT,tangent);
            const copy=new pc.Mesh(app.graphicsDevice);
            copy.setIndices(idx);if(uv.length)copy.setUvs(0,uv);
            if(colors.length)copy.setColors(colors);
            if(tangent.length)copy.setVertexStream(pc.SEMANTIC_TANGENT,tangent,4);
            entry={src,copy,lit:!!normal.length};src.incRefCount();originals.set(mi,entry);
          }
          entry.copy.setPositions(pos);
          if(entry.lit)entry.copy.setNormals(pc.calculateNormals(pos,idx));
          entry.copy.update(pc.PRIMITIVE_TRIANGLES);
          if(mi.mesh!==entry.copy)mi.mesh=entry.copy;
        }
      }
      return count;
    }
    return {dent,restore};
  }
  function create({app,pc,state:s,playerCar,road,rivals,driving,toast,director}){
    const body=panels(pc,app,playerCar);
    const wrap=document.createElement('aside');
    wrap.id='cityNav';
    wrap.innerHTML=`<style>
      #trailCue{top:23.5%!important}
      #cityNav{position:absolute;left:1.8%;top:19%;width:clamp(120px,14vw,194px);background:#061325e6;border:1px solid #6685a366;border-radius:13px;z-index:4;overflow:hidden;color:#e7f7ff;font:700 11px system-ui;box-shadow:0 4px 16px #0003}
      #cityNav button{position:static;display:block;width:100%;border:none;border-radius:0;box-shadow:none;background:none;color:inherit;font:inherit;letter-spacing:.045em;padding:0;cursor:pointer;touch-action:manipulation}
      #cityNav canvas{display:block;position:static;width:100%;height:auto;aspect-ratio:1.42;pointer-events:none}
      #cityNav span{display:block;padding:6px 4px}
      #cityNav .service{background:#0c3940;color:#74ffdc;border-top:1px solid #286b79;padding:8px 1px}
      #cityNav .service[aria-pressed=true]{background:#7effca;color:#0a2834}
      #cityNav.wide{width:min(36vw,340px,53vh)}
      @media(max-width:750px),(max-height:540px){#cityNav{top:25%;width:100px;font-size:9px}#cityNav span{padding:3px}#cityNav .service{padding:6px 0}}
    </style><button type="button" aria-label="Toggle full route and local minimap"><span></span><canvas width="420" height="296"></canvas></button><button class="service" type="button" aria-label="Request or cancel service" aria-pressed="false"></button>`;
    document.querySelector('canvas').parentNode.appendChild(wrap);wrap.hidden=true;
    const swap=document.createElement('button');
    swap.className='service';wrap.appendChild(swap);
    const heatGauge=document.createElement('div');
    heatGauge.style.cssText='padding:5px;text-align:center;letter-spacing:.05em;background:#07192a';
    wrap.appendChild(heatGauge);
    swap.title='Next pit compound (T)';
    swap.onclick=()=>{
      if(active||s.mode!=='running'||!shops.length)return;
      const names=Object.keys(RaceStrategy.tyres);
      s.nextTyre=names[(names.indexOf(s.nextTyre)+1)%names.length];last=-1;
      toast('Next pit · '+s.nextTyre.toUpperCase());
    };
    const [zoom,repair]=wrap.querySelectorAll('button'),caption=wrap.querySelector('span');
    const ctx=wrap.querySelector('canvas').getContext('2d');
    let length=0,shops=[],junctions=[],gates=[],wide=false,requested=false,last=-1,active=0,prior=0,priorPass=0;
    function toggle(){
      if(s.mode!=='running')return;
      wide=!wide;wrap.classList.toggle('wide',wide);last=-1;
    }
    function book(){
      if(s.mode!=='running'||!shops.length||active)return;
      if(s.pitLock||shops[0]-s.levelDistance<52)return;requested=!requested;s.booked=requested;last=-1;
      toast(requested?'Service booked · Slow pass at green gantry':'Service cancelled');
    }
    zoom.onclick=toggle;repair.onclick=book;
    window.addEventListener('keydown',e=>{
      if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||s.mode!=='running')return;
      if(e.code==='KeyT')swap.click();if(e.code==='KeyV')toggle();if(e.code==='KeyR')book();
    });
    function reset(len,plan){
      body.restore();length=len;gates=plan?.gates||[];junctions=plan?.junctions||[];
      shops=pitPlan(len,s.events,junctions,gates);s.pitList=shops.slice();s.booked=false;active=prior=priorPass=0;last=-1;
      wide=requested=false;wrap.classList.remove('wide');
      Object.assign(s,{rubber:100,heat:s.city?1:0,repairs:0,serviceTime:0,serviceAt:shops[0],dented:0,deliveryFloor:100});
    }
    function draw(){
      const d=s.levelDistance,r=road(),lo=wide?0:d-48,hi=wide?length:d+285;
      const line=m=>RacerTour.line(r,m/driving.DISTANCE_SCALE);
      let low=Infinity,high=-Infinity;
      const samples=[];
      for(let i=0;i<=126;i++){
        const m=Math.max(0,Math.min(length,lo+(hi-lo)*i/126)),v=line(m);
        low=Math.min(low,v);high=Math.max(high,v);samples.push(m);
      }
      const X=m=>210+(line(m)-(high+low)/2)*262/Math.max(72,high-low);
      const Y=m=>265-230*(m-lo)/(hi-lo);
      ctx.clearRect(0,0,420,296);ctx.lineWidth=1;ctx.strokeStyle='#24374b';
      ctx.beginPath();for(let i=0;i<420;i+=36){ctx.moveTo(i,0);ctx.lineTo(i,296);ctx.moveTo(0,i);ctx.lineTo(420,i)}ctx.stroke();
      ctx.lineCap='round';ctx.lineJoin='round';
      ctx.beginPath();for(const m of samples)ctx.lineTo(X(m),Y(m));
      ctx.strokeStyle='#425776';ctx.lineWidth=22;ctx.stroke();ctx.strokeStyle='#8fdffa';ctx.lineWidth=6;ctx.stroke();
      function dot(m,color,text,offset=0,size=14){
        if(m<lo||m>hi)return;
        const x=X(m)+offset,y=Y(m);
        ctx.beginPath();ctx.arc(x,y,size,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
        ctx.strokeStyle='#081724';ctx.lineWidth=3;ctx.stroke();
        if(text){ctx.fillStyle='#071823';ctx.font='bold 25px system-ui';ctx.textAlign='center';ctx.fillText(text,x,y+9)}
      }
      if(!wide){
        for(const o of junctions)dot(o.at,'#59ffbd',o.lane?'›':'‹',o.lane?31:-31,15);
        for(const g of gates)if(!g.spent&&g.kind==='bomb')dot(g.at,'#ff765c','!',(g.lane-1)*25,13);
      }
      for(const e of s.events)if(!e.done)dot(e.at,'#bf9bff',e.kind==='chase'?'P':'!',-28,15);
      for(const o of s.crossings||[])dot(o.at,'#ffba5b',o.dir>0?'→':'←',-24,14);
      for(const at of shops)dot(at,'#68ffd3','+',27,17);
      for(const car of rivals)dot(car.progress,'#ff9956','',(car.laneIndex-1)*14,9);
      dot(length,'#ffffff','F',0,15);
      const x=X(d),y=Y(d);ctx.beginPath();ctx.moveTo(x,y-24);ctx.lineTo(x-15,y+15);ctx.lineTo(x,y+9);ctx.lineTo(x+15,y+15);ctx.closePath();
      ctx.fillStyle='#ffdf52';ctx.fill();ctx.stroke();
      const level=Math.min(3,Math.floor(s.heat));
      caption.textContent=(wide?'ROUTE −':'MAP +')+'  ·  '+(level?'HEAT '+level:'GPS');
      repair.textContent=active?'REPAIR '+active.toFixed(1)+'s':(requested?'BOOKED':shops[0]-d<52?'CLOSED':'PIT +')+(shops.length?' · '+Math.max(0,Math.round(shops[0]-d))+' m':' · FINISH');
      repair.setAttribute('aria-pressed',String(requested));
      repair.disabled=!!active||!shops.length||!!s.pitLock||shops[0]-d<52;
      swap.disabled=!!active||!shops.length;
      swap.textContent=(s.compound||'medium').toUpperCase()+' '+Math.ceil(s.rubber)+'%'+(shops.length?' → '+(s.nextTyre||'medium').toUpperCase():'');
      if(s.thermal){
        heatGauge.textContent=Math.round(s.thermal.temp)+'°C  ·  '+s.thermal.label;
        heatGauge.style.color={COLD:'#8acfff',HOT:'#ff9054',OPTIMAL:'#78ffd4'}[s.thermal.label];
      }
      if(level)caption.style.color=['','#ffc375','#ff9472','#ff6a83'][level];else caption.style.color='';
    }
    function hit(side,amount,end){
      s.dented+=body.dent(side>=0?1:-1,amount,end);
      s.rubber=Math.max(0,s.rubber-amount*.2);
    }
    function update(dt){
      wrap.hidden=false;
      const d=s.levelDistance;
      s.rubber=Math.max(0,s.rubber-wear(dt,s)*(s.thermal?.wear||1)*(window.RaceStrategy?.rate(s.compound,s.weatherAmount).wear||1));
      s.deliveryFloor=Math.min(s.deliveryFloor,s.condition);
      if(!active&&s.events.some(e=>e.kind==='chase')){
        const gain=(s.boostFactor>1?.21:0)+(s.roadSpeed>s.baseSpeed*1.07?.07:0);
        s.heat=Math.min(3.95,Math.max(0,s.heat+dt*(gain-(s.brakeHeld?.14:0))+
          Math.max(0,s.impacts-prior)*.34+Math.max(0,s.nearMissChain-priorPass)*.25));
      }
      prior=s.impacts;priorPass=s.nearMissChain;
      if(shops.length&&d>=shops[0]){
        shops.shift();s.serviceAt=shops[0];
        if(requested){s.booked=false;active=2.6;requested=false;s.roadSpeed=0;toast('Pit crew · Changing tyres');}
      }
      if(active){
        active=Math.max(0,active-dt);
        if(!active){
          body.restore();director.repair();s.compound=s.nextTyre;s.thermal=null;s.roadSpeed=13;
          s.rubber=100;s.condition=100;s.contactCooldown=Math.max(.7,s.contactCooldown||0);s.dented=0;s.repairs++;s.heat=Math.max(0,s.heat-1);
          toast('Service complete · '+s.compound.toUpperCase());
        }
      }
      s.serviceTime=active;
      if(s.raceTime-last>.09||last<0){last=s.raceTime;draw();}
    }
    function hide(){if(!wrap.hidden){wrap.hidden=true;body.restore()}}
    return {reset,hit,update,hide};
  }
  return {create,lookup,courses,line,police,pitPlan,wear,stamp};
})();
