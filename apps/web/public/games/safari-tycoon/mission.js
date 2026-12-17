'use strict';
const $=id=>document.getElementById(id), key='wga.safari.quiet-crossing.v1';
const fresh=()=>({stage:'route',route:'',day:1,cash:2200,health:68,lot:0,rot:false,progress:0,built:false,stamp:false,ledger:[],sound:true});
let s=fresh(),stored=true;
try {
  const v=JSON.parse(localStorage.getItem(key));
  if(v && ['route','walk','build','tour','done'].includes(v.stage)&&[1,2,3].includes(v.day)&&[0,1].includes(v.lot)&&Array.isArray(v.ledger)&&
     v.ledger.length===(v.stage==='done'?3:v.day-1)&&
     v.ledger.every(row=>row&&['guests','income','costs','net','health'].every(k=>Number.isFinite(row[k])))&&
     ['','close','detour'].includes(v.route)&&Number.isFinite(v.cash)&&Number.isFinite(v.health)&&v.progress>=0&&v.progress<=1)s=v;
} catch{stored=false}
function save(){
  if(Week.active){Week.store();return}
  if(Peak.active){Peak.store();return}
  if(Relay.active){Relay.store();return}
  if(Valley.active){Valley.store();return}
  if(Dawn.active){Dawn.store();return}
  if(Trap.active){Trap.store();return}
  if(Listen.active){Listen.store();return}
  if(Night.active){Night.store();return}
  if(Gate.active){Gate.store();return}
  if(Season.active){Season.store();return}
  if(Lodge.active){Lodge.store();return}
  if(Dry.active){Dry.store();return}
  if(Dispatch.active){Dispatch.store();return}
  if(Tour.active){Tour.store();return}
  if(Corridor.active){Corridor.store();return}
  if(Grass.active){Grass.store();return}
  if(Patrol.active){Patrol.store();return}
  if(Bank.sample||Water.direct||Patrol.direct)return;
  try{localStorage.setItem(key,JSON.stringify(s));stored=true}catch{stored=false;note('Storage unavailable · session only')}
}
const sites=[[1030,696],[1370,714]],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let lodge=0,photo=false,zoom=1,pan=0,frameX=0,frameY=0,scale=1,game,t=0,shutter=0,mode,toast,ctx;
const sheet=$('sheet');
function note(msg){clearTimeout(toast);$('notice').textContent=msg;toast=setTimeout(()=>$('notice').textContent='',2550)}
function icon(name){return '<svg aria-hidden="true"><use href="#'+name+'"/></svg>'}
function btn(id,text,gold=false,attr=''){
 return '<button data-do="'+id+'" class="'+(gold?'gold':'')+'" '+attr+'>'+text+'</button>';
}
const coins=n=>n.toLocaleString('en-US');
const splash=()=>clamp((Math.sin(shutter*1.32)-.05)*2,0,1);
function layout(){
 const w=innerWidth,h=innerHeight,portrait=w/h<1;
 // A cropped orthographic view gives the lodge rigs real screen resolution.
 const focus=[null,[390,622],[578,602],[511,367],[1066,617,504],[738,184,461],[342,290,268],
   portrait?[1162,773,208]:[1268,768,452],portrait?[1213,440,190]:[1304,439,394]][lodge];
 scale=lodge>=4?Math.max(h/900,Math.min(w/focus[2],h/251)):focus?Math.min(w/165,h/211):Math.max(w/1600,h/900)*(photo?zoom:1);
 const lens=Week.active?Week.lens():Peak.active?Peak.lens():Relay.active?Relay.lens():Valley.active?Valley.lens():Dawn.active?Dawn.lens():Trap.active?Trap.lens():Listen.active?Listen.lens():Night.active?Night.lens():Gate.active?Gate.lens():Season.active?Season.lens():Lodge.active?Lodge.lens():Dry.active?Dry.lens():Dispatch.active?Dispatch.lens():Tour.active?Tour.lens():Corridor.active?Corridor.lens():Grass.active?Grass.lens():Patrol.active?Patrol.lens():null;
 if(lens)scale=Math.max(scale,Math.min(w/lens.width,h/lens.height));
 const centre=lens?lens.x:Water.active?Water.centre():Bank.active?Bank.centre():focus?focus[0]:photo?804:s.stage==='route'?406:s.stage==='build'?sites[s.lot][0]:s.stage==='walk'?340+s.progress*790:1170;
 const maxPan=Math.max(0,1600*scale-w);
 frameX=clamp(w*.5-(centre+pan)*scale,-maxPan,0);
 frameY=clamp(h*(portrait?.48:.5)-scale*(lens?lens.y:Water.active?471:Bank.active?478:focus?focus[1]:photo?488:s.stage==='build'?571:355),h-900*scale,0);
 Object.assign($('world').style,{width:1600*scale+'px',height:900*scale+'px',left:frameX+'px',top:frameY+'px'});
 game?.frame(focus?{x:-frameX/scale,y:-frameY/scale,w:w/scale,h:h/scale}:null);
 if(lens?.crop){
   const size=lens.crop*scale;
   Object.assign($('finder').style,{left:frameX+lens.x*scale-size/2+'px',top:frameY+lens.y*scale-size/2+'px',width:size+'px',height:size+'px'});
 }
 for(const node of $('map').querySelectorAll('button[data-x]')){
   node.style.left=clamp(frameX+Number(node.dataset.x)*scale,78,w-78)+'px';
   node.style.top=clamp(frameY+Number(node.dataset.y)*scale,Math.min(h*.43,172),h-(h<510?94:143))+'px';
 }
}
function stats(){
 $('cash').textContent=coins(s.cash);
 $('health').textContent=s.health+'%';
 $('day').textContent='Day '+s.day+'/3';
}
function task(top,title,info){
 $('task').innerHTML='<small>'+top+'</small><h2>'+title+'</h2>'+(info?'<p>'+info+'</p>':'');
}
function pin(id,label,x,y,type=''){
 return '<button class="'+type+'" data-x="'+x+'" data-y="'+y+'" data-do="'+id+'">'+label+'</button>';
}
function hud(){
 stats();
 document.body.classList.toggle('photo',photo);
 document.body.dataset.stage=s.stage;
 document.body.classList.toggle('giraffes',lodge===5);
 if(Week.active){document.title='Safari Tycoon • Migration Week';Week.hud();layout();return}
 if(Peak.active){document.title='Safari Tycoon • Peak Passage';Peak.hud();layout();return}
 if(Relay.active){document.title='Safari Tycoon • Ranger Relay';Relay.hud();layout();return}
 if(Valley.active){document.title='Safari Tycoon • Valley Link';Valley.hud();layout();return}
 if(Dawn.active){document.title='Safari Tycoon • Dawn Crossing';Dawn.hud();layout();return}
 if(Trap.active){document.title='Safari Tycoon • Eyes in the Dark';Trap.hud();layout();return}
 if(Listen.active){document.title='Safari Tycoon • The Listening Post';Listen.hud();layout();return}
 if(Night.active){document.title='Safari Tycoon • Moon Tracks';Night.hud();layout();return}
 if(Gate.active){document.title='Safari Tycoon • The Last Gate';Gate.hud();layout();return}
 if(Season.active){document.title='Safari Tycoon • Before the Rains';Season.hud();layout();return}
 if(Lodge.active){document.title='Safari Tycoon • A Shared Tank';Lodge.hud();layout();return}
 if(Dry.active){document.title='Safari Tycoon • The Last Drop';Dry.hud();layout();return}
 if($('land').dataset.dry){
   delete $('land').dataset.dry;$('cash').parentElement.title='Reserve coins';
 }
 if(Dispatch.active){document.title='Safari Tycoon • Two on the Radio';Dispatch.hud();layout();return}
 if(Tour.active){document.title='Safari Tycoon • The First Safari';Tour.hud();layout();return}
 delete $('land').dataset.tour;
 if(Corridor.active){document.title='Safari Tycoon • The Pinch Point';Corridor.hud();layout();return}
 delete $('land').dataset.corridor;
 if(Grass.active){document.title='Safari Tycoon • Grassland Neighbours';Grass.hud();layout();return}
 delete $('land').dataset.grass;
 if(Patrol.active){document.title='Safari Tycoon • Last Light Patrol';Patrol.hud();layout();return}
 if(Water.active){document.title='Safari Tycoon • The Broken Waterline';Water.hud();layout();return}
 delete $('land').dataset.spring;
 if(Bank.active){document.title='Safari Tycoon • Reed Bank Rescue';Bank.hud();layout();return}
 document.title='Safari Tycoon • Quiet Crossing';
 delete $('land').dataset.bank;
 const src=photo?'safari.webp':'reserve.webp';
 if($('land').getAttribute('src')!==src)$('land').src=src;
 let bar='',map='';
 const camera=btn('camera',icon('camera')+'Safari');
 if(lodge){
   task(lodge>=4?'Wildlife watch':'Lodge lookout',['','Ranger Naledi','Visitor deck','Morning drive','Plains zebras','Giraffes','Elephant family','Impala family','Grey crowned cranes'][lodge]);
   bar=btn('leave','Back')+btn('spot','Next view →',true);
 }else if(photo){
   task('Field journal','Splash portrait','Watch the trunk. Press the shutter as the water rises.');
   bar=btn('exit','Exit')+btn('zoom',zoom===1?'1×':'1.3×')+btn('snap',icon('camera')+'Shutter',true);
 }else if(s.stage==='route'){
   task('Mission 1.1　 /　 Sunbird Reserve','Quiet Crossing','The dawn drive blocks the herd. Clear a route to water, build a hide and stay solvent for three days.');
   map=pin('road','Road blocked',445,477,'blocked');
   bar=btn('herd',icon('paw')+'Herd')+btn('road','Clear crossing →',true)+btn('staff','Ranger');
 }else if(s.stage==='walk'){
   task('Quiet Crossing','The herd is moving','Follow the calf to the waterhole.');
   bar=btn('follow','Follow herd')+btn('speed','Speed up');
 }else if(s.stage==='build'){
   task('Build　 /　 Viewing hide',s.lot?'Reed point':'Lodge bend',s.lot?'Extra shade. +3 welfare each day.':'Shorter path. +2 bookings each day.');
   map=(innerWidth>innerHeight?pin('blocked','× Herd path',765,335,'blocked'):'')+pin('site','✓ Corridor clear',sites[s.lot][0],515,'selected');
   bar='<span class="summary">1,200 coins · 60/day · Path included</span>'+btn('site','Switch site')+btn('rotate','Rotate')+btn('build','Place hide',true);
 }else if(s.stage==='tour'){
   task('Quiet Crossing　 /　 Day '+s.day,['Welcome your guests','A leaking tank','The last drive'][s.day-1],['Set today’s tour size. A quiet group keeps the herd relaxed.','A repair costs 380 coins. Ignoring it costs 24 welfare.','Finish with money left and at least 65% welfare.'][s.day-1]);
   map=pin('camera',s.stamp?'✓ Photo saved':'Enter hide',sites[s.lot][0],555,'selected');
   bar=btn('tour',icon('camp')+'Plan day',true)+camera+btn('books','Ledger');
 }else{
   task('Mission 1.1　 /　 Complete','Quiet Crossing','The herd reached water. Your hide is open for visitors.');
   bar=btn('toBank','1.2 · Reed Bank →',true)+btn('win','Results')+camera;
 }
 $('bar').innerHTML=bar;$('map').innerHTML=map;layout();
}
function show(id,k,title,html,actions){
 mode=id;
 $('kind').textContent=k;$('title').textContent=title;$('copy').innerHTML=html;
 $('choices').innerHTML=actions;
 if(!sheet.open)sheet.showModal();
 sheet.scrollTop=0;
 $('choices').querySelector('button')?.focus({preventScroll:true});
}
function close(){mode='';sheet.close();hud()}
function change(stage){s.stage=stage;pan=0;save();close()}
const back=()=>btn('back','Back');
const plans=[[6,9,'Quiet watch'],[10,1,'Guided walk'],[16,-16,'Full schedule']];
let repair=true;
function estimate(i){
 const [n,impact]=plans[i], guests=n+(s.lot?0:2);
 const income=guests*20+(s.route==='detour'?140:0);
 const costs=60+120+(s.day===2&&repair?380:0);
 return {income,costs,guests,net:income-costs,health:clamp(s.health+impact+(s.lot?3:0)-(s.day===2&&!repair?24:0),0,100)};
}
function tour(){
 const leak=s.day===2;
 show('tour','Day '+s.day+' of 3 · '+coins(s.cash)+' coins','Set tour capacity',
 '<p>Each guest pays 20. Daily costs are 120 for staff and 60 for upkeep. '+(s.route==='detour'?'The diversion earns another 140 from dawn drives.':'Dawn drives are closed.')+'</p>'+
 (leak?'<p>Water leak · Repair for 380 or lose 24 welfare.</p>':'')+'<b>Forecast after each choice</b>',
 (leak?btn('repair',repair?'✓ Repair tank':'Defer repair','', 'aria-pressed="'+repair+'"'):'')+
 plans.map((plan,i)=>{const v=estimate(i);return btn('plan'+i,plan[2]+'<span>'+v.guests+' guests<br>'+coins(s.cash+v.net)+' coins · '+v.health+'%</span>')}).join('')+back());
}
function ledger(){
 return s.ledger.map((d,i)=>'<p>Day '+(i+1)+' · '+d.guests+' guests · '+d.health+'% welfare<br>Income '+d.income+' − costs '+d.costs+' = <b>'+d.net+'</b></p>').join('')+'<p>Balance <b>'+coins(s.cash)+'</b> · Welfare <b>'+s.health+'%</b></p>';
}
function finish(i){
 const v=estimate(i);
 if(s.stage!=='tour')return;
 if(s.cash+v.net<0||v.health<65){
  show('retry','Dawn checkpoint','Rethink today’s plan',s.cash+v.net<0?'The reserve would run out of coins. Try a different group size or delay the repair.':'The herd needs at least 65% welfare. Try fewer visitors or repair the leak.',btn('tour','Retry this day',true)+btn('reset','Restart mission'));return;
 }
 s.health=v.health;s.cash+=v.net;s.ledger.push(v);repair=true;
 if(s.day===3){change('done');act('win')}
 else {s.day++;change('tour');note('Day saved · '+v.guests+' guests · '+v.net+' coins')}
}
function tone(hz,len=.2,level=.05,when=0){
 if(!ctx||!s.sound)return;
 const o=ctx.createOscillator(),g=ctx.createGain(),now=ctx.currentTime+when;
 o.frequency.value=hz;g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(level,now+.012);
 g.gain.exponentialRampToValueAtTime(.0001,now+len);o.connect(g);g.connect(ctx.destination);o.start(now);o.stop(now+len);
}
function capture(){
 const canvas=document.createElement('canvas');
 canvas.width=960;canvas.height=540;
 const c=canvas.getContext('2d');
 const srcW=Math.min(1600,Math.max(920,innerWidth/scale));
 const srcH=srcW*9/16;
 const x=clamp((innerWidth/2-frameX)/scale-srcW/2,0,1600-srcW);
 const y=clamp((innerHeight/2-frameY)/scale-srcH/2,0,900-srcH);
 for(const id of ['land','under','wild','over']){
   const image=$(id),k=(image.naturalWidth||image.width)/1600;
   c.drawImage(image,x*k,y*k,srcW*k,srcH*k,0,0,960,540);
 }
 const shot=canvas.toDataURL('image/jpeg',.85);
 try{localStorage.setItem(key+'.portrait',shot)}catch{}
 return shot;
}
function showPhoto(src){
 if(!src?.startsWith('data:image/jpeg;base64,'))return;
 const pic=new Image();pic.src=src;pic.style.cssText='width:100%;border-radius:12px;margin-top:12px';pic.alt='Your photo of the calf';
 $('copy').prepend(pic);
}
function act(id){
 if(!id||!game)return;
 if(id==='build' && s.stage!=='build')return;
 if(['close','detour'].includes(id) && s.stage!=='route')return;
 if(!ctx&&window.AudioContext){try{ctx=new AudioContext()}catch{}}
 if(ctx?.state==='suspended')ctx.resume()
 if(!Week.active&&!Peak.active&&!Relay.active&&!Valley.active&&!Dawn.active&&!Trap.active&&!Listen.active)tone(550,.09,.035);
 if(Week.active||id==='toWeek'){if(Week.action(id))return}
 else if(Peak.active||id==='toPeak'){if(Peak.action(id))return}
 else if(Relay.active||id==='toRelay'){if(Relay.action(id))return}
 else if(Valley.active||id==='toValley'){if(Valley.action(id))return}
 else if(Dawn.active||id==='toDawn'){if(Dawn.action(id))return}
 else if(Trap.active||id==='toTrap'){if(Trap.action(id))return}
 else if(Listen.active||id==='toListen'){if(Listen.action(id))return}
 else if(Night.active||id==='toNight'){if(Night.action(id))return}
 else if(Gate.active||id==='toGate'){if(Gate.action(id))return}
 else if(Season.active||id==='toSeason'){if(Season.action(id))return}
 else if(Lodge.active||id==='toLodge'){if(Lodge.action(id))return}
 else if(Dry.active||id==='toDry'){if(Dry.action(id))return}
 else if(Dispatch.active||id==='toDispatch'){if(Dispatch.action(id))return}
 else if(Tour.active||id==='toTour'){if(Tour.action(id))return}
 else if(Corridor.active||id==='toCorridor'){if(Corridor.action(id))return}
 else if(Grass.active||id==='toGrass'){if(Grass.action(id))return}
 else if(Patrol.active||id==='toPatrol'){if(Patrol.action(id))return}
 else if(Water.active||id==='toWater'){if(Water.action(id))return}
 else if(Bank.action(id))return;
 switch(id){
 case 'road':show(id,'Ranger Naledi　 /　 Tracks','Let the herd through','<p>Elephants are waiting by the road. Keep the crossing quiet at sunrise. You’ll need 1,200 coins for the hide.</p>',btn('close','Close at dawn<span>Free · no early tours</span>',true)+btn('detour','Divert traffic<span>−900 now · +140/day</span>')+back());break;
 case 'close':case 'detour':s.route=id;if(id==='detour')s.cash-=900;change('walk');break;
 case 'speed':s.progress=.97;break;
 case 'follow':pan=0;layout();break;
 case 'site':s.lot=1-s.lot;pan=0;save();hud();break;
 case 'rotate':s.rot=!s.rot;save();hud();break;
 case 'blocked':note('Keep the marked herd route clear.');break;
 case 'build':s.built=true;s.cash-=1200;change('tour');tone(825,.4,.05,.1);break;
 case 'herd':show(id,'Wildlife　 /　 Elephant family','Follow the tracks','<p>Two adults and a calf are waiting for a break in traffic. Keep their marked route open. Your welfare goal is 65% or more at the end of every day.</p>',btn('road','Manage road',true)+btn('watch','Watch wildlife')+back());break;
 case 'staff':show(id,'Head ranger　 /　 Naledi','Field notes','<p>“Let them come to us. A small group at the hide can see more than a convoy of cars.”</p><p>Ranger and lodge wages cost 120 per day. Reserve coins belong to this mission only.</p>',btn('spot','Visit the lodge',true)+back());break;
 case 'watch':if(s.stage==='route'){lodge=6;pan=0;close()}break;
 case 'spot':if(s.stage==='route'){lodge=lodge>=4?({6:4,4:5,5:7,7:8,8:6})[lodge]:lodge%3+1;pan=0;close()}break;
 case 'leave':lodge=0;pan=0;close();break;
 case 'tour':tour();break;
 case 'repair':repair=!repair;tour();break;
 case 'plan0':case 'plan1':case 'plan2':finish(+id.at(-1));break;
 case 'books':show(id,'Sunbird Reserve','Daily ledger','Started with 2,200 coins. Hide −1,200.'+(s.route==='detour'?' Diversion −900.':'')+ledger(),back());break;
 case 'camera':photo=true;zoom=1;pan=0;shutter=0;close();break;
 case 'exit':photo=false;pan=0;close();break;
 case 'zoom':zoom=zoom===1?1.3:1;layout();break;
 case 'snap':{
   const centre=frameX+748*scale;
   if(Math.abs(centre-innerWidth/2)>innerWidth*.23){note('Centre the calf in your frame.');break}
   if(splash()<.35){note('Wait for the splash, then try again.');break}
   const shot=capture();s.stamp=true;save();tone(880,.5,.07,.12);
   show('journal','Field journal　 /　 01','Splash portrait','<p>You caught the calf playing in the shallows. The <b>Waterhole Watcher</b> stamp is saved with your reserve.</p>',btn('exit','Return to reserve',true)+back());showPhoto(shot);break;
 }
 case 'win':show(id,'Mission 1.1 complete','Crossing Keeper',ledger()+'<b>✓ Safe crossing　 ✓ Hide built</b><p>'+(s.stamp?'✓ Waterhole Watcher':'Bonus · Photograph the calf splashing.')+'</p>',btn('toBank','1.2 · Reed Bank Rescue →',true)+btn('camera','Visit the hide')+btn('back','Explore reserve')+btn('reset','Play again'));break;
 case 'pause':save();show(id,'Safari Tycoon　 /　 1.1','Reserve paused','<p>'+(stored?'Progress saved on this browser.':'Storage unavailable. Keep this tab open.')+'</p><p>Drag to look around. Use Tab and Enter to choose, or move the stick and press A. Escape pauses or returns.</p>',btn('back','Resume',true)+btn('sound','Sound '+(s.sound?'on':'off'))+(s.stamp?btn('album','Field journal'):'')+btn('pad','Set up controller')+btn('reset','Restart mission'));break;
 case 'album':{
   show(id,'Field journal','Waterhole Watcher','You photographed the calf playing in the shallows.',back());
   try{showPhoto(localStorage.getItem(key+'.portrait'))}catch{}
   break;
 }
 case 'sound':s.sound=!s.sound;act('pause');break;
 case 'pad':document.querySelector('.padSetup').click();break;
 case 'reset':show(id,'New reserve','Start again?','This replaces Quiet Crossing and its stamp. Reed Bank Rescue keeps its own checkpoint.',btn('back','Keep reserve',true)+btn('restart','Start again'));break;
 case 'restart':try{localStorage.removeItem(key+'.portrait')}catch{}s={...fresh(),sound:s.sound};repair=true;lodge=0;photo=false;pan=0;save();close();break;
 case 'back':close();break;
 }
}


