'use strict';
const Tour=(()=>{
 const direct=location.pathname.endsWith('/Safari-Tycoon-The-First-Safari.html')||location.hash==='#tour';
 const slot='wga.safari.tour.v1'+(direct?'.practice':Corridor.direct?'.corridor':Grass.direct?'.grass':Patrol.direct?'.patrol':Water.direct?'.water':Bank.sample?'.bank':'');
 const {routes,drives,read,issue,quote}=TourRules;
 const fresh=base=>({active:true,base,log:[],stage:'plan',u:0,trip:null});
 let p,v,stored=true,fast=false;
 const done=()=>v.day===3,day=()=>v.day-Number(p.stage==='arrived');
 const road=trip=>trip.route^Number(trip.detour);
 function start(){
   try{p=JSON.parse(localStorage.getItem(slot));v=read(p)}catch{p=null}
   if(direct){p??=fresh({cash:560,health:98,tank:3});p.active=true;v=read(p)}
   else if(p&&!Corridor.finished)p.active=false;
 }
 function store(){
   try{localStorage.setItem(slot,JSON.stringify(p));stored=true}
   catch{stored=false;note('Storage unavailable · keep this tab open')}
 }
 function enter(stage){
   p.stage=stage;p.u=0;delete p.auto;v=read(p);fast=false;pan=0;store();close();
 }
 function view(){
   const {stage,u}=p,j=day(),trip=p.trip||p.log[j],route=trip?.route??drives[j].requested;
   const detour=!!trip?.detour,traffic=drives[j].traffic[route];
   const crossing=stage==='watch'||stage==='bypass'?u:['clear','finish','arrived'].includes(stage)?1:0;
   return {tour:true,day:j,traffic,stage,route,detour,crossing,u,...TourMotion.vehicle(stage,u,route,detour)};
 }
 function lens(){
   const g=view(),at=g.stage;
   let x=g.x;
   if(at==='plan')x=232;
   else if(at==='gate')x=706;
   else if(at==='watch')x=920+360*clamp((g.u-.48)/.49,0,1);
   else if(at==='clear')x=734;
   else if(at==='approach')x+=53+158*g.u;
   else if(at==='finish'&&!g.detour)x+=239*(1-g.u);
   return {x,y:492,width:1600,height:900};
 }
 function hud(){
   document.body.dataset.stage='tour23';
   if(!$('land').dataset.tour){
     $('land').src=window.tourPlate||'tour.webp';$('land').dataset.tour='1';
     delete $('land').dataset.corridor;delete $('land').dataset.grass;
     delete $('land').dataset.spring;delete $('land').dataset.bank;
   }
   const j=day(),r=drives[j],g=view(),stage=p.stage;
   document.body.dataset.drive=stage;
   $('cash').textContent=coins(v.cash);$('health').textContent=v.health+'%';$('day').textContent='Tour '+(j+1)+'/3';
   const top='2.3　/　'+r.animals+' animals',book=btn('log23','Journal'),speed=btn('speed23',fast?'Normal pace':'Speed up');
   let bar='',map='';
   if(stage==='plan'){
     const last=v.visits.indexOf(2);
     task('The First Safari　/　'+r.animals+' animals',j?'Drive '+(j+1)+' of 3':'Welcome aboard',
       last>=0?'Finish on '+routes[1-last]+' to serve both routes.':'Guests request '+routes[r.requested]+' (+20 coins). Cover both routes in three drives.');
     map=routes.map((name,k)=>pin('road23'+k,name,710,k?658:442,issue(v,k,false)?'blocked':'selected')).join('');
     bar=btn('plan23','Compare routes',true)+book;
   }else if(stage==='gate'){
     task(top,g.traffic+' ahead',j===2?'The family needs both roads. Stop the engine and wait for the calf.':'Give the herd room. Stop for a photo or take the link road for 20 coins.');
     bar=btn('stop23','Engine off',true)+btn('divert23','Bypass')+btn('go23','Drive');
   }else if(stage==='watch'){
     task(top,g.traffic+' crossing',p.trip.image?'Photo saved. Let the last animal pass.':p.auto?'Auto shutter ready. Keep the engine off.':'Tap the shutter in the green zone, or use Auto. Keep the jeep still.');
     if(!p.trip.image)map='<div class="exposure23" aria-hidden="true"><b></b></div>';
     bar=(p.trip.image?'':btn('snap23','Shutter',true)+btn('auto23',p.auto?'Manual':'Auto'))+speed;
   }else if(stage==='clear'){
     task(top,'Trail clear',p.trip.image?'Photo saved · +15 coins at the lodge.':'All clear. Take the visitors back to the lodge.');
     bar=btn('go23','Continue drive →',true)+book;
   }else if(stage==='arrived'){
     task(top,done()?'Safari Guide':'Back at the lodge',routes[road(p.log[j])]+' · +'+v.fare+' coins. '+(done()?'Both routes served.':'Drive complete.'));
     bar=(done()?btn('toDispatch','2.4 →',true)+btn('log23','Journal')+btn('reset23','Replay'):btn('next23','Next tour →',true)+book)+btn('follow','Centre');
   }else{
     task(top,stage==='bypass'?'Taking the link road':routes[road(p.trip)],stage==='approach'?'The driver will stop before the wildlife crossing.':'Keep the road clear for the next herd.');
     bar=btn('follow','Centre')+speed;
   }
   $('map').innerHTML=map;$('bar').innerHTML=bar;
   if(stage==='watch')meter();
 }
 function compare(){
   const d=drives[v.day];
   show('plan23','Drive '+(v.day+1)+'　/　'+d.animals+' animals','Where to today?',
    '<p>Each drive pays 80 coins. Guests add 20 for '+routes[d.requested]+'. Serve each route at least once.</p>'+
    '<p><b>River Bend</b> follows the upper riverbank. <b>Grassland Loop</b> skirts the near meadow. The driver stops at the first herd.</p>',
    routes.map((name,i)=>btn('road23'+i,name+'<span>'+d.traffic[i]+'<br>'+v.visits[i]+' of 2 tours</span>')).join('')+back());
 }
 function journal(){
   show('log23','The First Safari　/　'+v.day+' of 3',done()?'★ Safari Guide':'Visitors’ field book',
     '<div class="prints14">'+drives.map((d,j)=>{
       const e=p.log[j];
       const img=e?.image?'<button data-do="photo23'+j+'"><img alt="'+d.traffic[e.route]+'" src="'+e.image+'"></button>':'<div>'+(e?'✓':'?')+'</div>';
       return '<figure>'+img+'<figcaption>'+(e?routes[road(e)]:'Drive '+(j+1))+'</figcaption></figure>';
     }).join('')+'</div><p>River Bend · '+v.visits[0]+'　 Grassland Loop · '+v.visits[1]+'</p>'+
     '<p>Fares earned · '+(v.cash-p.base.cash)+' coins. Bypasses · '+v.detours+'. Tank · '+v.tank+'/9.</p>'+
     '<b>'+(v.photos===3?'★ Field Naturalist earned':'Field Naturalist · '+v.photos+'/3')+'</b><p>Photograph a crossing on each tour. Each photo earns 15 coins. Tap a photo to enlarge it.</p>',
     (done()?btn('toDispatch','2.4 · Two on the Radio →',true):'')+btn('back',done()?'Watch wildlife':'Continue',!done())+(!direct?btn('return22','Return to 2.2'):''));
 }
 const inFrame=()=>p.u>=.34&&p.u<=.68;
 function meter(){
   const needle=$('map').querySelector('.exposure23 b');
   if(!needle)return;
   needle.style.left=p.u*100+'%';
   const b=$('bar').querySelector('[data-do=snap23]');
   const label=inFrame()?'Snap now!':'Shutter';
   if(b.textContent!==label)b.textContent=label;
 }
 function photo(){
   if(p.trip.image)return;
   if(!inFrame()){note(p.u<.34?'Wait for the green band.':'The herd has passed the camera.');return}
   const g=view(),a=TourMotion.crossing(g,0),size=g.traffic==='Impalas'?230:g.traffic==='Zebras'?268:342;
   const canvas=document.createElement('canvas');canvas.width=canvas.height=360;
   const c=canvas.getContext('2d'),y=clamp(a.ground-(g.traffic==='Giraffes'?108:g.traffic==='Elephants'?78:49),size/2,900-size/2);
   for(const id of ['land','under','wild','over']){
     const img=$(id),kx=(img.naturalWidth||img.width)/1600,ky=(img.naturalHeight||img.height)/900;
     c.drawImage(img,(a.x-size/2)*kx,(y-size/2)*ky,size*kx,size*ky,0,0,360,360);
   }
   p.trip.image=canvas.toDataURL('image/jpeg',.88);
   store();tone(950,.1,.03);hud();layout();
 }
 function action(id){
   if(id==='toTour'&&Corridor.finished){p??=fresh(Corridor.ending());p.active=true;enterSaved();return true}
   if(['back','sound','pad','follow'].includes(id))return false;
   if(id==='pause'){
     store();
     show('pause','Safari Tycoon　/　2.3','The First Safari','<p>'+(stored?'Checkpoint saved in this browser.':'Session only. Keep this tab open.')+' Select with a tap, Enter or A. Photograph with Space or X. Drag to look around.</p>',
       btn('back','Resume',true)+btn('sound','Sound '+(s.sound?'on':'off'))+btn('pad','Set up controller')+
       (!direct?btn('return22','Return to 2.2'):'')+btn('reset23','Restart 2.3'));
   }else if(id==='return22'&&!direct){p.active=false;enterSaved()}
   else if(id==='reset23')show(id,'Mission 2.3','Replay the three tours?','Replace only the 2.3 record and its photos.',back()+btn('restart23','Restart 2.3'));
   else if(id==='restart23'&&mode==='reset23'){p=fresh(direct?p.base:Corridor.ending());enter('plan')}
   else if(id==='log23')journal();
   else if(/^photo23[012]$/.test(id)&&mode==='log23'){
     const j=Number(id.at(-1)),e=p.log[j];
     if(e?.image)show('portrait','Drive '+(j+1),drives[j].traffic[e.route],'<img class="plate14" alt="Crossing" src="'+e.image+'">',btn('log23','Back to journal',true)+back());
   }else if(id==='speed23'){fast=!fast;hud()}
   else if(p.stage==='plan'){
     if(id==='plan23')compare();
     else if(/^road23[01]$/.test(id)){
       const route=+id.at(-1),problem=issue(v,route,false);
       if(problem)show('retry','Bookings','Rest this road',problem,btn('plan23','Choose again',true)+back());
       else{p.trip={route,detour:false,image:null};enter('approach')}
     }
   }else if(p.stage==='gate'){
     if(id==='stop23')enter('watch');
     else if(id==='go23')show('retry','Safety stop','Wildlife on the road','The jeep stays here until the last animal is safely across.',btn('stop23','Engine off',true)+back());
     else if(id==='divert23'){
       const problem=issue(v,p.trip.route,true),other=1-p.trip.route;
       if(problem)show('retry','Link road','Bypass closed',problem,btn('stop23','Engine off',true)+back());
       else show('divert23','Link road　/　−20 coins','Switch to '+routes[other]+'?',
         'Skip the photo stop. This tour counts for '+routes[other]+'. Final fare after fuel · '+(quote(v,p.trip.route,true,false).fare)+' coins.',btn('confirm23','Take bypass',true)+back());
     }else if(id==='confirm23'&&mode==='divert23'&&!issue(v,p.trip.route,true)){p.trip.detour=true;enter('bypass')}
   }else if(p.stage==='watch'){
     if(id==='snap23')photo();
     if(id==='auto23'){p.auto=!p.auto;if(p.auto&&inFrame())photo();else if(p.u>.68){p.auto=false;note('The herd has passed the camera.')}store();hud()}
   }else if(p.stage==='clear'&&id==='go23')enter('finish');
   else if(p.stage==='arrived'&&!done()&&id==='next23')enter('plan');
   return true;
 }
 function enterSaved(){v=read(p);pan=0;fast=false;store();close()}
 function tick(dt){
   const duration={approach:6,watch:v.day===2?19:12,bypass:12,finish:9}[p.stage];
   if(!duration)return;
   const prev=p.u;
   p.u=Math.min(1,prev+dt*(fast?4:1)/duration);
   if(p.stage==='watch'){meter();if(p.auto&&!p.trip.image&&p.u>=.5&&inFrame())photo()}
   if(p.u<1){layout();if(Math.floor(prev*20)!==Math.floor(p.u*20))store();return}
   if(p.stage==='approach'){enter('gate');tone(550,.22,.028)}
   else if(p.stage==='watch')enter('clear');
   else if(p.stage==='bypass')enter('finish');
   else{
     p.log.push(p.trip);p.trip=null;enter('arrived');
     [494,587,740,988].forEach((f,i)=>tone(f,.4,.031,i*.15));if(done())journal();
   }
 }
 return {direct,get finished(){return !!p?.active&&done()},ending(){const {cash,health,tank}=v;return {cash,health,tank}},
   start,action,tick,hud,view,lens,store,get active(){return !!p?.active},get watching(){return !!p?.active&&p.stage==='watch'}};
})();
