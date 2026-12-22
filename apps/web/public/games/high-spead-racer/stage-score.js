// Original instrumental scores. Each line sets tempo, tonic (MIDI), ensemble,
// eight chord roots, two melodic phrases and a rhythm. Degrees use natural minor.
globalThis.BayScore=(()=>{
 const songs=[
 ['Whitecaps',142,38,0,'05230564','02475642','75426542',0],
 ['Sunstroke',154,33,1,'00653064','04054320','76434312',2],
 ['Night Circuit',174,35,2,'03560256','07432467','95426743',1],
 ['Above the Treeline',136,40,3,'05360524','04797654','24754672',3],
 ['Thunder Canopy',158,36,4,'03050643','03247432','64672032',4],
 ['Event Horizon',166,37,5,'05630546','47794674','95764214',5],
 ['Blackwater',132,34,6,'06530624','07420462','64754320',2],
 ['Bell Tower Run',146,41,7,'02560346','23476412','54234764',4],
 ['Arc Furnace',150,32,1,'00350063','00463730','47430231',5],
 ['Photon Rush',172,38,2,'06250635','74706423','97542462',1],
 ['Rotate',144,35,0,'03650536','02467974','65426754',0],
 ['Victory Span',160,36,3,'05260356','04775464','97975420',5],
 ['Breaker Line',138,40,0,'20563256','24574210','46797542',4],
 ['Timberline',152,35,5,'03560346','04320746','75424753',3],
 ['Ember Trail',148,38,1,'06340354','04063420','54763214',2],
 ['Blue Fracture',162,37,7,'05620356','74209742','65427542',1],
 ['Petals on Glass',134,33,7,'02563256','02459742','45420974',4],
 ['Molten Core',156,34,1,'03060534','03047364','03204764',5],
 ['Sun Lion',140,39,4,'05320536','02574752','97452542',3],
 ['Aurora Relay',170,36,2,'50630562','95747240','92476542',1],
 ['Crown of Tides',148,41,3,'03620564','02477465','97975464',0],
 ['Lava Chamber',146,33,6,'00530054','00473403','67643204',2],
 ['Crosswind',152,38,0,'25360256','24567954','74654232',0],
 ['Jade Arrow',164,35,4,'03260356','04257240','75242054',4],
 ['Mirage Index',176,40,2,'02650356','07479462','74206472',1],
 ['Iron Horses',150,36,5,'00350654','04074234','74632043',5],
 ['Violet Hour',128,37,7,'52063526','57975424','64235420',0],
 ['Rain Voltage',168,34,2,'03520365','03247697','64236420',1],
 ['Sand Serpent',156,39,4,'00640364','01463410','76431460',2],
 ['No Ceiling',158,35,0,'05362536','04796754','27976454',0],
 ['Avalanche Line',142,36,3,'05340526','02474324','64797542',3],
 ['All the Crowns',164,38,5,'05260364','04797976','54764720',5],
 ['Split Spectrum',154,37,6,'06320536','04762432','97420746',0],
 ['Harbour Lights',140,35,7,'02563506','24574267','97546742',2],
 ['Steel Resolve',162,33,1,'00360054','04034703','76432014',5],
 ['Copper Heart',144,36,3,'05360564','02474765','97425420',3],
 ['Handle with Care',132,38,7,'03520364','04236452','74534210',4],
 ['Redline Proof',160,34,5,'00630536','04072467','75420462',5],
 ['Borrowed Seconds',178,37,2,'06230564','07467043','95462432',1],
 ['Under the Cranes',148,35,6,'03650364','03204764','67420432',2],
 ['Through the Mist',152,40,3,'05263564','04754697','75464230',3]
 ].map(([title,bpm,root,kit,chords,hook,reply,beat],i)=>({title,bpm,root,kit,chords,hook,reply,beat,key:'bay-'+i}));
 const jobs=['first-green','precious-cargo','engine-proof','local-clock','harbour-names','precision-invite'];
 const byKey=new Map(songs.map(v=>[v.key,v]));
 function select(state){
   const job=jobs.indexOf(state.careerJob?.id);
   const city=['prism','sound','forge'].indexOf(state.city?.city?.id);
   return songs[job>=0?35+job:city>=0?32+city:state.level];
 }
 // Precompute single-cycle waveforms. Cache pitched one-shots only for the current render.
 const size=2048,rate=24000,pi=Math.PI*2;
 const waves=[
   [1,.46,.32,.26,.16,.1,.08,.04],[1,.15,.7,.23,.26,.11,.18,.08],
   [1,.32,.23,.07,.11],[1,.52,.37,.18,.08,.06],
   [1,.06,.09,.43],[1,.8,.51,.24,.25,.14,.07],
   [1,.04,.31,.04,.13],[1,.31,.06,.12,.24],
   [1,.33,.17,.09],[1,.36,.29,.24,.14,.12,.07,.08,.04,.03]
 ].map(h=>Float32Array.from({length:size},(_,i)=>h.reduce((v,a,j)=>v+a*Math.sin(pi*i*(j+1)/size),0)/Math.sqrt(h.reduce((v,a)=>v+a*a,0))));
 const kicks=[[0,4,8,12],[0,6,10],[0,3,7,10,14],[0,6,8,11],[0,3,6,10,12],[0,2,6,8,10,14]];
 const patterns=[[0,3,4,7,8,10,12,14],[0,2,5,6,8,11,12,15],[0,3,6,7,9,10,12,14],
   [0,2,4,6,8,11,13,14],[0,3,5,6,8,10,13,15],[0,2,4,7,8,10,12,15]];
 async function compose(ctx,key,cancel){
   const song=byKey.get(key);
   const {root,bpm,kit,chords,hook,reply,beat}=song;
   const tick=rate*15/bpm,n=Math.round(tick*512);
   const buffer=ctx.createBuffer(2,n,rate),L=buffer.getChannelData(0),R=buffer.getChannelData(1);
   const bank=new Map();
   let seed=root*bpm+kit;
   function hit(type,midi,duration,step,level,pan=0){
     const id=type*1e5+midi*100+duration;
     let sample=bank.get(id);
     if(!sample){
       const len=Math.round(duration*tick);
       sample=new Float32Array(len);
       const hz=440*2**((midi-69)/12),inc=hz*size/rate,wave=waves[type];
       let previous=0;
       for(let j=0;j<len;j++){
         const t=j/rate,u=j/len;
         let value;
         if(type>=10){
           seed=(Math.imul(seed,1664525)+1013904223)>>>0;
           const noise=seed/2147483648-1;
           if(type===10)value=Math.sin(pi*(49*t+2.3*(1-Math.exp(-70*t))))*Math.exp(-13*t)+.24*noise*Math.exp(-420*t);
           if(type===11)value=(.6*noise+.42*Math.sin(pi*188*t))*Math.exp(-17*t);
           if(type===12)value=(noise-previous)*Math.exp(-60*t);
           if(type===13)value=(noise-previous)*Math.exp(-5*t);
           if(type===14)value=Math.sin(pi*(95*t+1.25*(1-Math.exp(-45*t))))*Math.exp(-9*t);
           previous=noise;
         }else{
           const pad=type===9,pluck=type===7||type===4;
           const a=j*inc;
           value=wave[Math.floor(a)&2047];
           if(pad||type===0||type===5)value=.56*value+.44*wave[Math.floor(a*1.006)&2047];
           value*=Math.min(1,t/(pad?.065:type===3?.022:.004))*(1-u**(pad?4:2))*(pluck?Math.exp(-7*t):1);
         }
         sample[j]=value*Math.min(1,(len-j)/100);
       }
       bank.set(id,sample);
     }
     const l=level*(1-pan),r=level*(1+pan);
     for(let j=0,k=Math.round(step*tick);j<sample.length;j++,k++){
       if(k>=n)k-=n;
       L[k]+=sample[j]*l;R[k]+=sample[j]*r;
     }
   }
   const note=d=>root+[0,2,3,5,7,8,10][d%7]+12*Math.floor(d/7);
   for(let bar=0;bar<32;bar++){
     if(cancel())return null;
     const s=16*bar,d=Number(chords[bar%8]),drop=bar>=16&&bar<20;
     const big=bar>=24||bar>=8&&bar<16;
     const chord=note(d)-(d>=4?12:0);
     const drum=(type,i,gain,pan=0)=>hit(type,0,type===13?8:type===12?1:3,s+i,gain,pan);
     if(bar%8===0)drum(13,0,.115,-.22);
     if(!drop){
       for(const i of kicks[beat])drum(10,i,.49);
       for(const i of (beat===2?[8]:[4,12]))drum(11,i,.37);
       for(let i=0;i<16;i+=big&&beat===1?1:2)drum(12,i,i%4===2?.138:.061,i%4?.3:-.28);
       if(beat===4||beat===3||bar%4===3)for(const i of [3,6,11,14])drum(14,i,.18,i%2?.33:-.33);
       if(bar%8===7)for(const i of [13,14,15,15.5])drum(11,i,.09+(i-13)*.066);
     }else drum(14,0,.33);
     for(const i of (drop?[0,8]:beat===0?[0,2,6,10,14]:patterns[beat])){
       hit(8,chord+(i===14?7:0),drop?7:1.94,s+i,drop?.16:.228);
     }
     for(let j=0;j<3;j++){
       const pitch=note(d+j*2)+12-(d>=4?12:0);
       hit(9,pitch,16.6,s,.081+.022*Number(drop),(j-1)*.47);
       if(big)hit(3,pitch,3.8,s+8,.074,(1-j)*.28);
     }
     const arp=[0,4,2,7,4,2,7,9];
     if(kit!==1||big)for(let i=0;i<8;i++){
       const degree=d+arp[(i+kit+bar%2)%8];
       hit(7,note(degree)+12,2.8,s+i*2+.02,.074,i%2?.59:-.59);
     }
     const phrase=(bar%4<2)!==(bar>=20&&bar<24)?hook:reply;
     const rhythm=patterns[(beat+(bar%4===3?1:0))%6];
     for(let j=0;j<4;j++){
       const k=bar%2*4+j,degree=Number(phrase[k]);
       const start=rhythm[j*2],len=(rhythm[j*2+2]??16)-start;
       const pitch=note(degree)+12+(big&&bar%4===3&&j===3?12:0);
       const voice=drop?7:kit;
       const length=len*(kit===1||kit===2?.73:.98);
       hit(voice,pitch,length,s+start,.179);
       hit(voice,pitch,length,s+start+3,.043,bar%2?.58:-.58);
       if(big)hit(5,pitch-12,length,s+start,.089);
       if(big&&j===1)hit(3,note(d+4)+12,3.5,s+rhythm[3],.087,-.21);
     }
     // Yield between sections so rendering cannot monopolise the game thread.
     if(bar%4===3)await new Promise(resolve=>setTimeout(resolve,0));
   }
   for(let start=0;start<n;start+=65536){
     if(cancel())return null;
     const end=Math.min(n,start+65536);
     for(let i=start;i<end;i++){
       L[i]=.91*Math.tanh(1.29*L[i]);R[i]=.91*Math.tanh(1.29*R[i]);
     }
     if(end<n)await new Promise(resolve=>setTimeout(resolve,0));
   }
   return buffer;
 }
 // Hosted games render on a short-lived worker. The local preview and
 // restrictive hosts retain the same score with cooperative scheduling.
 const url=globalThis.document?.currentScript?.src;
 async function render(ctx,key,cancel=()=>false){
   if(!url||!globalThis.Worker||location.protocol==='file:')return compose(ctx,key,cancel);
   let worker,timer;
   try{
     worker=new Worker(url);
     const channels=await new Promise((resolve,reject)=>{
       worker.onmessage=e=>resolve(e.data);
       worker.onerror=e=>{e.preventDefault();reject(new Error('Music worker unavailable'))};
       worker.onmessageerror=reject;
       timer=setInterval(()=>{if(cancel())resolve(null)},160);
       worker.postMessage(key);
     });
     if(!channels||cancel())return null;
     const buffer=ctx.createBuffer(2,channels[0].length,rate);
     channels.forEach((data,i)=>buffer.getChannelData(i).set(data));
     return buffer;
   }catch{
     return compose(ctx,key,cancel);
   }finally{
     clearInterval(timer);worker?.terminate();
   }
 }
 if(typeof WorkerGlobalScope!=='undefined'&&globalThis instanceof WorkerGlobalScope){
   globalThis.onmessage=async({data:key})=>{
     const channels=[];
     await compose({createBuffer(count,n){
       for(let i=0;i<count;i++)channels.push(new Float32Array(n));
       return {getChannelData:i=>channels[i]};
     }},key,()=>false);
     globalThis.postMessage(channels,channels.map(x=>x.buffer));
   };
 }
 return {songs,select,render,has:key=>byKey.has(key)};
})();
