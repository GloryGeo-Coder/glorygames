'use strict';
const Dawn=(()=>{
 const {legs,station,code,codes,blank,clearCount,fresh,forecast,read}=DawnRules;
 const {sites,posts}=TrapRules;
 const direct=location.pathname.endsWith('/Safari-Tycoon-Dawn-Crossing.html')||location.hash==='#dawn';
 const key='wga.safari.dawn.v1'+(direct?'.practice':Trap.suffix);
 const origin=()=>direct?{cash:1185,tank:4,capacity:17,health:100,habitat:10,installed:true,covered:true,battery:1,spill:2,guests:16,
    seed:Math.floor(Math.random()*6),spare:1,tags:3}:Trap.ending();
 let p,v,fast=false,stored=true,snap=false,compact=false;
 const done=()=>p.log.length===3;
 const index=()=>p.log.length-Number(p.stage==='report');
 const site=()=>station(p,index());
 const clear=()=>p.u>=legs[index()].clear.at(-1);
 const primary=()=>({signal:'radio44',plan:'plan44',watch:'open44',report:done()?'book44':'next44'})[p.stage];
 function sameBase(){const b=origin();return Object.keys(b).every(k=>b[k]===p.base[k])}
 function start(){
   try{p=JSON.parse(localStorage.getItem(key));v=read(p)}catch{p=null}
   if(direct){p??=fresh(origin());p.active=true;v=read(p);store()}
   else if(p&&(!Trap.finished||!sameBase()))p.active=false;
 }
 function store(){
   try{localStorage.setItem(key,JSON.stringify(p));stored=true;compact=false}
   catch{
     try{localStorage.setItem(key,JSON.stringify({...p,photo:''}));stored=true;compact=true}
     catch{if(stored)note('Storage unavailable. Keep this tab open.');stored=false}
   }
 }
 function refresh(){snap=false;v=read(p);fast=false;pan=0;store();close()}
 function view(){
   const b=p.base,j=index(),report=p.stage==='report',watch=p.stage==='watch'||report;
   const u=report?1:p.u,light=report?p.log[j].light:p.light;
   return {tank:b.tank,capacity:b.capacity,covered:b.covered,installed:b.installed,habitat:b.habitat,
    dawn:true,trap:true,night:true,gate:true,season:true,dry:true,sharing:true,fixed:3,service:1,week:0,shift:2,
    growth:b.habitat/12,weather:{wind:1,rain:0,heat:0},watering:true,progress:1,elapsed:1,birdBath:false,
    j,site:posts[site()],sun:(j+u)/3,report,watch,u,lamps:watch?[light===2?0:2-light,0,light===2?0:2-light]:[]};
 }
 function lens(){
   const a=view(),narrow=innerWidth<innerHeight;
   if(!a.watch)return {x:a.site,y:510,width:1600,height:900};
   const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
   const reunion=ease((a.u-.75)*4),family=a.j===2;
   const follow=family?(-95+155*ease((a.u-.265)/.29)+78*reunion)*dawnFamilyScale():145*(ease(a.u/.32)+ease((a.u-.48)/.41)-1);
   return {x:a.site+(narrow?follow:0),y:narrow?639:672,
    width:narrow?(family?530-152*reunion:366):840,height:500};
 }
 function hud(){
   document.body.style.setProperty('--dawn',String(index()/3));
   document.body.dataset.stage='dry';document.body.dataset.run='dawn-'+p.stage;
   if(!$('land').dataset.dry){$('land').src=window.dryPlate||'dry.webp';$('land').dataset.dry='1'}
   const j=index(),a=legs[j],top='4.4 · After Sunset　/　'+(j+1)+' of 3';
   $('cash').parentElement.title='Reserve coins';$('cash').textContent=coins(v.cash);
   $('health').textContent=p.base.health+'%';$('day').textContent=clock();
   let bar;
   if(p.stage==='signal'){
     task(top,j?'Next alert':'Dawn Crossing',j===2?'A mother and two cubs are near the road. Match their camera signal.':
      'The first tours are leaving. Locate the '+a.name.toLowerCase()+' and hold the road until it crosses.');
     bar=btn(primary(),'Trace signal',true)+btn('book44','Patrol log');
   }else if(p.stage==='plan'){
     task(top,sites[site()]+' · '+a.name,'Keep the crossing quiet and dim. Each visitor earns five coins.');
     bar=btn('plan44','Plan crossing',true)+btn('book44','Patrol log');
   }else if(p.stage==='watch'){
     task(top,'','');
     bar=btn('open44','Open road')+(j===2?btn('snap44','Portrait'):'')+btn('fast44',fast?'Normal':'Speed up');
   }else{
     task(top,done()?'After Sunset complete':a.name+' safe',done()?'All five animals are across. '+v.guests+' visitors watched at a safe distance.':
       sites[site()]+' is open. '+v.guests+' visitors so far. Check the next radio alert.');
     bar=btn(primary(),done()?'★ Chapter report':'Next alert →',true)+btn(done()?'reset44':'book44',done()?'Replay':'Patrol log');
   }
   $('bar').innerHTML=bar;$('map').innerHTML='';
   if(p.stage==='watch')update();
 }
 function clock(){
   const m=330+index()*10+Math.floor(10*(p.stage==='report'?1:p.u));
   return m===360?'06:00':'05:'+m%60;
 }
 function update(){
   const j=index(),a=legs[j],n=clearCount(j,p.u),b=$('bar').querySelector('[data-do=open44]');
   if($('day').textContent!==clock())$('day').textContent=clock();
   const camera=$('bar').querySelector('[data-do=snap44]');
   if(camera){
     const disabled=!!p.photo||p.u<.58||p.u>.87;
     if(camera.disabled!==disabled)camera.disabled=disabled;
     camera.classList.toggle('gold',!camera.disabled);
     const label=p.photo?'✓ Photo':p.u>.87?'Missed':p.u<.58?'Portrait':'Snap!';
     if(camera.textContent!==label)camera.textContent=label;
   }
   const title=sites[site()]+' · '+n+'/'+a.clear.length+' clear';
   if($('task').querySelector('h2').textContent!==title){
     task('4.4 · '+a.name,title,clear()?'All clear. Open the road for the tour.':j===2?
       ['Watch for both cubs. Snap a portrait when the mother looks back.','Mother clear. Watch for the portrait button.','Wait! The last cub stopped in the grass.'][n]:'Wait for the animal to pass the striped posts.');
     b.classList.toggle('gold',clear());b.textContent=clear()?'Open road ✓':'Open road';
   }
 }
 // Make the souvenir from a freshly rendered frame, never a device camera.
 function rendered(){
   if(!snap)return;
   snap=false;
   try{
     const frame=document.createElement('canvas');frame.width=848;frame.height=424;
     const c=frame.getContext('2d'),x=posts[site()]-238;
     for(const id of ['land','under','wild','over']){
       const layer=$(id),k=(layer.naturalWidth||layer.width)/1600;
       c.drawImage(layer,x*k,567*k,560*k,280*k,0,0,848,424);
     }
     c.fillStyle='#081e20cb';c.fillRect(0,0,848,40);
     c.font='bold 20px sans-serif';c.fillStyle='#ffdf92';
     c.fillText('SUNBIRD RESERVE     /     '+sites[site()].toUpperCase()+'     /     '+clock(),20,27);
     const data=frame.toDataURL('image/jpeg',.86);
     if(data.length>=245000||!data.startsWith('data:image/jpeg;base64,'))throw Error('Invalid frame');
     p.photo=data;store();update();tone(1175,.13,.035);note(compact?'Photo available this session only.':'Family portrait captured.');
   }catch{note('Portrait unavailable. The crossing can continue.')}
 }
 function signal(){
   const j=index(),c=code(p,site()),pattern=codes[c];
   let at=0;
   for(const pulse of pattern.split(' · ')){
     const long=pulse==='long';tone(long?523:784,long?.48:.17,.055,at);at+=long?.62:.31;
   }
   const rhythm=n=>'<span class="code44" aria-hidden="true">'+codes[n].split(' · ').map(x=>'<i class="'+x+'"></i>').join('')+'</span>';
   const photo=!direct&&Trap.frame(j);
   show('radio44','IR alert · '+legs[j].name,'Which camera called?',
    '<div class="alert44">'+(photo?'<img src="'+photo+'" alt="Prior infrared sighting">':icon('camera'))+
    '<div>'+rhythm(c)+'<strong>'+pattern+'</strong></div></div><p role="status">'+(p.errors?'Try again. ':'')+'Match the long pulse to a station.</p>',
    '<div class="row31 options42">'+sites.map((name,i)=>btn('site44-'+i,name+rhythm(code(p,i)),'','aria-label="'+name+' '+codes[code(p,i)]+'"')).join('')+'</div>'+
    '<div class="row31 options42">'+back()+btn('repeat44','Hear again')+'</div>');
 }
 function plan(focus){
   const j=index(),a=legs[j],q=forecast(j,v.cells,p);
   const options=(key,list)=>'<div class="row31 options42">'+list.map(([name,hint],i)=>btn(key+'44-'+i,name+'<span>'+hint+'</span>',false,
     'aria-pressed="'+(p[key]===i)+'"')).join('')+'</div>';
   show('plan44',sites[site()]+' · '+v.cells+' cells left',a.name,
    '<p>Light limit '+a.spill+'　/　Noise limit '+a.noise+'　/　'+a.seats+' seats</p>',
    options('light',[['Path lights','3 light'],['Shield','1 light · 1 cell'],['Deck shut','0 light · −2 seats']])+
    options('tour',[['Full tour','3 noise'],['Headsets','1 noise · 1 cell'],['Split tour','0 noise · −2 seats']])+
    '<div class="meter41" role="status">'+(q.problem||q.guests+' visitors · +'+5*q.guests+' coins · '+(v.cells-q.cost)+' cells left')+'</div>'+
    '<div class="row31 options42">'+back()+btn('hold44','Hold traffic',!q.problem,q.problem?'disabled':'')+'</div>');
   if(focus)$('choices').querySelector('[data-do="'+focus+'"]').focus({preventScroll:true});
 }
 function report(){
   const rows=p.log.map((o,i)=>'<div><b>'+sites[station(p,i)]+'</b> '+legs[i].name+' · '+forecast(i,4,o).guests+' guests</div>').join('');
   show('book44',done()?'After Sunset · Chapter complete':'After Sunset · '+p.log.length+' / 3',done()?'★ Dawn Guardian':'Dawn patrol',
    '<div class="record44">'+(rows||'Follow the radio pulses to three crossings. Every safe tour earns five coins per guest.')+
     '<p>'+v.guests+'/21 guests · +'+5*v.guests+' coins · '+v.cells+' cells left</p></div>'+
     (done()?'<p>Night shift · '+p.base.guests+' guests, '+p.base.tags+' behaviour tags. All five animals crossed safely at dawn.</p>':'')+
     '<p>'+ (done()&&!v.early&&!v.errors?'★ Clear signal':'Clear signal · No wrong calls or early openings.')+'</p><p>'+
     (done()&&v.guests>=19?'★ Full house':'Full house · Welcome at least 19 guests.')+'</p>'+(!stored?'<p>Storage unavailable.</p>':compact?'<p>Progress saved without the photo.</p>':''),
     (done()?btn('toValley','5.1 · The Great Return →',true):'')+'<div class="row31 options42">'+(p.photo?btn('photo44','Portrait'):'')+btn('back',done()?'View family':'Back',true)+(!direct?btn('return43','Return to 4.3'):'')+'</div>');
 }
 function action(id){
   if(id==='toDawn'&&Trap.finished){
     if(!p||!sameBase())p=fresh(origin());p.active=true;refresh();return true;
   }
   if(!p?.active)return true;
   if(['back','sound','follow','pad'].includes(id))return false;
   if(id==='pause'){
     store();show(id,'After Sunset · 4.4','Dawn Crossing',stored?(compact?'Progress saved without the photo.':'Saved on this device.'):'Storage unavailable. Keep this tab open.',
      btn('back','Resume',true)+btn('sound','Sound '+(s.sound?'on':'off'))+btn('pad','Set up controller')+(!direct?btn('return43','Return to 4.3'):'')+btn('reset44','Restart 4.4'));
   }else if(id==='return43'&&!direct){p.active=false;refresh()}
   else if(id==='reset44')show(id,'Dawn Crossing','Restart the finale?','Replace only this dawn patrol. Earlier missions stay saved.',back()+btn('restart44','Restart 4.4'));
   else if(id==='restart44'&&mode==='reset44'){p=fresh(origin(),(p.tune+1)%3);refresh()}
   else if(id==='book44')report();
   else if(id==='photo44'&&mode==='book44'&&p.photo)show('portrait44','After Sunset · Field photo','A last look back',
     '<div class="inspect43"><img class="plate43" alt="The mother leopard and her two cubs" src="'+p.photo+'"></div>',btn('book44','Chapter report',true));
   else if(id==='next44'&&p.stage==='report'&&!done()){p.stage='signal';refresh()}
   else if(p.stage==='signal'){
     if(id==='radio44'||id==='repeat44')signal();
     else if(mode==='radio44'&&/^site44-[012]$/.test(id)){
       if(+id.at(-1)!==site()){p.errors=Math.min(99,p.errors+1);store();signal()}
       else{p.stage='plan';refresh();plan()}
     }
   }else if(p.stage==='plan'){
     const m=/^(light|tour)44-([012])$/.exec(id);
     if(id==='plan44')plan();
     else if(mode==='plan44'&&m){p[m[1]]=+m[2];store();plan(id)}
     else if(mode==='plan44'&&id==='hold44'&&!forecast(index(),v.cells,p).problem){p.stage='watch';refresh();tone(262,.3)}
   }else if(p.stage==='watch'){
     if(id==='snap44'&&index()===2&&!p.photo&&p.u>=.58&&p.u<=.87)snap=true;
     if(id==='fast44'){fast=!fast;hud()}
     if(id==='open44'){
       if(!clear()){p.early=true;store();note('Road locked. Wildlife still crossing.');return true}
       const {light,tour,errors,early}=p;
       p.log.push({light,tour,errors,early});Object.assign(p,blank(),{stage:'report',u:0});refresh();
       (done()?[392,494,587,784,988,1175,1568]:[392,494,587]).forEach((f,i)=>tone(f,.6,.033,i*.15));
       if(done())report();
     }
   }
   return true;
 }
 function tick(dt){
   if(p.stage!=='watch'||p.u===1)return;
   const old=p.u,j=index();p.u=Math.min(1,p.u+dt*(fast?4:1)/legs[j].seconds);
   if(clearCount(j,p.u)>clearCount(j,old))tone(clear()?988:587,.38,.04);
   if(Math.floor(old*100)!==Math.floor(p.u*100))store();
   update();if(innerWidth<innerHeight)layout();
 }
 return {start,store,action,hud,rendered,view,lens,tick,primary,suffix:direct?'.dawn':Trap.suffix,
   ending:()=>({...p.base,cash:v.cash,guests:v.guests}),get finished(){return !!p?.active&&done()},get active(){return !!p?.active}};
})();
