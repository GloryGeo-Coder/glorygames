'use strict';
const Peak=(()=>{
 const {read,fresh,blank,slots,targets}=PeakRules;
 const direct=location.hash==='#peak'||location.pathname.endsWith('/Safari-Tycoon-Peak-Passage.html');
 const key='wga.safari.peak.v1'+(direct?'.practice':Relay.suffix);
 const origin=()=>direct?{cash:1570,health:100,guests:8,tank:4,capacity:17,habitat:10,seed:0,covered:true,installed:true,fees:0,span:2}:Relay.ending();
 let p,v,stored=true,compact=false,fast=false,snap=0;
 const same=()=>Object.entries(origin()).every(([k,x])=>p.base[k]===x);
 const view=()=>PeakScene.view(p,v);
 const windowOpen=()=>p.stage==='watch'&&p.u>=.50&&p.u<=.8&&!p.photo;
 const primary=()=>({book:'plan53',arrive:'fast53',gate:'jeep53',watch:windowOpen()?'snap53':'fast53',report:v.end?'log53':'next53'})[p.stage];
 function start(){
   try{p=JSON.parse(localStorage.getItem(key));v=read(p)}catch{p=null}
   if(direct){p??=fresh(origin());p.active=true;v=read(p);store()}
   else if(p&&(!Relay.finished||!same()))p.active=false;
 }
 function store(){
   try{localStorage.setItem(key,JSON.stringify(p));stored=true;compact=false}
   catch{
     try{
       localStorage.setItem(key,JSON.stringify({...p,photo:'',log:p.log.map(o=>({...o,photo:''}))}));
       if(!compact)note('Progress saved. Photos are only available in this tab.');
       stored=true;compact=true;
     }catch{if(stored)note('Storage unavailable. Keep this tab open.');stored=false}
   }
 }
 const status=()=>!stored?'Storage unavailable. Keep this tab open.':compact?'Progress saved without photos.':'Saved on this device.';
 function refresh(){
   v=read(p);fast=false;snap=0;pan=0;store();close();tone(392,.2);
 }
 function lens(){
   const small=innerWidth<innerHeight,book=p.stage==='book';
   const x=PeakScene.focus(view());
   return {x:small?x:book?800:clamp(x,613,987),y:book?493:562,
     width:small?436:book?1580:1240,height:book?875:695};
 }
 function hud(){
   document.body.dataset.wave=String(v.j);document.body.dataset.stage='dry';document.body.dataset.run='peak-'+p.stage;
   if(!$('land').dataset.dry){$('land').src=window.dryPlate||'dry.webp';$('land').dataset.dry='1'}
   const {slot,plan:q}=v,top='5.3 · Peak Passage　/　'+slot.time;
   $('cash').textContent=coins(v.cash);
   $('health').textContent=(p.stage==='watch'?q.health:['arrive','gate'].includes(p.stage)?q.gate:v.health)+'%';
   $('day').textContent=v.served+'/36';$('map').innerHTML='';
   const log=btn('log53','Day plan');
   let bar;
   if(p.stage==='book'){
     task(top,slot.name+' · '+q.demand+' waiting',v.j===0?'Welcome '+targets.guests+' guests, earn '+targets.net+' net coins and finish at '+targets.health+'% welfare or higher.':
       v.served+' guests · +'+v.net+' net · '+v.relief+' relief shifts left. '+(v.j===2?'The calf needs extra quiet.':'Up to four unserved visitors can wait.'));
     bar=btn('plan53','Open bookings',true)+log;
   }else if(p.stage==='gate'){
     task(top,'Jeep at the gate','The herd has paused. Keep the jeep parked or spare a ranger to guide it around the ridge.');
     bar=btn('jeep53','Handle jeep',true)+log;
   }else if(p.stage==='report'){
     task(top,v.end?v.won?'Peak day complete':'Review your day':slot.name+' safely across',
       v.served+' guests · +'+v.net+' net · '+v.health+'% welfare.'+(v.end?'':v.queue?' Four visitors join the next queue.':''));
     bar=btn(primary(),v.end?'Day report':'Next tour →',true)+(v.end?btn('redo53','Revise tour'):log);
   }else{
     const watch=p.stage==='watch';
     task(top,slot.name+' · '+p.guests+' guests',!watch?'Keep the crossing clear. A visitor jeep is approaching the gate.':
       p.photo?'Portrait saved in your day report.':p.u>.8?'Photo window closed. Let the herd finish crossing.':'Photograph the herd when the camera lights up.');
     bar=(watch?btn('snap53',p.photo?'✓ Portrait':'Take photo',windowOpen(),windowOpen()?'':'disabled'):'')+
       btn('fast53',fast?'Normal':'Speed up')+(!watch?log:'');
   }
   $('bar').innerHTML=bar;
 }
 function choice(id,label,active){return btn(id,label,false,'aria-pressed="'+active+'"')}
 function plan(focus){
   const {slot,plan:q}=v;
   const seats=[4,8,12,16].filter(n=>n<=q.demand);
   const summary=q.problem||q.guides+(q.guides===1?' guide · ':' guides · ')+q.gate+'% welfare · +'+q.net+' net before jeep';
   show('plan53',slot.time+' · '+q.demand+' waiting · '+v.relief+' relief left',slot.name+' · Tickets',
     '<p>Two guides per tour. A third uses one relief shift. Keep welfare at 75% or higher.</p>'+
     '<div class="bill31" aria-live="polite"><b>'+summary+'</b><br>'+v.served+'/'+targets.guests+' guests · '+v.net+'/'+targets.net+' coins · '+v.health+'% / '+targets.health+'%</div>',
     '<div class="bank52">Guests to admit</div><div class="row31">'+seats.map(n=>choice('seat53-'+n,String(n),p.guests===n)).join('')+'</div>'+
     '<div class="row31">'+choice('site53-0','Quiet hide<span>4 per guide · +3%</span>',p.venue===0)+
      choice('site53-1','Open deck<span>8 per guide · −'+slot.pressure+'% per 4</span>',p.venue===1)+'</div>'+
     '<div class="row31">'+btn('back','Keep draft')+btn('start53','Admit guests',true,q.problem?'disabled':'')+'</div>');
   if(focus)$('choices').querySelector('[data-do="'+focus+'"]').focus({preventScroll:true});
 }
 function jeep(){
   const q=v.plan;
   show('jeep53',v.slot.name+' · '+q.spare+' relief left','Protect the crossing',
    '<p>Park and refund 12 coins for quiet time. A ridge tour earns 20 extra coins and uses a relief shift.</p>',
    btn('park53','Park jeep<span>'+Math.min(100,q.gate+4)+'% welfare · +'+(q.net-12)+' net</span>',true)+
    btn('ridge53','Ridge tour<span>'+(q.spare?q.gate+'% welfare · +'+(q.net+20)+' net':'No relief left')+'</span>',false,q.spare?'':'disabled')+back());
 }
 function log(){
   const rows=slots.map((s,i)=>{
     const a=p.log[i],r=v.rows[i];
     return '<div><b>'+s.time+'</b> '+s.name+' · '+(a?a.guests+' in · +'+r.net+' net':s.demand+' arrivals')+'</div>';
   }).join('');
   const gallery=p.log.map((o,i)=>o.photo?btn('photo53-'+i,'<img alt="'+slots[i].name+'" src="'+o.photo+'">'):'').join('');
   const tip=v.served<targets.guests?'Admit a larger group to reach the guest target.':
     v.health<targets.health?'Try the quiet hide or park the jeep to recover welfare.':
     'Send a ranger on the ridge tour or sell deck tickets to cover costs.';
   show('log53',v.end?'The Great Return · 5.3':'Peak Passage · Day plan',v.won?'★ Migration Host':v.end?'Targets missed':'Tour ledger',
    '<div class="record44">'+rows+'<p>'+v.served+'/'+targets.guests+' guests · '+v.net+'/'+targets.net+' net · '+v.health+'% / '+targets.health+'%</p></div>'+
    (v.end?'<p>'+(v.served===36?'★ Full house':'Full house · 36 visitors')+'　'+(v.photos===3?'★ Field photographer':'Photos · '+v.photos+'/3')+'</p>':
    '<p>Hide tickets earn 11, deck tickets 13. Each guide costs 8. Up to four guests can wait one tour.</p>')+
    (v.end&&!v.won?'<p>'+tip+'</p>':'')+
    (compact||!stored?'<p>'+status()+'</p>':''),
    (v.won?btn('toWeek','5.4 · Migration Week →',true):'')+
    (gallery?'<div class="row31 album53">'+gallery+'</div>':'')+
    '<div class="row31">'+btn('back',v.end?'View herd':'Back',true)+(v.rows.length?btn('redo53','Revise tour'):'')+(!direct?btn('return52','Return to 5.2'):'')+'</div>');
 }
 function action(id){
   if(id==='toPeak'&&Relay.finished){
     if(!p||!same())p=fresh(origin());
     p.active=true;refresh();return true;
   }
   if(!p?.active)return true;
   if(['pad','follow','back','sound'].includes(id))return false;
   if(id==='pause'){
     store();show(id,'The Great Return · 5.3','Peak Passage',status(),btn('back','Resume',true)+btn('sound','Sound '+(s.sound?'on':'off'))+
       btn('pad','Set up controller')+(!direct?btn('return52','Return to 5.2'):'')+btn('reset53','Restart 5.3'));
   }else if(id==='return52'&&!direct){p.active=false;refresh()}
   else if(id==='reset53')show(id,'Peak Passage','Restart this day?','Replace this day and its photos. Earlier missions stay saved.',back()+btn('restart53','Restart 5.3'));
   else if(id==='restart53'&&mode==='reset53'){p=fresh(origin());refresh()}
   else if(id==='log53')log();
   else if(id==='redo53'&&p.log.length)show(id,'Peak Passage','Reopen '+slots[p.log.length-1].time+'?',
    'Undo the last completed tour, its photo and any current booking. Its coins and ranger shifts will be reset.',back()+btn('undo53','Reopen tour'));
   else if(id==='undo53'&&mode==='redo53'){
     const {guests,venue}=p.log.pop();Object.assign(p,blank(),{stage:'book',u:0,guests,venue});refresh();
   }else if(mode==='log53'&&/^photo53-[012]$/.test(id)&&p.log[+id.at(-1)]?.photo){
     const i=+id.at(-1);show('photo53',slots[i].time+' · Field journal',slots[i].name,'<img class="plate43" alt="Crossing portrait" src="'+p.log[i].photo+'">',btn('log53','Day report',true));
   }else if(p.stage==='book'){
     if(id==='plan53')plan();
     else if(mode==='plan53'&&/^(seat53-(4|8|12|16)|site53-[01])$/.test(id)){
       const n=+id.split('-')[1];
       if(id.startsWith('seat'))p.guests=n;else p.venue=n;
       v=read(p);store();plan(id);tone(523,.15);
     }else if(mode==='plan53'&&id==='start53'&&!v.plan.problem){p.stage='arrive';refresh()}
   }else if(p.stage==='gate'){
     if(id==='jeep53')jeep();
     else if(mode==='jeep53'&&(id==='park53'||id==='ridge53'&&v.plan.spare)){
       p.response=Number(id==='ridge53');p.stage='watch';refresh();
     }
   }else if(id==='next53'&&p.stage==='report'&&!v.end){p.stage='book';p.u=0;refresh()}
   else if(id==='fast53'&&['arrive','watch'].includes(p.stage)){fast=!fast;hud()}
   else if(id==='snap53'&&windowOpen()&&!snap)snap=4;
   return true;
 }
 function rendered(){
   if(!snap)return;
   snap--;
   try{
     const frame=document.createElement('canvas');frame.width=640;frame.height=320;
     const c=frame.getContext('2d'),left=clamp(PeakScene.focus(view())-325,0,950);
     const draw=(ctx,layer)=>{
       const sx=(layer.naturalWidth||layer.width)/1600,sy=(layer.naturalHeight||layer.height)/900;
       ctx.drawImage(layer,left*sx,383*sy,650*sx,325*sy,0,0,640,320);
     };
     // A GPU readback can return an empty layer even after a successful draw.
     // Check the herd in isolation before compositing the opaque scenery.
     const cut=document.createElement('canvas');cut.width=640;cut.height=320;
     const mask=cut.getContext('2d',{willReadFrequently:true});
     draw(mask,$('wild'));
     const pixels=mask.getImageData(50,96,540,184).data;
     let opaque=0;
     for(let i=3;i<pixels.length;i+=4)if(pixels[i]>180)opaque++;
     if(opaque<600){
       if(snap)return;
       throw Error('Missing herd');
     }
     draw(c,$('land'));draw(c,$('under'));c.drawImage(cut,0,0);draw(c,$('over'));
     const data=frame.toDataURL('image/jpeg',.81);
     if(data.length>=145000||!data.startsWith('data:image/jpeg;base64,'))throw Error();
     snap=0;p.photo=data;store();hud();tone(1175,.23);
   }catch{snap=0;note('Picture unavailable. The tour can continue.')}
 }
 function tick(dt){
   if(snap||p.stage!=='arrive'&&p.stage!=='watch')return;
   const old=p.u,limit=p.stage==='arrive'?v.slot.stop:1;
   p.u=Math.min(limit,old+dt*(fast?3:1)/v.slot.seconds);
   if(p.u===1){
     const {guests,venue,response,photo}=p;
     p.log.push({guests,venue,response,photo});Object.assign(p,blank(),{stage:'report'});refresh();
     [494,587,784,988].forEach((f,i)=>tone(f,.45,.03,.16*(i+1)));
     if(v.end)log();
   }else if(p.u===limit){p.stage='gate';refresh();tone(659,.25,.04,.17)}
   else{
     if(Math.floor(old*50)!==Math.floor(p.u*50))store();
     if(!p.photo&&((old<.50&&p.u>=.50)||(old<=.8&&p.u>.8)))hud();
   }
   layout();
 }
 return {start,store,action,hud,view,lens,rendered,tick,primary,suffix:direct?'.peak':Relay.suffix,
   get finished(){return !!p?.active&&v.won},
   ending:()=>({health:v.health,cash:v.cash,served:v.served,span:p.base.span}),
   get active(){return !!p?.active}};
})();
