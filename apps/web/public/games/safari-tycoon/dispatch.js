'use strict';
const Dispatch=(()=>{
 const direct=location.pathname.endsWith('/Safari-Tycoon-Two-on-the-Radio.html')||location.hash==='#dispatch';
 const key='wga.safari.dispatch.v1'+(direct?'.practice':Tour.direct?'.tour':Corridor.direct?'.corridor':Grass.direct?'.grass':Patrol.direct?'.patrol':Water.direct?'.water':Bank.sample?'.bank':'');
 const {fresh,shifts,routes,guides,clock,conflict,durations,read,onTime}=DispatchRules;
 let p,v,stored=true,fast=false;
 const done=()=>p.log.length===3;
 const view=()=>DispatchMotion.view(p);
 function start(){
   try{p=JSON.parse(localStorage.getItem(key));v=read(p)}catch{p=null}
   if(direct){p??=fresh({cash:905,health:100,tank:3});p.active=true;v=read(p)}
   else if(p&&!Tour.finished)p.active=false;
 }
 function store(){
   try{localStorage.setItem(key,JSON.stringify(p));stored=true}
   catch{stored=false;note('Storage unavailable. Keep this tab open.')}
 }
 function refresh(){v=read(p);pan=0;fast=false;store();close()}
 function enter(stage){p.stage=stage;p.u=0;refresh()}
 function lens(){
   const g=view(),[a,b]=g.cars;
   let x=(a.x+b.x)/2+62;
   const target=g.shift===2?1300:953;
   if(g.stage==='out')x+=Math.max(0,(p.u-.53)/.47)*(target-460);
   if(g.stage==='radio')x=target;
   if(g.stage==='pass')x=target+115*Math.sin(p.u*Math.PI);
   if(g.stage==='home'){
     const follow=g.cars[p.release===2?1:1-p.release].x+65;
     x=follow+(target-follow)*Math.max(0,1-4*p.u)**2;
   }
   return {x,y:490,width:1600,height:900};
 }
 function hud(){
   document.body.dataset.stage='dispatch';
   if(!$('land').dataset.tour){
     $('land').src=window.tourPlate||'tour.webp';$('land').dataset.tour='1';
     for(const name of ['corridor','grass','spring','bank'])delete $('land').dataset[name];
   }
   const {shift:j,stage}=view(),d=shifts[j];
   document.body.dataset.run=stage;
   document.body.dataset.light=j;
   $('cash').textContent=coins(v.cash);$('health').textContent=v.health+'%';$('day').textContent='Shift '+(j+1)+'/3';
   const top='2.4　/　'+d.count+' animals',book=btn('book24','Logbook');
   let bar='';
   if(stage==='plan'){
     task(top,j?d.name:'Two on the Radio',[
       'Meet Sipho, our second guide. Schedule both jeeps from one boarding bay.',
       'The giraffes have moved north. Check both departure boards before sending the jeeps.',
       'Leave room for the elephant family. Both roads cross their path.'
     ][j]);
     bar=btn('board24','Schedule jeeps',true)+book;
   }else if(stage==='radio'){
     task(top,'Radio check',d.call+' Send the clear jeep for 20 extra coins or hold both.');
     bar=btn('send240','Naledi<span>River Bend</span>',false,'aria-label="Send Naledi on River Bend"')+btn('send241','Sipho<span>Grassland Loop</span>',false,'aria-label="Send Sipho on Grassland Loop"')+btn('send242','Hold both');
   }else if(stage==='arrived'){
     task(top,done()?'Head Guide':'Back at the lodge',d.name+' · +'+v.fares[j]+' coins. '+(done()?'Six tours completed.':'Both jeeps are back.'));
     bar=done()?btn('toDry','3.1 →',true)+btn('book24','Logbook')+btn('reset24','Replay'):btn('next24','Next shift →',true)+book;
   }else{
     const first=p.slots[0]<p.slots[1]?0:1;
     if(stage==='out')task(top,d.name,guides[first]+' at '+clock(j,p.slots[first])+' · '+guides[1-first]+' at '+clock(j,p.slots[1-first])+'. Both stop for a radio check.');
     if(stage==='pass')task(top,p.release===2?'Both engines off':guides[p.release]+' goes ahead',[
       'Let the impalas reach the meadow.','Keep the near road clear for the impalas.','Watch for the last calf before moving.'
     ][j]);
     if(stage==='home')task(top,'All clear',p.release===2?'Returning one jeep at a time.':guides[1-p.release]+' can now bring the visitors home.');
     bar=btn('follow','Centre')+btn('speed24',fast?'Normal pace':'Speed up',true);
   }
   $('map').innerHTML='';$('bar').innerHTML=bar;
 }
 function board(focus){
   const j=p.log.length,d=shifts[j],reason=conflict(j,p.slots);
   const rows=guides.map((guide,i)=>{
     const slots=[0,1,2,3].map(slot=>{
       const blocked=d.closed[i].includes(slot),selected=slot===p.slots[i],wish=d.request[i]===slot;
       const hint=blocked?d.traffic[i]:wish?'★ +15':'Open';
       return btn('slot24'+i+slot,clock(j,slot)+'<span>'+hint+'</span>',false,
         'aria-pressed="'+selected+'" data-access="'+(blocked?'closed':'free')+'" aria-label="'+guide+' '+clock(j,slot)+' '+hint+'"');
     }).join('');
     return '<div class="line24"><b>'+guide+' · '+routes[i]+'</b><div>'+slots+'</div></div>';
   }).join('');
   show('board24',d.name+'　/　Shift '+(j+1),'Departure board',
     '<p>One bay. Use different times, avoid red crossings and match ★ requests for 15 coins each.</p>',
     rows+'<div class="status24" role="status">'+(reason||'Both clear · '+(160+15*onTime(j,p.slots))+' coins before the radio bonus.')+'</div>'+
     '<div class="actions24">'+btn('back','Back')+btn('depart24','Dispatch →',true,'aria-disabled="'+!!reason+'"')+'</div>');
   if(focus)$('choices').querySelector('[data-do='+focus+']').focus({preventScroll:true});
 }
 function journal(){
   const rows=p.log.map((e,j)=>'<p class="row24"><b>'+shifts[j].name+' · +'+v.fares[j]+'</b><br>Naledi '+clock(j,e.slots[0])+'　 Sipho '+clock(j,e.slots[1])+'<br>'+(e.release===2?'Held both jeeps':guides[e.release]+' cleared first')+'</p>').join('');
   show('book24','Two on the Radio　/　'+p.log.length+' of 3',done()?'★ Head Guide':'Guide logbook',
     '<p>Gold · Naledi on River Bend<br>Teal · Sipho on Grassland Loop</p>'+rows+
     '<p>Fares · '+(v.cash-p.base.cash)+' coins　 Water · '+v.tank+'/9</p>'+
     '<b>'+(v.requests===6&&v.priority===3?'★ Perfect Timing earned':'Perfect Timing')+'</b><p>Match all six bookings ('+v.requests+'/6) and send the clear jeep first on all three calls ('+v.priority+'/3).</p>',
     (done()?btn('toDry','3.1 · The Last Drop →',true):'')+btn('back','Back to reserve',!done())+(!direct?btn('return23','Return to 2.3'):''));
 }
 function action(id){
   if(id==='toDispatch'&&Tour.finished){p??=fresh(Tour.ending());p.active=true;refresh();return true}
   if(['back','sound','pad','follow'].includes(id))return false;
   if(id==='pause'){
     store();show('pause','Safari Tycoon　/　2.4','Two on the Radio','<p>'+(stored?'Saved on this device.':'Session only. Keep this tab open.')+' Each guide earns 80 coins. Pick a safe time for each jeep, then check the radio before releasing either one. Drag to look around.</p>',
       btn('back','Resume',true)+btn('sound','Sound '+(s.sound?'on':'off'))+btn('pad','Set up controller')+
       (!direct?btn('return23','Return to 2.3'):'')+btn('reset24','Restart 2.4'));
   }else if(id==='return23'&&!direct){p.active=false;refresh()}
   else if(id==='book24')journal();
   else if(id==='reset24')show(id,'Mission 2.4','Restart all three shifts?','This clears only the 2.4 schedule and logbook.',back()+btn('restart24','Restart 2.4'));
   else if(id==='restart24'&&mode==='reset24'){p=fresh(direct?p.base:Tour.ending());refresh()}
   else if(id==='speed24'){fast=!fast;hud()}
   else if(p.stage==='plan'){
     if(id==='board24')board();
     else if(/^slot24[01][0-3]$/.test(id)){
       p.slots[+id.at(-2)]=+id.at(-1);store();board(id);
     }else if(id==='depart24'){
       const reason=conflict(p.log.length,p.slots);
       if(reason){tone(210,.14,.036);board(id)}
       else enter('out');
     }
   }else if(p.stage==='radio'&&/^send24[012]$/.test(id)){
     const choice=Number(id.at(-1)),d=shifts[p.log.length];
     if(choice!==2&&choice!==d.clear){
       show('warning24','Safety stop','Keep '+guides[choice]+' parked',d.call,btn('back','Check radio',true));return true;
     }
     p.release=choice;enter('pass');
   }else if(id==='next24'&&p.stage==='arrived'&&!done())enter('plan');
   return true;
 }
 function tick(dt){
   let duration=durations[p.stage];if(!duration)return;
   if(p.stage==='out'&&p.log.length===2)duration=19;
   const prev=p.u;p.u=Math.min(1,prev+dt*(fast?4:1)/duration);
   if(p.u<1){
     layout();if(Math.floor(prev*30)!==Math.floor(p.u*30))store();return;
   }
   if(p.stage==='out'){enter('radio');tone(660,.11,.03);tone(880,.16,.03,.14)}
   else if(p.stage==='pass')enter('home');
   else{
     p.log.push({slots:p.slots,release:p.release});p.slots=[-1,-1];p.release=null;enter('arrived');
     [494,587,740,988].forEach((f,i)=>tone(f,.4,.03,i*.15));if(done())journal();
   }
 }
 return {direct,get finished(){return !!p?.active&&done()},ending(){const {cash,health,tank}=v;return {cash,health,tank}},
   start,store,hud,view,action,tick,lens,get active(){return !!p?.active}};
})();
