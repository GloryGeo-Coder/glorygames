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
    sky0: './assets/backgrounds/skyline-city.webp',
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

  function showPanel(title, text) {
    if (panelTitle) panelTitle.textContent = title;
    if (panelText) panelText.textContent = text;
    if (panel) panel.style.display = 'flex';
  }
  function hidePanel() {
    if (panel) panel.style.display = 'none';
    canvas.focus?.({preventScroll: true});
  }

  function resetGame() {
    state.running = false;
    state.paused = false;
    state.gameOver = false;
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
    showPanel('Stack Tower: Skyline Adventure', 'Build from the harbour to the clouds and the aurora. Land three perfect drops in each stage for a contract bonus. Four perfect drops earn a repair; use it to widen your tower.');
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

  function togglePause() {
    if (!state.running || state.gameOver) return;
    state.paused = !state.paused;
    if (state.paused) {
      stopMusic();
      setup.hidden=true;
      showPanel('Paused', 'Tap Start or Pause to continue.');
    } else {
      hidePanel();
      last=performance.now();
      startMusic();
    }
  }

  function endGame(reason, won = false) {
    if (state.gameOver) return;
    state.gameOver = true;
    state.running = false;
    state.paused = false;
    stopMusic();
    if(won && state.goal){
      if(state.mode==='daily'&&!challengeProfile.dates.includes(state.goal.day))challengeProfile.dates.push(state.goal.day);
      if(state.mode==='timed')challengeProfile.timedWins++;
      challenges.save(localStore,challengeProfile);
    }
    updateHUD();
    postScore('game_over');
    sfx(won?'focus':'gameover');
    setup.hidden=false;refreshSetup();
    showPanel(won?'Challenge complete':'Game Over', `${reason}\n\nHeight: ${state.height} • Score: ${Math.floor(state.score)} • Best: ${state.best}\nTap Start to try again.`);
  }

  function updateCamera(immediate = false) {
    const cur = state.current || state.stack[state.stack.length - 1];
    if (!cur) return;
    state.targetCamY = ch() * 0.42 - cur.y;
    if (immediate) state.camY = state.targetCamY;
  }

  function spawnNextBlock() {
    const top = state.stack[state.stack.length - 1];
    const w = Math.max(state.minWidth, top.w);
    const y = top.y - (BLOCK_H + GAP);
    const fromLeft = state.height % 2 === 0;
    const speedBase = 175 + Math.min(260, state.height * 10) + Math.min(110, state.combo * 7);
    const speed = speedBase;
    const x = fromLeft ? -w * 0.65 : cw() + w * 0.65;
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

  function isPerfectAlignment(offset) {
    return Math.abs(offset) <= Math.min(15, 10 + state.combo * .25);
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
    const overlapL = Math.max(curL, topL);
    const overlapR = Math.min(curR, topR);
    const overlap = overlapR - overlapL;

    sfx('drop');

    if (overlap <= 4) {
      createFalling(cur.x, cur.y, cur.w, cur.h, cur.d, cur.colorIdx, cur.texture, cur.vx * 0.25);
      state.current = null;
      state.shake = 10;
      endGame('The block missed the tower!');
      return;
    }

    const offset = cur.x - top.x;
    const perfect = isPerfectAlignment(offset);
    let newW = overlap;
    let newX = (overlapL + overlapR) / 2;

    if (perfect) {
      newW = Math.min(top.w + 2, Math.min(300, cw() * 0.62));
      newX = top.x;
      state.combo += 1;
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
    if (state.paused) { state.paused = false; hidePanel(); last=performance.now(); startMusic(); return; }
    dropBlock();
  }
  canvas.addEventListener('pointerdown', handleDropInteraction, { passive: false });
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || /^(BUTTON|INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName || '')) return;
    if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown') {
      e.preventDefault();
      handleDropInteraction(e);
    }
    if (e.key.toLowerCase() === 'p') togglePause();
    if (e.key.toLowerCase() === 'r') { resetGame(); startGame(); }
  });

  btnStart.onclick = () => {
    ensureAudio();
    if (state.gameOver) resetGame();
    if (!state.running) startGame();
    else if (state.paused) { state.paused = false; hidePanel(); last=performance.now(); startMusic(); }
    else startGame();
  };
  btnOverlay.onclick = () => {
    state.paused = state.running && !state.gameOver ? true : state.paused;
    stopMusic();
    setup.hidden=state.running;
    showPanel('How to play', 'Line up the moving block with the top floor. Tap the play area or Drop, or press Space, Enter or ↓.\n\n• Overhangs fall away. A complete miss ends the run.\n• Three perfect drops in a stage earn a contract bonus. Four earn a repair. Perfect drops also charge Focus to slow the next blocks.\n• Reach floor 10 for Cloud Gardens and floor 20 for Aurora Summit.\n• Pause keeps this tower in the open tab. Closing starts a fresh tower. Your best height, earned styles and completed challenges stay in this browser.');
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
      state.paused = !!(data.payload?.paused ?? data.paused);
      if (state.paused) stopMusic(); else if (state.running) startMusic();
    }
    if (type === 'GG_MUTE') {
      muted = !!(data.payload?.muted ?? data.muted);
      btnMute.textContent = muted ? 'Effects off' : 'Effects on';
      musicMuted = muted; btnMusic.textContent = musicMuted ? 'Music off' : 'Music on';
      if (muted) stopMusic(); else if(state.running&&!state.paused)startMusic();
    }
    if (type === 'GG_RESTART') { resetGame(); startGame(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { state.paused = true; stopMusic(); } });

  let last = performance.now();
  function loop(now) {
    const elapsed = Math.max(0, (now - last) / 1000);
    const dt = Math.min(0.033, elapsed);
    last = now;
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
    const shakeX = state.shake > 0 ? (Math.random() * 2 - 1) * state.shake : 0;
    const shakeY = state.shake > 0 ? (Math.random() * 2 - 1) * state.shake : 0;
    ctx.save();
    ctx.translate(shakeX, shakeY);

    drawBackground();
    drawTowerGuide();

    const blocks = [...state.stack];
    blocks.sort((a, b) => a.y - b.y);
    for (const b of blocks) drawBlock(b, state.camY, 1, 0);

    if (state.current) {
      const bob = Math.sin(state.current.phase) * 2.2;
      drawGhostLanding();
      drawBlock(state.current, state.camY + bob, 1, 0);
      drawDropLaser(state.current);
    }

    for (const f of state.falling) drawBlock(f, state.camY, Math.max(0, 1 - f.age / f.life), f.rot);

    drawParticlesAndFloaters();

    if (state.focusTimer > 0) {
      ctx.fillStyle = `rgba(34,197,94,${0.03 + Math.sin(now * 0.02) * 0.015})`;
      ctx.fillRect(0, 0, cw(), ch());
    }

    ctx.restore();

    if (state.paused && state.running) {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,.28)';
      ctx.fillRect(0, 0, cw(), ch());
      ctx.fillStyle = 'rgba(255,255,255,.94)';
      ctx.font = '1000 28px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('Paused', cw() * 0.5, ch() * 0.45);
      ctx.font = '800 14px system-ui';
      ctx.fillText('Tap Start or Pause to continue', cw() * 0.5, ch() * 0.50);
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

  function drawTowerGuide() {
    const top = state.stack[state.stack.length - 1];
    if (!top) return;
    const y = top.y + state.camY - 4;
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.strokeStyle = 'rgba(255,255,255,.8)';
    ctx.setLineDash([8, 10]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(top.x - top.w / 2, y);
    ctx.lineTo(top.x + top.w / 2, y);
    ctx.stroke();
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

  function drawDropLaser(cur) {
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.strokeStyle = 'rgba(255,255,255,.8)';
    ctx.setLineDash([5, 8]);
    ctx.beginPath();
    ctx.moveTo(cur.x, 0);
    ctx.lineTo(cur.x, ch());
    ctx.stroke();
    ctx.restore();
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
    for (const f of state.floaters) {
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
