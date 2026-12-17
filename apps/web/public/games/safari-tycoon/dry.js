'use strict';
const Dry=(()=>{
 const {days,joints,kits,sources,budget,fresh,read,quote}=DryRules;
 const direct=location.pathname.endsWith('/Safari-Tycoon-The-Last-Drop.html')||location.hash==='#dry';
 const suffix=(direct?'.practice':Dispatch.direct?'.dispatch':Tour.direct?'.tour':Corridor.direct?'.corridor':Grass.direct?'.grass':Patrol.direct?'.patrol':Water.direct?'.water':Bank.sample?'.bank':'');
 const key='wga.safari.dry.v1'+suffix;
 let p,v,fast=false,stored=true;
 const day=()=>p.log.length-(p.stage==='arrived'?1:0);
 const done=()=>p.log.length===3;
 const primary=()=>({survey:'inspect31',repair:'valve31',plan:'order31',water:'follow',arrived:done()?'book31':'next31'})[p.stage];
 function start(){
   try{p=JSON.parse(localStorage.getItem(key));v=read(p)}catch{p=null}
   if(direct){p??=fresh({cash:1535,health:100,tank:3});p.active=true;v=read(p)}
   else if(p&&!Dispatch.finished)p.active=false;
 }
 function store(){
   try{localStorage.setItem(key,JSON.stringify(p));stored=true}
   catch{stored=false;note('Storage unavailable. Keep this tab open.')}
 }
 function refresh(){v=read(p);fast=false;pan=0;store();close()}
 function enter(stage){p.stage=stage;p.u=0;refresh()}
 function view(){
   const shift=day(),watering=['water','arrived'].includes(p.stage);
   return {dry:true,shift,watering,progress:p.stage==='arrived'?1:p.u,tank:v.tank,
     fault:days[shift].fault,spray:p.stage==='survey',fixed:p.log.length+(p.stage==='water'?1:0),dial:p.dial};
 }
 function lens(){
   const w=view(),x=[478,613,741][w.fault],a=Math.min(w.progress*2,1);
   const to=[833+139*w.progress,1320-140*w.progress,325+730*w.progress][w.shift];
   return {x:x+(to-x)*a*a*(3-2*a),y:480,width:1600,height:900};
 }
 function hud(){
   document.body.dataset.stage='dry';
   document.body.dataset.run=p.stage;
   const land=$('land');
   if(!land.dataset.dry){
     land.src=window.dryPlate||'dry.webp';land.dataset.dry='1';
     for(const name of ['tour','corridor','grass','spring','bank'])delete land.dataset[name];
   }
   const j=day(),d=days[j],stage=p.stage;
   $('cash').parentElement.title='Water budget';$('cash').textContent=v.left;$('health').textContent=v.health+'%';$('day').textContent='Day '+(j+1)+'/3';
   const top='3.1 · The Long Dry　/　Tank '+v.tank+'/9';
   let bar='';
   const log=btn('book31','Ledger');
   if(stage==='survey'){
     task(top,j?d.animal+' need '+d.need+' units':'The Last Drop',j?'Another joint is spraying. Find the pressure drop before the herd arrives.':'The river has dried up. Fix three leaks and water three herds with 165 coins.');
     bar=btn(primary(),'Trace leak',true)+log;
   }else if(stage==='repair'){
     task(top,joints[d.fault]+' isolated','Set the regulator to '+d.pressure+' before refilling the pipe.');
     bar=btn(primary(),'Set pressure',true)+log;
   }else if(stage==='plan'){
     task(top,d.animal+' need '+d.need+' units','Wind adds '+d.wind+'. Choose a repair and keep at least one unit in the tank.');
     bar=btn(primary(),'Plan delivery',true)+log;
   }else if(stage==='water'){
     task(top,d.animal+' at the pan',kits[p.kit].name+' fitted · '+d.need+' units delivered. '+v.left+' coins left.');
     bar=btn('follow','Centre')+btn('speed31',fast?'Normal pace':'Speed up',true);
   }else{
     task(top,done()?'Water Keeper':'Herd watered',done()?'All three herds watered. '+v.left+' coins left.':'Tomorrow the '+days[j+1].animal.toLowerCase()+' need '+days[j+1].need+' units.');
     bar=done()?btn('toLodge','3.2 →',true)+btn('book31','Ledger')+btn('reset31','Replay'):btn('next31','Next day →',true)+log;
   }
   $('map').innerHTML='';$('bar').innerHTML=bar;
 }
 function inspect(msg=''){
   const d=days[day()],flow=[0,1,2,3].map(i=>i<=d.fault?6:3-day());
   const rows=joints.map((name,i)=>btn('pipe31'+i,name+'<span>'+flow[i]+'　→　'+flow[i+1]+'</span>')).join('');
   show('inspect31',d.animal+'　/　'+d.need+' units','Where is the leak?',
     '<p>Close the joint where the flow drops.</p>'+
     (msg?'<b role="status">'+msg+'</b>':''),rows+btn('back','Back'));
 }
 function valve(focus){
   const d=days[day()],ok=p.dial===d.pressure;
   const gauge=[0,1,2,3,4,5].map(n=>'<span class="'+(n===p.dial?'needle ':'')+(n===d.pressure?'target':'')+'">'+n+'</span>').join('');
   show('valve31',joints[d.fault]+' shut off','Set pressure to '+d.pressure,
     '<div class="gauge31">'+gauge+'</div><b role="status">'+(ok?'Aligned. Lock the valve.':'Pressure '+p.dial+' · '+(p.dial<d.pressure?'Raise':'Lower')+' by '+Math.abs(p.dial-d.pressure))+'</b>',
     '<div class="row31">'+btn('down31','− Lower')+btn('up31','+ Raise')+'</div>'+btn('lock31','Lock valve →',ok,'aria-disabled="'+!ok+'"')+btn('back','Back'));
   refocus(focus);
 }
 function refocus(id){if(id)$('choices').querySelector('[data-do='+id+']')?.focus({preventScroll:true})}
 function order(focus){
   const j=day(),d=days[j],q=quote(j,v,p);
   const options=(prefix,list,selected,detail)=>'<div class="row31">'+list.map((o,i)=>btn(prefix+i,o.name+'<span>'+detail(o)+'</span>',false,'aria-pressed="'+(i===selected)+'"')).join('')+'</div>';
   const info='Tank '+v.tank+' + wind '+d.wind+' + extra '+sources[p.source].extra+' − leak '+q.loss+' − herd '+d.need+(q.overflow?' − spill '+q.overflow:'');
   show('order31','Day '+(j+1)+'　/　'+v.left+' coins left',d.animal+' · '+d.need+' units',
     '<p>Wind fills first. Top up if needed. Keep one unit in reserve.</p>',
     options('kit31',kits,p.kit,o=>o.cost+' coins · '+(o.loss?'loses 1':'sealed'))+
     options('fill31',sources,p.source,o=>o.extra?'+'+o.extra+' · '+o.cost+' coins':'Free')+
     '<div class="bill31" role="status">'+info+'<br><b>'+(q.reason||'Tank '+q.tank+'/9 · '+q.left+' coins left after delivery')+'</b></div>'+
     '<div class="row31">'+btn('back','Back')+btn('deliver31','Pay '+q.cost+' & fill',!q.reason,'aria-disabled="'+!!q.reason+'"')+'</div>');
   refocus(focus);
 }
 function ledger(){
   const rows=days.map((d,i)=>{
     const a=v.rows[i],o=p.log[i]||p;
     return '<p class="bill31"><b>Day '+(i+1)+' · '+d.animal+'</b>　Need '+d.need+' · Wind +'+d.wind+
       (a?'<br>'+kits[o.kit].name+' + '+sources[o.source].name+' · '+a.cost+' coins · Tank '+a.tank+'/9':'')+'</p>';
   }).join('');
   show('book31','The Long Dry　/　'+p.log.length+' of 3',done()?'★ Water Keeper':'Water ledger',
     '<p>Budget '+v.left+' of '+budget+' coins · Reserve balance '+coins(v.cash)+'. The rest is set aside for the lodge.</p>'+rows+
     '<b>'+(done()&&!v.loss?'★ Watertight earned':'Watertight · Fit three new joints')+'</b><p>Lost through patches · '+v.loss+' units</p>',
     (done()?btn('toLodge','3.2 · A Shared Tank →',true):'')+btn('back',done()?'Watch wildlife':'Back',!done())+(!direct?btn('return24','Return to 2.4'):''));
 }
 function action(id){
   if(id==='toDry'&&Dispatch.finished){p??=fresh(Dispatch.ending());p.active=true;refresh();return true}
   if(['back','pad','sound','follow'].includes(id))return false;
   const d=days[day()];
   if(id==='pause'){
     store();show(id,'The Long Dry　/　3.1','The Last Drop','<p>'+(stored?'Saved on this device.':'Keep this tab open. Storage unavailable.')+' Trace the leak, set the valve and pay for a repair. The ledger shows tomorrow’s demand. Drag to look around.</p>',
       btn('back','Resume',true)+btn('sound','Sound '+(s.sound?'on':'off'))+btn('pad','Set up controller')+
       (!direct?btn('return24','Return to 2.4'):'')+btn('reset31','Restart 3.1'));
   }else if(id==='return24'&&!direct){p.active=false;refresh()}
   else if(id==='reset31')show(id,'Mission 3.1','Restart all three days?','Only this water ledger and repairs will reset.',back()+btn('restart31','Restart 3.1'));
   else if(id==='restart31'&&mode==='reset31'){p=fresh(direct?p.base:Dispatch.ending());refresh()}
   else if(id==='book31')ledger();
   else if(p.stage==='survey'){
     if(id==='inspect31')inspect();
     if(/^pipe31[012]$/.test(id)){
       const i=+id.at(-1);
       if(i===d.fault){tone(420,.15,.03);enter('repair')}
       else inspect(joints[i]+' is holding. Check '+(i<d.fault?'downstream.':'upstream.'));
     }
   }else if(p.stage==='repair'){
     if(id==='valve31')valve();
     else if(id==='up31'||id==='down31'){
       p.dial=clamp(p.dial+(id==='up31'?1:-1),0,5);store();tone(260+p.dial*65,.09,.025);valve(id);
     }else if(id==='lock31'&&p.dial===d.pressure)enter('plan');
   }else if(p.stage==='plan'){
     if(id==='order31')order();
     else if(/^(kit31[01]|fill31[012])$/.test(id)){
       p[id.startsWith('kit')?'kit':'source']=+id.at(-1);store();order(id);
     }else if(id==='deliver31'&&!quote(day(),v,p).reason){enter('water');tone(590,.25,.03)}
   }else if(id==='speed31'&&p.stage==='water'){fast=!fast;hud()}
   else if(id==='next31'&&p.stage==='arrived'&&!done())enter('survey');
   return true;
 }
 function tick(dt){
   if(p.stage!=='water')return;
   const prev=p.u;p.u=Math.min(1,prev+dt*(fast?4:1)/(day()===2?18:10));
   if(p.u<1){layout();if(Math.floor(prev*40)!==Math.floor(p.u*40))store();return}
   p.log.push({kit:p.kit,source:p.source});p.kit=0;p.source=0;p.dial=0;
   enter('arrived');[392,494,587,784].forEach((f,i)=>tone(f,.35,.03,.13*i));if(done())ledger();
 }
 return {direct,suffix,get finished(){return !!p?.active&&done()},ending:()=>({cash:v.cash,health:v.health,tank:v.tank}),start,store,hud,lens,view,primary,action,tick,get active(){return !!p?.active}};
})();
