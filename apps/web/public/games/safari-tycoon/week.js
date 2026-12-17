'use strict';
const Week=(()=>{
 const {read,blank,fresh,advance,quote,day,projects,climates,tours}=WeekRules;
 const direct=location.hash==='#week'||location.pathname.endsWith('/Safari-Tycoon-Migration-Week.html');
 const key='wga.safari.week.v1'+(direct?'.practice':Peak.suffix);
 const origin=()=>direct?{cash:1962,health:92,span:2,served:36}:Peak.ending();
 let p,v,stored=true,fast=false;
 const unlocked=()=>p.week>1||v.won;
 const signed=n=>n>0?'+'+n:String(n);
 const status=()=>stored?'Saved on this device.':'Storage unavailable. Keep this tab open.';
 function start(){
   try{p=JSON.parse(localStorage.getItem(key));v=read(p)}catch{p=null}
   if(direct){p??=fresh(origin());p.active=true;v=read(p);store()}
   else if(p&&!Peak.finished)p.active=false;
 }
 function store(){
   try{localStorage.setItem(key,JSON.stringify(p));stored=true}
   catch{if(stored)note('Storage unavailable. Keep this tab open.');stored=false}
 }
 function refresh(){v=read(p);fast=false;pan=0;store();close();tone(440,.19)}
 const primary=()=>({plan:'plan54',walk:'fast54',radio:'call54',watch:'fast54',review:v.end?'log54':'next54'})[p.stage];
 function view(){
   const d=v.day,a=p.stage==='review'?p.log[v.idx]:p,bridge=ValleyRules.bridges[p.base.span];
   return {peak:true,relay:true,valley:true,dry:true,built:true,bridge,west:bridge.from,east:bridge.to,
    wave:{n:d.n,dest:d.j===1?0:1,stops:[0,d.stop,1]},j:d.j,u:p.u,stop:d.stop,wait:p.stage==='radio',
    deck:a.tour===2,guests:(a.tour+1)*4,guides:a.tour<0?0:1+Number(a.tour!==0)+Number(a.response===2),
    response:a.response===2?1:a.response,shift:2,week:p.week,weather:d.id,projects:p.projects,
    celebration:v.won};
 }
 function lens(){
   const x=PeakScene.focus(view()),small=innerWidth<innerHeight,wide=p.stage==='plan';
   return {x:small?x:wide?800:clamp(x,615,985),y:wide?493:550,width:small?445:wide?1570:1250,height:wide?875:706};
 }
 const shifts=()=>v.relief+' relief shift'+(v.relief===1?'':'s')+' left';
 const totals=()=>signed(v.net)+' coins · '+v.health+'% welfare · '+(v.rows.length?v.guest+'%':'—')+' happy';
 function hud(){
   const d=v.day;
   document.body.dataset.stage='dry';document.body.dataset.run='week-'+p.stage;
   document.body.dataset.sky=String(d.id);
   if(!$('land').dataset.dry){$('land').src=window.dryPlate||'dry.webp';$('land').dataset.dry='1'}
   $('cash').textContent=coins(v.cash);$('health').textContent=v.health+'%';
   $('day').textContent='D'+(v.idx+1)+'/7';$('map').innerHTML='';
   const top=(p.week===1?'5.4 · Migration Week':'∞ Week '+p.week+' · '+climates[d.season])+'　/　Day '+(v.idx+1);
   const journal=btn('log54','Week log');
   let bar;
   if(p.stage==='plan'){
     task(top,d.herd+' · '+d.demand+' guests',v.idx===0&&p.week===1?
       'Finish seven days in profit with 85% welfare and 80% average guest satisfaction.':
       d.name+' · '+shifts()+'. '+totals());
     bar=btn('plan54','Plan today',true)+journal;
   }else if(p.stage==='radio'){
     task(top,d.name,d.call+' Choose a response to resume the crossing.');
     bar=btn('call54','Answer radio',true)+journal;
   }else if(p.stage==='review'){
     task(top,v.end?v.won?'Reserve Steward':p.week>1?'Season report':'Review the week':d.herd+' safely across',totals());
     bar=btn(primary(),v.end?'Week report':'Next day →',true)+(v.end?(unlocked()?btn('free54','Open play'):btn('redo54','Revise day')):journal);
   }else{
     const q=quote(v,p.tour,p.response);
     task(top,d.herd+' · '+tours[p.tour],p.stage==='walk'?d.name+' · Watch the herd and listen for a radio call.':
       d.choices[p.response]+' · '+signed(q.net)+' coins · '+q.health+'% welfare · '+q.guest+'% happy');
     bar=btn('fast54',fast?'Normal speed':'Speed up',true)+journal;
   }
   $('bar').innerHTML=bar;
 }
 const line=q=>q.problem||signed(q.net)+' coins · '+q.health+'% welfare · '+q.guest+'% happy';
 function plan(){
   const d=v.day;
   show('plan54','Day '+(v.idx+1)+' · '+d.name+' · '+d.demand+' bookings',d.herd,
    '<p>Tour forecast before the radio call. Keep welfare at 75% or higher.</p>',
    tours.map((t,i)=>{
      const q=quote(v,i);
      return btn('tour54-'+i,t+' · '+q.n+' seats<span>'+line(q)+'</span>',false,
        'aria-pressed="'+(p.tour===i)+'"'+(q.problem?' disabled':''));
    }).join('')+'<div class="row31">'+btn('back','Keep draft')+btn('go54','Open trail',true,p.tour<0?'disabled':'')+'</div>');
   if(p.tour>=0)$('choices').querySelector('[aria-pressed=true]').focus({preventScroll:true});
 }
 function radio(){
   const d=v.day;
   show('call54','Day '+(v.idx+1)+' · '+shifts(),d.name,
    '<p>'+d.call+' Compare today’s final figures.</p>',d.choices.map((label,i)=>{
      const q=quote(v,p.tour,i);
      return btn('reply54-'+i,label+(i===2?' · 1 shift':'')+'<span>'+line(q)+'</span>',false,q.problem?'disabled':'');
    }).join('')+back());
 }
 const badge='<svg class="medal54" viewBox="0 0 80 88" aria-label="Reserve Steward" role="img"><path fill="#de8332" d="M17 42L9 86l20-11 8 10 4-30 7 30 8-10 16 10-10-45Z"/><circle cx="40" cy="35" r="33" fill="#d98e30" stroke="#ffe599" stroke-width="3"/><circle cx="40" cy="35" r="27" fill="#0c4c40" stroke="#fff1ab" stroke-width="2"/><use href="#paw" x="21" y="15" width="38" height="38" fill="#ffda79"/></svg>';
 function log(){
   const title=v.end?(v.won?'Reserve Steward':p.week===1?'Targets missed':'Week '+p.week+' complete'):'Migration diary';
   const intro=v.end&&!v.won?(v.net<=0?'Earn more than you spend. Try a larger tour.':v.health<85?'Give the herd quiet time to recover.':'Admit more visitors or offer a guided alternative.'):'';
   const rows=Array.from({length:7},(_,i)=>{
     const d=day(p.week,i),q=v.rows[i];
     return '<div><b>'+(i+1)+' · '+d.herd+'</b><span>'+(q?signed(q.net)+'　'+q.health+'%　'+q.guest+'%':d.demand+' booked')+'</span></div>';
   }).join('');
   show('log54','Week '+p.week+' · '+climates[v.day.season],title,
    (v.won?badge:'')+'<p>Goals · Profit above 0 · Welfare 85% · Happy guests 80% average</p>'+
    '<div class="ledger54"><div class="labels54"><b>Day · Herd</b><span>Net　Welfare　Happy</span></div>'+rows+'<strong>'+totals()+'</strong></div>'+
    (intro?'<p>'+intro+'</p>':'')+(!stored?'<p>'+status()+'</p>':''),
    (v.end&&unlocked()?btn('free54','Open-ended play →',true):'')+
    '<div class="row31">'+btn('back','Back')+(p.log.length&&!v.end||v.end&&!unlocked()?btn('redo54','Revise day'):'')+(!direct?btn('return53','Return to 5.3'):'')+'</div>');
 }
 function free(){
   const next=climates[day(p.week+1,0).season];
   show('free54','Reserve Steward · ∞ Open play','Week '+(p.week+1)+' · '+next,
    '<p>'+['','Green season adds 6 coins per day.','Dry season costs 2 welfare per day.','High season adds up to four bookings daily.'][day(p.week+1,0).season]+
    ' Keep your title even if you miss a target.</p><p>'+ (p.visitors+v.visitors)+' guests hosted · Best profit '+Math.max(v.net,p.best||0)+
    '. Buy one permanent upgrade for 120 coins or carry your balance forward.</p>',
    projects.map((label,i)=>btn('build54-'+i,label+(p.projects&(1<<i)?' ✓':'')+'<span>'+['+1 welfare daily','+5 guest happiness daily','+1 relief shift weekly'][i]+'</span>',false,
    (p.projects&(1<<i))||v.cash<120?'disabled':'')).join('')+'<div class="row31">'+back()+btn('keep54','Start week',true)+'</div>');
 }
 function action(id){
   if(id==='toWeek'&&Peak.finished){
     if(!p||(!unlocked()&&Object.entries(origin()).some(([k,x])=>p.base[k]!==x)))p=fresh(origin());
     p.active=true;refresh();return true;
   }
   if(!p?.active)return true;
   if(['pad','sound','back','follow'].includes(id))return false;
   if(id==='pause'){
     store();show(id,'The Great Return · Week '+p.week,unlocked()?'Reserve Steward':'Migration Week',
       '<p>'+status()+'</p>'+(p.week>1?'<p>'+p.visitors+' past guests · Best profit '+p.best+'<br>'+
        (projects.filter((_,i)=>p.projects&(1<<i)).join(' · ')||'No upgrades yet')+'</p>':''),
       btn('back','Resume',true)+'<div class="row31">'+btn('sound','Sound '+(s.sound?'on':'off'))+btn('pad','Controller')+'</div>'+
       '<div class="row31">'+(!direct?btn('return53','Return to 5.3'):'')+(!v.end||!unlocked()?btn('reset54','Restart week'):'')+'</div>');
   }else if(id==='return53'&&!direct){p.active=false;refresh()}
   else if(id==='reset54'&&(!v.end||!unlocked()))show(id,'Week '+p.week,'Restart this week?','Only this week’s decisions will be cleared.',back()+btn('restart54','Restart week'));
   else if(id==='restart54'&&mode==='reset54'){Object.assign(p,blank(),{log:[]});refresh()}
   else if(id==='log54')log();
   else if(id==='free54'&&v.end&&unlocked())free();
   else if(mode==='free54'&&(id==='keep54'||/^build54-[012]$/.test(id))){
     p=advance(p,id==='keep54'?-1:+id.at(-1));refresh();
   }else if(id==='redo54'&&p.log.length&&(!v.end||!unlocked())){
     show(id,'Migration Week','Reopen day '+p.log.length+'?','Undo its results and any unfinished tour. Earlier days stay saved.',back()+btn('undo54','Reopen day'));
   }else if(id==='undo54'&&mode==='redo54'){
     Object.assign(p,blank(),{tour:p.log.pop().tour});refresh();
   }else if(p.stage==='plan'){
     if(id==='plan54')plan();
     else if(mode==='plan54'&&/^tour54-[012]$/.test(id)&&!quote(v,+id.at(-1)).problem){
       p.tour=+id.at(-1);store();plan();tone(587,.13);
     }else if(id==='go54'&&p.tour>=0&&mode==='plan54'){p.stage='walk';refresh()}
   }else if(p.stage==='radio'){
     if(id==='call54')radio();
     else if(mode==='call54'&&/^reply54-[012]$/.test(id)&&!quote(v,p.tour,+id.at(-1)).problem){
       p.response=+id.at(-1);p.stage='watch';refresh();
     }
   }else if(id==='next54'&&p.stage==='review'&&!v.end){Object.assign(p,blank());refresh()}
   else if(id==='fast54'&&['walk','watch'].includes(p.stage)){fast=!fast;hud()}
   return true;
 }
 function tick(dt){
   if(!['walk','watch'].includes(p.stage))return;
   const old=p.u,limit=p.stage==='walk'?v.day.stop:1;
   p.u=Math.min(limit,old+dt*(fast?4:1)/v.day.seconds);
   if(p.u===1){
     p.log.push({tour:p.tour,response:p.response});
     Object.assign(p,blank(),{u:1,stage:'review'});refresh();
     (v.won?[392,494,587,784,988,1175,1568]:[440,554,659]).forEach((f,i)=>tone(f,.43,.034,.15*i));
     if(v.end)log();
   }else if(p.u===limit){p.stage='radio';refresh();tone(698,.2,.04,.18)}
   else if(Math.floor(old*60)!==Math.floor(p.u*60))store();
   layout();
 }
 return {start,store,hud,view,lens,action,tick,primary,get active(){return !!p?.active}};
})();
