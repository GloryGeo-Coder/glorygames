'use strict';
const Lodge=(()=>{
 const {days,services,budget,goal,fresh,read,quote}=LodgeRules;
 const direct=location.pathname.endsWith('/Safari-Tycoon-A-Shared-Tank.html')||location.hash==='#lodge';
 const key='wga.safari.lodge.v1'+(direct?'.practice':Dry.direct?'.dry':Dry.suffix);
 let p,v,fast=false,stored=true;
 const done=()=>p.log.length===days.length;
 const day=()=>p.log.length-Number(p.stage==='report');
 const primary=()=>p.stage==='plan'?'split32':p.stage==='flow'?'speed32':done()?'book32':'next32';
 const origin=()=>direct?{cash:1390,health:100,tank:2}:Dry.ending();
 function start(){
   try{p=JSON.parse(localStorage.getItem(key));v=read(p)}catch{p=null}
   if(direct){p??=fresh(origin());p.active=true;v=read(p)}
   else if(p&&!Dry.finished)p.active=false;
 }
 function store(){
   try{localStorage.setItem(key,JSON.stringify(p));stored=true}
   catch{stored=false;note('Storage unavailable. Keep this tab open.')}
 }
 function refresh(){
   v=read(p);fast=false;pan=0;store();close();
 }
 function view(){
   const shift=day(),row=v.rows[shift],progress=p.stage==='report'?1:p.u;
   return {dry:true,sharing:true,shift,progress,watering:p.stage!=='plan',fixed:3,tank:v.tank,
     service:row?p.log[shift]?.service??p.service:-1,installed:v.installed};
 }
 function lens(){
   const {shift,progress}=view(),u=Math.min(1,progress*1.7);
   const target=[905,1220,485+580*progress][shift];
   return {x:790+(target-790)*u*u*(3-2*u),y:480,width:1600,height:900};
 }
 function hud(){
   document.body.dataset.stage='dry';document.body.dataset.run='lodge-'+p.stage;
   const land=$('land');
   if(!land.dataset.dry){land.src=window.dryPlate||'dry.webp';land.dataset.dry='1'}
   const j=day(),d=days[j],row=v.rows[j];
   $('cash').parentElement.title='Lodge water budget';$('cash').textContent=v.left;$('health').textContent=v.health+'%';$('day').textContent='Day '+(j+1)+'/3';
   const top='3.2 · The Long Dry　/　Tank '+v.tank+'/9';
   let bar;
   if(p.stage==='plan'){
     task(top,j?d.animal+' need '+d.need+' units':'A Shared Tank',j?'Wind +'+d.wind+' · Lodge '+v.stars+'/'+goal+' stars. Leave one unit for emergencies.':'Share water with the zebras. Earn 4 lodge stars over 3 days with 90 coins.');
     bar=btn('split32','Share water',true)+btn('book32','Forecast');
   }else if(p.stage==='flow'){
     task(top,d.animal+' at the pan',d.need+' for wildlife · '+row.use+' for the lodge'+(row.reuse?' · 1 reused':'')+'.');
     bar=btn('follow','Centre')+btn('speed32',fast?'Normal pace':'Speed up',true);
   }else{
     task(top,done()?'Water Steward':'Day '+(j+1)+' complete',v.stars+' lodge stars · '+(done()?'All three herds watered.':days[j+1].animal+' need '+days[j+1].need+' tomorrow.'));
     bar=done()?btn('toSeason','3.3 →',true)+btn('book32','Ledger')+btn('reset32','Replay'):btn('next32','Next day →',true)+btn('book32','Ledger');
   }
   $('map').innerHTML='';$('bar').innerHTML=bar;
 }
 function split(focus){
   const j=day(),d=days[j],q=quote(j,v,p),supply=v.tank+d.wind+(p.pump?2:0)-q.spill;
   const choice=(id,label,detail,on)=>btn(id,label+'<span>'+detail+'</span>',false,'aria-pressed="'+on+'"');
   const service=services.map((name,i)=>choice('serve32'+i,name,(1+i-Number(q.installed&&i>0))+(i===0||i===1&&q.installed?' unit · ':' units · ')+i+'★',p.service===i)).join('');
   const meter=Array.from({length:9},(_,i)=>'<i class="'+(i>=supply?'':i<d.need?'herd':i<d.need+q.use?'guests':'left')+'"></i>').join('');
   show('split32','Day '+(j+1)+' of 3　/　'+v.left+' coins　/　'+v.stars+'★ banked',d.animal+' need '+d.need+' units',
     '<p>Earn 4★ over 3 days. Keep 1 unit in reserve.</p>',
     '<div class="row31">'+service+'</div><div class="row31">'+
     (v.installed?'<div class="reuse32">Reuse fitted<br>−1 daily above basic</div>':choice('reuse32','Reuse kit · 55','−1 daily above basic',p.filter))+
     choice('pump32','Pump · 35','+2 today',p.pump)+'</div>'+
     '<div class="bill31 balance32" role="status">Tank '+v.tank+' + wind '+d.wind+(p.pump?' + pump 2':'')+(q.spill?' − spill '+q.spill:'')+
     '<div class="units32" aria-hidden="true">'+meter+'</div><div class="legend32"><span>Herd '+d.need+'</span><span>Lodge '+q.use+'</span><span>Left '+Math.max(0,q.tank)+'</span></div>'+
     '<b>'+(q.reason||q.stars+'★ total · '+q.left+' coins left')+'</b></div>'+
     '<div class="row31">'+btn('back','Back')+btn('flow32',q.cost?'Spend '+q.cost+' & open':'Open valves',!q.reason,q.reason?'disabled':'')+'</div>');
   if(focus)$('choices').querySelector('[data-do="'+focus+'"]')?.focus({preventScroll:true});
 }
 function ledger(){
   const lines=days.map((d,i)=>{
     const r=v.rows[i],o=p.log[i]||p;
     return '<p class="bill31 record32"><b>'+d.animal+' · '+d.need+' units</b>　Wind +'+d.wind+
       (r?'<br>'+services[o.service]+' · '+o.service+'★ · '+r.cost+' coins · Tank '+r.tank:'')+'</p>';
   }).join('');
   const awards=done()?'★ Water Steward'+(v.stars===6?'　★ Guest favourite':'')+
     (!p.log.some(o=>o.pump)?'　★ Wind only':''):'Water forecast';
   show('book32','Lodge '+v.stars+'★　/　Budget '+v.left+' of '+budget,done()?'Water Steward':'Three dry days',
     '<p>'+(done()?'Reserve balance '+coins(v.cash)+'. Reused '+v.rows.reduce((a,r)=>a+r.reuse,0)+' units.':'Full service earns 2★, laundry 1★. A reuse kit saves one unit each day with laundry or full service. The tank holds 9.')+'</p>'+lines+
     '<b>'+(done()?awards:'Reach 4★ to finish, 6★ for Guest favourite. Skip the pump for Wind only.')+'</b>',
     (done()?btn('toSeason','3.3 · Before the Rains',true):'')+btn('back',done()?'Wildlife':'Back',!done())+(!direct?btn('return31','Return to 3.1'):''));
 }
 function action(id){
   if(id==='toLodge'&&Dry.finished){p??=fresh(origin());p.active=true;refresh();return true}
   if(['back','sound','follow','pad'].includes(id))return false;
   if(id==='pause'){
     store();show(id,'The Long Dry　/　3.2','A Shared Tank','<p>'+(stored?'Saved on this device.':'Storage unavailable. Keep this tab open.')+
       ' Choose daily lodge service after reserving water for wildlife. The reuse kit lasts all three days. The pump lasts one day.</p>',
       btn('back','Resume',true)+btn('sound','Sound '+(s.sound?'on':'off'))+btn('pad','Set up controller')+(!direct?btn('return31','Return to 3.1'):'')+btn('reset32','Restart 3.2'));
   }else if(id==='return31'&&!direct){p.active=false;refresh()}
   else if(id==='reset32')show(id,'Mission 3.2','Restart all three days?','Only the lodge water plan and its rewards will reset.',back()+btn('restart32','Restart 3.2'));
   else if(id==='restart32'&&mode==='reset32'){p=fresh(origin());refresh()}
   else if(id==='book32')ledger();
   else if(p.stage==='plan'){
     if(id==='split32')split();
     else if(mode==='split32'){
       if(/^serve32[012]$/.test(id))p.service=+id.at(-1);
       else if(id==='reuse32'&&!v.installed)p.filter=!p.filter;
       else if(id==='pump32')p.pump=!p.pump;
       else if(id==='flow32'&&!quote(day(),v,p).reason){p.stage='flow';refresh();tone(630,.28,.035);return true}
       else return true;
       store();split(id);
     }
   }else if(id==='speed32'&&p.stage==='flow'){fast=!fast;hud()}
   else if(id==='next32'&&p.stage==='report'&&!done()){p.stage='plan';refresh()}
   return true;
 }
 function tick(dt){
   if(p.stage!=='flow')return;
   const before=p.u;p.u=Math.min(1,before+dt*(fast?4:1)/(day()===2?18:11));
   if(p.u<1){layout();if(Math.floor(p.u*50)!==Math.floor(before*50))store();return}
   const {service,filter,pump}=p;
   p.log.push({service,filter,pump});Object.assign(p,{stage:'report',u:0,service:1,filter:false,pump:false});
   refresh();[330,440,554,660].forEach((f,i)=>tone(f,.32,.03,i*.12));if(done())ledger();
 }
 return {direct,suffix:direct?'.lodge':Dry.direct?'.dry':Dry.suffix,get finished(){return !!p?.active&&done()},
   ending:()=>({cash:v.cash,health:v.health,tank:v.tank,installed:v.installed}),start,store,view,lens,hud,primary,action,tick,get active(){return !!p?.active}};
})();
