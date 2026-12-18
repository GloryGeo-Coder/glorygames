'use strict';
const Listen=(()=>{
 const {stops,draft,fresh,target,signature,plan,read}=ListenRules;
 const direct=location.pathname.endsWith('/Safari-Tycoon-The-Listening-Post.html')||location.hash==='#listen';
 const key='wga.safari.listen.v1'+(direct?'.practice':Night.suffix);
 const origin=()=>direct?{cash:1105,tank:4,capacity:17,health:100,habitat:10,installed:true,covered:true,battery:1,spill:2}:Night.ending();
 let p,v,fast=false,stored=true,bus;
 const done=()=>p.log.length===3;
 const index=()=>p.log.length-Number(p.stage==='report');
 const stop=()=>stops[index()];
 const primary=()=>p.stage==='watch'?'fast42':p.stage==='report'?done()?'book42':'next42':p.found?'quiet42':'scan42';
 function start(){
   try{p=JSON.parse(localStorage.getItem(key));v=read(p)}catch{p=null}
   if(direct){p??=fresh(origin());p.active=true;v=read(p)}
   else if(p&&(!Night.finished||!sameBase()))p.active=false;
 }
 function sameBase(){const base=origin();return Object.keys(base).every(k=>p.base[k]===base[k])}
 function store(){
   try{localStorage.setItem(key,JSON.stringify(p));stored=true}
   catch{stored=false;note('Storage unavailable. Keep this tab open.')}
 }
 function refresh(){v=read(p);fast=false;pan=0;store();close()}
 function view(){
   const b=p.base,j=index(),report=p.stage==='report';
   return {tank:b.tank,capacity:b.capacity,covered:b.covered,installed:b.installed,habitat:b.habitat,
    listen:true,night:true,gate:true,season:true,dry:true,sharing:true,fixed:3,service:1,week:0,shift:2,
    growth:b.habitat/12,weather:{wind:1,rain:0,heat:0},watering:true,progress:1,elapsed:1,birdBath:false,
    j,site:stop().x,lamps:[],sample:p.sample,watch:p.stage!=='scan',u:report?1:p.u};
 }
 function lens(){
   const a=view(),narrow=innerWidth<innerHeight;
   return {x:a.site+(a.watch&&narrow?(a.u-.5)*166:0),y:a.watch?(narrow?641:672):520,
    width:a.watch?(narrow?338:900):1600,height:a.watch?560:900};
 }
 function hud(){
   document.body.dataset.stage='dry';document.body.dataset.run='night-'+p.stage;
   if(!$('land').dataset.dry){$('land').src=window.dryPlate||'dry.webp';$('land').dataset.dry='1'}
   const d=stop(),n=index()+1;
   $('cash').parentElement.title='Reserve coins';$('cash').textContent=coins(v.cash);
   $('health').textContent=p.base.health+'%';$('day').textContent=d.time;
   const top='4.2 · After Sunset　/　'+n+' of 3';
   let bar;
   if(p.stage==='scan'){
     task(top,p.found?d.name:n===1?'The Listening Post':'Find the '+d.name.toLowerCase(),
       p.found?'Call located. Quiet the tour so the group can watch from a distance.':'Match the call on one of three receivers. Use sound or the pulse patterns.');
     bar=btn(primary(),p.found?'Manage visitors':'Listen in',true)+btn('book42','Field log');
   }else if(p.stage==='watch'){
     task(top,d.name,d.fact);
     bar=btn('call42','Hear call')+btn('fast42',fast?'Normal pace':'Speed up',true);
   }else{
     task(top,done()?'Night survey complete':d.name,done()?v.guests+' guests joined the quiet tours. '+v.guests*5+' coins earned.':
      'Sighting logged. '+v.guests+' guests so far. Next watch at '+stops[n].time+'.');
     bar=done()?btn('toTrap','4.3 →',true)+btn('book42','Report')+btn('reset42','Replay'):btn('next42','Next watch →',true)+btn('book42','Field log');
   }
   $('bar').innerHTML=bar;$('map').innerHTML='';
 }
 // Start, length, pitch contour. The same envelopes draw the muted patterns.
 const songs=[
  [[0,.37,437,488,348],[.57,.49,348,385,287]],
  [[0,.12,1450,2450,1990],[.23,.14,1530,2230,1750],[.48,.19,1760,2600,1450]],
  [[0,.19,480,920,530],[.35,.88,486,820,407]]
 ];
 function stopCall(){
   if(!bus)return;
   bus.gain.setTargetAtTime(0,ctx.currentTime,.012);bus=null;
 }
 function play(k,side=0){
   stopCall();
   if(!s.sound||!ctx)return;
   bus=ctx.createGain();bus.gain.value=.11;
   if(ctx.createStereoPanner){
     const pan=ctx.createStereoPanner();pan.pan.value=side*.65;bus.connect(pan);pan.connect(ctx.destination);
   }else bus.connect(ctx.destination);
   const t0=ctx.currentTime+.05;
   for(const [at,len,a,b,c] of songs[k]){
     for(let h=1;h<=3;h++){
       const o=ctx.createOscillator(),g=ctx.createGain(),t=t0+at;
       const level=[1,.46,.6][k]/(h===1?1:h*(k===2?1.5:4));
       o.frequency.setValueAtTime(a*h,t);
       o.frequency.exponentialRampToValueAtTime(b*h,t+len*.32);
       o.frequency.exponentialRampToValueAtTime(c*h,t+len);
       if(k===2&&len>.5){
         const vibrato=ctx.createOscillator(),amount=ctx.createGain();
         vibrato.frequency.value=7;amount.gain.value=16*h;vibrato.connect(amount);amount.connect(o.frequency);
         vibrato.start(t);vibrato.stop(t+len);
       }
       g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+len*.17);
       g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);g.connect(bus);o.start(t);o.stop(t+len+.01);
     }
   }
 }
 function wave(k){
   const bars=Array.from({length:52},(_,i)=>{
     const t=i*.025,n=songs[k]?.find(([at,len])=>t>=at&&t<at+len);
     const h=n?3+22*Math.sin(Math.PI*(t-n[0])/n[1])**.7:2;
     return '<b style="height:'+h.toFixed(1)+'px"></b>';
   }).join('');
   return '<span class="wave42" aria-hidden="true">'+bars+'</span>';
 }
 const names=['West','Centre','East'];
 function focus(id){$('choices').querySelector('[data-do="'+id+'"]')?.focus({preventScroll:true})}
 function scan(id,wrong=false){
   const j=index(),k=p.sample<0?-1:signature(p.seed,j,p.sample);
   const caption=(k<0?'Pick a receiver':stops[k].clue);
   show('scan42','Wildlife radio · '+(s.sound&&ctx?'Sound on':'Visual mode'),stop().name,
    '<p>Find the receiver that matches the guide call.</p>',
    '<div class="radio42">'+btn('ref42','▶ Guide call'+wave(j)+'<span>'+stop().clue+'</span>')+
    '<div class="signal42" role="status"><strong>'+(k<0?'Receiver':names[p.sample])+'</strong>'+wave(k)+(wrong?'Try again · ':'')+caption+'</div></div>'+
    '<div class="row31 options42">'+names.map((name,i)=>btn('mic42-'+i,'▶ '+name,false,'aria-pressed="'+(p.sample===i)+'"')).join('')+'</div>'+
    '<div class="row31 options42">'+back()+btn('mark42','Log signal',k>=0,k<0?'disabled':'')+'</div>');
   focus(id);
   if(!id||id==='ref42')play(j);else if(!wrong)play(k,p.sample-1);
 }
 function quiet(id){
   const d=stop(),q=plan(index(),v,p);
   const opt=(k,a,b,c)=>btn(k+'42',a+'<span>−'+b+' noise</span><small>'+c+'</small>',false,'aria-pressed="'+p[k]+'"');
   show('quiet42',d.name+' · '+v.radios+' briefings left','Quiet the tour',
    '<p>Keep noise at '+d.limit+' or less. Each guest earns 5 coins. Save one radio briefing for the last watch.</p>',
    '<div class="row31 options42">'+opt('brief','Radio','2','1 briefing')+opt('split','Split tour','2','−1 guest')+opt('detour','Reroute','3','−2 guests')+'</div>'+
    '<div class="meter41" role="status">Noise '+q.noise+' / '+d.limit+'　Guests '+q.guests+' / '+d.visitors+'<b>'+(q.reason||'Clear to watch · +'+5*q.guests+' coins')+'</b></div>'+
    '<div class="row31 options42">'+back()+btn('go42','Watch →',!q.reason,q.reason?'disabled':'')+'</div>');
   focus(id);
 }
 function journal(){
   const rows=stops.map((d,i)=>'<p>'+d.time+' · '+(i<p.log.length?'✓ '+d.name+' · '+names[p.log[i].sample]:'Awaiting call')+'</p>').join('');
   show('book42','After Sunset · '+p.log.length+'/3',done()?'Night Listener':'Listening log',
    '<div class="log41">'+rows+'<p>'+v.guests+' guests · '+5*v.guests+' coins · '+v.radios+' briefings left</p><p>'+
    (done()?'★ Night Listener'+(v.guests>=16?'　★ Quiet host':'')+(!v.misses?'　★ Keen ears':''):
    'Bring 16 guests for Quiet host. Log all three calls without a wrong guess for Keen ears. Replay any signal as often as you like.')+'</p></div>',
    (done()?btn('toTrap','Start 4.3 →',true):'')+btn('back',done()?'Watch wildlife':'Back',!done())+(!direct?btn('return41','Return to 4.1'):''));
 }
 function action(id){
   if(id==='toListen'&&Night.finished){
     if(!p||!sameBase())p=fresh(origin());p.active=true;refresh();return true;
   }
   if(!p?.active)return true;
   stopCall();
   if(['back','sound','follow','pad'].includes(id))return false;
   if(id==='pause'){
     store();show(id,'After Sunset · 4.2','The Listening Post','<p>'+(stored?'Saved on this device.':'Storage unavailable. Keep this tab open.')+'</p>',
      btn('back','Resume',true)+btn('sound','Sound '+(s.sound?'on':'off'))+btn('pad','Set up controller')+(!direct?btn('return41','Return to 4.1'):'')+btn('reset42','Restart 4.2'));
   }else if(id==='return41'&&!direct){p.active=false;refresh()}
   else if(id==='reset42')show(id,'The Listening Post','Restart the survey?','Earlier missions stay saved.',back()+btn('restart42','Restart 4.2'));
   else if(id==='restart42'&&mode==='reset42'){p=fresh(origin(),(p.seed+1)%6);refresh()}
   else if(id==='book42')journal();
   else if(id==='fast42'&&p.stage==='watch'){fast=!fast;hud()}
   else if(id==='call42'&&p.stage==='watch'){if(s.sound&&ctx)play(index());else note(stop().clue)}
   else if(id==='next42'&&p.stage==='report'&&!done()){p.stage='scan';refresh()}
   else if(p.stage==='scan'){
     if(!p.found){
       if(id==='scan42')scan();
       else if(mode==='scan42'){
         if(id==='ref42')scan(id);
         else if(/^mic42-[012]$/.test(id)){p.sample=+id.at(-1);store();scan(id)}
         else if(id==='mark42'&&p.sample>=0){
           if(p.sample!==target(p.seed,index())){p.tries=Math.min(99,p.tries+1);store();scan(id,true)}
           else{p.found=true;refresh();tone(880,.25,.04)}
         }
       }
     }else if(id==='quiet42')quiet();
     else if(mode==='quiet42'){
       if(['brief42','split42','detour42'].includes(id)){const k=id.slice(0,-2);p[k]=!p[k];store();quiet(id)}
       else if(id==='go42'&&!plan(index(),v,p).reason){p.stage='watch';refresh();play(index())}
     }
   }
   return true;
 }
 function tick(dt){
   if(p.stage!=='watch')return;
   const u=p.u;p.u=Math.min(1,p.u+dt*(fast?5:1)/12);
   if(p.u<1){layout();if(Math.floor(p.u*80)!==Math.floor(u*80))store();return}
   const {sample,found,tries,brief,detour,split}=p;p.log.push({sample,found,tries,brief,detour,split});
   Object.assign(p,draft(),{stage:'report',u:0});refresh();
   [330,494,660,784].forEach((f,i)=>tone(f,.4,.03,i*.16));if(done())journal();
 }
 return {suffix:direct?'.listen':Night.suffix,get finished(){return !!p?.active&&done()},
   ending:()=>({...p.base,cash:v.cash,guests:v.guests}),start,store,hud,lens,action,tick,primary,view,get active(){return !!p?.active}};
})();
