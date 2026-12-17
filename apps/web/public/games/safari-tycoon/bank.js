'use strict';
// A standalone mission has its own save. Campaign progress starts at the hide.
const Bank=(()=>{
 const sample=location.pathname.endsWith('/Safari-Tycoon-Reed-Bank-Rescue.html')||location.hash==='#reed-bank';
 const slot='wga.safari.reed-bank.v1'+(sample?'.practice':'');
 const plots=['West bend','Calf crossing','East inlet'];
 const tools=['Brushwood fence','Clear the trail','Plant reeds'];
 const signs=[
  'The fast current cuts away the bank. Young roots would wash out. Break the force of the water first.',
  'Fresh calf tracks run right down the slope. A fallen branch is blocking the only gentle path to water.',
  'The inlet is sheltered. Loose soil clouds the shallows after rain. Living roots can hold the silt in place.'
 ];
 const sets=[3,1,3],prices=[95,0,65];
 const visits=['Rest the bank','Small group','Two groups'];
 const titles=['First visitors','High water','Last light'];
 const forecast=[
  'Welcome 12 guests over three days. Keep welfare at 70% or higher. A storm is coming tomorrow.',
  'A swell has reached the fence. Pay 180 for repairs or close the hide and let the crew work.',
  'The water is falling. Keep the herd calm and finish with coins left for patrol.'
 ];
 const fresh=base=>({base,active:true,work:[0,0,0],site:0,placing:false,cross:0,days:[],assist:false});
 let b,ok=true,phase=0;
 const done=()=>sets.every((n,i)=>b.work[i]===n);
 const stage=()=>!done()?b.placing?'place':'survey':b.cross<1?'walk':b.days.length===3?'complete':'visit';
 const siteX=()=>[426,800,1190][b.site];
 const centre=()=>!done()?siteX():800+135*(1-b.cross);
 function offer(base,day,index){
   const storm=day===1;
   const guests=[0,6,12][index],income=guests*25,cost=110+(storm&&index?180:0);
   const health=Math.min(100,base.health+[12,3,-12][index]-(storm&&index?6:0));
   const cash=base.cash+income-cost;
   const total=guests+b.days.slice(0,day).reduce((n,i)=>n+i*6,0);
   const issue=day===2&&total<12?'The hide needs 12 guests over three days. Choose a larger group to cover patrol.':
    storm&&index===2?'The high water has cut the viewing area in half. Take one group or close the hide.':
    health<70?'This would drop welfare below 70%. Try a smaller group.':
    cash<1?'Leave at least one coin for patrol. Welcome a small group to cover costs.':'';
   return {guests,income,cost,cash,health,issue};
 }
 function totals(){
   const start={cash:b.base.cash+1050-b.work.reduce((n,v,i)=>n+v*prices[i],0),health:done()?Math.max(80,b.base.health):b.base.health};
   const rows=[];
   for(const i of b.days){
     const v=offer(rows.at(-1)||start,rows.length,i);
     if(v.issue)throw Error('Invalid day');
     rows.push(v);
   }
   return {rows,...(rows.at(-1)||start)};
 }
 function saveBank(){
   try{localStorage.setItem(slot,JSON.stringify(b));ok=true}
   catch{ok=false;note('Storage unavailable · keep this tab open')}
 }
 function start(){
   try{
     b=JSON.parse(localStorage.getItem(slot));
     if(!b||typeof b.active!=='boolean'||typeof b.placing!=='boolean'||typeof b.assist!=='boolean'||!Number.isInteger(b.base?.cash)||b.base.cash<0||!Number.isInteger(b.base.health)||b.base.health<65||b.base.health>100||
       ![0,1,2].includes(b.site)||!Array.isArray(b.work)||b.work.length!==3||
       !b.work.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=sets[i])||
       !Number.isFinite(b.cross)||b.cross<0||b.cross>1||(b.cross>0&&!done())||
       !Array.isArray(b.days)||b.days.length>3||b.days.some(i=>![0,1,2].includes(i))||(b.days.length&&b.cross!==1)||
       b.placing&&(b.site===1||b.work[b.site]===sets[b.site]))b=null;
     if(b)totals();
   }catch{b=null}
   if(sample&&!b)b=fresh({cash:0,health:80});
   if(sample)b.active=true;
   if(b&&!sample&&s.stage!=='done')b.active=false;
 }
 function update(){
   pan=0;phase=0;saveBank();close();
 }
 function hudBank(){
   const view=stage(),i=b.site,n=b.work[i],v=totals();
   document.body.dataset.stage='bank';
   if(!$('land').dataset.bank){
     $('land').src=window.bankPlate||'bank.webp';$('land').dataset.bank='true';
   }
   $('cash').textContent=coins(v.cash);$('health').textContent=v.health+'%';
   $('day').textContent=done()?'Day '+Math.min(3,1+b.days.length)+'/3':b.work.filter((x,j)=>x===sets[j]).length+'/3 sites';
   let bar='',map='';
   if(view==='survey'){
     const ready=n===sets[i];
     task('First Water   /   1.2','Reed Bank Rescue','Inspect the three sites. Slow the current, leave the calf a clear path and stabilise loose soil.');
     map=pin('inspect',(ready?'✓ ':'')+plots[i],siteX(),436,'selected');
     bar=btn('prevPlot','‹ Prev')+btn('inspect',ready?'Review':'Inspect',true)+btn('nextPlot','Next ›');
   }else if(view==='place'){
     const target=[.27,.71,.48][n];
     task(plots[i]+'   /   '+(n+1)+' of 3',i===0?'Anchor the fence':'Set a reed bed',
       b.assist?'Naledi is holding the marker steady. Place each section when ready.':'Place when the pointer is inside the green band. Misses cost nothing.');
     bar='<div class="flow" aria-hidden="true"><div style="left:'+100*(target-.135)+'%"></div><b id="pointer"></b></div>'+
       btn('inspect','Tools')+btn('anchor','Place · '+prices[i],true)+btn('steady',b.assist?'Free aim':'Assist');
   }else if(view==='walk'){
     task('Reed Bank Rescue','A path to water','The calf is following the herd. Watch for the first splash.');
     bar=btn('follow','Centre view')+btn('bankSkip','Speed up');
   }else if(view==='visit'){
     const j=b.days.length;
     task('Reed Bank Rescue   /   Day '+(j+1),titles[j],forecast[j]+' Guests so far · '+v.rows.reduce((n,r)=>n+r.guests,0)+'/12');
     bar=btn('bankPlan','Plan visits',true)+btn('bankBook','Ledger')+btn('follow','Herd');
   }else{
     task('Mission 1.2   /   Complete','Reed Bank Guardian','The banks held and the calf reached water. Your badge is saved in the field journal.');
     bar=btn('toWater','1.3 · Waterline →',true)+btn('bankWin','Journal')+btn('bankBook','Ledger')+btn('bankReset','Replay');
   }
   $('bar').innerHTML=bar;$('map').innerHTML=map;
   if(view==='place')gauge();
 }
 function gauge(){
   const target=[.27,.71,.48][b.work[b.site]];
   const value=b.assist?target:.5-.48*Math.cos(phase*1.52);
   const aligned=Math.abs(value-target)<=.135;
   $('pointer').style.left=value*100+'%';
   const action=$('bar').querySelector('[data-do=anchor]');
   action.classList.toggle('aligned',aligned);
   const label=(aligned?'Set now':'Place')+' · '+prices[b.site];
   if(action.textContent!==label)action.textContent=label;
   return aligned;
 }
 function tick(dt){
   if(stage()==='place'){phase+=dt;gauge()}
   if(stage()==='walk'){
     const prev=b.cross;b.cross=Math.min(1,prev+dt/11);layout();
     if(b.cross===1){update();note('Trail clear · welfare restored to at least 80%')}
     else if(Math.floor(prev*10)!==Math.floor(b.cross*10))saveBank();
   }
 }
 function inspect(error=''){
   const i=b.site;
   const finished=b.work[i]===sets[i];
   show('inspect','Naledi   /   '+(i+1)+' of 3',plots[i],'<p>'+signs[i]+'</p>'+
     (finished?'<b>✓ '+tools[i]+'</b>':'<p>'+error+'</p><b>Restoration grant +1,050 · '+coins(totals().cash)+' available</b>'),
     (finished?btn('nextWork','Next site',true):tools.map((name,j)=>btn('tool'+j,name+'<span>'+(prices[j]?'3 × '+prices[j]:'Free')+'</span>')).join(''))+back());
 }
 function nextWork(){
   b.placing=false;
   for(let j=0;j<3;j++){
     b.site=(b.site+1)%3;
     if(b.work[b.site]<sets[b.site])break;
   }
   update();
 }
 function plan(){
   const v=totals(),j=b.days.length;
   show('plan','Hide   /   Day '+(j+1),titles[j],'<p>'+forecast[j]+'</p><p>'+v.rows.reduce((n,r)=>n+r.guests,0)+' of 12 guests · 25 each · wages 110/day · minimum welfare 70%</p><b>Forecast after visits</b>',
    visits.map((title,i)=>{
      const q=offer(v,j,i);
      return btn('visit'+i,title+'<span>'+q.guests+' guests<br>'+(j===1&&i===2?'Deck flooded':q.cash+' coins · '+q.health+'%')+'</span>');
    }).join('')+back());
 }
 function action(id){
   if(id==='toBank'&&s.stage==='done'){
     if(!b)b=fresh({cash:s.cash,health:s.health});
     clearTimeout(toast);$('notice').textContent='';b.active=true;lodge=0;photo=false;update();return true;
   }
   if(!b?.active)return false;
   const i=b.site,v=totals(),view=stage();
   if(id==='back'||id==='pad'||id==='sound'||id==='follow')return false;
   if(id==='pause'){
     saveBank();
     show('pause','Safari Tycoon   /   1.2','Reed Bank Rescue',
       '<p>'+(ok?'Saved in this browser.':'Storage unavailable. Keep this tab open.')+'</p><p>Drag to look around. Use Tab and Enter or the stick and A. Choose Assist for untimed placement.</p>',
       btn('back','Resume',true)+btn('bankBook','Ledger')+btn('sound','Sound '+(s.sound?'on':'off'))+
       btn('pad','Set up controller')+(!sample?btn('toCrossing','Return to 1.1'):'')+btn('bankReset','Restart 1.2'));
   }else if(id==='toCrossing'&&!sample){
     b.active=false;update();
   }else if(id==='bankReset'){
     show(id,'Mission 1.2','Start this bank again?','This replaces the Reed Bank Rescue checkpoint and badge. Quiet Crossing stays saved.',back()+btn('bankRestart','Restart 1.2'));
   }else if(id==='bankRestart'){
     b=fresh(b.base);update();
   }else if(id==='bankBook'){
     show(id,'Sunbird Reserve','Bank ledger','<p>Opening coins '+b.base.cash+' · Grant +1,050<br>Brushwork −'+b.work[0]*95+' · Reeds −'+b.work[2]*65+'</p>'+
       v.rows.map((row,j)=>'<p>Day '+(j+1)+' · '+row.guests+' guests · '+row.health+'% welfare<br>Tickets '+row.income+' − costs '+row.cost+' = '+(row.income-row.cost)+'</p>').join('')+
       '<b>Balance '+coins(v.cash)+' · Welfare '+v.health+'%</b>',back());
   }else if(id==='bankWin'&&view==='complete'){
     const count=v.rows.reduce((n,r)=>n+r.guests,0);
     show(id,'Field journal   /   02','Reed Bank Guardian',
       '<div class="seal">'+icon('leaf')+'</div><p>Three woven barriers broke the current. The new reed roots hold the inlet together. The calf still has a clear path to drink.</p>'+
       '<b>'+count+' guests · '+v.health+'% welfare · '+coins(v.cash)+' coins</b><p>'+
       (count>=18&&v.health>=80?'★ Golden hide earned':'Bonus · Welcome 18 guests in total and finish at 80% welfare or higher.')+'</p>',
       btn('toWater','1.3 · The Broken Waterline →',true)+btn('back','Watch the herd')+btn('bankBook','Ledger')+(!sample?btn('toCrossing','Return to 1.1'):''));
   }else if(id==='bankPlan'&&view==='visit')plan();
   else if(/^visit[012]$/.test(id)&&view==='visit'){
     const j=Number(id.at(-1)),q=offer(v,b.days.length,j);
     if(q.issue)show('retry','Dawn checkpoint','Try a different plan',q.issue,btn('bankPlan','Retry this day',true)+back());
     else{
       b.days.push(j);update();
       if(stage()==='complete'){tone(825,.45,.045,.13);action('bankWin')}
       else note('Day saved · '+q.guests+' guests · '+q.health+'% welfare');
     }
   }else if(id==='bankSkip'&&view==='walk'){b.cross=.999}
   else if(!done()){
     if(id==='inspect')inspect();
     else if(id==='nextWork')nextWork();
     else if(id==='prevPlot'||id==='nextPlot'){b.site=(i+(id==='prevPlot'?2:1))%3;b.placing=false;update()}
     else if(/^tool[012]$/.test(id)&&b.work[i]<sets[i]){
       if(Number(id.at(-1))!==i)inspect('<b>Try again. '+['Shield the bank before planting.','Leave a wide path between the plants.','Choose a plant that binds the soil.'][i]+'</b>');
       else if(i===1){b.work[i]=1;nextWork();note('Fallen branch cleared')}
       else{b.placing=true;update()}
     }else if(view==='place'){
       if(id==='steady'){b.assist=!b.assist;update()}
       if(id==='anchor'){
         if(!gauge()){note('Wait for green or choose Assist');return true}
         b.work[i]++;tone(660+b.work[i]*110,.25,.05,.07);
         if(b.work[i]===sets[i]){nextWork();note(plots[i]+' restored')}
         else{update();note('Section saved · '+b.work[i]+'/3')}
       }
     }
   }
   return true;
 }
 function ending(){
   const {cash,health}=totals();return {cash,health};
 }
 return {get finished(){return b?.active&&stage()==='complete'},ending,start,tick,action,hud:hudBank,centre,sample,get active(){return !!b?.active},get state(){return b}};
})();
