(()=>{'use strict';
const A=window.ScienceChemistry,$=id=>document.getElementById(id),canvas=$('adventureCanvas'),ctx=canvas.getContext('2d'),art=window.ScienceChemistryArt;
let storage;try{storage=window.localStorage;}catch{}
const slot=window.ArcadeSaveSlot(A.SAVE_KEY);
const profile=A.load(storage);try{if(!storage?.getItem(A.SAVE_KEY))profile.settings.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;}catch{}
const audio=window.ScienceChemistryAudio?new window.ScienceChemistryAudio(profile.settings):{unlock(){},play(){},stop(){},effect(){}},keys={left:new Set(),right:new Set()};
let m=A.missions[profile.current],cp=A.checkpoint(m,profile.checkpoints[m.id]),width=960,height=500,scale=1,dpr=1,last=performance.now(),near=null,saveTime=0,lastScore=-1,saveOK=true,dirty=true;
const stations=[520,1260,2000],end=2490,length=2600,g={running:false,x:cp.x,y:0,vx:0,vy:0,facing:1,time:0,flash:0,cheer:0,land:0,active:-1,ending:false,camera:0,anim:'idle',animTime:0,stepTime:0};
const dialogs=[...document.querySelectorAll('dialog')],modal=()=>dialogs.some(d=>d.open);
function clearInput(){keys.left.clear();keys.right.clear();g.vx=0;}
function score(){const value=A.score(profile);if(value!==lastScore){lastScore=value;window.postMessage({type:'gg:score',gameSlug:'science-lab-dash',score:value},window.location.origin);}return value;}
function checkpoint(){if(g.running){cp.x=g.x;profile.checkpoints[m.id]=cp;}saveOK=slot.write(JSON.stringify(profile));
 if(!saveOK)$('saveStatus').textContent=slot.conflict?'Another tab changed this save. Reopen the game for the newer progress.':'Saving is unavailable. Keep this tab open.';
 score();return saveOK;}
function notice(s){$('notice').textContent=s;clearTimeout(notice.timer);notice.timer=setTimeout(()=>$('notice').textContent='',4500);}
function open(id){dirty=true;checkpoint();clearInput();audio.stop();if(!$(id).open)$(id).showModal();$(id).scrollTop=0;}
function close(id){$(id).close();clearInput();last=performance.now();if(g.running&&!modal()&&!document.hidden)audio.play(profile.current);}
function closeAll(){dialogs.forEach(d=>d.close());clearInput();}
function hud(){ $('missionTitle').textContent=`${profile.current+1}. ${m.title}`;$('missionTopic').textContent=`Grade ${m.grade} · ${m.topic}`;$('missionProgress').textContent=`${cp.solved.length}/3 investigations · ${profile.samples[m.id]?.length||0}/12 fragments`;score();}
const pathway=window.createSciencePath({A,profile,storage,open,launch});
function launch(i,replay=false){
 if(!A.unlocked(profile,i))return;checkpoint();closeAll();$('roomReward').hidden=true;profile.current=i;m=A.missions[i];cp=replay?A.checkpoint(m,{x:80}):A.checkpoint(m,profile.checkpoints[m.id]||{x:80});profile.checkpoints[m.id]=cp;
 Object.assign(g,{running:true,x:cp.x,y:0,vy:0,vx:0,flash:0,cheer:0,land:0,active:-1,ending:false});$('storyGrade').textContent=`GRADE ${m.grade} · ${A.gradeTitle(m.grade).toUpperCase()}`;resize();hud();audio.unlock();
 if(!cp.started){cp.started=true;$('storyTitle').textContent=m.title;$('storyText').textContent=m.story;$('storyContinue').textContent='Explore the laboratory';open('storyDialog');}
 else if(cp.active>=0&&!cp.labs[cp.active].applied)openLab(cp.active);else audio.play(i);checkpoint();
}
function missionMap(){const list=$('missionList');list.replaceChildren();let grade;A.missions.forEach((mission,i)=>{if(grade!==mission.grade){grade=mission.grade;const h=document.createElement('h3');h.textContent=`Grade ${grade} · ${A.gradeTitle(grade)}`;list.append(h);}const b=document.createElement('button');b.dataset.mission=mission.id;b.disabled=!A.unlocked(profile,i);b.textContent=`${i+1}. ${mission.title}${profile.completed[mission.id]?' · Restored':b.disabled?' · Locked':''}`;const small=document.createElement('small');small.textContent=`Grade ${mission.grade} · ${mission.topic}`;b.append(small);b.onclick=()=>launch(i);list.append(b);});open('mapDialog');}
function complete(){if(cp.solved.length!==3)return;profile.completed[m.id]=true;pathway.reward(profile.current);g.cheer=2;g.ending=true;checkpoint();const next=A.missions[profile.current+1],gradeEnd=!next||next.grade!==m.grade;$('storyTitle').textContent=gradeEnd?A.gradeTitle(m.grade):'District restored';$('storyText').textContent=m.ending;$('storyContinue').textContent=!next?'View the mission map':next.grade!==m.grade?`Begin Grade ${next.grade}`:'Continue the story';open('storyDialog');audio.effect('finish');try{window.GG?.submitScore({gameSlug:'science-lab-dash',score:A.score(profile)});}catch{}}
function openLab(i){if(cp.labs[i].applied){notebook(m.id,i);return;}g.active=i;cp.active=i;renderLab();open('labDialog');}
function lab(){return cp.labs[g.active];}
function currentTask(){return A.task(profile.current,g.active);}
function answerButtons(host,texts,order,selected,click,answered=false){host.replaceChildren();for(const i of order){const b=document.createElement('button');b.textContent=texts[i];b.setAttribute('aria-pressed',String(selected===i));if(answered&&selected===i)b.className=i===0?'correct':'wrong';b.onclick=()=>click(i);host.append(b);}}
function renderElementGuide(t,l){
 const guide=$('elementGuide');guide.hidden=t.guide!==true;if(guide.hidden){guide.open=false;return;}
 const list=$('elementGuideList');list.replaceChildren();
 const select=symbol=>{l.reference=symbol;const e=A.elements.find(e=>e.symbol===symbol);list.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.element===symbol)));$('elementReference').textContent=`${e.name}${e.symbol==='S'?' (also sulphur)':''} (${e.symbol}) · ${A.familyName(e.category)} · Group ${e.group} (column), period ${e.period} (row) · Atomic number ${e.number}.`;};
 for(const e of A.elements){const b=document.createElement('button'),symbol=document.createElement('strong'),name=document.createElement('span');b.type='button';b.dataset.element=e.symbol;b.dataset.category=e.category;symbol.textContent=e.symbol;name.textContent=e.name;b.append(symbol,name);b.setAttribute('aria-label',`${e.symbol}, ${e.name}, ${A.familyName(e.category)}, group ${e.group}, period ${e.period}`);b.onclick=()=>{select(e.symbol);checkpoint();audio.effect('archive');};list.append(b);}
 select(l.reference);
}
$('closeElementGuide').onclick=()=>{$('elementGuide').open=false;$('predictionQuestion').closest('section').scrollIntoView({block:'start'});$('predictionAnswers').querySelector('button')?.focus({preventScroll:true});};
function renderLab(){
 const t=currentTask(),l=lab();$('labGrade').textContent=`GRADE ${m.grade} · INVESTIGATION`;$('labTitle').textContent=t.title;$('labGoal').textContent=t.goal;$('fairTest').textContent='Fair comparison: '+t.fair;$('predictionQuestion').textContent=t.prediction;$('modelNote').textContent=m.grade===10?'Simplified virtual records. Atomic regions and structure diagrams are schematic. Quantities use the stated entities, rounded molar masses and final solution volumes. Interpret calculations with their assumptions; no laboratory procedure is supplied.':m.grade===9?'Virtual records and diagrams, not laboratory procedures. Ionic-solid formulae give ratios rather than isolated molecules. pH colours and supplied sensor records have stated limits; do not average pH readings or infer safety from them.':m.grade===8?'Schematic atoms and particles are not to scale; boundaries are not literal electron orbits. Read the labelled model assumptions. Proposed records can contain deliberate errors for you to audit. Reactions are virtual; never heat or mix unknown substances.':m.grade===7?'Virtual specimen comparisons and schematic diagrams. Never taste, touch or mix unknown substances. Reference categories describe these examples; specific forms and conditions can affect properties.':m.grade===6?'Model dots are not to scale, and comparison time units are illustrative. Water investigations are for observing evidence; never drink experiment water.':m.grade===5?'A simplified virtual teaching model. Results describe the labelled specimens. Process stages and elapsed days are compressed; comparisons are not real measurements, recipes or safety ratings.':'A simplified teaching model. Water-state examples assume normal atmospheric pressure and enough time to reach the shown final state. Particle dots are representations and are not to scale.';
 renderElementGuide(t,l);
 answerButtons($('predictionAnswers'),t.predictions,l.predOrder,l.prediction,i=>{l.prediction=i;checkpoint();renderLab();});$('predictionFeedback').textContent=l.prediction===null?'Choose a prediction. You can test your idea.':'Prediction recorded. Compare two different settings and look for evidence.';
 $('equipmentStep').hidden=l.prediction===null;const select=$('equipmentChoice');select.replaceChildren();for(const o of t.options){const op=document.createElement('option');op.value=o.value;op.textContent=o.label;select.append(op);}select.value=l.value;select.onchange=()=>{l.value=select.value;l.answer=null;checkpoint();renderLab();};
 renderVisual();const rows=$('trialRows');rows.replaceChildren();for(const value of l.trials){const tr=document.createElement('tr');for(const s of [t.options.find(o=>o.value===value).label,A.simulate(t,value).caption]){const td=document.createElement('td');td.textContent=s;tr.append(td);}rows.append(tr);}
 const lastTrial=l.trials.at(-1);
 if(lastTrial===undefined||lastTrial!==l.value){
  const setting=t.options.find(option=>option.value===l.value);
  $('trialFeedback').textContent='Run the test with '+setting.label+' to record its result.';
 }else if(A.ready(t,l)){
  $('trialFeedback').textContent='The target is reached. Use both observations to explain what happened.';
 }else{
  $('trialFeedback').textContent=A.simulate(t,lastTrial).success?'This setting works. Test a different setting, then return to a working setting to compare.':'The target is not reached yet. This result is useful evidence. Try a different setting.';
 }
 $('hintText').textContent=l.hints?(l.hints===1?t.hint:t.hint+' '+t.explain):'';const ready=A.ready(t,l);$('reflectionStep').hidden=!ready;
 answerButtons($('reflectionAnswers'),t.answers,l.answerOrder,l.answer,i=>{l.answer=i;checkpoint();renderLab();},true);
 $('reflectionFeedback').textContent=l.answer===null?'':l.answer===0?t.explain:'Look at your recorded observations. '+t.hint;$('applyBtn').hidden=!(ready&&l.answer===0);
}
function renderVisual(){const t=currentTask(),l=lab(),result=A.simulate(t,l.value);$('labVisual').innerHTML=window.ScienceChemistryVisuals.visual(t,l.value,result);$('labVisual').setAttribute('aria-label',`${t.title}: ${result.caption}`);$('visualCaption').textContent=`Preview: ${result.caption}`;}
$('runTrial').onclick=()=>{const t=currentTask(),l=lab();if(l.prediction===null)return;l.trials.push(l.value);l.trials=l.trials.slice(-12);l.answer=null;checkpoint();renderLab();audio.effect(t.sound||(t.type==='g5-process'?(t.process==='jelly'?'cool':t.process==='paste'?'pour':'mix'):['flow','waterproof'].includes(t.type)?'pour':['phase','evaporation'].includes(t.type)?'cool':t.type==='g5-magnet'?'magnet':t.type==='g5-rust'||t.type==='g5-coating'?'time':['beam','pillar','brace','origin','processing','flex','g5-weave'].includes(t.type)?'paper':'scan'));if(A.ready(t,l))$('reflectionStep').scrollIntoView({block:'nearest'});};
$('hintBtn').onclick=()=>{lab().hints=Math.min(2,lab().hints+1);checkpoint();renderLab();audio.effect('hint');};
$('applyBtn').onclick=()=>{const t=currentTask(),l=lab();if(!A.ready(t,l)||l.answer!==0)return;l.applied=true; globalThis.WgaPassport?.award("science-lab-dash"); cp.solved=cp.labs.flatMap((l,i)=>l.applied?[i]:[]);profile.discoveries[m.id]||=[];if(!profile.discoveries[m.id].includes(g.active))profile.discoveries[m.id].push(g.active);profile.journal[m.id]||={};profile.journal[m.id][g.active]=JSON.parse(JSON.stringify(l));cp.active=-1;g.active=-1;g.cheer=1.2;checkpoint();close('labDialog');hud();audio.effect('repair');notice(cp.solved.length===3?'All three discoveries are applied. Find the archive relay ahead.':'Discovery applied. Follow the route to the next investigation.');};
function leaveLab(){cp.active=-1;g.active=-1;checkpoint();close('labDialog');}
$('leaveLab').onclick=leaveLab;
function notebook(onlyMission,onlyIndex){const host=$('notebookEntries');host.replaceChildren();let count=0;for(const mission of A.missions){if(onlyMission&&mission.id!==onlyMission)continue;for(const i of profile.discoveries[mission.id]||[]){if(onlyIndex!==undefined&&i!==onlyIndex)continue;const t=A.task(mission.id,i),d=document.createElement('details'),s=document.createElement('summary'),p=document.createElement('p');s.textContent=t.title+' · '+mission.title;p.textContent=t.explain;d.append(s,p);const saved=profile.journal[mission.id]?.[i];for(const v of saved?.trials||[]){const note=document.createElement('p');note.className='small';note.textContent=t.options.find(o=>o.value===v).label+': '+A.simulate(t,v).caption;d.append(note);}host.append(d);count++;}}if(!count){const p=document.createElement('p');p.textContent='Apply an investigation to record its evidence here.';host.append(p);}open('notebookDialog');}
function interact(){if(modal()||!g.running||!near)return;audio.unlock();if(near.kind==='station')openLab(near.index);else if(cp.solved.length===3)complete();else notice('Complete all three investigations to restore the archive relay.');}
function jump(){if(modal()||!g.running||g.y>0)return;g.vy=390;audio.unlock();audio.effect('jump');}
function resize(){dirty=true;const r=canvas.getBoundingClientRect();dpr=Math.min(2,devicePixelRatio||1);scale=Math.max(.7,Math.min(1.5,r.height/480));width=r.width/scale;height=r.height/scale;canvas.width=Math.max(1,Math.round(r.width*dpr));canvas.height=Math.max(1,Math.round(r.height*dpr));ctx.setTransform(dpr*scale,0,0,dpr*scale,0,0);g.camera=A.clamp(g.x-width*.35,0,Math.max(0,length-width));}
function update(dt){if(!g.running||modal()||document.hidden)return;g.time+=dt;saveTime+=dt;g.flash=Math.max(0,g.flash-dt);g.cheer=Math.max(0,g.cheer-dt);g.land=Math.max(0,g.land-dt);
 const move=Number(keys.right.size>0)-Number(keys.left.size>0);g.vx=move*230;if(move)g.facing=move;g.x=A.clamp(g.x+g.vx*dt,70,2520);if(g.y>0||g.vy>0){g.y+=g.vy*dt;g.vy-=920*dt;if(g.y<=0){g.y=0;g.vy=0;g.land=.16;}}
 for(let i=0;i<2;i++){const x=880+i*730+Math.sin(g.time*.7+i)*70;if(Math.abs(g.x-x)<42&&g.y<42&&g.flash===0){g.x=Math.max(70,g.x-24);g.flash=1.4;audio.effect('bump');notice('Scanner contact slowed you down. Jump over its patrol lane.');}}
 profile.samples[m.id]||=[];for(let i=0;i<12;i++){if(profile.samples[m.id].includes(i))continue;const x=280+i*175,y=i%3===1?85:45;if(Math.abs(g.x-x)<27&&Math.abs(g.y+38-y)<40){profile.samples[m.id].push(i);audio.effect('sample');checkpoint();hud();}}
 near=null;for(let i=0;i<3;i++)if(Math.abs(g.x-stations[i])<82)near={kind:'station',index:i};if(Math.abs(g.x-end)<85)near={kind:'relay'};
 const label=!near?'':near.kind==='relay'?(cp.solved.length===3?'Restore the archive relay':'Three discoveries power this relay'):(cp.labs[near.index].applied?'Review: ':'Investigate: ')+A.task(profile.current,near.index).title;
 if($('prompt').textContent!==label)$('prompt').textContent=label;$('interactBtn').disabled=!near;
 const state=g.flash>.95?'hurt':g.cheer>0?'cheer':g.y>0?(g.vy>0?'rise':'fall'):g.land>0?'land':move?'run':near?.kind==='station'?'inspect':'idle';if(g.anim!==state){g.anim=state;g.animTime=0;}g.animTime+=dt;
 g.camera=A.clamp(g.x-width*.35,0,Math.max(0,length-width));if(move&&g.y===0){g.stepTime+=dt;if(g.stepTime>.34){g.stepTime=0;audio.effect('step');}}if(saveTime>2){saveTime=0;checkpoint();}
}
function box(x,y,w,h,color,r=6){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
function circle(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
function character(kind,x,feet,w,h,state,time,facing=1){if(art?.draw(ctx,kind,{x:x-w/2,y:feet-h,w,h,state,time,facing,reduced:profile.settings.reduced}))return;box(x-w*.38,feet-h*.65,w*.76,h*.65,kind==='hero'||kind==='mentor'?'#d6edef':'#69cbc8');circle(x,feet-h*.78,w*.3,'#d3ae86');box(x-w*.3,feet-h*.86,w*.6,h*.12,'#14354a');}
function draw(){ctx.clearRect(-1,-1,width+2,height+2);if(art)art.background(ctx,profile.current,width,height,m.background);else{ctx.fillStyle='#183a58';ctx.fillRect(-1,-1,width+2,height+2);}const floor=height-42;ctx.save();ctx.translate(-g.camera,floor);
 for(let x=0;x<length;x+=120){const grad=ctx.createLinearGradient(0,0,0,42);grad.addColorStop(0,'#648caa');grad.addColorStop(1,'#17314c');box(x,0,120,44,grad,2);box(x+3,2,114,3,m.color,1);for(let j=0;j<3;j++)box(x+12+j*32,13,18,5,'#10283e',1);}
 // Readouts on the wall benches follow a slow diagnostic cycle during play.
 if(!profile.settings.reduced){
   const first=Math.max(0,Math.floor(g.camera/480));
   for(let bench=first;bench<=Math.ceil((g.camera+width)/480);bench++){
     const x=bench*480+325,y=-148;
     box(x,y,58,22,'#14384edb',3);
     ctx.fillStyle='rgba(135,224,211,.65)';
     for(let bar=0;bar<8;bar++){
       const height=4+9*(.5+.5*Math.sin(g.time*1.15+bar*.62+bench));
       ctx.fillRect(x+5+bar*6,y+17-height,3,height);
     }
   }
 }
 // The laboratory wall fills with one restored photograph per completed mission.
 box(20,-183,250,95,'#17384ddf');ctx.fillStyle='#c6eee8';ctx.font='bold 12px system-ui';ctx.fillText(`GRADE ${m.grade} · RESTORED ROOMS`,33,-161);A.missions.filter(room=>room.grade===m.grade).forEach((room,i)=>{box(33+i*45,-148,34,45,profile.completed[room.id]?room.color:'#2e4d63');ctx.fillStyle=profile.completed[room.id]?'#113447':'#b6d5dd';ctx.font='bold 19px system-ui';ctx.fillText(profile.completed[room.id]?'✓':String(i+1),42+i*45,-119);});
 character('mentor',185,0,46,86,g.cheer?'cheer':'talk',g.time);
 for(let i=0;i<3;i++){const x=stations[i],done=cp.solved.includes(i);box(x-65,-100,130,100,'#18384e');box(x-60,-97,120,12,'#b6d2dc');box(x-53,-75,106,55,done?'#285c51':'#102d43');circle(x-26,-48,12,done?'#79e4d1':m.color);box(x-2,-66,38,8,'#6e9ab0');box(x-2,-51,26,6,'#6e9ab0');ctx.fillStyle=done?'#aaffdf':'#e7f6ff';ctx.font='bold 25px system-ui';ctx.textAlign='center';ctx.fillText(done?'✓':String(i+1),x,-110);ctx.textAlign='left';box(x-46,-18,92,6,done?'#79e4d1':'#ffd389');
  if(i===0){box(x-118,-42,36,36,'#a5cdd8');circle(x-101,-27,9,m.color);}else if(i===1){ctx.strokeStyle=m.color;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+83,-85);ctx.lineTo(x+120,-15);ctx.lineTo(x+65,-15);ctx.closePath();ctx.stroke();}else{box(x+70,-61,35,61,'#94b9c6');box(x+76,-54,23,22,m.color);}}
 for(let i=0;i<12;i++){if(profile.samples[m.id]?.includes(i))continue;const x=280+i*175,y=i%3===1?85:45,bob=profile.settings.reduced?0:Math.sin(g.time*3+i)*3;ctx.save();ctx.translate(x,-y+bob);ctx.rotate(Math.PI/4);box(-6,-6,12,12,m.color,3);ctx.restore();}
 for(let i=0;i<2;i++)character('patrol',880+i*730+Math.sin(g.time*.7+i)*70,-12,55,42,g.flash>.95?'bump':'hover',g.time+i,-1);
 box(end-42,-144,84,144,'#214760');circle(end,-99,26,cp.solved.length===3?'#79e4d1':'#587892');ctx.fillStyle='#e8f7ff';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.fillText('ARCHIVE RELAY',end,-158);ctx.textAlign='left';for(let i=0;i<3;i++)box(end-25+i*18,-50,12,25,cp.solved.includes(i)?'#79e4d1':'#3a5f76',3);
 if(!A.missions[profile.current+1]||A.missions[profile.current+1].grade!==m.grade)character('patrol',end+36,-175,100,78,cp.solved.length===3?'hover':'bump',g.time,-1);
 character('helper',g.x-53*g.facing,-g.y-40,42,38,g.cheer?'cheer':near?.kind==='station'?'scan':'hover',g.time,g.facing);ctx.save();if(g.flash>0)ctx.globalAlpha=.8;character('hero',g.x,-g.y,47,86,g.anim,g.animTime,g.facing);ctx.restore();ctx.restore();
}
function loop(now){const dt=Math.min(.035,(now-last)/1000||0);last=now;update(dt);if(!modal()||dirty){draw();dirty=false;}requestAnimationFrame(loop);}
function hold(id,key){const b=$(id);b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);if(!modal()){keys[key].add(e.pointerId);audio.unlock();}};const release=e=>{keys[key].delete(e.pointerId);checkpoint();};b.onpointerup=release;b.onpointercancel=release;b.onlostpointercapture=release;}
hold('leftBtn','left');hold('rightBtn','right');$('jumpBtn').onpointerdown=e=>{e.preventDefault();jump();};$('interactBtn').onclick=interact;
window.addEventListener('keydown',e=>{if(modal()||e.altKey||e.ctrlKey||e.metaKey)return;const k=e.key.toLowerCase();if(['a','d','arrowleft','arrowright',' ','arrowup','w','e','p'].includes(k))e.preventDefault();if(['a','arrowleft'].includes(k))keys.left.add('keyboard');if(['d','arrowright'].includes(k))keys.right.add('keyboard');if(!e.repeat){if([' ','arrowup','w'].includes(k))jump();if(k==='e')interact();if(k==='p')menu();}});
window.addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(['a','arrowleft'].includes(k))keys.left.delete('keyboard');if(['d','arrowright'].includes(k))keys.right.delete('keyboard');});
function menu(){checkpoint();$('saveStatus').textContent=saveOK?'Checkpoint saved on this device.':'Saving is unavailable. Keep this tab open to retain your current progress.';open('menuDialog');}
window.addEventListener('blur',()=>{clearInput();if(g.running&&!modal())menu();});document.addEventListener('visibilitychange',()=>{clearInput();checkpoint();if(document.hidden){audio.stop();if(g.running&&!modal())menu();}});window.addEventListener('pagehide',()=>{clearInput();checkpoint();audio.stop();});window.addEventListener('science-art-ready',()=>dirty=true);window.addEventListener('science-clear-input',clearInput);window.addEventListener('resize',resize);new ResizeObserver(resize).observe(canvas);
dialogs.forEach(d=>d.addEventListener('cancel',e=>{e.preventDefault();if(d.id==='homeDialog'&&!g.running)return;if(d.id==='labDialog')leaveLab();else close(d.id);}));document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>close(b.dataset.close));
$('overlayPrimary').onclick=()=>launch(A.resumeIndex(profile));$('homeMap').onclick=missionMap;$('mapBtn').onclick=missionMap;$('menuBtn').onclick=menu;$('notebookBtn').onclick=()=>notebook();$('retryBtn').onclick=()=>{
 if(window.confirm('Restart this laboratory? Its current bench work and position will reset. Your notebook and unlocked missions stay saved.'))launch(profile.current,true);
};
$('storyContinue').onclick=()=>{if(g.ending){g.ending=false;if(profile.current<A.missions.length-1)launch(profile.current+1);else{close('storyDialog');missionMap();}}else close('storyDialog');};
for(const channel of ['music','effects']){const el=$(channel+'Volume'),out=$(channel+'Output');el.value=profile.settings[channel]*100;out.textContent=el.value+'%';el.oninput=()=>{profile.settings[channel]=Number(el.value)/100;out.textContent=el.value+'%';audio.unlock();audio.stop();checkpoint();};}
$('reducedMotion').checked=profile.settings.reduced;document.body.classList.toggle('reduce-motion',profile.settings.reduced);$('reducedMotion').onchange=()=>{profile.settings.reduced=$('reducedMotion').checked;document.body.classList.toggle('reduce-motion',profile.settings.reduced);checkpoint();};
$('homeProgress').textContent=`${Object.values(profile.completed).filter(Boolean).length}/${A.missions.length} missions restored · ${Object.values(profile.discoveries).reduce((n,a)=>n+a.length,0)}/${A.missions.length*3} discoveries`;
const card=A.returnCard(profile);
if(card){
 $('returnDetail').hidden=false;
 $('returnDetail').textContent=card.title+' / '+card.detail;
}
const resumeMission=A.resumeIndex(profile),saved=profile.checkpoints[A.missions[resumeMission].id];
if(saved?.active>=0&&!saved.labs[saved.active].applied){
 $('overlayPrimary').textContent='Resume: '+A.task(resumeMission,saved.active).title;
}else if(resumeMission!==profile.current&&A.missions[resumeMission].grade!==A.missions[profile.current].grade){
 $('overlayPrimary').textContent='Continue to Grade '+A.missions[resumeMission].grade;
}else if(saved?.started||card){
 $('overlayPrimary').textContent='Continue: '+A.missions[resumeMission].title;
}else{
 $('overlayPrimary').textContent='Begin adventure';
}
if(card && new URLSearchParams(location.search).get('resume')==='1')$('overlayPrimary').textContent='Continue '+(saved?.active>=0&&!saved.labs[saved.active].applied?A.task(resumeMission,saved.active).title:card.title);
art?.load();resize();open('homeDialog');requestAnimationFrame(loop);
})();
