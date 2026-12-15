(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const canvas = $("gameCanvas") || document.querySelector("canvas");
  const ctx = canvas.getContext("2d");

  const ui = {
    startOverlay: $("startOverlay"),
    gameOverOverlay: $("gameOverOverlay"),
    startBtn: $("startBtn"),
    howBtn: $("howBtn"),
    help: $("controlsHelp"),
    retryBtn: $("retryBtn"),
    restartBtn: $("restartBtn"),
    scoreText: $("scoreText"),
    levelText: $("levelText"),
    healthText: $("healthText"),
    shieldText: $("shieldText"),
    missionTitle: $("missionTitle"),
    missionText: $("missionText"),
    missionMeter: $("missionMeter"),
    mentorText: $("mentorText"),
    toast: $("toast"),
    jumpBtn: $("jumpBtn"),
    shootBtn: $("shootBtn"),
    dashBtn: $("dashBtn")
  };

  const ASSETS = {
    backgrounds: [
      "assets/backgrounds/bg-blue-nebula.png",
      "assets/backgrounds/bg-lava-asteroid-field.png",
      "assets/backgrounds/bg-nebula-citadel.png",
      "assets/backgrounds/bg-orbital-station-ring.png",
      "assets/backgrounds/bg-crystal-comet-field.png",
      "assets/backgrounds/bg-asteroid-battlefield.png"
    ],
    enemy: "assets/original-v2/enemy.webp",
    boss: "assets/sprites/boss_mothership_sheet.png",
    bosses: [
      "assets/original-v2/boss-1.webp",
      "assets/original-v2/boss-2.webp",
      "assets/original-v2/boss-3.webp",
      "assets/original-v2/boss-4.webp",
      "assets/original-v2/boss-5.webp",
      "assets/original-v2/boss-6.webp",
      "assets/original-v2/boss-7.webp",
      "assets/original-v2/boss-8.webp"
    ],
    asteroid: "assets/sprites/asteroid_sheet.png",
    core: "assets/sprites/star_crystal.png",
    shield: "assets/sprites/shield_pickup.png",
    time: "assets/sprites/time_pickup.png",
    player: "assets/original-v2/pilot.webp"
  };

  const LEVELS = [
    {
      name: "Crash Landing",
      zone: "Lunar Debris Field",
      mission: "Collect 12 star cores, survive the longer asteroid route, defeat the Asteroid Warden, and reach the rescue portal.",
      tip: "Pilot Nova: Pace your jumps. The first boss waits near the portal, so collect shields before the final stretch.",
      bg: 0,
      width: 5200,
      cores: 12,
      enemies: 8,
      boss: true,
      bossName: "Asteroid Warden",
      bossHp: 18,
      bossSprite: 0,
      bossColor: "#ff8a2a",
      hazard: "meteor"
    },
    {
      name: "Asteroid Platforms",
      zone: "Broken Belt",
      mission: "Cross extended moving platforms, collect 14 star cores, and defeat the Belt Crusher.",
      tip: "Moving platforms carry you. Wait for the right rhythm, then dash across the wider gaps.",
      bg: 1,
      width: 6100,
      cores: 14,
      enemies: 11,
      boss: true,
      bossName: "Belt Crusher",
      bossHp: 22,
      bossSprite: 1,
      bossColor: "#ff6b1a",
      hazard: "laser"
    },
    {
      name: "Pirate Outpost",
      zone: "Outer Relay",
      mission: "Fight through pirate patrols, collect 16 star cores, and destroy the Rogue Captain drone.",
      tip: "Shoot drones before jumping into their patrol path. Boss lasers are easier to dodge from mid-range.",
      bg: 2,
      width: 7000,
      cores: 16,
      enemies: 14,
      boss: true,
      bossName: "Rogue Captain",
      bossHp: 26,
      bossSprite: 2,
      bossColor: "#ff2fd6",
      hazard: "mine"
    },
    {
      name: "Crystal Nebula Ruins",
      zone: "Violet Cloud",
      mission: "Activate the crystal path, collect 18 cores, survive plasma traps, and defeat the Crystal Sentinel.",
      tip: "Shield dash gives a short burst and reduces incoming damage. Save it for the boss arena.",
      bg: 4,
      width: 7900,
      cores: 18,
      enemies: 16,
      boss: true,
      bossName: "Crystal Sentinel",
      bossHp: 30,
      bossSprite: 3,
      bossColor: "#a855ff",
      hazard: "plasma"
    },
    {
      name: "Space Station Wreckage",
      zone: "Orbit Ring",
      mission: "Recover 20 station cores, clear drone fire, and defeat the Orbital Enforcer.",
      tip: "Watch for floating drone fire. Jump, shoot, then keep moving through the station debris.",
      bg: 3,
      width: 8600,
      cores: 20,
      enemies: 18,
      boss: true,
      bossName: "Orbital Enforcer",
      bossHp: 34,
      bossSprite: 4,
      bossColor: "#45c7ff",
      hazard: "laser"
    },
    {
      name: "Comet Foundry",
      zone: "Ice Tail",
      mission: "Cross the long icy foundry, collect 21 cryo-cores, and defeat the Frost Mothership.",
      tip: "Ice platforms are slippery. Release movement earlier than normal and use double jump to correct mistakes.",
      bg: 4,
      width: 9200,
      cores: 21,
      enemies: 20,
      boss: true,
      bossName: "Frost Mothership",
      bossHp: 38,
      bossSprite: 5,
      bossColor: "#7ee7ff",
      hazard: "meteor"
    },
    {
      name: "NOVA-X Fortress",
      zone: "Enemy Capital",
      mission: "Break through fortress platforms, collect 23 cores, and defeat the Gate Commander.",
      tip: "The fortress has the hardest jumps. Use double jump only after your first jump reaches peak height.",
      bg: 5,
      width: 9700,
      cores: 23,
      enemies: 22,
      boss: true,
      bossName: "Gate Commander",
      bossHp: 42,
      bossSprite: 6,
      bossColor: "#ff3030",
      hazard: "mine"
    },
    {
      name: "Final Gate",
      zone: "Starfall Core",
      mission: "Collect 24 final cores, defeat the NOVA-X Commander, and escape through the portal.",
      tip: "Final mission. Keep distance, shoot the boss core, and collect shield pickups when they appear.",
      bg: 0,
      width: 10400,
      cores: 24,
      enemies: 24,
      boss: true,
      bossName: "NOVA-X Commander",
      bossHp: 50,
      bossSprite: 7,
      bossColor: "#ff2fd6",
      hazard: "plasma"
    }
  ];

  const Progress = (window.SpacePilotNovaX || window.SpacePilotVerdantis || window.SpacePilotCryon || window.SpacePilotLuminara || window.SpacePilotVulcanis || window.SpacePilotAsterion) ? window.SpacePilotProgress.scope((window.SpacePilotNovaX || window.SpacePilotVerdantis || window.SpacePilotCryon || window.SpacePilotLuminara || window.SpacePilotVulcanis || window.SpacePilotAsterion).saveKey) : window.SpacePilotProgress;
  const chapter = window.SpacePilotNovaX || window.SpacePilotVerdantis || window.SpacePilotCryon || window.SpacePilotLuminara || window.SpacePilotVulcanis || window.SpacePilotAsterion || null;
  const chapterName=chapter?.name||'Asterion', missionOffset=chapter?.offset||0;
  const previousKey=chapter?.previousKey||(window.SpacePilotVulcanis?window.SpacePilotAsterion.saveKey:null);
  const previousName=chapter?.previousName||'Asterion';
  function hasChapterProgress(saved,scope,chapterApi){return saved.completed.some(Boolean)||!!scope.restore(saved.run,chapterApi.createLevel(saved.current),saved.current);}
  function chapterUnlocked(){return !previousKey||hasChapterProgress(profile,Progress,chapter)||window.SpacePilotProgress.scope(previousKey).load(storage,5).completed.every(Boolean);}
  const activeLevels = chapter ? window.SpacePilotCampaignBosses.prepare(chapter) : LEVELS;
  const buildLevel = index => chapter ? window.SpacePilotCampaignBosses.build(chapter,activeLevels,index) : makeLevel(index);
  let storage=null;try { storage=window.localStorage; } catch {}
  // Refuse a write from an old flight after another tab advances or resets this chapter.
  let previous,conflict=false;
  try{previous=storage.getItem(Progress.KEY);}catch{}
  const flightStore={setItem(key,value){
    if(conflict||storage.getItem(key)!==previous){conflict=true;throw Error('Checkpoint changed');}
    if(value!==previous){storage.setItem(key,value);previous=value;}
  }};
  let profile=Progress.load(storage,activeLevels.length);
  try{if(!storage?.getItem(Progress.KEY))profile.settings.reducedMotion=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;}catch{profile.settings.reducedMotion=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;}
  try{if(chapter&&!storage?.getItem(Progress.KEY)&&storage?.getItem(window.SpacePilotProgress.KEY))profile.settings=window.SpacePilotProgress.load(storage,8).settings;}catch{}
  try{if(previousKey&&!storage?.getItem(Progress.KEY))profile.settings=window.SpacePilotProgress.scope(previousKey).load(storage,5).settings;}catch{}
  let point=null,dirty=false,saveClock=0,writeAvailable=true;
  const view={width:640,height:820,zoom:1,dpr:1,windowWidth:0,windowHeight:0};
  const held=new Map();
  const WORLD_H = 820;
  const PLAYER = {
    x: 80,
    y: 420,
    w: 34,
    h: 58,
    vx: 0,
    vy: 0,
    dir: 1,
    onGround: false,
    jumps: 0,
    jumpBuffer: 0,
    maxJumps: 2,
    shootCd: 0,
    dashCd: 0,
    invuln: 0,
    checkpointX: 80,
    checkpointY: 420
  };

  const state = {
    status: "menu",
    level: profile.current,
    score: profile.score,
    health: 100,
    shield: 0,
    lives: 3,
    cores: 0,
    enemiesDefeated: 0,
    time: 0,
    cameraX: 0,
    cameraY: 0,
    shake: 0,
    lastScorePost: 0,
    world: null,
    keys: Object.create(null),
    touch: { left: false, right: false, jump: false, shoot: false, dash: false }
  };

  const images = {};
  const CACHE_BUSTER = "sp-bosses-v1-3-2";
  const GAME_ROOT = "/games/space-pilot-platformer/";
  const audio = {
    ctx: null,
    muted: false,
    sfxGain: null,
    musicGain: null,
    music: null,
    currentMusicLevel: -1,
    ensure() {
      if (this.muted) return;
      try {
        if (!this.ctx) {
          this.ctx = new (window.AudioContext || window.webkitAudioContext)();
          this.sfxGain = this.ctx.createGain();
          this.musicGain = this.ctx.createGain();
          this.sfxGain.gain.value = profile.settings.effects;
          this.musicGain.gain.value = profile.settings.music;
          this.sfxGain.connect(this.ctx.destination);
          this.musicGain.connect(this.ctx.destination);
        }
        if (this.ctx.state === "suspended") this.ctx.resume?.();
      } catch {
        this.muted = true;
      }
    },
    tone(freq = 440, dur = 0.08, type = "sine", gain = 0.035, dest = null) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const amp = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      amp.gain.setValueAtTime(gain, now);
      amp.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(amp).connect(dest || this.sfxGain || this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    },
    beep(freq = 440, dur = 0.08, type = "sine", gain = 0.035) {
      this.tone(freq, dur, type, gain, this.sfxGain);
    },
    startMusic(levelIndex = 0) {
      if (this.muted || profile.settings.music===0) return;
      this.ensure();
      if (!this.ctx || this.muted) return;
      if (this.currentMusicLevel === levelIndex && this.music) return;
      this.stopMusic();

      if(chapter){this.music=window.SpacePilotChapterAudio.music(this,levelIndex,()=>state.world?PLAYER.x/state.world.width:0);this.currentMusicLevel=levelIndex;return;}
      const scale = [130.81, 146.83, 164.81, 196.00, 220.00, 246.94, 261.63, 293.66];
      const root = scale[levelIndex % scale.length];
      const now = this.ctx.currentTime;
      const padFilter = this.ctx.createBiquadFilter();
      padFilter.type = "lowpass";
      padFilter.frequency.setValueAtTime(900 + levelIndex * 85, now);
      padFilter.Q.value = 0.75;

      const padGain = this.ctx.createGain();
      padGain.gain.setValueAtTime(0.0001, now);
      padGain.gain.exponentialRampToValueAtTime(0.52, now + 1.2);
      padFilter.connect(padGain).connect(this.musicGain || this.ctx.destination);

      const delay = this.ctx.createDelay(1.2);
      const feedback = this.ctx.createGain();
      delay.delayTime.value = 0.34;
      feedback.gain.value = 0.26;
      delay.connect(feedback).connect(delay);
      delay.connect(this.musicGain || this.ctx.destination);

      const nodes = [padFilter, padGain, delay, feedback];
      const chord = [root, root * 1.5, root * 2, root * 2.5];
      chord.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = i % 2 ? "triangle" : "sawtooth";
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.value = (i - 1.5) * 4;
        g.gain.value = 0.055 / (i + 1);
        osc.connect(g).connect(padFilter);
        osc.start(now);
        nodes.push(osc, g);
      });

      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.type = "sine";
      lfo.frequency.value = 0.055 + levelIndex * 0.005;
      lfoGain.gain.value = 260;
      lfo.connect(lfoGain).connect(padFilter.frequency);
      lfo.start(now);
      nodes.push(lfo, lfoGain);

      let step = 0;
      const pattern = [0, 2, 4, 7, 5, 3, 6, 4, 1, 4, 6, 9];
      const timer = setInterval(() => {
        if (!this.ctx || this.muted || !this.music) return;
        const note = root * Math.pow(2, (pattern[step % pattern.length] + (levelIndex % 3)) / 12);
        const bass = root / 2;
        this.tone(note, 0.18, "triangle", 0.014, delay);
        if (step % 4 === 0) this.tone(bass, 0.28, "sine", 0.018, this.musicGain);
        if (step % 8 === 6) this.tone(root * 3, 0.08, "sine", 0.009, delay);
        step += 1;
      }, 360);

      this.music = { nodes, timer, padGain };
      this.currentMusicLevel = levelIndex;
    },
    stopMusic() {
      if (!this.music) return;
      const m = this.music;
      if (m.timer) clearInterval(m.timer);
      try {
        if (this.ctx && m.padGain) {
          const now = this.ctx.currentTime;
          m.padGain.gain.cancelScheduledValues(now);
          m.padGain.gain.setValueAtTime(Math.max(0.0001, m.padGain.gain.value || 0.0001), now);
          m.padGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
        }
        setTimeout(() => {
          for (const n of m.nodes || []) {
            try { n.stop?.(); } catch {}
            try { n.disconnect?.(); } catch {}
          }
        }, 420);
      } catch {}
      this.music = null;
      this.currentMusicLevel = -1;
    },
    jump() { this.beep(520, 0.08, "triangle", 0.025); },
    collect() { this.beep(880, 0.07, "sine", 0.03); },
    shoot() { this.beep(720, 0.05, "square", 0.018); },
    hurt() { this.beep(100, 0.14, "sawtooth", 0.04); },
    boom() { this.beep(82, 0.2, "sawtooth", 0.05); },
    boss() { this.beep(55, 0.35, "sawtooth", 0.055); },
    power() { this.beep(980, 0.1, "triangle", 0.04); }
  };

  if(chapter){for(const name of ['jump','collect','shoot','hurt','boom','boss','power'])audio[name]=()=>window.SpacePilotChapterAudio.effect(audio,name);}

  function loadImage(key, src, options = {}) {
    const img = new Image();
    img.decoding = "async";
    img.spriteCols = options.cols || 0;
    img.spriteRows = options.rows || 0;
    img.assetKey = key;
    img.assetSrc = src;

    const absoluteOrSpecial = /^(https?:|data:|blob:|\/)/i.test(src);
    const candidates = absoluteOrSpecial
      ? [src]
      : Array.from(new Set([
          src,
          `./${src}`,
          `${GAME_ROOT}${src}`
        ]));

    let attempt = 0;
    const withVersion = (url) => {
      if (/^(data:|blob:)/i.test(url)) return url;
      const joiner = url.includes("?") ? "&" : "?";
      return `${url}${joiner}v=${CACHE_BUSTER}`;
    };
    const tryCandidate = () => {
      img.failed = false;
      img.src = withVersion(candidates[attempt]);
    };

    img.onload = () => {
      img.failed = false;
      img.loadedSrc = img.src;
    };
    img.onerror = () => {
      attempt += 1;
      if (attempt < candidates.length) {
        tryCandidate();
        return;
      }
      img.failed = true;
      console.warn(`[Space Pilot Platformer] Missing asset for ${key}:`, src, candidates);
    };

    images[key] = img;
    tryCandidate();
    return img;
  }

  if (!chapter) {
  ASSETS.backgrounds.forEach((src, i) => loadImage(`bg${i}`, src));
  loadImage("enemy", ASSETS.enemy);
  loadImage("boss", ASSETS.boss, { cols: 2, rows: 2 });
  loadImage(`boss${profile.current}`, ASSETS.bosses[profile.current], { cols: 2, rows: 2 });
  loadImage("platformArt", "assets/original-v2/platforms.webp");
  loadImage("itemArt", "assets/original-v2/items.webp");
  loadImage("asteroid", ASSETS.asteroid);
  loadImage("core", ASSETS.core);
  loadImage("shield", ASSETS.shield);
  loadImage("time", ASSETS.time);
  loadImage("player", ASSETS.player);

  } else {
    if(!window.SpacePilotVulcanis&&!window.SpacePilotLuminara&&!window.SpacePilotCryon&&!window.SpacePilotVerdantis&&!window.SpacePilotNovaX)['crash','salvage','refuge','relay','gate'].forEach((name,i)=>loadImage('chapterBg'+i,'assets/asterion/'+name+'.webp'));
    loadImage('chapterPilot','assets/asterion/pilot.webp');
    loadImage('chapterObjects','assets/asterion/objects.webp');
    loadImage('chapterDevices','assets/asterion/devices.webp');
    loadImage('campaignBosses','assets/campaign-bosses/'+window.SpacePilotCampaignBosses.designs[chapterName].file+'.webp');
  }

  const PILOT_SPRITE = { cols: 6, rows: 4, idle: 0, run: 1, jump: 2, shoot: 3 };
  const BOSS_SPRITE = { cols: 2, rows: 2, idle: 0, shield: 1, attack: 2, damaged: 3 };

  function ready(img) {
    return !!(img && img.complete && img.naturalWidth > 0);
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function rand(seed) {
    let x = Math.sin(seed * 999.91) * 10000;
    return x - Math.floor(x);
  }

  function postScore(final = false) {
    const score = Math.max(0, Math.floor(state.score));
    if (!final && Math.abs(score - state.lastScorePost) < 150) return;
    state.lastScorePost = score;
    try {
      window.parent?.postMessage({ type: "GG_SCORE", game: "space-pilot-platformer", score, final }, "*");
      window.parent?.postMessage({ type: "gg:score", slug: "space-pilot-platformer", score, final }, "*");
    } catch {}
  }

  function toast(text) {
    ui.toast.textContent = text;
    ui.toast.classList.remove("hidden");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => ui.toast.classList.add("hidden"), 1500);
  }

  function resize() {
    const viewportChanged=view.windowWidth!==window.innerWidth||view.windowHeight!==window.innerHeight;view.windowWidth=window.innerWidth;view.windowHeight=window.innerHeight;
    const box=canvas.parentElement.getBoundingClientRect(),dpr=Math.max(1,Math.min(2,window.devicePixelRatio||1));
    const width=Math.max(1,box.width),height=Math.max(1,box.height);
    const maxZoom=chapter===window.SpacePilotAsterion?1.24:1;
    view.zoom=Math.min(maxZoom,width/640,height/360);view.width=width/view.zoom;view.height=height/view.zoom;view.dpr=dpr;
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    canvas.style.width='100%';canvas.style.height='100%';
    ctx.setTransform(dpr*view.zoom,0,0,dpr*view.zoom,0,0);ctx.imageSmoothingEnabled=true;
    if(state.world)updateCamera(true);
    if(window.__wgaGameTab?.fullscreen){window.__wgaGameTab.fullscreen.dispose();window.__wgaGameTab.fullscreen=null;}
    if(viewportChanged)clearInput();
  }
  function updateCamera(snap=false,dt=.033){
    const w=state.world;if(!w)return;
    const x=clamp(PLAYER.x-view.width*.35,0,Math.max(0,w.width-view.width));
    const y=view.height>=WORLD_H?WORLD_H-view.height:clamp(PLAYER.y-view.height*.56,0,WORLD_H-view.height);
    state.cameraX+=(x-state.cameraX)*(snap?1:Math.min(1,dt*7));state.cameraY+=(y-state.cameraY)*(snap?1:Math.min(1,dt*7));
  }

  function makeLevel(index) {
    const spec = LEVELS[index];
    const platforms = [];
    const enemies = [];
    const cores = [];
    const hazards = [];
    const pickups = [];
    const projectiles = [];
    const enemyShots = [];
    const particles = [];
    const planets = [];
    const stars = [];

    // Ground and asteroid base chunks: longer routes with wider gaps on later levels.
    let x = 0;
    while (x < spec.width) {
      const difficulty = 1 + index * 0.11;
      const gapChance = 0.68 - index * 0.018;
      const gap = x > 420 && rand(x + index * 19) > gapChance ? 130 + rand(x) * (135 + index * 16) : 0;
      if (gap) x += gap;
      const y = 650 + Math.sin(x * 0.005 + index) * 42 + Math.sin(x * 0.011 + index) * 16;
      const w = 230 + rand(x + 3) * (245 / difficulty);
      platforms.push({ x, y, w, h: 46, type: "ground", color: "#53607c" });
      x += w;
    }

    // Floating platforms.
    const count = 25 + index * 5;
    for (let i = 0; i < count; i += 1) {
      const px = 340 + i * (spec.width - 840) / count + rand(i + index * 8) * 120;
      const py = 330 + rand(i * 13 + index) * 250;
      const moving = i % 5 === 2 || (index > 1 && i % 6 === 0) || (index > 4 && i % 8 === 1);
      platforms.push({
        x: px,
        y: py,
        ox: px,
        oy: py,
        w: 135 + rand(i + 20) * 95,
        h: 26,
        type: moving ? "moving" : (index === 5 && i % 4 === 0 ? "ice" : "float"),
        phase: rand(i + 40) * 6.28,
        range: moving ? 100 + rand(i + 50) * (85 + index * 10) : 0,
        speed: moving ? 0.75 + rand(i + 70) * (0.75 + index * 0.04) : 0
      });
    }

    // Boss arena and stairs near final portal.
    const arenaX = spec.width - 980;
    platforms.push({ x: arenaX, y: 620, w: 560, h: 34, type: index >= 5 ? "ice" : "float" });
    platforms.push({ x: arenaX + 80, y: 455, w: 170, h: 24, type: "moving", ox: arenaX + 80, oy: 455, phase: index * 0.7, range: 95, speed: 0.95 + index * 0.04 });
    platforms.push({ x: arenaX + 360, y: 430, w: 190, h: 24, type: "moving", ox: arenaX + 360, oy: 430, phase: index * 1.1, range: 100, speed: 0.9 + index * 0.04 });
    for (let i = 0; i < 5; i += 1) {
      platforms.push({ x: spec.width - 800 + i * 150, y: 570 - i * 52, w: 150, h: 24, type: "float" });
    }

    // Star cores. Extra cores are placed so players have route choices.
    for (let i = 0; i < spec.cores + 8; i += 1) {
      const p = platforms[2 + Math.floor(rand(i + index * 77) * (platforms.length - 4))];
      cores.push({
        x: p.x + 35 + rand(i + 17) * Math.max(20, p.w - 70),
        y: p.y - 44 - rand(i + 29) * 50,
        r: 17,
        taken: false,
        phase: rand(i + 99) * 6.28
      });
    }

    // Enemies.
    for (let i = 0; i < spec.enemies; i += 1) {
      const p = platforms[2 + Math.floor(rand(i + index * 133) * (platforms.length - 5))];
      const enemyHp = 2 + Math.floor(index / 3) + (i % 5 === 0 ? 1 : 0);
      const speed = 58 + index * 7 + rand(i + 9) * 20;
      enemies.push({
        x: p.x + 40 + rand(i + 5) * Math.max(30, p.w - 80),
        y: p.y - 42,
        vx: rand(i + 9) > 0.5 ? speed : -speed,
        w: 48,
        h: 34,
        hp: enemyHp,
        maxHp: enemyHp,
        homeX: p.x + p.w / 2,
        range: 135 + rand(i + 13) * (130 + index * 8),
        shoot: 0.8 + rand(i + 18) * Math.max(0.65, 1.8 - index * 0.08),
        type: i % 4 === 0 && index > 1 ? "turret" : "drone",
        alive: true,
        frame: Math.floor(rand(i + 32) * 4)
      });
    }

    // Hazards.
    const hazardCount = 14 + index * 4;
    for (let i = 0; i < hazardCount; i += 1) {
      hazards.push({
        x: 480 + i * (spec.width - 900) / hazardCount + rand(i + 222) * 110,
        y: 610 - rand(i + 19) * 150,
        w: 46,
        h: 46,
        type: spec.hazard,
        phase: rand(i + 3) * 6.28
      });
    }

    // Pickups.
    for (let i = 0; i < 7 + Math.floor(index / 2); i += 1) {
      const p = platforms[2 + Math.floor(rand(i + index * 55) * (platforms.length - 5))];
      pickups.push({
        x: p.x + p.w * 0.5,
        y: p.y - 86,
        r: 20,
        type: i % 2 === 0 ? "shield" : "time",
        taken: false,
        phase: rand(i + 12) * 6.28
      });
    }

    if (spec.boss) {
      const hp = spec.bossHp || (22 + index * 4);
      enemies.push({
        x: spec.width - 560,
        y: 360,
        vx: 0,
        w: 220,
        h: 140,
        hp,
        maxHp: hp,
        homeX: spec.width - 560,
        homeY: 350,
        range: 210 + index * 18,
        shoot: 0.55 + Math.max(0, 0.2 - index * 0.02),
        type: "boss",
        name: spec.bossName || "Void Guardian",
        bossSprite: typeof spec.bossSprite === "number" ? spec.bossSprite : index,
        bossColor: spec.bossColor || "#ff2fd6",
        alive: true,
        frame: 0,
        attackAnim: 0,
        hitFlash: 0,
        phase: index * 0.9
      });
    }

    for (let i = 0; i < 160; i += 1) {
      stars.push({
        x: rand(i + index * 401) * spec.width,
        y: rand(i + index * 607) * WORLD_H,
        r: 0.7 + rand(i + index * 709) * 2.2,
        layer: 0.15 + rand(i + index * 811) * 0.55
      });
    }

    for (let i = 0; i < 5; i += 1) {
      planets.push({
        x: 300 + rand(i + index * 91) * (spec.width - 600),
        y: 80 + rand(i + index * 92) * 250,
        r: 35 + rand(i + index * 93) * 85,
        hue: ["#36dfff", "#ff784a", "#b46aff", "#ffd44a", "#64ffb8"][i % 5],
        layer: 0.06 + i * 0.035
      });
    }

    return {
      spec,
      platforms,
      enemies,
      cores,
      hazards,
      pickups,
      projectiles,
      enemyShots,
      particles,
      planets,
      stars,
      portal: { x: spec.width - 140, y: 360, w: 70, h: 120, open: false },
      width: spec.width
    };
  }

  function resetPlayer(full = false) {
    PLAYER.x = 80;
    PLAYER.y = 420;
    PLAYER.vx = 0;
    PLAYER.vy = 0;
    PLAYER.dir = 1;
    PLAYER.jumps = 0;
    PLAYER.onGround = false;
    PLAYER.checkpointX = 80;
    PLAYER.checkpointY = 420;
    PLAYER.invuln = 1.5;
    if (full) {
      state.health = 100;
      state.shield = 0;
      state.lives = 3;
    }
  }

  function persist(){
    profile.current=state.level;profile.score=Math.floor(state.score);profile.best=Math.max(profile.best,Math.floor(state.score));
    if(state.world&&point)profile.run=Progress.snapshot(state,point);
    writeAvailable=Progress.save(flightStore,profile);
    if(writeAvailable)try{storage.setItem('wga_space_pilot_last_v1',Progress.KEY);}catch{}
    dirty=false;saveClock=0;homeStatus();
  }
  function homeStatus(){
    $('startBtn').textContent=profile.run?'Continue mission '+(profile.current+1+missionOffset):profile.completed.every(Boolean)?(chapter?'Replay '+chapterName+' finale':'Replay Final Gate'):(chapter?'Begin '+chapterName:'Start Mission');
    const unlocked=chapterUnlocked();$('startBtn').disabled=!unlocked;
    if(!unlocked)$('startBtn').textContent='Complete '+previousName+' to unlock';
    for(const name of ['vulcanis','luminara','cryon','verdantis','novax']){const next=$(name+'Link');if(next){const saved=window.SpacePilotProgress.scope('wga_space_pilot_'+name+'_v1').load(storage,5),ready=profile.completed.every(Boolean)||saved.completed.some(Boolean)||!!saved.run;next.hidden=!ready;$(name+'Lock').hidden=ready;}}
    $('newBtn').hidden=!profile.run&&!profile.completed.some(Boolean);
    $('saveStatus').textContent=!chapterUnlocked()?'Complete all five '+previousName+' missions on this browser to unlock '+chapterName+'. Browser storage must be available to carry completion between chapters.':!writeAvailable?'Browser storage is unavailable. This run stays in this tab.':profile.run?'Checkpoint saved on this device · Best '+profile.best:'Progress saves on this device · Best '+profile.best;
    if(conflict)$('saveStatus').textContent='Another tab changed this chapter. Reopen it to use the newer checkpoint.';
    $('missionList').replaceChildren();
    activeLevels.forEach((level,index)=>{const button=document.createElement('button');button.textContent=(index+1+missionOffset)+'. '+level.name+(profile.completed[index]?' · Complete':'');button.disabled=!unlocked||index>profile.unlocked;button.onclick=()=>{
      if(profile.run&&profile.current===index){continueCampaign();return;}
      if(profile.run&&!confirm('Switch missions? This replaces the current checkpoint in this chapter. Completed missions and your best score stay saved.'))return;
      state.level=index;startGame(false);
    };$('missionList').append(button);});
  }
  function placeAtCheckpoint(){
    if(!point)return;
    PLAYER.x=point.x;PLAYER.y=point.y;PLAYER.checkpointX=point.x;PLAYER.checkpointY=point.y;PLAYER.vx=PLAYER.vy=0;PLAYER.jumps=0;PLAYER.jumpBuffer=0;PLAYER.onGround=true;PLAYER.invuln=1.5;
    state.world.projectiles=[];state.world.enemyShots=[];clearInput();updateCamera(true);
  }
  function startGame(fresh=true){
    if(!chapterUnlocked())return;
    clearInput();audio.ensure();if($('menuDialog').open)$('menuDialog').close();
    if(fresh){profile={...Progress.clean(null,activeLevels.length),settings:profile.settings,best:profile.best};state.level=0;state.score=0;state.lives=3;}
    state.status='playing';state.health=100;state.shield=0;state.cores=0;state.enemiesDefeated=0;state.time=0;state.shake=0;
    state.world=buildLevel(state.level);resetPlayer(false);point=Progress.checkpoint(state.world,0,80);placeAtCheckpoint();
    ui.startOverlay.classList.add('hidden');ui.gameOverOverlay.classList.add('hidden');
    audio.startMusic(state.level);persist();if(chapter)showBriefing();toast('Mission '+(state.level+1+missionOffset)+': '+activeLevels[state.level].name);updateUI();
  }
  function continueCampaign(fromCard=false){
    if(!chapterUnlocked())return;
    state.level=profile.current;state.world=buildLevel(state.level);
    const saved=Progress.restore(profile.run,state.world,state.level);
    if(!saved){state.score=profile.score;state.lives=3;startGame(false);return;}
    Object.assign(state,{score:saved.score,time:saved.time,health:saved.health,shield:saved.shield,lives:saved.lives,cores:saved.cores,enemiesDefeated:saved.enemiesDefeated});
    point=saved.point;resetPlayer(false);placeAtCheckpoint();state.status='playing';
    ui.startOverlay.classList.add('hidden');ui.gameOverOverlay.classList.add('hidden');
    if(saved.failed){endGame(false,true);return;}
    updateUI();
    if(fromCard===true){
      if(chapter&&saved.time===0&&!saved.cores&&!saved.point.platform&&!state.world.objectives.some(o=>o.done)){
        showBriefing();return;
      }
      clearInput();state.status='paused';applySettings();
      $('checkpointStatus').textContent='Mission '+(state.level+1+missionOffset)+' / '+activeLevels[state.level].name+' / '+saved.cores+(saved.cores===1?' core saved. ':' cores saved. ')+activeLevels[state.level].tip;
      $('menuDialog').showModal();return;
    }
    audio.ensure();audio.startMusic(state.level);toast('Checkpoint restored');
  }
  function retryLevel(){state.score=Math.max(0,state.score-300);state.lives=3;startGame(false);}
  function nextLevel(){
    profile.completed[state.level]=true;profile.unlocked=Math.min(activeLevels.length-1,Math.max(profile.unlocked,state.level+1));
    state.score+=1200+state.level*260+state.lives*150;postScore(false);
    if(state.level>=activeLevels.length-1){endGame(true);return;}
    state.level++;startGame(false);
  }
  function endGame(win,restored=false){
    clearInput();state.status='ended';audio.stopMusic();if(!restored)persist();
    if(win){profile.run=null;Progress.save(flightStore,profile);homeStatus();}
    if(!restored)postScore(true);ui.gameOverOverlay.classList.remove('hidden');
    $('endKicker').textContent=win?'Odyssey Report':'Mission Failed';$('endTitle').textContent=win?(chapter?(chapter.winTitle||chapterName+' Restored'):'Portal Route Restored'):'Pilot Down';
    $('endText').textContent=win?'Final score: '+Math.floor(state.score)+'. '+(chapter?chapter.levels[4].report:'The eight-mission Starfall route is complete.'):'Score: '+Math.floor(state.score)+'. Retry this mission for 300 points or begin a new expedition.';
    const next=chapter&&document.querySelector('#startOverlay a[id$="Link"]');
    let continuation=ui.gameOverOverlay.querySelector('.route-link');
    if(next&&!continuation){const row=document.createElement('p');continuation=document.createElement('a');continuation.className='route-link';row.append(continuation);ui.gameOverOverlay.querySelector('.button-row').before(row);}
    if(continuation){continuation.hidden=!win||!next;if(next){continuation.href=next.href;continuation.dataset.chapterContinue='';continuation.textContent=next.textContent.replace(/\s*\(requires.*$/,'');}}
    updateUI();
  }
  function updateUI(){
    const w=state.world;if(!w)return;
    ui.scoreText.textContent=Math.floor(state.score);ui.levelText.textContent=(state.level+1+missionOffset)+'/'+(activeLevels.length+missionOffset);ui.healthText.textContent=Math.max(0,Math.round(state.health))+'%';ui.shieldText.textContent=Math.max(0,Math.round(state.shield))+'%';
    ui.missionTitle.textContent=w.spec.name+' · '+w.spec.zone;
    const boss=w.enemies.find(e=>e.type==='boss');ui.missionText.textContent=state.cores+'/'+w.spec.cores+' cores · '+(boss?.alive?boss.name+' '+Math.ceil(boss.hp)+'/'+boss.maxHp:'Boss defeated · Portal ready');
    if(chapter){const near=w.objectives.find(n=>!n.done&&Math.abs(PLAYER.x-n.x)<75&&Math.abs(PLAYER.y-n.y)<70);ui.missionText.textContent=state.cores+'/'+w.spec.cores+' cores · '+w.objectives.filter(n=>n.done).length+'/'+w.objectives.length+' '+w.spec.objective.toLowerCase()+(boss?.alive?' · '+boss.name+' '+Math.ceil(boss.hp)+'/'+boss.maxHp:'')+(near?' · '+(state.interactionHint||'Hold Fire here '+Math.floor(near.charge/.8*100)+'%'):'');}
    ui.missionMeter.style.width=Math.round(clamp(PLAYER.x/w.width,0,1)*100)+'%';ui.mentorText.textContent=state.interactionHint||w.spec.tip;
  }
  function damage(amount){
    if(PLAYER.invuln>0||state.status!=='playing')return;
    if(state.shield>0){const blocked=Math.min(state.shield,amount*1.3);state.shield-=blocked;amount=Math.max(0,amount-blocked*.65);}
    state.health-=amount;PLAYER.invuln=.75;state.shake=.28;audio.hurt();
    if(state.health<=0){state.lives--;if(state.lives<=0){endGame(false);return;}state.health=100;state.shield=20;placeAtCheckpoint();toast('Suit rebooted. Lives left: '+state.lives);}
    persist();
  }

  function addParticle(x, y, color, count = 10) {
    const w = state.world;
    for (let i = 0; i < (profile.settings.reducedMotion?Math.min(3,count):count); i += 1) {
      w.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 260,
        vy: (Math.random() - 0.5) * 220,
        life: 0.35 + Math.random() * 0.45,
        color,
        r: 2 + Math.random() * 4
      });
    }
  }

  function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function playerRect() {
    return { x: PLAYER.x - PLAYER.w / 2, y: PLAYER.y - PLAYER.h / 2, w: PLAYER.w, h: PLAYER.h };
  }

  function shoot() {
    if (PLAYER.shootCd > 0 || state.status !== "playing") return;
    const w = state.world;
    let vx=PLAYER.dir*680,vy=-20;
    if(profile.settings.aimAssist){const target=w.enemies.filter(e=>e.alive&&(e.x-PLAYER.x)*PLAYER.dir>25&&Math.abs(e.x-PLAYER.x)<520&&Math.abs(e.y-PLAYER.y)<220).sort((a,b)=>Math.hypot(a.x-PLAYER.x,a.y-PLAYER.y)-Math.hypot(b.x-PLAYER.x,b.y-PLAYER.y))[0];if(target){const dx=target.x-PLAYER.x,dy=target.y-PLAYER.y;if(Math.abs(dy/dx)<.6){const length=Math.hypot(dx,dy);vx=dx/length*680;vy=dy/length*680;}}}
    w.projectiles.push({
      x: PLAYER.x + PLAYER.dir * 24,
      y: PLAYER.y - 7,
      vx,
      vy,
      r: 5,
      life: 1.2,
      power: 1
    });
    PLAYER.shootCd = 0.18;
    audio.shoot();
  }

  function jump() {
    if (state.status !== "playing") return;
    PLAYER.jumpBuffer=.14;
    tryJump();
  }
  function tryJump(){
    if(PLAYER.jumpBuffer<=0)return;
    if (PLAYER.onGround || PLAYER.jumps < PLAYER.maxJumps) {
      PLAYER.jumpBuffer=0;
      PLAYER.vy = PLAYER.jumps === 0 ? -640 : -560;
      PLAYER.onGround = false;
      PLAYER.jumps += 1;
      addParticle(PLAYER.x, PLAYER.y + 28, "#36dfff", 7);
      audio.jump();
    }
  }

  function dash() {
    if (PLAYER.dashCd > 0 || state.status !== "playing") return;
    PLAYER.vx += PLAYER.dir * 520;
    PLAYER.dashCd = 1.25;
    PLAYER.invuln = Math.max(PLAYER.invuln, 0.25);
    state.shield = Math.min(100, state.shield + 5);
    addParticle(PLAYER.x - PLAYER.dir * 18, PLAYER.y, "#ffd44a", 12);
    audio.power();
  }

  function update(dt) {
    if (state.status !== "playing" || !state.world) return;
    const w = state.world;
    const index = state.level;
    state.time += dt;
    chapter?.updateWorld?.(w,state.time);
    for(const e of w.enemies)if(e.campaignGuardian)e.shielded=false;
    PLAYER.jumpBuffer=Math.max(0,PLAYER.jumpBuffer-dt);
    PLAYER.shootCd = Math.max(0, PLAYER.shootCd - dt);
    PLAYER.dashCd = Math.max(0, PLAYER.dashCd - dt);
    PLAYER.invuln = Math.max(0, PLAYER.invuln - dt);
    state.shake = Math.max(0, state.shake - dt);

    const left = state.keys.ArrowLeft || state.keys.KeyA || state.touch.left;
    const right = state.keys.ArrowRight || state.keys.KeyD || state.touch.right;
    const shootHeld = controllerFire || state.keys.KeyJ || state.touch.shoot;
    const useHeld = shootHeld || state.keys.KeyE;
    const dashHeld = state.keys.KeyK || state.keys.ShiftLeft || state.keys.ShiftRight || state.touch.dash;

    const accel = PLAYER.onGround ? 2200 : 1450;
    const maxSpeed = 360;
    if (left) {
      PLAYER.vx -= accel * dt;
      PLAYER.dir = -1;
    }
    if (right) {
      PLAYER.vx += accel * dt;
      PLAYER.dir = 1;
    }
    if (!left && !right && controllerAxis) {
      PLAYER.vx += controllerAxis * accel * dt;
      PLAYER.dir = Math.sign(controllerAxis);
    } else if (!left && !right) {
      PLAYER.vx *= Math.pow(chapter?.groundDrag?.(w,PLAYER)??0.0009, dt);
    }

    if (shootHeld) shoot();
    if (dashHeld) dash();

    PLAYER.vx = clamp(PLAYER.vx, -maxSpeed, maxSpeed);
    PLAYER.vy += 1480 * dt;
    PLAYER.vy = Math.min(950, PLAYER.vy);

    // Moving platforms.
    w.platforms.forEach((p) => {
      p.prevX = p.x;
      p.prevY = p.y;
      if (p.type === "moving") {
        p.x = p.ox + Math.sin(state.time * p.speed + p.phase) * p.range;
        p.y = p.oy + Math.sin(state.time * p.speed * 0.7 + p.phase) * 32;
      }
    });

    PLAYER.x += PLAYER.vx * dt;
    PLAYER.x = clamp(PLAYER.x, 20, w.width - 40);
    let pr = playerRect();

    // Horizontal platform collision.
    for (const p of w.platforms) {
      if (p.active===false||!rectsOverlap(pr, p)) continue;
      if (PLAYER.vx > 0) PLAYER.x = p.x - PLAYER.w / 2 - 0.1;
      if (PLAYER.vx < 0) PLAYER.x = p.x + p.w + PLAYER.w / 2 + 0.1;
      PLAYER.vx = 0;
      pr = playerRect();
    }

    PLAYER.y += PLAYER.vy * dt;
    PLAYER.onGround = false;
    pr = playerRect();

    for (const p of w.platforms) {
      if (p.active===false||!rectsOverlap(pr, p)) continue;
      const wasAbove = pr.y + pr.h - PLAYER.vy * dt <= p.y + 8;
      const wasBelow = pr.y - PLAYER.vy * dt >= p.y + p.h - 8;
      if (PLAYER.vy >= 0 && wasAbove) {
        PLAYER.y = p.y - PLAYER.h / 2;
        PLAYER.vy = 0;
        PLAYER.onGround = true;
        PLAYER.jumps = 0;
        if (p.type === "moving") PLAYER.x += (p.x - (p.prevX || p.x));
        if (p.type === "ice") PLAYER.vx *= 1.01;
        if(p.type!=='moving'&&p.type!=='phase'&&PLAYER.x>PLAYER.checkpointX+520){
          const candidate=Progress.checkpoint(w,w.platforms.indexOf(p),PLAYER.x-p.x);
          const safe=candidate&&!w.hazards.some(h=>Math.abs(h.x-candidate.x)<85&&Math.abs(h.y-candidate.y)<85);
          if(safe){point=candidate;PLAYER.checkpointX=point.x;PLAYER.checkpointY=point.y;dirty=true;toast('Checkpoint reached');}
        }
        pr = playerRect();
      } else if (PLAYER.vy < 0 && wasBelow) {
        PLAYER.y = p.y + p.h + PLAYER.h / 2;
        PLAYER.vy = 20;
        pr = playerRect();
      }
    }

    tryJump();

    if (PLAYER.y > WORLD_H + 180) {
      damage(35);
      PLAYER.x = PLAYER.checkpointX;
      PLAYER.y = PLAYER.checkpointY;
      PLAYER.vx = 0;
      PLAYER.vy = 0;
    }

    // Enemies.
    for (const e of w.enemies) {
      if (!e.alive) continue;
      if (e.type === "boss") {
        const enraged = e.hp < e.maxHp * 0.5;
        const speedBoost = enraged ? 1.35 : 1;
        e.x = e.homeX + Math.sin(state.time * (0.75 + index * 0.03) * speedBoost + e.phase) * e.range;
        e.y = e.homeY + Math.sin(state.time * (1.05 + index * 0.04) * speedBoost + e.phase) * (54 + index * 2);
        e.attackAnim = Math.max(0, (e.attackAnim || 0) - dt);
        e.hitFlash = Math.max(0, (e.hitFlash || 0) - dt);
      } else if (e.type !== "turret") {
        e.x += e.vx * dt;
        if (Math.abs(e.x - e.homeX) > e.range) {if(chapter)e.x=clamp(e.x,e.homeX-e.range,e.homeX+e.range);e.vx *= -1;}
        if(chapter&&e.type==='drone')e.y=e.homeY+Math.sin(state.time*2+e.phase)*18;
      }
      e.frame = (e.frame + dt * 7) % 4;
      const near = Math.abs(e.x - PLAYER.x) < (e.type === "boss" ? 900 : 520) && Math.abs(e.y - PLAYER.y) < 260;
      const visible=e.x>=state.cameraX-e.w/2&&e.x<=state.cameraX+view.width+e.w/2&&e.y>=state.cameraY-e.h/2&&e.y<=state.cameraY+view.height+e.h/2;
      if(!chapter||(near&&visible))e.shoot-=dt;else e.shoot=Math.max(.65,e.shoot);
      if (near && visible && e.shoot <= 0) {
        const dx = PLAYER.x - e.x;
        const dy = PLAYER.y - e.y;
        const len = Math.hypot(dx, dy) || 1;
        if (e.type === "boss") {
          const enraged = e.hp < e.maxHp * 0.5;
          const shots = enraged ? 5 : 3;
          const spread = enraged ? 0.44 : 0.28;
          const baseAngle = Math.atan2(dy, dx);
          for (let i = 0; i < shots; i += 1) {
            const offset = (i - (shots - 1) / 2) * spread;
            const angle = baseAngle + offset;
            w.enemyShots.push({
              x: e.x + Math.cos(angle) * 34,
              y: e.y + Math.sin(angle) * 20,
              vx: Math.cos(angle) * (430 + index * 18),
              vy: Math.sin(angle) * (430 + index * 18),
              r: enraged ? 9 : 8,
              life: 3.2,
              color: enraged ? "#ff315a" : "#ff2fd6"
            });
          }
          e.attackAnim = enraged ? 0.42 : 0.32;
          if (!chapter && Math.random() < 0.32 + index * 0.035) {
            w.hazards.push({
              x: clamp(PLAYER.x + (Math.random() - 0.5) * 260, 420, w.width - 260),
              y: clamp(PLAYER.y - 70, 230, 610),
              w: 42,
              h: 42,
              type: w.spec.hazard,
              phase: Math.random() * 6.28,
              temporary: 4.5
            });
          }
          e.shoot = chapter ? (enraged?1.15:1.65) : enraged ? Math.max(0.36, 0.58 - index * 0.025) : Math.max(0.48, 0.72 - index * 0.02);
        } else {
          w.enemyShots.push({
            x: e.x,
            y: e.y,
            vx: dx / len * 320,
            vy: dy / len * 320,
            r: 6,
            life: 3,
            color: "#ff784a"
          });
          e.shoot = Math.max(0.75, 1.1 - index * 0.05) + Math.random() * 1.05;
        }
      }
      if (rectsOverlap(playerRect(), { x: e.x - e.w / 2, y: e.y - e.h / 2, w: e.w, h: e.h })) {
        damage(e.type === "boss" ? 26 + index * 2 : 16);
      }
    }

    if(state.status!=='playing')return;
    // Hazards.
    for (const h of w.hazards) {
      if (h.temporary) h.temporary -= dt;
      if(chapter?.hazardActive&&!chapter.hazardActive(h,state.time,w))continue;
      const pulse = Math.sin(state.time * 3 + h.phase);
      if (rectsOverlap(playerRect(), { x: h.x - h.w / 2, y: h.y - h.h / 2, w: h.w, h: h.h })) {
        damage(pulse > -0.45 ? 16 : 8);
      }
    }

    w.hazards = w.hazards.filter((h) => !h.temporary || h.temporary > 0);

    if(state.status!=='playing')return;
    // Projectiles.
    for (const s of w.projectiles) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      for (const e of w.enemies) {
        if (!e.alive || s.dead) continue;
        const er = { x: e.x - e.w / 2, y: e.y - e.h / 2, w: e.w, h: e.h };
        if (rectsOverlap({ x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 }, er)) {
          s.dead = true;
          e.hp -= s.power*(e.campaignGuardian?1:(chapter?.damageMultiplier?.(e,w)??1));
          if (e.type === "boss") e.hitFlash = 0.22;
          addParticle(s.x, s.y, e.type === "boss" ? (e.bossColor || "#ff2fd6") : "#ff784a", 8);
          if (e.hp <= 0) {
            dirty=true;
            e.alive = false;
            state.enemiesDefeated += 1;
            state.score += e.type === "boss" ? 3000 + index * 550 : 240;
            addParticle(e.x, e.y, e.type === "boss" ? (e.bossColor || "#ff2fd6") : "#ff784a", e.type === "boss" ? 38 : 18);
            if (e.type === "boss") {
              const remaining=chapter&&!chapter.ready(w)?w.spec.objective.toLowerCase():state.cores<w.spec.cores?'collect remaining star cores':null;
              toast(`${e.name || "Boss"} defeated — ${remaining||'portal unlocking'}`);
              audio.boss();
            } else {
              audio.boom();
            }
          }
        }
      }
    }

    for (const s of w.enemyShots) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (!s.dead && rectsOverlap({ x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 }, playerRect())) {
        s.dead = true;
        damage(12);
      }
    }

    w.projectiles = w.projectiles.filter((s) => !s.dead && s.life > 0 && s.x > -100 && s.x < w.width + 100);
    w.enemyShots = w.enemyShots.filter((s) => !s.dead && s.life > 0);

    if(state.status!=='playing')return;
    // Collectibles.
    for (const c of w.cores) {
      if (c.taken) continue;
      const dx = PLAYER.x - c.x;
      const dy = PLAYER.y - c.y;
      if (dx * dx + dy * dy < 42 * 42) {
        dirty=true;
        c.taken = true;
        state.cores += 1; globalThis.WgaPassport?.award("space-pilot-platformer");
        state.score += 120;
        addParticle(c.x, c.y, "#ffd44a", 12);
        audio.collect();
      }
    }

    for (const p of w.pickups) {
      if (p.taken) continue;
      const dx = PLAYER.x - p.x;
      const dy = PLAYER.y - p.y;
      if (dx * dx + dy * dy < 46 * 46) {
        dirty=true;
        p.taken = true;
        if (p.type === "shield") {
          state.shield = Math.min(100, state.shield + 45);
          toast("Shield restored");
        } else {
          PLAYER.dashCd = 0;
          PLAYER.shootCd = 0;
          toast("Time charge ready");
        }
        state.score += 160;
        addParticle(p.x, p.y, p.type === "shield" ? "#64ffb8" : "#36dfff", 14);
        audio.power();
      }
    }

    if(chapter){const interaction=chapter.interact(w,PLAYER,useHeld,dt,state.time);state.interactionHint=interaction.blocked||(w.enemies.some(e=>e.alive&&e.shielded)?(chapter.shieldHint||'Guardian shield: ground all prism anchors'):'');if(interaction.completed){if(interaction.shield)state.shield=Math.min(100,state.shield+interaction.shield);state.score+=400;dirty=true;audio.power();addParticle(interaction.completed.x,interaction.completed.y,'#64ffb8',14);toast(interaction.shield?'Crew rescued · shield restored':interaction.completed.label+' secured');persist();}}
    // Portal.
    w.portal.open = (!chapter||chapter.ready(w)) && state.cores >= w.spec.cores && (!w.spec.boss || w.enemies.every((e) => e.type !== "boss" || !e.alive));
    if (rectsOverlap(playerRect(), { x: w.portal.x, y: w.portal.y, w: w.portal.w, h: w.portal.h })) {
      if (w.portal.open) {
        nextLevel();
        return;
      }
      const boss = w.enemies.find((e) => e.type === "boss" && e.alive);
      if (state.cores < w.spec.cores) {
        toast(`Need ${Math.max(0, w.spec.cores - state.cores)} more core(s)`);
      } else if (boss) {
        toast(`Defeat ${boss.name || "the boss"} to open the portal`);
      } else if(chapter&&!chapter.ready(w)){
        toast(w.spec.objective+": "+w.objectives.filter(n=>!n.done).length+" remaining. Hold Fire nearby.");
      } else {
        toast("Portal is charging");
      }
      PLAYER.vx = -120;
    }

    // Particles.
    for (const p of w.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 220 * dt;
      p.life -= dt;
    }
    w.particles = w.particles.filter((p) => p.life > 0);

    updateCamera(false,dt);
    saveClock+=dt;if(saveClock>=1&&(dirty||saveClock>=5))persist();

    updateUI();
    postScore(false);
  }

  function drawImageCover(img, x, y, w, h) {
    const iw = img.naturalWidth || img.width || 1;
    const ih = img.naturalHeight || img.height || 1;
    const scale = Math.max(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }

  function drawSpriteSheet(img, frame, x, y, w, h, rot = 0, flip = 1, cols = null, rows = null) {
    if (!ready(img)) return false;
    const spriteCols = Math.max(1, cols || img.spriteCols || (img.naturalWidth > 700 || img.naturalHeight > 700 ? 2 : 1));
    const spriteRows = Math.max(1, rows || img.spriteRows || spriteCols);
    const total = spriteCols * spriteRows;
    const f = Math.floor(frame || 0) % total;
    const sw = img.naturalWidth / spriteCols;
    const sh = img.naturalHeight / spriteRows;
    const sx = (f % spriteCols) * sw;
    const sy = Math.floor(f / spriteCols) * sh;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(flip, 1);
    ctx.drawImage(img, sx, sy, sw, sh, -w / 2, -h / 2, w, h);
    ctx.restore();
    return true;
  }

  function drawSpriteFrame(img, frame, cols, rows, x, y, w, h, rot = 0, flip = 1) {
    if (!ready(img)) return false;
    const total = cols * rows;
    const f = Math.floor(frame || 0) % total;
    const sw = img.naturalWidth / cols;
    const sh = img.naturalHeight / rows;
    const sx = (f % cols) * sw;
    const sy = Math.floor(f / cols) * sh;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(flip, 1);
    ctx.drawImage(img, sx, sy, sw, sh, -w / 2, -h / 2, w, h);
    ctx.restore();
    return true;
  }

  function getBossImage(e) {
    const rawIndex = typeof e.bossSprite === "number" ? e.bossSprite : state.level;
    const bossIndex = clamp(Math.floor(rawIndex), 0, ASSETS.bosses.length - 1);
    if (!images[`boss${bossIndex}`]) loadImage(`boss${bossIndex}`, ASSETS.bosses[bossIndex], {cols:2,rows:2});
    const preferredKeys = Array.from(new Set([`boss${bossIndex}`, `boss${state.level}`]));

    for (const key of preferredKeys) {
      if (ready(images[key])) return images[key];
    }
    return null;
  }

  function drawBossAssetMissing(e, color) {
    // This only appears if the level-specific PNG is missing or still loading.
    // The old mothership fallback is intentionally not used here, so incorrect boss art cannot appear.
    ctx.save();
    ctx.globalAlpha = 0.5 + Math.sin(state.time * 8) * 0.12;
    ctx.strokeStyle = color;
    ctx.fillStyle = "rgba(7,16,37,.78)";
    ctx.lineWidth = 3;
    ctx.shadowColor = color;
    ctx.shadowBlur = 18;
    roundRect(-100, -52, 200, 104, 22);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.72)";
    ctx.font = "700 10px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(e.name || "Guardian", 0, 68);
    ctx.restore();
  }

  function chapterDraw(name,arg){return !!(chapter&&window.SpacePilotArt.draw(name,{ctx,images,state,player:PLAYER,view,settings:profile.settings,screen:worldToScreen},arg));}

  function drawBackground() {
    if(chapterDraw('background'))return;
    const sw = view.width;
    const sh = view.height;
    const w = state.world;
    const bg = w ? images[`bg${w.spec.bg}`] : images.bg0;

    if (ready(bg)) {
      drawImageCover(bg, 0, 0, sw, sh);
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, sh);
      g.addColorStop(0, "#020510");
      g.addColorStop(0.5, "#0c1641");
      g.addColorStop(1, "#2a0a40");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, sw, sh);
    }

    if (!w) return;

    ctx.save();
    ctx.globalAlpha = 0.95;
    for (const planet of w.planets) {
      const px = planet.x - state.cameraX * planet.layer;
      const py = planet.y - state.cameraY * planet.layer * 0.4 + Math.sin((profile.settings.reducedMotion?0:state.time) * 0.2 + planet.x) * 10;
      if (px < -200 || px > sw + 200) continue;
      const grad = ctx.createRadialGradient(px - planet.r * 0.25, py - planet.r * 0.25, planet.r * 0.1, px, py, planet.r);
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(0.2, planet.hue);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, planet.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    for (const s of w.stars) {
      const px = (s.x - state.cameraX * s.layer) % (sw + 120);
      const py = (s.y - state.cameraY * s.layer * 0.6 + (profile.settings.reducedMotion?0:state.time) * (20 + s.layer * 40)) % (sh + 80);
      ctx.globalAlpha = 0.38 + s.layer * 0.7;
      ctx.fillStyle = s.layer > 0.45 ? "#ffffff" : "#8feaff";
      ctx.beginPath();
      ctx.arc(px < -20 ? px + sw + 120 : px, py < -20 ? py + sh + 80 : py, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Soft forward-motion streaks.
    ctx.save();
    ctx.strokeStyle = "rgba(120,220,255,.20)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 26; i += 1) {
      const y = (i * 73 + (profile.settings.reducedMotion?0:state.time) * 180) % (sh + 120) - 60;
      const x = (i * 137 + state.cameraX * 0.11) % (sw + 160) - 80;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 36, y + 20);
      ctx.stroke();
    }
    ctx.restore();
  }

  function worldToScreen(x, y) {
    const shakeX = state.shake > 0 && !profile.settings.reducedMotion ? (Math.random() - 0.5) * state.shake * 16 : 0;
    const shakeY = state.shake > 0 && !profile.settings.reducedMotion ? (Math.random() - 0.5) * state.shake * 12 : 0;
    return { x: x - state.cameraX + shakeX, y: y - state.cameraY + shakeY };
  }

  function roundRect(x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawPlatform(p) {
    if(chapterDraw('platform',p))return;
    const s = worldToScreen(p.x, p.y);
    if (s.x > view.width + 200 || s.x + p.w < -200 || s.y > view.height + 120 || s.y + p.h < -120) return;

    if (ready(images.platformArt)) {
      const art=images.platformArt, cell=art.naturalWidth/4;
      const kind=p.type==='ice'?3:p.type==='moving'?1:state.level%4;
      ctx.save();
      ctx.drawImage(art,kind*cell,art.naturalHeight*.19,cell,art.naturalHeight*.58,s.x,s.y-8,p.w,p.h+70);
      ctx.strokeStyle=p.type==='moving'?'#ffe59a':'#a9f3ff';ctx.globalAlpha=profile.settings.reducedMotion?.6:.5+Math.sin(state.time*2+p.x*.01)*.15;
      ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(s.x+5,s.y);ctx.lineTo(s.x+p.w-5,s.y);ctx.stroke();
      ctx.restore();return;
    }

    const top = p.type === "ice" ? "#8feaff" : p.type === "moving" ? "#ffd44a" : "#6f7fa2";
    ctx.save();
    ctx.shadowColor = top;
    ctx.shadowBlur = p.type === "moving" ? 18 : 10;
    ctx.fillStyle = "rgba(7,16,37,.92)";
    ctx.strokeStyle = top;
    ctx.lineWidth = 2;
    roundRect(s.x, s.y, p.w, p.h, 12);
    ctx.fill();
    ctx.stroke();

    ctx.globalAlpha = 0.55;
    ctx.fillStyle = top;
    for (let i = 0; i < p.w; i += 34) {
      ctx.fillRect(s.x + i + 8, s.y + 7, 18, 3);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function drawPilot() {
    if(chapterDraw('pilot'))return;
    const s = worldToScreen(PLAYER.x, PLAYER.y);
    const moving = PLAYER.onGround && Math.abs(PLAYER.vx) > 35;
    const blink = PLAYER.invuln > 0 && Math.floor((profile.settings.reducedMotion?0:state.time) * 18) % 2 === 0;
    if (blink) return;

    let animRow = PILOT_SPRITE.idle;
    let animSpeed = 5;
    if (PLAYER.shootCd > 0.04 || state.touch.shoot || state.keys.KeyJ) {
      animRow = PILOT_SPRITE.shoot;
      animSpeed = 12;
    } else if (!PLAYER.onGround) {
      animRow = PILOT_SPRITE.jump;
      animSpeed = 8;
    } else if (moving) {
      animRow = PILOT_SPRITE.run;
      animSpeed = 14;
    }

    const frame = animRow * PILOT_SPRITE.cols + Math.floor((profile.settings.reducedMotion?0:state.time) * animSpeed) % PILOT_SPRITE.cols;
    const bob = animRow === PILOT_SPRITE.idle ? Math.sin((profile.settings.reducedMotion?0:state.time) * 4) * 2 : 0;
    const drawW = 64;
    const drawH = 64;

    // Thumbnail-inspired jet flame and neon landing dust.
    if (!PLAYER.onGround || PLAYER.dashCd > 0.98) {
      ctx.save();
      const fx = s.x - PLAYER.dir * 30;
      const fy = s.y + 12 + bob;
      const flame = 24 + Math.sin((profile.settings.reducedMotion?0:state.time) * 40) * 5;
      ctx.translate(fx, fy);
      ctx.scale(PLAYER.dir, 1);
      ctx.shadowColor = "#36dfff";
      ctx.shadowBlur = 22;
      ctx.fillStyle = "rgba(54,223,255,.55)";
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(-flame, 1);
      ctx.lineTo(0, 10);
      ctx.closePath();
      ctx.fill();
      ctx.shadowColor = "#ffd44a";
      ctx.fillStyle = "rgba(255,212,74,.85)";
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.lineTo(-flame * 0.62, 2);
      ctx.lineTo(0, 7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.shadowColor = "#36dfff";
    ctx.shadowBlur = 12;
    const usedSprite = drawSpriteFrame(
      images.player,
      frame,
      PILOT_SPRITE.cols,
      PILOT_SPRITE.rows,
      s.x,
      s.y + bob,
      drawW,
      drawH,
      0,
      PLAYER.dir
    );
    ctx.restore();

    if (!usedSprite) {
      drawProceduralPilot(s, moving, bob);
    }

    if (state.shield > 0) {
      ctx.save();
      ctx.globalAlpha = 0.36 + Math.sin((profile.settings.reducedMotion?0:state.time) * 8) * 0.08;
      ctx.strokeStyle = "#64ffb8";
      ctx.shadowColor = "#64ffb8";
      ctx.shadowBlur = 18;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, 36, 48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawProceduralPilot(s, moving, bob) {
    const walk = Math.sin((profile.settings.reducedMotion?0:state.time) * 16) * (moving ? 1 : 0);
    ctx.save();
    ctx.translate(s.x, s.y + bob);
    ctx.scale(PLAYER.dir, 1);
    ctx.shadowColor = "#36dfff";
    ctx.shadowBlur = 14;

    // Legs
    ctx.strokeStyle = "#eaf7ff";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-8, 18);
    ctx.lineTo(-10 - walk * 7, 32);
    ctx.moveTo(8, 18);
    ctx.lineTo(10 + walk * 7, 32);
    ctx.stroke();

    // Body
    ctx.fillStyle = "#eaf7ff";
    roundRect(-15, -8, 30, 32, 10);
    ctx.fill();

    // Jetpack
    ctx.fillStyle = "#16223d";
    roundRect(-24, -4, 11, 28, 5);
    ctx.fill();

    // Helmet
    ctx.fillStyle = "#f5fbff";
    ctx.beginPath();
    ctx.arc(0, -24, 18, 0, Math.PI * 2);
    ctx.fill();

    // Visor
    const visor = ctx.createLinearGradient(-12, -30, 14, -17);
    visor.addColorStop(0, "#071025");
    visor.addColorStop(0.55, "#36dfff");
    visor.addColorStop(1, "#b46aff");
    ctx.fillStyle = visor;
    roundRect(-13, -31, 26, 14, 7);
    ctx.fill();

    // Arm blaster
    ctx.strokeStyle = "#ffd44a";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(12, -2);
    ctx.lineTo(26, -6 + walk * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawEnemy(e) {
    if(chapter&&e.alive&&e.campaignGuardian&&window.SpacePilotCampaignBosses.draw(ctx,images.campaignBosses,e,worldToScreen(e.x,e.y),state.time,profile.settings.reducedMotion))return;
    if(chapterDraw('enemy',e))return;
    if (!e.alive) return;
    const s = worldToScreen(e.x, e.y);
    if (s.x < -220 || s.x > view.width + 220 || s.y < -160 || s.y > view.height + 160) return;

    ctx.save();
    ctx.translate(s.x, s.y);
    const bossGlow = e.bossColor || "#ff2fd6";
    ctx.shadowColor = e.type === "boss" ? bossGlow : "#ff784a";
    ctx.shadowBlur = e.type === "boss" ? 26 : 16;

    if (e.type === "boss") {
      const bossImg = getBossImage(e);
      const enraged = e.hp < e.maxHp * 0.42;
      const bossFrame = (e.hitFlash || enraged)
        ? BOSS_SPRITE.damaged
        : (e.attackAnim > 0 ? BOSS_SPRITE.attack : (Math.sin((profile.settings.reducedMotion?0:state.time) * 2.6 + e.phase) > 0.72 ? BOSS_SPRITE.shield : BOSS_SPRITE.idle));
      const pulse = 1 + Math.sin((profile.settings.reducedMotion?0:state.time) * 5 + e.phase) * 0.025;

      if (bossImg) {
        drawSpriteSheet(
          bossImg,
          bossFrame,
          0,
          0,
          286 * pulse,
          190 * pulse,
          0,
          1,
          BOSS_SPRITE.cols,
          BOSS_SPRITE.rows
        );
      } else {
        drawBossAssetMissing(e, bossGlow);
      }
      ctx.fillStyle = "rgba(255,255,255,.88)";
      ctx.font = "700 12px system-ui";
      ctx.textAlign = "center";
      ctx.fillText(e.name || "Boss", 0, -96);
      ctx.fillStyle = "rgba(255,255,255,.18)";
      roundRect(-98, -84, 196, 10, 999);
      ctx.fill();
      ctx.fillStyle = bossGlow;
      roundRect(-98, -84, 196 * (e.hp / e.maxHp), 10, 999);
      ctx.fill();
    } else {
      const enemyFrame=(e.shoot<.35?4:e.hp<e.maxHp?8:0)+Math.floor(e.frame)%4;
      if (!drawSpriteSheet(images.enemy, enemyFrame, 0, 0, 72, 54, 0, e.vx < 0 ? -1 : 1, 4, 4)) {
        ctx.fillStyle = "#11182c";
        ctx.strokeStyle = "#ff784a";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, -20);
        ctx.lineTo(34, 12);
        ctx.lineTo(0, 22);
        ctx.lineTo(-34, 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawCore(c) {
    if(chapterDraw('core',c))return;
    if (c.taken) return;
    const s = worldToScreen(c.x, c.y + Math.sin((profile.settings.reducedMotion?0:state.time) * 3 + c.phase) * 8);
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate((profile.settings.reducedMotion?0:state.time) * 1.8 + c.phase);
    ctx.shadowColor = "#ffd44a";
    ctx.shadowBlur = 22;
    if (!(drawSpriteSheet(images.itemArt, 0, 0, 0, 44, 44, 0, 1, 4, 1) || drawSpriteSheet(images.core, 0, 0, 0, 38, 38))) {
      ctx.fillStyle = "#ffd44a";
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(16, 0);
      ctx.lineTo(0, 18);
      ctx.lineTo(-16, 0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPickup(p) {
    if(chapterDraw('pickup',p))return;
    if (p.taken) return;
    const s = worldToScreen(p.x, p.y + Math.sin((profile.settings.reducedMotion?0:state.time) * 3 + p.phase) * 8);
    ctx.save();
    ctx.shadowColor = p.type === "shield" ? "#64ffb8" : "#36dfff";
    ctx.shadowBlur = 20;
    if(!drawSpriteSheet(images.itemArt,p.type==='shield'?1:2,s.x,s.y,48,48,0,1,4,1))drawSpriteSheet(p.type === "shield" ? images.shield : images.time, 0, s.x, s.y, 44, 44);
    ctx.restore();
  }

  function drawHazard(h) {
    if(chapterDraw('hazard',h))return;
    const s = worldToScreen(h.x, h.y);
    const pulse = 0.75 + Math.sin(state.time * 4 + h.phase) * 0.25;
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.globalAlpha = (0.78 + pulse * 0.22) * (h.temporary ? clamp(h.temporary / 1.2, 0.25, 1) : 1);
    if (h.type === "laser" || h.type === "plasma") {
      ctx.strokeStyle = h.type === "laser" ? "#ff315a" : "#ff2fd6";
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 18;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-22, -28);
      ctx.lineTo(22, 28);
      ctx.moveTo(22, -28);
      ctx.lineTo(-22, 28);
      ctx.stroke();
    } else {
      ctx.rotate(state.time * 2 + h.phase);
      if(!drawSpriteSheet(images.platformArt,state.level%4,0,0,h.w*pulse,h.h*pulse,0,1,4,1))drawSpriteSheet(images.asteroid, h.phase * 3, 0, 0, h.w * pulse, h.h * pulse);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawPortal() {
    if(chapterDraw('portal'))return;
    const w = state.world;
    const p = w.portal;
    const s = worldToScreen(p.x + p.w / 2, p.y + p.h / 2);
    ctx.save();
    ctx.translate(s.x, s.y);
    const color = p.open ? "#64ffb8" : "#8a7dff";
    if(ready(images.itemArt)){
      ctx.globalAlpha=p.open?1:.65;
      drawSpriteSheet(images.itemArt,3,0,0,112,144,(profile.settings.reducedMotion?0:state.time)*.18,1,4,1);
      ctx.restore();return;
    }
    ctx.shadowColor = color;
    ctx.shadowBlur = 30;
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    for (let i = 0; i < 3; i += 1) {
      ctx.save();
      ctx.rotate((profile.settings.reducedMotion?0:state.time) * (0.8 + i * 0.25));
      ctx.beginPath();
      ctx.ellipse(0, 0, 36 + i * 9, 58 + i * 7, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = p.open ? "rgba(100,255,184,.16)" : "rgba(138,125,255,.12)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawProjectile(s, enemy = false) {
    if(chapterDraw('projectile',{...s,enemy}))return;
    const p = worldToScreen(s.x, s.y);
    ctx.save();
    ctx.shadowColor = enemy ? s.color || "#ff784a" : "#36dfff";
    ctx.shadowBlur = 16;
    ctx.fillStyle = enemy ? s.color || "#ff784a" : "#36dfff";
    ctx.beginPath();
    ctx.arc(p.x, p.y, s.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function draw() {
    const sw = view.width;
    const sh = view.height;
    ctx.clearRect(0, 0, sw, sh);
    drawBackground();

    const w = state.world;
    if (w) {
      w.platforms.forEach(drawPlatform);
      if(chapter)chapterDraw('objectives');
      if(point){const at=worldToScreen(point.x,point.y+29);ctx.save();ctx.strokeStyle='#8bffe0';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(at.x,at.y-3,28,6,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
      w.hazards.forEach(drawHazard);
      w.cores.forEach(drawCore);
      w.pickups.forEach(drawPickup);
      drawPortal();
      w.enemies.forEach(drawEnemy);
      w.projectiles.forEach((p) => drawProjectile(p, false));
      w.enemyShots.forEach((p) => drawProjectile(p, true));
      // Keep particle glow out of the next frame's full-screen horizon.
      ctx.save();
      for (const p of w.particles) {
        const s = worldToScreen(p.x, p.y);
        ctx.globalAlpha = clamp(p.life * 1.8, 0, 1);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(s.x, s.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawPilot();

      if (state.status === "menu") {
        ctx.save();
        ctx.globalAlpha = 0.16;
        ctx.fillStyle = "#ffffff";
        ctx.font = `900 ${Math.max(42, sw * 0.065)}px system-ui`;
        ctx.textAlign = "center";
        ctx.fillText("SPACE PILOT", sw / 2, sh * 0.45);
        ctx.restore();
      }
    }
  }

  let last = performance.now();
  let controllerAxis=0,controllerFire=false;
  const expedition = window.MovementPad?.({
    storageKey:'wga_pilot_pad_v1',west:'Fire / hold to use',east:'Shield dash',north:'Pause',
    activePlay:()=>state.status==='playing',
    selectable:()=>state.status==='menu',
    menu:()=>document.querySelector('dialog[open], .overlay:not(.hidden)'),
    back:menu=>{if(menu.id==='menuDialog')resume();},
    move:x=>controllerAxis=x,fire:v=>controllerFire=v,
    jump,dash,openMap:pause,setPaused:pause
  });
  function loop(now) {
    expedition?.poll();
    const dt = Math.min(0.033, (now - last) / 1000 || 0);
    last = now;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }


  function clearInput(){
    controllerAxis=0;controllerFire=false;
    state.keys=Object.create(null);for(const key of Object.keys(state.touch))state.touch[key]=false;
    for(const [id,item]of held){try{item.button.releasePointerCapture(id);}catch{}}held.clear();
    document.querySelectorAll('[data-held]').forEach(b=>delete b.dataset.held);
  }
  function bindButton(button,key,action){
    button.addEventListener('pointerdown',event=>{event.preventDefault();if(state.status!=='playing')return;audio.ensure();try{button.setPointerCapture(event.pointerId);}catch{}held.set(event.pointerId,{button,key});state.touch[key]=true;button.dataset.held='true';if(action)action();});
    const release=event=>{const item=held.get(event.pointerId);if(!item)return;held.delete(event.pointerId);state.touch[key]=[...held.values()].some(v=>v.key===key);if(!state.touch[key])delete button.dataset.held;};
    for(const name of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(name,release);
  }
  function applySettings(){
    const prefs=profile.settings;document.documentElement.style.setProperty('--button-scale',prefs.buttonScale);document.body.classList.toggle('left-handed',prefs.leftHanded);
    for(const [id,value,out]of [['musicVolume',Math.round(prefs.music*100),'musicValue'],['effectsVolume',Math.round(prefs.effects*100),'effectsValue'],['buttonScale',Math.round(prefs.buttonScale*100),'buttonValue']]){$(id).value=value;$(out).textContent=value+'%';}
    for(const key of ['leftHanded','aimAssist','reducedMotion'])$(key).checked=prefs[key];
    if(audio.ctx){audio.sfxGain.gain.setValueAtTime(prefs.effects,audio.ctx.currentTime);audio.musicGain.gain.setValueAtTime(prefs.music,audio.ctx.currentTime);}if(prefs.music===0)audio.stopMusic();
  }
  function pause(){
    clearInput();audio.stopMusic();if(state.status!=='playing')return;
    persist();state.status='paused';$('checkpointStatus').textContent=(conflict?'Another tab changed this chapter. Reopen it for the newer save. ':writeAvailable?'Checkpoint saved on this device. ':'Storage is unavailable. ')+activeLevels[state.level].tip;
    applySettings();if(!$('menuDialog').open)$('menuDialog').showModal();
  }
  function resume(){if(document.hidden)return;$('menuDialog').close();if(state.status==='paused'){clearInput();state.status='playing';audio.ensure();audio.startMusic(state.level);}}
  document.querySelectorAll('[data-dir]').forEach(b=>bindButton(b,b.dataset.dir));
  bindButton(ui.jumpBtn,'jump',jump);bindButton(ui.shootBtn,'shoot');bindButton(ui.dashBtn,'dash',dash);
  document.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||['INPUT','TEXTAREA','SELECT'].includes(event.target?.tagName))return;
    if((event.code==='KeyP'||event.code==='Escape')&&state.status==='playing'){event.preventDefault();pause();return;}
    if(state.status!=='playing'||$('menuDialog').open)return;
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','KeyA','KeyD','KeyW','KeyJ','KeyK','KeyE','ShiftLeft','ShiftRight'].includes(event.code)){event.preventDefault();state.keys[event.code]=true;audio.ensure();}
    if(['Space','KeyW','ArrowUp'].includes(event.code)&&!event.repeat)jump();
  });document.addEventListener('keyup',e=>{state.keys[e.code]=false;});
  $('menuBtn').onclick=pause;$('resumeBtn').onclick=resume;$('menuDialog').addEventListener('cancel',e=>{e.preventDefault();resume();});
  $('homeBtn').onclick=()=>{$('menuDialog').close();state.status='menu';clearInput();ui.startOverlay.classList.remove('hidden');homeStatus();};
  $('checkpointBtn').textContent='Return to checkpoint (−100)';$('checkpointBtn').onclick=()=>{state.score=Math.max(0,state.score-100);placeAtCheckpoint();persist();resume();};
  $('menuRetryBtn').onclick=()=>{if(confirm('Restart this mission? Its checkpoint, links and cores will reset and the score drops by up to 300.')){$('menuDialog').close();retryLevel();}};
  ui.startBtn.onclick=continueCampaign;ui.retryBtn.onclick=retryLevel;ui.restartBtn.onclick=()=>{if(confirm('Begin a new expedition? This replaces the current campaign. Your best score and settings are kept.'))startGame(true);};
  $('newBtn').onclick=ui.restartBtn.onclick;ui.howBtn.onclick=()=>ui.help.classList.toggle('visible');
  for(const [id,key,scale]of [['musicVolume','music',100],['effectsVolume','effects',100],['buttonScale','buttonScale',100]])$(id).addEventListener('input',e=>{profile.settings[key]=Number(e.target.value)/scale;applySettings();Progress.save(flightStore,profile);});
  for(const key of ['leftHanded','aimAssist','reducedMotion'])$(key).onchange=e=>{profile.settings[key]=e.target.checked;applySettings();Progress.save(flightStore,profile);};
  const root=document.documentElement,fullscreen=root.requestFullscreen||root.webkitRequestFullscreen;
  function fullscreenState(){const active=!!(document.fullscreenElement||document.webkitFullscreenElement);document.querySelectorAll('[data-pilot-fullscreen]').forEach(b=>{b.hidden=typeof fullscreen!=='function'||document.fullscreenEnabled===false;b.setAttribute('aria-label',active?'Exit Fullscreen':'Enter Fullscreen');b.setAttribute('aria-pressed',String(active));if(!b.classList.contains('fullscreen-icon'))b.textContent=active?'Exit Fullscreen':'Enter Fullscreen';});clearInput();resize();}
  async function toggleFullscreen(){if(typeof fullscreen!=='function')return;try{if(document.fullscreenElement||document.webkitFullscreenElement)await(document.exitFullscreen||document.webkitExitFullscreen).call(document);else await fullscreen.call(root);$('menuDialog').querySelector('[data-pilot-display-status]').textContent='';}catch{$('menuDialog').querySelector('[data-pilot-display-status]').textContent='Fullscreen is unavailable. You can keep playing in this tab.';}fullscreenState();}
  document.querySelectorAll('[data-pilot-fullscreen]').forEach(b=>b.onclick=toggleFullscreen);
  window.addEventListener('keydown',e=>{if(e.altKey&&e.key==='Enter'&&!e.repeat&&!['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName)){e.preventDefault();void toggleFullscreen();}},true);
  document.addEventListener('fullscreenchange',fullscreenState);document.addEventListener('webkitfullscreenchange',fullscreenState);
  window.addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});window.addEventListener('pagehide',()=>{if(state.status==='playing')persist();audio.stopMusic();clearInput();});
  window.addEventListener('resize',resize);if(window.ResizeObserver)new ResizeObserver(resize).observe(canvas.parentElement);
  function showBriefing(){
    clearInput();audio.stopMusic();state.status='briefing';
    const spec=activeLevels[state.level],dialog=$('storyDialog');$('storyTitle').textContent=(state.level+1+missionOffset)+'. '+spec.name;
    $('storyLines').replaceChildren(...spec.briefing.map(text=>{const p=document.createElement('p');p.textContent=text;return p;}));
    $('storyTask').textContent=spec.cores+' star cores · '+spec.objective+(spec.boss?' · Defeat '+spec.bossName:'')+(chapter===window.SpacePilotAsterion?' · '+spec.tip:'');
    dialog.showModal();
  }
  function launchBriefing(){if(state.status!=='briefing')return;$('storyDialog').close();state.status='playing';clearInput();audio.ensure();audio.startMusic(state.level);}
  if(chapter){$('readStoryBtn').onclick=()=>{$('menuDialog').close();showBriefing();};$('launchMission').onclick=launchBriefing;$('storyDialog').addEventListener('cancel',e=>{e.preventDefault();launchBriefing();});}
  state.world=buildLevel(profile.current);applySettings();resize();fullscreenState();homeStatus();updateUI();
  if(new URLSearchParams(location.search).get('resume')==='1'&&chapterUnlocked()){
    if(profile.run&&Progress.restore(profile.run,buildLevel(profile.current),profile.current))continueCampaign(true);
    else if(previousKey&&!profile.run&&!profile.completed.some(Boolean))startGame(false);
  }
  requestAnimationFrame(loop);
})();

