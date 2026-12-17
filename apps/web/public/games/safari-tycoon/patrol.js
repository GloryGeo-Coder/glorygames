'use strict';
const Patrol=(()=>{
 const direct=location.pathname.endsWith('/Safari-Tycoon-Last-Light-Patrol.html')||location.hash==='#patrol';
 const slot='wga.safari.patrol.v1'+(direct?'.practice':Water.direct?'.water':Bank.sample?'.bank':'');
 const {shifts,plans,preview,ledger}=PatrolRules;
 const fresh=base=>({base,active:true,history:[],photos:[],progress:0,identified:false,tripod:false});
 let p,stored=true,clock=0,ready=false;
 const active=()=>!!p?.active;
 const completed=()=>p.photos.length===3;
 const index=()=>Math.min(2,p.photos.length);
 const visiting=()=>p.history.length>p.photos.length;
 const shooting=()=>active()&&visiting()&&p.progress===1;
 const balance=()=>ledger(p.base,p.history);
 function start(){
   try{
     p=JSON.parse(localStorage.getItem(slot));
     const {cash,tank,health}=p.base;
     if(!Number.isSafeInteger(cash)||cash<0||!Number.isInteger(tank)||tank<1||tank>9||
        !Number.isInteger(health)||health<70||health>100||
        ![p.active,p.identified,p.tripod].every(v=>typeof v==='boolean')||
        !Array.isArray(p.history)||!Array.isArray(p.photos)||p.photos.length>3||
        !p.photos.every(v=>typeof v==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(v))||
        ![0,1].includes(p.history.length-p.photos.length)||!Number.isFinite(p.progress)||
        p.progress<0||p.progress>1||(!visiting()&&p.progress!==0)||((completed()||visiting())&&p.identified))throw Error();
     balance();
   }catch{p=null}
   if(direct){p??=fresh({cash:20,health:86,tank:3});p.active=true}
   else if(p&&!Water.finished)p.active=false;
 }
 function store(){
   try{localStorage.setItem(slot,JSON.stringify(p));stored=true}
   catch{stored=false;note('Storage unavailable · keep this tab open')}
 }
 function refresh(){pan=0;clock=0;ready=false;store();close()}
 const targets=[[918,466,335,392],[1146,392,378,548],[982,627,395,500]];
 const crop=()=>targets[index()][2]*.75;
 function lens(){
   if(!visiting())return {x:completed()?995:431,y:475,width:1600,height:900};
   const [x,y,width,height]=targets[index()],u=p.progress;
   const start=[[702,359],[1360,340],[215,641]][index()];
   const a=u*u*(3-2*u);
   return {x:start[0]+a*(x-start[0]),y:start[1]+a*(y-start[1]),width:width+310*(1-a),height:height+200*(1-a),crop:shooting()?crop():0};
 }
 function view(){
   const j=index(),final=completed();
   return {patrol:true,light:final?1:(j+p.progress)/3,shift:j,watering:visiting()||final,
     progress:final?1:p.progress,tank:balance().tank};
 }
 function hud(){
   document.body.dataset.stage='patrol';
   if(!$('land').dataset.spring){
     $('land').src=window.springPlate||'spring.webp';$('land').dataset.spring='1';delete $('land').dataset.bank;
   }
   const v=balance(),j=index(),r=shifts[j];
   $('cash').textContent=coins(v.cash);$('health').textContent=v.health+'%';$('day').textContent='Tank '+v.tank+'/9';
   let bar='',map='';
   if(completed()){
     task('First Water   /   Chapter complete','Waterhole Guardian','Three portraits saved. The patrol has water and funds for tomorrow.');
     bar=btn('toGrass','2.1 · Trails →',true)+btn('album14','★ Journal')+btn('reset14','Replay');
   }else if(shooting()){
     task('Field camera   /   '+(j+1)+' of 3',r.name+' portrait',p.tripod?'Tripod locked. Take the photo when ready.':'Shoot when the needle enters the green band.');
     map='<div id="finder" aria-hidden="true"></div><div id="meter" aria-hidden="true"><div></div><b></b></div>';
     bar=btn('takeShot',icon('camera')+'Focus…',true)+btn('tripod',p.tripod?'Handheld':'Tripod');
   }else if(visiting()){
     task('Last Light Patrol   /   '+(j+1)+' of 3',r.trail,'Follow the '+(j===2?'calf':r.name.toLowerCase())+' to the water. Get ready for a photo.');
     bar=btn('follow','Centre')+btn('skip14','Speed up');
   }else{
     task('First Water   /   1.4   •   '+(j+1)+'/3',j?r.trail:'Last Light Patrol',p.identified?r.name+' tracks confirmed. Pick a shift to bring the animals to water.':'Read the tracks, manage the hide and photograph all three visitors before nightfall.');
     bar=btn(p.identified?'plan14':'track14',p.identified?'Plan shift →':'Read tracks →',true)+btn('ledger14','Ledger')+btn('album14','Photos');
   }
   $('bar').innerHTML=bar;$('map').innerHTML=map;
   if(shooting())meter();
 }
 function tracks(){
   const j=index(),r=shifts[j];
   const footprints=['M12 40Q4 5 32 6T52 40L43 51L32 36L20 51Z','M28 8Q9 18 9 42Q10 58 28 54ZM36 8Q55 18 55 42Q54 58 36 54Z','M4 33Q4 7 27 7Q50 7 50 33Q50 56 27 56Q4 56 4 33M46 52a8 8 0 1 0 16 0a8 8 0 1 0-16 0'];
   show('track14','Ranger Naledi   /   '+r.trail,'Whose tracks?',
    '<svg class="print14" viewBox="0 0 64 64" aria-hidden="true"><path d="'+footprints[j]+'"/></svg><p>'+r.clue+'</p>',
    [2,0,1].map(i=>btn('print'+i,shifts[i].name)).join('')+back());
 }
 const goals='Finish with a tour, 100 coins, 75% welfare and one unit of water. Never drop below 70%.';
 function plan(){
   const j=index(),v=balance(),r=shifts[j];
   show('plan14','After each choice   /   '+(j+1)+' of 3',r.name+' visit',
     '<p>Wind adds '+r.wind+'. The herd needs '+r.need+'. '+goals+'</p>',
     plans.map((a,i)=>{const q=preview(v,j,i);return btn('shift'+i,a.name+'<span>'+q.cash+' coins · '+q.health+'%<br>Tank '+q.tank+' · Tours '+q.tours+'</span>')}).join('')+btn('ledger14','Ledger')+back());
 }
 function book(){
   show('ledger14','Last Light Patrol','Patrol ledger','<p>Opening funds '+p.base.cash+' + 100 patrol grant. '+goals+'</p>'+
    shifts.map((r,i)=>'<p><b>'+r.trail+'</b> · Wind +'+r.wind+' · Need '+r.need+'<br>'+(p.history[i]===undefined?'Pending':plans[p.history[i]].name+(p.photos[i]?' · ✓ Photo':''))+'</p>').join('')+
    '<p>Quiet watch +6 welfare. A tour earns 100 coins but costs 5 welfare. Pumping costs 60 for 2 water and 4 welfare. Tank capacity 9.</p>',
    (p.identified?btn('plan14','Plan shift',true):'')+back());
 }
 function album(){
   const v=balance(),won=completed(),bonus=won&&v.tours===1&&v.tank>=2;
   show('album14','Field journal   /   '+p.photos.length+' of 3',won?'Waterhole Guardian':'Last Light Patrol',
     '<div class="prints14">'+shifts.map((r,i)=>'<figure>'+(p.photos[i]?'<button data-do="portrait'+i+'"><img alt="'+r.name+' at the spring" src="'+p.photos[i]+'"></button>':'<div>?</div>')+'<figcaption>'+(p.photos[i]?r.name:r.trail)+'</figcaption></figure>').join('')+'</div>'+
     (p.photos.length?'<p>Select a photo to see it up close.</p>':'')+
     (won?'<b>★ First Water complete</b><p>Crossing clear, reed bank secure, waterline restored. '+v.cash+' coins · '+v.health+'% welfare · Tank '+v.tank+'/9.</p>':'')+
     '<p>'+(bonus?'★ Light Footprint badge earned':'Light Footprint bonus · Run exactly one tour and keep two units of water.')+'</p>',
     (won?btn('toGrass','2.1 · Grassland Neighbours →',true):'')+btn('back',won?'Watch wildlife':'Continue',!won)+btn('ledger14','Ledger')+(!direct&&won?btn('return13','Return to 1.3'):''));
 }
 function meter(){
   const x=p.tripod?.5:.5-.49*Math.cos(clock*(1.5+index()*.35));
   const hit=Math.abs(x-.5)<=.21;
   $('meter').lastElementChild.style.left=x*100+'%';
   if(hit!==ready||clock===0){
     ready=hit;
     const button=$('bar').querySelector('[data-do=takeShot]');
     button.innerHTML=icon('camera')+(ready?'Shoot now!':'Focus…');
     if(ready)tone(990,.12,.025);
   }
 }
 function photograph(){
   if(!ready){note('Wait for green or choose Tripod.');return}
   const [x,y]=targets[index()];
   const canvas=document.createElement('canvas');canvas.width=canvas.height=456;
   const c=canvas.getContext('2d'),side=crop();
   for(const id of ['land','under','wild','over']){
     const image=$(id),k=(image.naturalWidth||image.width)/1600;
     c.drawImage(image,(x-side/2)*k,(y-side/2)*k,side*k,side*k,0,0,456,456);
   }
   p.photos.push(canvas.toDataURL('image/jpeg',.87));p.progress=0;refresh();
   [587,740,880,1175].forEach((f,i)=>tone(f,.38,.032,i*.13));
   album();
 }
 function action(id){
   if(id==='toPatrol'&&Water.finished){
     p??=fresh(Water.ending());p.active=true;refresh();return true;
   }
   if(['back','sound','pad','follow'].includes(id))return false;
   if(id==='pause'){
     store();
     show('pause','Safari Tycoon   /   1.4','Last Light Patrol',
       '<p>'+(stored?'Checkpoint saved in this browser.':'Session only. Keep this tab open.')+'</p><p>Choose with a tap, Enter or A. Take photos with Space or X. Tripod removes the timing challenge.</p>',
       btn('back','Resume',true)+btn('sound','Sound '+(s.sound?'on':'off'))+btn('pad','Set up controller')+(!direct?btn('return13','Return to 1.3'):'')+btn('reset14','Restart 1.4'));
   }else if(id==='return13'&&!direct){p.active=false;refresh()}
   else if(id==='reset14')show(id,'Mission 1.4','Replay the patrol?','Replace this patrol and its photos. Earlier missions stay saved.',back()+btn('restart14','Restart 1.4'));
   else if(id==='restart14'){p=fresh(direct?p.base:Water.ending());refresh()}
   else if(id==='album14')album();
   else if(/^portrait[012]$/.test(id)&&mode==='album14'){
     const i=Number(id.at(-1));
     if(p.photos[i])show('portrait','Field journal   /   '+shifts[i].trail,shifts[i].name,
       '<img class="plate14" src="'+p.photos[i]+'" alt="'+shifts[i].name+' at the spring">',
       btn('album14','Back to photos',true)+back());
   }
   else if(id==='ledger14')book();
   else if(shooting()){
     if(id==='takeShot')photograph();
     if(id==='tripod'){p.tripod=!p.tripod;refresh()}
   }else if(visiting()){
     if(id==='skip14')p.progress=.99999;
   }else if(!completed()){
     if(id==='track14')tracks();
     else if(/^print[012]$/.test(id)&&mode==='track14'){
       if(+id.at(-1)!==index())show('retry','Tracks   /   Look again','Check the print',shifts[index()].clue,btn('track14','Try again',true)+back());
       else{p.identified=true;store();hud();plan()}
     }else if(id==='plan14'&&p.identified)plan();
     else if(/^shift[012]$/.test(id)&&p.identified){
       const i=+id.at(-1),q=preview(balance(),index(),i);
       if(q.issue)show('retry','No funds spent','Review the shift',q.issue,btn('plan14','Try again',true)+back());
       else{p.history.push(i);p.identified=false;refresh()}
     }
   }
   return true;
 }
 function tick(dt){
   if(shooting()){clock+=dt;meter()}
   else if(visiting()){
     const before=p.progress;p.progress=Math.min(1,before+dt/11);
     if(p.progress===1)refresh();
     else{layout();if(Math.floor(before*10)!==Math.floor(p.progress*10))store()}
   }
 }
 return {direct,start,action,hud,tick,view,lens,store,
   get finished(){return active()&&completed()},ending(){const {cash,health,tank}=balance();return {cash,health,tank}},get active(){return active()},get shooting(){return shooting()},
   restore(){if(p.identified)plan()}};
})();
