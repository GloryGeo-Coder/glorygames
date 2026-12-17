'use strict';
const Grass=(()=>{
 const direct=location.pathname.endsWith('/Safari-Tycoon-Grassland-Neighbours.html')||location.hash==='#grass';
 const slot='wga.safari.grass.v1'+(direct?'.practice':Patrol.direct?'.patrol':Water.direct?'.water':Bank.sample?'.bank':'');
 const {days,names,orders,shortage,forecast,ledger}=GrassRules;
 const fresh=base=>({base,active:true,history:[],draft:[],progress:0,rest:false});
 let p,stored=true,closeUp=false;
 const moving=()=>p.draft.length===3;
 const done=()=>p.history.length===3;
 const day=()=>p.history.length-Number(p.rest);
 const balance=()=>ledger(p.base,p.history);
 function start(){
   try{
     p=JSON.parse(localStorage.getItem(slot));
     const v=balance();
     if(typeof p.active!=='boolean'||typeof p.rest!=='boolean'||!Number.isFinite(p.progress)||p.progress<0||p.progress>=1||
       !Array.isArray(p.draft)||p.draft.length>3||(!moving()&&p.progress!==0)||
       (p.rest&&(!p.history.length||p.draft.length))||(done()&&!p.rest)||
       p.draft.slice(0,2).some((side,i)=>![0,1].includes(side)||shortage(v,day(),i,side))||
       (moving()&&forecast(v,day(),p.draft).issue))throw Error();
   }catch{p=null}
   if(direct){p??=fresh({cash:220,health:86,tank:3});p.active=true}
   else if(p&&!Patrol.finished)p.active=false;
 }
 function store(){
   try{localStorage.setItem(slot,JSON.stringify(p));stored=true}
   catch{stored=false;note('Storage unavailable · keep this tab open')}
 }
 function refresh(){closeUp=false;pan=0;store();close()}
 function view(){
   return {plan:p.rest?p.history.at(-1):p.draft,progress:p.rest?1:p.progress,stock:balance().stock,day:day()};
 }
 function lens(){
   const {plan,progress:u}=view(),[z,g,order]=plan;
   let x=800;
   if(order!==undefined){
     if(closeUp)return {x:z?1260:340,y:565,width:792,height:490};
     const first=order===2?g:z,last=order===2?z:g;
     const mix=order?clamp((u-.38)/.29,0,1):.5-.5*Math.cos(u*Math.PI);
     x+=(first*2-1+(last-first)*2*mix)*435*Math.min(1,u*2);
   }
   return {x,y:474,width:1600,height:900};
 }
 const field=(v,i)=>'<div class="range21">'+names.map((name,k)=>{
   const n=v.stock[i][k];
   return '<div>'+name+' · '+n+'/5<div class="stock21">'+Array.from({length:5},(_,j)=>'<i class="'+(j<n?'full':'')+'"></i>').join('')+'</div></div>';
 }).join('')+'</div>';
 function hud(){
   document.body.dataset.stage='grass';
   document.body.dataset.browse=(p.rest||moving())&&view().plan[1]===0?'west':'east';
   if(!$('land').dataset.grass){
     $('land').src=window.grassPlate||'grassland.webp';$('land').dataset.grass='1';
     delete $('land').dataset.spring;delete $('land').dataset.bank;
   }
   const v=balance(),j=day(),d=days[j],i=p.draft.length;
   $('cash').textContent=coins(v.cash);$('health').textContent=v.health+'%';$('day').textContent='Day '+(j+1)+'/3';
   const top='Grassland Neighbours   /   2.1';
   let bar='',map='';
   if(p.rest){
     task(top,done()?'Grassland Keeper':'Both herds fed','+'+v.income+' coins · '+v.health+'% welfare. '+(done()?'All three days complete.':'Rest added up to two units per patch.'));
     bar=done()?btn('toCorridor','2.2 →',true)+btn('log21','Journal')+btn('reset21','Replay'):btn('next21','Day '+(j+2)+' →',true)+btn('log21','Journal');
     bar+=btn('look21',closeUp?'Wide':'Zebras');
   }else if(moving()){
     task(top,orders[p.draft[2]],'Zebras · '+names[p.draft[0]]+' grass　/　Giraffes · '+names[p.draft[1]]+' leaves');
     bar=btn('follow','Centre')+btn('skip21','Speed up');
   }else if(i===2){
     task(top,'Time the crossing','Zebras · '+names[p.draft[0]]+'　/　Giraffes · '+names[p.draft[1]]);
     bar=btn('schedule21','Open trails →',true)+btn('undo21','Change')+btn('log21','Journal');
   }else{
     const food=i?'leaves':'grass';
     task(top,i?'Giraffe browsing':d.title,i?'Zebras take the '+names[p.draft[0]]+' trail. Pick an acacia with '+d.need[i]+' units of leaves plus one to spare.':d.hint);
     map=names.map((name,k)=>pin('side21'+k,name+' · '+v.stock[i][k]+' '+food,k?1260:340,i?442:696,shortage(v,j,i,k)?'blocked':'selected')).join('');
     bar=btn('pick21',icon(i?'leaf':'paw')+(i?'Choose leaves':'Choose grass'),true)+(i?btn('undo21','Back'):'')+btn('log21','Journal');
   }
   $('bar').innerHTML=bar;$('map').innerHTML=map;
 }
 function choose(){
   const i=p.draft.length,n=days[day()].need[i],v=balance();
   show('pick21','Trail '+(i+1)+' of 2   /   Day '+(day()+1),i?'Browse the acacias':'Choose a grazing patch',
     '<p>'+(i?'Giraffes eat leaves above the grass. The zebras are going '+names[p.draft[0]]+'.':'Zebras crop grass close to the ground.')+
     ' Take '+n+' units and leave at least one. The other patch regains up to two overnight.</p>'+field(v,i),
     names.map((name,k)=>btn('side21'+k,name+' trail<span>'+Math.max(0,v.stock[i][k]-n)+' left</span>')).join('')+back());
 }
 function schedule(){
   const [z,g]=p.draft,shared=z===g;
   show('schedule21','Trail duty   /   Day '+(day()+1),'Who goes at dawn?',
     '<p><b>Zebras · '+names[z]+'　 Giraffes · '+names[g]+'</b></p><p>'+(shared?'One narrow trail. The second herd must wait.':'Two clear trails. A joint departure saves 20 coins in staffing.')+'</p>'+
     (day()?'<p>'+days[day()].hint+'</p>':''),
     orders.map((label,i)=>btn('order21'+i,label+'<span>'+(i?'+40':shared?'Trail busy':'+60')+'</span>')).join('')+btn('undo21','Change trails')+back());
 }
 function journal(){
   const v=balance(),bonus=done()&&v.shared>0&&v.split>0;
   show('log21','Grassland Neighbours   /   2.1',done()?'★ Grassland Keeper':'Ranger’s journal',
     '<p>Feed both herds for three days. Leave one unit per patch. Rest adds two overnight, up to five.</p>'+
     '<b>Grazing grass</b>'+field(v,0)+'<b>Acacia leaves</b>'+field(v,1)+
     p.history.map(([z,g,o],i)=>'<p>Day '+(i+1)+' · '+orders[o]+'<br>Zebras '+names[z]+' · Giraffes '+names[g]+'</p>').join('')+
     '<p>'+v.cash+' coins · '+v.health+'% welfare · Tank '+v.tank+'/9</p>'+
     '<b>'+(bonus?'★ Trail Weaver earned':'Trail Weaver bonus')+'</b>'+(bonus?'':'<p>Share one trail in shifts and use separate trails together on another day.</p>'),
     (done()?btn('toCorridor','2.2 · The Pinch Point →',true):'')+btn('back','Watch wildlife',!done())+(!direct?btn('return14','Return to 1.4'):''));
 }
 function action(id){
   if(id==='toGrass'&&Patrol.finished){p??=fresh(Patrol.ending());p.active=true;refresh();return true}
   if(['back','sound','pad','follow'].includes(id))return false;
   if(id==='pause'){
     store();
     show('pause','Safari Tycoon   /   2.1','Grassland Neighbours',
       '<p>'+(stored?'Saved in this browser.':'Session only. Keep this tab open.')+' Drag to look around. Select a trail by tapping its marker or use the buttons below. Use Tab and Enter or the stick and A.</p>',
       btn('back','Resume',true)+btn('sound','Sound '+(s.sound?'on':'off'))+btn('pad','Set up controller')+
       (!direct?btn('return14','Return to 1.4'):'')+btn('reset21','Restart 2.1'));
   }else if(id==='return14'&&!direct){p.active=false;refresh()}
   else if(id==='reset21')show(id,'Mission 2.1','Replay all three days?','Replace this trail plan and its rewards. Your First Water journal stays saved.',back()+btn('restart21','Restart 2.1'));
   else if(id==='restart21'){p=fresh(direct?p.base:Patrol.ending());refresh()}
   else if(id==='log21')journal();
   else if(p.rest){
     if(id==='next21'&&!done()){p.rest=false;refresh()}
     if(id==='look21'){closeUp=!closeUp;pan=0;hud();layout()}
   }else if(moving()){
     if(id==='skip21')p.progress=.99999;
   }else if(id==='undo21'&&p.draft.length){p.draft.pop();refresh()}
   else if(p.draft.length<2){
     if(id==='pick21')choose();
     if(/^side21[01]$/.test(id)){
       const k=+id.at(-1),issue=shortage(balance(),day(),p.draft.length,k);
       if(issue)show('retry','No forage taken','Rest this patch',issue,btn('pick21','Choose again',true)+back());
       else{p.draft.push(k);refresh();if(p.draft.length===2)schedule()}
     }
   }else if(id==='schedule21')schedule();
   else if(/^order21[012]$/.test(id)&&mode==='schedule21'){
     const plan=[...p.draft,+id.at(-1)],q=forecast(balance(),day(),plan);
     if(q.issue)show('retry','Both herds are waiting','Hold the gate',q.issue,btn('schedule21','Try again',true)+back());
     else{p.draft=plan;refresh()}
   }
   return true;
 }
 function tick(dt){
   if(!moving())return;
   const before=p.progress;
   p.progress=Math.min(1,before+dt/(p.draft[2]?15:9));
   if(p.progress===1){
     p.history.push(p.draft);p.draft=[];p.progress=0;p.rest=true;refresh();
     [494,587,740,988].forEach((f,i)=>tone(f,.42,.03,i*.16));
     if(done())journal();
   }else{layout();if(Math.floor(before*12)!==Math.floor(p.progress*12))store()}
 }
 return {direct,start,action,tick,store,view,hud,lens,
   get finished(){return !!p?.active&&done()},ending(){const {cash,tank,health}=balance();return {cash,tank,health}},get active(){return !!p?.active},restore(){if(p.draft.length===2)schedule()}};
})();
