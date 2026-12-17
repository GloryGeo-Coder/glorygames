'use strict';
const Season=(()=>{
 const {weeks,budget,order,side,fresh,read,quote}=SeasonRules;
 const direct=location.pathname.endsWith('/Safari-Tycoon-Before-the-Rains.html')||location.hash==='#season';
 const key='wga.safari.season.v1'+(direct?'.practice':Lodge.suffix);
 const origin=()=>direct?{cash:1300,health:100,tank:2,installed:true}:Lodge.ending();
 let p,v,fast=false,stored=true;
 const done=()=>p.log.length===weeks.length;
 const week=()=>p.log.length-Number(p.stage==='report');
 const primary=()=>p.stage==='plan'?'plan33':p.stage==='flow'?'speed33':done()?'chart33':'next33';
 const animal=d=>['Zebras','Giraffes','Elephants'][d.shift];
 function start(){
   try{p=JSON.parse(localStorage.getItem(key));v=read(p)}catch{p=null}
   if(direct){p??=fresh(origin());p.active=true;v=read(p)}
   else if(p&&!Lodge.finished)p.active=false;
 }
 function store(){
   try{localStorage.setItem(key,JSON.stringify(p));stored=true}
   catch{stored=false;note('Storage unavailable. Keep this tab open.')}
 }
 function refresh(){
   v=read(p);fast=false;pan=0;store();close();
 }
 function view(){
   const j=week(),d=weeks[j],u=p.stage==='report'?1:p.u;
   // The elephants approach in week five and finish crossing in the rain.
   const progress=d.shift===2?((j-4)+u)/2:u;
   return {dry:true,sharing:true,season:true,week:j,weather:d,shift:d.shift,progress,elapsed:u,
     watering:p.stage!=='plan'||j===5,fixed:3,tank:v.tank,capacity:v.capacity,covered:v.covered,
     birdBath:p.stage!=='plan'&&(p.log[j]||p).pan,installed:p.base.installed,service:0};
 }
 function lens(){
   const w=view(),u=Math.min(1,w.elapsed*1.55);
   if(w.shift===2){
     // Follow the lead cow on approach, then pick up the calf after the week break.
     const calf=w.week===5;
     const walk=SafariMotion.crossing(calf?2:1,w.progress).u;
     return {x:Math.max(252,(calf?-485:-180)+(calf?1456:1430)*walk+58),y:495,width:1600,height:900};
   }
   const from=w.week===0&&p.stage==='plan'?515:342;
   const to=w.birdBath?785:[915,1190][w.shift];
   return {x:from+(to-from)*u*u*(3-2*u),y:480,width:1600,height:900};
 }
 function hud(){
   document.body.dataset.stage='dry';document.body.dataset.run='season-'+p.stage;
   const land=$('land');
   if(!land.dataset.dry){land.src=window.dryPlate||'dry.webp';land.dataset.dry='1'}
   const j=week(),d=weeks[j];
   $('cash').parentElement.title='Drought budget';$('cash').textContent=v.left;
   $('health').textContent=v.health+'%';$('day').textContent='Wk '+(j+1)+'/6';
   const top='3.3 · The Long Dry　/　Water '+v.tank+'/'+v.capacity;
   let bar;
   if(p.stage==='plan'){
     task(top,j?d.name:'Before the Rains',j?animal(d)+' need '+d.herd+' units. '+(d.rain?'Rain returns.':d.heat&&!v.covered?'Cover the tanks to save 1 unit.':'Wind pumps '+d.wind+' units.'):'Store the last storm. Supply the lodge and wildlife through four rainless weeks.');
     bar=btn('plan33',j?'Plan water':'Build storage',true)+btn('chart33','Forecast');
   }else if(p.stage==='flow'){
     task(top,d.name,animal(d)+' · '+d.herd+' units　/　Lodge · 1'+(p.pan?'　/　Birds · 1':''));
     bar=btn('follow','Centre')+btn('speed33',fast?'Normal pace':'Speed up',true);
   }else{
     task(top,done()?'Drought Keeper':'Week '+(j+1)+' complete',done()?'All six weeks supplied. '+v.tank+' water left.':'Next · '+weeks[j+1].name+' · '+(weeks[j+1].rain+weeks[j+1].wind)+' units in.');
     bar=done()?btn('toGate','3.4 →',true)+btn('chart33','Report')+btn('reset33','Replay'):btn('next33','Next week →',true)+btn('chart33','Forecast');
   }
   $('bar').innerHTML=bar;$('map').innerHTML='';
 }
 function chart(){
   const j=week(),count=p.log.filter(o=>o.pan).length;
   const rows=weeks.map((d,i)=>{
     const row=v.rows[i],heat=row?row.loss:v.covered?0:d.heat;
     return '<tr'+(i===j&&!done()?' aria-current="step"':'')+'><th scope="row">'+(i+1)+' · '+d.name+
       '</th><td>'+d.rain+'</td><td>'+d.wind+'</td><td>'+(d.herd+1)+'</td><td>'+heat+'</td><td>'+(row?row.tank:'–')+'</td></tr>';
   }).join('');
   const awards='★ Drought Keeper'+(count===3?'　★ Bird haven':'')+(!p.log.some(o=>o.pump)?'　★ No pump':'');
   show('chart33','The Long Dry　/　'+v.left+' of '+budget+' coins',done()?'Drought Keeper':'Seasonal forecast',
     '<div class="chart33"><p>'+(done()?'Reserve '+coins(v.cash)+' coins · Stored '+v.tank+'/'+v.capacity+' units.':
       'Rain and wind fill the tanks first. Need includes 1 for the lodge. Covers prevent evaporation in hot weeks.')+'</p>'+
     '<table><thead><tr><th>Week</th><th>Rain</th><th>Wind</th><th>Need</th><th>Heat</th><th>Left</th></tr></thead><tbody>'+rows+'</tbody></table>'+
     '<p>'+(done()?awards:'Keep 1 unit each week. Fill the birdbath in weeks 3–5 for Bird haven, or skip all extra pumping for No pump.')+'</p></div>',
     (p.stage==='plan'?btn('plan33','Plan water',true):done()?btn('toGate','3.4 · The Last Gate',true):'')+btn('back',done()?'Wildlife':'Back',!done()&&p.stage!=='plan')+
     (done()&&!direct?btn('return32','Return to 3.2'):''));
 }
 function plan(focus){
   const j=week(),d=weeks[j],q=quote(j,v,p),fill=q.supply-q.spill;
   const choice=(id,title,hint,on)=>btn(id,title+'<span>'+hint+'</span>',false,'aria-pressed="'+on+'"');
   const tanks=j?'':'<div class="row31">'+choice('add334','Small tank · 40','+4 capacity',p.add===4)+choice('add338','Large tank · 70','+8 capacity',p.add===8)+'</div>';
   const levels=Array.from({length:q.capacity},(_,i)=>'<i class="'+(i>=fill?'':i<q.draw?'guests':'left')+'"></i>').join('');
   show('plan33','Week '+(j+1)+'　/　'+v.left+' coins　/　'+animal(d),d.name,
     '<p>Herd '+d.herd+' + lodge 1. Keep 1 in reserve.'+(v.covered?' Tanks covered.':'')+'</p>',
     tanks+'<div class="row31">'+(v.covered?'':choice('cover33','Covers · 20','No evaporation',p.cover))+
     choice('pump33','Pump · 25','+3 this week',p.pump)+(side(j)?choice('pan33','Birdbath','Use 1 unit',p.pan):'')+'</div>'+
     '<div class="bill31 balance32 water33" role="status">Stored '+v.tank+' + rain '+d.rain+' + wind '+d.wind+(p.pump?' + pump 3':'')+(q.spill?' − spill '+q.spill:'')+
     '<div class="units32" aria-hidden="true">'+levels+'</div><div class="legend32"><span>Fill '+fill+'/'+q.capacity+'</span><span>Use '+(q.draw-q.loss)+' + heat '+q.loss+'</span><span>Left '+Math.max(0,q.tank)+'</span></div>'+
     '<b>'+(q.reason||q.left+' coins left · '+(j===5?'Final week':weeks[j+1].name+' next'))+'</b></div>'+
     '<div class="row31">'+btn('back','Back')+btn('chart33','Forecast')+btn('flow33',q.cost?'Spend '+q.cost:'Supply',!q.reason,q.reason?'disabled':'')+'</div>');
   if(focus)$('choices').querySelector('[data-do="'+focus+'"]')?.focus({preventScroll:true});
 }
 function action(id){
   if(id==='toSeason'&&Lodge.finished){p??=fresh(origin());p.active=true;refresh();return true}
   if(['back','sound','follow','pad'].includes(id))return false;
   if(id==='pause'){
     store();show(id,'The Long Dry　/　3.3','Before the Rains','<p>'+(stored?'Saved on this device.':'Storage unavailable. Keep this tab open.')+
       ' The second tank and covers last all season. Pumping lasts one week.</p>',
       btn('back','Resume',true)+btn('sound','Sound '+(s.sound?'on':'off'))+btn('pad','Set up controller')+(!direct?btn('return32','Return to 3.2'):'')+btn('reset33','Restart 3.3'));
   }else if(id==='return32'&&!direct){p.active=false;refresh()}
   else if(id==='reset33')show(id,'Mission 3.3','Restart the season?','Only the six-week plan and its awards will reset.',back()+btn('restart33','Restart 3.3'));
   else if(id==='restart33'&&mode==='reset33'){p=fresh(origin());refresh()}
   else if(id==='chart33')chart();
   else if(id==='speed33'&&p.stage==='flow'){fast=!fast;hud()}
   else if(id==='next33'&&p.stage==='report'&&!done()){p.stage='plan';refresh()}
   else if(p.stage==='plan'){
     if(id==='plan33')plan();
     else if(mode==='plan33'){
       if(!week()&&/^add33[48]$/.test(id))p.add=+id.at(-1);
       else if(id==='cover33'&&!v.covered)p.cover=!p.cover;
       else if(id==='pump33')p.pump=!p.pump;
       else if(id==='pan33'&&side(week()))p.pan=!p.pan;
       else if(id==='flow33'&&!quote(week(),v,p).reason){p.stage='flow';refresh();tone(625,.25,.04);return true}
       else return true;
       store();plan(id);
     }
   }
   return true;
 }
 function tick(dt){
   if(p.stage!=='flow')return;
   const before=p.u;p.u=Math.min(1,before+dt*(fast?6:1)/[10,11,10,11,12,12][week()]);
   if(p.u<1){layout();if(Math.floor(50*p.u)!==Math.floor(50*before))store();return}
   const {add,cover,pump,pan}=p;
   p.log.push({add,cover,pump,pan});Object.assign(p,order(),{stage:'report',u:0});
   refresh();[330,440,554,660].forEach((f,i)=>tone(f,.32,.03,i*.12));if(done())chart();
 }
 return {suffix:direct?'.season':Lodge.suffix,get finished(){return !!p?.active&&done()},
   ending:()=>({cash:v.cash,tank:v.tank,health:v.health,covered:v.covered,capacity:v.capacity,installed:p.base.installed}),
   start,store,hud,lens,action,tick,primary,view,get active(){return !!p?.active}};
})();
