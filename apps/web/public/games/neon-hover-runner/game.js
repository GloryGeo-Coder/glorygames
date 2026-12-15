(() => {
  "use strict";

  const canvas = document.getElementById("c");
  const ctx = canvas?.getContext("2d", { alpha: false });
  if (!canvas || !ctx) return;

  const $ = (id) => document.getElementById(id);
  const refs = {
    score: $("score"),
    best: $("best"),
    speed: $("speed"),
    lives: $("lives"),
    rewards: $("rewards"),
    combo: $("comboBadge"),
    zoneName: $("zoneName"),
    zoneNumber: $("zoneNumber"),
    missionText: $("missionText"),
    boostFill: $("boostFill"),
    boostLabel: $("boostLabel"),
    shieldFill: $("shieldFill"),
    shieldLabel: $("shieldLabel"),
    progressFill: $("progressFill"),
    progressLabel: $("progressLabel"),
    panel: $("panel"),
    panelTitle: $("panelTitle"),
    panelText: $("panelText"),
    btnStart: $("btnStart"),
    btnOverlay: $("btnOverlay"),
    uiPause: $("uiPause"),
    uiMute: $("uiMute"),
    uiRestart: $("uiRestart"),
  };

  const GAME_SLUG = "neon-hover-runner";
  const BEST_KEY = "gg_neon_hover_runner_best_v3";
  const CHECKPOINT_KEY = window.NeonCheckpoint.key;
  const WARMUP_LANES = [2, 3, 2, 1, 2];
  const LANES = [-0.8, -0.4, 0, 0.4, 0.8];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (a, b) => a + Math.random() * (b - a);
  const choose = (arr) => arr[(Math.random() * arr.length) | 0];

  // Every path exists; the original sprites remain as resilient fallbacks.
  const IMAGE_SOURCES = {
    player: ["./assets/v3/hovercraft.webp", "./assets/sprites/hovercraft.png"],
    riderAtlas: ["./assets/v3/rider.webp"],
    playerBoost: ["./assets/v3/hovercraft.webp", "./assets/sprites/hovercraft.png"],
    orb: ["./assets/v3/energy-orb.webp", "./assets/sprites/energy-orb.png"],
    boost: ["./assets/v3/boost.webp", "./assets/sprites/boost.png"], shield: ["./assets/v3/shield.webp", "./assets/sprites/shield.png"],
    magnet: ["./assets/v3/magnet.webp", "./assets/sprites/magnet.png"], barrier: ["./assets/v3/barrier.webp", "./assets/sprites/barrier.png"],
    mine: ["./assets/v3/mine.webp", "./assets/sprites/mine.png"], drone: ["./assets/v3/drone.webp"],
    bg1: ["./assets/v3/cyber-track.webp", "./assets/backgrounds/cyber-track.png"], bg2: ["./assets/v3/cyber-track-alt.webp", "./assets/backgrounds/cyber-track-alt.png"],
    bg3: ["./assets/v3/data-tunnel.webp", "./assets/v3/cyber-track.webp", "./assets/backgrounds/cyber-track.png"],
    bg4: ["./assets/v3/reactor-bridge.webp", "./assets/v3/cyber-track-alt.webp", "./assets/backgrounds/cyber-track-alt.png"],
    bg5: ["./assets/v3/cyber-track.webp", "./assets/backgrounds/cyber-track.png"]
  };

  const STORY = [
    "A rolling blackout swallows the skyline. The city’s last courier carries a backup signal to the power spine; gather energy to keep the board moving.",
    "A message from grid engineer Aya breaks through the static: the metro relay is failing. Boost across the transit lines before its signal fades.",
    "The blackout has corrupted the data tunnel. Chain pickups to stabilise Aya’s transmission and find a safe route to the reactor.",
    "The reactor bridge is under attack from security drones. Hold your line and survive long enough for Aya to open the core uplink.",
    "The final signal is scattered through Apex. Recover the data shards and race to the uplink to bring the city’s lights home."
  ];

  const LEVELS = [
    {
      name: window.NeonCheckpoint.names[0],
      objective: "Collect 12 energy orbs while learning the lanes.",
      missionType: "orbs",
      target: 12,
      goal: 1100,
      bg: "bg1",
      speedBonus: 0.00,
      lanes: 5,
      colors: { sky: "#071426", fog: "rgba(69,220,255,.12)", left: "rgba(69,220,255,.85)", right: "rgba(255,84,208,.75)", track: "#101d3d", accent: "#45dcff" },
      spawn: { obstacleMin: 0.85, obstacleMax: 1.18, pickupMin: 0.56, pickupMax: 0.82, doubleChance: 0.18 },
      music: [165, 220, 247, 330, 247, 220],
    },
    {
      name: window.NeonCheckpoint.names[1],
      objective: "Use boost 2 times and keep the delivery core moving.",
      missionType: "boosts",
      target: 2,
      goal: 3100,
      spacing: 1.74, route: [2,2,3,4,3,2,1,0,1,2],
      bg: "bg2",
      speedBonus: 0.12,
      lanes: 5,
      colors: { sky: "#120b24", fog: "rgba(255,84,208,.10)", left: "rgba(78,255,233,.86)", right: "rgba(255,124,210,.80)", track: "#19133b", accent: "#ff54d0" },
      spawn: { doubleChance: 0.26 },
      music: [185, 247, 294, 370, 294, 247],
    },
    {
      name: window.NeonCheckpoint.names[2],
      objective: "Maintain a combo of 8 by chaining perfect pickups.",
      missionType: "combo",
      target: 8,
      goal: 2700,
      spacing: 1.55, route: [2,1,2,3,2,1,0,1,2,3,4,3],
      bg: "bg3",
      speedBonus: 0.22,
      lanes: 5,
      colors: { sky: "#05131f", fog: "rgba(120,255,215,.08)", left: "rgba(103,255,221,.88)", right: "rgba(117,170,255,.80)", track: "#0c2030", accent: "#77ffc8" },
      spawn: { doubleChance: 0.32 },
      music: [147, 220, 262, 294, 330, 294],
    },
    {
      name: window.NeonCheckpoint.names[3],
      objective: "Survive 18 seconds without losing a life.",
      missionType: "survive",
      target: 18,
      goal: 6000,
      spacing: 1.63, route: [2,3,4,4,3,2,1,0,1,1,2,3,2,1],
      bg: "bg4",
      speedBonus: 0.35,
      lanes: 5,
      colors: { sky: "#1b0d10", fog: "rgba(255,176,76,.10)", left: "rgba(255,214,99,.90)", right: "rgba(255,92,132,.76)", track: "#241725", accent: "#ffd76d" },
      spawn: { doubleChance: 0.38 },
      music: [110, 147, 165, 220, 196, 147],
    },
    {
      name: window.NeonCheckpoint.names[4],
      objective: "Collect 6 cyan data shards and reach the core uplink.",
      missionType: "shards",
      target: 6,
      goal: 3400,
      spacing: 1.48, route: [2,1,0,1,2,3,4,3,4,3,2,1,2,3],
      bg: "bg5",
      speedBonus: 0.50,
      lanes: 5,
      colors: { sky: "#050712", fog: "rgba(154,107,255,.11)", left: "rgba(69,220,255,.92)", right: "rgba(255,84,208,.84)", track: "#0e1230", accent: "#9a6bff" },
      spawn: { doubleChance: 0.46 },
      music: [196, 262, 330, 392, 330, 262],
    },
  ];

  let W = 1;
  let H = 1;
  let DPR = 1;
  let running = false;
  let paused = false;
  let dead = false;
  let muted = false;
  let storyComplete = false;

  let score = 0;
  let best = 0;
  try { best = Number(localStorage.getItem(BEST_KEY) || 0) || 0; } catch {}
  let lives = 3;
  let rewards = 0;
  let distance = 0;
  let totalDistance = 0;
  let speed = 1, flyTime = 0;
  let boostMeter = 0;
  let boostTimer = 0;
  let shieldTimer = 0;
  let magnetTimer = 0;
  let combo = 0;
  let comboTimer = 0;
  let screenShake = 0;
  let missionProgress = 0;
  let missionComplete = false;
  let zoneIndex = 0;
  let warmupTrains = 0, wave = 0;
  let checkpoint = readCheckpoint();
  let lastEntry = JSON.stringify(checkpoint);
  let zoneDistance = 0;
  let boostUsesInZone = 0;
  let lastSafeLifeCount = 3;
  let lastT = performance.now();
  let lastLiveScore = -1;
  let lastLiveAt = 0;
  let spawnTimer = 0;
  let pickupTimer = 0;

  const state = {
    player: {
      laneIndex: 2,
      laneTarget: 2,
      x: 0,
      jump: 0,
      vy: 0,
      tilt: 0, landing: 0,
      bob: 0,
      invuln: 0,
    },
    objects: [],
    particles: [],
    floaters: [],
    trails: [],
  };

  const images = {};

  let AC = null;
  let master = null;
  let musicGain = null;
  let effectsGain = null;
  let musicTimer = null;
  let musicStep = 0;

  function currentLevel() {
    return LEVELS[Math.min(zoneIndex, LEVELS.length - 1)];
  }

  function readCheckpoint() {
    try { return window.NeonCheckpoint.read(localStorage); } catch { return null; }
  }

  function saveBest() {
    try {
      const previous = Number(localStorage.getItem(BEST_KEY));
      best = Math.max(Math.floor(score), best, Number.isFinite(previous) ? previous : 0);
      localStorage.setItem(BEST_KEY, String(best));
    } catch {}
  }

  function saveZoneEntry() {
    checkpoint = {zone: zoneIndex, score, lives, rewards, distance: totalDistance, charge: boostMeter,
      boost: boostTimer, shield: shieldTimer, magnet: magnetTimer, combo, comboTime: comboTimer};
    let saved = false;
    try {
      if (JSON.stringify(readCheckpoint()) === lastEntry) {
        const next = JSON.stringify(checkpoint);
        localStorage.setItem(CHECKPOINT_KEY, next);
        lastEntry = next;
        saved = true;
      }
    } catch {}
    saveBest();
    return saved;
  }

  function forgetCheckpoint() {
    checkpoint = null;
    try {
      if (JSON.stringify(readCheckpoint()) === lastEntry) {
        localStorage.removeItem(CHECKPOINT_KEY);
        lastEntry = "null";
      }
    } catch {}
  }

  function applyEntry(entry) {
    zoneIndex = entry?.zone ?? 0;
    score = entry?.score ?? 0;
    lives = entry?.lives ?? 3;
    rewards = entry?.rewards ?? 0;
    distance = totalDistance = entry?.distance ?? 0;
    boostMeter = entry?.charge ?? 0;
    boostTimer = entry?.boost ?? 0;
    shieldTimer = entry?.shield ?? 0;
    magnetTimer = entry?.magnet ?? 0;
    combo = entry?.combo ?? 0;
    comboTimer = entry?.comboTime ?? 0;
  }

  function zoneProgressRatio() {
    return clamp(zoneDistance / currentLevel().goal, 0, 1);
  }

  function horizonY() {
    return H * (H > W ? .42 : .395);
  }

  function centerX() {
    return W * 0.5;
  }

  function playerBaseY() {
    return H * (H < 500 ? .78 : .84);
  }

  function lanePixels(progress) {
    const p = Math.pow(progress, 1.3);
    return lerp(W * 0.10, W * 0.46, p);
  }

  function worldToScreen(laneNorm, progress) {
    const p = clamp(progress, 0, 1.18);
    const y = lerp(horizonY(), H * 0.92, Math.pow(p, 1.52));
    const x = centerX() + laneNorm * lanePixels(p);
    const scale = lerp(0.18, 1.48, Math.pow(p, 1.18));
    return { x, y, scale, p };
  }

  function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function setPanel(title, text, show = true) {
    $("restartCampaign").hidden = !checkpoint;
    if (refs.panelTitle) refs.panelTitle.textContent = title;
    if (refs.panelText) refs.panelText.textContent = text;
    if (refs.btnStart) refs.btnStart.textContent = running && !dead ? "Continue" :
      checkpoint ? "Resume " + LEVELS[checkpoint.zone].name : "Start Run";
    if (refs.panel) refs.panel.style.display = show ? "flex" : "none";
  }

  function hidePanel() {
    if (refs.panel) refs.panel.style.display = "none";
  }

  function resize() {
    DPR = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    const rect = canvas.getBoundingClientRect();
    W = Math.max(1, Math.floor(rect.width || window.innerWidth));
    H = Math.max(1, Math.floor(rect.height || window.innerHeight));
    state.trails.length=0;
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function loadImage(path) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = path;
    });
  }

  async function loadFirstImage(paths = []) {
    for (const path of paths) {
      const img = await loadImage(path);
      if (img) return img;
    }
    return null;
  }

  async function loadAssets() {
    const entries = Object.entries(IMAGE_SOURCES);
    const loaded = await Promise.all(entries.map(([, paths]) => loadFirstImage(paths)));
    entries.forEach(([key], index) => {
      images[key] = loaded[index];
    });
  }

  function ensureAudio() {
    if (muted) return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!AC) {
      try { AC = new Ctx(); } catch { return null; }
      master = AC.createGain();
      master.gain.value = 0.12;
      master.connect(AC.destination);
      musicGain = AC.createGain(); effectsGain = AC.createGain();
      musicGain.gain.value = Number($("musicVolume")?.value ?? 60) / 100;
      effectsGain.gain.value = Number($("effectsVolume")?.value ?? 80) / 100;
      musicGain.connect(master); effectsGain.connect(master);
    }
    if (AC.state === "suspended") AC.resume().catch(() => {});
    return AC;
  }

  function tone(freq, dur = 0.08, type = "triangle", gain = 0.05, delay = 0, channel = "effects", endFreq = freq) {
    const ac = ensureAudio();
    if (!ac || muted) return;
    const start = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(1,endFreq), start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(gain, start + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(g);
    g.connect((channel === "music" ? musicGain : effectsGain) || master || ac.destination);
    osc.start(start);
    osc.stop(start + dur + 0.04);
  }

  function noise(dur = 0.1, gain = 0.04, channel = "effects") {
    const ac = ensureAudio();
    if (!ac || muted) return;
    const buffer = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = ac.createBufferSource();
    const g = ac.createGain();
    src.buffer = buffer;
    g.gain.value = gain;
    src.connect(g);
    g.connect((channel === "music" ? musicGain : effectsGain) || master || ac.destination);
    src.start();
    src.stop(ac.currentTime + dur);
  }

  function sfx(name) {
    if (name === "start") { tone(220, 0.08, "triangle", 0.045); tone(330, 0.08, "triangle", 0.035, 0.05); tone(440, 0.10, "sine", 0.028, 0.1); return; }
    if (name === "jump") { tone(520, 0.06, "sine", 0.05); tone(820, 0.07, "triangle", 0.03, 0.03); return; }
    if (name === "lane") { tone(430, 0.04, "triangle", 0.03); return; }
    if (name === "pickup") { tone(1040, 0.05, "triangle", 0.04); tone(1560, 0.05, "sine", 0.024, 0.02); return; }
    if (name === "boost") { tone(120, 0.28, "sawtooth", 0.055, 0, "effects", 580); noise(0.16, 0.04); tone(640, 0.12, "triangle", 0.032, 0.04); return; }
    if (name === "shield") { tone(580, 0.08, "sine", 0.045); tone(410, 0.12, "triangle", 0.03, 0.06); return; }
    if (name === "hit") { noise(0.22, 0.07); tone(180, 0.22, "sawtooth", 0.06, 0, "effects", 42); return; }
    if (name === "zone") { tone(330, 0.10, "triangle", 0.05); tone(440, 0.12, "triangle", 0.04, 0.06); tone(660, 0.18, "sine", 0.03, 0.12); return; }
    if (name === "mission") { tone(494, 0.08, "triangle", 0.045); tone(659, 0.10, "triangle", 0.035, 0.05); return; }
    if (name === "gameover") { tone(220, 0.10, "sawtooth", 0.055); tone(165, 0.14, "sine", 0.04, 0.08); tone(110, 0.20, "sine", 0.03, 0.18); return; }
  }

  // Five changing electronic themes, with pulse bass, kick and light percussion.
  function musicTick() {
    if (!running || paused || muted) return;
    const notes = currentLevel().music;
    const step = musicStep++;
    const n = notes[step % notes.length];
    tone(n, 0.16, "triangle", 0.045, 0, "music");
    if (step % 2 === 0) tone(n * 2, 0.09, "sine", 0.023, 0.04, "music");
    if (step % 4 === 0) {
      tone(125, 0.16, "sine", 0.12, 0, "music", 44);
      tone(n / 2, 0.22, "sawtooth", 0.025, 0, "music");
    }
    if (step % 4 === 2) noise(0.045, 0.016, "music");
  }

  function startMusic() {
    if (musicTimer || muted) return;
    musicTimer = setInterval(musicTick, 230);
  }

  function stopMusic() {
    if (musicTimer) clearInterval(musicTimer);
    musicTimer = null;
  }

  function ggScore(mode = "live") {
    const clean = Math.max(0, Math.floor(score));
    const now = performance.now();
    if (mode === "live" && clean === lastLiveScore && now - lastLiveAt < 150) return;
    if (mode === "live" && now - lastLiveAt < 90) return;
    lastLiveScore = clean;
    lastLiveAt = now;

    const payload = {
      type: "GG_SCORE",
      gameSlug: GAME_SLUG,
      slug: GAME_SLUG,
      score: clean,
      best,
      mode,
      speed: Number(speed.toFixed(2)),
      lives,
      rewards,
      level: zoneIndex + 1,
      distance: Math.floor(totalDistance),
    };
    try { window.GG?.setScore?.(clean, { gameSlug: GAME_SLUG }); } catch {}
    if (mode !== "live") {
      try { window.GG?.submitScore?.(clean, { gameSlug: GAME_SLUG }); } catch {}
      try { window.GG?.endRound?.(payload); } catch {}
    }
    try { window.parent?.postMessage?.(payload, "*"); } catch {}
    try { window.parent?.postMessage?.({ ...payload, type: "gg:score" }, "*"); } catch {}
  }

  function updateMissionText() {
    const level = currentLevel();
    let progressText = "";
    if (level.missionType === "orbs") progressText = `${Math.floor(missionProgress)}/${level.target} orbs`;
    if (level.missionType === "boosts") progressText = `${Math.floor(missionProgress)}/${level.target} boosts`;
    if (level.missionType === "combo") progressText = `best combo ${Math.floor(missionProgress)}/${level.target}`;
    if (level.missionType === "survive") progressText = `${Math.floor(missionProgress)}/${level.target}s clean run`;
    if (level.missionType === "shards") progressText = `${Math.floor(missionProgress)}/${level.target} shards`;

    const suffix = missionComplete ? " • COMPLETE" : ` • ${progressText}`;
    if (refs.missionText) refs.missionText.textContent = `${level.objective}${suffix}`;
    if (refs.zoneName) refs.zoneName.textContent = level.name;
    if (refs.zoneNumber) refs.zoneNumber.textContent = `Zone ${Math.min(zoneIndex + 1, LEVELS.length)} / ${LEVELS.length}`;
  }

  // Never show a ready charge before the player can actually spend it.
  function chargePercent(value) {
    return value < .34 ? Math.min(33, Math.round(value * 100)) : Math.round(value * 100);
  }

  function updateHUD() {
    if (refs.score) refs.score.textContent = String(Math.floor(score));
    if (refs.best) refs.best.textContent = String(Math.floor(best));
    if (refs.speed) refs.speed.textContent = `${speed.toFixed(1)}x`;
    if (refs.lives) refs.lives.textContent = String(lives);
    if (refs.rewards) refs.rewards.textContent = String(rewards);
    if (refs.combo) refs.combo.textContent = `x${Math.max(1, combo)}`;
    if (refs.boostFill) refs.boostFill.style.width = `${chargePercent(boostMeter)}%`;
    if (refs.boostLabel) refs.boostLabel.textContent = boostTimer > 0 ? "ACTIVE" : `${chargePercent(boostMeter)}%`;
    const shieldRatio = clamp(shieldTimer / 7, 0, 1);
    if (refs.shieldFill) refs.shieldFill.style.width = `${Math.round(shieldRatio * 100)}%`;
    if (refs.shieldLabel) refs.shieldLabel.textContent = shieldTimer > 0 ? `${shieldTimer.toFixed(1)}s` : "OFF";
    const ratio = zoneProgressRatio();
    if (refs.progressFill) refs.progressFill.style.width = `${Math.round(ratio * 100)}%`;
    if (refs.progressLabel) refs.progressLabel.textContent = `${Math.round(ratio * 100)}%`;
    updateMissionText();
    ggScore("live");
  }

  function resetMission() {
    missionProgress = 0;
    missionComplete = false;
    boostUsesInZone = 0;
    wave = 0;
    lastSafeLifeCount = lives;
    updateMissionText();
  }

  function addFloater(x, y, text, color = "#fff", size = 18) {
    if(text.startsWith("+")){
      state.floaters=state.floaters.filter(f=>!f.text.startsWith("+"));
      x+=x>W*.65?-riderSize()*.52:riderSize()*.52;
      size=Math.min(size,W*.04);
    }
    state.floaters.push({ x, y, text, color, size, age: 0, life: .76, vy: -52 });
  }

  function addParticles(x, y, color, count = 12, speedAmt = 180) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = rand(speedAmt * 0.3, speedAmt);
      state.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: rand(1.5, 4.8), color, age: 0, life: rand(0.35, 0.85) });
    }
  }

  function laneNorm(index) {
    return LANES[clamp(index, 0, LANES.length - 1) | 0];
  }

  function spawnObject(type, kind, laneIndex, progress = -0.08) {
    state.objects.push({
      type,
      kind,
      laneIndex,
      lane: laneNorm(laneIndex),
      progress,
      rot: rand(0, Math.PI * 2),
      vr: rand(-2.4, 2.4),
      hit: false,
    });
  }

  function spawnObstaclePattern(clearLane) {
    const level = currentLevel();
    const count = Math.random() < level.spawn.doubleChance ? 2 : 1;
    const used = new Set(clearLane == null ? [] : [clearLane]);
    if (zoneIndex === 0) {
      used.add(warmupLane(warmupTrains));
      used.add(warmupLane(Math.max(0, warmupTrains - 1)));
    }
    const available = LANES.map((_, i) => i).filter(i => i < level.lanes && !used.has(i));
    for (let i = 0; i < count && available.length; i++) {
      const [laneIndex] = available.splice(Math.floor(Math.random() * available.length), 1);
      const roll = Math.random();
      const kind = roll < 0.45 ? "barrier" : roll < 0.8 ? "mine" : "drone";
      spawnObject("obstacle", kind, laneIndex);
    }
  }

  function warmupLane(train) {
    return WARMUP_LANES[Math.floor(train / 2) % WARMUP_LANES.length];
  }

  function spawnPickupPattern() {
    const level = currentLevel();
    if (zoneIndex === 0) {
      const lane = warmupLane(warmupTrains++);
      for (const progress of [-0.08, -0.13, -0.18]) spawnObject("pickup", "orb", lane, progress);
      if (warmupTrains % 3 === 0) {
        spawnObject("pickup", choose(["shield", "boost", "magnet"]), lane < 2 ? lane + 1 : lane - 1);
      }
      return;
    }
    // Later districts share a beat between supply drops and hazards. A visible
    // route through every wave makes mission items available on every run.
    const lane = level.route[wave % level.route.length];
    spawnObstaclePattern(lane);
    const item = level.missionType === "boosts" && wave%2 === 0 ? "boost"
      : level.missionType === "shards" && wave%2 === 0 ? "shard"
      : level.missionType === "survive" && wave%9 === 5 ? "shield" : "orb";
    spawnObject("pickup",item,lane);
    if (item === "boost" || level.missionType === "combo") spawnObject("pickup","orb",lane,-.145);
    if (wave%4 === 3) spawnObject("pickup",choose(["magnet","shield"]),lane,-.15);
    wave++;
  }

  function completeMission() {
    if (missionComplete) return;
    missionComplete = true;
    rewards += 1;
    score += 350;
    addFloater(W * 0.5, H * 0.3, "MISSION COMPLETE", "#ffd76d", 26);
    addParticles(W * 0.5, H * 0.3, "rgba(255,215,109,.95)", 28, 280);
    sfx("mission");
  }

  function checkMissionProgress() {
    const level = currentLevel();
    if (missionComplete) return;
    if (level.missionType === "orbs" && missionProgress >= level.target) completeMission();
    if (level.missionType === "boosts" && missionProgress >= level.target) completeMission();
    if (level.missionType === "combo" && missionProgress >= level.target) completeMission();
    if (level.missionType === "survive" && missionProgress >= level.target) completeMission();
    if (level.missionType === "shards" && missionProgress >= level.target) completeMission();
  }

  function collect(obj, x, y) {
    obj.hit = true;
    if (obj.kind === "orb") {
      combo += 1; globalThis.WgaPassport?.award("neon-hover-runner");
      comboTimer = 2.3;
      const gain = 30 + Math.min(140, combo * 8);
      score += gain;
      boostMeter = clamp(boostMeter + 0.035, 0, 1);
      if (currentLevel().missionType === "orbs") missionProgress += 1;
      addFloater(x, y, `+${gain}`, "#ffd76d", 19);
      addParticles(x, y, "rgba(255,215,109,.95)", 14, 210);
      sfx("pickup");
    } else if (obj.kind === "shard") {
      combo += 1;
      comboTimer = 2.5;
      score += 85;
      boostMeter = clamp(boostMeter + 0.08, 0, 1);
      missionProgress += currentLevel().missionType === "shards" ? 1 : 0;
      addFloater(x, y, "DATA SHARD", "#45dcff", 20);
      addParticles(x, y, "rgba(69,220,255,.95)", 18, 230);
      sfx("pickup");
    } else if (obj.kind === "boost") {
      boostMeter = clamp(boostMeter + 0.32, 0, 1);
      score += 60;
      addFloater(x, y, "BOOST+", "#77ffc8", 20);
      addParticles(x, y, "rgba(119,255,200,.95)", 18, 220);
      sfx("boost");
    } else if (obj.kind === "shield") {
      shieldTimer = 7.0;
      score += 55;
      addFloater(x, y, "SHIELD", "#8edcff", 20);
      addParticles(x, y, "rgba(142,220,255,.95)", 18, 220);
      sfx("shield");
    } else if (obj.kind === "magnet") {
      magnetTimer = 7.0;
      score += 55;
      addFloater(x, y, "MAGNET", "#ff8de2", 20);
      addParticles(x, y, "rgba(255,141,226,.95)", 18, 220);
      sfx("pickup");
    }

    if (currentLevel().missionType === "combo") missionProgress = Math.max(missionProgress, combo);
    checkMissionProgress();
  }

  function hitObstacle(obj, x, y) {
    if (obj.hit) return;
    obj.hit = true;
    if (shieldTimer > 0 || state.player.invuln > 0) {
      shieldTimer = Math.max(0, shieldTimer - 2.0);
      score += 25;
      addFloater(x, y, "BLOCKED", "#a7f3ff", 19);
      addParticles(x, y, "rgba(167,243,255,.95)", 20, 260);
      screenShake = 8;
      sfx("shield");
      return;
    }
    lives -= 1;
    combo = 0;
    comboTimer = 0;
    state.player.invuln = 1.1;
    screenShake = 15;
    missionProgress = currentLevel().missionType === "survive" ? 0 : missionProgress;
    lastSafeLifeCount = lives;
    addFloater(x, y, "-1 LIFE", "#ff7e9c", 22);
    addParticles(x, y, "rgba(255,126,156,.95)", 28, 300);
    sfx("hit");
    if (lives <= 0) {
      gameOver("System crash! Run failed.");
    }
  }

  function advanceLevel() {
    if (zoneIndex < LEVELS.length - 1) {
      rewards += missionComplete ? 1 : 0;
      lives = clamp(lives + 1, 1, 5);
      zoneIndex += 1;
      state.player.laneIndex = state.player.laneTarget = 2;
      state.player.x = state.player.tilt = state.player.jump = state.player.vy = 0;
      state.trails.length = 0;
      musicStep = 0;
      zoneDistance = 0;
      spawnTimer = 0;
      pickupTimer = 0;
      state.objects.length = 0;
      resetMission();
      const saved = saveZoneEntry();
      screenShake = 8;
      addFloater(W * 0.5, H * 0.28, `ZONE ${zoneIndex + 1}`, "#ffffff", 28);
      addParticles(W * 0.5, H * 0.28, "rgba(69,220,255,.9)", 26, 280);
      sfx("zone");
      setPanel(currentLevel().name, `${STORY[zoneIndex]}\n\nMission: ${currentLevel().objective}\n\n${saved ? "District entrance saved on this device." : "This checkpoint is only in this tab. Keep it open to continue."}\nPress Continue to ride.`, true);
      paused = true;
      stopMusic();
      updateHUD();
    } else if (!storyComplete) {
      storyComplete = true;
      forgetCheckpoint();
      rewards += missionComplete ? 1 : 0;
      score += 750;
      sfx("zone");
      gameOver("The courier delivers the signal to the Apex uplink. The core pulses back to life and the city lights return, district by district. The blackout is over.");
    }
  }

  function changeLane(dir) {
    if (!running || paused || dead) return;
    const player = state.player;
    const next = clamp(player.laneTarget + dir, 0, LANES.length - 1);
    if (next !== player.laneTarget) {
      player.laneTarget = next;
      sfx("lane");
    }
  }

  function activateBoost() {
    if (!running || paused || dead || boostTimer > 0) return;
    if (boostMeter < 0.34) {
      addFloater(W * .5, H * .34, "Boost needs 34% charge", "#84ecff", 17);
      return;
    }
    ensureAudio();
    boostTimer = 2.5 + boostMeter * 1.8;
    boostMeter = 0;
    boostUsesInZone += 1;
    if (currentLevel().missionType === "boosts") missionProgress = boostUsesInZone;
    checkMissionProgress();
    screenShake = 5;
    addFloater(W * 0.5, H * 0.34, "BOOST!", "#77ffc8", 24);
    sfx("boost");
  }

  function jump() {
    if (!running || paused || dead) return;
    if (state.player.jump > 2) return;
    state.player.vy = Math.min(890, Math.sqrt(H * 2350 * .46));
    sfx("jump");
  }

  function resetGame(entry = null) {
    running = true;
    paused = false;
    dead = false;
    storyComplete = false;
    applyEntry(entry);
    speed = 1;
    screenShake = 0;
    missionProgress = 0;
    missionComplete = false;
    warmupTrains = 0;
    zoneDistance = 0;
    lastSafeLifeCount = lives;
    spawnTimer = 0;
    pickupTimer = 0;
    state.player.laneIndex = 2;
    state.player.laneTarget = 2;
    state.player.x = 0;
    state.player.jump = 0;
    state.player.vy = 0;
    state.player.tilt = 0;
    state.player.landing = 0;
    state.player.facing = 1;
    state.player.bob = 0;
    state.player.invuln = 1.1;
    state.objects.length = 0;
    state.particles.length = 0;
    state.floaters.length = 0;
    state.trails.length = 0;
    resetMission();
    hidePanel();
    sfx("start");
    startMusic();
    updateHUD();
  }

  function gameOver(reason) {
    if (dead) return;
    running = false;
    dead = true;
    stopMusic();
    best = Math.max(best, Math.floor(score));
    saveBest();
    sfx("gameover");
    ggScore("game_over");
    const next = checkpoint ? "Resume from your district checkpoint, or choose Restart for a new campaign." : "Choose Start Run to ride again.";
    const text = `${reason}\n\nScore: ${Math.floor(score)}\nBest: ${Math.floor(best)}\nRewards earned: ${rewards}\nZone reached: ${Math.min(zoneIndex + 1, LEVELS.length)} / ${LEVELS.length}\n\n${next}`;
    setPanel(dead && storyComplete ? "Campaign Complete" : "Run Over", text, true);
    updateHUD();
  }

  let pointerActive = false;
  let downX = 0;
  let downY = 0;
  let lastX = 0;
  let lastY = 0;
  let anchorX = 0;
  let anchorY = 0;
  let moved = false;

  function pointerPos(ev) {
    const r = canvas.getBoundingClientRect();
    return { x: ev.clientX - r.left, y: ev.clientY - r.top };
  }

  canvas.addEventListener("pointerdown", (ev) => {
    ev.preventDefault();
    ensureAudio();
    if (!running || dead) {
      resetGame(checkpoint);
      return;
    }
    if (paused) {
      paused = false;
      hidePanel();
      startMusic();
      lastT = performance.now();
      return;
    }
    pointerActive = true;
    const p = pointerPos(ev);
    downX = lastX = anchorX = p.x;
    downY = lastY = anchorY = p.y;
    moved = false;
  }, { passive: false });

  canvas.addEventListener("pointermove", (ev) => {
    if (!pointerActive || !running || paused) return;
    const p = pointerPos(ev);
    const dx = p.x - anchorX;
    const dy = p.y - anchorY;
    lastX = p.x; lastY = p.y;
    if (Math.abs(p.x - downX) > 10 || Math.abs(p.y - downY) > 10) moved = true;
    if (Math.abs(dx) > 26 && Math.abs(dx) > Math.abs(dy)) {
      changeLane(dx > 0 ? 1 : -1);
      anchorX = p.x;
    }
    if (dy < -34 && Math.abs(dy) > Math.abs(dx) * 1.1) {
      activateBoost();
      anchorY = p.y;
    }
  }, { passive: true });

  function cancelPointer() { pointerActive = false; }
  function endPointer() {
    if (!pointerActive) return;
    pointerActive = false;
    const totalDx = lastX - downX;
    const totalDy = lastY - downY;
    if (totalDy < -40 && Math.abs(totalDy) > Math.abs(totalDx) * 1.1) activateBoost();
    else if (!moved || Math.hypot(totalDx, totalDy) < 20) jump();
  }
  canvas.addEventListener("pointerup", endPointer, { passive: true });
  canvas.addEventListener("pointercancel", cancelPointer, { passive: true });
  canvas.addEventListener("pointerleave", cancelPointer, { passive: true });

  window.addEventListener("keydown", (ev) => {
    const key = ev.key.toLowerCase();
    if (key === "arrowleft" || key === "a") changeLane(-1);
    if (key === "arrowright" || key === "d") changeLane(1);
    if (key === " " || key === "arrowup" || key === "w") jump();
    if (!ev.repeat && (key === "shift" || key === "b")) activateBoost();
    if (key === "p") togglePause();
  });

  function update(dt) {
    if (!running || paused || dead) return;
    const level = currentLevel();
    const player = state.player;

    // Cap cruising independently of boost, including on old high-distance saves.
    const cruise = Math.min(1 + totalDistance / 1800, 1.83) + level.speedBonus;
    speed = cruise + (boostTimer > 0 ? .82 : 0);
    const travel = dt * 0.23 * speed;
    distance += dt * 100 * speed;
    totalDistance += dt * 100 * speed;
    zoneDistance += dt * 100 * speed;
    score += dt * 16 * speed;
    if (score > best) best = Math.floor(score);

    if (boostTimer > 0) boostTimer = Math.max(0, boostTimer - dt);
    if (shieldTimer > 0) shieldTimer = Math.max(0, shieldTimer - dt);
    if (magnetTimer > 0) magnetTimer = Math.max(0, magnetTimer - dt);
    if (player.invuln > 0) player.invuln = Math.max(0, player.invuln - dt);
    if (comboTimer > 0) comboTimer = Math.max(0, comboTimer - dt);
    else combo = 0;
    screenShake = Math.max(0, screenShake - dt * 36);

    player.laneIndex = lerp(player.laneIndex, player.laneTarget, 1 - Math.pow(0.001, dt));
    player.x = lerp(player.x, laneNorm(Math.round(player.laneTarget)), 1 - Math.pow(0.001, dt));
    flyTime += dt;
    player.tilt = lerp(player.tilt, clamp(player.laneTarget-player.laneIndex,-1,1)*.48, 1-Math.exp(-14*dt));
    if (Math.abs(player.tilt)>.035) player.facing=Math.sign(player.tilt);
    player.landing = Math.max(0,player.landing-dt*5);
    if(player.jump>0 && player.jump + (player.vy-2350*dt)*dt <= 0) player.landing=1;
    player.bob += dt * (boostTimer > 0 ? 14 : 9);

    player.vy -= 2350 * dt;
    player.jump += player.vy * dt;
    if (player.jump <= 0) {
      player.jump = 0;
      player.vy = 0;
    }

    spawnTimer -= dt * speed;
    pickupTimer -= dt * speed;
    if (zoneIndex === 0 && spawnTimer <= 0) {
      spawnObstaclePattern();
      spawnTimer = rand(level.spawn.obstacleMin, level.spawn.obstacleMax) / Math.max(1, speed * 0.7);
    }
    if (pickupTimer <= 0) {
      spawnPickupPattern();
      pickupTimer = zoneIndex === 0
        ? rand(level.spawn.pickupMin, level.spawn.pickupMax) / Math.max(1, speed * 0.7)
        : level.spacing;
    }

    const playerX = centerX() + player.x * lanePixels(1);
    const playerY = playerBaseY() - player.jump + Math.sin(player.bob) * 4;
    // A wide monitor must not extend collision into the next lane.
    const body = Math.min(W*.115, riderSize()*.48);
    const playerRect = {x:playerX-body/2, y:playerY-body/2, w:body, h:body};

    for (let i = state.objects.length - 1; i >= 0; i--) {
      const obj = state.objects[i];
      if (magnetTimer > 0 && obj.type === "pickup") {
        const playerLane = laneNorm(Math.round(player.laneTarget));
        const pull = clamp((obj.progress - 0.32) * 1.6, 0, 1) * dt * 1.8;
        obj.lane = lerp(obj.lane, playerLane, pull);
      }
      obj.progress += travel;
      obj.rot += obj.vr * dt;
      const s = worldToScreen(obj.lane, obj.progress);
      if (obj.progress > 1.18) {
        state.objects.splice(i, 1);
        continue;
      }

      if (obj.progress > 0.74 && obj.progress < 1.05 && !obj.hit) {
        const size = objectSize(obj,s);
        const reach = size * (obj.type==="pickup" ? .55 : .37);
        const rect = {x:s.x-reach, y:s.y-reach, w:2*reach, h:2*reach};
        if (rectsOverlap(playerRect, rect)) {
          if (obj.type === "pickup") {
            collect(obj, s.x, s.y);
            state.objects.splice(i, 1);
          } else {
            const jumpClear = obj.kind === "barrier" && player.jump > H * 0.08;
            if (jumpClear) {
              obj.hit = true;
              score += 45;
              combo += 1;
              comboTimer = 1.6;
              if (currentLevel().missionType === "combo") missionProgress = Math.max(missionProgress, combo);
              addFloater(s.x, s.y, "CLEAR!", "#9cfffb", 18);
              addParticles(s.x, s.y, "rgba(156,255,251,.9)", 14, 200);
              checkMissionProgress();
            } else {
              hitObstacle(obj, s.x, s.y);
              if (lives > 0) state.objects.splice(i, 1);
            }
          }
        }
      }
    }

    if (currentLevel().missionType === "survive" && lives === lastSafeLifeCount) {
      missionProgress += dt;
      checkMissionProgress();
    }
    if (currentLevel().missionType === "combo") {
      missionProgress = Math.max(missionProgress, combo);
      checkMissionProgress();
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.age += dt;
      if (p.age >= p.life) {
        state.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 180 * dt;
    }

    for (let i = state.floaters.length - 1; i >= 0; i--) {
      const f = state.floaters[i];
      f.age += dt;
      if (f.age >= f.life) {
        state.floaters.splice(i, 1);
        continue;
      }
      f.y += f.vy * dt;
    }

    state.trails.push({ x: playerX, y: playerY, age: 0, life: 0.34, boost: boostTimer > 0 });
    for (let i = state.trails.length - 1; i >= 0; i--) {
      const tr = state.trails[i];
      tr.age += dt;
      if (tr.age >= tr.life) state.trails.splice(i, 1);
    }

    if (zoneDistance >= level.goal) advanceLevel();
    updateHUD();
  }

  function drawFallbackBackground(level, t) {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, level.colors.sky);
    sky.addColorStop(1, "#040814");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    for (let layer = 0; layer < 3; layer++) {
      const baseY = H * (0.42 + layer * 0.10);
      const amp = 18 + layer * 12;
      const speedMod = (layer + 1) * 0.0006;
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, baseY);
      for (let x = 0; x <= W + 40; x += 80) {
        const y = baseY + Math.sin(x * 0.014 + t * speedMod + layer) * amp;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fillStyle = layer === 0 ? "rgba(69,220,255,.08)" : layer === 1 ? "rgba(255,84,208,.08)" : "rgba(154,107,255,.10)";
      ctx.fill();
    }
  }

  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  const calm = () => reduced?.matches;
  function beam(x,y,u,v,color,width) {
    ctx.strokeStyle=color;
    ctx.lineWidth=width;
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(u,v);
    ctx.stroke();
  }

  // The upper express lanes are scenery. No vehicle crosses the playable road.
  function drawTraffic(hy) {
    const clock = calm() ? 0 : flyTime;
    for (let i=0; i<11; i++) {
      const side = i%2 ? -1 : 1;
      const depth = (i*0.618 + clock*(.052 + .009*(i%4)))%1;
      const x = W*(side===1 ? depth*1.3-.15 : 1.15-depth*1.3);
      const y = hy*(.88-.29*(i%5)/4) - Math.abs(x-W/2)*.055 + Math.sin(clock*2+i)*2;
      const size = Math.min(W*.094,H*.097)*(1-(i%5)*.12);
      const color = ["#48faff","#ff44b8","#ffc45a"][i%3];
      ctx.save();
      ctx.translate(x,y);
      ctx.scale(side*size,size);
      const jet=ctx.createLinearGradient(-1.8,0,-.32,0);
      jet.addColorStop(0,"transparent");
      jet.addColorStop(1,color);
      beam(-1.8,0,-.35,0,jet,.045);
      const hull=ctx.createLinearGradient(0,-.19,0,.12);
      hull.addColorStop(0,"#b9ddff");
      hull.addColorStop(.5,"#292757");
      hull.addColorStop(1,"#060628");
      ctx.fillStyle=hull;
      ctx.beginPath();
      ctx.moveTo(-.55,-.1);
      ctx.lineTo(-.26,-.09);
      ctx.lineTo(-.2,-.2);
      ctx.lineTo(.12,-.2);
      ctx.lineTo(.31,-.07);
      ctx.lineTo(.54,0);
      ctx.lineTo(.31,.1);
      ctx.lineTo(-.37,.1);
      ctx.fill();
      beam(-.16,-.13,.12,-.13,"#15214a",.075);
      beam(-.45,.055,.28,.055,color,.045);
      beam(.32,0,.49,0,"white",.047);
      ctx.restore();
    }
  }

  function drawBackground(t) {
    const level=currentLevel(), bg=images[level.bg], hy=horizonY();
    const drift = calm()?0:state.player.x*W*.019;
    if (bg) {
      // Align the painted road and all five lanes at the same vanishing point.
      const cut=bg.naturalHeight*.606;
      const span=Math.max(W*1.05,hy*2.24);
      ctx.drawImage(bg,0,0,bg.naturalWidth,cut,(W-span)/2-drift,0,span,hy+1);
      ctx.drawImage(bg,0,cut,bg.naturalWidth,bg.naturalHeight-cut,0,hy,W,H-hy);
    } else drawFallbackBackground(level,t);
    drawTraffic(hy);
    const radius=Math.min(W*.102,H*.11);
    ctx.save();
    ctx.translate(W/2,hy);
    ctx.shadowColor="#ff32cb";
    ctx.shadowBlur=12;
    for(let i=0;i<3;i++){
      ctx.strokeStyle=i===1?"#fff3fc":i?"#86eeff":"#ff42d4";
      ctx.lineWidth=radius*(i===0 ? .075:.026);
      ctx.setLineDash(i===1?[]:[radius*.32,radius*.063]);
      ctx.lineDashOffset=calm()?0:distance*.07*(i-1);
      ctx.beginPath();
      ctx.arc(0,0,radius*(1-.15*i),Math.PI,2*Math.PI);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSigns(hy,colors) {
    const labels=["SKY","METRO","DATA","CORE","APEX"];
    for(const side of [-1,1]){
      const color=side<0?colors.left:colors.right;
      for(let i=0;i<3;i++){
        const p=(i/3+(calm()?0:distance*.00082)+(side>0 ? .14:0))%1;
        const x=W/2+side*W*(.155+p*p*.61);
        const width=Math.min(W*.27,H*.42)*(.13+p*p);
        const y=hy+H*.21*p*p;
        ctx.save();
        ctx.translate(x,y);
        ctx.transform(width,-side*width*.21,0,width,0,0);
        ctx.fillStyle="#090d30";
        ctx.fillRect(-.55,-3.6,1.1,3.7);
        ctx.fillStyle="#100f2d";
        ctx.fillRect(-.22,.1,.44,.36);
        ctx.fillRect(-.7,.42,1.4,.09);
        beam(-.52,.08,.52,.08,color,.044);
        const reflection=ctx.createLinearGradient(0,.51,0,2.4);
        reflection.addColorStop(0,color);
        reflection.addColorStop(1,"transparent");
        ctx.fillStyle=reflection;
        ctx.globalAlpha=.38;
        ctx.fillRect(-.24,.51,.52,1.9);
        ctx.globalAlpha=1;
        ctx.fillStyle="#1e2050";
        ctx.fillRect(side>0?-.55:.32,-3.6,.23,3.7);
        for(let j=0;j<16;j++){
          beam(-.43,-j*.2,.43,-j*.2,j%4?"#373374":color,.045);
        }
        const panel=ctx.createLinearGradient(0,-2,0,-.33);
        panel.addColorStop(0,"#0b0948");
        panel.addColorStop(1,side<0?"#00649a":"#921371");
        ctx.fillStyle=panel;
        ctx.fillRect(-.45,-2,.9,1.67);
        ctx.lineWidth=.035;
        ctx.strokeStyle=color;
        ctx.strokeRect(-.45,-2,.9,1.67);
        for(let k=0;k<2;k++){
          const u=.21*k*side;
          beam(u,-1.78,u-side*.2,-1.49,"#fafcff",.084);
          beam(u-side*.2,-1.49,u,-1.2,"#fafcff",.084);
        }
        ctx.scale(.01,.01);
        ctx.fillStyle="#fff";
        ctx.textAlign="center";
        ctx.font="900 23px system-ui";
        ctx.fillText([labels[zoneIndex],"VOLT","RUSH"][i],0,-81,78);
        ctx.fillStyle=color;
        ctx.fillText(["0"+(zoneIndex+1),"GRID","LINE"][i],0,-52,78);
        ctx.restore();
      }
    }
  }

  function drawTrack() {
    const hy=horizonY(), colors=currentLevel().colors;
    drawSigns(hy,colors);
    ctx.save();
    const shade=ctx.createLinearGradient(0,hy,0,H);
    shade.addColorStop(0,"rgba(12,8,46,.38)");
    shade.addColorStop(1,"rgba(3,5,29,.76)");
    ctx.fillStyle=shade;
    ctx.fillRect(0,hy,W,H-hy);
    const far=W*.10, near=lanePixels(1.1);
    for(let i=0;i<=5;i++){
      const lane=i*.4-1;
      const color=i<3?colors.left:colors.right;
      const rail=i===0||i===5;
      const x=W/2+far*lane, end=W/2+near*lane;
      ctx.globalAlpha=rail ? .85:.4;
      ctx.shadowBlur=rail?12:0;
      ctx.shadowColor=color;
      beam(x,hy,end,H,color,rail?5:1.4);
      ctx.shadowBlur=0;
      if(rail) beam(x,hy,end,H,"white",1.5);
      for(let j=0;j<13;j++){
        const p=(j/13+distance*.00208)%1;
        const y=hy+(H-hy)*p**1.52;
        const u=lerp(x,end,(y-hy)/(H-hy));
        const len=p**2*H*(rail ? .055:.023);
        ctx.globalAlpha=p*(rail ? .98:.67);
        beam(u,y,u+(end-x)*len/(H-hy),y+len,rail?"#ffffff":color,1+p*(rail?6:3));
      }
    }
    if(!calm()){
      ctx.globalCompositeOperation="lighter";
      for(let i=0;i<42;i++){
        const p=(i*.618+distance*.0026)%1;
        const dx=(i%2?-1:1)*W*(.15+p*.5);
        const dy=H*((i%11)/10-.35)*p;
        const length=p*(boostTimer>0 ? .43:.055*speed);
        ctx.globalAlpha=p*(boostTimer>0 ? .72:.28);
        beam(W/2+dx,hy+dy,W/2+dx*(1+length),hy+dy*(1+length),i%2?colors.left:colors.right,1+p);
      }
    }
    ctx.restore();
  }

  function drawImageCentered(img, x, y, w, h, rot = 0, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(rot);
    if (img) ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
  }

  function drawPickupShape(obj, x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(obj.rot);
    if (obj.kind === "orb") {
      const g = ctx.createRadialGradient(0, 0, size * 0.08, 0, 0, size * 0.5);
      g.addColorStop(0, "rgba(255,255,255,.95)");
      g.addColorStop(0.35, "rgba(255,215,109,.95)");
      g.addColorStop(1, "rgba(255,160,80,.12)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.45, 0, Math.PI * 2);
      ctx.fill();
    } else if (obj.kind === "shard") {
      const crystal=ctx.createLinearGradient(-size*.26,0,size*.26,0);
      crystal.addColorStop(0,"#188dff");
      crystal.addColorStop(.48,"#d6ffff");
      crystal.addColorStop(.5,"#14f7ff");
      crystal.addColorStop(1,"#2151ff");
      ctx.fillStyle=crystal;
      ctx.strokeStyle="#baffff";
      ctx.lineWidth=1.5;
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.5);
      ctx.lineTo(size * 0.26, 0);
      ctx.lineTo(0, size * 0.5);
      ctx.lineTo(-size * 0.26, 0);
      ctx.closePath();
      ctx.stroke();
      ctx.fill();
    } else if (obj.kind === "boost") {
      ctx.fillStyle = "rgba(119,255,200,.95)";
      ctx.fillRect(-size * 0.25, -size * 0.45, size * 0.5, size * 0.9);
      ctx.fillStyle = "rgba(255,255,255,.75)";
      ctx.fillRect(-size * 0.08, -size * 0.34, size * 0.16, size * 0.68);
    } else if (obj.kind === "shield") {
      ctx.fillStyle = "rgba(142,220,255,.9)";
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.48);
      ctx.lineTo(size * 0.42, -size * 0.18);
      ctx.lineTo(size * 0.28, size * 0.38);
      ctx.lineTo(0, size * 0.52);
      ctx.lineTo(-size * 0.28, size * 0.38);
      ctx.lineTo(-size * 0.42, -size * 0.18);
      ctx.closePath();
      ctx.fill();
    } else if (obj.kind === "magnet") {
      ctx.strokeStyle = "rgba(255,141,226,.95)";
      ctx.lineWidth = Math.max(3, size * 0.12);
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.25, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawObstacleShape(obj, x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(obj.rot);
    if (obj.kind === "barrier") {
      ctx.fillStyle = "rgba(255,84,208,.9)";
      ctx.fillRect(-size * 0.5, -size * 0.22, size, size * 0.44);
      ctx.strokeStyle = "rgba(255,255,255,.35)";
      ctx.lineWidth = Math.max(2, size * 0.03);
      ctx.beginPath();
      ctx.moveTo(-size * 0.44, 0);
      ctx.lineTo(size * 0.44, 0);
      ctx.stroke();
    } else if (obj.kind === "mine") {
      ctx.fillStyle = "rgba(255,91,136,.92)";
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.35, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((Math.PI * 2 * i) / 6);
        ctx.fillRect(-size * 0.03, -size * 0.52, size * 0.06, size * 0.2);
        ctx.restore();
      }
    } else if (obj.kind === "drone") {
      ctx.fillStyle = "rgba(69,220,255,.9)";
      ctx.fillRect(-size * 0.38, -size * 0.10, size * 0.76, size * 0.2);
      ctx.fillStyle = "rgba(255,84,208,.9)";
      ctx.fillRect(-size * 0.16, -size * 0.32, size * 0.32, size * 0.18);
      ctx.fillRect(-size * 0.16, size * 0.14, size * 0.32, size * 0.18);
    }
    ctx.restore();
  }

  function riderSize(){
    return Math.min(clamp(W*.174,98,204),H*.246,W*.27);
  }

  function objectSize(obj,s){
    const base = {barrier:108,mine:74,drone:74,orb:54}[obj.kind] || 60;
    return Math.min(base*s.scale, lanePixels(s.p)*.42*(obj.type==="pickup" ? .76:1));
  }

  function drawObjects(t) {
    const sorted = [...state.objects].sort((a, b) => a.progress - b.progress);
    for (const obj of sorted) {
      const s = worldToScreen(obj.lane, obj.progress);
      const alpha = clamp((obj.progress + 0.12) * 2, 0, 1);
      if (obj.type === "pickup") {
        const img = obj.kind === "orb" ? images.orb : obj.kind === "shard" ? null : obj.kind === "boost" ? images.boost : obj.kind === "shield" ? images.shield : images.magnet;
        const size = objectSize(obj,s) * (1 + Math.sin(t * 0.008 + obj.progress * 8) * 0.06);
        ctx.save();
        ctx.shadowColor = obj.kind === "orb" ? "rgba(255,215,109,.95)" : obj.kind === "shard" ? "rgba(69,220,255,.95)" : "rgba(119,255,200,.9)";
        ctx.shadowBlur = 20 * s.scale;
        if (img) drawImageCentered(img, s.x, s.y, size, size, obj.rot, alpha);
        else drawPickupShape(obj, s.x, s.y, size);
        ctx.restore();
      } else {
        const img = obj.kind === "barrier" ? images.barrier : obj.kind === "mine" ? images.mine : images.drone;
        const size = objectSize(obj,s);
        ctx.save();
        ctx.shadowColor = obj.kind === "drone" ? "rgba(69,220,255,.85)" : "rgba(255,91,136,.9)";
        ctx.shadowBlur = 18 * s.scale;
        if (img) drawImageCentered(img, s.x, s.y + (obj.kind === "drone" ? Math.sin(t * .008 + obj.progress * 5) * 5 * s.scale : 0), size, size * (obj.kind === "barrier" ? 0.72 : 1), obj.kind === "mine" ? obj.rot : 0, alpha);
        else drawObstacleShape(obj, s.x, s.y, size);
        ctx.restore();
      }
    }
  }

  function drawPlayer(t) {
    const player = state.player;
    const x = centerX() + player.x * lanePixels(1);
    const y = playerBaseY() - player.jump + Math.sin(player.bob) * 4;
    const w = riderSize(), h = w;

    ctx.save();
    ctx.globalAlpha = 0.26 * (1 - clamp(player.jump / (H * 0.28), 0, 0.7));
    ctx.fillStyle = "black";
    ctx.beginPath();
    ctx.ellipse(x, playerBaseY()+h*.29, w * 0.44, h * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.globalCompositeOperation="lighter";
    for (const side of [-1,0,1]) {
      ctx.beginPath();
      const offset=side*w*.083;
      ctx.moveTo(x+offset,y+h*.28);
      for(let i=state.trails.length-1;i>=0;i--){
        const tr=state.trails[i], age=tr.age/tr.life;
        ctx.lineTo(tr.x+offset*(1+age*1.6),tr.y+h*.29+age*H*(tr.boost ? .45:.26));
      }
      const tail=ctx.createLinearGradient(x,y+h*.25,x,y+h*.25+H*.24);
      const tint=side===1?"#ff31be":"#21eaff";
      tail.addColorStop(0,"#ffffff");
      tail.addColorStop(.24,tint);
      tail.addColorStop(1,"transparent");
      ctx.shadowColor=tint;
      ctx.shadowBlur=12;
      ctx.lineWidth=w*(side ? .024:.055);
      ctx.strokeStyle=tail;
      ctx.stroke();
    }
    ctx.restore();

    if (shieldTimer > 0 || player.invuln > 0) {
      ctx.save();
      ctx.strokeStyle = shieldTimer > 0 ? "rgba(142,220,255,.9)" : "rgba(255,255,255,.4)";
      ctx.lineWidth = 4;
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(x, y, w * 0.56 + Math.sin(t * 0.01) * 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(x, y);
    const facing=player.facing || 1;
    ctx.rotate(player.tilt - player.vy*.00018*facing + Math.sin(player.bob)*.026);
    ctx.scale(1+player.landing*.08,1-player.landing*.19+Math.sin(player.bob)*.018);
    if (boostTimer > 0) {
      const tip = h*(.98+Math.sin(t*.026)*.055);
      const flame = ctx.createLinearGradient(0,h*.25,0,tip);
      flame.addColorStop(0,"white");
      flame.addColorStop(.36,"#46ffed");
      flame.addColorStop(1,"transparent");
      ctx.fillStyle=flame;
      for(const side of [-1,1]){
        ctx.beginPath();
        ctx.moveTo(0,h*.23);
        ctx.lineTo(w*.085*side,tip);
        ctx.lineTo(w*.16*side,h*.23);
        ctx.fill();
      }
    }
    ctx.globalAlpha = player.invuln > 0 && Math.sin(t * 0.03) > 0 ? 0.52 : 1;
    const img = boostTimer > 0 ? (images.playerBoost || images.player) : images.player;
    if (images.riderAtlas) {
      const atlas = images.riderAtlas;
      const frame = boostTimer > 0 ? 3 : player.jump > 3 ? 2 : Math.abs(player.laneTarget - player.laneIndex) > .18 ? 1 : 0;
      if (frame===1 ? facing>0 : facing<0) ctx.scale(-1,1);
      ctx.filter = "brightness(1.33) saturate(1.15)";
      const sw = atlas.naturalWidth / 2, sh = atlas.naturalHeight / 2;
      ctx.drawImage(atlas, (frame % 2) * sw, Math.floor(frame / 2) * sh, sw, sh, -w / 2, -h / 2, w, h);
    } else if (img) {
      ctx.drawImage(img, -w / 2, -h / 2, w, h);
    } else {
      ctx.fillStyle = "rgba(69,220,255,.95)";
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.38);
      ctx.lineTo(w * 0.36, h * 0.1);
      ctx.lineTo(0, h * 0.38);
      ctx.lineTo(-w * 0.36, h * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(255,84,208,.9)";
      ctx.fillRect(-w * 0.12, -h * 0.16, w * 0.24, h * 0.32);
    }
    ctx.restore();
  }

  function drawParticles() {
    for (const p of state.particles) {
      const a = 1 - p.age / p.life;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawFloaters() {
    for (const f of state.floaters) {
      const a = 1 - f.age / f.life;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = `1000 ${f.size}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(0,0,0,.45)";
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }
  }

  function drawPaused() {
    if (!paused || !running) return;
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,.24)";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255,255,255,.95)";
    ctx.font = "1000 28px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Paused", W * 0.5, H * 0.46);
    ctx.font = "800 14px system-ui, sans-serif";
    ctx.fillStyle = "rgba(255,255,255,.8)";
    ctx.fillText("Tap the screen or press Start Run to continue", W * 0.5, H * 0.51);
    ctx.restore();
  }

  function draw(t) {
    const shake = !calm() && screenShake > 0 ? { x: rand(-screenShake, screenShake), y: rand(-screenShake, screenShake) } : { x: 0, y: 0 };
    ctx.save();
    ctx.translate(shake.x, shake.y);
    drawBackground(t);
    drawTrack(t);
    drawObjects(t);
    drawParticles();
    drawPlayer(t);
    drawFloaters();
    if (boostTimer > 0) {
      ctx.fillStyle = `rgba(69,220,255,${0.03 + Math.sin(t * 0.025) * 0.02})`;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
    drawPaused();
  }

  let steering = 0;
  const riding = () => running && !paused && !dead;
  const controller = window.MovementPad?.({
    storageKey: "wga_hover_controller_v1",
    steer: "Flick once per lane", south: "Jump", west: "Boost at 34% charge",
    east: "Pause", north: "Toggle sound",
    instructions: "Centre the stick between turns. Quick needs a smaller tilt. Follow the gold orbs to charge Boost.",
    activePlay: riding,
    menu: () => refs.panel,
    preferred: () => refs.btnStart,
    allowed: button => button.id !== "restartCampaign",
    back(menu, key) {
      if (running && paused && !dead && (key === "start" || key === "east")) refs.btnStart.click();
    },
    move(x) {
      // Change one lane per tilt, including quick reversals across the five lanes.
      if (Math.abs(x) < .19) steering = 0;
      if (Math.abs(x) < .48 || Math.sign(x) === steering) return;
      steering = Math.sign(x);
      changeLane(steering);
    },
    jump, use: activateBoost, dash: togglePause, fire() {},
    openMap: () => refs.uiMute?.click(),
    setPaused(value) { if (value && riding()) togglePause(); },
  });

  function loop(t) {
    controller?.poll();
    const dt = Math.min(0.033, Math.max(0.001, (t - lastT) / 1000));
    lastT = t;
    update(dt);
    draw(flyTime*1000);
    requestAnimationFrame(loop);
  }

  function togglePause() {
    if (!running || dead) return;
    paused = !paused;
    if (paused) {
      cancelPointer();
      stopMusic();
      setPanel("Paused", "Choose Continue to keep riding from here. Reopening the game takes you back to the start of your latest district.", true);
    } else {
      hidePanel();
      startMusic();
      lastT = performance.now();
    }
  }

  refs.btnStart?.addEventListener("click", () => {
    ensureAudio();
    if (!running || dead) resetGame(checkpoint);
    else {
      paused = false;
      hidePanel();
      startMusic();
      lastT = performance.now();
    }
  });

  refs.btnOverlay?.addEventListener("click", () => {
    paused = running && !dead ? true : paused;
    stopMusic();
    setPanel("How to Play", "Follow the gold trail in Skyline Warmup. Collect 12 orbs for the mission reward before the distance bar fills.\n\nUse Left/Right or A/D to steer and Space to jump. On touch, swipe sideways to steer and tap to jump. Swipe up or press Shift to boost at 34% charge.\n\nController defaults: flick the stick or tap the D-pad to steer. A jumps, X boosts and Start pauses or resumes.\n\nEach new district saves a checkpoint in this browser. Restart clears it.", true);
  });

  refs.uiPause?.addEventListener("click", togglePause);
  $("restartCampaign").addEventListener("click", () => refs.uiRestart.click());
  refs.uiRestart?.addEventListener("click", () => {
    if (checkpoint && !window.confirm("Start again in Skyline Warmup? This clears your district checkpoint. Your best score stays.")) return;
    ensureAudio();
    saveBest();
    forgetCheckpoint();
    resetGame();
  });
  refs.uiMute?.addEventListener("click", () => {
    muted = !muted;
    if (refs.uiMute) refs.uiMute.textContent = muted ? "Muted" : "Sound";
    if (muted) stopMusic();
    else if (running && !paused) startMusic();
  });

  for (const [id, channel] of [["musicVolume", "music"], ["effectsVolume", "effects"]]) {
    $(id)?.addEventListener("input", event => {
      const node = channel === "music" ? musicGain : effectsGain;
      if (node) node.gain.value = Number(event.target.value) / 100;
    });
  }
  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("message", (ev) => {
    const data = ev.data || {};
    const type = data.type || data.event;
    if (type === "GG_PAUSE") {
      paused = !!data.payload?.paused;
      if (paused) stopMusic();
      else if (running) startMusic();
    }
    if (type === "GG_MUTE") {
      muted = !!data.payload?.muted;
      if (refs.uiMute) refs.uiMute.textContent = muted ? "Muted" : "Sound";
      if (muted) stopMusic();
      else if (running && !paused) startMusic();
    }
    if (type === "GG_RESTART") { saveBest(); forgetCheckpoint(); resetGame(); }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (running) saveBest();
      if (running && !dead && !paused) { paused = true; setPanel("Paused", "Your run is paused. Press Continue when you are ready to ride.", true); }
      stopMusic();
    } else {
      lastT = performance.now();
    }
  });

  async function boot() {
    resize();
    await loadAssets();
    applyEntry(checkpoint);
    const returning = checkpoint && new URLSearchParams(location.search).get("resume") === "1";
    setPanel(returning ? "Continue " + currentLevel().name : "Neon Hover Runner", checkpoint
      ? "District "+(checkpoint.zone+1)+" of "+LEVELS.length+" starts at the entrance. "+Math.floor(checkpoint.score)+" points, "+checkpoint.lives+(checkpoint.lives===1?" life":" lives")+", "+checkpoint.rewards+" rewards and "+chargePercent(checkpoint.charge)+"% charge.\n\n"+currentLevel().objective
      : STORY[0] + "\n\nFollow the gold trail and collect 12 orbs before the first distance bar fills. Each new district saves a checkpoint.\n\nTap Start Run to begin.", true);
    updateHUD();
    try { window.GG?.setSlug?.(GAME_SLUG); } catch {}
    requestAnimationFrame(loop);
  }

  boot();
})();
