(() => {
  "use strict";

  const GAME_SLUG = "brick-blaster";
  const $ = (id) => document.getElementById(id);

  const canvas = $("c");
  const ctx = canvas?.getContext("2d", { alpha: true });
  if (!canvas || !ctx) return;

  const elScore = $("score");
  const elLives = $("lives");
  const elLevel = $("level");
  const elTitle = $("ggTitle");
  const elSub = $("ggSub");
  const panel = $("panel");
  const panelTitle = $("panelTitle");
  const panelText = $("panelText");
  const btnStart = $("btnStart");
  const btnOverlay = $("btnOverlay");
  const btnPause = $("btnPause");
  const btnLaunch = $("btnLaunch");
  const btnSubmit = $("btnSubmit");
  const btnRestart = $("btnRestart");
  const btnChat = $("btnChat");
  const controlZone = $("controlZone"), controlMode = $("controlMode"), btnSound = $("btnSound");
  const { grid, cell, physicsScale } = window.BrickLayout;
  const PREFS_KEY = "gg_brick_blaster_controls_v1";
  const prefs = { controlMode: "relative", muted: false, scenery: "illustrated" };
  const campaignRules = window.BrickCampaign, scenery = window.BrickScenery.create(window.Image);
  let progress = campaignRules.readProgress(null);
  try { progress = campaignRules.readProgress(JSON.parse(localStorage.getItem(campaignRules.SAVE_KEY))); } catch (_) {}
  let gameMode = "classic", missionIndex = 0, campaign = null, missionCleared = false, livesLost = 0;
  try { const saved = JSON.parse(localStorage.getItem(PREFS_KEY)); if (saved && typeof saved === "object") { if (["relative", "direct"].includes(saved.controlMode)) prefs.controlMode = saved.controlMode; prefs.muted = saved.muted === true; if (saved.scenery === "grid") prefs.scenery = "grid"; } } catch (_) {}
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || false;
  let playTime = 0;
  const playNow = () => playTime;
  function savePrefs() { try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (_) {} }
  function syncSettings() {
    controlMode.value = prefs.controlMode;
    $("sceneryMode").value = prefs.scenery;
    $("btnClassic").setAttribute("aria-pressed", String(gameMode === "classic"));
    $("btnCampaign").setAttribute("aria-pressed", String(gameMode === "campaign"));
    $("modeLabel").textContent = gameMode === "campaign" ? "Neon Grid · World 1" : "Classic Arcade";
    $("campaignMap").hidden = gameMode !== "campaign";
    for (let i = 0; i < 5; i++) { const b = $("mission" + i), unlocked = i < progress.unlocked; b.disabled = !unlocked; b.setAttribute("aria-current", i === missionIndex ? "step" : "false"); b.textContent = `${i + 1}. ${campaignRules.missions[i].title} · ${unlocked ? (progress.stars[i] ? "★".repeat(progress.stars[i]) : "Ready") : "Locked"}`; }
    $("controlHelp").textContent = prefs.controlMode === "relative" ? "Touch anywhere on the strip, then slide. The paddle keeps its starting position." : "The paddle follows your finger position. Use the strip to keep the ball in view.";
    btnSound.textContent = (prefs.muted || GG_MUTED) ? "Sound Off" : "Sound On";
    btnSound.setAttribute("aria-pressed", String(prefs.muted || GG_MUTED));
    btnSound.disabled = GG_MUTED;
    applyMute();
  }

  if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function roundRect(x, y, w, h, r) {
      const rr = Math.min(Number(r) || 0, Math.abs(w) / 2, Math.abs(h) / 2);
      this.moveTo(x + rr, y);
      this.arcTo(x + w, y, x + w, y + h, rr);
      this.arcTo(x + w, y + h, x, y + h, rr);
      this.arcTo(x, y + h, x, y, rr);
      this.arcTo(x, y, x + w, y, rr);
      return this;
    };
  }

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const now = () => performance.now();

  // ----------------------------
  // Platform bridge
  // ----------------------------
  let GG_PAUSED = false;
  const cataloguePreview = document.documentElement?.dataset?.cataloguePreview !== undefined;
  let GG_MUTED = cataloguePreview;
  let lastBridgeScoreAt = 0;

  function targetOrigin() {
    try { return window.location.origin || "*"; } catch (_) { return "*"; }
  }

  function getPlayerName() {
    try {
      return localStorage.getItem("gg_player_name") || localStorage.getItem("webgamearena_player_name") || "Player";
    } catch (_) {
      return "Player";
    }
  }

  function postScore(mode = "live", extra = {}) {
    if (cataloguePreview) return;
    const cleanScore = Math.max(0, Math.floor(score));
    const payload = {
      gameSlug: GAME_SLUG,
      score: cleanScore,
      mode,
      level,
      lives,
      combo: comboCount,
      maxCombo,
      balls: balls.length,
      playerName: getPlayerName(),
      gameMode,
      ...(campaign ? { world: "neon-grid", mission: missionIndex + 1 } : {}),
      ...extra,
    };

    try {
      window.parent?.postMessage({ type: "GG_SCORE", ...payload, payload }, targetOrigin());
      window.parent?.postMessage({ type: "gg:score", ...payload, payload }, targetOrigin());
      window.parent?.postMessage({ source: "glorygames", gameSlug: GAME_SLUG, type: "score_live", payload }, targetOrigin());
    } catch (_) {}

    try {
      if (mode !== "live" && window.GG?.endRound) window.GG.endRound(payload);
      else if (mode !== "live" && window.GG?.submitScore) window.GG.submitScore(payload);
    } catch (_) {}
  }

  function submitScore() {
    postScore("final", { reason: "manual_submit" });
  }

  window.addEventListener("message", (ev) => {
    if (ev.origin !== window.location.origin) return;
    const data = ev.data;
    if (!data || typeof data !== "object") return;
    const { type, payload } = data;
    if (type === "GG_PAUSE") {
      GG_PAUSED = !!payload?.paused;
      if (GG_PAUSED) setPaused(true, "The game is paused. Continue when you are ready.");
      resetInput(); accumulator = 0; lastTick = now();
    }
    if (type === "GG_MUTE") {
      GG_MUTED = !!payload?.muted;
      syncSettings();
    }
    if (type === "GG_RESTART") {
      resetGame();
      startGame();
    }
    if (type === "GG_CONTEXT") window.GG_USER = payload?.user ?? null;
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { setPaused(true, "Welcome back. Continue when you are ready."); resetInput(); stopSounds(); }
    accumulator = 0; lastTick = now();
  });
  window.addEventListener("blur", () => { setPaused(true); resetInput(); stopSounds(); });
  window.addEventListener("pagehide", () => { setPaused(true); resetInput(); stopSounds(); });

  // ----------------------------
  // Audio: generated SFX, no external files
  // ----------------------------
  let audioCtx = null;
  let masterGain = null;

  const voices = new Set();
  function stopSounds() { for (const voice of [...voices]) voice.stop(); }
  function ensureAudio() {
    if (GG_MUTED || prefs.muted) return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      if (!audioCtx) { audioCtx = new AC(); masterGain = audioCtx.createGain(); masterGain.gain.value = .11; masterGain.connect(audioCtx.destination); }
      if (audioCtx.state === "suspended" || audioCtx.state === "interrupted") audioCtx.resume()?.catch(() => {});
      return audioCtx;
    } catch (_) { return null; }
  }
  function applyMute() { if (masterGain) masterGain.gain.value = (GG_MUTED || prefs.muted) ? 0 : .11; if (GG_MUTED || prefs.muted) stopSounds(); }
  function tone(freq = 440, dur = .05, type = "sine", vol = .6, delay = 0) {
    const ac = ensureAudio(); if (!ac || GG_MUTED || prefs.muted || ac.state !== "running") return;
    try {
      const t0 = ac.currentTime + delay, osc = ac.createOscillator(), gain = ac.createGain();
      osc.type = type; osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(.0001, t0); gain.gain.exponentialRampToValueAtTime(Math.max(.0002, .12 * vol), t0 + .006); gain.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
      osc.connect(gain); gain.connect(masterGain); let cleaned = false;
      const voice = { stop() { if (cleaned) return; cleaned = true; try { osc.stop(); } catch (_) {} osc.disconnect(); gain.disconnect(); voices.delete(voice); } };
      osc.onended = () => voice.stop(); voices.add(voice); while (voices.size > 24) voices.values().next().value.stop();
      osc.start(t0); osc.stop(t0 + dur + .02);
    } catch (_) { stopSounds(); }
  }

  function sfx(name) {
    if (name === "launch") { tone(240, .035, "triangle", .7); tone(520, .045, "square", .7, .035); return; }
    if (name === "paddle") return tone(240, .03, "square", .55);
    if (name === "brick") return tone(540, .032, "square", .45);
    if (name === "break") { tone(660, .035, "square", .65); tone(980, .04, "triangle", .55, .03); return; }
    if (name === "power") { tone(760, .045, "triangle", .55); tone(1040, .05, "sine", .55, .035); return; }
    if (name === "life") { tone(180, .08, "sawtooth", .5); tone(120, .12, "sine", .45, .07); return; }
    if (name === "level") { tone(440, .05, "triangle", .55); tone(660, .05, "triangle", .55, .05); tone(880, .06, "triangle", .55, .1); return; }
    if (name === "gameover") { tone(220, .09, "sawtooth", .5); tone(150, .12, "sine", .45, .08); return; }
  }

  // ----------------------------
  // Meta
  // ----------------------------
  let META = { title: "Brick Blaster", description: "Drag to move the paddle, tap to launch, and smash bricks for high scores." };
  async function loadMeta() {
    try {
      const res = await fetch("./game.json", { cache: "no-store" });
      const meta = await res.json();
      META = meta || META;
      const title = META.title || "Brick Blaster";
      document.title = title;
      if (elTitle) elTitle.textContent = title;
      if (gameMode === "classic" && !running && !paused && !gameOver && level === 1) { if (panelTitle) panelTitle.textContent = title; if (panelText) panelText.textContent = META.description || panelText.textContent; }
      try { window.GG?.setSlug?.(GAME_SLUG); window.GG?.setTitle?.(title); window.GG?.init?.({ title }); } catch (_) {}
    } catch (_) {}
  }

  // ----------------------------
  // Canvas sizing
  // ----------------------------
  let DPR = 1;
  let viewW = 360;
  let viewH = 640;
  let resizeQueued = false;

  function resize() {
    const r = canvas.getBoundingClientRect(), w = Math.max(1, Math.floor(r.width || window.innerWidth || 360)), h = Math.max(1, Math.floor(r.height || window.innerHeight || 640));
    const changed = w !== viewW || h !== viewH, oldW = viewW, oldH = viewH;
    if (changed && running) setPaused(true, "Screen changed. Your bricks and power-ups are safe. Continue when you are ready.");
    if (changed) resetInput();
    viewW = w; viewH = h;
    DPR = Math.max(.5, Math.min(2, window.devicePixelRatio || 1, Math.sqrt(3000000 / (w * h))));
    canvas.width = Math.max(1, Math.floor(w * DPR)); canvas.height = Math.max(1, Math.floor(h * DPR)); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (changed) {
      const speedRatio = physicsScale(h) / physicsScale(oldH);
      paddle.x *= w / oldW; paddle.targetX *= w / oldW;
      const g = grid(w, h, boardRows, boardCols);
      for (const b of bricks) Object.assign(b, cell(g, b.row, b.col));
      campaign?.reflow(w, h);
      for (const b of balls) { b.x = clamp(b.x * w / oldW, ballRadius(), w - ballRadius()); b.y = clamp(b.y * h / oldH, ballRadius(), h + ballRadius()); b.r = ballRadius(); b.vx *= speedRatio; b.vy *= speedRatio; b.trail = []; b.touching.clear();
        if (!b.stuck && [...bricks.filter(br => !campaign || campaign.solid(br)), ...(campaign?.enemies.filter(a => a.hp > 0) || [])].some(br => circleRectHit(b.x, b.y, b.r, br.x, br.y, br.w, br.h))) { b.y = Math.max(g.bottom, ...(campaign?.enemies.filter(a => a.hp > 0).map(a => a.y + a.h) || [])) + b.r + 3; b.vy = Math.abs(b.vy); }
      }
      for (const d of drops) { d.x = clamp(d.x * w / oldW, d.r, w - d.r); d.y *= h / oldH; d.vy = clamp(h * .22, 65, 205); }
      particles = [];
    }
    layoutObjects(); accumulator = 0; lastTick = now();
  }
  function queueResize() { if (resizeQueued) return; resizeQueued = true; requestAnimationFrame(() => { resizeQueued = false; resize(); }); }
  window.addEventListener("resize", queueResize, { passive: true });
  window.addEventListener("orientationchange", queueResize, { passive: true });
  window.visualViewport?.addEventListener("resize", queueResize, { passive: true });

  // ----------------------------
  // Game state
  // ----------------------------
  const keys = new Set();
  let running = false;
  let paused = false;
  let gameOver = false;
  let score = 0;
  let lives = 3;
  let level = 1;
  let comboCount = 0;
  let maxCombo = 0;
  let comboTimer = 0;
  let shake = 0;
  let fireballUntil = 0;
  let stickyUntil = 0;
  let boardRows = 4, boardCols = 6, accumulator = 0;

  const paddle = { x: 0, y: 0, w: 112, h: 16, baseW: 112, targetX: 0, widenUntil: 0 };
  const pointer = { id: null, down: false, x: 0, y: 0, startX: 0, startY: 0, tDown: 0, dragging: false };

  let padAxis = 0;
  let balls = [];
  let bricks = [];
  let drops = [];
  let particles = [];
  let toasts = [];
  let stars = [];
  let lastTick = now();

  function cw() { return viewW; }
  function ch() { return viewH; }

  function baseBallSpeed() { return Math.min(650, 390 + level * 22) * physicsScale(ch()); }
  function ballRadius() { return clamp(Math.min(cw() * .018, ch() * .026), 5, 9.5); }
  function makeBall(stuck = true, x = paddle.x, y = paddle.y - 22) {
    return { x, y, r: ballRadius(), vx: 0, vy: 0, speed: baseBallSpeed(), stuck, fire: fireballUntil > playNow(), trail: [], touching: new Set() };
  }
  function layoutObjects() {
    paddle.baseW = clamp(cw() * .27, 84, 152); paddle.w = paddle.baseW * (paddle.widenUntil > playNow() ? 1.48 : 1) * (campaign?.jam > 0 ? .78 : 1);
    paddle.h = clamp(ch() * .024, 10, 20); paddle.y = ch() - clamp(ch() * .055, 14, 40);
    paddle.x = clamp(paddle.x || cw() / 2, paddle.w / 2 + 8, cw() - paddle.w / 2 - 8);
    paddle.targetX = clamp(paddle.targetX || paddle.x, paddle.w / 2 + 8, cw() - paddle.w / 2 - 8);
    for (const b of balls) if (b.stuck) attachBallToPaddle(b);
  }

  function updateHud() {
    const text = (el, value) => { if (el && el.textContent !== value) el.textContent = value; };
    text(elScore, String(Math.floor(score))); text(elLives, String(lives)); text(elLevel, String(level));
    text($("controlStatus"), toasts[toasts.length - 1]?.msg || (comboCount > 1 ? `Combo x${comboCount}` : "Drag here to steer ↔"));
    $("missionHud").hidden = !campaign;
    text($("missionName"), campaign ? `${missionIndex + 1}/5 · ${campaign.definition.title}` : "");
    text($("missionGoal"), campaign ? campaign.status() : "");
    text(elSub, campaign ? "Neon Grid · Restore the city uplink" : "Classic Arcade · Aim, ricochet and chain your hits");
    // Keep the action row height stable. Wrapping the paused label can trigger a resize pause on resume.
    text(btnPause, "Pause / Menu");
    const disabled = !isPlaying() || !balls.some(b => b.stuck); if (btnLaunch.disabled !== disabled) btnLaunch.disabled = disabled;
  }

  function showPanel(title, text, buttonText = "Start") {
    if (panelTitle) panelTitle.textContent = title;
    if (panelText) panelText.textContent = text;
    if (btnStart) { btnStart.textContent = buttonText; btnStart.disabled = false; }
    if (panel) panel.hidden = false;
    syncSettings(); btnRestart.hidden = !running && !gameOver; btnSubmit.hidden = score === 0;
    btnStart.focus?.({ preventScroll: true });
  }
  function hidePanel() { if (panel) panel.hidden = true; canvas.focus?.({ preventScroll: true }); }
  function toast(msg, life = 1.55) { if (toasts.length >= 24) toasts.shift(); toasts.push({ msg, t: life, life }); }

  function attachBallToPaddle(ball) {
    ball.stuck = true;
    ball.vx = 0;
    ball.vy = 0;
    ball.x = paddle.x;
    ball.y = paddle.y - paddle.h / 2 - ball.r - 3;
  }

  function resetGame() {
    resetInput(); stopSounds(); accumulator = 0; playTime = 0;
    score = 0;
    lives = 3;
    level = gameMode === "campaign" ? missionIndex + 1 : 1;
    missionCleared = false; livesLost = 0; campaign = null;
    comboCount = 0;
    maxCombo = 0;
    comboTimer = 0;
    fireballUntil = 0;
    stickyUntil = 0;
    shake = 0;
    running = false;
    paused = false;
    gameOver = false;
    paddle.widenUntil = 0;
    layoutObjects();
    balls = [makeBall(true)];
    drops = [];
    particles = [];
    toasts = [];
    if (gameMode === "campaign") buildMission(missionIndex); else buildLevel(level);
    updateHud();
    if (campaign) { showPanel(campaign.definition.title, campaign.definition.story + "\n\n" + campaign.definition.goal, "Start Mission"); return; }
    showPanel(META.title || "Brick Blaster", META.description || "Drag to move the paddle. Tap to launch. Break bricks and grab power-ups.", "Start");
  }

  function selectMission(index) {
    if (!Number.isInteger(index) || index < 0 || index >= progress.unlocked || index >= campaignRules.missions.length) return false;
    gameMode = "campaign"; missionIndex = index; resetGame(); return true;
  }
  function buildMission(index) {
    campaign = campaignRules.create(index, window.BrickLayout); campaign.reflow(cw(), ch()); bricks = campaign.bricks;
    for (const brick of bricks) {
      if (brick.type === "normal") brick.color = tileColour(brick.row, brick.col, 8, index);
    }
    boardCols = 8; boardRows = campaign.definition.map.length; scenery.select(index);
    paddle.x = paddle.targetX = cw() / 2; layoutObjects(); balls = [makeBall(true)]; drops = []; comboCount = comboTimer = 0;
    toast(campaign.definition.goal, 3); updateHud();
  }
  function campaignEvents() {
    for (const e of campaign.drain()) {
      if (e.score) addScore(e.score, e.x, e.y, e.label); else if (e.label) toast(e.label);
      addParticles(e.x, e.y, e.color, e.broken ? 10 : 3, 110);
      if (e.broken) { sfx("break"); maybeDropPowerUp(e.x, e.y, e.drop); } else if (e.score) sfx("brick");
      if (e.jam) { comboCount = comboTimer = 0; sfx("life"); }
    }
  }
  function finishMission() {
    if (!campaign || missionCleared) return;
    window.WgaPassport?.award("brick-blaster");
    missionCleared = true; campaign.resolve(); resetInput(); stopSounds(); running = false; paused = false; drops = [];
    score += 350 + (missionIndex + 1) * 100;
    // Replaying an earlier board in another tab must preserve later unlocks.
    try {
      const latest = campaignRules.readProgress(JSON.parse(localStorage.getItem(campaignRules.SAVE_KEY)));
      progress.unlocked = Math.max(progress.unlocked, latest.unlocked);
      for (const field of ['stars', 'best']) {
        progress[field] = progress[field].map((value, i) => Math.max(value, latest[field][i]));
      }
    } catch (_) {}
    progress = campaignRules.record(progress, missionIndex, score, livesLost);
    try { localStorage.setItem(campaignRules.SAVE_KEY, JSON.stringify(progress)); } catch (_) {}
    sfx("level"); postScore("level_complete", { completedLevel: level, missionStars: livesLost === 0 ? 3 : livesLost === 1 ? 2 : 1 }); updateHud();
    const ending = missionIndex === 4 ? "Neon Grid restored! The repair drones bring the city back online. Every mission is now yours to replay." : "Uplink secured. The next mission is unlocked.";
    showPanel(missionIndex === 4 ? "Neon Grid restored" : "Mission complete", `${ending}\nScore: ${Math.floor(score)} · ${"★".repeat(livesLost === 0 ? 3 : livesLost === 1 ? 2 : 1)}\nBest: ${progress.best[missionIndex]} · Best stars: ${"★".repeat(progress.stars[missionIndex])}`, missionIndex < 4 ? "Next Mission" : "Replay Mission");
  }
  function advanceFromPanel() {
    if (missionCleared && missionIndex < campaignRules.missions.length - 1) {
      selectMission(missionIndex + 1);
      return;
    }
    if (missionCleared) resetGame();
    if (gameOver) resetGame(); if (!running) startGame(); else if (paused) setPaused(false);
  }
  function isPlaying() { return running && !paused && !gameOver && !GG_PAUSED && !document.hidden; }
  function startGame() {
    if (GG_PAUSED || document.hidden) return;
    if (missionCleared) { advanceFromPanel(); return; }
    ensureAudio(); resetInput(); running = true; paused = false; gameOver = false; hidePanel(); accumulator = 0; lastTick = now(); updateHud();
  }
  function setPaused(value, message = "Choose Continue to keep this round. Restarting or switching modes starts a fresh run.") {
    if (!running || gameOver) return;
    if (!value && (GG_PAUSED || document.hidden)) return;
    paused = value; resetInput(); accumulator = 0; lastTick = now();
    if (paused) { stopSounds(); showPanel("Paused", message, "Continue"); } else { hidePanel(); ensureAudio(); }
    updateHud();
  }
  function togglePause() { setPaused(!paused); }

  function endGame() {
    resetInput(); stopSounds();
    gameOver = true;
    running = false;
    paused = false;
    sfx("gameover");
    postScore("game_over", { reason: "lives_empty" });
    showPanel(campaign ? "Mission interrupted" : "Game Over", `Final score: ${score | 0}\nBest combo: x${maxCombo}\n\n${campaign ? "Retry this mission with three lives. Your unlocked missions and best stars are safe." : "Tip: Keep the ball moving fast, catch multi-ball, and aim for explosive bricks."}`, "Try Again");
  }

  // ----------------------------
  // Level generation
  // ----------------------------
  function buildLevel(n) {
    campaign = null; scenery.select(n - 1);
    const w = cw();
    const cols = boardCols = clamp(Math.floor(w / 56), 6, 12);
    const rows = boardRows = clamp(4 + Math.floor(n * .62), 4, 9);
    const g = grid(w, ch(), rows, cols);

    bricks = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const holeChance = Math.min(0.14, 0.025 + n * 0.006);
        if (Math.random() < holeChance && r > 0 && r < rows - 1) continue;
        const rect = cell(g, r, c);
        let type = "normal";
        let hp = 1;
        if (n >= 3 && Math.random() < 0.14) { type = "heavy"; hp = 2; }
        if (n >= 5 && Math.random() < 0.075) { type = "steel"; hp = 3; }
        if (Math.random() < 0.07 + Math.min(0.04, n * 0.006)) { type = "bonus"; hp = 1; }
        if (n >= 2 && Math.random() < 0.06) { type = "explode"; hp = 1; }
        if (n % 5 === 0 && r === 0 && c >= Math.floor(cols / 2) - 1 && c <= Math.floor(cols / 2) + 1) { type = "boss"; hp = 4 + Math.floor(n / 5); }
        bricks.push({ ...rect, row: r, col: c, hp, maxHp: hp, type, color: tileColours[type] || tileColour(r, c, cols, n - 1), pulse: Math.random() * 10 });
      }
    }

    paddle.x = cw() * 0.5;
    paddle.targetX = paddle.x;
    layoutObjects();
    balls = [makeBall(true)];
    drops = [];
    comboCount = 0;
    comboTimer = 0;
    toast(`Level ${n}`);
    updateHud();
  }

  function nextLevel() {
    window.WgaPassport?.award("brick-blaster");
    resetInput();
    level += 1;
    lives = Math.min(6, lives + 1);
    score += 200 + level * 35;
    sfx("level");
    postScore("level_complete", { completedLevel: level - 1 });
    buildLevel(level);
    running = false;
    showPanel(`Level ${level}`, "Board cleared! One bonus life, up to six. Choose Continue, then Launch Ball to serve. Closing the tab ends this Classic run.", "Continue");
  }

  // ----------------------------
  // Input
  // ----------------------------
  function canvasPoint(e, target = canvas) {
    const r = target.getBoundingClientRect();
    return { x: (e.clientX - r.left) * cw() / Math.max(1, r.width), y: target === canvas ? (e.clientY - r.top) * ch() / Math.max(1, r.height) : 0 };
  }
  function resetInput(stopPaddle = true) {
    padAxis = 0;
    const id = pointer.id, target = pointer.target; pointer.id = null; pointer.down = false; pointer.dragging = false; pointer.target = null; keys.clear();
    if (id !== null) try { if (target?.hasPointerCapture?.(id)) target.releasePointerCapture(id); } catch (_) {}
    if (stopPaddle) paddle.targetX = paddle.x;
  }
  function launchBall(serve) {
    if (!isPlaying()) return;
    let launched = false;
    for (const ball of balls) {
      if (!ball.stuck) continue;
      const aim = typeof serve === "number" ? serve : clamp((pointer.down ? pointer.x : paddle.x) - paddle.x, -paddle.w / 2, paddle.w / 2) / (paddle.w / 2 || 1), sp = baseBallSpeed(), angle = aim * (Math.PI * .28) + rand(-.12, .12);
      ball.vx = Math.sin(angle) * sp; ball.vy = -Math.cos(angle) * sp; ball.stuck = false; launched = true;
    }
    if (launched) { toast("Blast!"); sfx("launch"); updateHud(); }
  }
  for (const target of [canvas, controlZone]) {
    target.addEventListener("pointerdown", e => {
      if (!isPlaying() || pointer.id !== null || e.button !== 0) return;
      e.preventDefault(); ensureAudio(); const p = canvasPoint(e, target);
      pointer.id = e.pointerId; pointer.target = target; pointer.down = true; pointer.dragging = true; pointer.startX = p.x; pointer.startClientX = e.clientX; pointer.startClientY = e.clientY; pointer.tDown = now(); pointer.moved = false; pointer.startPaddle = paddle.x;
      pointer.relative = e.pointerType !== "mouse" && prefs.controlMode === "relative";
      pointer.x = pointer.relative ? paddle.x : p.x; pointer.y = p.y; paddle.targetX = pointer.x;
      try { target.setPointerCapture(e.pointerId); } catch (_) {}
    }, { passive: false });
    const move = e => {
      if (!pointer.down || e.pointerId !== pointer.id || pointer.target !== target || !isPlaying()) return;
      const p = canvasPoint(e, target); pointer.x = clamp(pointer.relative ? pointer.startPaddle + p.x - pointer.startX : p.x, paddle.w / 2 + 8, cw() - paddle.w / 2 - 8); pointer.y = p.y; paddle.targetX = pointer.x;
      if (Math.hypot(e.clientX - pointer.startClientX, e.clientY - pointer.startClientY) >= 12) pointer.moved = true;
    };
    target.addEventListener("pointermove", e => { if (pointer.id !== e.pointerId) return; e.preventDefault(); for (const sample of e.getCoalescedEvents?.() || []) move({ ...sample, pointerId: e.pointerId, clientX: sample.clientX, clientY: sample.clientY }); move(e); }, { passive: false });
    target.addEventListener("pointerup", e => { if (pointer.id !== e.pointerId || pointer.target !== target) return; move(e); const tap = !pointer.moved && now() - pointer.tDown < 240; if (tap) launchBall(); resetInput(false); });
    for (const name of ["pointercancel", "lostpointercapture"]) target.addEventListener(name, e => { if (pointer.id === e.pointerId && pointer.target === target) resetInput(); });
  }
  window.addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey || ["INPUT", "SELECT", "TEXTAREA"].includes(e.target?.tagName) || e.target?.isContentEditable) return;
    const key = e.key.toLowerCase(); if (e.target?.tagName === "BUTTON" && [" ", "enter"].includes(key)) return; if (["arrowleft", "arrowright", "a", "d", " ", "enter", "p", "escape"].includes(key)) e.preventDefault();
    if (["arrowleft", "arrowright", "a", "d"].includes(key) && isPlaying()) keys.add(key);
    if (e.repeat) return;
    if (key === "p" || key === "escape") { if (key === "escape") setPaused(true); else togglePause(); }
    if (key === " " || key === "enter") { if (!running && !gameOver) startGame(); else if (!paused) launchBall(); }
    if (key === "r" && isPlaying()) { resetGame(); startGame(); }
  });
  window.addEventListener("keyup", e => keys.delete(e.key.toLowerCase()));
  btnStart?.addEventListener("click", advanceFromPanel);
  $("btnClassic").addEventListener("click", () => { if (gameMode !== "classic") { gameMode = "classic"; resetGame(); } });
  $("btnCampaign").addEventListener("click", () => { if (gameMode !== "campaign") selectMission(progress.unlocked - 1); });
  for (let i = 0; i < 5; i++) $("mission" + i).addEventListener("click", () => selectMission(i));
  $("sceneryMode").addEventListener("change", () => { if (["grid", "illustrated"].includes($("sceneryMode").value)) prefs.scenery = $("sceneryMode").value; savePrefs(); syncSettings(); });
  function openOverlay() { if (running) setPaused(true); try { window.GG?.openOverlay?.(); } catch (_) {} }
  btnOverlay?.addEventListener("click", openOverlay); btnChat?.addEventListener("click", openOverlay);
  btnPause?.addEventListener("click", togglePause); btnLaunch?.addEventListener("click", launchBall);
  btnRestart?.addEventListener("click", () => { resetGame(); startGame(); });
  btnSubmit?.addEventListener("click", () => { if (running) setPaused(true); submitScore(); openOverlay(); });
  controlMode.addEventListener("change", () => { if (["relative", "direct"].includes(controlMode.value)) prefs.controlMode = controlMode.value; resetInput(); savePrefs(); syncSettings(); });
  btnSound.addEventListener("click", () => { prefs.muted = !prefs.muted; savePrefs(); syncSettings(); });

  // ----------------------------
  // Power-ups
  // ----------------------------
  const POWER_LABELS = { W: "WIDE", S: "SLOW", L: "+1", M: "MULTI", F: "FIRE", K: "STICKY" };
  function maybeDropPowerUp(x, y, force = false) {
    if (!force && Math.random() > 0.18) return;
    const bag = ["W", "S", "M", "F", "K", "L"];
    const type = bag[Math.floor(Math.random() * bag.length)];
    drops.push({ x, y, r: clamp(Math.min(cw() * .025, ch() * .045), 8, 15), vy: clamp(ch() * .22, 65, 205), type, spin: rand(0, Math.PI * 2) });
  }

  function applyPowerUp(type) {
    if (type === "W") {
      paddle.widenUntil = playNow() + 10500;
      paddle.w = paddle.baseW * 1.48 * (campaign?.jam > 0 ? .78 : 1);
      toast("Wide paddle");
    } else if (type === "S") {
      for (const b of balls) { b.vx *= 0.72; b.vy *= 0.72; }
      toast("Slow ball");
    } else if (type === "L") {
      lives = Math.min(6, lives + 1);
      toast("+1 Life");
    } else if (type === "M") {
      spawnMultiBall();
      toast("Multi-ball");
    } else if (type === "F") {
      fireballUntil = playNow() + 8500;
      for (const b of balls) b.fire = true;
      toast("Fire ball");
    } else if (type === "K") {
      stickyUntil = playNow() + 8000;
      toast("Sticky paddle");
    }
    score += 75;
    sfx("power");
    updateHud();
  }

  function spawnMultiBall() {
    const active = balls.find((b) => !b.stuck) || balls[0] || makeBall(true);
    while (balls.length < 3) {
      const nb = makeBall(false, active.x, active.y);
      const sp = Math.max(360 * physicsScale(ch()), Math.hypot(active.vx, active.vy) || baseBallSpeed());
      const angle = rand(-0.95, -0.25) * Math.PI;
      nb.vx = Math.cos(angle) * sp;
      nb.vy = Math.sin(angle) * sp;
      balls.push(nb);
    }
  }

  // ----------------------------
  // Physics helpers
  // ----------------------------
  function circleRectHit(cx, cy, cr, rx, ry, rw, rh) {
    const px = clamp(cx, rx, rx + rw);
    const py = clamp(cy, ry, ry + rh);
    const dx = cx - px;
    const dy = cy - py;
    return dx * dx + dy * dy <= cr * cr;
  }

  function reflectBall(ball, prevX, prevY, rect) {
    if (prevY + ball.r <= rect.y && ball.vy > 0) { ball.vy = -Math.abs(ball.vy); ball.y = rect.y - ball.r - .01; }
    else if (prevY - ball.r >= rect.y + rect.h && ball.vy < 0) { ball.vy = Math.abs(ball.vy); ball.y = rect.y + rect.h + ball.r + .01; }
    else if (prevX + ball.r <= rect.x && ball.vx > 0) { ball.vx = -Math.abs(ball.vx); ball.x = rect.x - ball.r - .01; }
    else if (prevX - ball.r >= rect.x + rect.w && ball.vx < 0) { ball.vx = Math.abs(ball.vx); ball.x = rect.x + rect.w + ball.r + .01; }
    else {
      const sides = [{d:Math.abs(ball.y + ball.r - rect.y),axis:'y',pos:rect.y - ball.r - .01,sign:-1},{d:Math.abs(rect.y + rect.h - ball.y + ball.r),axis:'y',pos:rect.y + rect.h + ball.r + .01,sign:1},{d:Math.abs(ball.x + ball.r - rect.x),axis:'x',pos:rect.x - ball.r - .01,sign:-1},{d:Math.abs(rect.x + rect.w - ball.x + ball.r),axis:'x',pos:rect.x + rect.w + ball.r + .01,sign:1}];
      sides.sort((a,b)=>a.d-b.d); const hit=sides[0]; ball[hit.axis]=hit.pos; ball['v'+hit.axis]=Math.abs(ball['v'+hit.axis])*hit.sign;
    }
  }

  function normalizeBallSpeed(ball) {
    if (ball.stuck) return;
    const minSp = 310 * physicsScale(ch());
    const maxSp = Math.min(760 * physicsScale(ch()), baseBallSpeed() + 150 * physicsScale(ch()));
    const len = Math.hypot(ball.vx, ball.vy) || 1;
    const sp = clamp(len, minSp, maxSp);
    ball.vx = (ball.vx / len) * sp;
    ball.vy = (ball.vy / len) * sp;
    if (Math.abs(ball.vy) < sp * .18) { ball.vy = (ball.vy < 0 ? -1 : 1) * sp * .18; ball.vx = (ball.vx < 0 ? -1 : 1) * Math.sqrt(sp * sp - ball.vy * ball.vy); }
  }

  function addParticles(x, y, color, count = 8, power = 130) {
    for (let i = 0; i < (reducedMotion ? Math.min(3, count) : count); i++) {
      if (particles.length >= 220) particles.shift();
      particles.push({ x, y, vx: rand(-power, power), vy: rand(-power * .9, power * .55), r: rand(1.5, 4), t: rand(.35, .75), color });
    }
  }

  function addScore(points, x, y, label = null) {
    comboCount = comboTimer > 0 ? comboCount + 1 : 1;
    comboTimer = 2.9;
    maxCombo = Math.max(maxCombo, comboCount);
    const mult = 1 + Math.min(2.2, (comboCount - 1) * 0.12);
    const award = Math.floor(points * mult);
    score += award;
    if (label) toast(comboCount > 1 ? `${label} x${comboCount}` : label, 1.1);
    floatingScore(x, y, `+${award}`);
  }

  function floatingScore(x, y, text) {
    if (particles.length >= 220) particles.shift();
    particles.push({ x, y, vx: 0, vy: -36, r: 0, t: .85, text, color: "rgba(255,255,255,.95)" });
  }

  function breakBrick(index, ball) {
    const b = bricks[index];
    const centerX = b.x + b.w / 2;
    const centerY = b.y + b.h / 2;
    addParticles(centerX, centerY, b.color, b.type === "explode" ? 22 : 10, b.type === "explode" ? 230 : 145);
    maybeDropPowerUp(centerX, centerY, b.type === "bonus");
    addScore(b.type === "boss" ? 260 : b.type === "steel" ? 120 : b.type === "bonus" ? 110 : 60 + level * 7, centerX, centerY, b.type === "boss" ? "Boss brick" : b.type === "bonus" ? "Bonus" : "Break");
    bricks.splice(index, 1);
    sfx("break");
    shake = Math.max(shake, b.type === "explode" ? 9 : 3.5);

    if (b.type === "explode") {
      for (let j = bricks.length - 1; j >= 0; j--) {
        const nb = bricks[j];
        const dx = (nb.x + nb.w / 2) - centerX;
        const dy = (nb.y + nb.h / 2) - centerY;
        if (Math.hypot(dx, dy) < Math.max(b.w, b.h) * 2.25) {
          nb.hp -= 2;
          if (nb.hp <= 0) {
            addParticles(nb.x + nb.w / 2, nb.y + nb.h / 2, nb.color, 5, 110);
            addScore(35, nb.x + nb.w / 2, nb.y + nb.h / 2, "Chain");
            bricks.splice(j, 1);
          }
        }
      }
    }

    if (ball?.fire) {
      ball.vy = Math.min(ball.vy, -Math.abs(ball.vy) || -baseBallSpeed());
    }
  }

  // ----------------------------
  // Loop
  // ----------------------------
  function loop(t) {
    controller?.poll();
    const dt = clamp((t - lastTick) / 1000 || 0, 0, .1); lastTick = t;
    if (isPlaying()) { accumulator += dt; while (accumulator >= 1 / 120) { accumulator -= 1 / 120; step(1 / 120); if (!isPlaying()) { accumulator = 0; break; } } } else accumulator = 0;
    draw(); requestAnimationFrame(loop);
  }

  function step(dt) {
    if (!isPlaying()) return;
    playTime += dt * 1000;
    if (shake > 0) shake = Math.max(0, shake - 34 * dt);
    if (comboTimer > 0) comboTimer = Math.max(0, comboTimer - dt);
    else comboCount = 0;

    if (paddle.widenUntil && playNow() >= paddle.widenUntil) { paddle.widenUntil = 0; paddle.w = paddle.baseW; toast("Normal paddle"); }
    if (fireballUntil && playNow() >= fireballUntil) { fireballUntil = 0; for (const b of balls) b.fire = false; toast("Fire ended"); }
    if (stickyUntil && playNow() >= stickyUntil) stickyUntil = 0;

    if (campaign) { campaign.update(dt, paddle, balls.some(b => !b.stuck)); campaignEvents(); paddle.w = paddle.baseW * (paddle.widenUntil > playNow() ? 1.48 : 1) * (campaign.jam > 0 ? .78 : 1); }
    movePaddle(dt);
    updateDrops(dt);
    updateParticles(dt);
    updateToasts(dt);

    for (let i = balls.length - 1; i >= 0; i--) updateBall(balls[i], i, dt);

    if (campaign?.complete()) { finishMission(); return; }
    if (balls.length === 0) {
      lives -= 1; livesLost++; campaign?.clearShots();
      updateHud();
      sfx("life");
      if (lives <= 0) { endGame(); return; }
      toast("Life lost. Launch Ball to serve again.", 3);
      balls = [makeBall(true)];
      comboCount = 0;
      comboTimer = 0;
    }

    if (!campaign && bricks.length === 0) { nextLevel(); return; }
    if (now() - lastBridgeScoreAt > 450) { lastBridgeScoreAt = now(); postScore("live"); }
    updateHud();
  }

  function movePaddle(dt) {
    if (pointer.dragging) paddle.targetX = pointer.x;
    let ax = 0;
    if (keys.has("arrowleft") || keys.has("a")) ax -= 1;
    if (keys.has("arrowright") || keys.has("d")) ax += 1;
    if (!ax && !pointer.down) ax = padAxis;
    if (ax) { paddle.x += ax * clamp(cw() * 1.6, 460, 900) * dt; paddle.targetX = paddle.x; }
    else paddle.x += (paddle.targetX - paddle.x) * (1 - Math.exp(-26 * dt));
    paddle.x = clamp(paddle.x, paddle.w / 2 + 8, cw() - paddle.w / 2 - 8);
    paddle.targetX = clamp(paddle.targetX, paddle.w / 2 + 8, cw() - paddle.w / 2 - 8);
    for (const b of balls) if (b.stuck) attachBallToPaddle(b);
  }

  function updateBall(ball, ballIndex, dt) {
    if (ball.stuck) return;
    for (const br of ball.touching) if ((!bricks.includes(br) && !campaign?.enemies.includes(br)) || !circleRectHit(ball.x, ball.y, ball.r, br.x, br.y, br.w, br.h)) ball.touching.delete(br);
    ball.trail.push({ x: ball.x, y: ball.y, r: ball.r, t: .22 });
    if (ball.trail.length > 10) ball.trail.shift();

    const prevX = ball.x;
    const prevY = ball.y;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    if (ball.x - ball.r < 0) { ball.x = ball.r; ball.vx *= -1; }
    if (ball.x + ball.r > cw()) { ball.x = cw() - ball.r; ball.vx *= -1; }
    if (ball.y - ball.r < 0) { ball.y = ball.r; ball.vy = Math.abs(ball.vy); }
    if (ball.y - ball.r > ch() + 20) { balls.splice(ballIndex, 1); return; }

    const pr = { x: paddle.x - paddle.w / 2, y: paddle.y - paddle.h / 2, w: paddle.w, h: paddle.h };
    if (circleRectHit(ball.x, ball.y, ball.r, pr.x, pr.y, pr.w, pr.h) && ball.vy > 0) {
      if (stickyUntil > playNow()) { attachBallToPaddle(ball); sfx("paddle"); return; }
      const hit = clamp((ball.x - paddle.x) / (paddle.w / 2), -1, 1);
      const sp = Math.max(330 * physicsScale(ch()), Math.hypot(ball.vx, ball.vy));
      const angle = hit * (Math.PI * 0.39);
      ball.vx = Math.sin(angle) * sp;
      ball.vy = -Math.cos(angle) * sp;
      ball.y = pr.y - ball.r - 1;
      sfx("paddle");
    }

    if (campaign) for (const a of campaign.enemies) {
      if (a.hp <= 0 || ball.touching.has(a) || !circleRectHit(ball.x, ball.y, ball.r, a.x, a.y, a.w, a.h)) continue;
      ball.touching.add(a); campaign.hitActor(a, ball); reflectBall(ball, prevX, prevY, a); campaignEvents(); normalizeBallSpeed(ball); return;
    }
    for (let i = 0; i < bricks.length; i++) {
      const b = bricks[i];
      if (campaign && !campaign.solid(b)) continue;
      if (!circleRectHit(ball.x, ball.y, ball.r, b.x, b.y, b.w, b.h) || ball.touching.has(b)) continue;
      ball.touching.add(b);
      if (campaign) { const hit = campaign.hitBrick(b, ball.fire ? 2 : 1); if (!ball.fire || hit.forceBounce) reflectBall(ball, prevX, prevY, b); campaignEvents(); break; }
      if (!ball.fire) reflectBall(ball, prevX, prevY, b);
      b.hp -= ball.fire ? 2 : 1;
      b.pulse = 0;
      if (b.hp <= 0) breakBrick(i, ball);
      else { addScore(14, b.x + b.w / 2, b.y + b.h / 2, "Hit"); addParticles(ball.x, ball.y, b.color, 4, 80); sfx("brick"); }
      break;
    }

    normalizeBallSpeed(ball);
  }

  function updateDrops(dt) {
    const pr = { x: paddle.x - paddle.w / 2, y: paddle.y - paddle.h / 2, w: paddle.w, h: paddle.h };
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      d.y += d.vy * dt;
      d.spin += dt * 4;
      if (circleRectHit(d.x, d.y, d.r, pr.x, pr.y, pr.w, pr.h)) { drops.splice(i, 1); applyPowerUp(d.type); continue; }
      if (d.y - d.r > ch() + 40) drops.splice(i, 1);
    }
  }

  function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.t -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 240 * dt;
      if (p.t <= 0) particles.splice(i, 1);
    }
    for (const b of balls) for (const tr of b.trail) tr.t -= dt;
  }

  function updateToasts(dt) {
    for (let i = toasts.length - 1; i >= 0; i--) {
      toasts[i].t -= dt;
      if (toasts[i].t <= 0) toasts.splice(i, 1);
    }
  }

  // ----------------------------
  // Drawing
  // ----------------------------
  function draw() {
    const w = cw();
    const h = ch();
    ctx.clearRect(0, 0, w, h);

    ctx.save();
    if (!reducedMotion && shake > 0) ctx.translate(rand(-shake, shake), rand(-shake, shake));

    drawBackground(w, h);
    drawBricks();
    campaign?.draw(ctx, reducedMotion);
    drawDrops();
    drawPaddle();
    drawBalls();
    drawParticles();
    ctx.restore();

    if (paused || GG_PAUSED) drawPauseVeil(w, h);
  }

  function drawBackground(w, h) {
    if (prefs.scenery === "illustrated" && scenery.draw(ctx, w, h, reducedMotion ? null : playNow() / 1000)) return;
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#070b1d");
    g.addColorStop(.52, "#0d1736");
    g.addColorStop(1, "#050816");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const t = reducedMotion ? 0 : playNow() / 1000;
    ctx.save();
    ctx.globalAlpha = .28;
    for (let i = 0; i < 24; i++) {
      const x = (i * 137 + Math.sin(t * .2 + i) * 16) % (w + 120) - 60;
      const y = (i * 83) % Math.max(120, h * .58);
      const r = 1.2 + (i % 4) * .55;
      ctx.fillStyle = i % 3 ? "rgba(186,230,253,.85)" : "rgba(216,180,254,.85)";
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = .18;
    ctx.strokeStyle = "rgba(255,255,255,.12)";
    ctx.lineWidth = 1;
    const grid = 44;
    for (let x = -grid; x < w + grid; x += grid) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + h * .22, h); ctx.stroke(); }
    for (let y = 0; y < h; y += grid) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.restore();

    const glow = ctx.createRadialGradient(w * .5, h * .12, 0, w * .5, h * .12, Math.max(w, h) * .75);
    glow.addColorStop(0, "rgba(56,189,248,.16)");
    glow.addColorStop(.45, "rgba(167,139,250,.10)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
  }

  // Keep warm orange and gold exclusive to charges and caches on the canal.
  const prism = ["#21c8ff", "#4986ff", "#ee57b2", "#19d9af", "#bb65fa", "#33d782"];
  const tileColours = { heavy: "#9573ff", steel: "#96abc5", bonus: "#ffcb23", explode: "#ff681f", boss: "#cc4bf5" };
  function tileColour(row, col, columns, variant) {
    const band = Math.min(col, columns - col - 1);
    return prism[(band + row * 2 + variant) % prism.length];
  }

  function face(b, r) {
    const {x, y, w, h} = b;
    const tint = b.active ? "#158454" : b.color;
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, "#ecfcff");
    g.addColorStop(.13, tint);
    g.addColorStop(.68, tint);
    g.addColorStop(1, "#091237");
    ctx.shadowColor = tint;
    ctx.shadowBlur = h * .42;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = g; ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#091830"; ctx.lineWidth = 1; ctx.stroke();
    if (h < 6 || w < 9) return;
    const edge = Math.min(h * .22, w * .12);
    ctx.fillStyle = "rgba(255,255,255,.42)";
    ctx.beginPath();
    ctx.moveTo(x + edge, y + 1); ctx.lineTo(x + w - edge, y + 1);
    ctx.lineTo(x + w - edge * 2, y + edge); ctx.lineTo(x + edge * 2, y + edge);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(7,13,46,.32)";
    ctx.beginPath(); ctx.moveTo(x + w - 1, y + edge);
    ctx.lineTo(x + w - edge, y + h - 1); ctx.lineTo(x + edge, y + h - 1);
    ctx.lineTo(x + edge * 2, y + h - edge * 1.5);
    ctx.lineTo(x + w - edge * 2, y + h - edge * 1.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.23)";
    ctx.beginPath(); ctx.moveTo(x + edge, y + 1); ctx.lineTo(x + w * .42, y + 1);
    ctx.lineTo(x + w * .28, y + h - edge); ctx.lineTo(x + edge, y + h - edge);
    ctx.closePath(); ctx.fill();
    if (b.hp < b.maxHp && (b.type === "heavy" || b.type === "steel" || b.type === "boss")) {
      const cx = x + w * .37;
      ctx.beginPath(); ctx.moveTo(cx + edge, y + .5);
      ctx.lineTo(cx - edge, y + h * .58); ctx.lineTo(cx + edge, y + h * .48);
      ctx.lineTo(cx - edge, y + h - .5);
      ctx.lineJoin = "round"; ctx.lineWidth = 2.7; ctx.strokeStyle = "#261a54"; ctx.stroke();
      ctx.lineWidth = 1; ctx.strokeStyle = "#fff"; ctx.stroke();
    }
  }

  function drawBricks() {
    for (const b of bricks) {
      const r = Math.min(5, b.h * .24);
      ctx.save();
      face(b, r);
      const numbered = b.hp > 1 && b.h >= 14 && b.w >= 30;
      if (numbered) {
        const x = b.x + b.w - 10, y = b.y + b.h / 2;
        ctx.fillStyle = "rgba(0,0,0,.52)";
        ctx.beginPath(); ctx.roundRect(x - 7, y - 6, 14, 12, 6); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.9)";
        ctx.font = "900 10px system-ui";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(b.hp), x, y + .5);
      } else if (b.hp > 1) {
        ctx.fillStyle = "#fff";
        for (let i = 0; i < Math.min(5, b.hp); i++) ctx.fillRect(b.x + b.w - 5 - i * 4, b.y + b.h / 2 - 1, 2, 2);
      }
      if ((b.type === "explode" || b.type === "bonus") && b.h >= 7) {
        const charge = b.type === "explode", points = charge ? 4 : 5;
        const radius = Math.min(9, b.h * .42, b.w * .24);
        ctx.save();
        ctx.translate(b.x + b.w / 2, b.y + b.h / 2);
        ctx.beginPath();
        for (let i = 0; i < points * 2; i++) {
          const a = Math.PI * i / points;
          const length = i % 2 ? radius * (charge ? .4 : .52) : radius;
          ctx.lineTo(Math.sin(a) * length, -Math.cos(a) * length);
        }
        ctx.closePath();
        ctx.lineJoin = "round"; ctx.lineWidth = 1.4;
        ctx.strokeStyle = charge ? "#8e3006" : "#ffec83"; ctx.stroke();
        ctx.fillStyle = charge ? "#fff9da" : "#492805"; ctx.fill();
        ctx.restore();
      }
      if (["relay", "pod", "core", "generator"].includes(b.type)) {
        ctx.strokeStyle = b.active ? "#86efac" : b.color; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2, r); ctx.stroke();
        // Reserve the hit badge's lane, including on narrow portrait boards.
        const space = b.w - (numbered ? 18 : b.hp > 1 ? 11 : 0);
        const cx = b.x + space / 2, cy = b.y + b.h / 2;
        const size = Math.min(b.h * .28, space / (b.type === "pod" ? 4.5 : 3));
        ctx.fillStyle = "#f8fafc"; ctx.strokeStyle = "#f8fafc";
        if (b.type === "relay" && !b.active) { ctx.beginPath(); ctx.arc(cx, cy, size, 0, Math.PI * 2); ctx.stroke(); }
        else if (b.type === "relay") { ctx.beginPath(); ctx.moveTo(cx - size, cy); ctx.lineTo(cx, cy + size * .6); ctx.lineTo(cx + size, cy - size); ctx.stroke(); }
        else if (b.type === "pod") { ctx.beginPath(); ctx.arc(cx, cy, size, 0, Math.PI * 2); ctx.stroke(); ctx.fillRect(cx - size * 1.7, cy - 1, size * 3.4, 2); }
        else { ctx.beginPath(); ctx.moveTo(cx, cy - size); ctx.lineTo(cx + size, cy); ctx.lineTo(cx, cy + size); ctx.lineTo(cx - size, cy); ctx.closePath(); ctx.stroke(); }
      }
      ctx.restore();
    }
  }

  function drawPaddle() {
    const {x, y, w, h} = paddle;
    const jammed = campaign?.jam > 0;
    const a = jammed ? "#ffa51c" : "#38e6ff";
    const b = jammed ? "#ff5740" : "#fa8bff";
    ctx.save();
    ctx.translate(x, y);
    const spectrum = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
    spectrum.addColorStop(0, a); spectrum.addColorStop(.5, jammed ? "#ffcf4a" : "#9b8cff"); spectrum.addColorStop(1, b);
    const hull = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    hull.addColorStop(0, "#eafaff"); hull.addColorStop(.25, "#416290");
    hull.addColorStop(.5, "#0c1231"); hull.addColorStop(.87, "#172957"); hull.addColorStop(1, "#93b7dc");
    ctx.shadowColor = a; ctx.shadowBlur = 12;
    ctx.fillStyle = hull;
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h * .42); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = spectrum;
    ctx.beginPath(); ctx.roundRect(-w / 2 + 1, -h / 2, w - 2, h * .36, h / 5); ctx.fill();
    ctx.fillRect(-w * .32, h * .16, w * .64, 1.5);
    for (const side of [-1, 1]) {
      ctx.save(); ctx.scale(side, 1);
      ctx.fillStyle = side < 0 ? a : b;
      ctx.beginPath(); ctx.roundRect(w * .41, -h * .41, w * .08, h * .82, 2); ctx.fill();
      for (let i = 0; i < 3; i++) {
        const u = w * .39 - i * h * .32;
        ctx.beginPath(); ctx.moveTo(u, -h * .23); ctx.lineTo(u - h * .2, h * .28);
        ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 1.6; ctx.stroke();
      }
      ctx.restore();
    }
    // Bright central sight marks a straight return. The wings give steeper angles.
    ctx.beginPath(); ctx.moveTo(0, -h * .41); ctx.lineTo(h * .67, 0);
    ctx.lineTo(0, h * .38); ctx.lineTo(-h * .67, 0); ctx.closePath();
    ctx.fillStyle = "#ffffff"; ctx.fill(); ctx.strokeStyle = "#352473"; ctx.lineWidth = 1; ctx.stroke();
    if (stickyUntil > playNow()) {
      ctx.strokeStyle = "#ffda39"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6, h); ctx.stroke();
    }
    ctx.restore();
  }

  function drawBalls() {
    for (const ball of balls) {
      const {x, y, r, fire, trail} = ball;
      const rim = fire ? "#ff5230" : "#ad7aff";
      const light = fire ? "#ffe454" : "#8dedff";
      ctx.save();
      if (!reducedMotion && !ball.stuck) {
        ctx.lineCap = "round";
        for (let i = 0; i < trail.length; i++) {
          const pt = trail[i], next = trail[i + 1] || ball;
          if (pt.t <= 0) continue;
          const k = (i + 1) / trail.length;
          ctx.globalAlpha = k * .76;
          ctx.strokeStyle = k > .7 ? light : rim;
          ctx.lineWidth = r * k * 1.4;
          ctx.beginPath(); ctx.moveTo(pt.x, pt.y); ctx.lineTo(next.x, next.y); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      ctx.shadowColor = rim; ctx.shadowBlur = 12;
      ctx.fillStyle = "#16103d"; ctx.strokeStyle = rim; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, r + 1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.shadowBlur = 0;
      const core = ctx.createRadialGradient(x - r * .27, y - r * .32, 0, x, y, r);
      core.addColorStop(0, "#ffffff"); core.addColorStop(.54, fire ? "#fff9bd" : "#eefaff");
      core.addColorStop(.81, light); core.addColorStop(1, rim);
      ctx.fillStyle = core;
      ctx.beginPath(); ctx.arc(x, y, r * .84, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  function drawDrops() {
    for (const d of drops) {
      const c = d.type === "W" ? "#22c55e" : d.type === "S" ? "#38bdf8" : d.type === "L" ? "#facc15" : d.type === "M" ? "#a78bfa" : d.type === "F" ? "#fb7185" : "#fde68a";
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(Math.sin(d.spin) * .18);
      ctx.shadowColor = c;
      ctx.shadowBlur = 18;
      const g = ctx.createLinearGradient(-d.r, -d.r, d.r, d.r);
      g.addColorStop(0, "#fff");
      g.addColorStop(.38, c);
      g.addColorStop(1, "#111827");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.roundRect(-d.r * 1.25, -d.r, d.r * 2.5, d.r * 2, 9); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(0,0,0,.66)";
      ctx.font = `900 ${Math.max(9, d.r * .72)}px system-ui`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(POWER_LABELS[d.type] || d.type, 0, 1);
      ctx.restore();
    }
  }

  function drawParticles() {
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = clamp(p.t / .75, 0, 1);
      if (p.text) {
        ctx.fillStyle = p.color;
        ctx.font = "900 13px system-ui";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(p.text, p.x, p.y);
      } else {
        ctx.fillStyle = p.color;
        ctx.translate(p.x, p.y); ctx.rotate(reducedMotion ? 0 : p.vx * p.t * .06);
        ctx.beginPath(); ctx.moveTo(-p.r * 1.5, 0); ctx.lineTo(0, -p.r);
        ctx.lineTo(p.r * 1.5, 0); ctx.lineTo(0, p.r); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawPauseVeil(w, h) {
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,.20)";
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // ----------------------------
  // Boot
  // ----------------------------
  const controller = window.MovementPad?.({
    storageKey: "wga_brick_controller_v1",
    steer: "Move paddle",
    south: "Launch ball", west: "Launch left", east: "Launch right", north: "Toggle sound",
    instructions: "Tilt slightly for a fine adjustment or use the D-pad for full speed. Launch again after a sticky catch.",
    activePlay: isPlaying,
    selectable: () => !running && !GG_PAUSED,
    menu: () => !panel.hidden && !GG_PAUSED && !document.hidden ? panel : null,
    preferred: () => btnStart,
    allowed: button => !["btnSubmit", "btnRestart", "btnChat", "btnOverlay"].includes(button.id),
    back(_, key) { if (paused && (key === "start" || key === "east")) setPaused(false); },
    setPaused,
    move(x) { padAxis = x; },
    release() { padAxis = 0; },
    fire() {}, // Serving is edge-triggered, including after a lost ball.
    jump() { launchBall(0); },
    use() { launchBall(-.72); },
    dash() { launchBall(.72); },
    openMap() { btnSound.click(); }
  });
  loadMeta();
  resize();
  if (new URLSearchParams(location.search).get("resume") === "1" && progress.unlocked > 1 &&
      !progress.stars[progress.unlocked - 1] && selectMission(progress.unlocked - 1)) {
    // The standalone controls and mission HUD both change the phone canvas size at boot.
    window.addEventListener("load", () => requestAnimationFrame(() => {
      if (running || gameMode !== "campaign") return;
      resize();
      startGame();
    }), { once: true });
  } else resetGame();
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(queueResize).observe(canvas.parentElement);
  requestAnimationFrame(loop);
})();
