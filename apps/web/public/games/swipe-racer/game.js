'use strict';
const $ = selector => document.querySelector(selector);
const canvas = $('canvas'), ctx = canvas.getContext('2d');
const lanes = [-.61,0,.61];
const motionPreference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
const courses = {
  harbour: {
    name:'Harbour Duel', rival:'Kai', rivalSpeed:45, paint:'#ef4f3c', finish:1440,
    sectors:['Breakwater','Crane Row','Ferry Terminal'],
    briefing:'Beat Kai’s red coupe to the ferry terminal. Drive between the gold gate posts to charge another boost.',
    gates:[[125,0],[310,-1],[490,1],[685,0],[890,1],[1075,-1],[1220,0],[1340,1]],
    traffic:[[185,0],[370,-1],[545,1],[750,0],[955,1],[1140,-1],[1280,0]],ice:[],
    recordKey:'wga_harbour_duel_preview_best_1'
  },
  frostline: {
    name:'Frostline Pass', rival:'Mara', rivalSpeed:46, paint:'#934ad7', finish:1590,
    sectors:['Pine Hollow','Switchbacks','Summit Lodge'],
    briefing:'Chase Mara to Summit Lodge. Coast along a blue ice strip from end to end to earn Boost. Use it on dry road. Boosting on ice makes you skid.',
    gates:[[120,-1],[555,1],[1095,0]],
    traffic:[[172,-1],[404,1],[643,1],[851,-1],[1010,0],[1180,0],[1430,1]],
    ice:[[230,304,0],[465,525,-1],[704,790,0],[915,980,1],[1225,1310,-1],[1470,1530,0]],
    recordKey:'wga_frostline_pass_preview_best_1'
  }
};
const snowBackdrop=new Image(); snowBackdrop.src='./assets/backgrounds/horizon-snow.webp';
const backdrop = new Image(); backdrop.src = './assets/backgrounds/horizon-harbour.webp';
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
let width,height,horizon,mode='intro',race,drag,best=null,previousFrame=0,lastHud='';
let courseId,course,finish,gates,traffic;
const timing=window.DuelTiming;
const storage=(()=>{try{return localStorage;}catch{return null;}})();
const book={};
function recordsForIntro(){
  const times=book[courseId].sectors;
  return times.every(v=>v!==null)?course.sectors.map((name,i)=>name+' '+timing.seconds(times[i])).join(' · '):'';
}
function displayMedals(){
  const labels=['Beat '+course.rival,'No hits or skids',course.ice.length?'All 6 ice strips':'All 8 gates'];
  const personal=recordsForIntro();
  $('#records').hidden=mode!=='intro'||!personal;
  $('#recordList').textContent=personal;
  $('#medals').replaceChildren(...labels.map((label,i)=>{
    const badge=document.createElement('span'),earned=book[courseId].medals[i];
    badge.className=earned?'earned':'';
    badge.textContent=(earned?'★ ':'☆ ')+label;
    badge.setAttribute('aria-label',label+(earned?', earned':', locked'));
    return badge;
  }));
}
function results(won){
  const held=book[courseId].medals;
  const record=timing.complete(storage,course,race,won,book[courseId]);
  book[courseId]=record;
  $('#times').replaceChildren(...course.sectors.map((name,i)=>{
    const row=document.createElement('tr');
    const delta=timing.compare(race.splits[i],record.previous[i]);
    row.className=delta.endsWith('faster')?'gain':delta.endsWith('slower')?'loss':'';
    for(const value of [name,timing.seconds(race.splits[i]),timing.seconds(record.sectors[i]),delta]){
      const cell=document.createElement('td');cell.textContent=value;row.append(cell);
    }
    return row;
  }));
  $('#coach').textContent=timing.coach(course,race,record.previous);
  if(!record.saved||race.saveFailed||!storage)$('#coach').textContent+=' Browser storage unavailable. Records may only last this visit.';
  displayMedals();
  const unlocked=record.medals.filter((earned,i)=>earned&&!held[i]&&record.earned[i]).length;
  if(unlocked)$('#raceScore').textContent+=' · '+unlocked+' new medal'+(unlocked===1?'':'s');
}
function otherId(){return courseId==='harbour'?'frostline':'harbour';}
let tipIndex = 0;
const radioTips = {
  harbour: [
    'Stay in the middle for the first gate at 125 m. Move out before the car at 185 m.',
    'Take the left gate at 310 m. Cut back to the centre before the traffic at 370 m.'
  ],
  frostline: [
    'Go left for the first gate. Return to the centre before 172 m for a clear run onto the ice.',
    'Hold the centre from 230 to 304 m. Wait for dry road before you spend your Boost.'
  ]
};
$('#radio').onclick = () => {
  tipIndex = (tipIndex + 1) % 3;
  $('#copy').textContent = tipIndex ? radioTips[courseId][tipIndex-1] : course.briefing;
  $('#talk').textContent = ['Ask '+course.rival+' for a tip', 'Next tip', 'Back to briefing'][tipIndex];
};
function showCourse(id){
  tipIndex = 0;
  courseId=id;course=courses[id];({finish,gates,traffic}=course);
  $('#talk').textContent='Ask '+course.rival+' for a tip';
  $('#radio').style.color=course.paint;
  const saved=timing.records(storage,course),session=book[id];
  if(session){
    saved.best=session.best;
    saved.medals=saved.medals.map((v,i)=>v||session.medals[i]);
    saved.sectors=saved.sectors.map((v,i)=>session.sectors[i]===null?v:Math.min(v??Infinity,session.sectors[i]));
  }
  book[id]=saved;
  best=book[id].best??null;
  try {
    const raw=Number(localStorage.getItem(course.recordKey));
    if(raw>0 && Number.isFinite(raw))best=Math.min(raw,best??Infinity);
    localStorage.setItem('wga_duel_last_course',id);
  } catch {}
  reset();setMode('intro');displayMedals();
  $('#eyebrow').textContent='Swipe Racer · '+(id==='harbour'?'01':'02')+' / 02';
  $('#title').textContent=course.name;$('#copy').textContent=course.briefing;
  $('#hint').textContent='Swipe or use ← → to steer. Tap Boost or press Space.'+(best===null?'':' Your best: '+best.toFixed(2)+' s.');
  $('#btnStart').textContent='Race '+course.rival+' →';$('#other').textContent=courses[otherId()].name+' →';
}
function reset(){
  race={time:0,dist:0,rival:7,rivalFinish:null,lane:0,x:0,speed:0,charges:1,boost:0,slow:0,gates:0,hits:0,message:'',until:0,count:2.4};
  race.iceIndex=0;race.cleanEntry=false;race.onIce=false;race.cleanStrips=0;race.skids=0;
  race.splits=[];race.lastCrossing=0;race.trouble=course.sectors.map(()=>({hits:0,skids:0,missed:0}));
  drag=null;lastHud='';
}
function resize(){
  const rect=canvas.getBoundingClientRect(),ratio=Math.min(2,devicePixelRatio||1);
  width=rect.width;height=rect.height;horizon=height*.36;
  canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);
}
function setMode(value) {
  const enteringTrack = mode !== 'count' && mode !== 'race';
  mode=value; drag=null;
  $('#radio').hidden=value!=='intro';
  const driving=value==='race'||value==='count';
  $('.overlay').hidden=driving;$('.hud').hidden=!driving;$('.strip').hidden=!driving;$('.controls').hidden=!driving;
  $('#records').hidden=true;$('#records').open=false;
  $('.overlay').dataset.mode=value;$('.overlay').scrollTop=0;
  $('.telemetry').hidden=!driving;$('#splitNotice').hidden=true;
  $('#board').hidden=value!=='result';$('#medals').hidden=value==='pause';
  $('#restart').hidden=value!=='pause';
  $('#raceScore').hidden=value!=='result';
  $('#other').hidden=value!=='intro'&&value!=='result';
  if (driving && enteringTrack) canvas.focus({preventScroll:true});
  $('.flash').textContent='';
}
function begin(){reset();setMode('count');updateHud();}
function pause(){
  if(mode!=='race'&&mode!=='count')return;
  setMode('pause');$('#eyebrow').textContent=course.name;$('#title').textContent='Paused';$('#copy').textContent='Your race is held here.';$('#hint').textContent='Resume when you’re ready.';$('#btnStart').textContent='Resume →';$('#btnStart').focus();
}
function steer(dir){if(mode==='race')race.lane=clamp(race.lane+dir,-1,1);}
function message(text,duration=1.3){race.message=text;race.until=race.time+duration;}
function boost(){
  if(mode!=='race'||race.charges===0||race.boost>0||race.slow>0)return;
  race.charges--;race.boost=2;message('BOOST',.65);
  if(race.onIce)skid();
}
function skid(){
  race.trouble[Math.min(2,Math.floor(course.ice[race.iceIndex][0]*3/finish))].skids++;race.skids++;race.cleanEntry=false;race.slow=1.25;race.boost=0;message('SKID · Boost on dry road');
}
function crossIce(prior){
  const r=race, strip=course.ice[r.iceIndex];
  if(!strip)return;
  const [start,end,lane]=strip;
  if(r.dist<start)return;
  const inside=Math.abs(r.x-lanes[lane+1])<.28;
  if(prior<start)r.cleanEntry=inside;
  if(!inside)r.cleanEntry=false;
  r.onIce=inside;
  if(inside && r.boost>0)skid();
  if(r.dist>=end){
    if(r.cleanEntry){
      r.cleanStrips++;
      const full=r.charges===3;r.charges=Math.min(3,r.charges+1);
      message(full?'CLEAN ICE · Boost full':'CLEAN ICE +1 BOOST');
    }
    r.iceIndex++;r.cleanEntry=false;r.onIce=false;
  }
}
function done(){
  const won=race.rivalFinish===null||race.time<=race.rivalFinish;
  setMode('result');$('#eyebrow').textContent=course.sectors[2]+' · Finish';
  $('#title').textContent=won?'You won.':course.rival+' wins.';
  $('#copy').textContent='Your time '+race.time.toFixed(2)+' s · '+race.gates+'/'+gates.length+' gates · '+race.hits+(race.hits===1?' traffic hit.':' traffic hits.');
  const par=(finish-7)/course.rivalSpeed;
  const pace=Math.max(0,Math.round(1000*par/race.time));
  const score=pace+race.gates*20+race.cleanStrips*20+(won?100:0);
  $('#raceScore').textContent='Race score: '+score;
  window.GG?.endRound?.({gameSlug:'swipe-racer',score});
  if(course.ice.length)$('#copy').textContent+=' '+race.cleanStrips+'/'+course.ice.length+' clean ice strips · '+race.skids+(race.skids===1?' skid.':' skids.');
  try {
    const latest=Number(localStorage.getItem(course.recordKey));
    if(latest>0 && Number.isFinite(latest))best=Math.min(best??Infinity,latest);
  }catch{}
  const old=best;
  if(best===null||race.time<best){best=race.time;try{localStorage.setItem(course.recordKey,String(best));}catch{race.saveFailed=true;}}
  results(won);book[courseId].best=best;
  $('#hint').textContent=(old===null?'First finish':timing.seconds(race.time)!==timing.seconds(old)&&race.time<old?'New personal best':'Personal best')+' · '+best.toFixed(2)+' s';
  $('#btnStart').textContent='Race again →';$('#btnStart').focus();
}
function step(dt){
  if(mode==='count'){
    race.count-=dt;$('.flash').textContent=Math.max(1,Math.ceil(race.count));
    if(race.count<=0){setMode('race');message('GO',.65);} return;
  }
  if(mode!=='race')return;
  const r=race, prior=r.dist, priorRival=r.rival, priorTime=r.time;
  r.time+=dt;r.boost=Math.max(0,r.boost-dt);r.slow=Math.max(0,r.slow-dt);
  r.x+=(lanes[r.lane+1]-r.x)*(1-Math.exp(-dt*11));
  const target=r.slow>0?19:r.boost>0?66:43;
  r.speed+=(target-r.speed)*(1-Math.exp(-dt*(r.slow>0?6:3)));
  r.dist+=r.speed*dt;r.rival+=course.rivalSpeed*dt;
  if(priorRival<finish && r.rival>=finish)r.rivalFinish=priorTime+(finish-priorRival)/course.rivalSpeed;
  const before=r.splits.length;
  timing.cross(r,finish,prior,priorTime);
  if(r.splits.length>before&&r.splits.length<3){
    const i=r.splits.length-1,delta=timing.compare(r.splits[i],book[courseId].sectors[i]);
    $('#splitNotice').textContent=course.sectors[i]+' · '+timing.seconds(r.splits[i])+' · '+delta;
  }
  crossIce(prior);
  for(const [d,lane] of gates){
    if(prior<d&&r.dist>=d&&Math.abs(r.x-lanes[lane+1])>=.28){
      r.trouble[Math.floor(d*3/finish)].missed++;message('Gate missed',.65);
    }
    if(prior<d&&r.dist>=d&&Math.abs(r.x-lanes[lane+1])<.28){
      r.gates++; globalThis.WgaPassport?.award("swipe-racer"); message(r.charges===3?'Gate · Boost full':'Gate · +1 Boost');r.charges=Math.min(3,r.charges+1);
    }
  }
  for(const [d,lane] of traffic){
    if(prior<d&&r.dist>=d&&Math.abs(r.x-lanes[lane+1])<.27){
      r.trouble[Math.floor(d*3/finish)].hits++;r.hits++;r.slow=1.35;r.boost=0;message('Traffic hit · Recovering');
    }
  }
  if(r.dist>=finish){r.time=r.lastCrossing;done();return;}
  updateHud();
}
function updateHud(){
  const r=race,lead=r.dist-r.rival,sector=clamp(Math.floor(r.dist/(finish/3)),0,2);
  const clock=r.time.toFixed(1),label=lead>=0?'1st':'2nd',gap=Math.round(Math.abs(lead));
  const key=[mode,clock,r.onIce,label,gap,r.charges,!!r.boost,!!r.slow,sector,r.message,r.time<r.until].join('|');
  if(key===lastHud)return;lastHud=key;
  $('#speed').textContent=Math.round(r.speed*3.6)+' km/h';
  $('#sectorClock').textContent='Sector '+(sector+1)+' · '+(r.time-r.lastCrossing).toFixed(1)+' s';
  $('#splitNotice').hidden=!r.splits.length||r.time-r.lastCrossing>3.2;
  $('#position').textContent=label+' · '+gap+' m';$('#sector').textContent='0'+(sector+1)+' / '+course.sectors[sector];
  $('#clock').textContent=clock+' s';$('#boost').textContent=r.slow>0?'Recovering':r.boost>0?'Boost '+r.boost.toFixed(1)+' s':'Boost × '+r.charges;$('#boost').disabled=mode!=='race'||!r.charges||r.boost>0||r.slow>0;
  $('.strip i').style.width=(100*r.dist/finish)+'%';
  const notice=r.time<r.until?r.message:r.onIce?'ICE · COAST':'';
  if($('.flash').textContent!==notice)$('.flash').textContent=notice;
}
function poly(color,points){
  ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);ctx.closePath();ctx.fill();
}
function line(color,x1,y1,x2,y2,weight){ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
// Project the road, gate posts and cars through the same bend so their positions agree.
function centreAt(d){return courseId==='frostline'?62*Math.sin(d/100)-25*Math.sin(d/52):54*Math.sin(d/125)+22*Math.sin(d/62);}
function project(ahead,lane){
  const p=38/(38+Math.max(-14,ahead)),nearWidth=Math.min(width*.55,height*.81);
  const curve=centreAt(race.dist+ahead)-centreAt(race.dist);
  const centre=width*.5+curve*p*nearWidth/50;
  return {x:centre+lane*nearWidth*p,y:horizon+(height*.82-horizon)*p,w:nearWidth*p};
}
function roadQuad(a,b,left,right,color){
  const near=project(a,0),far=project(b,0);
  poly(color,[near.x+near.w*left,near.y,near.x+near.w*right,near.y,far.x+far.w*right,far.y,far.x+far.w*left,far.y]);
}
function background(){
  let sky=ctx.createLinearGradient(0,0,0,horizon*1.6);sky.addColorStop(0,'#43838b');sky.addColorStop(.72,'#f5bc86');sky.addColorStop(1,'#f8d3a7');ctx.fillStyle=sky;ctx.fillRect(0,0,width,height);
  const snow=courseId==='frostline',image=snow?snowBackdrop:backdrop;
  if(image.naturalWidth){
    const w=Math.max(width*1.13,horizon*2.2),h=w*image.height/image.width;
    const skyline=snow ? .46 : .424;
    ctx.drawImage(image,(width-w)/2-centreAt(race.dist)*width*.00055,horizon-h*skyline,w,h);
  }
  if(snow){
    const bank=ctx.createLinearGradient(0,horizon,0,height);
    bank.addColorStop(0,'#b0c7e1');bank.addColorStop(.36,'#e8f1ff');bank.addColorStop(1,'#9fb7d4');
    ctx.fillStyle=bank;ctx.fillRect(0,horizon,width,height-horizon);return;
  }
  const sea=ctx.createLinearGradient(0,horizon,0,height);sea.addColorStop(0,'#e3ac7f');sea.addColorStop(.20,'#8d9f99');sea.addColorStop(1,'#355e60');
  ctx.fillStyle=sea;ctx.fillRect(0,horizon,width,height-horizon);
  for(let i=1;i<37;i++){
    const y=horizon+(height-horizon)*(i/38)**1.75;
    const x=width*.5+Math.sin(i*7.4+race.dist*.002)*width*.17;
    for(const side of [-1,1]){
      const ripple=width*(.5+side*(.18+.30*Math.sin(i*8.81+side)));
      line('#ffe4ae55',ripple,y,ripple+width*(.018+.06*(i%4)),y,1+i*.028);
    }
    line('rgba(255,218,157,.28)',x-width*i*.0015,y,x+width*i*.0020,y,1+i*.022);
  }
}
function drawRoad(){
  for(let far=4000;far>420;){
    const near=Math.max(420,far*.90);
    roadQuad(near,far,-1,1,courseId==='frostline'?'#8290a5':'#77786e');far=near;
  }
  // A continuous asphalt underlay prevents hairline gaps between projected strips.
  const offsets=[];
  for(let d=420-(race.dist%6);d>-14;d-=6)offsets.push(d);
  offsets.push(-14);
  const edge=(d,l)=>{const p=project(d,l);return [p.x,p.y];};
  poly(courseId==='frostline'?'#354259':'#383846',[
    ...offsets.flatMap(d=>edge(d,-1)),...offsets.reverse().flatMap(d=>edge(d,1))
  ]);
  for(let d=420-(race.dist%6);d>-18;d-=6){
    const a=Math.max(-14,d-6),b=Math.max(-14,d+.12),band=Math.floor((race.dist+d+.1)/6);
    const snow=courseId==='frostline';
    for(const side of [-1,1]){
      if(!snow&&race.dist+d>450){
        const outer=race.dist+d<990?2.67:2.20;
        roadQuad(a,b,side,side*outer,'#74616a');
        roadQuad(a,b,side*(outer-.05),side*outer,'#35384a');
        if(band%3===0)roadQuad(a,b,side*1.21,side*1.25,'#ffc05c');
      }
      roadQuad(a,b,side*.99,side*1.13,band%4<2?'#f1cf9a':snow?'#387eb1':'#bc6558');
    }

    for(const l of lanes)roadQuad(a,b,l-.105,l+.105,'#15182738');
    for(const edge of [-1,1])roadQuad(a,b,edge-.025,edge+.025,'#192331');
    for(const [start,end,lane] of course.ice){
      const from=Math.max(a,start-race.dist),to=Math.min(b,end-race.dist);
      if(from>=to)continue;
      const mid=lanes[lane+1];
      roadQuad(from,to,mid-.28,mid+.28,band%2?'#70bdd5':'#85d6e6');
      if(band%4===0)roadQuad(from,to,mid-.20,mid-.14,'#e9fcff');
    }
    for(const edge of [-.952,.952])roadQuad(a,b,edge-.009,edge+.009,'#eddfc2');
    if(band%4===0)for(const lane of [-.31,.31])roadQuad(a,b,lane-.012,lane+.012,'#e6d7b8');
  }
}
function drawGate(d,lane){
  const p=project(d,lanes[lane+1]),h=p.w*.24;
  for(const s of [-1,1]){
    const x=p.x+s*p.w*.27;
    line('#253737',x,p.y,x,p.y-h,Math.max(1,p.w*.035));
    line('#ffbf28',x,p.y-h*.44,x,p.y-h,Math.max(2,p.w*.054));
    line('#fffac1',x-s*h*.05,p.y-h*.48,x-s*h*.05,p.y-h*.98,Math.max(1,h*.08));
    const z=h*(.54+.36*(ambience*1.7%1));
    line('#fff',x-h*.1,p.y-z,x+h*.1,p.y-z,Math.max(1,h*.06));
  }
  poly('#ffe077',[p.x-p.w*.14,p.y-1,p.x,p.y-p.w*.064,p.x+p.w*.14,p.y-1,p.x,p.y-p.w*.025]);
}
function draw(){
  background();animateVista();drawRoad();roadLight();
  const objects=[];
  for(let marker=Math.ceil(race.dist/36)*36;marker<race.dist+410;marker+=36)objects.push({d:marker-race.dist,type:'beacon',l:0});
  if(courseId==='frostline'){
    for(let n=Math.ceil(race.dist/47);47*n<race.dist+410;n++){
      objects.push({d:47*n-race.dist,type:'spruce',l:(n%2?1:-1)*(1.47+.12*(n%3))});
    }
  }
  for(const [d,l] of gates)objects.push({d:d-race.dist,l,type:'gate'});
  for(const [d,l] of traffic)objects.push({d:d-race.dist,l,type:'traffic'});
  objects.push({d:race.rival-race.dist,l:0,type:'rival'},{d:finish-race.dist,l:0,type:'finish'});
  addLandmarks(objects);
  for(const o of objects.sort((a,b)=>b.d-a.d)){
    if(o.d<0||o.d>420)continue;
    if(o.type==='landmark'){drawLandmark(o);continue;}
    if(o.type==='gate'){drawGate(o.d,o.l);continue;}
    if(o.type==='spruce'){
      const p=project(o.d,o.l),h=p.w*.79,x=p.x,y=p.y;
      ctx.fillStyle='#365c933d';ctx.beginPath();ctx.ellipse(x+h*.15,y,h*.4,h*.042,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#5e5956';ctx.fillRect(x-h*.035,y-h*.24,h*.07,h*.24);
      for(let tier=0;tier<3;tier++){
        const base=y-h*(.12+.22*tier),tip=base-h*(.54-.055*tier),half=h*(.28-.065*tier);
        poly('#183b55',[x,tip,x+half*1.08,base+h*.045,x,base,x-half,base+h*.035]);
        poly('#365763',[x,tip,x+half,base,x,base-h*.045,x-half,base]);
        poly('#96b8df',[x,tip,x+half,base,x+half*.34,base-h*.06,x+half*.14,base-h*.03,x-half*.5,base-h*.09]);
        poly('#e5f0fb',[x,tip,x+half*.8,base-h*.12,x-half*.24,base-h*.185,x-half*.60,base-h*.13]);
      }
      continue;
    }
    if(o.type==='beacon'){
      for(const side of [-1,1]){
        const p=project(o.d,side*1.095),h=p.w*.12;
        line('#29383a',p.x,p.y,p.x,p.y-h,Math.max(1,p.w*.021));
        line('#f5c677',p.x,p.y-h*.65,p.x,p.y-h,Math.max(1,p.w*.027));
      }
      continue;
    }
    const rivalLane=.54*Math.sin(race.rival/115+.6);
    const p=project(o.d,o.type==='rival'?rivalLane:lanes[o.l+1]);
    if(o.type==='finish'){
      for(let i=0;i<12;i++)roadQuad(o.d,o.d+6,-1+i/6,-1+(i+1)/6,i%2?'#17282b':'#fff1cd');
    }else{
      const rivalRoll = .055 * Math.cos(race.rival/115+.6);
      car(p.x,p.y,p.w*.46,o.type==='rival'?course.paint:'#a0bac0',o.type,o.type==='rival' && race.time>0 ? rivalRoll : 0);
      if(o.type==='rival'&&o.d<125){ctx.textAlign='center';ctx.font='bold 12px system-ui';ctx.fillStyle='#19292f';ctx.fillRect(p.x-21,p.y-p.w*.24-18,42,16);ctx.fillStyle='#fff6dc';ctx.fillText(course.rival.toUpperCase(),p.x,p.y-p.w*.24-6);}
    }
  }
  const player=project(0,race.x);
  const steeringRoll = clamp((lanes[race.lane+1]-race.x)*.22,-.12,.12);
  car(player.x,player.y,player.w*.53,'#f2c344','player',steeringRoll);
}
// Integrate identical handling at different display refresh rates. Discard
// long stalls rather than advancing the car through unseen traffic.
let carry=0;
let ambience=0;
// Tell the driver where to line up without changing the course or spending a charge.
function routeCue(){
  if(mode!=='race')return;
  if(race.onIce){message('ICE · COAST');return;}
  const gate=gates.find(([at])=>at>race.dist);
  const strip=course.ice.find(([at])=>at>race.dist);
  const ice=strip && (!gate || strip[0]<gate[0]);
  const next=ice?strip:gate;
  if(!next){message('Finish · '+Math.ceil(finish-race.dist)+' m');return;}
  const lane=ice?next[2]:next[1];
  message((ice?'Ice':'Gate')+' · '+['left','centre','right'][lane+1]+' · '+Math.ceil(next[0]-race.dist)+' m');
}
let stickDirection=0;
const racePad=window.MovementPad?.({
  storageKey:'wga_swipe_controller_v1',steer:'One flick per lane',
  south:'Boost',west:'Boost',east:'Pause',north:'Next gate or ice strip',
  instructions:'Centre the stick between turns. Quick steering needs a smaller tilt. On Frostline, save Boost for dry road.',
  activePlay:()=>mode==='race'||mode==='count',
  menu:()=>$('.overlay'),preferred:()=>$('#btnStart'),
  back(menu,key){if(mode==='pause'&&(key==='start'||key==='east'))$('#btnStart').click();},
  setPaused:pause,jump:boost,use:boost,dash:pause,openMap:routeCue,fire(){},
  move(x){
    // Latch each tilt until the stick returns near centre or reverses.
    if(Math.abs(x)<.19)stickDirection=0;
    if(mode!=='race'||Math.abs(x)<.48||Math.sign(x)===stickDirection)return;
    stickDirection=Math.sign(x);
    steer(stickDirection);
  }
});
function frame(now){
  racePad?.poll();
  const dt=Math.max(0,Math.min(.1,(now-previousFrame)/1000));
  previousFrame=now;
  if(mode!=='pause' && !motionPreference?.matches) ambience+=dt;
  if(mode==='race'||mode==='count'){
    carry+=dt;
    while(carry>=1/120){step(1/120);carry-=1/120;}
  }else carry=0;
  draw();requestAnimationFrame(frame);
}
canvas.addEventListener('pointerdown',e=>{if(mode==='race'&&!drag){drag={id:e.pointerId,x:e.clientX};canvas.setPointerCapture(e.pointerId);}});
canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>Math.min(width*.12,52)){steer(Math.sign(dx));drag.x=e.clientX;}});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{if(drag?.id===e.pointerId)drag=null;});
$('#btnStart').onclick=()=>{if(mode==='pause'){setMode(race.count>0?'count':'race');updateHud();}else begin();};
$('#restart').onclick=begin;
// After a swipe some touch browsers deliver pointerup without a click.
// Activate on a completed in-bounds touch and consume its compatibility click.
// Mouse and keyboard activation keep the native button behaviour.
function drivingButton(selector,action){
  const button=$(selector);
  let finger=null,handledTouch=false;
  button.addEventListener('pointerdown',e=>{
    handledTouch=false;
    finger=e.pointerType==='touch'&&!button.disabled?e.pointerId:null;
  });
  button.addEventListener('pointercancel',()=>{finger=null;});
  button.addEventListener('pointerup',e=>{
    if(e.pointerId!==finger)return;
    finger=null;handledTouch=true;
    const r=button.getBoundingClientRect();
    if(!button.disabled&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)action();
  });
  button.addEventListener('click',e=>{
    if(!handledTouch||e.detail===0)action();
    handledTouch=false;
  });
}
drivingButton('#pause',pause);
drivingButton('#left',()=>steer(-1));
drivingButton('#right',()=>steer(1));
drivingButton('#boost',boost);
$('#other').onclick=()=>{showCourse(otherId());$('#btnStart').focus();};
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.target?.isContentEditable||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName))return;
  if(e.key===' ' && e.target?.tagName==='BUTTON')return;
  if((mode==='race'||mode==='count') && ['Escape','p','P'].includes(e.key)){
    e.preventDefault();if(!e.repeat)pause();
  }else if(mode==='race'&&['ArrowLeft','ArrowRight',' '].includes(e.key)){
    e.preventDefault();if(e.repeat)return;
    if(e.key==='ArrowLeft')steer(-1);else if(e.key==='ArrowRight')steer(1);else boost();
  }else if(mode==='pause'&&e.key==='Escape'&&!e.repeat){setMode(race.count>0?'count':'race');updateHud();}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
let initialCourse='harbour';
try{if(localStorage.getItem('wga_duel_last_course')==='frostline')initialCourse='frostline';}catch{}
showCourse(initialCourse);resize();$('#btnStart').disabled=false;$('#other').disabled=false;window.addEventListener('resize',resize);requestAnimationFrame(frame);
