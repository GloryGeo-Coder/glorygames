// Additional layers share the existing gesture unlock, mixer and limiter.
window.BaySoundscape=(()=>{
 const {abs,hypot,round,sin}=Math;
 const nearest=(offset,spacing,s)=>offset+spacing*round((s-offset)/spacing);
 function locate(route,t,s,x){
   const p=BayScenery.profile(route);
   if(!p)return;
   const relative=(kind,m,lateral,extra={})=>{
     const dx=RacerTour.line(route,m)-RacerTour.line(route,s)+lateral-x;
     const distance=hypot(dx,m-s);
     return {kind,pan:dx/hypot(dx,m-s,7),gain:1/(1+(distance/43)**2),...extra};
   };
   if(route.surface==='snow'){
     const a=BayMotion.deployment(t);
     const bay=nearest(168,192,s);
     const m=nearest(168-a.z,192,s);
     if(a.open>0&&a.open<1)return relative('door',bay-7.48,19);
     return relative('diesel',m,a.x,{reverse:a.phase>30&&a.phase<36});
   }
   if(p.id===2||p.id===25)return relative('train',nearest(48.32-16*t,155,s),-10.16);
   if(p.type!=='surf'&&p.type!=='harbor')return;
   const i=3+4*round((s-168)/192);
   if(!BayShore.terminal(route,p,i))return relative('surf',s,26);
   const {phase,away}=BayHarbour.schedule(t,i);
   const horn=phase>=5&&phase<11?'in':phase>=32&&phase<38?'out':'';
   const [wx,wz]=BayHarbour.channel(route,RacerTour.line,48*i+14.62,route.city||route.veyra?17.2:14.35,away);
   return relative('ferry',-wz,wx-RacerTour.line(route,-wz),
     {horn,key:i+'-'+horn+'-'+Math.floor((t+7+(i-3)*2.75)/44)});
 }
 // Keep music outside the cabin filter and echo return.
 function acoustics(ctx,output){
   const input=ctx.createGain(),tone=ctx.createBiquadFilter(),dry=ctx.createGain();
   tone.type='lowpass';tone.frequency.value=19000;tone.Q.value=.2;
   input.connect(tone);tone.connect(dry);dry.connect(output);
   const send=ctx.createGain(),wall=ctx.createBiquadFilter(),tail=ctx.createGain();
   wall.type='lowpass';wall.frequency.value=3400;tail.gain.value=.34;
   send.gain.value=0;tone.connect(send);send.connect(wall);
   for(const side of [-1,1]){
     const tap=ctx.createDelay(.4),pan=ctx.createStereoPanner();
     tap.delayTime.value=side<0?.081:.143;pan.pan.value=side*.63;
     wall.connect(tap);tap.connect(pan);pan.connect(output);
     if(side>0){tap.connect(tail);tail.connect(wall)}
   }
   let previous;
   return {input,update(inside,tunnel){
     const key=+!!inside+2*!!tunnel;
     if(key===previous)return;
     previous=key;
     const now=ctx.currentTime;
     tone.frequency.setTargetAtTime(inside?1950:19000,now,.065);
     dry.gain.setTargetAtTime(inside?.69:1,now,.06);
     send.gain.setTargetAtTime(tunnel?(inside?.094:.225):0,now,.045);
   }};
 }
 function passing(rivals,x,z,speed){
   let best=null;
   for(const r of rivals){
     if(!r.enabled||r.stop>0)continue;
     const pos=r.getLocalPosition(),dx=pos.x-x,dz=pos.z-z;
     const distance=hypot(dx,dz);
     if(distance>34||best&&best.distance<=distance)continue;
     const closing=(speed-r.rivalSpeed)*(-dz)/Math.max(1,distance);
     best={distance,pan:dx/hypot(dx,dz,1.8),hz:(64+1.6*r.rivalSpeed)*(1+Math.max(-.2,Math.min(.2,closing/165))),
       gain:.19*(1-distance/34)**2};
   }
   return best;
 }
 function create(ctx,engine,effects){
   const nodes=[],sources=[];
   function wire(node,parent){node.connect(parent);nodes.push(node);return node}
   const pan=wire(ctx.createStereoPanner(),effects);
   function voice(type,parent){
     const volume=wire(ctx.createGain(),parent);
     volume.gain.value=0;
     const osc=wire(ctx.createOscillator(),volume);
     osc.type=type;osc.start();sources.push(osc);
     return (hz,gain)=>{
       osc.frequency.setTargetAtTime(hz,ctx.currentTime,.045);
       volume.gain.setTargetAtTime(gain,ctx.currentTime,.034);
     };
   }
   const crank=voice('triangle',engine),exhaust=voice('sine',engine),intake=voice('triangle',engine);
   const rivalPan=wire(ctx.createStereoPanner(),effects);
   const pass=voice('triangle',rivalPan),harmonic=voice('sine',rivalPan);
   const bellPan=wire(ctx.createStereoPanner(),effects);
   const bell=voice('sine',bellPan),rim=voice('sine',bellPan);
   let buoyIndex,ringTime=-10,note=0;
   function markers(scene,s,x,now){
     const r=scene?.route,p=r&&BayScenery.profile(r);
     let volume=0;
     if(p&&(p.type==='surf'||p.type==='harbor')){
       const k=Math.ceil((s-18)/48);
       const next=BayHarbour.marker(r,p,k);
       if(next&&next.m-s<21&&k!==buoyIndex){
         buoyIndex=k;ringTime=now;note=next.red?672:821;
       }
       if(buoyIndex!=null&&now-ringTime<2){
         const m=48*buoyIndex+18;
         const dx=RacerTour.line(r,m)-RacerTour.line(r,s)+(buoyIndex%2===0?17:21)-x;
         bellPan.pan.setTargetAtTime(dx/hypot(dx,m-s,5),now,.03);
         volume=.16*Math.exp(-2.65*(now-ringTime))/(1+(hypot(dx,m-s)/31)**2);
       }
     }
     bell(note,volume);rim(note*2.71,volume*.41);
   }
   const motor=voice('triangle',pan),signal=voice('sine',pan);
   const horns=['triangle','sine','sine'].map(type=>voice(type,pan));
   const hiss=wire(ctx.createGain(),pan),filter=wire(ctx.createBiquadFilter(),hiss);
   hiss.gain.value=0;filter.type='bandpass';filter.Q.value=.75;
   const noise=wire(ctx.createBufferSource(),filter);
   const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
   const data=buffer.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=2*Math.random()-1;
   noise.buffer=buffer;noise.loop=true;noise.start();sources.push(noise);
   let lastHorn,started=-10;
   function update({x,scene,s,running,rpm,load,duck,character,car,rivals=[],z=8,speed=0}){
     const now=ctx.currentTime,shaft=rpm/60*character;
     const firing=shaft*(['challenger','mclaren'].includes(car)?4:car==='audi'?2.5:3);
     crank(shaft,.048*duck);
     exhaust(firing,.105*duck*(.4+load));
     intake(firing*2,.045*duck*load*rpm/8050);
     const other=running&&passing(rivals,x,z,speed);
     rivalPan.pan.setTargetAtTime(other?.pan||0,now,.033);
     pass(other?.hz||100,other?.gain||0);harmonic(2*(other?.hz||100),.48*(other?.gain||0));
     markers(running&&scene,s,x,now);
     const a=running&&scene?.route&&locate(scene.route,scene.time,s,x);
     const gain=a?.gain||0,kind=a?.kind;
     pan.pan.setTargetAtTime(a?.pan||0,now,.06);
     const rail=kind==='train',door=kind==='door',truck=kind==='diesel';
     filter.frequency.setTargetAtTime(rail?1540:door?940:truck?310:620,now,.07);
     hiss.gain.setTargetAtTime(gain*(rail?.43:truck||door?.22:.118+.038*sin(now*2)),now,.07);
     motor(rail?181+12*sin(now*4):door?136:59+3*sin(now*8),gain*(rail||truck||door?.135:0));
     signal(890,a?.reverse&&now%1<.42?.095*gain:0);
     if(a?.horn&&a.key!==lastHorn&&gain>.17){lastHorn=a.key;started=now}
     const age=now-started;
     const level=kind==='ferry'&&age<1.65?gain*Math.min(1,age*9,(1.65-age)*3):0;
     horns.forEach((v,i)=>v([147,220.6,294.8][i]*(1+.002*sin(now*9)),level*[.31,.195,.11][i]));
   }
   return {update,dispose(){sources.forEach(n=>n.stop());nodes.forEach(n=>n.disconnect())}};
 }
 return {create,locate,acoustics,passing};
})();
