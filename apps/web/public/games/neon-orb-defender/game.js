(() => {
 'use strict';
 const $=id=>document.getElementById(id),canvas=$('gameCanvas'),ctx=canvas?.getContext('2d');if(!canvas||!ctx)return;
 const rules=window.OrbLevels,levels=rules.levels,GAME_SLUG='neon-orb-defender';
 const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
 const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{}};
 const volume=(n,f)=>typeof n==='number'&&Number.isFinite(n)?Math.max(0,Math.min(1,n)):f;
 const savedPrefs=read(rules.PREFS_KEY,{}),prefs={muted:savedPrefs?.muted===true,musicVolume:volume(savedPrefs?.musicVolume,.55),effectsVolume:volume(savedPrefs?.effectsVolume,.8),autoFire:savedPrefs?.autoFire!==false};
 let progress=rules.progress(read(rules.SAVE_KEY,null)),best=Number.isFinite(Number(read(rules.BEST_KEY,0)))?Math.max(0,Math.min(99999999,Number(read(rules.BEST_KEY,0)))):0,platformPaused=false,platformMuted=false,pendingNext=false,viewW=0,viewH=0,last=performance.now(),accumulator=0,lastPost=-Infinity,resizeQueued=false;
 const engine=window.OrbEngine.create(levels),state=engine.state,audio=window.OrbAudio.create(window,window.OrbMusic);
 const renderer=window.OrbRenderer.create(ctx,engine,{reducedMotion:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false});
 let revision=null,lastSaved=-1,settled=false,saveBlocked=false;
 try{revision=localStorage.getItem(rules.SAVE_KEY);}catch{}
 function persist(checkpoint){
  if(saveBlocked)return;
  try{
   if(localStorage.getItem(rules.SAVE_KEY)!==revision)throw Error('stale');
   const next=JSON.stringify({...progress,checkpoint});
   localStorage.setItem(rules.SAVE_KEY,next);revision=next;
   lastSaved=state.levelTime;
   $('saveStatus').textContent='Saved on this device · '+progress.stars.reduce((a,b)=>a+b,0)+'/75 stars';
  }catch{
   saveBlocked=true;
   $('saveStatus').textContent='Saving stopped. Check browser storage or reopen the latest tab before playing further.';
  }
 }
 function checkpoint(){
  if(state.started&&!state.failed&&!state.mission.complete)persist(engine.snapshot());
 }
 function bankFinish(){
  if(settled)return;
  settled=true;
  progress=rules.record(progress,state.levelIndex,state.score,state.player.health,engine.level().orb?state.orb.health:100,state.revives);
  const final=state.levelIndex===levels.length-1;
  persist({version:1,kind:final?'replay':'next',index:final?state.levelIndex:state.levelIndex+1,score:final?0:state.score});
 }
 function reopen(){
  const point=rules.destination(read(rules.SAVE_KEY,null));
  if(!point){showOverlay('Neon Orb: Base Defence',levels[0].mission,'Start Defence');return;}
  prepare(point.index,point.score||0);
  $('saveStatus').textContent='On this device · '+point.stars+'/75 stars';
  if(point.kind==='resume'){
   engine.restore(point);state.autoFire=prefs.autoFire;updateHUD();
   showOverlay('Resume '+engine.level().name,'Wave '+state.wave+' of 3 · '+Math.floor(state.levelTime)+'s · '+state.score+' points · '+Math.ceil(state.player.health)+' health. The arena is paused until you continue.','Resume mission');
  }else{
   showOverlay(engine.level().name,engine.level().mission,point.kind==='retry'?'Retry Mission':point.kind==='replay'?'Replay finale':'Start Mission');
  }
 }
 const held=new Map(),keyboard=new Set();
 const pad={};
 function releasePad(){
  Object.assign(pad,{x:0,y:0,ax:0,ay:0,lock:false,trigger:false,fire:false,armed:false});
  state.player.sighting=false;
 }
 function resetInput(){releasePad();keyboard.clear();for(const[id,o]of held){try{if(o.button.hasPointerCapture?.(id))o.button.releasePointerCapture(id);}catch{}}held.clear();state.keys={};state.player.vx=0;}
 function syncKeys(){const keys={};for(const key of keyboard)keys[key]=true;for(const o of held.values())keys[o.key]=true;if(!keyboard.size&&!held.size){
   if(!pad.lock){
    if(pad.x<-.1)keys.left=true;
    if(pad.x>.1)keys.right=true;
   }
   if(pad.armed&&(pad.fire||pad.trigger))keys.shoot=true;
   const x=pad.ax,y=pad.ay;
   // A radial dead zone preserves shallow angles. Sensitivity changes the
   // required deflection, never the direction or damage of a shot.
   if(Math.hypot(x,y)>[.55,.36,.24][pad.speed??1])keys.aim=Math.atan2(y,x);
  }
  state.player.sighting=Number.isFinite(keys.aim);
  state.keys=keys;}
 function active(){return state.started&&!state.paused&&!state.failed&&!state.won&&!state.mission.complete&&!platformPaused&&!document.hidden;}
 function configureAudio(){audio.configure({...prefs,muted:prefs.muted||platformMuted});$('muteBtn').textContent=prefs.muted||platformMuted?'Sound Off':'Sound On';$('muteBtn').setAttribute('aria-pressed',String(prefs.muted||platformMuted));$('muteBtn').disabled=platformMuted;}
 function settings(){ $('autoFire').checked=prefs.autoFire;$('musicVolume').value=String(Math.round(prefs.musicVolume*100));$('effectsVolume').value=String(Math.round(prefs.effectsVolume*100));$('musicValue').textContent=Math.round(prefs.musicVolume*100)+'%';$('effectsValue').textContent=Math.round(prefs.effectsVolume*100)+'%';$('trackName').textContent=audio.track?.title||'Original Fort Nova soundtrack';configureAudio();}
 function updateMap(){const select=$('missionSelect');select.replaceChildren();for(let i=0;i<levels.length;i++){const option=document.createElement('option');option.value=String(i);option.disabled=i>=progress.unlocked;option.textContent=`${i+1}. ${levels[i].name} · ${i>=progress.unlocked?'Locked':progress.stars[i]?'★'.repeat(progress.stars[i]):'Ready'}`;select.append(option);}select.value=String(state.levelIndex);}
 function showOverlay(title,text,button='Continue'){$('overlayTitle').textContent=title;$('overlayText').textContent=text;$('startBtn').textContent=button;$('overlay').hidden=false;$('missionBrief').textContent=engine.level().objective+' '+engine.level().bossTip;updateMap();settings();$('startBtn').focus?.({preventScroll:true});}
 function hideOverlay(){$('overlay').hidden=true;canvas.focus?.({preventScroll:true});}
 function postScore(mode='live'){
  const payload={gameSlug:GAME_SLUG,slug:GAME_SLUG,legacyGameSlug:'neon-orb-base-defence',score:Math.floor(state.score),best:Math.max(best,Math.floor(state.score)),level:state.levelIndex+1,wave:state.wave,mode};
  try{const origin=window.location.origin;window.parent?.postMessage({type:'GG_SCORE',...payload},origin);window.parent?.postMessage({type:'gg:score',...payload},origin);}catch{}
  if(mode!=='live'){try{window.GG?.submitScore?.(payload.score,{gameSlug:GAME_SLUG});window.GG?.endRound?.(payload);}catch{}}
 }
 function updateHUD(){const put=(id,value)=>{const el=$(id),text=String(value);if(el.textContent!==text)el.textContent=text;};
  put('missionText',`${state.levelIndex+1}. ${engine.level().name} · ${engine.level().chapter}`);put('scoreValue',Math.floor(state.score));put('levelValue',`${state.levelIndex+1}/25`);put('healthValue',Math.ceil(state.player.health));put('livesValue',state.player.reserves);put('armorValue',Math.ceil(state.player.armor));put('orbValue',engine.level().orb?Math.ceil(state.orb.health):'—');put('weaponValue',state.player.weapon);put('killsValue',state.mission.kills);put('combatStatus',engine.goalText());
  const l=engine.level(),m=state.mission,parts=[Math.min(1,state.levelTime/l.minDuration)];if(l.kills)parts.push(Math.min(1,m.kills/l.kills));if(l.rescue)parts.push(Math.min(1,m.rescued/l.rescue));for(const[k,n]of Object.entries(l.collect||{}))parts.push(Math.min(1,(m.collected[k]||0)/n));if(l.boss)parts.push(state.boss?1-state.boss.health/state.boss.maxHealth:state.bossDefeated?1:0);const percent=Math.round(parts.reduce((a,b)=>a+b,0)/parts.length*100);
  put('dashLabel',state.player.dashCd>0?state.player.dashCd.toFixed(1)+'s':'Dash');
  $('dashBtn').setAttribute('aria-label',state.player.dashCd>0?'Dash recharging':'Dash ready');
  put('missionProgressText',percent+'%');$('missionFill').style.width=percent+'%';put('shieldText',state.player.shield>0?state.player.shield.toFixed(1)+'s':'OFF');$('shieldFill').style.width=state.player.shield/9*100+'%';put('empText',state.player.empCd>0?state.player.empCd.toFixed(1)+'s':'READY');$('empFill').style.width=(1-state.player.empCd/8)*100+'%';put('pauseBtn',state.paused?'Paused / Menu':'Pause / Menu');
 }
 function prepare(index,score=0){settled=false;lastSaved=-1;resetInput();audio.pause();engine.reset(index,{score});state.autoFire=prefs.autoFire;pendingNext=false;renderer.select(engine.level());audio.selectLevel(index+1);accumulator=0;last=performance.now();updateHUD();}
 function selectMission(index){if(!Number.isInteger(index)||index<0||index>=progress.unlocked||index>=25)return false;prepare(index);showOverlay(engine.level().name,engine.level().mission,'Start Mission');return true;}
 function begin(){if(platformPaused||document.hidden)return false;audio.unlock();engine.start();engine.pause(false);resetInput();checkpoint();hideOverlay();audio.playLevel(state.levelIndex+1);last=performance.now();accumulator=0;updateHUD();return true;}
 function pause(message='Your mission, projectiles and power-ups are paused. Continue when ready.'){
  if(!state.started||state.failed||state.won)return;engine.pause(true);resetInput();checkpoint();audio.pause();accumulator=0;last=performance.now();showOverlay('Paused',message);updateHUD();
 }
 function resume(){if(platformPaused||document.hidden)return;resetInput();engine.pause(false);audio.unlock();audio.playLevel(state.levelIndex+1);hideOverlay();last=performance.now();accumulator=0;updateHUD();}
 function startFromPanel(){if(platformPaused||document.hidden)return;if(pendingNext){prepare(state.levelIndex+1,state.score);begin();}else if(state.failed){prepare(state.levelIndex,state.levelStartScore);begin();}else if(state.won){prepare(0);begin();}else if(state.started&&state.paused)resume();else begin();}
 function restart(){prepare(state.levelIndex,state.levelStartScore);if(!begin())showOverlay(engine.level().name,engine.level().mission,'Start Mission');}
 function recordBest(){
  const previous=Number(read(rules.BEST_KEY,0));
  best=Math.max(best,Number.isFinite(previous)?previous:0,Math.floor(state.score));
  write(rules.BEST_KEY,best);
 }
 function events(){
  if(state.mission.complete)bankFinish();
  else if(active()&&state.levelTime-lastSaved>=2)checkpoint();
  for(const event of engine.drain()){
  if(event.kind==='sfx'){if(active()||event.name==='level')audio.effect(event.name);}
  if(event.kind==='failed'){persist({version:1,kind:'retry',index:state.levelIndex,score:state.levelStartScore});resetInput();audio.pause();recordBest();audio.effect('gameover');postScore('game_over');showOverlay('Mission Failed',`${event.reason}\nScore: ${Math.floor(state.score)} · Best: ${best}\nRetry this mission. Your unlocked missions and stars are safe.`,'Retry Mission');}
  if(event.kind==='complete'){resetInput();audio.pause();bankFinish();recordBest();postScore(state.levelIndex===24?'game_won':'level_complete');pendingNext=state.levelIndex<24;state.won=!pendingNext;
   showOverlay(pendingNext?'Mission Complete':'Fort Nova Restored!',`${pendingNext?'The next mission is unlocked.':'The Prime core has fallen. Friendly AI are free and the Neon Orb network is stable.'}\nScore: ${Math.floor(state.score)} · ${'★'.repeat(event.stars)}\nBest mission stars: ${'★'.repeat(progress.stars[state.levelIndex])}`,pendingNext?'Next Mission':'Play Again');
  }
 }}
 function resize(){const r=canvas.getBoundingClientRect(),w=Math.max(1,Math.floor(r.width)),h=Math.max(1,Math.floor(r.height));if(w===viewW&&h===viewH)return;if(state.started)pause('Screen changed. Your mission and health are safe. Continue when ready.');resetInput();viewW=w;viewH=h;const dpr=Math.max(.5,Math.min(2,window.devicePixelRatio||1,Math.sqrt(3000000/(w*h))));canvas.width=Math.floor(w*dpr);canvas.height=Math.floor(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);engine.resize(w,h);accumulator=0;last=performance.now();updateHUD();}
 function queueResize(){if(resizeQueued)return;resizeQueued=true;requestAnimationFrame(()=>{resizeQueued=false;resize();});}
 function hold(id,key,action){const button=$(id);button.addEventListener('pointerdown',e=>{if(!active()||e.button!==0||held.has(e.pointerId))return;e.preventDefault();held.set(e.pointerId,{key,button});syncKeys();try{button.setPointerCapture(e.pointerId);}catch{}audio.unlock();action?.();},{passive:false});const release=e=>{const record=held.get(e.pointerId);if(record?.button!==button)return;held.delete(e.pointerId);syncKeys();try{if(button.hasPointerCapture?.(e.pointerId))button.releasePointerCapture(e.pointerId);}catch{}};for(const type of['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,release);}
 hold('leftBtn','left');hold('rightBtn','right');hold('jumpBtn','up',engine.jump);hold('shootBtn','shoot');hold('upFireBtn','upFire');hold('dashBtn','dash',engine.dash);hold('empBtn','emp',engine.emp);
 const keyMap={arrowleft:'left',a:'left',arrowright:'right',d:'right',arrowup:'up',w:'up',' ':'up',f:'shoot',q:'upFire',r:'upFire'};
 window.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName)||e.target?.isContentEditable)return;const key=e.key.toLowerCase();if(e.target?.tagName==='BUTTON'&&[' ','enter'].includes(key))return;if(keyMap[key]||['p','escape','shift','e'].includes(key))e.preventDefault();if(key==='p'||key==='escape'){if(!e.repeat){if(state.paused&&key==='p')resume();else pause();}return;}if(!active())return;const mapped=keyMap[key];if(mapped){keyboard.add(mapped);syncKeys();}if(!e.repeat){if(mapped==='up')engine.jump();if(key==='shift')engine.dash();if(key==='e')engine.emp();}});
 window.addEventListener('keyup',e=>{const key=keyMap[e.key.toLowerCase()];if(key){keyboard.delete(key);syncKeys();}});
 $('startBtn').addEventListener('click',startFromPanel);$('restartBtn').addEventListener('click',restart);$('pauseBtn').addEventListener('click',()=>state.paused?resume():pause());
 $('howBtn').addEventListener('click',()=>{pause();showOverlay('How to Play','Steer with the movement buttons, jump or double-jump to dodge, and dash through a hostile bolt to earn 75 points and two seconds of shield once per dash. Auto-fire tracks nearby enemies; hold Fire for a forward shot or Up Fire for an upward shot. Hold Jump + Fire to shoot upward too.\n\nRescue green-marked friendly AI. Collect mission supplies, shields, health, weapons and repairs. EMP freezes attackers and clears hostile projectiles. Amber aiming lines warn before enemy shots. Each mission has three escalating waves and a boss. Move after an aiming line locks; jump volleys and dodge mortar landings. Manual Fire deals more damage than aim assist. Armour absorbs part of incoming damage. A winged heart grants one reserve life; using it limits this run to one star.','Continue');});
 $('missionSelect').addEventListener('change',()=>selectMission(Number($('missionSelect').value)));
 $('muteBtn').addEventListener('click',()=>{prefs.muted=!prefs.muted;write(rules.PREFS_KEY,prefs);configureAudio();if(active())audio.playLevel(state.levelIndex+1);});
 $('autoFire').addEventListener('change',()=>{prefs.autoFire=$('autoFire').checked;state.autoFire=prefs.autoFire;write(rules.PREFS_KEY,prefs);});
 for(const[id,key]of[['musicVolume','musicVolume'],['effectsVolume','effectsVolume']])$(id).addEventListener('input',()=>{prefs[key]=volume(Number($(id).value)/100,prefs[key]);write(rules.PREFS_KEY,prefs);settings();if(active())audio.playLevel(state.levelIndex+1);});
 $('chatBtn').addEventListener('click',()=>{pause();try{window.GG?.openOverlay?.();}catch{}});
 window.addEventListener('message',e=>{if(e.origin!==window.location.origin||!e.data||typeof e.data!=='object')return;const{type,payload}=e.data;if(type==='GG_PAUSE'){platformPaused=!!payload?.paused;if(platformPaused)pause();resetInput();}if(type==='GG_MUTE'){platformMuted=!!payload?.muted;configureAudio();if(active())audio.playLevel(state.levelIndex+1);}if(type==='GG_RESTART')restart();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();audio.pause();resetInput();}accumulator=0;last=performance.now();});for(const name of['blur','pagehide'])window.addEventListener(name,()=>{pause();audio.pause();resetInput();});
 for(const name of['resize','orientationchange'])window.addEventListener(name,queueResize,{passive:true});window.visualViewport?.addEventListener('resize',queueResize,{passive:true});if(typeof ResizeObserver!=='undefined')new ResizeObserver(queueResize).observe(canvas.parentElement);
 // The briefing uses the same articulated sprite as play, without advancing the simulation.
 const pilot=$('pilot')?.getContext?.('2d'),quiet=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 let lastPortrait=-Infinity,portraitLoaded=false;
 function portrait(t){
  if(!pilot||$('overlay').hidden||document.hidden||t-lastPortrait<50||(quiet&&portraitLoaded))return;
  lastPortrait=t;
  const phase=quiet?0:t/1000;
  pilot.clearRect(0,0,288,228);
  portraitLoaded=window.OrbHero.draw(pilot,{x:51,y:48,w:100,h:312,onGround:true,facing:1,vx:0,vy:0,
    anim:phase,stepPhase:quiet?0:phase*6,landT:0,fireCd:1,aimAngle:-.14,weapon:'Blaster'},quiet);
 }
 const controller=window.MovementPad?.({
  storageKey:'wga_orb_controller_v1',activePlay:active,
  menu:()=>$('overlay').hidden?null:$('overlay'),
  selectable:()=>!$('overlay').hidden,
  preferred:()=>$('startBtn'),allowed:b=>b.id!=='chatBtn'&&b.id!=='restartBtn',
  back:(_,key)=>{if(key==='start'||(key==='east'&&state.paused))startFromPanel();},
  setPaused:()=>pause(),release:releasePad,
  south:'Jump / double jump',north:'EMP',west:'Hold to fire',east:'Dash',
  instructions:'Aim with the right stick and hold RT / R2 or X to fire. On any pad hold LB / L1 to stand and aim with the left stick. Quick picks up smaller tilts. Switch off auto-fire for manual shots only.',
  aim(ax,ay,lock,trigger,speed){Object.assign(pad,{ax,ay,lock,trigger,speed});},
  move(x,y){pad.x=x;pad.y=y;},
  fire(down){
   if(!active())return;
   pad.fire=down;
   if(!down&&!pad.trigger)pad.armed=true;
   syncKeys();
  },
  jump:engine.jump,dash:engine.dash,openMap:engine.emp
 });
 function sight(){
  if(!active()||!state.player.sighting)return;
  const p=state.player,a=state.keys.aim;
  const x=p.x+p.w*.5,y=p.y+p.h*.4,dx=Math.cos(a),dy=Math.sin(a);
  // Keep the sight on the canvas even at the edge of a narrow phone.
  const reach=Math.min(Math.max(44,Math.min(130,viewW*.17)),
   (dx<0?x-10:viewW-x-10)/Math.max(.001,Math.abs(dx)),
   (dy<0?y-10:viewH-y-10)/Math.max(.001,Math.abs(dy)));
  ctx.save();
  ctx.translate(x,y);ctx.rotate(a);
  ctx.strokeStyle='#83fcff';ctx.lineWidth=2;ctx.shadowColor='#031634';ctx.shadowBlur=4;
  ctx.beginPath();
  for(let x=p.w*.6;x<reach-12;x+=10){ctx.moveTo(x,0);ctx.lineTo(x+4,0);}
  ctx.stroke();
  ctx.translate(reach,0);ctx.beginPath();
  ctx.arc(0,0,7,0,2*Math.PI);ctx.stroke();
  ctx.fillStyle='#fff';ctx.fillRect(-2,-2,4,4);ctx.restore();
 }
 function loop(t){controller?.poll();const dt=Math.min(.1,Math.max(0,(t-last)/1000));last=t;if(state.started&&!state.paused&&!platformPaused&&!document.hidden){accumulator+=dt;while(accumulator>=1/120){accumulator-=1/120;engine.step(1/120);events();if(!state.started||state.paused){accumulator=0;break;}}}else accumulator=0;renderer.draw();sight();portrait(t);updateHUD();if(active()&&t-lastPost>500){lastPost=t;postScore();}requestAnimationFrame(loop);}
 resize();prepare(0);settings();reopen();try{window.GG?.setSlug?.(GAME_SLUG);}catch{}requestAnimationFrame(loop);
})();
