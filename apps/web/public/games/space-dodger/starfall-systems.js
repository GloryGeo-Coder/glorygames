/* Shared campaign rules and controls for the 3D renderer and compatibility renderer. */
(() => {
  'use strict';
  const KEY='wga_starfall_campaign_v4';
  const levels=[
    {name:'Echoes of Asterion',zone:'Lost Survey Fleet',mission:'Rescue four escape pods and recover the fleet’s navigation cores.',tip:'Nova: The route home is open, but the survey fleet is missing. Green pods carry survivors. Bring them back.',duration:78,cores:10,kills:12,rescues:4,asteroidRate:1.05,enemyRate:1.8,speed:34,hue:'#62ffba',enemyTypes:['scout','darter'],boss:null,music:[196,294,392,494],environment:'wreckage'},
    {name:'Ion Tempest',zone:'The Sapphire Storm',mission:'Cross the ion storm, collect twelve cores and survive the charged lanes.',tip:'Nova: A red lane is charging. Leave it before the pulse. Your shield can absorb a mistake; your hull cannot absorb many.',duration:85,cores:12,kills:14,storm:true,asteroidRate:1.1,enemyRate:1.65,speed:36,hue:'#71a9ff',enemyTypes:['scout','shield','darter'],boss:null,music:[174,261,349,440],environment:'ion'},
    {name:'Relay Breaker',zone:'Silent Array',mission:'Destroy four command relays and disable the defence drones.',tip:'Nova: The red relay cores are stationary ahead. Line up your weapons, break the array, then clear the drones.',duration:90,cores:10,kills:16,relays:4,asteroidRate:1.15,enemyRate:1.6,speed:36,hue:'#ff668d',enemyTypes:['turret','shield','scout'],boss:null,music:[164,246,329,392],environment:'relay'},
    {name:'Ark of the Dawn',zone:'Refugee Passage',mission:'Escort the Dawn Ark with at least 20% integrity while clearing sixteen raiders.',tip:'Nova: The Ark carries the people you rescued. Raiders are targeting its engines. Destroy them before they cross our defensive line.',duration:92,cores:10,kills:16,escort:true,asteroidRate:1.2,enemyRate:1.6,speed:35,hue:'#ffd988',enemyTypes:['darter','heavy','scout'],boss:null,music:[196,247,330,494],environment:'ark'},
    {name:'Singularity Crossing',zone:'Event Horizon',mission:'Pass through five navigation gates and gather rift cores in the gravity current.',tip:'Nova: The current will pull sideways. Use the gold gates to plot a safe crossing. Boost changes your handling; keep an exit in view.',duration:100,cores:12,kills:18,gates:5,gravity:true,asteroidRate:1.05,enemyRate:1.6,speed:38,hue:'#bd85ff',enemyTypes:['mine','darter','shield'],boss:null,music:[146,220,294,440],environment:'rift'},
    {name:'Heart of Starfall',zone:'The Sovereign Citadel',mission:'Break the Starfall Sovereign and guide the Dawn Ark home.',tip:'Nova: The Sovereign is powering the remnant fleet. Watch the shield warning and fire while its core is exposed. Clear its last defence and bring everyone home.',duration:130,cores:14,kills:24,asteroidRate:1.05,enemyRate:1.45,speed:40,hue:'#42e8ff',enemyTypes:['scout','heavy','shield','turret'],boss:{name:'Starfall Sovereign',hp:520,at:45,color:'#ff315a'},music:[164,220,329,440,659],environment:'citadel'}
  ].map(Object.freeze);
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,Number(n)||0));
  const range=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;
  const integer=(v,a,b)=>Number.isInteger(v)&&range(v,a,b);
  const counts=['cores','kills','combo','rescues','relays','gates','plasma','scoops'];
  const timers=['elapsed','doubleLaser','slowMo','magnet','boostEnergy','escortHull','fireCooldown'];
  function destination(data,total=18){
    if(!integer(data?.unlocked,1,total))return null;
    const p=data.checkpoint;
    const medals=Object.entries(data.best||{}).filter(([k,b])=>integer(+k,0,data.unlocked-1)&&integer(b?.medal,1,3)&&range(b.score,0,999999999)).length;
    if(p&&integer(p.level,0,data.unlocked-1)&&range(p.score,0,999999999)&&range(p.hull,.00001,100)&&range(p.shield,0,100)&&integer(p.lives,1,3)){
      const f=p.flight;
      if(f&&f.version===1&&counts.every(k=>integer(f[k],0,9999999))&&timers.every(k=>range(f[k],0,9999999))&&
        range(f.x,0,1)&&range(f.y,0,1)&&range(f.startScore,0,p.score)&&range(f.bossHP,0,10000)&&
        range(f.bossAge,0,9999999)&&typeof f.bossDefeated==='boolean'&&!(f.bossHP&&f.bossDefeated)&&
        f.boostEnergy<=100&&f.escortHull<=100&&f.plasma<=3){
        return {...p,kind:'resume',medals};
      }
      if(!f)return {...p,kind:['retry','replay'].includes(p.kind)?p.kind:'entry',medals};
    }
    if(!medals&&data.unlocked===1)return null;
    return {level:data.unlocked-1,score:0,hull:100,shield:0,lives:3,kind:medals===total?'replay':'entry',medals};
  }
  function createCampaign(storage,total=18){
    const data={unlocked:1,last:0,best:{},checkpoint:null};
    let previous=null,blocked=false;
    try{
      previous=storage?.getItem(KEY);
      const p=JSON.parse(previous||'null');
      if(p){
        data.unlocked=Math.floor(clamp(p.unlocked,1,total));
        for(let i=0;i<total;i++){const b=p.best?.[i];if(b&&Number.isFinite(b.score)&&integer(b.medal,1,3))data.best[i]={score:clamp(b.score,0,999999999),medal:b.medal};}
        const dest=destination(p,total);
        if(dest){data.last=dest.level;data.checkpoint=dest;}
      }
    }catch{}
    function save(){
      try{
        if(blocked||!storage||storage.getItem(KEY)!==previous)throw Error('storage unavailable or another tab advanced');
        const next=JSON.stringify(data);storage.setItem(KEY,next);previous=next;
      }catch{blocked=true;}
    }
    function enter(index,run,kind='entry',flight){
      data.last=index;data.checkpoint={level:index,score:run.score,hull:run.hull,shield:run.shield,lives:run.lives,kind,flight};save();
    }
    function capture(run,startScore,x,y,bossHP,bossAge){
      const flight={version:1,startScore,x:clamp(x,0,1),y:clamp(y,0,1),bossHP,bossAge,bossDefeated:!!run.bossDefeated};
      for(const k of [...counts,...timers])flight[k]=run[k]??0;
      enter(run.levelIndex,run,'resume',flight);
    }
    function restore(run,p){
      for(const k of ['score','hull','shield','lives'])run[k]=p[k];
      if(!p.flight)return;
      for(const k of [...counts,...timers,'bossDefeated'])run[k]=p.flight[k];
      run.invulnerable=2;
    }
    function complete(index,run){
      const medal=run.hull>=75&&run.elapsed<=180?3:run.hull>=40?2:1;
      const old=data.best[index];data.best[index]={score:Math.max(old?.score||0,Math.floor(run.score)),medal:Math.max(old?.medal||0,medal)};
      data.unlocked=Math.max(data.unlocked,Math.min(total,index+2));data.last=Math.min(total-1,index+1);
      if(index===total-1)enter(index,{score:0,hull:100,shield:0,lives:3},'replay');
      else save();
      return medal;
    }
    return {data,enter,capture,restore,complete,save,get blocked(){return blocked;}};
  }
  // Boost opens a wider collection corridor. Every third boosted core repairs shields.
  function scoop(run){
    if(!run.input.boost||run.boostEnergy<=4)return '';
    run.scoops=(run.scoops||0)+1;
    if(run.scoops%3)return 'TRACTOR '+run.scoops%3+'/3';
    run.shield=Math.min(100,run.shield+15);return 'TRACTOR 3/3 · SHIELD +15';
  }
  function goals(level,run){return (run.rescues||0)>=(level.rescues||0)&&(run.relays||0)>=(level.relays||0)&&(run.gates||0)>=(level.gates||0)&&(!level.escort||(run.escortHull??100)>=20);}
  function complete(level,run,bossDefeated=false){
    if(level.boss)return bossDefeated&&goals(level,run);
    const full=run.cores>=level.cores&&run.kills>=level.kills&&run.elapsed>=Math.min(level.duration,45);
    const recovered=run.elapsed>=level.duration&&run.cores>=Math.ceil(level.cores*.65)&&run.kills>=Math.ceil(level.kills*.65);
    return (full||recovered)&&goals(level,run);
  }
  function objective(level,run){return `${run.cores}/${level.cores} cores · ${run.kills}/${level.kills} targets${level.rescues?` · ${run.rescues||0}/${level.rescues} rescued`:''}${level.relays?` · ${run.relays||0}/${level.relays} relays`:''}${level.gates?` · ${run.gates||0}/${level.gates} gates`:''}${level.escort?` · Ark ${Math.round(run.escortHull??100)}%`:''} · ${Math.max(0,Math.ceil(level.duration-run.elapsed))}s`;}
  function resetMission(run){Object.assign(run,{scoops:0,rescues:0,relays:0,gates:0,escortHull:100,invulnerable:0,bossDefeated:false,stormTime:0,stormLane:-1,stormHit:false});}
  function quality(win){const compact=win.innerWidth<760||win.matchMedia?.('(pointer:coarse)').matches;return {compact,pixelRatio:compact?1.25:1.65,stars:compact?100:180,particles:compact?180:420,reducedMotion:!!win.matchMedia?.('(prefers-reduced-motion:reduce)').matches};}
  function bindInput({window:win,document:doc,canvas,getState,ensureAudio,onPause,onMute,onPlasma,onPointer}){
    const keys=new Set(),held=new Set();let pointer=null;
    const pad={x:0,y:0,fire:false,boost:false};
    function sync(){const run=getState();const has=(...xs)=>xs.some(x=>keys.has(x)||held.has(x));
      run.input.x=Number(has('ArrowRight','KeyD','right'))-Number(has('ArrowLeft','KeyA','left'))||pad.x;
      run.input.y=Number(has('ArrowUp','KeyW','up'))-Number(has('ArrowDown','KeyS','down'))||pad.y;
      run.input.fire=pad.fire||has('Space','fire','pointer')||!!doc.getElementById('autoFire')?.checked;
      run.input.boost=pad.boost||has('ShiftLeft','ShiftRight','boost');}
    function clear(){keys.clear();held.clear();pointer=null;Object.assign(pad,{x:0,y:0,fire:false,boost:false});Object.assign(getState().input,pad);}
    win.addEventListener('keydown',e=>{
      if(['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName))return;
      if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight'].includes(e.code))e.preventDefault();
      if(!e.repeat){if(e.code==='KeyP'||e.code==='Escape')onPause();if(e.code==='KeyM')onMute();if(e.code==='KeyE')onPlasma();}
      keys.add(e.code);sync();
    });win.addEventListener('keyup',e=>{keys.delete(e.code);sync();});
    for(const button of doc.querySelectorAll('#mobileControls [data-dir],#fireBtn,#boostBtn')){
      const key=button.dataset.dir||(button.id==='fireBtn'?'fire':'boost');
      button.addEventListener('pointerdown',e=>{e.preventDefault();ensureAudio();button.setPointerCapture?.(e.pointerId);held.add(key);sync();});
      for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,()=>{held.delete(key);sync();});
    }
    canvas.addEventListener('pointerdown',e=>{if(getState().status!=='playing')return;ensureAudio();pointer=e.pointerId;canvas.setPointerCapture?.(e.pointerId);held.add('pointer');sync();onPointer(e);});
    canvas.addEventListener('pointermove',e=>{if(pointer===e.pointerId&&getState().status==='playing')onPointer(e);});
    const release=e=>{if(pointer===e.pointerId){pointer=null;held.delete('pointer');sync();}};
    canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);
    win.addEventListener('blur',()=>{clear();onPause(true);});doc.addEventListener('visibilitychange',()=>{if(doc.hidden){clear();onPause(true);}});
    return {clear,sync,keys,held,pad};
  }
  const api=Object.freeze({KEY,levels,destination,createCampaign,scoop,complete,goals,objective,resetMission,quality,bindInput});
  if(typeof window!=='undefined')window.StarfallSystems=api;
  if(typeof module==='object'&&module.exports)module.exports=api;
})();
