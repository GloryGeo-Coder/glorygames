'use strict';
const Night=(()=>{
 const {stops,draft,fresh,read,quote}=NightRules;
 const direct=location.pathname.endsWith('/Safari-Tycoon-Moon-Tracks.html')||location.hash==='#night';
 const key='wga.safari.night.v1'+(direct?'.practice':Gate.suffix);
 const origin=()=>direct?{cash:1135,tank:4,capacity:17,health:100,habitat:10,installed:true,covered:true}:Gate.ending();
 let p,v,fast=false,stored=true;
 const done=()=>p.log.length===3;
 const index=()=>p.log.length-Number(p.stage==='report');
 const stop=()=>stops[index()];
 const primary=()=>p.stage==='watch'?'fast41':p.stage==='report'?done()?'book41':'next41':p.found?'lights41':'find41';
 function start(){
   try{p=JSON.parse(localStorage.getItem(key));v=read(p)}catch{p=null}
   if(direct){p??=fresh(origin());p.active=true;v=read(p)}
   else if(p&&!Gate.finished)p.active=false;
 }
 function store(){
   try{localStorage.setItem(key,JSON.stringify(p));stored=true}
   catch{stored=false;note('Storage unavailable. Keep this tab open.')}
 }
 function refresh(){v=read(p);fast=false;pan=0;store();close()}
 function view(){
   const b=p.base,report=p.stage==='report';
   return {...b,night:true,gate:true,season:true,dry:true,sharing:true,fixed:3,service:1,week:0,shift:2,
    growth:b.habitat/12,weather:{wind:1,rain:0,heat:0},watering:true,progress:1,elapsed:1,birdBath:false,
    j:index(),site:stop().x,lamps:report?p.log.at(-1).lamps:p.lamps,shade:report?p.log.at(-1).shade:p.shade,
    watch:p.stage!=='track',u:report?1:p.u};
 }
 function lens(){
   const a=view(),narrow=innerWidth<innerHeight;
   return {x:a.site+(a.watch&&narrow?(a.u-.5)*174:0),y:a.watch?(narrow?645:690):520,width:a.watch?(narrow?312:900):1600,height:a.watch?560:900};
 }
 function hud(){
   document.body.dataset.stage='dry';document.body.dataset.run='night-'+p.stage;
   if(!$('land').dataset.dry){$('land').src=window.dryPlate||'dry.webp';$('land').dataset.dry='1'}
   const d=stop(),n=index()+1;
   $('cash').parentElement.title='Reserve coins';$('cash').textContent=coins(v.cash);
   $('health').textContent=p.base.health+'%';$('day').textContent=d.time;
   const top='4.1 · After Sunset　/　Patrol '+n+' of 3';
   let bar;
   if(p.stage==='track'){
     task(top,p.found?d.species:n===1?'Moon Tracks':d.site,p.found?'Keep the '+['left','middle','right'][d.hide]+' crossing dark. Light the path for the ranger.':d.site+' · '+d.clue);
     bar=btn(primary(),p.found?'Set lamps':'Read tracks',true)+btn('book41','Field log');
   }else if(p.stage==='watch'){
     task(top,d.species,d.fact);
     bar=btn('follow','Centre')+btn('fast41',fast?'Normal pace':'Speed up',true);
   }else{
     task(top,done()?'Patrol complete':d.species,done()?'Three crossings protected. Light spill '+v.spill+'/4.':'Safe crossing. Next stop · '+stops[n].site+'.');
     bar=done()?btn('toListen','4.2 →',true)+btn('book41','Report')+btn('reset41','Replay'):btn('next41','Next patrol →',true)+btn('book41','Field log');
   }
   $('bar').innerHTML=bar;$('map').innerHTML='';
 }
 function print(k){
   let mark=k===0?'<path d="M12 7L8 74M19 7L15 74M39 20l-3-11m11 9V6m9 14l4-10m4 16l6-8"/>':k===1?'<path d="M9 4C0 35 28 66 6 76"/>':'';
   return '<svg viewBox="0 0 86 80" aria-hidden="true">'+mark+'<g transform="translate('+(k===0?50:44)+' 42) scale('+(k===1?.65:1)+')">'+
    [-2,-1,1,2].map((x)=>'<ellipse cx="'+x*10+'" cy="'+(Math.abs(x)*8-32)+'" rx="'+(k===0?3.6:5.2)+'" ry="7.6"/>').join('')+
    '<path class="sole" d="M-18 9 Q-10 -10 0 -8 Q10 -10 18 9 Q24 24 0 17 Q-24 24 -18 9"/></g></svg>';
 }
 function tracks(err=''){
   const hints=['Long claw tips and two fine lines.','A tiny print and curling tail trail.','A wide pad with no claw marks.'];
   show('find41',stop().site+' · '+stop().time,'Whose trail?', '<p role="status">'+(err||stop().clue)+'</p>',
    '<div class="row31 prints41">'+[1,2,0].map((k,i)=>btn('print41-'+k,print(k)+'Trail '+(i+1),false,'aria-label="Trail '+(i+1)+'. '+hints[k]+'"')).join('')+'</div>'+back());
 }
 function lights(focus){
   const j=index(),d=stop(),q=quote(j,v,p);
   const lamps=p.lamps.map((m,i)=>btn('lamp41-'+i,['Left','Middle','Right'][i]+'<span>'+['Off','Amber +1','White +3'][m]+'</span><small>'+(i===d.hide?'Tracks':'Path')+'</small>',false,'data-lit="'+m+'"')).join('');
   show('lights41',d.site+' · '+coins(v.cash)+' coins','Shield the crossing',
    '<p>Tap to cycle lamps. Keep Tracks off. White uses 2 charge and spills 2. Amber uses 1 and spills 0.</p>',
    '<div class="row31 lamps41">'+lamps+'</div><div class="meter41" role="status">Path '+q.lux+'/'+d.need+'　Spill '+q.spill+'/4　Charge '+q.battery+'<b>'+(q.reason||'Safe to patrol. '+(p.shade?'Pay 15 coins.':'No cost.'))+'</b></div>'+
    '<div class="row31">'+back()+btn('hood41','Hood · 15<span>Half spill</span>',false,'aria-pressed="'+p.shade+'"')+btn('go41','Patrol →',!q.reason,q.reason?'disabled':'')+'</div>');
   if(focus)$('choices').querySelector('[data-do="'+focus+'"]').focus({preventScroll:true});
 }
 function journal(){
   const rows=stops.map((d,i)=>'<p>'+d.time+' · '+d.site+'　'+(i<p.log.length?'✓ '+d.species:'—')+'</p>').join('');
   show('book41','After Sunset · '+p.log.length+'/3',done()?'Moon Keeper':'Night field log',
    '<div class="log41">'+rows+'<p>'+p.base.tank+'/'+p.base.capacity+' water · '+v.battery+' charge · '+v.spill+'/4 spill</p><p>'+
    (done()?'★ Moon Keeper'+(v.spill<=2?'　★ Dark sky':'')+(!v.misses?'　★ Sharp eyes':''):
    'Keep total spill at 2 or less for Dark sky. Identify all three prints on the first try for Sharp eyes. A hood halves white spill for one stop.')+'</p></div>',
    (done()?btn('toListen','Start 4.2 →',true):'')+btn('back',done()?'Watch wildlife':'Back',!done())+(!direct?btn('return34','Return to 3.4'):''));
 }
 function action(id){
   if(id==='toNight'&&Gate.finished){
     const base=origin();
     if(!p||Object.keys(base).some(k=>p.base[k]!==base[k]))p=fresh(base);
     p.active=true;refresh();return true;
   }
   if(['back','sound','follow','pad'].includes(id))return false;
   if(id==='pause'){
     store();show(id,'After Sunset · 4.1','Moon Tracks','<p>'+(stored?'Saved on this device.':'Storage unavailable. Keep this tab open.')+'</p>',
      btn('back','Resume',true)+btn('sound','Sound '+(s.sound?'on':'off'))+btn('pad','Set up controller')+(!direct?btn('return34','Return to 3.4'):'')+btn('reset41','Restart 4.1'));
   }else if(id==='return34'&&!direct){p.active=false;refresh()}
   else if(id==='reset41')show(id,'Moon Tracks','Restart the night patrol?','Earlier missions stay saved.',back()+btn('restart41','Restart 4.1'));
   else if(id==='restart41'&&mode==='reset41'){p=fresh(origin());refresh()}
   else if(id==='book41')journal();
   else if(id==='fast41'&&p.stage==='watch'){fast=!fast;hud()}
   else if(id==='next41'&&p.stage==='report'&&!done()){p.stage='track';refresh()}
   else if(p.stage==='track'){
     if(id==='find41'&&!p.found)tracks();
     else if(mode==='find41'&&/^print41-[012]$/.test(id)){
       if(+id.at(-1)!==index()){p.tries=Math.min(99,p.tries+1);store();tracks('Try again. '+stop().clue);return true}
       p.found=true;refresh();tone(880,.25,.04);
     }else if(p.found&&id==='lights41')lights();
     else if(mode==='lights41'&&p.found){
       if(/^lamp41-[012]$/.test(id)){const i=+id.at(-1);p.lamps[i]=(p.lamps[i]+1)%3}
       else if(id==='hood41')p.shade=!p.shade;
       else if(id==='go41'&&!quote(index(),v,p).reason){p.stage='watch';refresh();tone(294,.4,.04);return true}
       else return true;
       store();lights(id);
     }
   }
   return true;
 }
 function tick(dt){
   if(p.stage!=='watch')return;
   const u=p.u;p.u=Math.min(1,p.u+dt*(fast?5:1)/13);
   if(p.u<1){layout();if(Math.floor(p.u*80)!==Math.floor(u*80))store();return}
   const {found,lamps,shade,tries}=p;p.log.push({found,lamps,shade,tries});
   Object.assign(p,draft(),{stage:'report',u:0});refresh();
   [294,440,587,740].forEach((f,i)=>tone(f,.45,.04,i*.16));if(done())journal();
 }
 return {suffix:direct?'.night':Gate.suffix,get finished(){return !!p?.active&&done()},
   ending:()=>({...p.base,cash:v.cash,battery:v.battery,spill:v.spill}),start,store,hud,lens,action,tick,primary,view,get active(){return !!p?.active}};
})();
