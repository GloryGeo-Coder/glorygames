'use strict';
const Water=(()=>{
 const direct=location.pathname.endsWith('/Safari-Tycoon-Broken-Waterline.html')||location.hash==='#waterline';
 const slot='wga.safari.waterline.v1'+(direct?'.practice':Bank.sample?'.bank':'');
 const {runs,turn,flow,preview}=WaterGrid;
 const fresh=base=>({base,active:true,history:[],tiles:runs[0].initial.slice(),progress:0,board:false,hints:0});
 let w,stored=true;
 const stage=()=>w.history.length===3&&w.progress===1?'won':w.history.length&&w.progress<1?'arrival':'puzzle';
 const index=()=>stage()==='puzzle'?w.history.length:w.history.length-1;
 const solved=()=>flow(runs[index()],w.tiles).connected;
 function balance(){
   let v={...w.base,cash:w.base.cash+260,tank:6};
   w.history.forEach((i,j)=>{
     v=preview(v,j,i);
     if(v.issue)throw Error('Invalid supply choice');
   });
   return v;
 }
 function start(){
   try{
     w=JSON.parse(localStorage.getItem(slot));
     if(!w||typeof w.active!=='boolean'||typeof w.board!=='boolean'||!Number.isInteger(w.base.cash)||w.base.cash<0||
       !Number.isInteger(w.base.health)||w.base.health<70||w.base.health>100||
       !Number.isInteger(w.hints)||w.hints<0||!Array.isArray(w.history)||w.history.length>3||
       w.history.some(i=>![0,1,2].includes(i))||!Number.isFinite(w.progress)||w.progress<0||w.progress>1||
       !Array.isArray(w.tiles))throw Error();
     const r=runs[index()];
     if(w.tiles.length!==r.goal.length||w.tiles.some((tile,i)=>{
       let v=r.goal[i];
       for(let k=0;k<4;k++){if(v===tile)return false;v=turn(v)}
       return true;
     })||(stage()!=='puzzle'&&(!solved()||w.board)))throw Error();
     balance();
   }catch{w=null}
   if(direct){if(!w)w=fresh({cash:0,health:80});w.active=true}
   else if(w&&!Bank.finished)w.active=false;
 }
 function store(){
   try{localStorage.setItem(slot,JSON.stringify(w));stored=true}
   catch{stored=false;note('Storage unavailable · keep this tab open')}
 }
 function refresh(){
   pan=0;store();close();
   if(w.board)board();
 }
 function hudWater(){
   const v=balance(),j=index(),r=runs[j],st=stage();
   document.body.dataset.stage='waterline';
   if(!$('land').dataset.spring){
     $('land').src=window.springPlate||'spring.webp';
     $('land').dataset.spring='1';delete $('land').dataset.bank;
   }
   $('cash').textContent=coins(v.cash);$('health').textContent=v.health+'%';
   $('day').textContent='Tank '+v.tank+'/9';
   let bar='',map='';
   if(st==='puzzle'){
     task('First Water   /   1.3   •   '+(j+1)+'/3',j?r.name:'The Broken Waterline',solved()?'Line connected. Choose how to supply '+r.need+' units.':r.story);
     bar=btn('pipes',solved()?'Check pipes':'Fix pipes →',!solved())+
       (solved()?btn('supply','Supply →',true):btn('waterBook','Forecast'))+btn('waterView','Herd');
     map=pin(solved()?'supply':'pipes',solved()?'✓ Line ready':r.name,486,475,'selected');
   }else if(st==='arrival'){
     task(r.name+'   /   '+(j+1)+'/3','Water is flowing',['Look for the zebra lowering its head to graze.','The giraffes take turns browsing above the grass.','Watch the calf stop, then catch up to the adults.'][j]);
     bar=btn('follow','Centre')+btn('fastWater','Speed up');
   }else{
     task('First Water   /   1.3 complete','Spring Keeper','All three lines are running. The family has water for tonight.');
     bar=btn('toPatrol','1.4 · Patrol →',true)+btn('waterWin','Journal')+btn('waterReset','Replay');
   }
   $('map').innerHTML=map;$('bar').innerHTML=bar;
 }
 function board(){
   const j=index(),r=runs[j];
   show('pipes','Waterworks   /   '+(j+1)+' of 3',r.name,
     '<div id="diagram"></div>',
     btn('waterHint','Hint')+btn('testLine','Test flow',true)+btn('back','Back'));
   paint();
 }
 function paint(){
   const r=runs[index()],{wet,connected}=flow(r,w.tiles);
   const host=$('diagram');
   if(!host.children.length){
     host.innerHTML='<p>Turn the pipes to carry water from IN to OUT. Connected pipes turn blue.</p>'+
       '<div class="pipes" style="--cols:'+r.cols+'">'+w.tiles.map((tile,i)=>{
         if(!tile)return '<div class="stone" aria-hidden="true">✦</div>';
         const mark=i===r.path[0]?'inlet':i===r.path.at(-1)?'outlet':'';
         return '<button class="'+mark+'" data-do="tile'+i+'"></button>';
       }).join('')+'</div><div id="pressure" role="status"></div>';
   }
   const nodes=host.querySelector('.pipes').children;
   w.tiles.forEach((v,i)=>{
     if(!v)return;
     const node=nodes[i],lit=wet.has(i);
     const directions=['north','east','south','west'].filter((_,d)=>v&(1<<d));
     node.setAttribute('aria-label','Row '+(1+Math.floor(i/r.cols))+' column '+(1+i%r.cols)+' '+(i===r.path[0]?'inlet ':i===r.path.at(-1)?'outlet ':'')+directions.join(' to ')+(lit?' connected':''));
     node.classList.toggle('water',lit);node.classList.remove('hint');
     const path=({3:'M32 0V16 Q32 32 48 32H64',6:'M64 32H48 Q32 32 32 48V64',12:'M32 64V48 Q32 32 16 32H0',9:'M0 32H16 Q32 32 32 16V0',5:'M32 0V64',10:'M0 32H64'})[v];
     node.innerHTML='<svg viewBox="0 0 64 64" aria-hidden="true">'+[25,20,12,3].map((width,k)=>'<path fill="none" stroke-width="'+width+'" stroke="'+['#132b28','#d3a668',lit?'#00bee7':'#526663',lit?'#baf7ff':'#87978b'][k]+'" d="'+path+'"/>').join('')+'</svg>';
   });
   $('pressure').textContent=connected?'✓ Spring connected':wet.size+' / '+r.path.length+' pipes flowing';
   $('choices').querySelector('[data-do=testLine]').textContent=connected?'Supply →':'Test flow';
 }
 function supply(){
   const j=index(),v=balance(),r=runs[j];
   show('supply','Tank '+v.tank+'/9   •   '+v.cash+' coins',r.name,
     '<p>Tank limit 9. Wind adds '+r.wind+'. Release '+r.need+' to the spring. '+(j===2?'Keep at least one for tonight.':'Keep welfare at 70% or more.')+'</p><b>Tank and welfare after release</b>',
     ['Wind only',j===1?'Repair belt +2':'Pump longer +2','Tanker +4'].map((label,i)=>{
       const q=preview(v,j,i);
       return btn('send'+i,label+'<span>'+q.cost+' coins<br>'+(q.tank<0?'Short '+(-q.tank):'Tank '+q.tank)+' · '+q.health+'%</span>');
     }).join('')+btn('waterBook','Forecast')+back());
 }
 function journal(){
   const v=balance();
   show('waterWin','Field journal   /   03','Spring Keeper','<div class="seal">'+icon('paw')+'</div><p>Three restored lines delivered 12 units. The tank holds '+v.tank+' for tomorrow.</p><b>'+coins(v.cash)+' coins · '+v.health+'% welfare</b><p>'+
     (v.tank>=3&&!w.history.includes(2)?'★ Windwise badge earned':'Bonus · Keep three units without using a tanker.')+'</p>',
     btn('toPatrol','1.4 · Last Light Patrol →',true)+btn('back','Watch wildlife')+btn('waterBook','Ledger')+(!direct?btn('toReeds','Return to 1.2'):''));
 }
 function action(id){
   if(id==='toWater'&&Bank.finished){
     if(!w)w=fresh(Bank.ending());
     w.active=true;refresh();return true;
   }
   if(!w?.active)return false;
   const j=index(),v=balance(),st=stage();
   if(id==='back'){w.board=false;store();return false}
   if(['pad','sound','follow'].includes(id))return false;
   if(id==='pause'){
     store();
     show('pause','Safari Tycoon   /   1.3','The Broken Waterline',
       '<p>'+(stored?'Checkpoint saved in this browser.':'Storage unavailable. Keep this tab open.')+'</p><p>Drag to explore. Turn pipes with a tap, Enter or the controller’s A button.</p>',
       btn('back','Resume',true)+btn('sound','Sound '+(s.sound?'on':'off'))+btn('pad','Set up controller')+
       (!direct?btn('toReeds','Return to 1.2'):'')+btn('waterReset','Restart 1.3'));
   }else if(id==='toReeds'&&!direct){w.active=false;refresh()}
   else if(id==='waterReset'){
     show(id,'Mission 1.3','Rebuild the waterline?','Restart this mission and replace its journal entry. Earlier missions stay saved.',back()+btn('waterRestart','Restart 1.3'));
   }else if(id==='waterRestart'){w=fresh(w.base);refresh()}
   else if(id==='waterBook'){
     show(id,'Supply ledger','The spring forecast',
       '<p>Opening balance '+w.base.cash+' + 260 repair grant. The tank starts with 6 units and holds 9. Extra water overflows.</p>'+
       runs.map((r,i)=>'<p><b>'+r.name+'</b> · Wind +'+r.wind+' · Need '+r.need+'<br>'+
         (i<w.history.length?'✓ '+['Wind only',i===1?'Belt repair':'Long pump','Tanker'][w.history[i]]:'Pending')+'</p>').join('')+
       '<p>Leave one unit overnight. For Windwise, leave three and avoid tankers.</p>',
       (st==='puzzle'&&solved()?btn('supply','Supply',true):'')+back());
   }else if(id==='waterView'){pan=1050-centre();layout()}
   else if(id==='fastWater'&&st==='arrival')w.progress=.99999;
   else if(id==='waterWin'&&st==='won')journal();
   else if(st==='puzzle'){
     if(id==='pipes'){w.board=true;store();board()}
     else if(id.startsWith('tile')&&mode==='pipes'){
       const i=+id.slice(4);
       if(w.tiles[i]){
         w.tiles[i]=turn(w.tiles[i]);store();paint();
         if(solved())tone(880,.35,.04,.1);
       }
     }else if(id==='waterHint'&&mode==='pipes'){
       const r=runs[j],n=r.path.find(i=>r.goal[i]!==w.tiles[i]);
       if(n===undefined){paint();return true}
       w.hints++;store();paint();
       const node=$('diagram').querySelector('[data-do=tile'+n+']');
       node.classList.add('hint');node.focus({preventScroll:true});
       $('pressure').textContent='Turn the gold tile until the line continues.';
     }else if(id==='testLine'||id==='supply'){
       if(!solved()){$('pressure').textContent='No flow at OUT. Follow the blue pipe or use Hint.';return true}
       w.board=false;store();supply();
     }else if(/^send[012]$/.test(id)&&solved()){
       const i=Number(id.at(-1)),q=preview(v,j,i);
       if(q.issue)show('retry','Tank unchanged','Review the supply',q.issue,btn('supply','Try again',true)+back());
       else{w.history.push(i);w.progress=0;w.board=false;refresh();tone(735,.4,.045,.08)}
     }
   }
   return true;
 }
 function tick(dt){
   if(stage()!=='arrival')return;
   const last=w.progress;
   w.progress=Math.min(1,last+dt/10);
   if(w.progress===1){
     if(w.history.length===3){refresh();journal()}
     else{
       w.tiles=runs[w.history.length].initial.slice();refresh();
       note('Line saved · '+w.history.length+'/3');
     }
   }else{
     layout();
     if(Math.floor(w.progress*10)!==Math.floor(last*10))store();
   }
 }
 function centre(){return stage()==='puzzle'?488:stage()==='won'?981:index()===0?605+328*w.progress:index()===1?1370-178*w.progress:Math.max(479,1260*w.progress-250)}
 return {direct,get finished(){return w?.active&&stage()==='won'},ending(){const {cash,tank,health}=balance();return {cash,tank,health}},start,action,centre,tick,hud:hudWater,
   restore(){if(w?.active&&w.board)board()},
   get active(){return !!w?.active},
   view(){return {shift:index(),progress:w.progress,watering:stage()!=='puzzle',tank:balance().tank,complete:stage()==='won'}}
 };
})();
