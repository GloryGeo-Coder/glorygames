'use strict';
const Relay=(()=>{
 const {read,fresh,blank,teams,skills,banks,waves,target}=RelayRules;
 const direct=location.hash==='#relay'||location.pathname.endsWith('/Safari-Tycoon-Ranger-Relay.html');
 const key='wga.safari.relay.v1'+(direct?'.practice':Valley.suffix);
 const origin=()=>direct?{cash:1390,guests:8,health:100,tank:4,capacity:17,habitat:10,covered:true,installed:true,seed:0,span:2}:Valley.ending();
 let p,v,stored=true,fast=false;
 const same=()=>Object.entries(origin()).every(([k,x])=>p.base[k]===x);
 const waiting=()=>p.stage==='cross'&&p.u===v.wave.stops[p.calls.length+1];
 const primary=()=>p.stage==='brief'?'plan52':p.stage==='cross'?waiting()?'follow':'fast52':v.complete?'log52':'next52';
 function start(){
   try{p=JSON.parse(localStorage.getItem(key));v=read(p)}catch{p=null}
   if(direct){p??=fresh(origin());p.active=true;v=read(p);store()}
   else if(p&&(!Valley.finished||!same()))p.active=false;
 }
 function store(){
   try{localStorage.setItem(key,JSON.stringify(p));stored=true}
   catch{if(stored)note('Storage unavailable. Keep this tab open.');stored=false}
 }
 function refresh(){
   v=read(p);pan=0;fast=false;store();close();tone(392,.22);
 }
 function view(){
   const bridge=ValleyRules.bridges[p.base.span];
   return {valley:true,relay:true,dry:true,shift:2,u:p.u,built:true,west:bridge.from,east:bridge.to,bridge,
    picks:p.stage==='report'?p.log[v.j].picks:p.picks,j:v.j,wave:v.wave,wait:waiting()};
 }
 function lens(){
   const small=innerWidth<innerHeight,watch=p.stage!=='brief';
   const x=watch?RelayScene.follow(view()):v.wave.dest?480:1120;
   return {x:small?x:watch?clamp(x,540,1060):800,y:watch?547:493,
    width:small?426:watch?1080:1520,height:watch?626:862};
 }
 function hud(){
   document.body.dataset.wave=String(v.j);document.body.dataset.stage='dry';document.body.dataset.run='relay-'+p.stage;
   if(!$('land').dataset.dry){$('land').src=window.dryPlate||'dry.webp';$('land').dataset.dry='1'}
   $('cash').textContent=coins(v.cash);$('health').textContent=p.base.health+'%';
   $('day').textContent=v.count+'/10 safe';$('map').innerHTML='';
   const top='5.2 · Ranger Relay　/　'+(v.j+1)+' of 3',w=v.wave;
   const direction=w.dest?'West → East':'East → West';
   const log=btn('log52','Shift log');
   let bar;
   if(p.stage==='brief'){
     task(top,w.n+' '+w.name.toLowerCase()+' · '+direction,w.brief);
     bar=btn('plan52','Assign rangers',true)+log;
   }else if(waiting()){
     const last=p.calls.length===1;
     task(top,last?'Release the starting post':'Alert the receiving post',
       p.errors?'Check the direction. '+direction+'. Call the '+(last?'bank they left.':'bank ahead.'):
       last?'The last zebra is on the bridge. Which bank did the herd leave?':w.name+' · '+direction+'. Which bank will meet the herd?');
     bar=btn('call52-0','West · '+teams[p.picks[0]],true)+btn('call52-1','East · '+teams[p.picks[1]],true);
   }else if(p.stage==='cross'){
     task(top,w.name+' · '+direction,p.calls.length===w.stops.length-2?
       'Both trails are secure. Watch the last animal clear the bridge.':p.calls.length?'Keep watching for the fifth zebra.':'Call the receiving bank when the lead animal reaches the span.');
     bar=btn('fast52',fast?'Normal':'Speed up')+log;
   }else{
     task(top,v.complete?'Both banks connected':w.name+' safe',
      v.complete?'All ten animals crossed. Both ranger posts are clear.':
       '+'+v.rows[v.j].net+' coins. Next up, '+waves[v.j+1].n+' '+waves[v.j+1].name.toLowerCase()+'. Check the duty roster.');
     bar=v.complete?btn('log52','★ Mission report',true)+btn('reset52','Replay'):btn('next52','Next wave →',true)+log;
   }
   $('bar').innerHTML=bar;
 }
 function plan(focus){
   const q=v.plan,w=v.wave;
   const cards=banks.map((name,k)=>'<div class="bank52">'+name+' · '+skills[w.needs[k]]+' crew</div><div class="row31">'+
     teams.map((team,i)=>btn('crew52-'+k+i,team+'<span>'+skills[i]+' · '+v.used[i]+'/2</span>',false,
       'aria-pressed="'+(p.picks[k]===i)+'" aria-label="'+name+' '+team+' '+skills[i]+' '+v.used[i]+' of 2 shifts"')).join('')+'</div>').join('');
   show('plan52','Ranger Relay · Wave '+(v.j+1),'Assign both banks',
     '<p>Match each post to a crew. Zola can cover either job. A third shift costs 25 coins per crew.</p>'+
     '<div class="bill31" aria-live="polite">'+(q.problem||'Ready · +50 coins · Overtime −'+q.cost)+'</div>',
     cards+'<div class="row31">'+btn('back','Keep draft')+btn('send52','Start wave',true,q.problem?'disabled':'')+'</div>');
   if(focus)$('choices').querySelector('[data-do="'+focus+'"]').focus({preventScroll:true});
 }
 function log(){
   const later=waves.slice(p.log.length).map(w=>'<div>'+w.name+' · '+w.needs.map(i=>skills[i]).join(' / ')+'</div>').join('');
   const lines=p.log.map((o,i)=>'<div><b>'+waves[i].name+'</b> · '+o.picks.map(n=>teams[n]).join(' / ')+'　+'+v.rows[i].net+'</div>').join('');
   show('log52',v.complete?'The Great Return · 5.2 complete':'Ranger Relay · '+v.count+'/10 safe',v.complete?'★ River Marshal':'Ranger roster',
     '<div class="bill31">'+'<b>West / East</b>'+lines+later+
     (!v.complete?'<p>Earn 50 per wave, plus 10 for accurate calls. Save trail crews for the zebras.</p>':'')+
     '<p>Overtime −'+v.fees+' · Balance '+coins(v.cash)+'</p></div>'+
     '<p>'+(v.complete&&!v.errors?'★ Clear air':v.errors?'Clear air · Missed '+v.errors+' calls':'Clear air · No wrong calls')+'<br>'+
     (v.complete&&!v.fees?'★ Fair rotation':v.fees?'Fair rotation · Overtime used':'Fair rotation · No overtime')+'</p>'+(!stored?'<p>Storage unavailable.</p>':''),
     (v.complete?btn('toPeak','5.3 · Peak Passage →',true):'')+
    '<div class="row31">'+btn('back',v.complete?'View herd':'Back',true)+(!direct?btn('return51','Return to 5.1'):'')+'</div>');
 }
 function action(id){
   if(id==='toRelay'&&Valley.finished){
     if(!p||!same())p=fresh(origin());
     p.active=true;refresh();return true;
   }
   if(!p?.active)return true;
   if(['pad','follow','back','sound'].includes(id))return false;
   if(id==='pause'){
     store();show(id,'The Great Return · 5.2','Ranger Relay',stored?'Saved on this device.':'Storage unavailable. Keep this tab open.',
      btn('back','Resume',true)+btn('sound','Sound '+(s.sound?'on':'off'))+btn('pad','Set up controller')+(!direct?btn('return51','Return to 5.1'):'')+btn('reset52','Restart 5.2'));
   }else if(id==='return51'&&!direct){p.active=false;refresh()}
   else if(id==='reset52')show(id,'Ranger Relay','Restart all three waves?','Replace only this mission. Valley Link stays saved.',back()+btn('restart52','Restart 5.2'));
   else if(id==='restart52'&&mode==='reset52'){p=fresh(origin());refresh()}
   else if(id==='log52')log();
   else if(p.stage==='brief'){
     if(id==='plan52')plan();
     else if(mode==='plan52'&&/^crew52-[01][012]$/.test(id)){
       p.picks[+id.at(-2)]=+id.at(-1);v=read(p);store();plan(id);tone(330+70*p.picks[+id.at(-2)],.15);
     }else if(mode==='plan52'&&id==='send52'&&!v.plan.problem){p.stage='cross';refresh()}
   }else if(waiting()&&/^call52-[01]$/.test(id)){
     const bank=+id.at(-1);
     if(bank!==target(v.j,p.calls.length)){
       p.errors=Math.min(99,p.errors+1);store();hud();tone(196,.2);note('Wrong post. The herd will wait.');return true;
     }
     p.calls.push(bank);refresh();tone(784,.36,.04,.14);
   }else if(id==='fast52'&&p.stage==='cross'&&!waiting()){fast=!fast;hud()}
   else if(id==='next52'&&p.stage==='report'&&!v.complete){p.stage='brief';p.u=0;refresh()}
   return true;
 }
 function tick(dt){
   if(p.stage!=='cross'||waiting())return;
   const old=p.u,limit=v.wave.stops[p.calls.length+1];
   p.u=Math.min(limit,old+dt*(fast?3:1)/v.wave.seconds);
   if(p.u===1){
     const {picks,calls,errors}=p;p.log.push({picks,calls,errors});
     Object.assign(p,blank(),{stage:'report'});refresh();
     [494,587,784,988].forEach((f,i)=>tone(f,.5,.03,.15*(i+1)));
     if(v.complete)log();
   }else if(waiting()){refresh();tone(659,.23,.04,.19)}
   else if(Math.floor(old*100)!==Math.floor(p.u*100))store();
   layout();
 }
 return {start,store,hud,action,primary,tick,view,lens,suffix:direct?'.relay':Valley.suffix,
   ending:()=>({...p.base,cash:v.cash,fees:v.fees}),
   get finished(){return !!p?.active&&v.complete},get active(){return !!p?.active}};
})();
