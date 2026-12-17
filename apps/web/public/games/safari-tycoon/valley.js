'use strict';
const Valley=(()=>{
 const {read,fresh,levels,fees,stop,grant}=ValleyRules;
 const direct=location.hash==='#valley'||location.pathname.endsWith('/Safari-Tycoon-Valley-Link.html');
 const key='wga.safari.valley.v1'+(direct?'.practice':Dawn.suffix);
 const origin=()=>direct?{cash:1290,guests:21,health:100,tank:4,capacity:17,habitat:10,covered:true,installed:true,seed:0}:Dawn.ending();
 let p,v,stored=true,fast=false;
 const same=()=>Object.entries(origin()).every(([k,x])=>p.base[k]===x);
 const primary=()=>({survey:'map51',ready:'send51',approach:'fast51',radio:'radio51',pass:p.u===1?'clear51':'fast51',report:'book51'})[p.stage];
 function start(){
   try{p=JSON.parse(localStorage.getItem(key));v=read(p)}catch{p=null}
   if(direct){p??=fresh(origin());p.active=true;v=read(p);store()}
   else if(p&&(!Dawn.finished||!same()))p.active=false;
 }
 function store(){
   try{localStorage.setItem(key,JSON.stringify(p));stored=true}
   catch{if(stored)note('Storage unavailable. Keep this tab open.');stored=false}
 }
 function refresh(){
   v=read(p);fast=false;pan=0;store();close();tone(392,.23);
 }
 function view(){
   return {valley:true,dry:true,shift:2,stage:p.stage,traffic:p.traffic,u:p.u,built:v.built,
     west:v.built?v.west:1,east:v.built?v.east:1,bridge:v.bridge};
 }
 function lens(){
   const small=innerWidth<innerHeight,watch=p.stage!=='survey';
   const x=watch?ValleyScene.position(p.u,2):small?637:800;
   return {x:small?x:watch?clamp(x,490,1110):800,y:watch?536:482,
    width:small?(watch?410:473):watch?990:1600,height:watch?570:872};
 }
 const count=()=>[1,2,0].filter(i=>ValleyScene.position(p.u,i)>950+(i===2?62:96)).length;
 const raised=()=>p.u>=.46&&p.u<=.61;
 function hud(){
   document.body.dataset.stage='dry';document.body.dataset.run='valley-'+p.stage;
   if(!$('land').dataset.dry){$('land').src=window.dryPlate||'dry.webp';$('land').dataset.dry='1'}
   const top='5.1 · The Great Return',log=btn('book51','Field log');
   $('cash').textContent=coins(v.cash);$('health').textContent=p.base.health+'%';
   $('map').innerHTML='';
   const n=count();
   $('day').textContent=v.built?n+'/3 east':'Day 1';
   let bar;
   if(!v.built){
     task(top,'Valley Link','The river has cut the old trail in two. Join both banks so the elephants can reach the eastern grass.');
     bar=btn('map51','Plan crossing',true)+log;
   }else if(p.stage==='ready'){
     task(top,v.bridge.name+' crossing','The ramps are in place. Hold the tour road and follow the three elephants.');
     bar=btn('send51','Hold road & follow',true)+log;
   }else if(p.stage==='radio'){
     task(top,'The calf has stopped','A jeep is waiting on the east bank. Silence the engine or send the tour around the ridge.');
     bar=btn('radio51','Call the guide',true)+log;
   }else if(v.complete){
     task(top,'Valley reconnected','All three elephants reached the eastern grass. The crossing stays open for the herds.');
     bar=btn('book51','★ Mission report',true)+btn('reset51','Replay');
   }else{
     task(top,p.u===1?'Family clear':p.u<stop?'Approaching the river':'Crossing to the east',
       p.u===1?'Reopen the road to finish the shift.':p.u<stop?'Watch the calf between the two adults.':
       p.logged?'Calf sighting logged. Wait for the last adult to cross.':p.u<=.61?'Log the calf when it raises its trunk. Keep the road closed.':'Keep the road closed until the last adult is clear.');
     const sight=p.stage==='pass'&&!p.logged&&p.u<=.61?btn('log51','Log calf',raised(),raised()?'':'disabled'):'';
     bar=sight+(p.stage==='pass'?btn('clear51','Open road',p.u===1):'')+(p.u<1?btn('fast51',fast?'Normal':'Speed up'):log);
   }
   $('bar').innerHTML=bar;
 }
 function map(focus){
   const z=v.bridge,Y=n=>61-n*23;
   const path=(x,y,a,b,color)=>'<path stroke="'+color+'" stroke-width="6" stroke-linecap="round" fill="none" d="M'+x+' '+y+' C'+(x+38)+' '+y+' '+(a-38)+' '+b+' '+a+' '+b+'"/>';
   const svg='<svg class="survey51" viewBox="0 0 300 76" aria-hidden="true"><rect width="300" height="76" fill="#254d41"/><path d="M103 0 H197 L210 76 H90Z" fill="#136278"/>'+
     path(8,38,96,Y(v.west),'#ffe492')+path(105,Y(z.from),195,Y(z.to),p.tiles[1]===0?'#ef8e6c':'#91ffcd')+path(204,Y(v.east),292,38,'#ffe492')+'</svg>';
   const cost=v.left+' coins left'+(v.left>=50?' · Detour available':' · Park the jeep');
   const labels=['West ramp','Span','East ramp'],values=[levels[v.west],z.name,levels[v.east]],prices=[fees[0][v.west],z.cost,fees[1][v.east]];
   show('map51','Valley Link · '+grant+' coin grant','Join the trail',
    '<p>Tap each section to cycle it. Match the gold ramps to the raised span. Save 50 coins for an optional jeep detour.</p>'+svg+
    '<div class="bill31"><b>'+ (v.problem||'Trail connected')+'</b><br>'+cost+'</div>',
    '<div class="row31">'+values.map((s,i)=>btn('tile51-'+i,labels[i]+'<span>'+s+' · '+prices[i]+'</span>')).join('')+'</div>'+
    '<div class="row31">'+btn('back','Keep draft')+btn('build51','Build · '+v.cost,true,v.problem?'disabled':'')+'</div>');
   if(focus)$('choices').querySelector('[data-do="'+focus+'"]').focus({preventScroll:true});
 }
 function log(){
   show('book51',v.complete?'The Great Return · 5.1 complete':'The Great Return · 5.1',v.complete?'★ Valley Pathfinder':'Valley Link',
    '<div class="bill31">Reserve '+coins(p.base.cash)+' · Grant +200<br>Construction −'+(v.built?v.cost:0)+' · Detour −'+(p.traffic===1?50:0)+
    '<br>Tour +'+10*v.visitors+' · <b>Balance '+coins(v.cash)+'</b></div>'+
    '<p>'+(v.complete?'Three elephants crossed safely. '+(v.visitors?'Eight guests took the ridge tour.':'The jeep waited with its engine off.'):'Protect all three elephants and reopen the tour road once the family settles.')+'</p>'+
    '<p>'+(v.complete&&!p.early?'★ Patient guide':'Patient guide · No early opening attempts.')+'<br>'+
    (v.visitors?'★ Scenic route':'Scenic route · Fund the 50 coin detour.')+'<br>'+
    (p.logged?'★ Trunk salute':'Trunk salute · Log the raised trunk.')+'</p>'+(!stored?'<p>Storage unavailable.</p>':''),
    (v.complete?btn('toRelay','5.2 · Ranger Relay →',true):'')+
    '<div class="row31">'+btn('back',v.complete?'View herd':'Back',true)+(!direct?btn('return44','Return to 4.4'):'')+'</div>');
 }
 function action(id){
   if(id==='toValley'&&Dawn.finished){
     if(!p||!same())p=fresh(origin());
     p.active=true;refresh();return true;
   }
   if(!p?.active)return true;
   if(['pad','follow','back','sound'].includes(id))return false;
   if(id==='pause'){
     store();show(id,'The Great Return · 5.1','Valley Link',stored?'Saved on this device.':'Storage unavailable. Keep this tab open.',
      btn('back','Resume',true)+btn('sound','Sound '+(s.sound?'on':'off'))+btn('pad','Set up controller')+(!direct?btn('return44','Return to 4.4'):'')+btn('reset51','Restart 5.1'));
   }else if(id==='return44'&&!direct){p.active=false;refresh()}
   else if(id==='reset51')show(id,'Valley Link','Restart the crossing?','Replace this mission only. Your previous chapter stays saved.',back()+btn('restart51','Restart 5.1'));
   else if(id==='restart51'&&mode==='reset51'){p=fresh(origin());refresh()}
   else if(id==='book51')log();
   else if(!v.built){
     if(id==='map51')map();
     else if(mode==='map51'&&/^tile51-[012]$/.test(id)){
       const i=+id.at(-1);p.tiles[i]=(p.tiles[i]+1)%3;v=read(p);store();map(id);tone(330+70*i,.15);
     }else if(mode==='map51'&&id==='build51'&&!v.problem){p.stage='ready';refresh()}
   }else if(p.stage==='ready'&&id==='send51'){p.stage='approach';refresh()}
   else if(p.stage==='radio'){
     if(id==='radio51')show(id,'East bank · Ranger Naledi','A quiet passage',
      '<p>Both routes keep the bridge quiet. You have '+v.left+' grant coins left.</p>',
      btn('park51','Park & cut engine<span>Free · Cancel the tour</span>',true)+btn('detour51','Ridge detour<span>Pay 50 · Earn 80 after crossing</span>',false,v.left<50?'disabled':'')+back());
     else if(mode==='radio51'&&(id==='park51'||id==='detour51'&&v.left>=50)){
       p.traffic=Number(id==='detour51');p.stage='pass';refresh();
     }
   }else if(id==='log51'&&p.stage==='pass'&&!p.logged&&raised()){
     p.logged=true;store();hud();tone(988,.35);note('★ Trunk salute logged');
   }else if(id==='fast51'&&p.u<1){fast=!fast;hud()}
   else if(id==='clear51'&&p.stage==='pass'){
     if(p.u<1){p.early=true;store();note('Road locked. Wait for the herd to settle.');return true}
     p.stage='report';refresh();log();[494,587,784,988,1175].forEach((f,i)=>tone(f,.58,.035,.15*(i+1)));
   }
   return true;
 }
 function tick(dt){
   if(!['approach','pass'].includes(p.stage)||p.u===1)return;
   const old=p.u,limit=p.stage==='approach'?stop:1,n=count();
   p.u=Math.min(limit,p.u+dt*(fast?3:1)/24);
   if(p.u===limit){if(limit===stop)p.stage='radio';refresh();tone(784,.42,.03,.19)}
   else if(Math.floor(old*100)!==Math.floor(p.u*100))store();
   if(count()!==n){hud();tone(659,.22)}
   else if(!p.logged&&((old<.46&&p.u>=.46)||(old<=.61&&p.u>.61))){
     hud();if(raised())tone(830,.21);
   }
   layout();
 }
 return {start,store,hud,action,primary,tick,view,lens,suffix:direct?'.valley':Dawn.suffix,
   ending:()=>({...p.base,cash:v.cash,guests:v.visitors,span:p.tiles[1]}),
   get finished(){return !!p?.active&&v.complete},get active(){return !!p?.active}};
})();