document.addEventListener('click',e=>act(e.target.closest('[data-do]')?.dataset.do));
sheet.oncancel=e=>{e.preventDefault();act('back')};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!sheet.open&&!$('padPanel')?.open){e.preventDefault();act(lodge?'leave':photo?'exit':'pause')}
 if(e.key===' '&&(Tour.watching||Patrol.shooting)&&!sheet.open&&e.target.tagName!=='BUTTON'){e.preventDefault();act(Tour.watching?'snap23':'takeShot')}
 if(e.key===' '&&photo&&!sheet.open&&e.target.tagName!=='BUTTON'){e.preventDefault();act('snap')}
});
let drag;
$('world').onpointerdown=e=>{drag={x:e.clientX,pan};$('world').setPointerCapture(e.pointerId)};
$('world').onpointermove=e=>{if(!drag||Patrol.shooting)return;pan=clamp(drag.pan+(drag.x-e.clientX)/scale,lodge?-48:-940,lodge?48:940);layout()};
$('world').onlostpointercapture=()=>drag=null;
addEventListener('resize',()=>{layout();if(!lodge)game?.resize()});
addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();ctx?.suspend()}else ctx?.resume()});
let dir=0;
function controls(){
 return [...(sheet.open?sheet:document).querySelectorAll('[data-do]')].filter(b=>b.getClientRects().length&&(!(Week.active||Peak.active||Relay.active||Valley.active||Dawn.active||Trap.active||Listen.active||Night.active||Gate.active)||!b.disabled));
}
function nav(x,y){
 const n=Math.sign(Math.abs(x)>Math.abs(y)?x:y);
 if(n&&n!==dir){
  const list=controls(),i=list.indexOf(document.activeElement);
  list[i<0?0:(i+n+list.length)%list.length]?.focus();
 }
 dir=n;
}
const controller=window.MovementPad({
 storageKey:'wga_safari_pad_v1',steer:'Navigate',south:'Choose',west:'Shutter / wildlife',east:'Back',north:'Camera / centre',
 activePlay:()=>!!game,selectable:()=>true,move:nav,fire(){},release(){dir=0},
 jump(){const list=controls();if(list.includes(document.activeElement))document.activeElement.click();else list[0]?.focus()},
 setPaused(){if(!sheet.open)act('pause');else if(mode==='pause')close()},
 dash(){if(sheet.open)act('back');else if(lodge)act('leave');else if(photo)act('exit');else act('pause')},
 use(){if(!sheet.open){if(Week.active)act(Week.primary());else if(Peak.active)act(Peak.primary());else if(Relay.active)act(Relay.primary());else if(Valley.active)act(Valley.primary());else if(Dawn.active)act(Dawn.primary());else if(Trap.active)act(Trap.primary());else if(Listen.active)act(Listen.primary());else if(Night.active)act(Night.primary());else if(Gate.active)act(Gate.primary());else if(Season.active)act(Season.primary());else if(Lodge.active)act(Lodge.primary());else if(Dry.active)act(Dry.primary());else if(Dispatch.active)act('follow');else if(Tour.active)act(Tour.watching?'snap23':'follow');else if(Corridor.active||Grass.active)act('follow');else if(Patrol.active)act(Patrol.shooting?'takeShot':'follow');else if(Water.active)act('follow');else if(Bank.active)act(Bank.state.placing?'anchor':'follow');else if(lodge)act('spot');else if(photo)act('snap');else if(s.stage==='route')act('herd');else if(s.stage==='build')act('site')}},
 openMap(){if(!sheet.open)act(Week.active||Peak.active||Relay.active||Valley.active||Dawn.active||Trap.active||Listen.active||Night.active||Gate.active||Season.active||Lodge.active||Dry.active||Dispatch.active||Tour.active||Corridor.active||Grass.active||Patrol.active||Water.active||Bank.active?'follow':lodge?'leave':photo?'follow':s.built?'camera':'follow')}
});
let last=performance.now(),beat=-1,checkpoint=-1;
function frame(now){
 requestAnimationFrame(frame);
 const dt=clamp((now-last)/1000,0,.1);last=now;
 controller.poll();
 if(!game||sheet.open||document.hidden||$('padPanel').open)return;
 t+=dt;
 if(Week.active)Week.tick(dt);else if(Peak.active)Peak.tick(dt);
 else if(Relay.active)Relay.tick(dt);
 else if(Valley.active)Valley.tick(dt);
 else if(Dawn.active)Dawn.tick(dt);
 else if(Trap.active)Trap.tick(dt);
 else if(Listen.active)Listen.tick(dt);
 else if(Night.active)Night.tick(dt);
 else if(Gate.active)Gate.tick(dt);
 else if(Season.active)Season.tick(dt);
 else if(Lodge.active)Lodge.tick(dt);
 else if(Dry.active)Dry.tick(dt);
 else if(Dispatch.active)Dispatch.tick(dt);
 else if(Tour.active)Tour.tick(dt);
 else if(Corridor.active)Corridor.tick(dt);
 else if(Grass.active)Grass.tick(dt);
 else if(Patrol.active)Patrol.tick(dt);
 else if(Water.active)Water.tick(dt);
 else if(Bank.active)Bank.tick(dt);
 else if(s.stage==='walk'){
  s.progress=Math.min(1,s.progress+dt/9);layout();
  if(s.progress<1&&Math.floor(s.progress*10)!==checkpoint){checkpoint=Math.floor(s.progress*10);save()}
  if(s.progress>=1){s.health+=12;change('build');note('The herd reached water! +12 welfare')}
 }
 if(photo){
   shutter+=dt;
   const btn=$('bar').querySelector('[data-do=snap]');
   const label=splash()>=.35?'Shoot now!':'Shutter';
   if(btn.textContent!==label)btn.innerHTML=icon('camera')+label;
 }
 if(Math.floor(t*3.6)!==beat){
   beat=Math.floor(t*3.6);
   if(s.sound&&ctx){
     if(!Listen.active&&Night.active&&beat%48===6){tone(698,.28,.014);tone(523,.58,.018,.34)}
     const root=Week.active?[146.83,196,174.61,220,146.83,130.81,164.81,196][Math.floor(beat/16)%8]:(Peak.active?[130.81,164.81,98,110]:Relay.active?[110,146.83,130.81,98]:Valley.active?[130.81,98,110,87.31]:Dawn.active?[98,110,130.81,146.83]:Trap.active?[82.41,98,73.42,87.31]:Listen.active?[98,82.41,110,73.42]:Night.active?[110,130.81,98,82.41]:[146.83,116.54,174.61,130.81])[Math.floor(beat/16)%4];
     if(beat%4===0)tone(root/2,.54,.056);
     if([0,3,6,10,12,15].includes(beat%16))tone(root*[2,3,2.38,4,3,2][beat%6],.6,photo?.01:.023);
     if(!Week.active&&!Peak.active&&!Relay.active&&!Valley.active&&!Dawn.active&&!Trap.active&&!Listen.active&&beat%32===0){tone(1840,.16,.009);tone(2130,.16,.008,.115)}
   }
 }
 game.render({...s,grass:Week.active||Peak.active||Relay.active||Valley.active||Dawn.active||Trap.active||Listen.active||Night.active||Gate.active||Season.active||Lodge.active||Dry.active?null:Dispatch.active?Dispatch.view():Tour.active?Tour.view():Corridor.active?Corridor.view():Grass.active?Grass.view():null,water:Week.active?Week.view():Peak.active?Peak.view():Relay.active?Relay.view():Valley.active?Valley.view():Dawn.active?Dawn.view():Trap.active?Trap.view():Listen.active?Listen.view():Night.active?Night.view():Gate.active?Gate.view():Season.active?Season.view():Lodge.active?Lodge.view():Dry.active?Dry.view():Dispatch.active||Tour.active||Corridor.active||Grass.active?null:Patrol.active?Patrol.view():Water.active?Water.view():null,bank:Bank.active?Bank.state:null,lodge,site:sites[s.lot],photo,splash:splash()},t);
 if(Week.active)return;
 if(Peak.active){Peak.rendered();return}
 if(Relay.active||Valley.active)return;
 if(Dawn.active)Dawn.rendered();else if(Trap.active)Trap.rendered();
}
(async()=>{
 try{
   const image=new Image();image.src='safari.webp';
   await Promise.all([image.decode(),$('land').decode()]);
   Bank.start();Water.start();Patrol.start();Grass.start();Corridor.start();Tour.start();Dispatch.start();Dry.start();Lodge.start();Season.start();Gate.start();Night.start();Listen.start();Trap.start();Dawn.start();Valley.start();Relay.start();Peak.start();Week.start();hud();await $('land').decode();game=await createReserve();game.resize();
   layout();frame(performance.now());$('loading').hidden=true;if(!Week.active&&!Peak.active&&!Relay.active&&!Valley.active&&!Dawn.active&&!Trap.active&&!Listen.active&&!Night.active&&!Gate.active&&!Season.active&&!Lodge.active&&!Dry.active&&!Dispatch.active&&!Tour.active&&!Corridor.active){if(Grass.active)Grass.restore();else if(Patrol.active)Patrol.restore();else Water.restore()}
 }catch(e){console.error(e);$('loading').textContent='The reserve needs WebGL and its game files. Reload to try again.'}
})();
