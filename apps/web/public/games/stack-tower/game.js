(() => {
  'use strict';

  const canvas = document.getElementById('c');
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!canvas || !ctx) return;
  const skyMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');

  const $ = (id) => document.getElementById(id);
  const elHeight = $('height');
  const elScore = $('score');
  const elCombo = $('combo');
  const elBest = $('best');
  const elFocusFill = $('focusFill');
  const elFocusLabel = $('focusLabel');
  const elPrecisionFill = $('precisionFill');
  const elPrecisionLabel = $('precisionLabel');
  const elTitle = $('ggTitle');
  const elSub = $('ggSub');

  const panel = $('panel');
  const panelTitle = $('panelTitle');
  const panelText = $('panelText');
  const btnStart = $('btnStart');
  const btnOverlay = $('btnOverlay');
  const btnPause = $('btnPause');
  const btnDrop = $('btnDrop');
  const btnSubmit = $('btnSubmit');
  const btnRestart = $('btnRestart');
  const btnMute = $('btnMute');
  const btnMusic = $('btnMusic'), btnRepair = $('btnRepair');
  const skyline = window.StackSkyline;
  const challenges = window.StackChallenges;
  const modeSelect = $('modeSelect'), styleSelect = $('styleSelect'), setup = $('setup');
  const timedSelect = $('timedSelect'), timedPicker = $('timedPicker');
  let localStore = null; try { localStore = window.localStorage; } catch {}
  let challengeProfile = challenges.load(localStore);
  let selectedMode = 'endless';
  let selectedTimed = 'standard';
  function refreshSetup() {
    const day=challenges.utcDay(), goal=challenges.objective(selectedMode,day,selectedTimed);
    timedPicker.hidden=selectedMode!=='timed';
    timedSelect.replaceChildren(...challenges.timedObjectives.map(item=>{const o=document.createElement('option');o.value=item.id;o.textContent=item.name;return o;}));
    timedSelect.value=selectedTimed;
    $('modeDetails').textContent = selectedMode==='daily' ? `Today: ${goal.name} (${day} UTC). Build ${goal.height} floors and land ${goal.perfects} perfect drops. ${challengeProfile.dates.includes(day)?'Completed today. ':''}Resets at 00:00 UTC.` : selectedMode==='timed' ? `${goal.name}: build ${goal.height} floors and land ${goal.perfects} perfect drops within ${goal.seconds} seconds.` : 'Build as high as you can across three skyline worlds.';
    styleSelect.replaceChildren(...challenges.styles.map(style=>{const o=document.createElement('option');o.value=style.id;const unlocked=challenges.unlocked(style.id,state.best,challengeProfile);o.disabled=!unlocked;o.textContent=style.name+(unlocked?'':' · '+style.need);return o;}));
    if(!challenges.unlocked(challengeProfile.style,state.best,challengeProfile))challengeProfile.style='classic';
    styleSelect.value=challengeProfile.style;
    const next=challenges.styles.filter(x=>!challenges.unlocked(x.id,state.best,challengeProfile));
    $('styleDetails').textContent=next.length?'Unlock styles: '+next.map(x=>x.name+' — '+x.need).join(' · '):'All tower styles unlocked.';
  }
  modeSelect.onchange=()=>{selectedMode=modeSelect.value;refreshSetup();};
  timedSelect.onchange=()=>{if(challenges.timedObjectives.some(item=>item.id===timedSelect.value)){selectedTimed=timedSelect.value;refreshSetup();}};
  styleSelect.onchange=()=>{if(challenges.unlocked(styleSelect.value,state.best,challengeProfile)){challengeProfile.style=styleSelect.value;challenges.save(localStore,challengeProfile);refreshSetup();}};
  const readBest = () => { try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; } };
  const saveBest = value => { try { localStorage.setItem(BEST_KEY, String(value)); } catch {} };

  const GAME_SLUG = 'stack-tower';
  const BEST_KEY = 'wga_stack_tower_best_v2';

  let META = { title: 'Stack Tower', description: '' };
  async function loadMeta() {
    try {
      const res = await fetch('./game.json', { cache: 'no-store' });
      META = (await res.json()) || META;
      const title = META.title || 'Stack Tower';
      document.title = title;
      if (elTitle) elTitle.textContent = title;
      if (!state.running && !state.gameOver && panelTitle) panelTitle.textContent = title;
      if (elSub) elSub.textContent = 'Tap to drop • Perfect stacks charge Focus Mode';
      try { window.GG?.init?.({ title }); } catch {}
      try { window.GG?.setSlug?.(GAME_SLUG); } catch {}
    } catch {}
  }
  loadMeta();

  let CW = 360, CH = 640, DPR = 1;
  function resize() {
    const rect = canvas.getBoundingClientRect();
    DPR = Math.min(2, window.devicePixelRatio || 1);
    const oldW = CW, oldH = CH;
    CW = Math.max(1, Math.floor(rect.width || window.innerWidth));
    CH = Math.max(1, Math.floor(rect.height || window.innerHeight));
    if (state.running && oldW > 0 && CW !== oldW) {
      const scale = CW / oldW;
      // Keep the loss/spawn threshold in the same horizontal space as the tower.
      state.minWidth *= scale;
      for (const b of [...state.stack, ...state.falling, ...(state.current ? [state.current] : [])]) { b.x *= scale; b.w *= scale; }
      for (const p of [...state.particles, ...state.floaters]) p.x *= scale;
    }
    if(state.running && CH !== oldH) updateCamera();
    canvas.width = Math.floor(CW * DPR);
    canvas.height = Math.floor(CH * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (!state.running && !state.gameOver) {
      positionBase();
      spawnNextBlock();
      updateCamera(true);
    }
  }
  requestAnimationFrame(() => {
    resize();
    window.addEventListener('resize', resize, { passive: true });
  });

  const images = {};
  const assetPaths = {
    sky0: './assets/backgrounds/sunset-harbour.webp',
    sky1: './assets/backgrounds/skyline-clouds.webp',
    sky2: './assets/backgrounds/skyline-aurora.webp',
    bg1: './assets/backgrounds/bg-tower-city.png',
    bg2: './assets/backgrounds/bg-tower-city-alt.png',
    emerald: './assets/blocks/block-emerald.png',
    blue: './assets/blocks/block-blue.png',
    purple: './assets/blocks/block-purple.png',
    gold: './assets/blocks/block-gold.png',
    red: './assets/blocks/block-red.png',
    perfect: './assets/ui/perfect-badge.png',
  };
  function loadImage(key, src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => { images[key] = img; resolve(); };
      img.onerror = () => { images[key] = null; resolve(); };
      img.src = src;
    });
  }
  Promise.all(Object.entries(assetPaths).map(([k, src]) => loadImage(k, src)));

  // Audio
  let AC = null, master = null, musicTimer = null, musicStep = 0, muted = false, musicMuted = false;
  function ensureAudio() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!AC) {
      AC = new Ctx();
      master = AC.createGain();
      master.gain.value = 0.12;
      master.connect(AC.destination);
    }
    if (AC.state === 'suspended') AC.resume().catch(() => {});
    return AC;
  }
  function tone(freq, dur = 0.08, type = 'sine', gain = 0.05, delay = 0, music = false) {
    const ac = ensureAudio();
    if (!ac || (music ? musicMuted : muted)) return;
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(master || ac.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.03);
  }
  function noise(dur = 0.12, gain = 0.04) {
    const ac = ensureAudio();
    if (!ac || muted) return;
    const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = ac.createBufferSource();
    const g = ac.createGain();
    src.buffer = buf;
    g.gain.value = gain;
    src.connect(g); g.connect(master || ac.destination);
    src.start(); src.stop(ac.currentTime + dur);
  }
  function sfx(name) {
    if (name === 'start') { tone(330,.05,'triangle',.05); tone(520,.06,'triangle',.04,.05); return; }
    if (name === 'drop') { tone(320,.045,'triangle',.042); return; }
    if (name === 'land') { tone(180,.055,'triangle',.042); tone(260,.05,'sine',.03,.02); return; }
    if (name === 'perfect') { tone(620,.05,'triangle',.055); tone(930,.06,'triangle',.045,.04); tone(1240,.08,'sine',.035,.08); return; }
    if (name === 'focus') { tone(280,.07,'sawtooth',.045); tone(740,.12,'triangle',.05,.05); return; }
    if (name === 'miss') { noise(.18,.07); tone(110,.18,'sawtooth',.055); return; }
    if (name === 'gameover') { tone(220,.12,'sawtooth',.055); tone(155,.16,'sine',.045,.10); tone(105,.20,'sine',.038,.24); return; }
  }
  function musicTick() {
    if (!state.running || state.paused || musicMuted) return;
    const notes = skyline.worldForStage(state.progress.stage).notes;
    const n = notes[musicStep++ % notes.length];
    tone(n, .11, 'triangle', .010, 0, true);
    if (musicStep % 2 === 0) tone(n * 2, .06, 'sine', .007, .03, true);
  }
  function startMusic() { if (!musicTimer && !musicMuted) musicTimer = setInterval(musicTick, 250); }
  function stopMusic() { if (musicTimer) clearInterval(musicTimer); musicTimer = null; }

  // GG score bridge
  let lastLiveScore = -1, lastLiveAt = 0;
  function postScore(mode = 'live') {
    const clean = Math.max(0, Math.floor(state.score));
    const now = performance.now();
    if (mode === 'live' && clean === lastLiveScore && now - lastLiveAt < 140) return;
    if (mode === 'live' && now - lastLiveAt < 90) return;
    lastLiveScore = clean;
    lastLiveAt = now;
    const payload = {
      gameSlug: GAME_SLUG,
      slug: GAME_SLUG,
      score: clean,
      best: state.best,
      height: state.height,
      combo: state.combo,
      mode,
    };
    try { window.GG?.setSlug?.(GAME_SLUG); } catch {}
    try { window.GG?.setScore?.(clean, { gameSlug: GAME_SLUG }); } catch {}
    if (mode !== 'live') {
      try { window.GG?.submitScore?.(clean, { gameSlug: GAME_SLUG }); } catch {}
      try { window.GG?.endRound?.(payload); } catch {}
    }
    try { window.parent?.postMessage?.({ type: 'GG_SCORE', ...payload, payload }, '*'); } catch {}
    try { window.parent?.postMessage?.({ type: 'gg:score', ...payload, payload }, '*'); } catch {}
  }

  const TEXTURES = ['emerald', 'blue', 'purple', 'gold', 'red'];
  const FACE_COLORS = [
    ['#22c55e', '#12843e', '#0a5e2b'],
    ['#3b82f6', '#1e4ed8', '#17359b'],
    ['#a855f7', '#6d28d9', '#4c1d95'],
    ['#facc15', '#b77905', '#7a4b00'],
    ['#f43f5e', '#be123c', '#7f1d1d'],
  ];
  const BLOCK_H = 30;
  const BLOCK_D = 20;
  const GAP = 0;
  const MIN_W = 34;

  const state = {
    minWidth: MIN_W,
    mode: 'endless', goal: null, remaining: 0, totalPerfects: 0,
    running: false,
    paused: false,
    gameOver: false,
    height: 0,
    combo: 0,
    score: 0,
    best: readBest(),
    progress: skyline.create(),
    camY: 0,
    targetCamY: 0,
    stack: [],
    current: null,
    falling: [],
    particles: [],
    floaters: [],
    focus: 0,
    focusTimer: 0,
    precision: 0,
    shake: 0,
    bgShift: 0,
  };

  function cw() { return CW || 360; }
  function ch() { return CH || 640; }

  function positionBase() {
    const baseY = ch() * 0.80;
    const baseW = Math.min(280, Math.max(190, cw() * 0.56));
    state.stack = [{
      x: cw() * 0.5,
      y: baseY,
      w: baseW,
      h: BLOCK_H + 6,
      d: BLOCK_D + 4,
      colorIdx: 1,
      texture: 'blue',
      base: true,
    }];
  }

  function updateHUD() {
    $('worldLabel').textContent = skyline.worldForStage(state.progress.stage).name + ' · Stage ' + (state.progress.stage + 1);
    const contract = state.progress.rewarded ? 'Contract complete · +400' : 'Contract: ' + Math.min(3,state.progress.perfects) + '/3 perfect drops · +400';
    if($('contractLabel').textContent !== contract) $('contractLabel').textContent = contract;
    const challengeLabel=$('challengeLabel');
    challengeLabel.hidden=!state.goal;
    if(state.goal){const timer=state.mode==='timed'?' · '+Math.ceil(state.remaining)+'s':'';const text=(state.mode==='daily'?'Daily':'Timed')+': '+Math.min(state.height,state.goal.height)+'/'+state.goal.height+' floors · '+Math.min(state.totalPerfects,state.goal.perfects)+'/'+state.goal.perfects+' perfect'+timer;if(challengeLabel.textContent!==text)challengeLabel.textContent=text;}
    btnRepair.textContent = 'Repair ' + state.progress.repairs;
    btnRepair.disabled = !state.running || state.paused || state.progress.repairs < 1;
    if (elHeight) elHeight.textContent = String(state.height | 0);
    if (elScore) elScore.textContent = String(Math.floor(state.score));
    if (elCombo) elCombo.textContent = String(state.combo | 0);
    if (elBest) elBest.textContent = String(state.best | 0);
    if (elFocusFill) elFocusFill.style.width = `${Math.round((state.focusTimer > 0 ? 1 : state.focus) * 100)}%`;
    if (elFocusLabel) elFocusLabel.textContent = state.focusTimer > 0 ? 'ACTIVE' : `${Math.round(state.focus * 100)}%`;
    if (elPrecisionFill) elPrecisionFill.style.width = `${Math.round(state.precision * 100)}%`;
    const top = state.stack.at(-1);
    const aligned = state.current && top ? isPerfectAlignment(state.current.x - top.x) : state.precision === 1;
    if (elPrecisionLabel) elPrecisionLabel.textContent = aligned ? 'Perfect!' : state.precision >= 0.72 ? 'Close' : 'Ready';
    postScore('live');
  }

  const medals=[[3,'Bronze'],[6,'Silver'],[10,'Gold'],[20,'Skyline']];
  let bestChain=skyline.readChain(localStore),runChain=0,lastLanding=null,drill=null;
  function collection(){
    bestChain=Math.max(bestChain,skyline.readChain(localStore));
    $('chainLabel').textContent='Perfect streak · Best '+bestChain+(state.gameOver?' · This run '+runChain:'');
    $('medals').replaceChildren(...medals.map(([count,name])=>{
      const tag=document.createElement('span'),earned=bestChain>=count;
      tag.className=earned?'earned':'';
      tag.textContent=(earned?'★ ':'☆ ')+name+' · '+count;
      return tag;
    }));
    const next=medals.find(([count])=>count>bestChain);
    $('nextGoal').textContent=next?'Land '+next[0]+' perfect drops in a row for '+next[1]+'.':
      'All medals earned. Try a streak of '+(bestChain+1)+'.';
  }
  function cue(message){
    $('landingCue').textContent=message;
    $('landingCue').hidden=!message;
  }
  function bars(sample,span){
    const target=$('targetBar').style,block=$('movingBar').style;
    target.width=100*sample.roof/span+'%';
    target.left=50-50*sample.roof/span+'%';
    block.width=100*sample.width/span+'%';
    block.left=50+100*(sample.offset-sample.width/2)/span+'%';
  }
  function review(sample){
    drill=null;
    $('analysis').hidden=!sample;
    if(!sample)return;
    const span=2.2*Math.max(sample.roof/2,Math.abs(sample.offset)+sample.width/2);
    bars(sample,span);
    $('reviewTitle').textContent='Last drop · Gold block over teal roof';
    $('advice').textContent=sample.advice;
    $('practice').textContent='Practise this drop';
  }
  // Practice only moves the two diagram bars. It never enters the scoring,
  // timer, storage or Passport paths, even after a perfect rehearsal.
  $('practice').onclick=()=>{
    if(!lastLanding||!state.gameOver)return;
    if(drill){
      const {sample}=drill;
      $('advice').textContent=sample.advice;
      $('reviewTitle').textContent=sample.perfect?'Perfect practice drop':'Practice result';
      $('practice').textContent='Practise again';
      drill=null;return;
    }
    const sample={...lastLanding};
    const limit=Math.max(sample.roof*1.4,Math.abs(sample.speed)*.6);
    sample.offset=sample.speed>0?-limit:limit;
    drill={sample:skyline.landing(sample.offset,sample.width,sample.roof,sample.speed,sample.tolerance,sample.minimum),limit,span:2*limit+sample.width};
    bars(sample,drill.span);
    $('reviewTitle').textContent='Practice · Match the white marks';
    $('advice').textContent='Drop as the gold block lines up with the teal roof.';
    $('practice').textContent='Drop now';
  };
  function animatePractice(dt){
    if(!drill||document.hidden)return;
    const {sample:s,limit,span}=drill;
    const offset=s.offset+s.speed*dt;
    const speed=Math.abs(offset)>=limit?-s.speed:s.speed;
    drill.sample=skyline.landing(Math.max(-limit,Math.min(limit,offset)),s.width,s.roof,speed,s.tolerance,s.minimum);
    bars(drill.sample,span);
  }
  function showPanel(title, text) {
    collection();
    $('collection').hidden=state.running;
    $('btnStart').textContent=state.gameOver?'Build again':state.paused?'Resume':'Start';
    if(!state.gameOver)review(null);
    const inner=panel?.firstElementChild;
    if(inner)inner.scrollTop=0;
    if (panelTitle) panelTitle.textContent = title;
    if (panelText) panelText.textContent = text;
    if (panel) panel.style.display = 'flex';
    if (state.paused) btnStart.focus?.();
    if (state.gameOver) panelTitle.focus?.({preventScroll:true});
  }
  function hidePanel() {
    btnPause.textContent = 'Pause';
    if (panel) panel.style.display = 'none';
    canvas.focus?.({preventScroll: true});
  }

  function resetGame() {
    state.running = false;
    state.paused = false;
    state.gameOver = false;
    runChain=0;lastLanding=null;review(null);cue("");
    state.minWidth = MIN_W;
    state.height = 0;
    state.combo = 0;
    state.score = 0;
    state.camY = 0;
    state.targetCamY = 0;
    state.falling = [];
    state.particles = [];
    state.floaters = [];
    state.focus = 0;
    state.focusTimer = 0;
    state.precision = 0;
    state.progress = skyline.create();
    state.mode=selectedMode;state.goal=null;state.remaining=0;state.totalPerfects=0;
    state.shake = 0;
    lastLiveScore = -1;
    positionBase();
    spawnNextBlock();
    updateCamera(true);
    updateHUD();
    setup.hidden=false;refreshSetup();
    showPanel('Stack Tower: Skyline Adventure', 'Tap or press Space when the gold markers line up. Keep the overlap and climb ten floors to Cloud Gardens. Three perfect drops in a stage earn a bonus and four earn a repair.');
  }

  function startGame() {
    if(!state.running && !state.goal){state.mode=selectedMode;state.goal=challenges.objective(state.mode,challenges.utcDay(),selectedTimed);state.remaining=state.goal?.seconds||0;state.totalPerfects=0;}
    setup.hidden=true;
    last=performance.now();
    state.running = true;
    state.paused = false;
    state.gameOver = false;
    updateHUD();
    hidePanel();
    ensureAudio();
    sfx('start');
    startMusic();
  }

  function setPaused(value) {
    if (!state.running || state.gameOver || state.paused === value) return;
    state.paused = value;
    updateHUD();
    if (state.paused) {
      controller?.reset();
      stopMusic();
      setup.hidden=true;
      btnPause.textContent = 'Resume';
      showPanel('Paused', 'Your tower is waiting. Choose Resume or press P to continue.');
    } else {
      hidePanel();
      last=performance.now();
      startMusic();
    }
  }

  function togglePause() { setPaused(!state.paused); }

  function endGame(reason, won = false) {
    if (state.gameOver) return;
    state.gameOver = true;
    state.running = false;
    state.paused = false;
    stopMusic();
    controller?.reset();
    if(won && state.goal){
      if(state.mode==='daily'&&!challengeProfile.dates.includes(state.goal.day))challengeProfile.dates.push(state.goal.day);
      if(state.mode==='timed')challengeProfile.timedWins++;
      challenges.save(localStore,challengeProfile);
    }
    updateHUD();
    postScore('game_over');
    sfx(won?'focus':'gameover');
    setup.hidden=false;refreshSetup();
    review(lastLanding);
    cue('');
    showPanel(won?'Challenge complete':'Game Over', `${reason}\n\nHeight: ${state.height} • Score: ${Math.floor(state.score)} • Best: ${state.best}\nBuild again to beat your record.`);
  }

  function updateCamera(immediate = false) {
    const cur = state.current || state.stack[state.stack.length - 1];
    if (!cur) return;
    // Leave room for the meters and the direction arrow on short phones.
    const playLine=Math.min(ch()-78, Math.max(150, ch()*.42));
    state.targetCamY = playLine - cur.y;
    if (immediate) state.camY = state.targetCamY;
  }

  function spawnNextBlock() {
    const top = state.stack[state.stack.length - 1];
    const w = Math.max(state.minWidth, top.w);
    const y = top.y - (BLOCK_H + GAP);
    const fromLeft = state.height % 2 === 0;
    const speedBase = 175 + Math.min(260, state.height * 10) + Math.min(110, state.combo * 7);
    const speed = speedBase;
    // Bring the next floor into view promptly on wide displays.
    const approach=Math.max(240,w+100);
    const x = fromLeft ? Math.max(-w*.65,top.x-approach) : Math.min(cw()+w*.65,top.x+approach);
    const colorIdx = (state.height + state.combo) % TEXTURES.length;
    state.current = {
      x, y, w, h: BLOCK_H, d: BLOCK_D,
      vx: fromLeft ? speed : -speed,
      colorIdx,
      texture: TEXTURES[colorIdx],
      phase: Math.random() * Math.PI * 2,
    };
    updateCamera();
  }

  function perfectTolerance(){return Math.min(15,10+state.combo*.25);}
  function isPerfectAlignment(offset) {
    return Math.abs(offset) <= perfectTolerance();
  }

  function dropBlock() {
    if (!state.running || state.paused || state.gameOver || !state.current) return;
    ensureAudio();
    const cur = state.current;
    const top = state.stack[state.stack.length - 1];

    const curL = cur.x - cur.w / 2;
    const curR = cur.x + cur.w / 2;
    const topL = top.x - top.w / 2;
    const topR = top.x + top.w / 2;

    const offset=cur.x-top.x;
    lastLanding=skyline.landing(offset,cur.w,top.w,cur.vx*(state.focusTimer > 0 ? .63 : 1),perfectTolerance(),state.minWidth);
    const overlap=lastLanding.overlap;

    sfx('drop');

    if (overlap <= 4) {
      createFalling(cur.x, cur.y, cur.w, cur.h, cur.d, cur.colorIdx, cur.texture, cur.vx * 0.25);
      state.current = null;
      state.shake = 10;
      endGame('The block missed the tower!');
      return;
    }

    const perfect=lastLanding.perfect;
    let newW = overlap;
    let newX = top.x+(lastLanding.left+lastLanding.right)/2;

    if (perfect) {
      newW = Math.min(top.w + 2, Math.min(300, cw() * 0.62));
      newX = top.x;
      state.combo += 1;
      runChain=Math.max(runChain,state.combo);
      const previous=bestChain;
      if(runChain>bestChain)bestChain=skyline.recordChain(localStore,bestChain,runChain);
      const medal=medals.find(([n])=>previous<n&&state.combo===n);
      cue(medal?medal[1]+' streak medal earned!':'Perfect · '+state.combo+' in a row');
      state.focus = Math.min(1, state.focus + 0.16);
      state.precision = 1;
      state.score += 100 + state.combo * 35;
      state.shake = 4;
      createBurst(newX, cur.y - 8, 'rgba(250,204,21,.95)', 30);
      addFloater(newX, cur.y - 36, `PERFECT x${state.combo}`, '#ffe08a', 24);
      sfx('perfect');
      if (state.focus >= 1 && state.focusTimer <= 0) {
        state.focusTimer = 6.5;
        state.focus = 0;
        addFloater(cw() * 0.5, cur.y - 70, 'FOCUS MODE', '#9cfffb', 28);
        sfx('focus');
      }
    } else {
      state.combo = 0;
      state.precision = Math.max(0, 1 - Math.abs(offset) / Math.max(1, top.w * 0.5));
      state.score += 70 + Math.round(state.precision * 45);
      sfx('land');
      cue(lastLanding.percent+'% kept · Drop '+lastLanding.when+' on a '+(cur.vx>0?'rightward':'leftward')+' pass');

      // falling cut piece
      if (curR > topR) {
        const cutW = curR - topR;
        if (cutW > 2) createFalling(topR + cutW / 2, cur.y, cutW, cur.h, cur.d, cur.colorIdx, cur.texture, 60);
      } else if (curL < topL) {
        const cutW = topL - curL;
        if (cutW > 2) createFalling(topL - cutW / 2, cur.y, cutW, cur.h, cur.d, cur.colorIdx, cur.texture, -60);
      }
    }

    const settled = {
      x: newX,
      y: cur.y,
      w: newW,
      h: cur.h,
      d: cur.d,
      colorIdx: cur.colorIdx,
      floor: state.height+1, perfect,
      texture: cur.texture,
      just: 0.16,
    };
    state.stack.push(settled);
    state.height += 1; if (state.height >= 5) globalThis.WgaPassport?.award("stack-tower");
    if (state.height > state.best) {
      const saved = readBest();
      state.best = Math.max(state.height, saved);
      if (state.height > saved) saveBest(state.height);
    }
    if(perfect)state.totalPerfects++;
    state.score += 15 * state.height;
    const milestone = skyline.placement(state.progress, perfect, state.height);
    if(milestone.contract){state.score += 400;addFloater(newX,cur.y-65,'CONTRACT +400','#a6ffe1',21);sfx('focus');}
    if(milestone.repair)addFloater(newX,cur.y-90,'REPAIR READY','#a6ffe1',20);
    if(milestone.stage){addFloater(newX,cur.y-110,skyline.worldForStage(state.progress.stage).name.toUpperCase(),'#b7edff',22);sfx('start');}
    createBurst(newX, cur.y + 8, perfect ? 'rgba(250,204,21,.72)' : 'rgba(255,255,255,.35)', perfect ? 14 : 8);
    state.current = null;

    if (newW < state.minWidth) {
      endGame('The tower became too narrow!');
      return;
    }
    if(challenges.achieved(state.goal,state.height,state.totalPerfects)){endGame('Construction objective complete!',true);return;}

    spawnNextBlock();
    updateHUD();
  }

  function createFalling(x, y, w, h, d, colorIdx, texture, vx) {
    state.falling.push({
      x, y, w, h, d, colorIdx, texture,
      vx: vx + (Math.random() - 0.5) * 80,
      vy: -80 - Math.random() * 90,
      rot: 0,
      vr: (Math.random() - 0.5) * 4,
      life: 2.2,
      age: 0,
    });
  }

  function createBurst(x, y, color, count = 16) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 60 + Math.random() * 220;
      state.particles.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80,
        r: 1.8 + Math.random() * 4.5, age: 0, life: 0.45 + Math.random() * 0.55, color,
      });
    }
  }

  function addFloater(x, y, text, color = '#fff', size = 18) {
    state.floaters.push({ x, y, text, color, size, age: 0, life: 1.0, vy: -38 - Math.random() * 16 });
  }

  // Input
  function handleDropInteraction(e) {
    e?.preventDefault?.();
    ensureAudio();
    if (!state.running && !state.gameOver) { startGame(); return; }
    if (state.gameOver) { resetGame(); startGame(); return; }
    if (state.paused) { setPaused(false); return; }
    dropBlock();
  }
  canvas.addEventListener('pointerdown', e=>{if(e.button===0&&e.isPrimary!==false)handleDropInteraction(e);}, { passive: false });
  window.addEventListener('keydown', (e) => {
    if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName || '')) return;
    if(e.target?.tagName==='BUTTON' && (e.key==='Enter'||e.key===' '))return;
    if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown') {
      e.preventDefault();
      handleDropInteraction(e);
    }
    if (e.key.toLowerCase() === 'p') togglePause();
    if (e.key === 'Escape') setPaused(true);
    if (e.key.toLowerCase() === 'r') { resetGame(); startGame(); }
  });

  btnStart.onclick = () => {
    ensureAudio();
    if (state.gameOver) resetGame();
    if (!state.running) startGame();
    else if (state.paused) setPaused(false);
    else startGame();
  };
  btnOverlay.onclick = () => {
    state.paused = state.running && !state.gameOver ? true : state.paused;
    stopMusic();
    review(state.gameOver ? lastLanding : null);setup.hidden=state.running;
    showPanel('How to play', 'Controller: hold the timing guide button and tap A in the mint band. Match the gold pointers. They turn mint when the block is centred. Tap the play area or Drop, or press Space, Enter or ↓.\n\n• Overhangs fall away. A complete miss ends the run.\n• Three perfect drops in a stage earn a contract bonus. Four earn a repair. Perfect drops also charge Focus to slow the next blocks.\n• Reach floor 10 for Cloud Gardens and floor 20 for Aurora Summit.\n• Pause keeps this tower in the open tab. Closing starts a fresh tower. Your best height, perfect streak medals, styles and completed challenges stay here when browser storage is available.');
  };
  btnPause.onclick = togglePause;
  btnDrop.onclick = (e) => handleDropInteraction(e);
  btnRestart.onclick = () => { resetGame(); startGame(); };
  btnSubmit.onclick = () => postScore('manual_submit');
  btnMute.onclick = () => { muted = !muted; btnMute.textContent = muted ? 'Effects off' : 'Effects on'; };
  btnMusic.onclick = () => { musicMuted = !musicMuted; btnMusic.textContent = musicMuted ? 'Music off' : 'Music on'; if(musicMuted)stopMusic();else if(state.running&&!state.paused){ensureAudio();startMusic();} };
  btnRepair.onclick = () => { if(!state.running || state.paused)return; const max=Math.min(300,cw()*.62); if(skyline.repair(state.progress,state.stack.at(-1),state.current,max)){sfx('focus');addFloater(state.current.x,state.current.y-65,'TOWER REPAIRED','#a6ffe1',20);updateHUD();} };

  window.addEventListener('message', (ev) => {
    const data = ev.data || {};
    const type = data.type || data.event;
    if (type === 'GG_PAUSE') {
      setPaused(!!(data.payload?.paused ?? data.paused));
    }
    if (type === 'GG_MUTE') {
      muted = !!(data.payload?.muted ?? data.muted);
      btnMute.textContent = muted ? 'Effects off' : 'Effects on';
      musicMuted = muted; btnMusic.textContent = musicMuted ? 'Music off' : 'Music on';
      if (muted) stopMusic(); else if(state.running&&!state.paused)startMusic();
    }
    if (type === 'GG_RESTART') { resetGame(); startGame(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) setPaused(true); });

  let last = performance.now();
  let timingGuide = false;
  const playing = () => state.running && !state.paused && !state.gameOver && !document.hidden;
  const controller = window.MovementPad?.({
    storageKey: 'wga_stack_controller_v1',
    steer: 'Navigate menus', south: 'Place one block', west: 'Hold for timing guide',
    east: 'Use earned repair', north: 'Toggle music',
    instructions: 'Hold the timing guide button and tap A when the diamond enters the mint band. Release A before the next floor. After a miss, select Practise this drop to rehearse without scoring.',
    activePlay: playing,
    selectable: () => !state.running || state.paused,
    menu: () => panel.style.display !== 'none' && !document.hidden ? panel : null,
    preferred: () => btnStart,
    back(_,key) {
      if (state.paused && (key === 'start' || key === 'east')) setPaused(false);
    },
    setPaused,
    move() {},
    fire(held) { timingGuide = held; },
    release() { timingGuide = false; },
    jump: dropBlock,
    dash() { if (!btnRepair.disabled) btnRepair.click(); },
    openMap() { btnMusic.click(); }
  });

  // Magnify the same centre offset used by dropBlock. Outside the range,
  // the diamond waits at the edge until the moving slab comes into view.
  function drawTimingGuide() {
    if (!timingGuide || !playing() || !state.current) return;
    const offset = state.current.x - state.stack.at(-1).x;
    const half = Math.min(125, cw() * .35);
    const zoom = half / 80;
    const band = perfectTolerance() * zoom;
    const x = Math.max(-half, Math.min(half, offset * zoom));
    ctx.save();
    ctx.translate(cw()/2, ch()-24);
    ctx.fillStyle = '#061529ee';
    ctx.fillRect(-half-12,-16,half*2+24,32);
    ctx.fillStyle = '#638399';
    ctx.fillRect(-half,-2,half*2,4);
    ctx.fillStyle = '#62ffda';
    ctx.fillRect(-band,-9,band*2,18);
    ctx.translate(x,0);
    ctx.rotate(Math.PI/4);
    ctx.strokeStyle = '#061529';
    ctx.lineWidth = 3;
    ctx.strokeRect(-5,-5,10,10);
    ctx.fillStyle = isPerfectAlignment(offset) ? '#fff' : '#ffd65b';
    ctx.fillRect(-5,-5,10,10);
    ctx.restore();
  }

  function loop(now) {
    // Judge the last visible position before advancing the next frame.
    controller?.poll();
    const elapsed = Math.max(0, (now - last) / 1000);
    const dt = Math.min(0.033, elapsed);
    last = now;
    animatePractice(dt);
    step(dt,elapsed);
    draw(now);
    requestAnimationFrame(loop);
  }

  function step(dt,elapsed=dt) {
    if(state.running&&!state.paused&&!state.gameOver&&state.mode==='timed'){
      state.remaining=Math.max(0,state.remaining-elapsed);
      if(state.remaining<=0){endGame('Time is up! Try the timed objective again.');return;}
    }
    if (state.running && !state.paused && state.focusTimer > 0) state.focusTimer = Math.max(0, state.focusTimer - dt);
    state.shake = Math.max(0, state.shake - dt * 28);
    if (state.running && !state.paused && !state.gameOver && !skyMotion?.matches) state.bgShift += dt * 6;

    if (state.running && !state.paused && !state.gameOver) {
      const cur = state.current;
      if (cur) {
        const slow = state.focusTimer > 0 ? 0.63 : 1;
        cur.x += cur.vx * dt * slow;
        cur.phase += dt * 3;
        const margin = cur.w * 0.55;
        if (cur.x > cw() + margin && cur.vx > 0) cur.vx *= -1;
        if (cur.x < -margin && cur.vx < 0) cur.vx *= -1;
      }
      updateCamera(false);
    }

    state.camY += (state.targetCamY - state.camY) * Math.min(1, dt * 5);

    for (let i = state.falling.length - 1; i >= 0; i--) {
      const f = state.falling[i];
      f.age += dt;
      f.vy += 720 * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.rot += f.vr * dt;
      if (f.age > f.life || f.y + state.camY > ch() + 180) state.falling.splice(i, 1);
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.age += dt;
      if (p.age >= p.life) { state.particles.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 240 * dt;
    }

    for (let i = state.floaters.length - 1; i >= 0; i--) {
      const f = state.floaters[i];
      f.age += dt;
      if (f.age >= f.life) { state.floaters.splice(i, 1); continue; }
      f.y += f.vy * dt;
    }

    for (const b of state.stack) {
      if (b.just) b.just = Math.max(0, b.just - dt);
    }

    updateHUD();
  }

  function draw(now) {
    const shakeX = !skyMotion?.matches && state.shake > 0 ? (Math.random() * 2 - 1) * state.shake : 0;
    const shakeY = !skyMotion?.matches && state.shake > 0 ? (Math.random() * 2 - 1) * state.shake : 0;
    ctx.save();
    ctx.translate(shakeX, shakeY);

    drawBackground();
    skylineLife();
    foundation(state.stack[0]);
    for(const b of state.stack) drawBlock(b,state.camY);

    if (state.current) {
      const bob = skyMotion?.matches ? 0 : Math.sin(state.current.phase) * 2.2;
      drawGhostLanding();
      drawBlock(state.current, state.camY + bob, 1, 0);
      alignment(state.current,bob);
    }

    for (const f of state.falling) drawBlock(f, state.camY, Math.max(0, 1 - f.age / f.life), f.rot);

    drawParticlesAndFloaters();

    if (state.focusTimer > 0) {
      ctx.fillStyle = `rgba(34,197,94,${0.03 + Math.sin(now * 0.02) * 0.015})`;
      ctx.fillRect(0, 0, cw(), ch());
    }

    ctx.restore();

    drawTimingGuide();
    if (state.paused && state.running) {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,.28)';
      ctx.fillRect(0, 0, cw(), ch());
      ctx.fillStyle = 'rgba(255,255,255,.94)';
      ctx.font = '1000 28px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('Paused', cw() * 0.5, ch() * 0.45);
      ctx.font = '800 14px system-ui';
      ctx.fillText('Choose Resume or Pause to continue', cw() * 0.5, ch() * 0.50);
      ctx.restore();
    }
  }

  function drawBackground() {
    ctx.fillStyle = '#050814';
    ctx.fillRect(0, 0, cw(), ch());
    const scene = images['sky'+Math.min(2,state.progress.stage)] || images.bg1;
    if(scene) drawCover(scene);

    // Low cloud banks drift behind the tower. Their edges fade before wrapping.
    if (!skyMotion?.matches) {
      for (let i = 0; i < 3; i++) {
        const radius = Math.max(64, cw() * (.14 + .045 * i));
        const span = cw() + 2 * radius;
        const x = ((i + .4) * span / 3 + state.bgShift * (1 + i * .3)) % span - radius;
        ctx.save();
        ctx.translate(x, ch() * (.16 + i * .12));
        ctx.scale(radius, radius * .16);
        const haze = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        haze.addColorStop(0, state.progress.stage >= 2 ? 'rgba(126,255,220,.28)' : 'rgba(218,235,255,.25)');
        haze.addColorStop(1, 'transparent');
        ctx.fillStyle = haze;
        ctx.fillRect(-1, -1, 2, 2);
        ctx.restore();
      }
    }

    const grad = ctx.createRadialGradient(cw() * 0.5, ch() * 0.45, 40, cw() * 0.5, ch() * 0.5, Math.max(cw(), ch()) * 0.7);
    grad.addColorStop(0, 'rgba(255,255,255,.04)');
    grad.addColorStop(1, 'rgba(0,0,0,.28)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cw(), ch());
  }

  function drawCover(img) {
    const iw = img.width, ih = img.height;
    const scale = Math.max(cw() / iw, ch() / ih);
    const dw = iw * scale, dh = ih * scale;
    const x = (cw() - dw) / 2;
    const y = (ch() - dh) / 2;
    ctx.save();
    ctx.drawImage(img, x, y, dw, dh);
    ctx.restore();
  }

  function drawGhostLanding() {
    const top = state.stack[state.stack.length - 1];
    const cur = state.current;
    if (!top || !cur) return;
    const curL = cur.x - cur.w / 2, curR = cur.x + cur.w / 2;
    const topL = top.x - top.w / 2, topR = top.x + top.w / 2;
    const overlap = Math.max(0, Math.min(curR, topR) - Math.max(curL, topL));
    state.precision = Math.min(1, overlap / Math.max(1, top.w));

    ctx.save();
    ctx.globalAlpha = 0.22 + state.precision * 0.18;
    ctx.strokeStyle = isPerfectAlignment(cur.x - top.x) ? 'rgba(250,204,21,.95)' : 'rgba(255,255,255,.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const y = top.y + state.camY - BLOCK_H - 4;
    ctx.rect(Math.max(curL,topL), y, overlap, BLOCK_H);
    ctx.stroke();
    ctx.restore();
  }

  function skylineLife(){
    const t=skyMotion?.matches?0:state.bgShift;
    ctx.save();
    if(state.progress.stage===0){
      for(let i=0;i<7;i++){
        const x=(cw()*.59+t*2+i*23)%(cw()+100)-50;
        const y=ch()*.32+Math.sin(i*.8)*22, flap=5+3*Math.sin(t*.36+i);
        ctx.strokeStyle='#26374c';ctx.lineWidth=1.8;
        ctx.beginPath();ctx.moveTo(x-9,y-flap);ctx.quadraticCurveTo(x-2,y-flap,x,y);
        ctx.quadraticCurveTo(x+3,y-flap,x+9,y-flap);ctx.stroke();
      }
    }else if(state.progress.stage===1){
      for(let i=0;i<3;i++){
        ctx.save();
        ctx.translate((cw()*(.16+i*.33)+t)%(cw()+80)-40,ch()*(.31+i*.09)+6*Math.sin(t*.13+i));
        ctx.scale(.6+.25*i,.6+.25*i);
        ctx.fillStyle='#543944';ctx.fillRect(-3,22,6,5);
        drawPoly([[-10,6],[10,6],[3,19],[-3,19]],'#ef7152');
        for(const [r,c] of [[14,'#bc384b'],[10,'#ffbe5c'],[5,'#fff0ac']]){
          ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(0,0,r,15,0,0,Math.PI*2);ctx.fill();
        }
        ctx.restore();
      }
    }else{
      ctx.globalCompositeOperation='screen';
      for(let i=0;i<54;i++){
        const x=(i*.618%1)*cw(),y=(i*31%47)/100*ch();
        ctx.globalAlpha=.55+.4*Math.sin(i+t*.22);
        ctx.fillStyle='#d7fff9';ctx.fillRect(x-2,y,5,1);ctx.fillRect(x,y-2,1,5);
      }
    }
    ctx.restore();
  }

  function foundation(base){
    if(!base)return;
    const y=base.y+state.camY+base.h;
    if(y>=ch())return;
    const left=base.x-base.w/2;
    ctx.save();ctx.translate(left,y);
    if (challengeProfile.style === 'classic') {
      // Open stone arches let the harbour show through the pier below the first floor.
      const span = base.w / 3, radius = span * .36, bottom = ch() - y;
      const stone = ctx.createLinearGradient(0, 0, base.w, bottom);
      stone.addColorStop(0, '#ffe3a5'); stone.addColorStop(.48, '#d69872'); stone.addColorStop(1, '#805975');
      ctx.fillStyle = stone;
      for (let i = 0; i < 3; i++) {
        const start = i * span, mid = start + span / 2, spring = radius + 20;
        ctx.beginPath();
        ctx.moveTo(start, 0); ctx.lineTo(start + span, 0);
        ctx.lineTo(start + span, bottom); ctx.lineTo(mid + radius, bottom);
        ctx.lineTo(mid + radius, spring); ctx.arc(mid, spring, radius, 0, Math.PI, true);
        ctx.lineTo(mid - radius, bottom); ctx.lineTo(start, bottom);
        ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.arc(mid, spring, radius + 2, Math.PI, Math.PI * 2);
        ctx.strokeStyle = '#8e5a57'; ctx.lineWidth = 4; ctx.stroke();
      }
      ctx.fillStyle = '#fff0c2'; ctx.fillRect(0, 4, base.w, 3);
      drawPoly([[base.w,0],[base.w+base.d,-base.d*.6],[base.w+base.d,bottom],[base.w,bottom]], '#845773');
      ctx.restore(); return;
    }
    ctx.fillStyle='#112737';ctx.fillRect(0,0,base.w,ch()-y);
    drawPoly([[base.w,0],[base.w+base.d,-base.d*.6],[base.w+base.d,ch()],[base.w,ch()]],'#081321');
    const n=Math.max(2,Math.floor(base.w/24)),bay=base.w/n;
    for(let i=0;i<n;i++){
      ctx.fillStyle='#416474';ctx.fillRect(i*bay,0,4,ch()-y);
      ctx.fillStyle='#ffcf73';ctx.fillRect(i*bay+5,6,bay-10,3);
      const glass=ctx.createLinearGradient(0,14,0,190);
      glass.addColorStop(0,'#51809b');glass.addColorStop(.42,'#18384e');glass.addColorStop(1,'#081323');
      ctx.fillStyle=glass;ctx.fillRect(i*bay+6,14,bay-12,ch()-y);
      for(let level=0;level*36<ch()-y-16;level++){
        const sill=16+36*level;
        ctx.fillStyle='#0a1c2b';ctx.fillRect(i*bay,sill+25,bay,7);
        ctx.fillStyle=(i+level*3)%5===1?'#ffc773':'#87bed277';
        ctx.fillRect(i*bay+6,sill,bay-12,4);
        ctx.fillStyle='#fff6ce55';ctx.fillRect(i*bay+6,sill,2,24);
      }
    }
    ctx.restore();
  }

  // Mark the true collision centres on the front faces, independent of roof perspective.
  function alignment(cur,bob){
    const top=state.stack.at(-1),aligned=isPerfectAlignment(cur.x-top.x);
    const ink=aligned?'#62ffda':'#ffd65b';
    const y=cur.y+state.camY+bob,roof=top.y+state.camY;
    ctx.save();
    for(const [x,tip,dir] of [[top.x,roof,-1],[cur.x,y+cur.h,1]]){
      const points=[[x,tip+dir*3],[x-9,tip-dir*11],[x+9,tip-dir*11]];
      ctx.strokeStyle='#051126';ctx.lineWidth=4;ctx.lineJoin='round';
      pathPoly(points);ctx.stroke();drawPoly(points,ink);
    }
    const sign=Math.sign(cur.vx),cy=y-24;
    ctx.translate(cur.x,cy);ctx.scale(sign,1);
    ctx.strokeStyle='#051126';ctx.lineWidth=7;ctx.lineCap='round';ctx.lineJoin='round';
    ctx.beginPath();ctx.moveTo(-12,0);ctx.lineTo(12,0);ctx.lineTo(4,-6);ctx.moveTo(12,0);ctx.lineTo(4,6);
    ctx.stroke();ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.stroke();ctx.restore();
  }

  function facade(b,w,h,d){
    const x=-w/2,trim=b.perfect?'#ffdc7b':'#c4eeff';
    const glass=ctx.createLinearGradient(0,0,0,h);
    glass.addColorStop(0,'#10243f');glass.addColorStop(.55,'#205372');
    glass.addColorStop(.58,'#10304b');glass.addColorStop(1,'#06182c');
    const bays=Math.floor((w-6)/15);
    if(bays>0){
      const pitch=(w-6)/bays;
      for(let i=0;i<bays;i++){
        const left=x+4+i*pitch,lit=((b.floor||0)*7+i*13)%11<3;
        ctx.fillStyle=glass;ctx.fillRect(left,5,pitch-2,h-12);
        ctx.fillStyle=lit?'#ffba54':'#87dcff4d';
        ctx.fillRect(left+1,7,pitch-4,lit?h-16:3);
        ctx.fillStyle=lit?'#fff2b4':'#bdfaff55';
        ctx.fillRect(left+1,7,pitch-4,2);
        ctx.fillStyle='#0d243b';ctx.fillRect(left+pitch*.5-1,6,1,h-14);
      }
      ctx.save();ctx.beginPath();ctx.rect(x+3,5,w-6,h-12);ctx.clip();
      for(let i=x+10;i<w/2+24;i+=87)
        drawPoly([[i,5],[i+17,5],[i-1,h],[i-18,h]],'#ecfbff30');
      ctx.restore();
    }
    ctx.fillStyle=trim;ctx.fillRect(x,0,w,2);ctx.fillRect(x,h-4,w,1);
    ctx.fillStyle='#03132899';ctx.fillRect(x,h-2,w,2);
    ctx.save();ctx.transform(1,-.6,0,1,w/2,0);
    ctx.fillStyle='#071831c9';ctx.fillRect(2,5,d-4,h-12);
    ctx.fillStyle=trim;ctx.fillRect(0,0,d,1);
    ctx.fillStyle='#a6eaff99';ctx.fillRect(4,7,d-8,2);ctx.fillRect(d/2,7,1,h-14);
    ctx.restore();
    if(b.floor && b.floor%5===0 && w>76){
      ctx.fillStyle='#091c30';ctx.fillRect(x+6,4,30,h-9);
      ctx.strokeStyle=trim;ctx.strokeRect(x+6,4,30,h-9);
      ctx.fillStyle=trim;ctx.font='bold 13px system-ui';ctx.textAlign='center';
      ctx.fillText(String(b.floor),x+21,h/2+4);
    }
  }

  function drawBlock(b, camOffset, alpha = 1, rot = 0) {
    const x = b.x;
    const y = b.y + camOffset;
    const w = b.w;
    const h = b.h;
    const d = b.d;
    if (y > ch() + 120 || y < -200) return;

    const style=challenges.styles.find(x=>x.id===challengeProfile.style);
    const palette=style?.colors||FACE_COLORS;
    const colors = palette[b.colorIdx % palette.length];
    const topCol = colors[0];
    const frontCol = colors[1];
    const sideCol = colors[2];

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(rot || 0);

    const x0 = -w / 2;
    const x1 = w / 2;

    // Top face
    const topPts = [[x0, 0], [x1, 0], [x1 + d, -d * 0.6], [x0 + d, -d * 0.6]];
    drawPoly(topPts, topCol);
    const tex = challengeProfile.style === 'classic' ? images[b.texture] : null;
    if (tex) {
      ctx.save();
      pathPoly(topPts);
      ctx.clip();
      ctx.globalAlpha *= 0.38;
      ctx.drawImage(tex, x0, -d * 0.8, w + d, h + d * 1.1);
      ctx.restore();
    }

    // Front
    drawPoly([[x0, 0], [x1, 0], [x1, h], [x0, h]], frontCol);
    if (tex) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, 0, w, h);
      ctx.clip();
      ctx.globalAlpha *= 0.18;
      ctx.drawImage(tex, x0, 0, w, h);
      ctx.restore();
    }

    // Side
    drawPoly([[x1, 0], [x1 + d, -d * 0.6], [x1 + d, h - d * 0.6], [x1, h]], sideCol);

    // bevel/highlight
    ctx.strokeStyle = 'rgba(255,255,255,.18)';
    ctx.lineWidth = 1.5;
    pathPoly(topPts); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,.18)';
    ctx.beginPath(); ctx.moveTo(x0, h); ctx.lineTo(x1, h); ctx.stroke();

    if (challengeProfile.style === 'classic') {
      // Plane highlights follow the actual cut so even a narrow overhang stays legible.
      const sheen = ctx.createLinearGradient(x0, 0, x1, h);
      sheen.addColorStop(0, 'rgba(255,255,255,.4)');
      sheen.addColorStop(.26, 'rgba(255,255,255,.03)');
      sheen.addColorStop(.72, 'rgba(14,4,52,.30)');
      sheen.addColorStop(1, 'rgba(255,232,182,.34)');
      ctx.fillStyle = sheen;
      ctx.fillRect(x0, 0, w, h);
      const bevel = Math.min(4, w / 6);
      drawPoly([[x0,0],[x1,0],[x1-bevel,bevel],[x0+bevel,bevel]], 'rgba(255,255,255,.71)');
      drawPoly([[x0,h],[x0+bevel,h-bevel],[x1-bevel,h-bevel],[x1,h]], 'rgba(50,8,82,.48)');
      ctx.strokeStyle = b.perfect ? '#fff2ab' : '#e7f6ff';
      ctx.lineWidth = 1.4;
      pathPoly(topPts); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x1, 0); ctx.lineTo(x1, h); ctx.stroke();
    } else {
      facade(b,w,h,d);
    }
    if (b.just) {
      ctx.globalAlpha = alpha * (b.just / 0.16) * 0.7;
      ctx.strokeStyle = 'rgba(255,255,255,.95)';
      ctx.lineWidth = 4;
      ctx.strokeRect(x0 - 2, -2, w + 4, h + 4);
    }
    ctx.restore();
  }

  function pathPoly(pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  }
  function drawPoly(pts, color) {
    pathPoly(pts);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function drawParticlesAndFloaters() {
    for (const p of state.particles) {
      const a = 1 - p.age / p.life;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y + state.camY, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    for (const f of state.floaters.slice(-3)) {
      const a = 1 - f.age / f.life;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = `1000 ${f.size}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(0,0,0,.45)';
      ctx.strokeText(f.text, f.x, f.y + state.camY);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y + state.camY);
      ctx.restore();
    }
  }

  resetGame();
  requestAnimationFrame(loop);
})();
