'use strict';
const Trap=(()=>{
 const {sites,posts,animals,trails,clock,windowOpen,route,draft,fresh,plan,read}=TrapRules;
 const direct=location.pathname.endsWith('/Safari-Tycoon-Eyes-in-the-Dark.html')||location.hash==='#trap';
 const key='wga.safari.trap.v1'+(direct?'.practice':Listen.suffix);
 const origin=()=>direct?{cash:1185,tank:4,capacity:17,health:100,habitat:10,installed:true,covered:true,battery:1,spill:2,guests:16}:Listen.ending();
 let p,v,fast=false,stored=true,compact=false;
 const done=()=>p.log.length===3;
 const index=()=>p.log.length-Number(p.stage==='report');
 const animal=()=>animals[index()];
 const primary=()=>({plan:'deploy43',watch:'tag43',review:'id43',report:done()?'book43':'next43'})[p.stage];
 function sameBase(){const b=origin();return Object.keys(b).every(k=>b[k]===p.base[k])}
 function start(){
   try{p=JSON.parse(localStorage.getItem(key));v=read(p)}catch{p=null}
   if(direct){p??=fresh(origin());p.active=true;v=read(p)}
   else if(p&&(!Listen.finished||!sameBase()))p.active=false;
 }
 function store(){
   try{localStorage.setItem(key,JSON.stringify(p));compact=false;stored=true}
   catch{
     try{localStorage.setItem(key,JSON.stringify(p,(k,x)=>k==='photo'?'':x));compact=true;stored=true}
     catch{stored=false;note('Storage unavailable. Keep this tab open.')}
   }
 }
 function refresh(){v=read(p);fast=false;pan=0;store();close()}
 function view(){
   const b=p.base,j=index(),site=posts[p.site<0?route(p.seed,j):p.site];
   return {tank:b.tank,capacity:b.capacity,covered:b.covered,installed:b.installed,habitat:b.habitat,
    trap:true,night:true,gate:true,season:true,dry:true,sharing:true,fixed:3,service:1,week:0,shift:2,
    growth:b.habitat/12,weather:{wind:1,rain:0,heat:0},watering:true,progress:1,elapsed:1,birdBath:false,
    j,site,lamps:[],watch:p.stage!=='plan',live:p.stage==='watch',u:p.stage==='report'?1:p.stage==='review'?.55:p.u};
 }
 function lens(){
   const a=view(),narrow=innerWidth<innerHeight;
   const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
   return {x:a.site+(a.watch&&narrow?119*(ease(a.u/.425)+ease((a.u-.69)/.31)-1):0),y:a.watch?(narrow?640:680):530,
    width:a.watch?(narrow?342:785):1600,height:a.watch?490:900};
 }
 function hud(){
   document.body.dataset.stage='dry';document.body.dataset.run='night-trap-'+p.stage;
   if(!$('land').dataset.dry){$('land').src=window.dryPlate||'dry.webp';$('land').dataset.dry='1'}
   const j=index(),top='4.3 · Watch '+(j+1)+' / 3 · '+v.charge+(v.charge===1?' cell':' cells');
   $('cash').parentElement.title='Reserve coins';$('cash').textContent=coins(p.base.cash);
   $('health').textContent=p.base.health+'%';$('day').textContent=clock(j,view().u);
   let bar;
   if(p.stage==='plan'){
     task(top,j?'Fresh tracks':'Eyes in the Dark','Follow the signs, set an infrared trap and identify the visitor before dawn.');
     bar=btn('deploy43','Set camera',true)+btn('book43','Field log');
   }else if(p.stage==='watch'){
     task(top,'● IR · '+sites[p.site],'Auto shutter on. Tag the '+animal().mark+' when the button lights up.');
     bar=btn('tag43','Waiting…')+btn('fast43',fast?'Normal pace':'Speed up');
   }else if(p.stage==='review'){
     task(top,'Movement recorded',animal().hint);
     bar=btn('id43','Review frame',true)+btn('book43','Field log');
   }else{
     task(top,done()?'Dawn report':animal().name,done()?'Three predators identified. '+v.tags+(v.tags===1?' behaviour tag':' behaviour tags')+' recorded.':
      'Sighting confirmed. Next watch at '+clock(j+1)+'.');
     bar=(done()?btn('toDawn','4.4 →',true):'')+btn(primary(),done()?'Field log':'Next watch →',!done())+btn(done()?'reset43':'book43',done()?'Replay':'Field log');
   }
   $('bar').innerHTML=bar;$('map').innerHTML='';
   if(p.stage==='watch')update();
 }
 function update(){
   const b=$('bar').querySelector('[data-do=tag43]'),live=windowOpen(p.u);
   const time=clock(index(),p.u);if($('day').textContent!==time)$('day').textContent=time;
   const label=p.tag?'✓ Tagged':live?'Tag now':p.u>=.71?'Auto saved':'Waiting…';
   if(b.textContent!==label)b.textContent=label;
   b.classList.toggle('gold',live&&!p.tag);if(b.disabled!==(!live||p.tag))b.disabled=!live||p.tag;
 }
 function deploy(focus){
   const j=index(),q=plan(p.seed,j,v.charge,p);
   const row=(name,list)=>'<div class="row31 options42">'+list.map((x,i)=>btn(name+'43-'+i,x,false,'aria-pressed="'+(p[name]===i)+'"')).join('')+'</div>';
   show('deploy43','Watch '+(j+1)+' · '+v.charge+(v.charge===1?' cell':' cells')+' left','Position the trap',
     '<p>'+animal().clue+' lead '+trails[route(p.seed,j)]+'.</p>',
     row('site',sites)+row('height',['Low<span>1 cell</span>','Shoulder<span>1 cell</span>','Dual<span>2 cells</span>'])+
     '<div class="meter41" role="status">Dual covers both heights.<b>'+(q.reason||'Ready · '+q.left+(q.left===1?' cell':' cells')+' will remain.')+'</b></div>'+
     '<div class="row31 options42">'+back()+btn('arm43','Arm camera',!q.reason,q.reason?'disabled':'')+'</div>');
   if(focus)$('choices').querySelector('[data-do="'+focus+'"]').focus({preventScroll:true});
 }
 // Capture the rendered game layers only. No device camera or network access.
 function rendered(){
   if(p.stage!=='watch'||p.u<.48||p.photo)return;
   const frame=document.createElement('canvas');frame.width=480;frame.height=252;
   const c=frame.getContext('2d'),x=posts[p.site]-200;
   for(const id of ['land','under','wild','over']){
     const layer=$(id),k=(layer.naturalWidth||layer.width)/1600;
     c.drawImage(layer,x*k,614*k,400*k,210*k,0,0,480,252);
   }
   try{
     const data=c.getImageData(0,0,480,252),px=data.data;
     for(let i=0;i<px.length;i+=4){
       const l=(px[i]*.32+px[i+1]*.54+px[i+2]*.14)*1.35;
       px[i]=l*.88;px[i+1]=l*1.05;px[i+2]=l;
     }
     c.putImageData(data,0,0);c.fillStyle='#081b21cc';c.fillRect(0,0,480,28);
     c.font='bold 15px monospace';c.fillStyle='#c1ffdd';
     c.fillText('IR 0'+(p.site+1)+'   '+sites[p.site].toUpperCase()+'   '+clock(index(),p.u),12,19);
     p.photo=frame.toDataURL('image/jpeg',.85);
   }catch{note('Image unavailable. Use the field signs.')}
   store();tone(1047,.13,.025);
 }
 function image(o,alt){
   return o.photo?'<img class="plate43" src="'+o.photo+'" alt="'+alt+'">':'<p>Frame unavailable. '+alt+'</p>';
 }
 function identify(){
   show('id43',sites[p.site]+' · Infrared','Which predator?',
    '<div class="inspect43">'+image(p,animal().hint)+'<p role="status">'+(p.wrong?'Look again. ':'')+animal().hint+'</p></div>',
    '<div class="row31 options42">'+[2,0,1].map(i=>btn('pick43-'+i,animals[i].name)).join('')+'</div>'+back());
 }
 function journal(){
   const rows=p.log.map((o,i)=>btn('photo43-'+i,animals[i].name+'<span>'+sites[o.site]+(o.tag?' ✓':'')+'</span>')).join('');
   show('book43','After Sunset · '+p.log.length+'/3',done()?'Night Tracker':'Camera log',
     '<div class="log41"><p>'+v.charge+(v.charge===1?' cell':' cells')+' left · '+v.tags+(v.tags===1?' tag':' tags')+'</p><p>'+
     (done()?'★ Night Tracker'+(v.tags===3?'　★ Field observer':'')+(!v.misses&&v.charge?'　★ Light touch':''):
     'Tag all three behaviours for Field observer. Save a cell and identify each animal first time for Light touch.')+'</p>'+
     (!stored?'<p>Storage unavailable.</p>':compact?'<p>Storage full. Only progress is saved.</p>':'')+'</div>',
     rows+(done()?btn('toDawn','Start 4.4 →',true):'')+back()+(!direct?btn('return42','Return to 4.2'):''));
 }
 function action(id){
   if(id==='toTrap'&&Listen.finished){
     if(!p||!sameBase())p=fresh(origin());p.active=true;refresh();return true;
   }
   if(!p?.active)return true;
   if(['back','sound','follow','pad'].includes(id))return false;
   if(id==='pause'){
     store();show(id,'After Sunset · 4.3','Eyes in the Dark','<p>'+(!stored?'Keep this tab open. Storage unavailable.':compact?'Progress saved without photos.':'Saved on this device.')+'</p>',
       btn('back','Resume',true)+btn('sound','Sound '+(s.sound?'on':'off'))+btn('pad','Set up controller')+(!direct?btn('return42','Return to 4.2'):'')+btn('reset43','Restart 4.3'));
   }else if(id==='return42'&&!direct){p.active=false;refresh()}
   else if(id==='reset43')show(id,'Eyes in the Dark','Restart the survey?','This replaces the 4.3 photos. Earlier missions remain saved.',back()+btn('restart43','Restart 4.3'));
   else if(id==='restart43'&&mode==='reset43'){p=fresh(origin(),(p.seed+1)%6);refresh()}
   else if(id==='book43')journal();
   else if(mode==='book43'&&/^photo43-[012]$/.test(id)){
     const i=+id.at(-1),o=p.log[i];if(!o)return true;
     show('photo43',sites[o.site]+' · '+(o.tag?'Tagged':'Auto capture'),animals[i].name,
       '<div class="inspect43">'+image(o,animals[i].hint)+'</div>',btn('book43','Field log',true)+back());
   }else if(id==='fast43'&&p.stage==='watch'){fast=!fast;hud()}
   else if(id==='tag43'&&p.stage==='watch'&&!p.tag&&windowOpen(p.u)){
     p.tag=true;store();update();tone(740,.3,.03);
   }else if(id==='next43'&&p.stage==='report'&&!done()){p.stage='plan';refresh()}
   else if(id==='deploy43'&&p.stage==='plan')deploy();
   else if(mode==='deploy43'&&p.stage==='plan'){
     const match=/^(site|height)43-([012])$/.exec(id);
     if(match){p[match[1]]=+match[2];store();deploy(id)}
     else if(id==='arm43'&&!plan(p.seed,index(),v.charge,p).reason){p.stage='watch';refresh();tone(330,.28,.03)}
   }else if(id==='id43'&&p.stage==='review')identify();
   else if(p.stage==='review'&&mode==='id43'&&/^pick43-[012]$/.test(id)){
     if(+id.at(-1)!==index()){p.wrong=Math.min(99,p.wrong+1);store();identify()}
     else{
       const {site,height,tag,wrong,photo}=p;p.log.push({site,height,tag,wrong,photo});
       Object.assign(p,draft(),{stage:'report'});refresh();
       [294,370,440,587].forEach((f,i)=>tone(f,.4,.03,i*.13));if(done())journal();
     }
   }
   return true;
 }
 function tick(dt){
   if(p.stage!=='watch')return;
   const prev=p.u;p.u=Math.min(1,p.u+dt*(fast?4:1)/12);
   if(p.u<1){
     if(prev<.41&&p.u>=.41)tone(659,.25,.034);
     if(innerWidth<innerHeight)layout();
     update();if(Math.floor(p.u*80)!==Math.floor(prev*80))store();return;
   }
   p.stage='review';p.u=0;refresh();identify();
 }
 return {suffix:direct?'.trap':Listen.suffix,get finished(){return !!p?.active&&done()},
   ending:()=>({...p.base,seed:p.seed,spare:v.charge,tags:v.tags}),frame:i=>p.log[i]?.photo,
   start,store,hud,lens,action,tick,primary,view,rendered,get active(){return !!p?.active}};
})();
