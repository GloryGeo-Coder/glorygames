'use strict';
const Corridor=(()=>{
 const direct=location.pathname.endsWith('/Safari-Tycoon-The-Pinch-Point.html')||location.hash==='#corridor';
 const slot='wga.safari.corridor.v1'+(direct?'.practice':Grass.direct?'.grass':Patrol.direct?'.patrol':Water.direct?'.water':Bank.sample?'.bank':'');
 const {routes,herds,issue,free,read}=CorridorRules;
 const fresh=base=>({active:true,base,history:[],path:[],stage:'plan',held:false,progress:0});
 let p,v,stored=true,fast=false;
 const done=()=>v.round===3;
 const index=()=>v.round-Number(p.stage==='arrived');
 function start(){
   try{p=JSON.parse(localStorage.getItem(slot));v=read(p)}
   catch{p=null}
   if(direct){p??=fresh({cash:380,health:94,tank:3});p.active=true;v=read(p)}
   else if(p&&!Grass.finished)p.active=false;
 }
 function store(){
   try{localStorage.setItem(slot,JSON.stringify(p));stored=true}
   catch{stored=false;note('Storage unavailable · keep this tab open')}
 }
 function refresh(){
   v=read(p);fast=false;pan=0;store();close();
 }
 function view(){
   const arrived=p.stage==='arrived',walk=p.stage==='walk',j=index();
   const path=arrived?p.history[j]:p.path;
   return {corridor:true,group:j,entry:path[0],exit:path[1],loads:v.loads,stage:p.stage,
     u:arrived?2:walk?path.length-1+p.progress:p.stage==='fork'?1:0};
 }
 function lens(){
   const {u}=view(),m=u%1,f=m*m*(3-2*m);
   const x=u<1?458+393*f:u<2?851+463*f:1314;
   return {x,y:466,width:1600,height:900};
 }
 function status(k){
   return p.stage==='fork'&&!v.round&&k===1?'Closed':free(v.loads,k)+' free';
 }
 function hud(){
   document.body.dataset.stage='corridor';
   document.body.dataset.crossing=p.stage==='arrived'?'east':'west';
   if(!$('land').dataset.corridor){
     $('land').src=window.corridorPlate||'corridor.webp';$('land').dataset.corridor='1';
     delete $('land').dataset.grass;delete $('land').dataset.spring;delete $('land').dataset.bank;
   }
   const j=index(),h=herds[j],at=p.stage==='fork';
   $('cash').textContent=coins(v.cash);$('health').textContent=v.health+'%';$('day').textContent='Herd '+(j+1)+'/3';
   let bar='',map='';
   const top='Grassland Neighbours   /   2.2';
   if(p.stage==='arrived'){
     const [a,b,wait]=p.history[j];
     task(top,done()?'Corridor Keeper':h.name+' across',routes[a]+' → '+routes[b]+' · +'+(wait?45:60)+' coins. '+(done()?'All eight animals made it through.':'The next herd is ready.'));
     bar=(done()?btn('toTour','2.3 →',true)+btn('book22','Journal')+btn('reset22','Replay'):btn('next22','Next herd →',true)+btn('book22','Journal'))+btn('follow','Centre');
   }else if(p.stage==='walk'){
     const second=p.path.length===2;
     task(top,h.name+' on '+routes[p.path.at(-1)],second?'Follow them to the eastern grassland.':'Stop at the fork for the next trail report.');
     bar=btn('follow','Centre')+btn('speed22',fast?'Normal pace':'Speed up');
   }else{
     task(top,at?h.name+' at the fork':j?h.name+' crossing':'The Pinch Point',
       at?(p.held?'Two spaces cleared on each trail, up to five. Choose an exit.':h.alert):
       'Keep '+h.size+' '+h.name.toLowerCase()+' together. Pick a trail with '+h.size+' free spaces, then check the fork.');
     map=routes.map((name,k)=>pin('route22'+k,name+' · '+status(k),at?1110:652,k?598:377,issue(v,k)?'blocked':'selected')).join('');
     bar=btn('routes22',at?'Choose exit':'Plan route',true)+(at&&j&&!p.held?btn('hold22','Hold −15'):'')+btn('book22','Journal');
   }
   $('map').innerHTML=map;$('bar').innerHTML=bar;
 }
 function routesPanel(){
   const at=p.stage==='fork',h=herds[index()];
   show('routes22',h.size+' '+h.name.toLowerCase()+'   /   '+(at?'East exit':'West approach'),at?'Check the fork':'Choose a corridor',
     '<p>'+(at?'You entered on '+routes[p.path[0]]+'. '+(p.held?'Traffic has eased.':h.alert):'Each trail has five spaces. The unused approach clears two spaces before the fork.')+'</p>'+
     '<div class="range21">'+routes.map((name,k)=>'<div>'+name+' · '+status(k)+'<div class="stock21">'+
       [0,1,2,3,4].map(n=>'<i class="'+(n<free(v.loads,k)?'full':'')+'"></i>').join('')+'</div></div>').join('')+'</div>',
     routes.map((name,k)=>btn('route22'+k,name+'<span>'+(issue(v,k)?'Busy':at&&k!==p.path[0]?'Divert here →':'Clear →')+'</span>')).join('')+
     (at&&v.round&&!p.held?btn('hold22','Hold for space<span>−15 coins</span>'):'')+back());
 }
 function journal(){
   const bonus=done()&&v.diversions>=2&&!v.holds;
   show('book22','The Pinch Point   /   '+v.round+' of 3',done()?'★ Corridor Keeper':'Trail report',
     '<p>Pick the approach, then the exit. The resting approach frees two spaces. One more clears on each trail overnight. Temporary obstacles clear too.</p>'+
     '<p>Each crossing earns 60 coins. After the zebras, a single hold per herd frees up to two spaces on each exit for 15 coins.</p>'+
     herds.map(({name,size},j)=>{
       const r=p.history[j];
       return '<p><b>'+name+' · '+size+'</b>　'+(r?routes[r[0]]+' → '+routes[r[1]]+(r[2]?' · held':''):j===v.round?'Current':'Waiting')+'</p>';
     }).join('')+'<b>'+(bonus?'★ Clear Passage earned':'Clear Passage bonus')+'</b>'+
     (bonus?'':'<p>Divert at least twice and finish without holding a herd.</p>')+
     '<p>Diversions '+v.diversions+' · Holds '+v.holds+' · Tank '+v.tank+'/9</p>',
     (done()?btn('toTour','2.3 · The First Safari →',true):'')+btn('back',done()?'Watch wildlife':'Continue',!done())+(!direct?btn('return21','Return to 2.1'):''));
 }
 function action(id){
   if(id==='toCorridor'&&Grass.finished){p??=fresh(Grass.ending());p.active=true;refresh();return true}
   if(['back','sound','pad','follow'].includes(id))return false;
   if(id==='pause'){
     store();
     show('pause','Safari Tycoon   /   2.2','The Pinch Point',
       '<p>'+(stored?'Saved on this browser.':'Session only. Keep this tab open.')+' Drag to look around. Tap a trail or choose it with Tab and Enter or the stick and A.</p>',
       btn('back','Resume',true)+btn('sound','Sound '+(s.sound?'on':'off'))+btn('pad','Set up controller')+
       (!direct?btn('return21','Return to 2.1'):'')+btn('reset22','Restart 2.2'));
   }else if(id==='return21'&&!direct){p.active=false;refresh()}
   else if(id==='reset22')show(id,'Mission 2.2','Restart all three crossings?','This replaces only the Mission 2.2 record.',back()+btn('restart22','Restart 2.2'));
   else if(id==='restart22'&&mode==='reset22'){p=fresh(direct?p.base:Grass.ending());refresh()}
   else if(id==='book22')journal();
   else if(p.stage==='walk'){
     if(id==='speed22'){fast=!fast;hud()}
   }else if(p.stage==='arrived'){
     if(id==='next22'&&!done()){p.stage='plan';refresh()}
   }else if(id==='routes22')routesPanel();
   else if(id==='hold22'&&p.stage==='fork'&&v.round&&!p.held){
     show('hold22','Ranger cover','Let traffic pass?','Spend 15 coins to free up to two places on each exit. You can hold this herd once.',btn('wait22','Hold for 15 coins',true)+back());
   }else if(id==='wait22'&&mode==='hold22'&&p.stage==='fork'&&v.round&&!p.held){p.held=true;refresh()}
   else if(/^route22[01]$/.test(id)){
     const k=Number(id.at(-1)),problem=issue(v,k);
     if(problem)show('retry','Herd safe   /   No cost','Keep the herd together',problem,btn('routes22','Check routes',true)+back());
     else{p.path.push(k);p.stage='walk';refresh()}
   }
   return true;
 }
 function tick(dt){
   if(p.stage!=='walk')return;
   const u=p.progress;
   p.progress=Math.min(1,u+dt*(fast?4:1)/(p.path.length===1?10.5:12.5));
   if(p.progress<1){layout();if(Math.floor(u*20)!==Math.floor(p.progress*20))store();return}
   p.progress=0;
   if(p.path.length===1){
     p.stage='fork';refresh();tone(740,.2,.03);tone(587,.24,.03,.14);
   }else{
     p.history.push([...p.path,p.held]);p.path=[];p.held=false;p.stage='arrived';refresh();
     [494,587,740,988].forEach((f,i)=>tone(f,.42,.03,i*.16));
     if(done())journal();
   }
 }
 return {direct,get finished(){return !!p?.active&&done()},ending(){const {cash,health,tank}=v;return {cash,health,tank}},
   start,store,hud,action,view,lens,tick,get active(){return !!p?.active}};
})();
