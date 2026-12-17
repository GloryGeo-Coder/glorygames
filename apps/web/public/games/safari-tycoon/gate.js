'use strict';
const Gate=(()=>{
 const {stages,budget,rotate,trace,hint,draft,fresh,quote,read}=GateRules;
 const direct=location.pathname.endsWith('/Safari-Tycoon-The-Last-Gate.html')||location.hash==='#gate';
 const key='wga.safari.gate.v1'+(direct?'.practice':Season.suffix);
 const origin=()=>direct?{cash:1185,health:100,capacity:17,tank:4,covered:true,installed:true}:Season.ending();
 let p,v,fast=false,stored=true;
 const done=()=>p.log.length===3;
 const day=()=>p.log.length-Number(p.stage==='report');
 const primary=()=>p.stage==='plan'?'link34':p.stage==='flow'?'speed34':done()?'book34':'next34';
 function start(){
   try{p=JSON.parse(localStorage.getItem(key));v=read(p)}catch{p=null}
   if(direct){p??=fresh(origin());p.active=true;v=read(p)}
   else if(p&&!Season.finished)p.active=false;
 }
 function store(){
   try{localStorage.setItem(key,JSON.stringify(p));stored=true}
   catch{stored=false;note('Storage unavailable. Keep this tab open.')}
 }
 function refresh(){
   v=read(p);fast=false;pan=0;store();close();
 }
 function view(){
   const j=day(),u=p.stage==='report'?1:p.u,d=stages[j];
   const growth=(v.habitat-(v.rows[j]?.reeds||0)*(1-u))/12;
   return {dry:true,season:true,sharing:true,gate:true,growth,week:0,weather:d,shift:j,progress:u,elapsed:u,
     watering:p.stage!=='plan',fixed:3,tank:v.tank,capacity:v.capacity,covered:v.covered,
     birdBath:p.stage!=='plan'&&v.rows[j].reeds>j+1,installed:v.installed,service:1};
 }
 function lens(){
   const j=day(),u=view().progress;
   let x=790;
   if(j===2&&p.stage!=='plan'){
     // Pan with the lead elephant, then ease across to the calf at the pool.
     const lead=-180+1430*SafariMotion.crossing(1,u).u;
     const calf=-485+1456*SafariMotion.crossing(2,u).u;
     const q=clamp((u-.66)/.32,0,1);
     x=Math.max(260,lead+65+(calf-lead)*q*q*(3-2*q));
   }else x+=([930,1190,322][j]-790)*u*u*(3-2*u);
   return {x,y:480,width:1600,height:900};
 }
 function hud(){
   document.body.dataset.stage='dry';document.body.dataset.run='gate-'+p.stage;
   const land=$('land');
   if(!land.dataset.dry){land.src=window.dryPlate||'dry.webp';land.dataset.dry='1'}
   const j=day(),d=stages[j];
   $('cash').parentElement.title='Gate budget';$('cash').textContent=v.left;
   $('health').textContent=v.health+'%';$('day').textContent='Gate '+(j+1)+'/3';
   const top='3.4 · The Long Dry　/　Water '+v.tank+'/'+v.capacity;
   let bar;
   if(p.stage==='plan'){
     task(top,j?d.name:'The Last Gate',j===0?'Reconnect three storm lines. Water the herds and restore the reed beds.':
       j===1?'The windmill is running. '+(v.covered?'Your covers stop evaporation.':'Heat will cost 1 unit.'):'The herd is coming. Keep 3 units for the night.');
     bar=btn('link34',trace(j,p.grid).linked?'Check water':'Repair line',true)+btn('book34','Field notes');
   }else if(p.stage==='flow'){
     task(top,d.name,d.herd+' for wildlife · '+v.lodge+' for the lodge · '+v.reeds+' for reeds');
     bar=btn('follow','Centre')+btn('speed34',fast?'Normal pace':'Speed up',true);
   }else{
     task(top,done()?'The Long Dry complete':'Gate '+(j+1)+' open',done()?'The calf made it. '+v.tank+' units remain for the night.':'Reed beds received '+v.habitat+' units. Next up · '+stages[j+1].name+'.');
     bar=done()?btn('toNight','4.1 →',true)+btn('book34','Report')+btn('reset34','Replay'):btn('next34','Next gate →',true)+btn('book34','Field notes');
   }
   $('bar').innerHTML=bar;$('map').innerHTML='';
 }
 function line(focus,help=false){
   const j=day(),d=stages[j],{linked,wet}=trace(j,p.grid);
   const tip=help&&!linked?hint(j,p.grid):null;
   const coord=i=>'ABC'[i>>2]+(1+i%4);
   let tiles='';
   p.grid.forEach((mask,i)=>{
     const flow=wet.includes(i),turn=tip?.i===i;
     const ports=[0,1,2,3].filter(n=>mask&(1<<n));
     const path=ports.map((n,k)=>(k?'L':'M')+['24 0','48 24','24 48','0 24'][n]).join(' L24 24 ');
     const segment='<svg aria-hidden="true" viewBox="0 0 48 48"><path d="'+path+'"/><path d="'+path+'"/><circle cx="24" cy="24" r="5"/></svg>';
     const label=coord(i)+' · '+ports.map(n=>['north','east','south','west'][n]).join(' to ')+(flow?' · flowing':'');
     tiles+=btn('turn34-'+i,segment,false,'aria-label="'+label+'" data-water="'+flow+'" data-spot="'+turn+'"');
   });
   const tipText=tip?'Turn '+coord(tip.i)+' '+tip.n+(tip.n===1?' time.':' times.'):linked?'Connected! Check your water supply.':'Turn the pipes to join the two arrows.';
   const from=1+(d.path[0]>>2),to=1+(d.path.at(-1)>>2);
   show('link34','Gate '+(j+1)+' of 3　/　Storm line',d.name,
     '<p role="status">'+tipText+'</p>',
     '<div class="grid34" style="--in:'+from+';--out:'+to+'">'+tiles+'</div>'+
     '<div class="row31">'+back()+btn('hint34','Hint',false,linked?'disabled':'')+
     btn('split34','Water →',linked,linked?'':'disabled')+'</div>');
   if(focus)$('choices').querySelector('[data-do="'+focus+'"]')?.focus({preventScroll:true});
 }
 function split(focus){
   const j=day(),d=stages[j],q=quote(j,v,p),fill=q.supply-q.spill;
   const choice=(id,title,hint,on)=>btn(id,title+'<span>'+hint+'</span>',false,'aria-pressed="'+on+'"');
   const levels=Array.from({length:v.capacity},(_,i)=>'<i class="'+(i>=fill?'':i<d.herd+q.lodge+q.heat?'herd':i<d.herd+q.lodge+q.heat+q.reeds?'guests':'left')+'"></i>').join('');
   show('split34','Gate '+(j+1)+'　/　'+v.left+' coins',d.name,
     '<p>Herd '+d.herd+' + lodge '+q.lodge+(q.heat?' + heat 1':'')+'. Keep '+(j===2?'3 for tonight.':'1 now and 3 after gate 3.')+'</p>',
     '<div class="row31">'+choice('reed34','Extra reeds','+2 water to reeds',p.extra)+choice('pump34','Pump · 25','+3 water now',p.pump)+'</div>'+
     '<div class="bill31 balance32 water34" role="status">Stored '+v.tank+' + rain '+d.rain+' + wind '+d.wind+(p.pump?' + pump 3':'')+(q.spill?' − spill '+q.spill:'')+
     '<div class="units32" aria-hidden="true">'+levels+'</div><div class="legend32"><span>Use '+(d.herd+q.lodge+q.heat)+'</span><span>Reeds '+q.reeds+'</span><span>Left '+Math.max(0,q.tank)+'</span></div>'+
     '<b>'+(q.reason||'Reed beds '+q.habitat+'/10 · '+q.left+' coins left')+'</b></div>'+
     '<div class="row31">'+btn('link34','Pipes')+btn('book34','Notes')+btn('open34',q.cost?'Pay 25':'Open gate',!q.reason,q.reason?'disabled':'')+'</div>');
   if(focus)$('choices').querySelector('[data-do="'+focus+'"]')?.focus({preventScroll:true});
 }
 function book(){
   const pumps=p.log.filter(o=>o.pump).length;
   const rows=stages.map((d,i)=>{
     const r=v.rows[i];
     return '<tr><th scope="row">'+['Zebras','Giraffes','Elephants'][i]+'</th><td>'+(d.rain+d.wind)+'</td><td>'+
       (d.herd+(v.installed?1:2)+(v.covered?0:d.heat))+'</td><td>'+(r?r.reeds:i+1)+'</td><td>'+(r?r.tank:'–')+'</td></tr>';
   }).join('');
   show('book34','The Long Dry　/　'+coins(v.cash)+' reserve coins',done()?'Valley Keeper':'Ranger’s field notes',
     '<div class="chart33 notes34"><p>'+(done()?'Three lines restored. The wetland received '+v.habitat+' units. '+v.tank+' saved for tonight.':
       'Rain and wind fill '+v.capacity+' spaces. Use includes wildlife, lodge and heat. '+(v.installed?'Reuse kit fitted. ':'')+(v.covered?'Tanks covered.':''))+'</p>'+
     '<table><thead><tr><th>Herd</th><th>In</th><th>Use</th><th>Reeds</th><th>Left</th></tr></thead><tbody>'+rows+'</tbody></table>'+
     '<p>'+(done()?'★ Valley Keeper'+(v.habitat>=10?'　★ Wetland revival':'')+(pumps<=1?'　★ Light footprint':''):
       'Finish with 3 water. Earn Wetland revival with 10 for reeds and Light footprint with at most one pump.')+'</p></div>',
     (done()?btn('toNight','Start 4.1 →',true):p.stage==='plan'?btn('link34','Storm line',true):'')+btn('back',done()?'Watch wildlife':'Back',done())+
     (done()&&!direct?btn('return33','Return to 3.3'):''));
 }
 function action(id){
   if(id==='toGate'&&Season.finished){p??=fresh(origin());p.active=true;refresh();return true}
   if(['back','sound','follow','pad'].includes(id))return false;
   if(id==='pause'){
     store();show(id,'The Long Dry　/　3.4','The Last Gate','<p>'+(stored?'Saved on this device.':'Storage unavailable. Keep this tab open.')+
       ' Turn each pipe clockwise to bring water from the blue inlet to the gold outlet.</p>',
       btn('back','Resume',true)+btn('sound','Sound '+(s.sound?'on':'off'))+btn('pad','Set up controller')+(!direct?btn('return33','Return to 3.3'):'')+btn('reset34','Restart 3.4'));
   }else if(id==='return33'&&!direct){p.active=false;refresh()}
   else if(id==='reset34')show(id,'Mission 3.4','Restart all three gates?','Your earlier missions will stay saved.',back()+btn('restart34','Restart 3.4'));
   else if(id==='restart34'&&mode==='reset34'){p=fresh(origin());refresh()}
   else if(id==='book34')book();
   else if(id==='speed34'&&p.stage==='flow'){fast=!fast;hud()}
   else if(id==='next34'&&p.stage==='report'&&!done()){Object.assign(p,draft(p.log.length),{stage:'plan'});refresh()}
   else if(p.stage==='plan'){
     const j=day();
     if(id==='link34')line();
     else if(mode==='link34'&&id==='hint34')line(null,true);
     else if(mode==='link34'&&/^turn34-\d+$/.test(id)){
       const i=Number(id.split('-')[1]);if(i>=p.grid.length)return true;
       p.grid[i]=rotate(p.grid[i]);store();line(id);
       if(trace(j,p.grid).linked)tone(880,.22,.04);
     }else if(trace(j,p.grid).linked){
       if(id==='split34')split();
       else if(mode==='split34'){
         if(id==='pump34')p.pump=!p.pump;
         else if(id==='reed34')p.extra=!p.extra;
         else if(id==='open34'&&!quote(j,v,p).reason){p.stage='flow';refresh();tone(330,.25,.04);return true}
         else return true;
         store();split(id);
       }
     }
   }
   return true;
 }
 function tick(dt){
   if(p.stage!=='flow')return;
   const before=p.u;p.u=Math.min(1,before+dt*(fast?6:1)/[10,12,20][day()]);
   if(p.u<1){layout();if(Math.floor(60*p.u)!==Math.floor(60*before))store();return}
   const {grid,extra,pump}=p;
   p.log.push({grid,extra,pump});Object.assign(p,{grid:[],extra:false,pump:false,stage:'report',u:0});
   refresh();(done()?[294,370,440,587,740,880]:[330,440,554]).forEach((f,i)=>tone(f,.42,.03,i*.14));
   if(done())book();
 }
 return {suffix:direct?'.gate':Season.suffix,get finished(){return !!p?.active&&done()},
  ending:()=>({cash:v.cash,health:v.health,capacity:v.capacity,tank:v.tank,habitat:v.habitat,covered:v.covered,installed:v.installed}),
  start,store,hud,lens,action,tick,primary,view,get active(){return !!p?.active}};
})();
