(() => {
  "use strict";

  const GAME_SLUG = "high-spead-racer";
  const canvas = document.getElementById("application-canvas");

  if (!canvas || typeof pc === "undefined") {
    const msg = document.createElement("div");
    msg.style.cssText = "position:fixed;inset:0;display:grid;place-items:center;background:#050816;color:white;font-family:system-ui;padding:24px;text-align:center;z-index:9999";
    msg.innerHTML = "<div><h2>High Speed Racer</h2><p>The race could not load. Check your connection and reload this tab.</p><button onclick=\"location.reload()\">Try again</button></div>";
    document.body.appendChild(msg);
    return;
  }

  const $ = (id) => document.getElementById(id);
  const ui = {
    score: $("scoreValue"),
    speed: $("speedValue"),
    distance: $("distanceValue"),
    nitroFill: $("nitroFill"),
    startOverlay: $("startOverlay"),
    gameOverOverlay: $("gameOverOverlay"),
    startBtn: $("startBtn"),
    restartBtn: $("restartBtn"),
    gameOverTitle: $("gameOverTitle"),
    finalStats: $("finalStats"),
    leftBtn: $("leftBtn"),
    rightBtn: $("rightBtn"),
    nitroBtn: $("nitroBtn")
  };

  function makeUi(id, css, html = "") {
    let el = $(id);
    if (!el) {
      el = document.createElement(id === "pauseBtn" || id === "muteBtn" ? "button" : "div");
      if (id === "pauseBtn" || id === "muteBtn") { el.type = "button"; el.setAttribute("aria-label", id === "pauseBtn" ? "Pause or resume race" : "Toggle audio"); }
      el.id = id;
      el.innerHTML = html;
      document.body.appendChild(el);
    }
    el.style.cssText = css;
    return el;
  }

  const countdownEl = makeUi(
    "countdownOverlay",
    "position:absolute;inset:0;display:none;place-items:center;z-index:4;pointer-events:none;color:white;font:900 82px/1 system-ui;text-shadow:0 0 30px #3be1ff,0 8px 32px rgba(0,0,0,.65);"
  );

  const levelOverlay = makeUi(
    "levelOverlay",
    "position:absolute;left:50%;top:18%;transform:translateX(-50%);z-index:4;display:none;width:min(88vw,460px);padding:14px 16px;border-radius:18px;background:rgba(8,14,28,.78);border:1px solid rgba(120,180,255,.28);box-shadow:0 12px 34px rgba(0,0,0,.35);backdrop-filter:blur(8px);font-family:system-ui;color:white;text-align:center;pointer-events:none;",
    `<div id="levelKicker" style="color:#77b8ff;text-transform:uppercase;font-size:11px;letter-spacing:.16em;font-weight:900">Level 1</div>
     <div id="levelTitle" style="font-size:24px;font-weight:900;margin:4px 0 2px">Coastal Sprint</div>
     <div id="levelText" style="font-size:13px;color:#d4e6ff">Warm up and dodge early traffic.</div>`
  );

  const pauseOverlay = makeUi(
    "pauseOverlay",
    "position:absolute;inset:0;display:none;place-items:center;z-index:5;background:rgba(5,8,22,.45);backdrop-filter:blur(6px);color:white;font-family:system-ui;text-align:center;padding:24px;",
    `<div style="width:min(92vw,420px);padding:24px;border-radius:24px;background:rgba(8,14,28,.9);border:1px solid rgba(120,180,255,.25);box-shadow:0 16px 40px rgba(0,0,0,.4)">
       <div style="color:#77b8ff;text-transform:uppercase;font-size:12px;letter-spacing:.14em;font-weight:900">Race Paused</div>
       <h2 style="margin:8px 0 10px;font-size:36px">High Speed Racer</h2>
       <p style="margin:0 0 16px;color:#d4e6ff">Press Start, P or Esc to resume.</p>
       <button class="padSetup" type="button">Set up controller</button>
       <button id="resumeBtn" style="border:0;border-radius:16px;padding:14px 18px;width:100%;font-size:16px;font-weight:900;color:white;background:linear-gradient(135deg,#28a8ff,#6d4dff);box-shadow:0 10px 24px rgba(70,110,255,.35)">Resume</button>
     </div>`
  );

  const pauseBtn = makeUi(
    "pauseBtn",
    "position:absolute;top:12px;right:12px;z-index:2;width:48px;height:48px;border-radius:16px;border:1px solid rgba(120,180,255,.25);background:rgba(8,14,28,.78);color:white;font:900 18px system-ui;display:grid;place-items:center;box-shadow:0 8px 22px rgba(0,0,0,.25);cursor:pointer;",
    "Ⅱ"
  );

  const muteBtn = makeUi(
    "muteBtn",
    "position:absolute;top:66px;right:12px;z-index:2;width:48px;height:48px;border-radius:16px;border:1px solid rgba(120,180,255,.25);background:rgba(8,14,28,.78);color:white;font:900 18px system-ui;display:grid;place-items:center;box-shadow:0 8px 22px rgba(0,0,0,.25);cursor:pointer;",
    "♪"
  );

  const toastEl = makeUi(
    "raceToast",
    "position:absolute;left:50%;top:28%;transform:translateX(-50%);z-index:3;display:none;padding:10px 14px;border-radius:999px;background:rgba(8,14,28,.78);border:1px solid rgba(120,180,255,.25);color:white;font:800 14px system-ui;text-shadow:0 1px 8px rgba(0,0,0,.5);pointer-events:none;"
  );

  function toast(text) {
    toastEl.textContent = text;
    toastEl.style.display = "block";
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => (toastEl.style.display = "none"), 1050);
  }

  function setOverlayState() {
    document.body.classList.toggle("is-playing", state.mode === "running" || state.mode === "countdown" || state.mode === "paused");
    document.body.classList.toggle("is-menu", state.mode === "menu");
  }

  function updatePremiumHud() {
    const levelLabel = $("premiumLevel");
    const progressFill = $("premiumProgressFill");
    const miniMapDots = document.querySelectorAll(".map-dot");
    if (levelLabel) levelLabel.textContent = state.city?"CITY RUN":stage() ? `STG ${state.level-firstTour+1}/${LEVELS.length-firstTour}` : state.careerJob ? `JOB ${career.JOBS.indexOf(state.careerJob)+1}/${career.JOBS.length}` : `LEVEL ${state.level + 1}/${firstTour}`;
    if (progressFill) {
      progressFill.style.width = `${Math.max(0, Math.min(100, (state.lapDistance / levelLapLength()) * 100))}%`;
    }
    miniMapDots.forEach((d,i)=>d.classList.toggle("active",i===(stage()?Math.floor((state.level-firstTour)*miniMapDots.length/(LEVELS.length-firstTour)):state.level)));
  }


  const quality = window.Racer3D.qualityFor();
  function graphicsError(message) {
    const panel = document.createElement("div"); panel.className = "render-error";
    panel.innerHTML = `<div><h2>High Speed Racer</h2><p>${message}</p><button type="button">Try again</button><a href="/play/${GAME_SLUG}">Game information</a></div>`;
    panel.querySelector("button").addEventListener("click", () => location.reload());
    document.body.appendChild(panel);
  }
  let app;
  try {
    app = new pc.Application(canvas, {
      mouse: new pc.Mouse(canvas), touch: new pc.TouchDevice(canvas), keyboard: new pc.Keyboard(window),
      graphicsDeviceOptions: { alpha: false, antialias: !quality.compact, powerPreference: "high-performance" }
    });
  } catch (error) {
    console.error("3D graphics unavailable", error);
    graphicsError("3D graphics could not start. Enable hardware acceleration or try another browser with WebGL 2 support.");
    return;
  }
  app.graphicsDevice.maxPixelRatio = Math.min(window.devicePixelRatio || 1, quality.pixelRatio);
  canvas.addEventListener("webglcontextlost", event => {
    event.preventDefault(); togglePause(true); graphicsError("The browser interrupted 3D graphics. Reload to return to the track. Your garage progress is saved.");
  });

  app.start();
  app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);
  app.setCanvasResolution(pc.RESOLUTION_AUTO);
  app.scene.gammaCorrection = pc.GAMMA_SRGB;
  app.scene.toneMapping = pc.TONEMAP_ACES;
  // The dedicated tab follows viewport, browser fullscreen and orientation changes.
  const gameWrap = document.getElementById("gameWrap");
  const resize = () => {
    const width = gameWrap?.clientWidth || window.innerWidth;
    const height = gameWrap?.clientHeight || window.innerHeight;
    if (width > 0 && height > 0) app.resizeCanvas(width, height);
  };
  window.addEventListener("resize", resize);
  window.addEventListener("orientationchange", resize);
  window.visualViewport?.addEventListener("resize", resize);
  if (gameWrap && typeof ResizeObserver !== "undefined") {
    const observer = new ResizeObserver(resize);
    observer.observe(gameWrap);
  }
  resize();

  const LEVELS = window.RacerRoutes.map(route => {
    const spec = { ...route };
    for (const field of ["sky","fog","road","shoulder","terrainA","terrainB"]) spec[field] = new pc.Color(...route[field]);
    return spec;
  });
  const citySpec=value=>{
    const city=window.CityRun?.lookup(value);
    return city?{...LEVELS[city.base],...(city.id==="sound"?{ground:"142538",skyHex:"0a1833",horizon:"425978"}:city.id==="forge"?{ground:"251e2a",skyHex:"1e172e",horizon:"9b453a"}:{}),city,title:city.title,targetDistance:city.targetDistance,mission:city.mission,accent:city.accent}:null;
  };
  const routeSelect = $("routeSelect");
  const firstTour=LEVELS.findIndex(r=>r.env==="tour");
  const number=i=>i<firstTour?i+1:i-firstTour+1;
  const routeIndex=value=>value==="campaign"?ladder.next(0):value==="tour"?ladder.next(firstTour):Number(value);
  function refreshRoutes(){
    const selected=routeSelect.value||"career";
    const options=(a,b)=>LEVELS.slice(a,b).map((r,k)=>{
      const i=a+k,medal=ladder.label(i),locked=!ladder.open(i);
      return `<option value="${i}"${locked?" disabled":""}>${k+1}. ${r.title}${locked?" · Locked":medal?" · "+medal:""}</option>`;
    }).join("");
    routeSelect.innerHTML='<option value="career">City of Legends · Chapter One</option>'+
      (window.CityRun?'<optgroup label="Veyra Bay · City runs">'+window.CityRun.courses.map(c=>'<option value="city-'+c.id+'">'+c.title+' · '+(c.targetDistance/1000).toFixed(1)+' km</option>').join('')+'</optgroup>':'')+
      '<option value="campaign">Classic · '+number(ladder.next(0))+'/12 · '+LEVELS[ladder.next(0)].title+'</option>'+
      '<option value="tour">World Tour · '+number(ladder.next(firstTour))+'/20 · '+LEVELS[ladder.next(firstTour)].title+'</option>'+
      '<optgroup label="Classic · three laps">'+options(0,firstTour)+'</optgroup><optgroup label="World Tour · single stage">'+options(firstTour)+'</optgroup>';
    routeSelect.value=selected;
    previewRoute();
  }
  function previewRoute(){
    const format=$("raceFormat");
    if(format){format.hidden=routeSelect.value==="career";format.style.display=format.hidden?"none":"";}
    const i=routeIndex(routeSelect.value),r=LEVELS[i];
    let copy="Save the family garage. Take on Ivo in the rain and earn your place on the starting grid.";
    if(r){
      const best=bestTime(r),laps=i<firstTour?3:1,n=number(i);
      const warning=n>=5?"Police pursuit · ":n>=3?"Police blocks · ":n>=2?"Barriers · ":"";
      copy=r.title+" · "+(r.targetDistance*laps/1000).toFixed(2)+" km · "+(laps===3?"3 laps":"sprint")+" · "+
        (Number.isFinite(best)?"Best "+(best/1000).toFixed(2)+"s · ":"")+warning+"Finish in the top 3. "+r.mission;
    }
    if(r&&["cut","long"].includes(format?.value)){
      const km=r.targetDistance*(i<firstTour?6:2)/1000;
      copy=r.title+" · "+km.toFixed(2)+" km · "+(format.value==="cut"?"Last out every 18s. Survive or finish first.":"Double distance. Finish in the top three.")+" Coins only · no podium changes.";
    }
    const city=citySpec(routeSelect.value);
    if(city){
      const standard=format.value==='standard',best=bestTime(city);
      copy=city.title+' · '+(city.targetDistance*(standard?1:2)/1000).toFixed(1)+' km · '+(format.value==='cut'?'Last out every 18s.':city.mission)+' '+(standard&&Number.isFinite(best)?'Best '+(best/1000).toFixed(2)+'s':'Police pursuit · Top 3');
    }
    $("routeBrief").textContent=copy;
  }
  $("raceFormat")?.addEventListener("change",previewRoute);
  routeSelect?.addEventListener("change",previewRoute);

  // ---------- garage, coins, unlocks and upgrades ----------
  const {GARAGE_CARS,PROFILE_KEY} = window.RacerCareer;
  let backing;
  try { backing=localStorage; } catch {}
  const ladder=window.RacerLeague.ladder(backing,LEVELS,firstTour);
  const careerStorage=window.RacerCareer.session(backing,()=>{
    const warning=$("saveWarning");
    if(warning) warning.hidden=false;
  });
  const profile=window.RacerCareer.garageSave(careerStorage);
  function saveProfile() {
    careerStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  }

  function getSelectedCar() {
    if (state?.careerJob) return GARAGE_CARS.find(c => c.id === (state.careerJob.loaner ? "porsche-911-gt2" : "veyra-starter"));
    return GARAGE_CARS.find((c) => c.id === profile.selectedCar) || GARAGE_CARS[0];
  }

  function selectedModelIndex() {
    const model = getSelectedCar().model;
    if (model === "mclaren") return 0;
    if (model === "challenger") return 1;
    if (model === "porsche") return 2;
    if (model === "audi") return 3;
    return 0;
  }

  function upgradeCost(type) {
    return 350 + (profile.upgrades[type] || 0) * 450;
  }

  function selectedCarStats() {
    const car = getSelectedCar();
    return {
      speed: car.speed + profile.upgrades.speed * 2,
      handling: car.handling + profile.upgrades.handling * 2 + (state.careerJob && career.data.driver?.identity === "precision" ? 1.5 : 0),
      nitro: car.nitro + profile.upgrades.nitro * 2 + (state.careerJob && career.data.driver?.identity === "bold" ? 1.5 : 0)
    };
  }

  function refreshGarageUi() {
    window.RacerShowroom?.update(profile);
    refreshCareerUi();
    const coinsEl = $("coinValue");
    const bestEl = $("bestScoreValue");
    if (coinsEl) coinsEl.textContent = Math.floor(profile.coins).toLocaleString();
    if (bestEl) bestEl.textContent = Math.floor(profile.bestScore).toLocaleString();

    const selected = getSelectedCar();
    const nameEl = $("selectedCarName");
    const statEl = $("selectedCarStats");
    if (nameEl) nameEl.textContent = selected.name;
    if (statEl) {
      const stats = selectedCarStats();
      statEl.textContent = `Speed +${stats.speed} • Handling +${stats.handling} • Nitro +${stats.nitro}`;
    }

    const list = $("garageCarList");
    if (list) {
      list.innerHTML = GARAGE_CARS.map((car) => {
        const owned = !!profile.owned[car.id];
        const selectedClass = car.id === profile.selectedCar ? " selected" : "";
        const lockedClass = owned ? "" : " locked";
        const priceText = owned ? (car.id === profile.selectedCar ? "Selected" : "Select") : `${car.price} coins`;
        return `
          <button class="garage-car${selectedClass}${lockedClass}" data-car="${car.id}">
            <span class="car-name">${car.name}</span>
            <span class="car-label">${car.label}</span>
            <span class="car-stats">SPD ${car.speed >= 0 ? "+" : ""}${car.speed} • HND ${car.handling >= 0 ? "+" : ""}${car.handling} • NTR +${car.nitro}</span>
            <span class="car-action">${priceText}</span>
          </button>
        `;
      }).join("");
    }

    ["speed", "handling", "nitro"].forEach((type) => {
      const lvl = profile.upgrades[type] || 0;
      const lvlEl = $(`${type}Level`);
      const costEl = $(`${type}Cost`);
      const btn = $(`${type}UpgradeBtn`);
      if (lvlEl) lvlEl.textContent = `${lvl}/5`;
      if (costEl) costEl.textContent = lvl >= 5 ? "MAX" : `${upgradeCost(type)} coins`;
      if (btn) btn.disabled = lvl >= 5 || profile.coins < upgradeCost(type);
    });
  }

  function selectOrBuyCar(carId) {
    const car = GARAGE_CARS.find((c) => c.id === carId);
    if (!car) return;
    if (profile.owned[car.id]) {
      profile.selectedCar = car.id;
      saveProfile();
      refreshGarageUi();
      refreshPlayerCarModel();
      toast(`${car.name} selected`);
      return;
    }
    if (!careerStorage.current()) return;
    if (profile.coins >= car.price) {
      profile.coins -= car.price;
      profile.owned[car.id] = true;
      profile.selectedCar = car.id;
      saveProfile();
      refreshGarageUi();
      refreshPlayerCarModel();
      if (careerStorage.current()) toast(`${car.name} unlocked`);
    } else {
      toast(`Need ${car.price - profile.coins} more coins`);
    }
  }

  function buyUpgrade(type) {
    if (!careerStorage.current()) return;
    const lvl = profile.upgrades[type] || 0;
    if (lvl >= 5) return;
    const cost = upgradeCost(type);
    if (profile.coins < cost) {
      toast(`Need ${cost - profile.coins} more coins`);
      return;
    }
    profile.coins -= cost;
    profile.upgrades[type] = lvl + 1;
    saveProfile();
    refreshGarageUi();
    if (careerStorage.current()) toast(`${type.toUpperCase()} upgraded`);
  }

  function refreshPlayerCarModel() {
    if (typeof playerCar === "undefined" || !playerCar) return;
    playerCar.exchange=null;
    if (playerCar.importedModel) {
      playerCar.importedModel.destroy();
      playerCar.importedModel = null;
    }
    playerCar.modelIndex = selectedModelIndex();
    playerCar.wheels = playerCar.fallbackWheels;
    playerCar.glbWheels = false;
    playerCar.fallbackMesh.enabled = true;
    applyImportedCarModel(playerCar);
  }

  const career = window.RacerCareer.create(careerStorage);
  career.settle(profile,saveProfile);
  let chosenJob = career.garageJob();
  const driving = window.RacerDriving;

  const state = {
    mode: "menu",
    elapsed: 0,
    level: 0,
    levelDistance: 0,
    levelBanner: 0,
    score: 0,
    distance: 0,
    lastPostedScore: 0,
    countdown: 0,
    trafficTimer: 0,
    pickupTimer: 0,
    hazardTimer: 0,
    difficultyTimer: 0,
    baseSpeed: LEVELS[0].baseSpeed,
    roadSpeed: LEVELS[0].baseSpeed,
    maxBaseSpeed: LEVELS[0].maxSpeed,
    laneIndex: 1,
    targetLaneIndex: 1,
    laneX: [-4.35, 0, 4.35],
    nitro: 100,
    nitroHeld: false,
    boostFactor: 1,
    cameraShake: 0,
    nearMissChain: 0,
    roadPhase: 0,
    finishedCampaign: false,
    racePosition: 1,
    previousRacePosition: 1,
    overtakes: 0,
    rivalsTotal: 7,
    totalLaps: 3,
    currentLap: 1,
    lapDistance: 0,
    checkpointIndex: 0,
    checkpointCount: 4,
    nextCheckpointDistance: 0,
    passedCheckpoints: 0,
    passedFinishLines: 0,
    checkpointCombo: 0
  };
  Object.assign(state, {careerJob:null, raceTime:0, boostSeconds:0, condition:100, impacts:0,
    impactFactor:1, impactVelocity:0, contactCooldown:0, brakeHeld:false, rivalsTotal:7});

  const trafficCars = [];
  const rivalCars = [];
  const pickups = [];
  const hazards = [];
  const roadSegments = [];
  const roadsideLights = [];
  const mountains = [];
  const particles = [];
  const scenery = [];
  const speedLines = [];
  const signs = [];
  const courseGates = [];

  const root = new pc.Entity("root");
  app.root.addChild(root);

  const camera = new pc.Entity("camera");
  camera.addComponent("camera", {
    clearColor: LEVELS[0].sky.clone(),
    fov: 58,
    nearClip: 0.1,
    farClip: 850
  });
  root.addChild(camera);

  const sun = new pc.Entity("sun");
  sun.addComponent("light", {
    type: "directional",
    color: new pc.Color(1, 0.96, 0.9),
    intensity: 1.35,
    castShadows: false
  });
  sun.setLocalEulerAngles(35, -35, 0);
  root.addChild(sun);

  const neon = new pc.Entity("neonFill");
  neon.addComponent("light", {
    type: "omni",
    color: new pc.Color(0.2, 0.45, 1),
    intensity: 0.9,
    range: 48
  });
  neon.setLocalPosition(0, 9, 7);
  root.addChild(neon);

  camera.camera.toneMapping = pc.TONEMAP_ACES;
  const presentation = window.Racer3D.create({ app, root, camera, pc, quality });
  const night = !app.graphicsDevice.isNull && window.RacerNight?.(pc, app, root, quality);
  let assetsPending = 5, assetFailures = 0;
  function assetReady(error) {
    if (error) assetFailures++;
    assetsPending = Math.max(0, assetsPending - 1);
    const status = $("loadingStatus");
    if (status) status.textContent = assetsPending ? "Preparing your car and track…" :
      assetFailures ? "Some visual details could not load. You can still race." : "Ready to race";
    if (ui.startBtn) ui.startBtn.disabled = assetsPending > 0;
  }
  // Gesture-unlocked music, layered engine samples, gear changes and effects.
  let audioStorage = null; try { audioStorage = localStorage; } catch {}
  const audio = window.RacerAudio.create({ window, getState: () => state,
    getRoute: () => {
      const route=LEVELS[state.level]||LEVELS[0];
      const choice=$("soundtrack")?.value;
      return {surface:route.surface,targetDistance:levelLapLength(),music:["pursuit","summit"].includes(choice)?choice:(window.BayScore?.select(state)?.key||route.music)};
    },
    getCar: () => getSelectedCar().id === "veyra-starter" ? "starter" : getSelectedCar().model, storage: audioStorage,
    onSettings: settings => {
      muteBtn.textContent = settings.muted ? "×" : "♪";
      muteBtn.setAttribute("aria-pressed", String(!settings.muted));
      const menu = $("menuAudioBtn");
      if (menu) { menu.textContent = settings.muted ? "Audio off" : "Audio on"; menu.setAttribute("aria-pressed", String(!settings.muted)); }
      for (const bus of ["music", "engine", "effects"]) {
        const slider = $(bus + "Volume"); if (slider) slider.value = String(Math.round(settings[bus] * 100));
      }
    }
  });
  muteBtn.addEventListener("click", () => { audio.ensure(); audio.toggleMute(); });
  for (const bus of ["music", "engine", "effects"]) $(bus + "Volume")?.addEventListener("input", event => audio.setVolume(bus, Number(event.target.value) / 100));
  window.addEventListener("pagehide", event => { if (event.persisted) audio.pause(); else audio.dispose(); });

  // ---------- textures/materials ----------
  function createTexture(width, height, painter) {
    const cvs = document.createElement("canvas");
    cvs.width = width;
    cvs.height = height;
    const ctx = cvs.getContext("2d");
    painter(ctx, width, height);
    const tex = new pc.Texture(app.graphicsDevice, {
      width,
      height,
      format: pc.PIXELFORMAT_R8_G8_B8_A8,
      autoMipmap: true
    });
    tex.minFilter = pc.FILTER_LINEAR_MIPMAP_LINEAR;
    tex.magFilter = pc.FILTER_LINEAR;
    tex.addressU = pc.ADDRESS_REPEAT;
    tex.addressV = pc.ADDRESS_REPEAT;
    tex.setSource(cvs);
    return tex;
  }

  const TEX = {
    asphalt: createTexture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#272b31";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 2200; i++) {
        const x = Math.random() * w, y = Math.random() * h, a = 0.05 + Math.random() * 0.18;
        const g = 40 + Math.random() * 55;
        ctx.fillStyle = `rgba(${g},${g},${g},${a})`;
        ctx.fillRect(x, y, 2 + Math.random() * 2, 2 + Math.random() * 2);
      }
      for (let i = 0; i < 70; i++) {
        ctx.strokeStyle = "rgba(255,255,255,0.03)";
        ctx.beginPath();
        ctx.moveTo(Math.random() * w, Math.random() * h);
        ctx.lineTo(Math.random() * w, Math.random() * h);
        ctx.stroke();
      }
    }),
    lane: createTexture(64, 256, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      ctx.fillRect(w * 0.36, 0, w * 0.28, h * 0.42);
      ctx.fillRect(w * 0.36, h * 0.58, w * 0.28, h * 0.42);
    }),
    metal: createTexture(128, 128, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#8891a6");
      g.addColorStop(0.5, "#535d72");
      g.addColorStop(1, "#a7afc0");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(255,255,255,0.15)";
      for (let i = 0; i < h; i += 16) {
        ctx.beginPath();
        ctx.moveTo(0, i + 0.5);
        ctx.lineTo(w, i + 0.5);
        ctx.stroke();
      }
    }),
    glass: createTexture(128, 128, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#11243f");
      g.addColorStop(0.4, "#1c5fbd");
      g.addColorStop(1, "#79c8ff");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(255,255,255,0.18)";
      ctx.fillRect(0, 0, w * 0.26, h);
    }),
    bark: createTexture(128, 256, (ctx, w, h) => {
      ctx.fillStyle = "#6a4527";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 80; i++) {
        ctx.strokeStyle = `rgba(40,20,8,${0.2 + Math.random() * 0.2})`;
        ctx.beginPath();
        const x = Math.random() * w;
        ctx.moveTo(x, 0);
        ctx.lineTo(x + Math.random() * 8 - 4, h);
        ctx.stroke();
      }
    }),
    leaves: createTexture(128, 128, (ctx, w, h) => {
      ctx.fillStyle = "#39b85d";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 120; i++) {
        ctx.fillStyle = `rgba(${20 + Math.random()*40},${120 + Math.random()*110},${40 + Math.random()*60},0.18)`;
        ctx.beginPath();
        ctx.arc(Math.random() * w, Math.random() * h, 3 + Math.random() * 9, 0, Math.PI * 2);
        ctx.fill();
      }
    }),
    sand: createTexture(128, 128, (ctx, w, h) => {
      ctx.fillStyle = "#c98f43";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 700; i++) {
        const c = 180 + Math.random() * 50;
        ctx.fillStyle = `rgba(${c},${c-40},${60},${0.15 + Math.random() * 0.18})`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
    }),
    rock: createTexture(128, 128, (ctx, w, h) => {
      ctx.fillStyle = "#6b6258";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 180; i++) {
        const c = 90 + Math.random() * 80;
        ctx.fillStyle = `rgba(${c},${c},${c},${0.12 + Math.random() * 0.24})`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 6, 6);
      }
    }),
    panel: createTexture(256, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#0b1022");
      g.addColorStop(1, "#1b1a48");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      for (let y = 12; y < h; y += 24) {
        for (let x = 12; x < w; x += 24) {
          const hue = ["#3be1ff", "#6d4dff", "#ff55d0"][Math.floor(Math.random() * 3)];
          ctx.fillStyle = hue;
          ctx.globalAlpha = 0.35 + Math.random() * 0.25;
          ctx.fillRect(x, y, 12 + Math.random() * 6, 10 + Math.random() * 6);
        }
      }
      ctx.globalAlpha = 1;
    }),
    glow: createTexture(128, 128, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w/2, h/2, 4, w/2, h/2, w/2);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.18, "rgba(100,225,255,0.9)");
      g.addColorStop(0.5, "rgba(60,160,255,0.35)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }),
    leafPalm: createTexture(128, 128, (ctx, w, h) => {
      ctx.clearRect(0,0,w,h);
      ctx.strokeStyle = "#2fdc78";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(w*0.1, h*0.8);
      ctx.quadraticCurveTo(w*0.35, h*0.4, w*0.9, h*0.1);
      ctx.stroke();
      ctx.lineWidth = 3;
      for (let i = 0; i < 7; i++) {
        const t = i / 6;
        const x = w*0.18 + t*w*0.62;
        const y = h*0.72 - t*h*0.52;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 18, y - 8);
        ctx.moveTo(x, y);
        ctx.lineTo(x + 14, y + 6);
        ctx.stroke();
      }
    })
  };

  function makeMaterial(opts = {}) {
    const m = new pc.StandardMaterial();
    if (opts.diffuse) m.diffuse = opts.diffuse.clone ? opts.diffuse.clone() : opts.diffuse;
    if (opts.emissive) {
      m.emissive = opts.emissive.clone ? opts.emissive.clone() : opts.emissive;
      m.emissiveIntensity = opts.emissiveIntensity ?? 1;
    }
    if (opts.diffuseMap) m.diffuseMap = opts.diffuseMap;
    if (opts.emissiveMap) m.emissiveMap = opts.emissiveMap;
    if (opts.opacityMap) m.opacityMap = opts.opacityMap;
    if (opts.opacity !== undefined) m.opacity = opts.opacity;
    if (opts.blendType !== undefined) m.blendType = opts.blendType;
    if (opts.cull !== undefined) m.cull = opts.cull;
    if (opts.useLighting === false) m.useLighting = false;
    if (opts.depthWrite === false) m.depthWrite = false;
    if (opts.tiling) {
      m.diffuseMapTiling = opts.tiling.clone ? opts.tiling.clone() : opts.tiling;
      m.emissiveMapTiling = opts.tiling.clone ? opts.tiling.clone() : opts.tiling;
      m.opacityMapTiling = opts.tiling.clone ? opts.tiling.clone() : opts.tiling;
    }
    m.metalness = opts.metalness ?? 0.25;
    m.shininess = opts.shininess ?? 70;
    m.update();
    return m;
  }

  const mat = {
    road: makeMaterial({ diffuse: LEVELS[0].road, diffuseMap: TEX.asphalt, tiling: new pc.Vec2(1, 8), shininess: 25 }),
    shoulder: makeMaterial({ diffuse: LEVELS[0].shoulder, diffuseMap: TEX.sand, tiling: new pc.Vec2(2, 8), shininess: 18 }),
    lane: makeMaterial({ diffuse: new pc.Color(1,1,1), diffuseMap: TEX.lane, emissive:new pc.Color(0.2,0.3,0.45), emissiveMap:TEX.lane, emissiveIntensity:0.35, tiling:new pc.Vec2(1, 8), shininess: 5 }),
    player: makeMaterial({ diffuse:new pc.Color(1,0.1,0.08), diffuseMap:TEX.metal, emissive:new pc.Color(0.36,0.04,0.04), emissiveIntensity:0.5 }),
    playerTrim: makeMaterial({ diffuse:new pc.Color(0.05,0.08,0.1), diffuseMap:TEX.metal, emissive:new pc.Color(0.08,0.42,1), emissiveIntensity:0.6 }),
    windshield: makeMaterial({ diffuse:new pc.Color(0.04,0.08,0.12), diffuseMap:TEX.glass, emissive:new pc.Color(0.12,0.48,1), emissiveIntensity:1.0, shininess: 85 }),
    wheel: makeMaterial({ diffuse:new pc.Color(0.05,0.05,0.06), diffuseMap:TEX.rock, shininess: 10 }),
    blue: makeMaterial({ diffuse:new pc.Color(0.18,0.45,1), diffuseMap:TEX.metal }),
    green: makeMaterial({ diffuse:new pc.Color(0.1,0.9,0.35), diffuseMap:TEX.metal }),
    yellow: makeMaterial({ diffuse:new pc.Color(1,0.83,0.12), diffuseMap:TEX.metal }),
    purple: makeMaterial({ diffuse:new pc.Color(0.63,0.25,1), diffuseMap:TEX.metal }),
    orange: makeMaterial({ diffuse:new pc.Color(1,0.46,0.12), diffuseMap:TEX.metal }),
    building: makeMaterial({ diffuse:new pc.Color(0.1,0.12,0.2), diffuseMap:TEX.panel, emissive:new pc.Color(0.1,0.14,0.3), emissiveMap:TEX.panel, emissiveIntensity:0.8, shininess: 40 }),
    bark: makeMaterial({ diffuse:new pc.Color(0.46,0.3,0.17), diffuseMap:TEX.bark, shininess: 8 }),
    leaves: makeMaterial({ diffuse:new pc.Color(0.18,0.65,0.22), diffuseMap:TEX.leaves, shininess: 8 }),
    nitro: makeMaterial({ diffuse:new pc.Color(0.08,0.9,1), emissive:new pc.Color(0.08,1,1), emissiveMap:TEX.glow, opacityMap:TEX.glow, opacity:0.92, blendType: pc.BLEND_ADDITIVE, cull: pc.CULLFACE_NONE, depthWrite:false, useLighting:false, shininess:1 }),
    danger: makeMaterial({ diffuse:new pc.Color(1,0.1,0.12), diffuseMap:TEX.panel, emissive:new pc.Color(1,0.08,0.05), emissiveIntensity:1.0 }),
    coin: makeMaterial({ diffuse:new pc.Color(0.15,0.8,1), diffuseMap:TEX.glow, emissive:new pc.Color(0.2,0.9,1), emissiveIntensity:1.5 }),
    mountainA: makeMaterial({ diffuse:LEVELS[0].terrainA, diffuseMap:TEX.rock, tiling:new pc.Vec2(2,2), shininess: 12 }),
    mountainB: makeMaterial({ diffuse:LEVELS[0].terrainB, diffuseMap:TEX.rock, tiling:new pc.Vec2(2,2), shininess: 12 }),
    sign: makeMaterial({ diffuse:new pc.Color(0.22,0.22,0.26), diffuseMap:TEX.panel, emissive:new pc.Color(0.18,0.6,0.9), emissiveIntensity:0.6 }),
    palmLeaf: makeMaterial({ diffuse:new pc.Color(0.2,0.8,0.35), diffuseMap:TEX.leafPalm, opacityMap:TEX.leafPalm, opacity:0.98, cull: pc.CULLFACE_NONE, depthWrite:true, useLighting:true, shininess: 5 })
  };
  const trafficMats = [mat.yellow, mat.blue, mat.green, mat.purple, mat.orange];

  // ---------- imported GLB car models ----------
  // These are real local GLB files inside assets/models/. The game still keeps
  // the old procedural car meshes as a fallback while the GLB files load.
  const MODEL_URLS = {
    player: "assets/models/neon/apex_red.glb",
    playerVariants: [
      "assets/models/neon/apex_red.glb",
      "assets/models/neon/muscle_gold.glb",
      "assets/models/neon/gt_silver.glb",
      "assets/models/neon/coupe_blue.glb"
    ],
    traffic: [
      "assets/models/neon/apex_red.glb",
      "assets/models/neon/muscle_gold.glb",
      "assets/models/neon/gt_silver.glb",
      "assets/models/neon/coupe_blue.glb"
    ]
  };
  const BUILDING_MODEL_URLS = [
    "assets/models/neon/skyline_cyan.glb",
    "assets/models/neon/skyline_magenta.glb"
  ];

  const importedSceneryModels = {
    buildings: []
  };


  const importedModels = {
    player: null,
    playerVariants: [],
    traffic: []
  };

  const modelCars = {
    player: new Set(),
    traffic: new Set()
  };

  function instantiateGlb(asset) {
    if (!asset || !asset.resource) return null;
    try {
      if (asset.resource.instantiateRenderEntity) return asset.resource.instantiateRenderEntity();
      if (asset.resource.instantiateModelEntity) return asset.resource.instantiateModelEntity();
    } catch (err) {
      console.warn("GLB instantiate failed", err);
    }
    return null;
  }

  function applyImportedCarModel(car) {
    if (!car || car.importedModel) return false;
    const hero = state.careerJob?.id==="first-green" &&
      (car.modelType==="player" ? importedModels.astrion : car.isRival && importedModels.vantera);
    const asset = hero || (car.modelType === "player"
      ? (car.modelIndex >= 0 ? importedModels.playerVariants[car.modelIndex] : importedModels.player)
      : importedModels.traffic[car.modelIndex % importedModels.traffic.length]);

    const model = instantiateGlb(asset);
    if (!model) return false;

    car.stopLamp=null;
    model.name = car.modelType === "player" ? "importedPlayerCarGLB" : "importedTrafficCarGLB";
    car.addChild(model);
    model.setLocalPosition(0, 0, 0);
    model.setLocalEulerAngles(0, 0, 0);
    model.setLocalScale(1, 1, 1);

    model.forEach((node) => {
      if (!node.render || !node.render.meshInstances) return;
      node.render.meshInstances.forEach((mi) => {
        if (!mi.material) return;
        if(hero && car.modelType==="player" && mi.material.name==="Stop lamp"){
          const stop=mi.material.clone();
          car.stopLamp=mi.material=stop;
          model.once("destroy",()=>stop.destroy());
        }
        if (car.modelType === "player" && getSelectedCar().id === "veyra-starter" && mi.material.name === "Ceramic metallic paint") {
          const worn = mi.material.clone();
          worn.name = mi.material.name;
          const color = {ember:hero?[.78,.32,.15]:[.94,.035,.11],ocean:[.025,.63,.75],graphite:[.28,.32,.39]}[career.data.driver?.look || "ember"];
          worn.diffuse.set(...color); worn.metalness = .54; worn.gloss = .93;
          worn.useMetalness=true; worn.clearCoat=.52; worn.clearCoatGloss=.92;
          mi.material = worn;
          model.once("destroy", () => worn.destroy());
        }
        if (night && ["Ceramic metallic paint","Midnight glass","Forged alloy"].includes(mi.material.name)) {
          if(car.modelType==="player" && !mi.material.racerFinish){
            night.finish(mi.material);
            mi.material.racerFinish=true;
          }
          mi.material.useSkybox=false;
          mi.material.sphereMap=night.paint;
          mi.material.reflectivity=mi.material.name==="Midnight glass" ? (hero ? .19 : .85) : .64;
        }
        mi.material.cull = pc.CULLFACE_NONE;
        mi.material.depthWrite = true;
        if(window.BayStreet&&car.modelType==="player"&&mi.material.name==="Midnight glass"){
          const pane=mi.material.clone();
          mi.material=pane;pane.name="Midnight glass";
          pane.opacity=hero?.12:.21;pane.blendType=pc.BLEND_NORMAL;pane.depthWrite=false;
          pane.cull=pc.CULLFACE_BACK;pane.reflectivity=.65;pane.fresnelModel=pc.FRESNEL_SCHLICK;
          pane.useMetalness=false;pane.specular.set(.22,.26,.3);pane.gloss=.96;
          pane.clearCoat=.42;pane.clearCoatGloss=.94;pane.opacityFadesSpecular=false;
          model.once("destroy",()=>pane.destroy());
        }else if(hero && car.modelType==="player" && mi.material.name==="Midnight glass"){
          mi.material.opacity=.16;
          mi.material.blendType=pc.BLEND_NORMAL;
          mi.material.depthWrite=false;
          mi.material.cull=pc.CULLFACE_BACK;
        }
        mi.material.update();
      });
    });

    car.importedModel = model;
    const wheels = [];
    model.forEach(node => { if (/^Wheel_[FR][LR]$/.test(node.name)) wheels.push(node); });
    car.wheels = wheels.length ? wheels : (car.fallbackWheels || car.wheels);
    car.glbWheels = wheels.length > 0;
    // The new glass cockpit contains its own geometry; legacy driver billboards
    // stay available only when the fallback car is visible.
    if (car.driverSprite) car.driverSprite.enabled = false;
    if (car.fallbackMesh) car.fallbackMesh.enabled = false;
    return true;
  }

  function registerCarForModel(car, type, modelIndex = 0) {
    car.modelType = type;
    car.modelIndex = modelIndex;
    car.importedModel = null;
    modelCars[type].add(car);
    car.once("destroy", () => modelCars[type].delete(car));
    presentation.attachCar(car);
    applyImportedCarModel(car);
  }

  function fitStoryModel(car) {
    car.importedModel?.destroy();
    car.importedModel=null;
    car.stopLamp=null;
    car.wheels=car.fallbackWheels;
    car.fallbackMesh.enabled=true;
    applyImportedCarModel(car);
  }
  const sectors=[[0,"Underpass"],[300,"Neon District"],[650,"Financial District"],[1000,"Skyway"],[1350,"Marina"],[1650,"Finish"]];
  const gates=new Map();
  function updateGates(){
    for(const [at,gate] of gates){
      const z=driving.visibleZ(at,state.levelDistance);
      gate.enabled=state.careerJob?.id==="first-green" && z>-175 && z<24;
      if(!gate.enabled) continue;
      gate.setLocalPosition(roadCenterAt(z),0,z);
      gate.setLocalEulerAngles(0,trackCurveAt(z),0);
    }
  }
  function loadStoryCars(){
    sectors.forEach(([at],i)=>{
      if(gates.has(at))return;
      const gate=new pc.Entity("Course "+at);
      root.addChild(gate);
      gates.set(at,gate);
      app.assets.loadFromUrl("assets/bayline/gate"+i+".glb","container",(err,asset)=>{
        if(err){gate.destroy();gates.delete(at);return;}
        gate.addChild(instantiateGlb(asset));
      });
    });
    for(const id of ["astrion","vantera"]){
      if(id in importedModels) continue;
      importedModels[id]=null;
      app.assets.loadFromUrl("assets/bayline/"+id+".glb?v=5","container",(err,asset)=>{
        if(err){delete importedModels[id];return;}
        importedModels[id]=asset;
        if(state.careerJob?.id!=="first-green")return;
        if(id==="astrion") fitStoryModel(playerCar);
        else rivalCars.forEach(fitStoryModel);
      });
    }
  }
  function loadGlbCarModels() {
    if(window.Touring){assetsPending++;Touring.load(app,assetReady)}
    MODEL_URLS.playerVariants.forEach((url, index) => {
      app.assets.loadFromUrl(url + "?v=neon3", "container", (error, asset) => {
        assetReady(error);
        if (error) { console.warn("Vehicle detail unavailable", url, error); return; }
        importedModels.playerVariants[index] = asset;
        importedModels.traffic[index] = asset;
        if (index === 0) importedModels.player = asset;
        modelCars.player.forEach(applyImportedCarModel);
        modelCars.traffic.forEach(applyImportedCarModel);
      });
    });
  }


  function applyLevelTheme(levelIndex) {
    const spec = LEVELS[levelIndex] || LEVELS[0];
    app.scene.fog.type = pc.FOG_LINEAR;
    app.scene.fogColor = spec.fog.clone();
    app.scene.fogStart = 95;
    app.scene.fogEnd = 370;
    camera.camera.clearColor = spec.sky.clone();
    if (["coast", "metro", "final"].includes(spec.env)) {
      app.scene.fogColor = new pc.Color(.025,.045,.10);
      camera.camera.clearColor = new pc.Color(.008,.016,.04);
    }
    presentation.theme(road()?"tour":spec.env);
    if (night) night.theme(road()?"tour":spec.env, window.RacerCityArt?.supports(spec.landmark));
    mountains.forEach(m => { m.enabled = !["metro","final","harbour","oldtown","industrial","tunnel","airport","skyway"].includes(spec.env); });
    const seenMaterials = new Set();
    for (const segment of CONTINUOUS_ROAD.instances) segment.forEach(node => {
      for (const mesh of node.render?.meshInstances || []) {
        const material = mesh.material;
        if (material?.name === "Wet graphite asphalt" && !seenMaterials.has(material)) {
          material.diffuse.copy(spec.road); material.update(); seenMaterials.add(material);
        }
      }
    });
    neon.light.color = spec.env === "metro" || spec.env === "final" ? new pc.Color(0.42,0.2,1) : new pc.Color(0.2,0.45,1);

    mat.road.diffuse = spec.road.clone();
    mat.road.update();
    mat.shoulder.diffuse = spec.shoulder.clone();
    mat.shoulder.diffuseMap = spec.env === "desert" ? TEX.sand : (spec.env === "metro" || spec.env === "final" ? TEX.panel : TEX.leaves);
    mat.shoulder.update();
    mat.mountainA.diffuse = spec.terrainA.clone();
    mat.mountainA.update();
    mat.mountainB.diffuse = spec.terrainB.clone();
    mat.mountainB.update();

    const touring=!!road();
    if(world)world.theme(road(),state.careerJob?.id==="first-green"?{camera,quality,vehicles:()=>[...rivalCars,...trafficCars]}:null);
    for(const e of [...CONTINUOUS_ROAD.instances,...roadsideLights,...signs])e.enabled=!touring;
    roadSegments.forEach(e=>e.enabled=!touring&&!CONTINUOUS_ROAD.loaded);
    floor.enabled=!touring&&!CONTINUOUS_ROAD.loaded;
    app.scene.fog.start=95;app.scene.fog.end=370;app.scene.fog.color=app.scene.fogColor;
    if(touring){
      camera.camera.clearColor=spec.sky.clone();
      destroyScenery();mountains.forEach(e=>e.enabled=false);
      app.scene.fogStart=56;app.scene.fogEnd=245;app.scene.fog.color=spec.fog.clone();app.scene.fog.start=56;app.scene.fog.end=245;
    }else rebuildScenery(spec.env);
    audio.startMusic(levelIndex);
  }


  // ---------- PNG sprite billboards/effects ----------
  const SPRITE_URLS = {
    glow: "assets/sprites/effect_glow_cyan.png",
    nitro: "assets/sprites/effect_nitro_flame.png",
    speed: "assets/sprites/effect_speed_line.png",
    pickup: "assets/sprites/effect_pickup_ring.png",
    signRace: "assets/sprites/billboard_race.png",
    signNitro: "assets/sprites/billboard_nitro.png",
    signBoost: "assets/sprites/billboard_boost.png",
    driverPlayer0: "assets/sprites/driver_player_0.png",
    driverPlayer1: "assets/sprites/driver_player_1.png",
    driverPlayer2: "assets/sprites/driver_player_2.png",
    driverPlayer3: "assets/sprites/driver_player_3.png",
    driverTraffic0: "assets/sprites/driver_traffic_0.png",
    driverTraffic1: "assets/sprites/driver_traffic_1.png",
    driverTraffic2: "assets/sprites/driver_traffic_2.png",
    driverTraffic3: "assets/sprites/driver_traffic_3.png"
  };

  const spriteTextures = {};
  const spriteMaterialCache = {};
  const spriteTargets = [];

  function createSpriteMaterial(texture, additive = false) {
    const m = new pc.StandardMaterial();
    m.diffuse = new pc.Color(1, 1, 1);
    m.emissive = new pc.Color(1, 1, 1);
    m.emissiveIntensity = additive ? 1.8 : 0.45;
    m.useLighting = false;
    m.cull = pc.CULLFACE_NONE;
    m.depthWrite = !additive;
    m.opacity = 1;
    m.blendType = additive ? pc.BLEND_ADDITIVE : pc.BLEND_NORMAL;
    m.diffuseMap = texture;
    m.emissiveMap = texture;
    m.opacityMap = texture;
    m.update();
    return m;
  }

  function getSpriteMaterial(key, additive = false) {
    const cacheKey = `${key}|${additive ? "a" : "n"}`;
    if (!spriteTextures[key]) return null;
    if (!spriteMaterialCache[cacheKey]) {
      spriteMaterialCache[cacheKey] = createSpriteMaterial(spriteTextures[key], additive);
    }
    return spriteMaterialCache[cacheKey];
  }

  function applySpriteTarget(entity) {
    if (!entity || !entity.render || !entity.spriteKey) return;
    const m = getSpriteMaterial(entity.spriteKey, !!entity.spriteAdditive);
    if (m) entity.render.material = m;
  }

  function registerSpriteTarget(entity, key, additive = false) {
    if (!entity) return entity;
    entity.spriteKey = key;
    entity.spriteAdditive = additive;
    if (!spriteTextures[key]) {
      spriteTargets.push(entity);
      entity.once("destroy", () => { const i = spriteTargets.indexOf(entity); if (i >= 0) spriteTargets.splice(i, 1); });
    }
    applySpriteTarget(entity);
    return entity;
  }

  function loadSpriteAssets() {
    Object.entries(SPRITE_URLS).forEach(([key, url]) => {
      try {
        app.assets.loadFromUrl(url, "texture", (err, asset) => {
          if (err) {
            console.warn("Could not load sprite texture:", url, err);
            return;
          }
          spriteTextures[key] = asset.resource || asset;
          spriteTargets.forEach((entity) => {
            if (entity.spriteKey === key) applySpriteTarget(entity);
          });
        });
      } catch (err) {
        console.warn("Sprite request failed:", url, err);
      }
    });
  }





  function loadRoadsideBuildingModels() {
    const load = (url, onDone) => {
      try {
        app.assets.loadFromUrl(url, "container", (err, asset) => {
          if (err) {
            console.warn("Could not load roadside building GLB:", url, err);
            return;
          }
          onDone(asset);
        });
      } catch (err) {
        console.warn("Roadside building GLB request failed:", url, err);
      }
    };

    BUILDING_MODEL_URLS.forEach((url, index) => {
      load(url, (asset) => {
        importedSceneryModels.buildings[index] = asset;
        console.log("Roadside building GLB loaded:", url);
        refreshRoadsideBuildings();

        // If scenery already exists, rebuild it once so the current level
        // immediately uses the real building models instead of waiting for
        // the next level/theme change.
        const spec = LEVELS[state.level] || LEVELS[0];
        if (scenery.length) {
          if(!road())rebuildScenery(spec.env);
        }
      });
    });
  }


  // ---------- continuous GLB road track ----------
  // Real road model generated as: assets/models/continuous_road_track.glb
  // It contains a long road mesh with lane markings, shoulders, rails,
  // corner chevrons, bends and crests. The old procedural road remains as
  // fallback until this GLB finishes loading.
  const CONTINUOUS_ROAD = {
    url: "assets/models/neon/neon_highway_128.glb",
    asset: null,
    instances: [],
    length: 128,
    loaded: false,
    instanceCount: 5,
    startZ: 44
  };



  function instantiateContinuousRoadSegment(index) {
    if (!CONTINUOUS_ROAD.asset || !CONTINUOUS_ROAD.asset.resource) return null;
    let e = null;
    try {
      if (CONTINUOUS_ROAD.asset.resource.instantiateRenderEntity) {
        e = CONTINUOUS_ROAD.asset.resource.instantiateRenderEntity();
      } else if (CONTINUOUS_ROAD.asset.resource.instantiateModelEntity) {
        e = CONTINUOUS_ROAD.asset.resource.instantiateModelEntity();
      }
    } catch (err) {
      console.warn("continuous road instantiate failed", err);
    }
    if (!e) return null;

    e.name = `continuousRoadTrack_${index}`;
    root.addChild(e);
    e.setLocalScale(1, 1, 1);
    e.setLocalPosition(0, 0.02, CONTINUOUS_ROAD.startZ - index * CONTINUOUS_ROAD.length);
    e.setLocalEulerAngles(0, 0, 0);

    if (night) night.road(e);
    // Make imported road materials visible from above and below.
    e.forEach((node) => {
      if (!node.render || !node.render.meshInstances) return;
      node.render.meshInstances.forEach((mi) => {
        if (!mi.material) return;
        mi.material.cull = pc.CULLFACE_NONE;
        mi.material.depthWrite = true;

        mi.material.useLighting = true;
        mi.material.update();
      });
    });

    return e;
  }

  function loadContinuousRoadTrack() {
    try {
      app.assets.loadFromUrl(CONTINUOUS_ROAD.url, "container", (err, asset) => {
        assetReady(err);
        if (err) {
          console.warn("Could not load continuous road GLB:", CONTINUOUS_ROAD.url, err);
          CONTINUOUS_ROAD.instances.forEach(seg=>seg.enabled=!road());
          roadSegments.forEach((seg) => (seg.enabled = !road()));
          floor.enabled = true;
          toast("Track details unavailable. The race is still playable.");
          return;
        }

        CONTINUOUS_ROAD.asset = asset;
        CONTINUOUS_ROAD.instances = Array.from(
          { length: CONTINUOUS_ROAD.instanceCount },
          (_, i) => instantiateContinuousRoadSegment(i)
        ).filter(Boolean);

        if (CONTINUOUS_ROAD.instances.length) {
          CONTINUOUS_ROAD.loaded = true;

          // Keep the procedural road available as a safety fallback for one moment.
          // The imported GLB road is positioned slightly above it and should be visible.
          CONTINUOUS_ROAD.instances.forEach(seg=>seg.enabled=!road());
          roadSegments.forEach((seg) => (seg.enabled = !road()));
          floor.enabled = false;

          setTimeout(() => {
            if (CONTINUOUS_ROAD.loaded && CONTINUOUS_ROAD.instances.some((seg) => seg && seg.enabled)) {
              roadSegments.forEach((seg) => (seg.enabled = false));
            }
          }, 1400);

          console.log("Uploaded road model loaded:", CONTINUOUS_ROAD.url, CONTINUOUS_ROAD.instances.length, "segments");

        }
      });
    } catch (err) {
      console.warn("continuous road request failed", err);
    }
  }

  function updateContinuousRoadTrack(dt) {
    if (!CONTINUOUS_ROAD.loaded || !CONTINUOUS_ROAD.instances.length) return;

    const recycleDistance = CONTINUOUS_ROAD.length * CONTINUOUS_ROAD.instances.length;

    CONTINUOUS_ROAD.instances.forEach((seg) => {
      const p = seg.getLocalPosition();
      p.z += state.roadSpeed * dt;
      if (p.z > CONTINUOUS_ROAD.startZ + CONTINUOUS_ROAD.length) {
        p.z -= recycleDistance;
      }
      seg.setLocalPosition(p);
    });
  }


  // ---------- entity builders ----------
  function makeBox(parent, name, scale, pos, material) {
    const e = new pc.Entity(name || "box");
    e.addComponent("render", { type: "box", material });
    e.setLocalScale(scale.x, scale.y, scale.z);
    e.setLocalPosition(pos.x, pos.y, pos.z);
    parent.addChild(e);
    return e;
  }

  function makeCylinder(parent, name, scale, pos, material) {
    const e = new pc.Entity(name || "cylinder");
    e.addComponent("render", { type: "cylinder", material });
    e.setLocalScale(scale.x, scale.y, scale.z);
    e.setLocalPosition(pos.x, pos.y, pos.z);
    parent.addChild(e);
    return e;
  }

  function makeSphere(parent, name, scale, pos, material) {
    const e = new pc.Entity(name || "sphere");
    e.addComponent("render", { type: "sphere", material });
    e.setLocalScale(scale.x, scale.y, scale.z);
    e.setLocalPosition(pos.x, pos.y, pos.z);
    parent.addChild(e);
    return e;
  }

  function makeCone(parent, name, scale, pos, material) {
    const e = new pc.Entity(name || "cone");
    e.addComponent("render", { type: "cone", material });
    e.setLocalScale(scale.x, scale.y, scale.z);
    e.setLocalPosition(pos.x, pos.y, pos.z);
    parent.addChild(e);
    return e;
  }

  function makePlane(parent, name, scale, pos, material) {
    const e = new pc.Entity(name || "plane");
    e.addComponent("render", { type: "plane", material });
    e.setLocalScale(scale.x, scale.y, scale.z);
    e.setLocalPosition(pos.x, pos.y, pos.z);
    parent.addChild(e);
    return e;
  }

  function roadCenterAt(z) {
    const r=road();
    return r ? tour.line(r,state.roadS+8-z)-tour.line(r,state.roadS) : 0;
  }

  function trackCurveAt(z = 0) {
    const r=road();
    return r ? -Math.atan(tour.slope(r,state.roadS+8-z))*180/Math.PI : 0;
  }

  function trackBankAt(z = 0) {
    return -trackCurveAt(z) * 0.32;
  }

  function trackCrestAt(z = 0) {
    // Both road meshes use a level driving surface.
    return 0;
  }

  function laneWorldX(lane, z) {
    return roadCenterAt(z) + state.laneX[lane];
  }

  const floor = makeBox(root, "floor", new pc.Vec3(240, 0.2, 540), new pc.Vec3(0, -0.55, -100), makeMaterial({ diffuse:new pc.Color(0.05,0.08,0.08) }));


  function tuneImportedSceneryMaterials(model) {
    if (!model || !model.forEach) return;
    model.forEach((node) => {
      if (!node.render || !node.render.meshInstances) return;
      node.render.meshInstances.forEach((mi) => {
        if (!mi.material) return;
        mi.material.cull = pc.CULLFACE_NONE;
        mi.material.depthWrite = true;

        mi.material.useLighting = true;
        mi.material.update();
      });
    });
  }

  function buildPremiumBuildingFallback() {
    // Visible, detailed fallback while GLBs are loading.
    // It is marked as sceneryKind="building" so refreshRoadsideBuildings()
    // can replace it once the imported GLBs are ready.
    const e = new pc.Entity("roadsideBuildingFallback");
    root.addChild(e);

    const floors = 4 + Math.floor(Math.random() * 5);
    const width = 3.8 + Math.random() * 2.4;
    const depth = 2.8 + Math.random() * 2.0;
    const height = floors * 1.45;

    makeBox(e, "mainTower", new pc.Vec3(width, height, depth), new pc.Vec3(0, height * 0.5, 0), mat.building);
    makeBox(e, "roofTrim", new pc.Vec3(width + 0.35, 0.18, depth + 0.35), new pc.Vec3(0, height + 0.12, 0), mat.sign);
    makeBox(e, "sideTrimL", new pc.Vec3(0.16, height * 0.92, depth + 0.14), new pc.Vec3(-width * 0.52, height * 0.5, 0), mat.sign);
    makeBox(e, "sideTrimR", new pc.Vec3(0.16, height * 0.92, depth + 0.14), new pc.Vec3(width * 0.52, height * 0.5, 0), mat.sign);

    for (let row = 0; row < floors; row++) {
      const y = 0.95 + row * 1.35;
      for (let col = -1; col <= 1; col++) {
        const x = col * (width * 0.24);
        const w = makePlane(e, `frontWindow_${row}_${col}`, new pc.Vec3(0.62, 0.52, 1), new pc.Vec3(x, y, depth * 0.51 + 0.03), mat.nitro);
        w.setLocalEulerAngles(0, 0, 0);
        registerSpriteTarget(w, "glow", true);
      }
    }

    const signFace = makePlane(e, "buildingNeonSign", new pc.Vec3(width * 0.74, 0.7, 1), new pc.Vec3(0, height * 0.42, depth * 0.53), mat.sign);
    signFace.setLocalEulerAngles(0, 0, 0);
    registerSpriteTarget(signFace, "signRace", false);

    e.sceneryKind = "building";
    e.hasImportedBuilding = false;
    e.anim = "none";
    e.turnToRoad = true;
    e.roadsideMinOffset = 11.5;
    e.roadsideOffsetRange = 10.5;
    e.buildingBaseScale = 1.15;
    return addSceneryProp(e);
  }

  function attachImportedRoadsideBuilding(entity, assetIndex = -1) {
    if (!entity) return false;

    const loaded = importedSceneryModels.buildings.filter(Boolean);
    if (!loaded.length) return false;

    const index = assetIndex >= 0
      ? assetIndex
      : Math.floor(Math.random() * loaded.length);
    const asset = loaded[index % loaded.length];
    const model = instantiateGlb(asset);
    if (!model) return false;

    // Remove old fallback children before attaching the real model.
    const children = entity.children ? [...entity.children] : [];
    children.forEach((c) => c.destroy());

    entity.buildingModelIndex = index;
    entity.hasImportedBuilding = true;
    entity.sceneryKind = "building";
    entity.anim = "none";
    entity.turnToRoad = true;
    entity.roadsideMinOffset = 11.5;
    entity.roadsideOffsetRange = 10.5;
    entity.buildingBaseScale = .65;

    entity.addChild(model);
    model.setLocalPosition(0, 0, 0);
    model.setLocalEulerAngles(0, 0, 0);
    model.setLocalScale(1, 1, 1);
    tuneImportedSceneryMaterials(model);
    return true;
  }

  function buildBuilding() {
    const e = new pc.Entity("roadsideBuilding");
    root.addChild(e);
    e.sceneryKind = "building";
    if (!attachImportedRoadsideBuilding(e)) {
      e.destroy();
      return buildPremiumBuildingFallback();
    }
    return addSceneryProp(e);
  }

  function refreshRoadsideBuildings() {
    if (!importedSceneryModels.buildings.filter(Boolean).length) return;

    let converted = 0;
    scenery.forEach((obj) => {
      if (obj.sceneryKind !== "building" || obj.hasImportedBuilding) return;
      if (attachImportedRoadsideBuilding(obj)) {
        converted += 1;
        const scale = (obj.baseScale || 1) * (obj.buildingBaseScale || 1);
        obj.setLocalScale(scale, scale, scale);
        if (obj.side) obj.setLocalEulerAngles(0, obj.side > 0 ? -90 : 90, 0);
      }
    });

    if (converted) console.log("Roadside buildings upgraded to GLB:", converted);
  }

  function buildPlayerCar() {
    const car = new pc.Entity("playerCar");
    root.addChild(car);

    const fallback = new pc.Entity("playerFallbackMesh");
    car.addChild(fallback);
    car.fallbackMesh = fallback;

    makeBox(fallback, "body", new pc.Vec3(2.55,0.52,4.85), new pc.Vec3(0,0.72,0), mat.player);
    makeBox(fallback, "cabin", new pc.Vec3(1.75,0.55,2.05), new pc.Vec3(0,1.14,-0.25), mat.player);
    makeBox(fallback, "windshield", new pc.Vec3(1.45,0.3,1.05), new pc.Vec3(0,1.31,-0.35), mat.windshield);
    makeBox(fallback, "nose", new pc.Vec3(1.45,0.18,0.7), new pc.Vec3(0,0.98,-2.2), mat.playerTrim);
    makeBox(fallback, "spoiler", new pc.Vec3(2.05,0.1,0.28), new pc.Vec3(0,1.33,2.15), mat.playerTrim);
    makeBox(fallback, "spoilerL", new pc.Vec3(0.12,0.34,0.1), new pc.Vec3(-0.72,1.12,2.08), mat.playerTrim);
    makeBox(fallback, "spoilerR", new pc.Vec3(0.12,0.34,0.1), new pc.Vec3(0.72,1.12,2.08), mat.playerTrim);
    const playerGlowL = makePlane(fallback, "headGlowL", new pc.Vec3(0.5,0.5,0.5), new pc.Vec3(-0.58,0.85,-2.35), mat.nitro); playerGlowL.setLocalEulerAngles(-90, 0, 0); registerSpriteTarget(playerGlowL, "glow", true);
    const playerGlowR = makePlane(fallback, "headGlowR", new pc.Vec3(0.5,0.5,0.5), new pc.Vec3(0.58,0.85,-2.35), mat.nitro); playerGlowR.setLocalEulerAngles(-90, 0, 0); registerSpriteTarget(playerGlowR, "glow", true);

    const wheels = [];
    [[-1.15,0.33,-1.45],[1.15,0.33,-1.45],[-1.15,0.33,1.45],[1.15,0.33,1.45]].forEach(([x,y,z]) => {
      const wheel = makeCylinder(fallback, "wheel", new pc.Vec3(0.5,0.26,0.5), new pc.Vec3(x,y,z), mat.wheel);
      wheel.setLocalEulerAngles(0,0,90);
      wheels.push(wheel);
    });

    const flameL = makePlane(car, "flameL", new pc.Vec3(0.65,0.65,0.65), new pc.Vec3(-0.45,0.68,2.55), mat.nitro);
    const flameR = makePlane(car, "flameR", new pc.Vec3(0.65,0.65,0.65), new pc.Vec3(0.45,0.68,2.55), mat.nitro);
    registerSpriteTarget(flameL, "nitro", true); registerSpriteTarget(flameR, "nitro", true);
    flameL.setLocalEulerAngles(-90,0,0);
    flameR.setLocalEulerAngles(-90,0,0);
    flameL.enabled = false;
    flameR.enabled = false;

    const driver = makePlane(car, "playerDriverSprite", new pc.Vec3(1.18,0.58,1), new pc.Vec3(0,1.55,0.35), mat.nitro);
    driver.setLocalEulerAngles(-90, 0, 0);
    registerSpriteTarget(driver, "driverPlayer0", false);
    car.driverSprite = driver;
    car.driverFrames = ["driverPlayer0", "driverPlayer1", "driverPlayer2", "driverPlayer3"];

    car.flames = [flameL, flameR];
    car.wheels = wheels;
    car.fallbackWheels = wheels;
    car.wheelSpin = 0;
    registerCarForModel(car, "player", selectedModelIndex());
    car.setLocalPosition(0,.05,8);
    return car;
  }

  function buildTrafficCar(material) {
    const car = new pc.Entity("trafficCar");
    root.addChild(car);

    const fallback = new pc.Entity("trafficFallbackMesh");
    car.addChild(fallback);
    car.fallbackMesh = fallback;

    makeBox(fallback, "body", new pc.Vec3(2.25,0.5,4.2), new pc.Vec3(0,0.67,0), material);
    makeBox(fallback, "cabin", new pc.Vec3(1.55,0.5,1.8), new pc.Vec3(0,1.05,-0.25), material);
    makeBox(fallback, "glass", new pc.Vec3(1.25,0.27,1.0), new pc.Vec3(0,1.2,-0.25), mat.windshield);
    const headL = makePlane(fallback, "headL", new pc.Vec3(0.4,0.4,0.4), new pc.Vec3(-0.55,0.8,-2.15), mat.nitro);
    const headR = makePlane(fallback, "headR", new pc.Vec3(0.4,0.4,0.4), new pc.Vec3(0.55,0.8,-2.15), mat.nitro);
    headL.setLocalEulerAngles(-90,0,0);
    headR.setLocalEulerAngles(-90,0,0);
    registerSpriteTarget(headL, "glow", true); registerSpriteTarget(headR, "glow", true);

    const wheels = [];
    [[-1,0.31,-1.3],[1,0.31,-1.3],[-1,0.31,1.3],[1,0.31,1.3]].forEach(([x,y,z]) => {
      const wheel = makeCylinder(fallback, "wheel", new pc.Vec3(0.45,0.25,0.45), new pc.Vec3(x,y,z), mat.wheel);
      wheel.setLocalEulerAngles(0,0,90);
      wheels.push(wheel);
    });

    const driver = makePlane(car, "trafficDriverSprite", new pc.Vec3(1.05,0.52,1), new pc.Vec3(0,1.42,0.25), mat.nitro);
    driver.setLocalEulerAngles(-90, 0, 0);
    registerSpriteTarget(driver, "driverTraffic0", false);
    car.driverSprite = driver;
    car.driverFrames = ["driverTraffic0", "driverTraffic1", "driverTraffic2", "driverTraffic3"];

    car.wheels = wheels;
    car.fallbackWheels = wheels;
    car.wheelSpin = 0;
    const modelIndex = Math.floor(Math.random() * MODEL_URLS.traffic.length);
    registerCarForModel(car, "traffic", modelIndex);
    return car;
  }

  function buildPickup() {
    const p = new pc.Entity("pickup");
    root.addChild(p);
    makeSphere(p, "core", new pc.Vec3(0.7,0.7,0.7), new pc.Vec3(0,0,0), mat.coin);
    const ringA = makePlane(p, "ringA", new pc.Vec3(1.6,1.6,1.6), new pc.Vec3(0,0,0), mat.nitro);
    const ringB = makePlane(p, "ringB", new pc.Vec3(1.2,1.2,1.2), new pc.Vec3(0,0,0), mat.nitro);
    ringA.setLocalEulerAngles(0,0,0);
    ringB.setLocalEulerAngles(90,0,0);
    registerSpriteTarget(ringA, "pickup", true); registerSpriteTarget(ringB, "pickup", true);
    p.rings = [ringA, ringB];
    return p;
  }

  function buildHazard() {
    const h = new pc.Entity("hazardGate");
    root.addChild(h);
    makeBox(h, "bar", new pc.Vec3(3.2,0.14,0.28), new pc.Vec3(0,0,0), mat.danger);
    const hazardGlow = makePlane(h, "glow", new pc.Vec3(3.8,0.6,0.6), new pc.Vec3(0,0,0), mat.nitro); hazardGlow.setLocalEulerAngles(-90,0,0); registerSpriteTarget(hazardGlow, "speed", true);
    return h;
  }

  loadGlbCarModels();
  loadRoadsideBuildingModels();
  loadSpriteAssets();
  loadContinuousRoadTrack();

  function signSpriteKey(text = "") {
    const t = String(text || "").toUpperCase();
    if (t.includes("NITRO")) return "signNitro";
    if (t.includes("BOOST")) return "signBoost";
    return "signRace";
  }

  const tour = window.RacerTour;
  const world = !app.graphicsDevice.isNull && tour.create(app,root,camera,quality,()=>[playerCar,...rivalCars,...trafficCars]);
  // Keep arcade scoring and traffic difficulty within the original twelve tiers.
  function tier(){return stage()?Math.min(11,4+Math.floor((state.level-firstTour)/3)):state.level}
  function stage(){return state.level>=firstTour ? LEVELS[state.level] : null}
  // The original straight street is the stationary menu backdrop only.
  function road(){return state.mode==="menu"?null:state.city||LEVELS[state.level]}
  function stageBestKey(r){if(r.city)return "hsr-city-ms-"+r.city.id;return "high-speed-racer-stage-ms-v2-"+r.env+"-"+r.landmark}
  function bestTime(r){
    let ms;try{ms=Number(backing?.getItem(stageBestKey(r)))}catch{return Infinity}
    return Number.isSafeInteger(ms)&&ms>0?ms:Infinity;
  }
  function finishStage(){
    const r=road(),ms=Math.round((state.raceTime-state.stageStart)*1000);
    if(!r||ms<=0)return "";
    const best=Math.min(ms,bestTime(r));try{if(!backing)throw Error();backing.setItem(stageBestKey(r),String(best));}catch{return r.title+" · "+(ms/1000).toFixed(2)+"s · Time not saved";}
    return r.title+" · "+(ms/1000).toFixed(2)+"s · Best "+(best/1000).toFixed(2)+"s";
  }
  const playerCar = buildPlayerCar();
  if (night) night.attach(playerCar);
  const checkpointGate = buildCourseGate("checkpoint");
  const finishGate = buildCourseGate("finish");

  function createRoadSegment(z) {
    const seg = new pc.Entity("roadSegment");
    root.addChild(seg);
    makeBox(seg, "road", new pc.Vec3(12.2,0.08,64), new pc.Vec3(0,0,0), mat.road);
    makeBox(seg, "leftShoulder", new pc.Vec3(1.55,0.09,64), new pc.Vec3(-6.9,0.015,0), mat.shoulder);
    makeBox(seg, "rightShoulder", new pc.Vec3(1.55,0.09,64), new pc.Vec3(6.9,0.015,0), mat.shoulder);
    for (let i = 0; i < 11; i++) {
      const dashL = makePlane(seg, "dashL", new pc.Vec3(0.34,2.4,2.4), new pc.Vec3(-2.18,0.085,-30 + i * 6), mat.lane);
      const dashR = makePlane(seg, "dashR", new pc.Vec3(0.34,2.4,2.4), new pc.Vec3(2.18,0.085,-30 + i * 6), mat.lane);
      dashL.setLocalEulerAngles(-90,0,0);
      dashR.setLocalEulerAngles(-90,0,0);
    }
    seg.setLocalPosition(roadCenterAt(z), 0, z);
    return seg;
  }
  for (let i = 0; i < 7; i++) roadSegments.push(createRoadSegment(i * -64));

  function createRoadsideLight(side, z) {
    const e = new pc.Entity("roadLight");
    root.addChild(e);
    makeBox(e, "pole", new pc.Vec3(0.11,3.3,0.11), new pc.Vec3(0,1.65,0), makeMaterial({ diffuse:new pc.Color(0.54,0.58,0.65), diffuseMap:TEX.metal }));
    const lamp = makePlane(e, "lamp", new pc.Vec3(0.8,0.8,0.8), new pc.Vec3(0,3.35,0), mat.nitro); lamp.setLocalEulerAngles(-90,0,0); registerSpriteTarget(lamp, "glow", true);
    e.side = side;
    e.setLocalPosition(roadCenterAt(z) + side * 9.4, 0, z);
    return e;
  }
  for (let i = 0; i < 24; i++) {
    roadsideLights.push(createRoadsideLight(-1, -i * 17));
    roadsideLights.push(createRoadsideLight(1, -i * 17 - 8.5));
  }

  function createMountain(side, z, i) {
    const e = new pc.Entity("mountain");
    e.addComponent("render", { type: "box", material: i % 2 ? mat.mountainA : mat.mountainB });
    const sx = 8 + (i % 3) * 3;
    const sy = 3.4 + (i % 5) * 1.1;
    const sz = 12 + (i % 4) * 2;
    e.setLocalScale(sx, sy, sz);
    e.side = side;
    e.offset = side * (23 + (i % 3) * 6);
    e.setLocalPosition(roadCenterAt(z) + e.offset, sy * 0.5 - 0.4, z);
    root.addChild(e);
    return e;
  }
  for (let i = 0; i < 18; i++) {
    mountains.push(createMountain(-1, -35 - i * 20, i));
    mountains.push(createMountain(1, -45 - i * 20, i + 3));
  }

  function createSign(side, z, text = "RACE") {
    const e = new pc.Entity("sign");
    root.addChild(e);
    makeBox(e, "post", new pc.Vec3(0.1,2,0.1), new pc.Vec3(0,1,0), mat.lane);
    makeBox(e, "board", new pc.Vec3(2.2,0.7,0.12), new pc.Vec3(0,2.15,0), mat.sign);
    const signFace = makePlane(e, "signFace", new pc.Vec3(2.35,1.05,1), new pc.Vec3(0,2.15,0.09), mat.sign);
    signFace.setLocalEulerAngles(0, 0, 0);
    registerSpriteTarget(signFace, signSpriteKey(text), false);
    const glow = makePlane(e, "glow", new pc.Vec3(2.8,1.0,1), new pc.Vec3(0,2.15,0.08), mat.nitro);
    glow.setLocalEulerAngles(0, 0, 0);
    registerSpriteTarget(glow, "glow", true);
    e.side = side;
    e.offset = side * 11.8;
    e.label = text;
    e.setLocalPosition(roadCenterAt(z) + e.offset, 0, z);
    return e;
  }
  for (let i = 0; i < 8; i++) {
    const label = i % 3 === 0 ? "BOOST" : (i % 2 ? "NITRO" : "RACE");
    signs.push(createSign(i % 2 ? -1 : 1, -60 - i * 48, label));
  }

  // ---------- scenery ----------
  function destroyScenery() {
    while (scenery.length) scenery.pop().destroy();
  }

  function addSceneryProp(ent) {
    scenery.push(ent);
    return ent;
  }

  function buildPalm() {
    const e = new pc.Entity("palm");
    root.addChild(e);
    makeCylinder(e, "trunk", new pc.Vec3(0.32,2.8,0.32), new pc.Vec3(0,1.4,0), mat.bark);
    for (let i = 0; i < 5; i++) {
      const leaf = makePlane(e, "leaf", new pc.Vec3(2.8,1.2,1.2), new pc.Vec3(0,2.95,0), mat.palmLeaf);
      leaf.setLocalEulerAngles(0, i * 72, -12 + (i % 2 ? 10 : -10));
    }
    e.anim = "sway";
    return addSceneryProp(e);
  }

  function buildCactus() {
    const e = new pc.Entity("cactus");
    root.addChild(e);
    const cactusMat = makeMaterial({ diffuse:new pc.Color(0.18,0.55,0.18), diffuseMap:TEX.leaves });
    makeCylinder(e, "main", new pc.Vec3(0.42,2.2,0.42), new pc.Vec3(0,1.1,0), cactusMat);
    makeCylinder(e, "armL", new pc.Vec3(0.22,0.8,0.22), new pc.Vec3(-0.45,1.2,0), cactusMat).setLocalEulerAngles(0,0,90);
    makeCylinder(e, "armR", new pc.Vec3(0.22,0.8,0.22), new pc.Vec3(0.45,1.6,0), cactusMat).setLocalEulerAngles(0,0,-90);
    return addSceneryProp(e);
  }

  function buildPine() {
    const e = new pc.Entity("pine");
    root.addChild(e);
    makeCylinder(e, "trunk", new pc.Vec3(0.24,1.6,0.24), new pc.Vec3(0,0.8,0), mat.bark);
    makeCone(e, "cone1", new pc.Vec3(1.8,1.8,1.8), new pc.Vec3(0,2.0,0), mat.leaves);
    makeCone(e, "cone2", new pc.Vec3(1.3,1.4,1.3), new pc.Vec3(0,2.9,0), mat.leaves);
    makeCone(e, "cone3", new pc.Vec3(0.9,1.0,0.9), new pc.Vec3(0,3.6,0), mat.leaves);
    return addSceneryProp(e);
  }

  function buildJungleTree() {
    const e = new pc.Entity("jungleTree");
    root.addChild(e);
    makeCylinder(e, "trunk", new pc.Vec3(0.28,2.4,0.28), new pc.Vec3(0,1.2,0), mat.bark);
    makeSphere(e, "crown1", new pc.Vec3(1.8,1.4,1.8), new pc.Vec3(-0.3,3.0,0), mat.leaves);
    makeSphere(e, "crown2", new pc.Vec3(2.0,1.6,2.0), new pc.Vec3(0.5,3.2,0), mat.leaves);
    makeSphere(e, "crown3", new pc.Vec3(1.5,1.2,1.5), new pc.Vec3(0,4.0,0), mat.leaves);
    e.anim = "sway";
    return addSceneryProp(e);
  }

  function buildNeonArch() {
    const e = new pc.Entity("neonArch");
    root.addChild(e);
    makeBox(e, "legL", new pc.Vec3(0.18,2.4,0.18), new pc.Vec3(-0.9,1.2,0), mat.sign);
    makeBox(e, "legR", new pc.Vec3(0.18,2.4,0.18), new pc.Vec3(0.9,1.2,0), mat.sign);
    makeBox(e, "beam", new pc.Vec3(2.1,0.18,0.18), new pc.Vec3(0,2.35,0), mat.sign);
    makePlane(e, "glowL", new pc.Vec3(1.1,1.1,1.1), new pc.Vec3(-0.9,2.35,0), mat.nitro).setLocalEulerAngles(-90,0,0);
    makePlane(e, "glowR", new pc.Vec3(1.1,1.1,1.1), new pc.Vec3(0.9,2.35,0), mat.nitro).setLocalEulerAngles(-90,0,0);
    makePlane(e, "glowC", new pc.Vec3(2.4,1.0,1.0), new pc.Vec3(0,2.35,0), mat.nitro).setLocalEulerAngles(-90,0,0);
    e.anim = "pulse";
    return addSceneryProp(e);
  }

  function buildRockProp() {
    const e = new pc.Entity("rock");
    root.addChild(e);
    makeBox(e, "rockA", new pc.Vec3(1.6 + Math.random(), 1.0 + Math.random() * 1.2, 1.5 + Math.random()), new pc.Vec3(0, 0.6, 0), mat.mountainA);
    makeBox(e, "rockB", new pc.Vec3(1.1, 0.8, 1.1), new pc.Vec3(0.6, 1.0, 0.1), mat.mountainB);
    return addSceneryProp(e);
  }


  function rebuildScenery(env) {
    destroyScenery();
    if (["harbour","oldtown","industrial","tunnel","airport","skyway"].includes(env)) return;

    const count = quality.sceneryCount;
    for (let i = 0; i < count; i++) {
      let e;

      // Ensure visible buildings on every level. Metro/final are dense city,
      // while other themes mix real buildings with theme props.
      const forceBuilding = i % 3 === 0 || i % 7 === 0;

      if (env === "metro" || env === "final") {
        e = i % 4 === 0 ? buildNeonArch() : buildBuilding();
      } else if (forceBuilding) {
        e = buildBuilding();
      } else if (env === "coast") {
        e = Math.random() > 0.35 ? buildPalm() : buildRockProp();
      } else if (env === "desert") {
        e = Math.random() > 0.42 ? buildCactus() : buildRockProp();
      } else if (env === "alpine") {
        e = Math.random() > 0.28 ? buildPine() : buildBuilding();
      } else if (env === "jungle") {
        e = Math.random() > 0.32 ? buildJungleTree() : buildBuilding();
      } else {
        e = Math.random() > 0.35 ? buildBuilding() : buildNeonArch();
      }

      e.side = i % 2 ? -1 : 1;
      const minOffset = e.roadsideMinOffset ?? 12;
      const offsetRange = e.roadsideOffsetRange ?? 9;
      e.offset = e.side * (minOffset + Math.random() * offsetRange);
      e.baseZ = -22 - i * 11.5;
      e.setLocalPosition(roadCenterAt(e.baseZ) + e.offset, Math.max(0, trackCrestAt(e.baseZ) * 0.22), e.baseZ);

      e.baseScale = e.sceneryKind === "building"
        ? 1.35 + Math.random() * 0.55
        : 0.9 + Math.random() * 0.55;

      const finalScale = e.baseScale * (e.buildingBaseScale || 1);
      e.setLocalScale(finalScale, finalScale, finalScale);

      if (e.turnToRoad) {
        e.setLocalEulerAngles(0, e.side > 0 ? -90 : 90, 0);
      }

      e.phase = Math.random() * Math.PI * 2;
    }

    refreshRoadsideBuildings();
  }


  function showLevelBanner(levelIndex) {
    const spec = LEVELS[levelIndex] || LEVELS[0];
    $("levelKicker").textContent = state.city?"Veyra Bay · City run":state.careerJob ? `City of Legends · Job ${career.JOBS.indexOf(state.careerJob)+1}/${career.JOBS.length}` : stage() ? `World Tour · ${levelIndex-firstTour+1}/${LEVELS.length-firstTour} · ${spec.surface}` : `Classic · ${levelIndex+1}/${firstTour}`;
    $("levelTitle").textContent = state.city?.title || state.careerJob?.title || spec.title;
    $("levelText").textContent = state.city?.mission || state.careerJob?.radio || spec.mission;
    const song=window.BayScore?.select(state);
    if(song&&$("soundtrack")?.value==="auto"&&!audio.muted)
      $("levelKicker").textContent+="  ·  ♫ "+song.title;
    levelOverlay.style.display = "block";
    levelOverlay.style.opacity = "1";
    state.levelBanner = 3.2;
  }

  // ---------- gameplay spawns ----------


  // ---------- laps, checkpoints, finish lines and road sections ----------
  function levelLapLength() {
    if(state.city)return state.city.targetDistance;
    if (state.careerJob) return state.careerJob.distance;
    const spec = LEVELS[state.level] || LEVELS[0];
    return spec.targetDistance;
  }

  function levelRaceDistance() {
    return levelLapLength() * state.totalLaps;
  }

  function checkpointSpacing() {
    return levelLapLength() / state.checkpointCount;
  }

  function setupLapState() {
    state.currentLap = 1;
    state.lapDistance = 0;
    state.checkpointIndex = 0;
    state.nextCheckpointDistance = checkpointSpacing();
    state.passedCheckpoints = 0;
    state.passedFinishLines = 0;
    state.checkpointCombo = 0;
  }

  function updateLapState(distanceStep) {
    const before = state.levelDistance - distanceStep;
    const after = state.levelDistance;
    const lapLength = levelLapLength();

    const beforeLap = Math.floor(before / lapLength) + 1;
    const afterLap = Math.floor(after / lapLength) + 1;
    state.currentLap = Math.min(state.totalLaps, Math.max(1, afterLap));
    state.lapDistance = after % lapLength;

    // Checkpoint gate every quarter lap.
    while (state.nextCheckpointDistance <= after && state.nextCheckpointDistance < levelRaceDistance()) {
      const checkpointWithinLap = Math.floor((state.nextCheckpointDistance % lapLength) / checkpointSpacing()) + 1;
      const checkpointBonus = 220 + tier() * 65 + state.checkpointCombo * 45;
      state.checkpointCombo += 1;
      state.passedCheckpoints += 1; globalThis.WgaPassport?.award("high-spead-racer");
      state.checkpointIndex = Math.floor((state.nextCheckpointDistance % lapLength) / checkpointSpacing()) % state.checkpointCount;
      state.score += checkpointBonus;
      state.nitro = Math.min(100, state.nitro + 8);
      createPopText(`CHECKPOINT +${checkpointBonus}`, playerCar.getLocalPosition().x, 3.2, playerCar.getLocalPosition().z - 6, "#36e5ff");
      toast(`Checkpoint ${Math.min(checkpointWithinLap, state.checkpointCount)}/${state.checkpointCount} • Lap ${Math.min(state.currentLap, state.totalLaps)}/${state.totalLaps}`);
      audio.sfxPickup();

      state.nextCheckpointDistance += checkpointSpacing();
    }

    // Finish line at the end of each lap.
    if (afterLap > beforeLap && after <= levelRaceDistance() + 5) {
      const lapCompleted = Math.min(beforeLap, state.totalLaps);
      const lapBonus = 750 + tier() * 150 + lapCompleted * 120;
      state.passedFinishLines += 1;
      state.checkpointIndex = 0;
      state.checkpointCombo = 0;
      state.score += lapBonus;
      state.nitro = Math.min(100, state.nitro + 20);
      createPopText(`LAP ${lapCompleted} COMPLETE +${lapBonus}`, playerCar.getLocalPosition().x, 3.5, playerCar.getLocalPosition().z - 8, "#ff2ed1");
      toast(lapCompleted >= state.totalLaps ? "Final lap complete!" : `Lap ${lapCompleted}/${state.totalLaps} complete`);
      audio.sfxLevel();
    }
  }

  function nextGateDistance() {
    const raceDistance = levelRaceDistance();
    const lapLength = levelLapLength();
    const nextFinish = Math.ceil(Math.max(1, state.levelDistance + 1) / lapLength) * lapLength;
    const nextCheckpoint = state.nextCheckpointDistance;
    const target = Math.min(nextCheckpoint, nextFinish, raceDistance);
    return target - state.levelDistance;
  }

  function isNextGateFinish() {
    const lapLength = levelLapLength();
    const nextFinish = Math.ceil(Math.max(1, state.levelDistance + 1) / lapLength) * lapLength;
    return nextFinish <= state.nextCheckpointDistance + 2;
  }

  function buildCourseGate(kind = "checkpoint") {
    const gate = new pc.Entity(`${kind}Gate`);
    root.addChild(gate);

    const colorMat = kind === "finish" ? mat.danger : mat.sign;
    makeBox(gate, "leftPost", new pc.Vec3(0.22, 3.2, 0.22), new pc.Vec3(-6.2, 1.6, 0), colorMat);
    makeBox(gate, "rightPost", new pc.Vec3(0.22, 3.2, 0.22), new pc.Vec3(6.2, 1.6, 0), colorMat);
    makeBox(gate, "topBeam", new pc.Vec3(12.8, 0.3, 0.28), new pc.Vec3(0, 3.15, 0), colorMat);

    const glow = makePlane(gate, "gateGlow", new pc.Vec3(9.8, 2.1, 1), new pc.Vec3(0, 2.2, 0.05), mat.nitro);
    glow.setLocalEulerAngles(0, 0, 0);
    registerSpriteTarget(glow, kind === "finish" ? "signBoost" : "glow", true);

    const label = makePlane(gate, "gateLabel", new pc.Vec3(4.2, 1.2, 1), new pc.Vec3(0, 3.18, 0.12), mat.sign);
    label.setLocalEulerAngles(0, 0, 0);
    registerSpriteTarget(label, kind === "finish" ? "signRace" : "signNitro", false);

    gate.kind = kind;
    gate.enabled = false;
    courseGates.push(gate);
    return gate;
  }

  function updateCourseGates(dt) {
    if (!checkpointGate || !finishGate) return;

    const gateDistance = nextGateDistance();
    const visible = gateDistance > 0 && gateDistance < (road()?110:720);
    const gateZ = road()?8-gateDistance/driving.DISTANCE_SCALE:pc.math.clamp(8 - gateDistance * 0.16, -108, 18);
    const y = Math.max(0, trackCrestAt(gateZ));
    const yaw = trackCurveAt(gateZ);

    checkpointGate.enabled = visible && !isNextGateFinish();
    finishGate.enabled = visible && isNextGateFinish();

    const activeGate = checkpointGate.enabled ? checkpointGate : (finishGate.enabled ? finishGate : null);
    if (activeGate) {
      activeGate.setLocalPosition(roadCenterAt(gateZ), y, gateZ);
      activeGate.setLocalEulerAngles(0, yaw, Math.sin(state.elapsed * 4.5) * 1.2);
      const pulse = 1 + Math.sin(state.elapsed * 6) * 0.03;
      activeGate.setLocalScale(pulse, pulse, pulse);
    }
  }

  // ---------- racing rivals, positions and overtaking ----------
  const RIVAL_NAMES = [
    "Blaze",
    "Nova",
    "Volt",
    "Rex",
    "Phantom",
    "Turbo",
    "Viper"
  ];

  function initRivals() {
    while (rivalCars.length) {
      const r = rivalCars.pop();
      r.destroy();
    }

    const startingOffsets = [22, 40, 58, -20, -38, -56, -74];

    for (let i = 0; i < state.rivalsTotal; i++) {
      const rival = buildTrafficCar(trafficMats[(i + 1) % trafficMats.length]);
      rival.name = `rival-${RIVAL_NAMES[i] || i}`;
      rival.isRival = true;
      if(state.careerJob?.id==="first-green" && importedModels.vantera)fitStoryModel(rival);
      rival.rivalName = state.careerJob?.id === "first-green" ? "Ivo" : RIVAL_NAMES[i] || `Rival ${i + 1}`;
      rival.personality=window.BayDirector?.personality(i,rival.rivalName==="Ivo",state.challengeMode);
      rival.laneIndex = (i + 2) % 3;
      rival.progress = state.levelDistance + startingOffsets[i];
      rival.lastProgress = rival.progress;
      rival.previousGap=undefined;state.passTarget=null;
      rival.rivalSpeed = state.baseSpeed * (1.015 + i * .012);
      rival.impactFactor = 1;
      rival.contactCooldown = 0;
      rival.aggression = 0.22 + i * 0.055;
      rival.overtakeTimer = 0.4 + Math.random() * 1.6;
      rival.wobble = Math.random() * Math.PI * 2;
      const z = driving.visibleZ(rival.progress, state.levelDistance);
      rival.lastCenter=roadCenterAt(z);rival.setLocalPosition(laneWorldX(rival.laneIndex, z), 0, z);
      rival.setLocalEulerAngles(0, 0, 0);
      rivalCars.push(rival);
    }

    state.racePosition = calculateRacePosition();
    state.previousRacePosition = state.racePosition;
  }

  function resetRivalsForLevel() {
    const offsets = [22, 40, 58, -20, -38, -56, -74];
    rivalCars.forEach((rival, i) => {
      rival.progress = state.levelDistance + offsets[i];
      rival.lastProgress = rival.progress;
      rival.rivalSpeed = state.baseSpeed * (1.015 + i * .012);
      rival.impactFactor = 1; rival.contactCooldown = 0; rival.enabled = true;
      rival.laneIndex = (i + 2) % 3;
      rival.overtakeTimer = 0.3 + Math.random() * 1.2;
      const z = driving.visibleZ(rival.progress, state.levelDistance);
      rival.lastCenter=roadCenterAt(z);rival.setLocalPosition(laneWorldX(rival.laneIndex, z), 0, z);
    });
    state.racePosition = calculateRacePosition();
    state.previousRacePosition = state.racePosition;
  }

  function calculateRacePosition() {
    let ahead = 0;
    for (const rival of rivalCars) {
      if (rival.progress > state.levelDistance + 4) ahead++;
    }
    return Math.max(1, Math.min(state.rivalsTotal + 1, ahead + 1));
  }

  function chooseRivalLane(rival, z) {
    const blocked = new Set();

    // Avoid regular traffic close to the rival.
    for (const traffic of trafficCars) {
      const tp = traffic.getLocalPosition();
      if (Math.abs(tp.z - z) < 18) blocked.add(traffic.laneIndex);
    }
    for (const other of rivalCars) {
      if (other !== rival && Math.abs(other.getLocalPosition().z - z) < 12) blocked.add(other.laneIndex);
    }

    // Avoid the player if side-by-side.
    const playerPos = playerCar.getLocalPosition();
    if (Math.abs(playerPos.z - z) < 12) blocked.add(state.targetLaneIndex);

    // Try to move to a free lane.
    const options = [0, 1, 2].filter((lane) => lane !== rival.laneIndex && !blocked.has(lane));
    if (options.length) {
      // Prefer the middle lane if possible, otherwise random free lane.
      if (options.includes(1) && Math.random() > 0.35) return 1;
      return options[Math.floor(Math.random() * options.length)];
    }

    return rival.laneIndex;
  }

  function updateRivals(dt) {
    const playerPos = playerCar.getLocalPosition();
    const playerProgress = state.levelDistance;
    const stats = selectedCarStats();

    for (let i = rivalCars.length - 1; i >= 0; i--) {
      const rival = rivalCars[i];
      const gap = rival.progress - playerProgress; // positive means rival ahead

      rival.contactCooldown = Math.max(0, rival.contactCooldown - dt);
      rival.impactFactor = driving.recover(rival.impactFactor, dt);
      let targetSpeed = driving.rivalPace(state.baseSpeed, i, gap, state.elapsed, rival.wobble, state.careerJob?.pace || 1);
      // Brake behind occupied lanes while looking for an opening. The prologue rival
      // lifts early, creating the opening described by Mara over the radio.
      for (const other of [...trafficCars, ...rivalCars]) {
        if (other === rival || other.laneIndex !== rival.laneIndex) continue;
        const separation = rival.getLocalPosition().z - other.getLocalPosition().z;
        targetSpeed = driving.followingSpeed(targetSpeed, rival.rivalSpeed, separation, other.rivalSpeed ?? other.baseSpeed);
      }
      if (state.careerJob?.id === "first-green" && state.levelDistance > 420 && state.levelDistance < 640) targetSpeed *= .72;
      const difficulty=state.careerJob?.pace ? .96 : .85+.062*Math.min(1,(number(state.level)-1)/10);
      targetSpeed*=tour.pace(road(),rival.progress/driving.DISTANCE_SCALE,rival.laneIndex,rival.rivalSpeed).factor*difficulty;
      if(director)targetSpeed*=window.BayDirector.pace(rival,rival.progress/levelRaceDistance(),state.weatherAmount,gap);
      const barrier=state.events.find(e=>e.blocked.length && e.at>rival.progress-3 && e.at<rival.progress+90);
      if(barrier && barrier.blocked.includes(rival.laneIndex)){
        rival.laneIndex=barrier.kind==="block"?barrier.lane:(barrier.lane+1)%3;
        targetSpeed*=.8;
      }
      if(strategy)targetSpeed=strategy.rival(rival,dt,targetSpeed,gap);
      rival.rivalSpeed = driving.approachSpeed(rival.rivalSpeed, targetSpeed * rival.impactFactor, dt);
      rival.lastProgress = rival.progress;
      rival.beforeStep=rival.progress;
      rival.crossed ||= rival.progress>=levelRaceDistance();
      rival.progress += rival.rivalSpeed * dt * driving.DISTANCE_SCALE;
      const z = driving.visibleZ(rival.progress, playerProgress + state.roadSpeed * dt * driving.DISTANCE_SCALE);
      rival.enabled = z > -200 && z < 38;

      rival.overtakeTimer -= dt/(rival.personality?.delay||1);
      if (rival.overtakeTimer <= 0) {
        const closeToPlayer = Math.abs(z - playerPos.z) < 17;
        const trafficPressure = trafficCars.some((traffic) => {
          const tp = traffic.getLocalPosition();
          return traffic.laneIndex === rival.laneIndex && Math.abs(tp.z - z) < 22;
        });

        if (closeToPlayer || trafficPressure || Math.random() < 0.34 + rival.aggression * 0.4) {
          rival.laneIndex = chooseRivalLane(rival, z);
        }
        rival.overtakeTimer = 0.55 + Math.random() * (1.4 - Math.min(0.8, rival.aggression));
      }

      if(!barrier)challenges?.steer(rival);
      else rival.bend=0;
      challenges?.fly(rival,dt);
      if(strategy?.reserve(rival.progress)){
        rival.laneIndex=rival.stop||rival.box?2:Math.min(1,rival.laneIndex);rival.bend=0;
      }
      const targetX = laneWorldX(rival.laneIndex, z)+(rival.bend||0);
      const p = rival.getLocalPosition();
      p.x+=roadCenterAt(z)-(rival.lastCenter||0);
      rival.lastCenter=roadCenterAt(z);
      p.z = z;
      p.x += (targetX - p.x) * Math.min(1, dt * (3.8 + tier() * 0.28 + stats.handling * 0.08));
      p.y = (window.BayStreet?.lift(rival.stop)||0) + (rival.deck||0) + (rival.lift||0) + trackCrestAt(z) * 0.22 + Math.sin(state.elapsed * 8 + i) * 0.025;
      rival.setLocalPosition(p);

      const lateralTilt = pc.math.clamp((targetX - p.x) * -1.2, -3, 3);
      rival.setLocalEulerAngles(rival.pitch||0, trackCurveAt(z)+Math.sin(state.elapsed * 2.5 + i) * 1.4, lateralTilt);

      rival.wheelSpin += rival.rivalSpeed * dt * 220;
      rival.wheels?.forEach((w) => w.setLocalEulerAngles(rival.wheelSpin, 0, rival.glbWheels ? 0 : 90));
      animateDriverSprite(rival, i + rival.laneIndex, rival.aggression > 0.3);

      if (rectHit(playerPos.x, playerPos.z, 2.12, 4.0, p.x, p.z, 2.1, 4.0)) {
        resolveContact(rival, rival.rivalSpeed);
      }
    }

    if(window.BayStreet){
      BayStreet.wheels(playerCar,state.serviceTime);
      for(const car of rivalCars)BayStreet.wheels(car,car.stop);
    }
    const newPosition = calculateRacePosition();

    if (newPosition < state.racePosition) {
      const gained = state.racePosition - newPosition;
      state.overtakes += gained;
      const bonus = 350 * gained + tier() * 90;
      state.score += bonus;
      state.nitro = Math.min(100, state.nitro + 10 * gained);
      createPopText(`OVERTAKE +${bonus}`, playerPos.x, 3.0, playerPos.z - 5, "#ff2ed1");
      toast(`Overtake! Position ${newPosition}/${state.rivalsTotal + 1}`);
      audio.sfxNearMiss();
    }

    state.previousRacePosition = state.racePosition;
    state.racePosition = newPosition;
  }

  function spawnTrafficCar() {
    if (trafficCars.length >= (quality.compact ? 10 : 16)) return;
    const fast = Math.random() < .22;
    const z = fast ? 33 : -135 - Math.random() * 30;
    const lanes = [0,1,2].filter(lane => ![...trafficCars,...rivalCars].some(other => other.laneIndex === lane && Math.abs(other.getLocalPosition().z-z)<14));
    if (!lanes.length) return;
    const along=state.levelDistance+(8-z)*driving.DISTANCE_SCALE;
    if(state.events?.some(e=>e.blocked.length && e.at>along-90 && e.at<along+240))return;
    const lane = lanes[Math.floor(Math.random() * lanes.length)];
    const car = buildTrafficCar(trafficMats[Math.floor(Math.random() * trafficMats.length)]);
    car.laneIndex = lane;
    car.cruiseRatio = fast ? 1.08 + Math.random() * .09 : .79 + Math.random() * .19;
    car.baseSpeed = state.baseSpeed * car.cruiseRatio;
    car.impactFactor = 1; car.contactCooldown = 0;
    car.nearMissAwarded = false;
    car.aiAggression = 0.18 + tier() * 0.07;
    car.lastCenter=roadCenterAt(z);car.setLocalPosition(laneWorldX(lane, z), 0, z);
    car.setLocalEulerAngles(0, 0, 0);
    trafficCars.push(car);
  }

  function spawnPickup() {
    const lane = Math.floor(Math.random() * 3);
    const pickup = buildPickup();
    const z = -120 - Math.random() * 30;
    pickup.laneIndex = lane;
    pickup.setLocalPosition(laneWorldX(lane, z), 1.15, z);
    pickups.push(pickup);
  }

  function spawnHazard() {
    const lane = Math.floor(Math.random() * 3);
    const h = buildHazard();
    const z = -125 - Math.random() * 30;
    h.laneIndex = lane;
    h.setLocalPosition(laneWorldX(lane, z), 1.1, z);
    hazards.push(h);
    audio.sfxHazard();
  }

  function createPopText(text, x, y, z, color = "#3be1ff") {
    particles.push({ text, x, y, z, color, life: 1.1, maxLife: 1.1 });
  }

  function postScore(final = false) {
    const score = Math.max(0, Math.floor(state.score));
    if (!final && Math.abs(score - state.lastPostedScore) < 120) return;
    state.lastPostedScore = score;
    try {
      window.parent?.postMessage({ type: "GG_SCORE", game: GAME_SLUG, score, final }, "*");
      window.parent?.postMessage({ type: "gg:score", slug: GAME_SLUG, score, final }, "*");
    } catch {}
  }

  // ---------- state management ----------
  function resetWorld(retry=false) {
    const street=String(routeSelect?.value||"campaign");
    const city=citySpec(street);
    const requested=city?city.city.base:retry?state.level:routeIndex(street);
    const job=street==="career" && career.data.driver && career.unlocked(chosenJob)?career.JOBS[chosenJob]:null;
    if(!job && !city && !ladder.open(requested)){
      $("routeBrief").textContent="Finish in the top three on the previous street to unlock this race.";
      ui.startOverlay?.classList.remove("hidden");
      return;
    }
    clearPursuit();
    [...trafficCars, ...rivalCars, ...pickups, ...hazards].forEach((e) => e.destroy());
    trafficCars.length = 0;
    rivalCars.length = 0;
    pickups.length = 0;
    hazards.length = 0;
    particles.forEach((p) => p.el?.remove?.());
    particles.length = 0;

    clearPedals();
    state.mode = "countdown";
    state.elapsed = 0;
    state.careerJob=job;state.city=city;state.podium=null;state.finishedCampaign=false;
    if(job?.id==="first-green") loadStoryCars();
    if(job)career.accept(chosenJob);
    state.singleStreet=!!job || /^\d+$/.test(street);
    state.level=job?job.route:requested;
    state.roadS=0;state.stageStart=0;state.lastStage="";state.corner=null;
    state.format=!job&&["long","cut"].includes($("raceFormat")?.value)?$("raceFormat").value:"standard";
    state.totalLaps = state.city || state.careerJob || stage() ? 1 : 3;
    if(state.format!=="standard")state.totalLaps*=2;
    state.lastClose=-10;state.out=false;
    state.chaseCamera=0;
    state.events=city?window.CityRun.police(levelRaceDistance()):window.RacerLeague.schedule(job?0:number(state.level),levelRaceDistance());
    state.rivalsTotal = city?5:state.careerJob ? state.careerJob.rivals : stage()?3:7;
    Object.assign(state, {raceTime:0,boostSeconds:0,condition:100,impacts:0,impactFactor:1,impactVelocity:0,contactCooldown:0,brakeHeld:false});
    pointerBrake = false;
    refreshPlayerCarModel();
    state.levelDistance = 0;
    state.levelBanner = 0;
    state.steer=0; state.draftTime=0; state.drafting=false; state.slingshot=0; state.draftTarget=null;
    state.countdown = 3.4;
    state.score = 0;
    state.distance = 0;
    state.lastPostedScore = 0;
    state.trafficTimer = 0.6;
    state.pickupTimer = 0;
    state.hazardTimer = 0;
    state.difficultyTimer = 0;
    const stats = selectedCarStats();
    state.baseSpeed = (state.careerJob?.baseSpeed ?? LEVELS[state.level].baseSpeed) + stats.speed;
    state.roadSpeed = state.baseSpeed;
    state.previousSpeed = state.roadSpeed;
    state.maxBaseSpeed = (state.careerJob?.maxSpeed ?? LEVELS[state.level].maxSpeed) + stats.speed;
    state.laneIndex = 1;
    state.targetLaneIndex = 1;
    state.nitro = 100;
    state.nitroHeld = false;
    pointerNitro = false;
    state.boostFactor = 1;
    state.cameraShake = 0;
    state.nearMissChain = 0;
    state.roadPhase = 0;
    state.finishedCampaign = false;
    setupLapState();
    state.racePosition = 1;
    state.previousRacePosition = 1;
    state.overtakes = 0;
    state.cleanDoubles=0;state.doubleAt=-10;state.passTarget=null;

    playerCar.setLocalPosition(laneWorldX(1, 8), .05, 8);
    playerCar.setLocalEulerAngles(0,trackCurveAt(8),0);
    playerCar.flames.forEach((f) => (f.enabled = false));
    courseGates.forEach((g) => (g.enabled = false));
    if (CONTINUOUS_ROAD.loaded) {
      CONTINUOUS_ROAD.instances.forEach((seg, i) => {
        seg.enabled = true;
        seg.setLocalPosition(0, 0.02, CONTINUOUS_ROAD.startZ - i * CONTINUOUS_ROAD.length);
      });
      roadSegments.forEach((seg) => (seg.enabled = true));
      floor.enabled = false;
      setTimeout(() => {
        if (CONTINUOUS_ROAD.loaded) roadSegments.forEach((seg) => (seg.enabled = false));
      }, 1400);
    } else {
      roadSegments.forEach((seg) => (seg.enabled = true));
      floor.enabled = true;
    }

    ui.gameOverOverlay?.classList.add("hidden");
    countdownEl.style.display = "grid";
    pauseOverlay.style.display = "none";
    pauseBtn.textContent = "Ⅱ";

    applyLevelTheme(state.level);
    director?.reset(road()?.surface==="wet");
    const roadPlan=challenges?.reset(levelRaceDistance());
    service?.reset(levelRaceDistance(),roadPlan);
    document.body.classList.toggle("rain-race", state.careerJob?.weather === "rain" || road()?.surface==="wet");
    if (state.careerJob?.weather === "fog") { app.scene.fog.start = 35; app.scene.fog.end = 170; }
    $("missionHud").textContent = state.careerJob ? `${state.careerJob.title} · ${missionGoal(state.careerJob)}` : "Contact costs speed. Recover and keep racing.";
    showLevelBanner(state.level);
    initRivals();
    strategy?.reset(levelRaceDistance(),roadPlan);
    if(city&&strategy)world?.theme(city,null);
    audio.startEngine();
    updateHUD();
    setOverlayState();
  }

  function startGame() {
    if (routeSelect?.value === "career" && !career.data.driver) { openCareer(); return; }
    audio.ensure();
    ui.startOverlay?.classList.add("hidden");
    resetWorld();
    setOverlayState();
  }

  function endGame(win = false) {
    if (state.mode === "ended") return;
    window.BayStreet?.wheels(playerCar,0);
    state.mode = "ended";
    service?.hide();strategy?.hide();director?.hide();
    challenges?.hide();
    playerCar.flames.forEach((f) => (f.enabled = false));
    countdownEl.style.display = "none";
    levelOverlay.style.display = "none";
    pauseOverlay.style.display = "none";
    const result = state.careerJob ? career.result(state.careerJob, {time:state.raceTime,condition:state.careerJob.goal==="delivery"?Math.min(state.deliveryFloor??100,state.condition):state.condition,boostSeconds:state.boostSeconds,position:state.levelDistance>=levelRaceDistance()?state.racePosition:calculateRacePosition()}) : null;
    if (result) win = result.success;
    if (win) audio.sfxLevel();
    audio.stopEngine();
    audio.stopMusic();
    clearPursuit();
    const special=!!state.city||state.format==="cut"||state.format==="long";
    if (ui.gameOverTitle) ui.gameOverTitle.textContent=state.city&&state.format==="standard"?state.city.title+(win?" · Podium":" · Finished"):special?(state.format==="cut"?(win?"Last car standing":"Eliminated"):(win?"Endurance podium":"Endurance complete")):result?(win?"Job Complete!":"Try This Job Again"):
      !win?"Finish in the top three":state.finishedCampaign?(stage()?"World Tour Complete!":"Classic Complete!"):
      ["","Gold","Silver","Bronze"][state.racePosition]+" · "+LEVELS[state.level].title;
    const next=$("nextStreetBtn");
    next.classList.toggle("hidden",special||!!result||!win||state.finishedCampaign);
    if(!special && !result && win && !state.finishedCampaign)next.textContent="Next · "+LEVELS[state.level+1].title+" →";
    const coinReward = result ? result.payment : Math.max(20, Math.floor(state.score / 320) + tier() * 35 + (win ? 500 : 0));
    if(result) career.settle(profile,saveProfile);
    else profile.coins = Math.min(9999999, profile.coins + coinReward);
    profile.bestScore = Math.max(profile.bestScore, Math.floor(state.score));
    saveProfile();
    refreshGarageUi();
    if (ui.finalStats) {
      const progress = state.city?state.city.title:state.careerJob
        ? `Job: ${career.JOBS.indexOf(state.careerJob) + 1}/${career.JOBS.length}`
        : stage() ? `Stage ${state.level-firstTour+1}/${LEVELS.length-firstTour}` : `Level: ${state.level + 1}/${firstTour}`;
      ui.finalStats.textContent =
        `Final Score: ${Math.floor(state.score)} • Position: ${state.racePosition}/${state.rivalsTotal + 1} • Laps: ${state.passedFinishLines}/${state.totalLaps} • Checkpoints: ${state.passedCheckpoints} • Overtakes: ${state.overtakes} ${state.cleanDoubles?'• Clean doubles '+state.cleanDoubles+' ':''}• Road coins: ${state.runCoins||0} • Coins Earned: ${coinReward} • Total Coins: ${Math.floor(profile.coins)} • ${progress}${state.lastStage?" • "+state.lastStage:""}`;
    }
    $("careerResult").textContent = result ? `${win ? state.careerJob.outro : "Mara · The garage is still here. Bring what you learned and try again."}  ${state.raceTime.toFixed(1)}s · ${Math.round(state.condition)}% condition · ${state.boostSeconds.toFixed(1)}s under boost · +${result.reputation} reputation.` : `${state.impacts} contacts · ${state.raceTime.toFixed(1)}s · ${Math.round(state.condition)}% condition`;
    if(state.city&&state.format==="standard")$("careerResult").textContent=state.repairs+" pit visits · "+Math.round(state.rubber)+"% tyres remaining";
    else if(special)$("careerResult").textContent=(state.format==="cut"?"Elimination":"Endurance")+" · "+state.raceTime.toFixed(1)+"s · "+Math.floor(state.levelDistance)+" m · Garage coins saved";
    else if(!result)$("careerResult").textContent=!win?"Try this street again. Only first, second or third earns a podium.":
      !state.podium.saved?"Podium earned for this session. Browser storage unavailable.":
      state.finishedCampaign?"Every street in this series has a podium. Replay any street for gold.":
      "Podium saved here. "+LEVELS[state.level+1].title+" is open.";
    $("nextJobBtn").classList.toggle("hidden", !result || !win || chosenJob >= career.JOBS.length - 1);
    refreshCareerUi();
    ui.gameOverOverlay?.classList.remove("hidden");
    setOverlayState();
    postScore(true);
    if(result?.first && state.careerJob.id==="first-green") bay?.play(career.data.driver.body,true,()=> $("nextJobBtn").focus());
  }

  function advanceLevel() {
    if(state.mode==="ended")return;
    // Rank at the finish line, without the in-race HUD's four-metre tolerance.
    const finish=levelRaceDistance();
    const fraction=Math.max(0,1-Math.max(0,state.levelDistance-finish)/Math.max(.001,state.lastStep||1));
    state.racePosition=1+rivalCars.filter(car=>car.crossed ||
      (Number.isFinite(car.beforeStep)?car.beforeStep+(car.progress-car.beforeStep)*fraction:car.progress)>finish).length;
    if(state.careerJob){endGame();return;}
    if(state.format!=="standard"){endGame(state.racePosition<=(state.format==="cut"?1:3));return;}
    state.lastStage=finishStage();
    if(state.city){endGame(state.racePosition<=3);return;}
    state.podium=ladder.finish(state.level,state.racePosition);
    const passed=state.podium.passed;
    state.finishedCampaign=passed && state.level===ladder.end(state.level);
    if(passed)state.score+=LEVELS[state.level].bonus;
    if(state.finishedCampaign)state.score+=5000;
    endGame(passed);
  }

  $("nextStreetBtn")?.addEventListener("click",()=>{
    if(state.mode!=="ended" || state.careerJob || !state.podium?.passed || state.level>=ladder.end(state.level))return;
    routeSelect.value=String(state.level+1);
    startGame();
  });

  let pausedMode = null;
  function togglePause(force = null) {
    if (!["running", "countdown", "paused"].includes(state.mode)) return;
    const shouldPause = force === null ? state.mode !== "paused" : !!force;
    if (shouldPause && state.mode !== "paused") pausedMode = state.mode;
    state.mode = shouldPause ? "paused" : pausedMode === "countdown" ? "countdown" : "running";
    pauseOverlay.style.display = shouldPause ? "grid" : "none";
    pauseBtn.textContent = shouldPause ? "▶" : "Ⅱ";
    if (shouldPause) { clearPedals(); audio.pause(); }
    else audio.resume();
    if (shouldPause) { pointerBrake = false; pointerNitro = false; state.brakeHeld = false; state.nitroHeld = false; }
  }

  function moveLeft() {
    if (state.mode !== "running" && state.mode !== "countdown") return;
    state.targetLaneIndex = Math.max(0, state.targetLaneIndex - 1);
    audio.sfxLane();
  }

  function moveRight() {
    if (state.mode !== "running" && state.mode !== "countdown") return;
    state.targetLaneIndex = Math.min(2, state.targetLaneIndex + 1);
    audio.sfxLane();
  }

  // One stick excursion changes one lane, just like the keyboard and swipe controls.
  const wheel = {lane:0,manual:false,gas:0,brake:0,boost:false,armed:false};
  function clearPedals(){
    Object.assign(wheel,{lane:0,manual:false,gas:0,brake:0,boost:false,armed:false});
  }
  function raceMenu(){
    for(const id of ["helpPanel","careerPanel","garagePanel"]){
      if(!$(id).classList.contains("hidden"))return $(id);
    }
    return state.mode==="paused"?pauseOverlay:state.mode==="ended"?ui.gameOverOverlay:ui.startOverlay;
  }
  const racePad=window.MovementPad?.({
    storageKey:"wga_racer_controller_v1",steer:"Flick once per lane",
    south:"Accelerate · or RT",east:"Brake · or LT",west:"Hold for Nitro",north:"Toggle sound",
    instructions:"Auto throttle until you use RT or A. Release to coast. Keyboard or touch driving restores auto throttle.",
    activePlay:()=>state.mode==="running"||state.mode==="countdown",
    menu:raceMenu,preferred:menu=>$( {startOverlay:"startBtn",pauseOverlay:"resumeBtn",careerPanel:"careerStartBtn",gameOverOverlay:"restartBtn"}[menu.id]||"helpCloseBtn"),
    allowed:b=>!b.closest("#garagePanel")||b.id==="garageCloseBtn",
    back(menu,key){
      if(menu===pauseOverlay && (key==="start"||key==="east"))togglePause(false);
      else if(key==="east")menu.querySelector("#careerCloseBtn,#garageCloseBtn,#helpCloseBtn,#changeStreetBtn")?.click();
    },
    setPaused:togglePause,release:clearPedals,openMap:()=>muteBtn.click(),
    jump(){},dash(){},fire(){},
    move(x){
      if(Math.abs(x)<.19)wheel.lane=0;
      const direction=Math.sign(x);
      if(wheel.armed && Math.abs(x)>=.48 && direction!==wheel.lane){
        wheel.lane=direction;
        direction<0?moveLeft():moveRight();
      }
    },
    pedals(down,lt,rt,swapped){
      const gas=down("south")?1:rt>=.08?rt:0;
      const brake=down(swapped?"west":"east")?1:lt>=.08?lt:0;
      const boost=down(swapped?"east":"west");
      // A held over from Play or Resume must not take over acceleration.
      if(!wheel.armed){wheel.armed=!gas&&!brake&&!boost;return;}
      if(gas)wheel.manual=true;
      wheel.gas=gas;wheel.brake=brake;wheel.boost=boost;
    }
  });
  let pointerNitro = false;
  let pointerBrake = false;
  function setNitro(on) {
    pointerNitro = on;
    if (state.mode !== "running") {
      state.nitroHeld = false;
      return;
    }
    state.nitroHeld = on;
  }

  function bindPress(btn, onDown, onUp) {
    if (!btn) return;
    const down = (e) => {
      e.preventDefault();
      audio.ensure();
      try { btn.setPointerCapture(e.pointerId); } catch {}
      onDown();
    };
    const up = (e) => {
      e.preventDefault();
      onUp?.();
    };
    btn.addEventListener("pointerdown", down);
    btn.addEventListener("pointerup", up);
    btn.addEventListener("pointercancel", up);
    btn.addEventListener("pointerleave", up);
  }

  for(const control of [ui.leftBtn,ui.rightBtn,ui.nitroBtn,$("brakeBtn"),canvas])
    control?.addEventListener("pointerdown",()=>{wheel.manual=false;});
  bindPress(ui.leftBtn, moveLeft);
  bindPress(ui.rightBtn, moveRight);
  bindPress(ui.nitroBtn, () => setNitro(true), () => setNitro(false));
  bindPress($("brakeBtn"), () => { pointerBrake = true; }, () => { pointerBrake = false; });
  ui.startBtn?.addEventListener("click", startGame);
  ui.restartBtn?.addEventListener("click", () => { audio.ensure(); resetWorld(true); });
  pauseBtn.addEventListener("click", () => togglePause());
  $("resumeBtn")?.addEventListener("click", () => togglePause(false));

  let touchStart = null;
  canvas.addEventListener("pointerdown", (e) => { touchStart = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener("pointerup", (e) => {
    if (!touchStart) return;
    const dx = e.clientX - touchStart.x;
    const dy = e.clientY - touchStart.y;
    if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy) * 1.2) dx < 0 ? moveLeft() : moveRight();
    touchStart = null;
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { pointerNitro = false; state.nitroHeld = false; togglePause(true); audio.pause(); }
  });
  window.addEventListener("blur", () => { pointerNitro = false; state.nitroHeld = false; togglePause(true); });
  document.addEventListener("keydown", (e) => {
    if (!$("careerPanel").classList.contains("hidden")) {
      if (e.code === "Escape") { e.preventDefault(); $("careerCloseBtn").click(); }
      if (e.code === "Tab") {
        const controls = [...$("careerPanel").querySelectorAll("button:not(:disabled),input,select")];
        const first = controls[0], last = controls.at(-1);
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
      return;
    }
    if (!$("garagePanel").classList.contains("hidden")) {
      if (e.code === "Escape") { e.preventDefault(); $("garageCloseBtn").click(); $("garageBtn").focus(); }
      return;
    }
    if (["INPUT","SELECT","TEXTAREA"].includes(e.target?.tagName)) return;
    if (["ArrowLeft","ArrowRight","ArrowDown","KeyS","KeyA","KeyD","Space","ShiftLeft","ShiftRight","KeyP","Escape","KeyM"].includes(e.code)) e.preventDefault();
    audio.ensure();
    if (e.code === "KeyP" || e.code === "Escape") togglePause();
    if (e.code === "KeyM") audio.toggleMute();
  });

  function handleKeyboard() {
    if (app.keyboard.wasPressed(pc.KEY_LEFT) || app.keyboard.wasPressed(pc.KEY_A)) moveLeft();
    if (app.keyboard.wasPressed(pc.KEY_RIGHT) || app.keyboard.wasPressed(pc.KEY_D)) moveRight();
    const braking = pointerBrake || app.keyboard.isPressed(pc.KEY_DOWN) || app.keyboard.isPressed(pc.KEY_S);
    const boosting = pointerNitro || app.keyboard.isPressed(pc.KEY_SPACE) || app.keyboard.isPressed(pc.KEY_SHIFT);
    if(braking||boosting||[pc.KEY_LEFT,pc.KEY_RIGHT,pc.KEY_A,pc.KEY_D].some(k=>app.keyboard.isPressed(k)))wheel.manual=false;
    state.brakePressure = braking?1:wheel.brake;
    state.brakeHeld = state.brakePressure>0;
    state.nitroHeld = !state.brakeHeld && (boosting || wheel.boost);
  }

  function rectHit(ax, az, aw, al, bx, bz, bw, bl) {
    return Math.abs(ax - bx) < (aw + bw) * 0.5 && Math.abs(az - bz) < (al + bl) * 0.5;
  }

  function resolveContact(other, otherSpeed = 0, hazard = false) {
    if(state.serviceTime>0||other.stop>0)return false;
    if(Math.abs((state.jumpHeight||0)-(other.lift||0))>1.6)return false;
    if (state.mode !== "running" || state.contactCooldown > 0 || (other.contactCooldown || 0) > 0) return false;
    const p = playerCar.getLocalPosition(), op = other.getLocalPosition();
    const impact = driving.contact({dx:p.x-op.x,dz:p.z-op.z,playerSpeed:state.roadSpeed,otherSpeed,
      heavy:other.modelIndex === 1,hazard});
    state.contactCooldown = .5;
    other.contactCooldown = 1.15;
    state.impacts++;
    state.condition = Math.max(0, state.condition - impact.damage);
    director?.hit(op.x-p.x,impact.damage);service?.hit(op.x-p.x,impact.damage,op.z<p.z?-1:1);
    state.impactFactor = Math.max(.3, Math.min(state.impactFactor, impact.speedFactor));
    state.roadSpeed *= impact.speedFactor;
    state.impactVelocity += impact.push;
    state.nearMissChain = 0;
    state.cameraShake = Math.max(state.cameraShake, .16 + impact.severity * .35);
    if (!hazard) {
      // Rear contact pushes the leading car forward; side contact makes it back off.
      other.impactFactor = impact.side ? .72 : .9;
      const direction = op.z <= p.z ? -1 : 1;
      if (other.isRival) other.progress -= direction * 4.8 * driving.DISTANCE_SCALE;
      op.z += direction * 4.8;
      op.x -= impact.push * .28;
      other.setLocalPosition(op);
      other.laneIndex = chooseRivalLane(other, op.z);
    }
    audio.sfxCrash();
    createPopText(impact.side ? "SCRAPE · HOLD YOUR LINE" : "IMPACT · RECOVER", p.x, 2.5, p.z - 4, "#ffb86b");
    return true;
  }

  function updateHUD() {
    const coinHud = $("coinHudValue");
    const posEl = $("positionValue");
    const rivalEl = $("rivalValue");
    const overtakesEl = $("overtakeValue");
    if (coinHud) coinHud.textContent = Math.floor(profile.coins).toLocaleString();
    if (posEl) posEl.textContent = state.rivalsTotal ? `${state.racePosition}/${state.rivalsTotal + 1}` : "SOLO";
    if (rivalEl) rivalEl.textContent = state.rivalsTotal ? `${Math.max(0, state.racePosition - 1)} ahead` : "Drive the objective";
    if (overtakesEl) overtakesEl.textContent = state.passTarget?
      `Pass another · ${Math.ceil(state.passUntil-state.raceTime)}s`:
      state.raceTime-state.doubleAt<3?`Clean doubles ×${state.cleanDoubles}`:`${state.overtakes} overtakes`;
    const nearest = rivalCars.reduce((best, r) => Math.min(best, Math.abs(r.progress-state.levelDistance)), Infinity);
    $("driveStatus").textContent = `G${Math.max(1,Math.min(6,Math.floor((state.roadSpeed-28)/13)+1))} · ${Math.round(state.condition)}% · ${state.brakeHeld ? "BRAKING" : state.impactFactor < .97 ? "RECOVERING" : state.slingshot>0 ? "SLINGSHOT" : state.draftTime>=1 ? "CHANGE LANE" : state.drafting ? "DRAFT "+Math.floor(state.draftTime*100)+"%" : state.boostFactor>1 ? "NITRO" : "GRIP"}${Number.isFinite(nearest) ? ` · gap ${(nearest/Math.max(1,state.roadSpeed*driving.DISTANCE_SCALE)).toFixed(1)}s` : ""}`;
    if(road()){
      const bend=tour.turn(road(),state.roadS+Math.min(28,state.roadSpeed*.48));
      const cue=Math.abs(bend)<.25?"STRAIGHT":bend>0?"RIGHT →":"← LEFT";
      $("missionHud").textContent=cue+" · "+road().surface+" · "+(state.raceTime-state.stageStart).toFixed(1)+"s"+(state.corner?.slip>.5?" · SLIDING":"");
    }
    if (state.careerJob) $("missionHud").textContent = `${state.careerJob.id==="first-green"?sectors.filter(([m])=>m<=state.levelDistance).at(-1)[1]:state.careerJob.title} · ${state.raceTime.toFixed(1)}s${state.careerJob.goal === "test" ? ` · boost ${state.boostSeconds.toFixed(1)}/${state.careerJob.limit}s` : ""} · ${missionGoal(state.careerJob)}`;
    if (ui.score) ui.score.textContent = Math.floor(state.score).toString();
    if (ui.speed) ui.speed.textContent = Math.floor(state.roadSpeed * (state.careerJob ? 3.6 : 6)).toString();
    const lapEl = $("lapValue");
    const checkpointEl = $("checkpointValue");
    if (lapEl) lapEl.textContent = `LAP ${state.currentLap}/${state.totalLaps}`;
    if (checkpointEl) checkpointEl.textContent = `CP ${Math.min(state.checkpointIndex + 1, state.checkpointCount)}/${state.checkpointCount}`;
    if (ui.distance) {
      ui.distance.textContent = `${Math.floor(state.lapDistance)}/${levelLapLength()} m`;
    }
    if (ui.nitroFill) ui.nitroFill.style.transform = `scaleX(${Math.max(0, state.nitro / 100)})`;
    updatePremiumHud();
  }

  function updateCountdown(dt) {
    if (state.mode !== "countdown") return;
    state.countdown -= dt;
    if (state.countdown > 2.4) countdownEl.textContent = "3";
    else if (state.countdown > 1.4) countdownEl.textContent = "2";
    else if (state.countdown > 0.4) countdownEl.textContent = "1";
    else if (state.countdown > 0) countdownEl.textContent = "GO!";
    else {
      countdownEl.style.display = "none";
      state.mode = "running";
      // Clear the briefing as the lights change so it never hides approaching cars.
      state.levelBanner = 0;
      levelOverlay.style.display = "none";
      levelOverlay.style.opacity = "1";
      toast("Race started!");
    }
  }

  function updateLevelBanner(dt) {
    if (state.levelBanner <= 0) return;
    state.levelBanner -= dt;
    levelOverlay.style.display = "block";
    levelOverlay.style.opacity = String(Math.min(1, state.levelBanner));
    if (state.levelBanner <= 0) {
      levelOverlay.style.display = "none";
      levelOverlay.style.opacity = "1";
    }
  }


  function animateDriverSprite(car, seed = 0, aggressive = false) {
    if (!car || !car.driverSprite || !car.driverFrames) return;
    const speedFrame = state.nitroHeld && car === playerCar ? 2 : Math.floor((state.elapsed * (aggressive ? 4.4 : 3.1) + seed) % car.driverFrames.length);
    const key = car.driverFrames[speedFrame];
    if (car.driverSprite.spriteKey !== key) {
      car.driverSprite.spriteKey = key;
      applySpriteTarget(car.driverSprite);
    }
    // Small cockpit motion so the driver feels alive.
    const lean = Math.sin(state.elapsed * 5 + seed) * (aggressive ? 1.6 : 0.9);
    car.driverSprite.setLocalEulerAngles(-90, 0, lean);
  }

  // A tow is earned only behind the same visible vehicle. Pull out while
  // still in range to turn it into a short acceleration bonus.
  function updateDraft(dt,pos) {
    state.slingshot=Math.max(0,(state.slingshot||0)-dt);
    const previous=state.draftTarget;
    let target=null,nearest=23;
    const eligible=!state.serviceTime&&!state.brakeHeld && state.contactCooldown<=0 && state.impactFactor>.97;
    if(eligible){
      for(const group of [trafficCars,rivalCars])for(const car of group){
        if(!car.enabled)continue;
        const p=car.getLocalPosition(),gap=pos.z-p.z;
        if(gap>=6 && gap<nearest && Math.abs(pos.x-p.x)<1.48){target=car;nearest=gap;}
      }
    }
    if(eligible && previous && previous!==target && state.draftTime>=1 &&
       (trafficCars.includes(previous)||rivalCars.includes(previous)) && previous.enabled){
      const p=previous.getLocalPosition(),gap=pos.z-p.z;
      if(gap>=4 && gap<=23 && Math.abs(pos.x-p.x)>=1.48 && state.targetLaneIndex!==state.draftLane){
        state.slingshot=1.45;
        state.nitro=Math.min(100,state.nitro+14);
        toast("Slingshot · Nitro bonus");
      }
    }
    state.draftTime=target ? Math.min(1,(target===previous?state.draftTime:0)+dt) : 0;
    if(target && target!==previous)state.draftLane=state.targetLaneIndex;
    state.draftTarget=target;
    state.drafting=!!target;
    if(!eligible)state.slingshot=0;
  }

  function updatePlayer(dt) {
    const pos = playerCar.getLocalPosition();
    const targetZ = 8;
    let targetX = laneWorldX(state.targetLaneIndex, targetZ);
    if(state.pitLock){state.targetLaneIndex=2;targetX=laneWorldX(2,targetZ);}
    else if(state.fork&&!state.fork.fast){
      const t=Math.max(0,state.levelDistance-state.fork.start)/51;
      targetX-=(state.fork.lane-1)*1.05*Math.sin(t*Math.PI*2)**2;
    }
    const oldX = pos.x;
    const wet = director?state.weatherAmount>.32:state.careerJob?.weather === "rain" || road()?.surface==="wet";
    state.corner=road()?tour.pace(wet && road().surface!=="wet"?{...road(),surface:"wet"}:road(),state.roadS,state.targetLaneIndex,state.roadSpeed):null;
    const tyre=window.RaceStrategy?.rate(state.compound,state.weatherAmount)||{grip:1,pace:1};
    const grip = (state.thermal?.grip||1)*tyre.grip*(state.corner?.traction ?? (wet ? .78 : 1))*(1-.13*(state.weatherAmount||0))*(.72+.28*(state.rubber??100)/100);
    const drift=state.fork||state.serviceTime?0:state.corner ? -state.corner.bend*state.corner.slip*.85 : 0;
    state.contactCooldown = Math.max(0, state.contactCooldown - dt);
    state.impactFactor = driving.recover(state.impactFactor, dt);
    pos.x += (targetX + drift - pos.x) * Math.min(1, dt * (10.5 + selectedCarStats().handling * 0.55) * grip);
    pos.x += state.impactVelocity * dt;
    state.impactVelocity *= Math.exp(-dt * (wet ? 3.5 : 5));
    pos.x = pc.math.clamp(pos.x, laneWorldX(0,targetZ)-1.1, laneWorldX(2,targetZ)+1.1);
    if(state.fork&&state.levelDistance>state.fork.start+4){
      pos.x=pc.math.clamp(pos.x,targetX-.31,targetX+.31);
    }
    if(state.serviceTime>0){pos.x=laneWorldX(2,targetZ);state.impactVelocity=0;}
    pos.z += (targetZ - pos.z) * Math.min(1, dt * 5);
    const bob = Math.sin(state.elapsed * state.roadSpeed * 0.22) * 0.035;
    pos.y = .05 + (window.BayStreet?.lift(state.serviceTime)||0) + trackCrestAt(targetZ) * 0.22 + bob + (state.jumpHeight||0) + (state.deck||0);
    playerCar.setLocalPosition(pos);

    const lateralVel = (pos.x - oldX) / Math.max(0.001, dt);
    const steer=pc.math.clamp(lateralVel*.52,-11,11);
    state.steer=(state.steer||0)+(steer-(state.steer||0))*Math.min(1,dt*13);
    const tilt = quality.reducedMotion?0:-state.steer*.28;
    const pitch = pc.math.clamp((state.roadSpeed - (state.previousSpeed ?? state.roadSpeed)) * 1.2, -3, 3);
    state.previousSpeed = state.roadSpeed;
    playerCar.setLocalEulerAngles(pitch+(state.jumpPitch||0), trackCurveAt(8)+drift*7-state.steer - state.impactVelocity * .6, tilt);

    playerCar.wheelSpin -= state.roadSpeed * dt * 127;
    if(playerCar.stopLamp){
      const power=state.brakeHeld?5:1.1;
      if(playerCar.stopLamp.emissiveIntensity!==power){
        playerCar.stopLamp.emissiveIntensity=power;
        playerCar.stopLamp.update();
      }
    }
    playerCar.wheels.forEach((w) => w.setLocalEulerAngles(playerCar.wheelSpin, w.name?.startsWith("Wheel_F")?-state.steer:0, playerCar.glbWheels ? 0 : 90));
    animateDriverSprite(playerCar, 0, state.nitroHeld);

    updateDraft(dt,pos);
    if (!state.serviceTime && state.nitroHeld && state.nitro > 0 && (state.boostFactor > 1 || state.nitro >= 8) && !state.brakeHeld) {
      state.boostSeconds += dt;
      state.nitro -= dt * Math.max(16, 26 - selectedCarStats().nitro * 0.9);
      state.boostFactor = 1.48 + selectedCarStats().nitro * 0.018;
      playerCar.flames.forEach((f, i) => {
        f.enabled = !night;
        f.setLocalScale(0.75 + Math.random() * 0.16, 0.75 + Math.random() * 0.16, 0.75);
        f.setLocalPosition(i ? 0.45 : -0.45, 0.68, 2.55 + Math.random() * 0.18);
      });
      camera.camera.fov += ((quality.reducedMotion?58:64) - camera.camera.fov) * Math.min(1, dt * 4);
    } else {
      state.boostFactor = 1;
      state.nitro += dt * (9.5 + selectedCarStats().nitro * 0.45);
      playerCar.flames.forEach((f) => (f.enabled = false));
      camera.camera.fov += (58 - camera.camera.fov) * Math.min(1, dt * 3);
    }

    state.nitro = pc.math.clamp(state.nitro, 0, 100);
    const throttle = wheel.manual ? .60+.40*wheel.gas : 1;
    const pedalFactor = state.brakeHeld
      ? throttle + ((wet ? .56 : .43) - throttle) * (state.brakePressure || 1)
      : state.boostFactor > 1 ? 1 : throttle;
    const targetSpeed = (state.thermal?.pace||1)*tyre.pace*state.baseSpeed * (state.shortBoost>0?1.48:state.fork?.fast===false?.88:1) * (state.corner?.factor??1) * state.boostFactor * (state.slingshot>0?1.14:1) * state.impactFactor * pedalFactor;
    const desiredSpeed = state.serviceTime>0?0:state.pitLock?Math.min(targetSpeed,38):state.brakeHeld ? Math.min(state.roadSpeed,targetSpeed) : targetSpeed;
    state.roadSpeed = driving.approachSpeed(state.roadSpeed, desiredSpeed*(1-.16*Math.max(0,35-(state.rubber??100))/35), dt, state.brakeHeld ? (wet ? 24 : 36) : 23);
    if (Math.abs(pos.x - targetX) < 0.24) state.laneIndex = state.targetLaneIndex;
  }

  function updateRoad(dt) {
    if(road()){
      state.roadS+=state.roadSpeed*dt;
      if(world)world.update(state.roadS,playerCar.getLocalPosition(),state.corner?.slip||0,dt,state.weatherAmount);
      return;
    }
    updateContinuousRoadTrack(dt);
    state.roadPhase += dt * state.roadSpeed * 0.018;

    roadSegments.forEach((seg) => {
      const p = seg.getLocalPosition();
      p.z += state.roadSpeed * dt;
      if (p.z > 54) p.z -= 448;
      p.x = roadCenterAt(p.z);
      p.y = trackCrestAt(p.z) * 0.28;
      seg.setLocalPosition(p);
      seg.setLocalEulerAngles(trackCrestAt(p.z) * -2.6, trackCurveAt(p.z), trackBankAt(p.z));
    });

    roadsideLights.forEach((l) => {
      const p = l.getLocalPosition();
      p.z += state.roadSpeed * dt;
      if (p.z > 28) p.z -= 420;
      p.x = roadCenterAt(p.z) + l.side * 9.4;
      p.y = trackCrestAt(p.z) * 0.24;
      l.setLocalPosition(p);
      l.setLocalEulerAngles(0, trackCurveAt(p.z) * 0.4, 0);
      const pulse = 0.86 + Math.sin(state.elapsed * 8 + p.z) * 0.12;
      l.setLocalScale(pulse, 1, pulse);
    });

    signs.forEach((sign) => {
      const p = sign.getLocalPosition();
      p.z += state.roadSpeed * dt;
      if (p.z > 28) p.z -= 390;
      p.x = roadCenterAt(p.z) + sign.offset;
      p.y = trackCrestAt(p.z) * 0.25;
      sign.setLocalPosition(p);
      sign.setLocalEulerAngles(0, (sign.side > 0 ? -12 : 12) + trackCurveAt(p.z) * 0.35, 0);
    });

    mountains.forEach((m) => {
      const p = m.getLocalPosition();
      p.z += state.roadSpeed * dt * 0.48;
      if (p.z > 34) p.z -= 390;
      p.x = roadCenterAt(p.z) + m.offset;
      p.y = Math.max(0, trackCrestAt(p.z) * 0.2);
      m.setLocalPosition(p);
    });

    scenery.forEach((obj, i) => {
      const p = obj.getLocalPosition();
      p.z += state.roadSpeed * dt * 0.62;
      if (p.z > 30) p.z -= 510;
      p.x = roadCenterAt(p.z) + obj.offset;
      p.y = Math.max(0, trackCrestAt(p.z) * 0.22);
      obj.setLocalPosition(p);
      if (obj.anim === "sway") {
        obj.setLocalEulerAngles(Math.sin(state.elapsed * 1.2 + obj.phase) * 2.2, 0, Math.sin(state.elapsed * 1.4 + i) * 1.4);
      } else if (obj.anim === "pulse") {
        const s = obj.baseScale * (0.96 + Math.sin(state.elapsed * 4 + obj.phase) * 0.06);
        obj.setLocalScale(s, obj.baseScale, s);
      } else if (obj.turnToRoad) {
        obj.setLocalEulerAngles(0, obj.side > 0 ? -90 : 90, 0);
      } else if (obj.turnToRoad) {
        obj.setLocalEulerAngles(0, obj.side > 0 ? -90 : 90, 0);
      }
    });

    // Speed line glows
    for (let i = speedLines.length - 1; i >= 0; i--) {
      const sl = speedLines[i];
      sl.life -= dt;
      sl.entity.setLocalPosition(sl.x, 1.2 + Math.random() * 1.2, sl.z);
      sl.z += state.roadSpeed * dt * 2.6;
      sl.entity.setLocalScale(0.08, 1.6 + Math.random() * 0.4, 1);
      if (sl.z > 16 || sl.life <= 0) {
        sl.entity.destroy();
        speedLines.splice(i, 1);
      }
    }
    if (state.mode === "running" && state.boostFactor > 1.1 && speedLines.length < 14) {
      const e = makePlane(root, "speedLine", new pc.Vec3(0.12, 1.9, 1), new pc.Vec3((Math.random()-0.5) * 6, 1.6, -12 - Math.random() * 12), mat.nitro);
      e.setLocalEulerAngles(0, 0, 0);
      registerSpriteTarget(e, "speed", true);
      speedLines.push({ entity: e, x: (Math.random()-0.5) * 6, z: -12 - Math.random() * 12, life: 0.5 });
    }
  }

  function updateSpawns(dt) {
    const spec = LEVELS[state.level] || LEVELS[0];
    state.trafficTimer += dt;
    state.pickupTimer += dt;
    state.hazardTimer += dt;
    state.difficultyTimer += dt;

    const spawnInterval = Math.max(state.careerJob?.id ? .34 : 1.28, spec.spawnBase - (state.baseSpeed - spec.baseSpeed) * 0.0125);
    if (!["forest","dunes","alpine"].includes(stage()?.landmark) && state.trafficTimer >= spawnInterval) {
      state.trafficTimer = 0;
      spawnTrafficCar();
      if (state.careerJob && state.baseSpeed > spec.baseSpeed + 12 && Math.random() > 0.62) spawnTrafficCar();
    }

    if (state.pickupTimer >= spec.pickupRate) {
      state.pickupTimer = 0;
      if (Math.random() > 0.18) spawnPickup();
    }

    if (state.difficultyTimer >= 3.4) {
      state.difficultyTimer = 0;
      state.baseSpeed = Math.min(state.maxBaseSpeed, state.baseSpeed + 1.65 + tier() * 0.08);
    }
  }

  function updateTraffic(dt) {
    const playerPos = playerCar.getLocalPosition();

    for (let i = trafficCars.length - 1; i >= 0; i--) {
      const car = trafficCars[i];
      const p = car.getLocalPosition();
      car.contactCooldown = Math.max(0, (car.contactCooldown || 0) - dt);
      car.impactFactor = driving.recover(car.impactFactor ?? 1, dt);
      let targetSpeed = state.baseSpeed * car.cruiseRatio;
      for (const other of [...trafficCars, ...rivalCars]) {
        if (other === car || other.laneIndex !== car.laneIndex) continue;
        targetSpeed = driving.followingSpeed(targetSpeed, car.baseSpeed, p.z-other.getLocalPosition().z, other.rivalSpeed ?? other.baseSpeed);
      }
      car.baseSpeed = driving.approachSpeed(car.baseSpeed, targetSpeed * car.impactFactor, dt);
      p.z += (state.roadSpeed - car.baseSpeed) * dt;
      // Divert civilian cars onto the shoulder before a closure. Keep the
      // opening clear and retire them only once they have left the road.
      const along=state.levelDistance+(8-p.z)*driving.DISTANCE_SCALE;
      if(!car.exitSide && state.events.some(e=>e.blocked.length && e.at>=along && e.at-along<160))
        car.exitSide=car.laneIndex===0?-1:1;
      if(car.exitSide){
        car.exitX=(car.exitX??state.laneX[car.laneIndex])+car.exitSide*dt*14;
        if(Math.abs(car.exitX)>10){car.destroy();trafficCars.splice(i,1);continue}
        car.setLocalPosition(roadCenterAt(p.z)+car.exitX,.05,p.z);
        car.setLocalEulerAngles(0,trackCurveAt(p.z)-car.exitSide*18,0);
        continue;
      }
      const branchOffset=challenges?.branch(car,along)||0;
      if(strategy?.reserve(along)&&car.laneIndex===2)car.laneIndex=1;
      const targetX = laneWorldX(car.laneIndex, p.z)+branchOffset;
      {const center=roadCenterAt(p.z);p.x+=center-car.lastCenter;car.lastCenter=center;}

      if (!car.nextLaneTimer) car.nextLaneTimer = 1.2 + Math.random() * 2.8;
      car.nextLaneTimer -= dt;
      if (car.branch==null && car.nextLaneTimer <= 0 && p.z < -20 && Math.random() < car.aiAggression) {
        car.laneIndex = pc.math.clamp(car.laneIndex + (Math.random() > 0.5 ? 1 : -1), 0, 2);
        car.nextLaneTimer = 1.1 + Math.random() * 2.8;
      }

      p.x += (targetX - p.x) * Math.min(1, dt * (3.2 + tier() * 0.28));
      p.y = .05 + (car.deck||0) + trackCrestAt(p.z) * 0.22;
      car.setLocalPosition(p);
      car.setLocalEulerAngles(0, trackCurveAt(p.z)+Math.sin(state.elapsed * 3 + p.z) * 1.2, pc.math.clamp((targetX - p.x) * -1.2, -3, 3));
      car.wheelSpin += car.baseSpeed * dt * 220;
      car.wheels?.forEach((w) => w.setLocalEulerAngles(car.wheelSpin, 0, car.glbWheels ? 0 : 90));
      animateDriverSprite(car, i + car.laneIndex, car.aiAggression > 0.3);

      if(!car.passHeard && p.z>=playerPos.z && p.z<playerPos.z+4){
        car.passHeard=true;
        audio.sfxPass((p.x-playerPos.x)/4);
      }
      if (!car.nearMissAwarded && !(state.jumpHeight>1) && p.z > playerPos.z - 2.8 && p.z < playerPos.z + 4.8) {
        const dx = Math.abs(p.x - playerPos.x);
        if (dx > 2.22 && dx < 3.85 && !state.contactCooldown) {
          car.nearMissAwarded = true;
          state.nearMissChain=state.raceTime-state.lastClose<5?Math.min(5,state.nearMissChain+1):1;
          state.lastClose=state.raceTime;
          const bonus=(145+tier()*30)*state.nearMissChain;
          state.score += bonus;
          state.nitro = Math.min(100, state.nitro + 7);
          createPopText(`NEAR MISS +${bonus}`, playerPos.x, 2.6, playerPos.z - 4, "#3be1ff");
          toast(`Near miss chain x${Math.floor(state.nearMissChain)}`);
          audio.sfxNearMiss();
        }
      }

      if (p.z > 48 || p.z < -210) {
        car.destroy();
        trafficCars.splice(i, 1);
        if (p.z > 48) state.score += 35 + tier() * 8;
        continue;
      }

      if (rectHit(playerPos.x, playerPos.z, 2.18, 4.15, p.x, p.z, 2.16, 4.05)) {
        resolveContact(car, car.baseSpeed);
      }
    }
  }

  function updatePickups(dt) {
    const playerPos = playerCar.getLocalPosition();
    for (let i = pickups.length - 1; i >= 0; i--) {
      const pickup = pickups[i];
      const p = pickup.getLocalPosition();
      p.z += state.roadSpeed * dt;
      p.x = laneWorldX(pickup.laneIndex,p.z);
      p.y = 1.15 + trackCrestAt(p.z) * 0.22 + Math.sin(state.elapsed * 6 + i) * 0.22;
      pickup.setLocalPosition(p);
      pickup.setLocalEulerAngles(state.elapsed * 50, state.elapsed * 120, state.elapsed * 20);
      pickup.rings?.forEach((r, idx) => r.setLocalScale(1.2 + Math.sin(state.elapsed * 4 + idx) * 0.22, 1.2 + Math.sin(state.elapsed * 4 + idx) * 0.22, 1.2));

      if (p.z > 24) {
        pickup.destroy();
        pickups.splice(i, 1);
        continue;
      }

      if (!(state.jumpHeight>1.6) && rectHit(playerPos.x, playerPos.z, 2.0, 3.8, p.x, p.z, 1.45, 1.45)) {
        state.nitro = Math.min(100, state.nitro + 35);
        state.score += 90 + tier() * 20;
        createPopText("NITRO +35", p.x, 2.5, p.z, "#7ffcff");
        audio.sfxPickup();
        pickup.destroy();
        pickups.splice(i, 1);
      }
    }
  }

  // One reusable set of props. Patrol cars never enter the competitive grid.
  let equipment;
  function roadEquipment(){
    const paint=(hex,glow=0)=>{
      const color=new pc.Color().fromString("#"+hex);
      return makeMaterial({diffuse:color,emissive:color,emissiveIntensity:glow});
    };
    const black=paint("101729"),white=paint("edf5ff",.48),orange=paint("ff850c",.6),
      red=paint("ff1544",2),blue=paint("147aff",2),green=paint("32ffb0",1);
    function group(name){const e=new pc.Entity(name);root.addChild(e);e.enabled=false;return e}
    const box=(e,m,x,y,z,w,h,l)=>makeBox(e,"trim",new pc.Vec3(w,h,l),new pc.Vec3(x,y,z),m);
    function cruiser(){
      const e=group("Patrol");
      const model=instantiateGlb(importedModels.playerVariants[0]||importedModels.traffic[0]);
      if(model){
        e.addChild(model);
        model.forEach(node=>{
          for(const mi of node.render?.meshInstances||[]){
            if(!/paint|enamel|body|shell/i.test(mi.material.name))continue;
            const coat=mi.material.clone();
            coat.diffuse.set(.035,.065,.114);
            coat.metalness=.56;coat.gloss=.91;coat.update();
            mi.material=coat;model.once("destroy",()=>coat.destroy());
          }
        });
      }else{
      box(e,black,0,.56,0,2.1,.64,4.35);
      box(e,white,0,.74,0,2.14,.42,2.5);
      box(e,mat.windshield,0,1.09,-.1,1.74,.53,2.03);
      box(e,white,0,1.38,-.1,1.78,.09,1.97);
      }
      box(e,black,0,1.49,0,1.63,.12,.33);
      e.beacons=[box(e,red,-.42,1.59,0,.76,.17,.34),box(e,blue,.42,1.59,0,.76,.17,.34)];
      for(const side of [-1,1]){
        if(!model){
        box(e,red,side*.71,.72,2.19,.57,.15,.06);
        box(e,white,side*.71,.72,-2.19,.57,.15,.06);
        for(const z of [-1.4,1.4])makeCylinder(e,"tyre",new pc.Vec3(.7,.25,.7),new pc.Vec3(side,.34,z),mat.wheel).setLocalEulerAngles(0,0,90);
        }
        for(let k=0;k<5;k++)box(e,k%2?blue:white,side*1.08,.78,k*.34-.7,.025,.17,.34);
      }
      return e;
    }
    const barriers=[0,1].map(()=>{
      const e=group("Striped barrier");
      box(e,black,0,.69,0,3.82,1.18,.48);
      for(let k=-3;k<=3;k++)box(e,k%2?white:orange,k*.49,.7,.26,.29,.9,.03).setLocalEulerAngles(0,0,-22);
      for(const side of [-1,1])box(e,orange,side*1.62,1.36,0,.18,.24,.2);
      return e;
    });
    const gap=group("Open lane");
    for(const side of [-1,1]){
      box(gap,green,side*1.86,1.45,0,.08,2.9,.09);
      box(gap,green,side*.45,3.25,0,1.17,.2,.15).setLocalEulerAngles(0,0,side*38);
    }
    return {barriers,gap,cars:[cruiser(),cruiser()]};
  }
  function hideProps(){
    if(equipment)for(const e of [...equipment.cars,...equipment.barriers,equipment.gap])e.enabled=false;
  }
  function clearPursuit(){
    hideProps();
    state.siren=0;
    $("pursuitCue").hidden=true;
  }
  function updatePursuit(dt){
    clearPursuit();
    const dist=state.levelDistance+state.roadSpeed*dt*driving.DISTANCE_SCALE;
    const event=state.events.find(e=>!e.done);
    if(!event)return;
    const left=event.at-dist;
    if(left>Math.max(180,state.roadSpeed*3.2))return;
    const names=["LEFT","CENTRE","RIGHT"],hud=$("pursuitCue");
    // Keep the lane cue and the physical gap unobstructed by score callouts.
    toastEl.style.display="none";
    for(const p of particles)p.el?.remove?.();
    particles.length=0;
    const cue=text=>{hud.hidden=false;hud.dataset.kind=event.kind;if(hud.textContent!==text)hud.textContent=text};
    const finish=text=>{event.done=true;clearPursuit();toast(text)};
    equipment??=roadEquipment();
    const {cars,barriers,gap}=equipment;
    function place(e,lane,z,angle=0){
      e.enabled=true;
      e.setLocalPosition(laneWorldX(lane,z),0,z);
      e.setLocalEulerAngles(0,trackCurveAt(z)+angle,0);
      if(e.beacons)e.beacons.forEach((b,i)=>b.enabled=quality.reducedMotion||Math.floor(state.elapsed*4)%2===i);
    }
    if(event.kind==="chase"){
      if(left>0){cue("Patrol ahead · Save Nitro");return}
      if(!event.patrol&&service)state.heat=Math.min(3.95,(state.heat||0)+1);
      const heat=Math.min(3,Math.floor(state.heat||0));
      let result=window.RacerLeague.pursue(event,dt,state.roadSpeed,state.baseSpeed*(1+.045*Math.max(0,heat-1)),state.targetLaneIndex);
      const next=state.events[state.events.indexOf(event)+1];
      // At exceptional upgraded speeds resolve the chase before the next cue.
      if(result==="active" && dist>=(next?next.at-Math.max(180,state.roadSpeed*3.2):levelRaceDistance()-40))
        result=event.patrol.gap>=1?"clear":"caught";
      const p=event.patrol;
      state.siren=Math.max(.1,1-p.gap/23);

      // Keep the patrol alongside if the player moves into its lane.
      const playerX=playerCar.getLocalPosition().x;
      if(Math.abs(playerX-state.laneX[p.lane])<2.5)p.lane=playerX>0?0:2;
      p.x=(p.x??state.laneX[p.lane]);
      p.x+=(state.laneX[p.lane]-p.x)*Math.min(1,dt*4);
      const z=8+(Math.abs(playerX-p.x)<2.5?Math.max(5,p.gap):Math.min(5.2,p.gap));
      place(cars[0],p.lane,z);
      cars[0].setLocalPosition(roadCenterAt(z)+p.x,0,z);
      if(heat>=3){
        const flank=[0,2,1].find(l=>l!==p.lane&&l!==state.targetLaneIndex);
        place(cars[1],flank,Math.min(13,z+1.7));
      }
      cue((heat>=3?"BACKUP":heat===2?"INTERCEPT":"POLICE")+" · Hold speed or boost · "+Math.ceil(Math.max(0,8-p.age))+"s");
      if(result==="clear"){if(service)state.heat=Math.max(0,state.heat-.4);state.nitro=Math.min(100,state.nitro+15);finish("Pursuit cleared · +15 Nitro")}
      if(result==="caught"){
        if(service)state.heat=Math.min(3.95,state.heat+.65);
        state.impactFactor=Math.min(.64,state.impactFactor);
        state.roadSpeed*=.72;
        audio.sfxCrash();finish("Patrol caught up · Speed reduced");
      }
      return;
    }
    const block=event.kind==="block",z=8-left/driving.DISTANCE_SCALE;
    const metres=Math.max(0,Math.ceil(left/10)*10);
    cue((block?"POLICE · Take "+names[event.lane]:"BARRIER · Avoid "+names[event.lane])+" · "+metres+" m");
    if(block)place(gap,event.lane,z);
    event.blocked.forEach((lane,i)=>{
      place(barriers[i],lane,z);
      if(block)place(cars[i],lane,z-4,90);
    });
    if(left<=1.8){
      const hit=event.blocked.findIndex(lane=>Math.abs(playerCar.getLocalPosition().x-state.laneX[lane])<2.75);
      if(hit>=0){
        barriers[hit].contactCooldown=0;
        resolveContact(barriers[hit],0,true);
        finish("Barrier contact · Recover");
      } else finish(block?"Roadblock cleared":"Clean pass");
    }
  }
  function updateHazards(dt) {
    const playerPos = playerCar.getLocalPosition();
    for (let i = hazards.length - 1; i >= 0; i--) {
      const h = hazards[i];
      const p = h.getLocalPosition();
      p.z += state.roadSpeed * dt;
      p.x += (laneWorldX(h.laneIndex, p.z) - p.x) * Math.min(1, dt * 5);
      p.y = 1.1 + trackCrestAt(p.z) * 0.22 + Math.sin(state.elapsed * 8 + i) * 0.08;
      const blink = 0.82 + Math.sin(state.elapsed * 14 + i) * 0.18;
      h.setLocalScale(blink, blink, blink);
      h.setLocalPosition(p);
      h.setLocalEulerAngles(0, Math.sin(state.elapsed * 4 + p.z) * 8, 0);

      if (p.z > 24) {
        h.destroy();
        hazards.splice(i, 1);
        continue;
      }

      if (rectHit(playerPos.x, playerPos.z, 2.05, 3.8, p.x, p.z, 2.7, 0.95)) {
        resolveContact(h, 0, true);
        h.destroy(); hazards.splice(i, 1);
      }
    }
  }

  function updateParticles(dt) {
    const screen = (world) => {
      const v = new pc.Vec3(world.x, world.y, world.z);
      return camera.camera.worldToScreen(v);
    };
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      p.y += dt * 1.3;
      const sp = screen(p);
      if (!p.el) {
        p.el = document.createElement("div");
        p.el.style.cssText = "position:absolute;z-index:3;pointer-events:none;font:900 15px system-ui;text-shadow:0 0 12px currentColor,0 3px 10px rgba(0,0,0,.7);white-space:nowrap;";
        document.body.appendChild(p.el);
      }
      p.el.textContent = p.text;
      p.el.style.color = p.color;
      p.el.style.opacity = String(Math.max(0, p.life / p.maxLife));
      p.el.style.left = `${sp.x}px`;
      p.el.style.top = `${sp.y}px`;
      p.el.style.transform = "translate(-50%,-50%)";
      if (p.life <= 0) {
        p.el.remove();
        particles.splice(i, 1);
      }
    }
  }

  function updateCamera(dt) {
    const interior=cabin?.(dt);
    state.insideCabin=!!interior;
    if(window.BayStreet&&bay&&playerCar.importedModel&&!playerCar.importedModel.cityDriver&&
        !playerCar.importedModel.findByName('Steering')&&['countdown','running'].includes(state.mode)){
      const body=career.data.driver?.body||'male';
      BayStreet.pilot(pc,playerCar.importedModel,bay.actor(body),body);
    }
    if(window.BayGrid?.cinema(state,camera,playerCar,quality,road(),state.mode==='countdown'?levelRaceDistance():0))return;
    if(interior)return;
    if(state.mode==='running'&&state.serviceTime>0&&!quality.reducedMotion){
      const p=playerCar.getLocalPosition(),t=1-state.serviceTime/2.6;
      camera.camera.fov=52;
      camera.setLocalPosition(p.x-4.7+t*1.6,2.63+t*.44,p.z+(innerHeight>innerWidth?9:4.9));
      camera.lookAt(p.x,.63,p.z);
      return;
    }
    const pos = playerCar.getLocalPosition();
    if (state.mode === "menu") {
      const t = quality.reducedMotion ? 0 : Math.sin(state.elapsed * .14) * .23;
      playerCar.setLocalEulerAngles(0, 218 + t * 21, 0);
      const portrait = window.innerHeight > window.innerWidth;
      camera.camera.fov=portrait?60:51;
      camera.setLocalPosition(pos.x,1.85,pos.z+(portrait?Math.max(11,5.15*window.innerHeight/window.innerWidth):8.45));
      camera.lookAt(pos.x-(portrait?0:2.75),portrait?-3.7:.94,pos.z);
      return;
    }
    if (state.mode==="countdown") camera.camera.fov=58;
    if(road()){
      const portrait=window.innerHeight>window.innerWidth;
      const back=(portrait?11.9:8.7)+(state.chaseCamera||0)*6;
      const slope=tour.slope(road(),state.roadS+3);
      camera.setLocalPosition(pos.x*(state.fork?1:portrait?.94:.60)-slope*back,(portrait?4.75:3.55)+(state.chaseCamera||0)*2.5+(state.deck||0)*.91+(state.jumpHeight||0)*.72,pos.z+back+(state.jumpHeight||0)*.38);
      camera.lookAt(pos.x*(state.fork ? .97 : .62)+roadCenterAt(-10),(portrait?-1.7:.48)+(state.deck||0)*.65+(state.jumpHeight||0)*.34,-10);
      return;
    }
    const bendLook = trackCurveAt(-42) * 0.045;
    const crestLift = trackCrestAt(-35) * 0.55;
    const portrait = window.innerHeight > window.innerWidth;
    const desired = new pc.Vec3(portrait ? pos.x : pos.x * .55 + bendLook, 4.35 + crestLift, pos.z + (portrait ? 12.8 : 10.2));
    const cp = camera.getLocalPosition();
    cp.lerp(cp, desired, Math.min(1, dt * 5.3));
    // Limit lateral lag on narrow phones so the outside wing stays in frame.
    if (portrait) cp.x = pc.math.clamp(cp.x, pos.x - .55, pos.x + .55);
    if (state.cameraShake > 0) {
      cp.x += (Math.random() - 0.5) * state.cameraShake;
      cp.y += (Math.random() - 0.5) * state.cameraShake * 0.8;
      state.cameraShake = Math.max(0, state.cameraShake - dt * 1.8);
    }
    camera.setLocalPosition(cp);
    camera.lookAt(pos.x * 0.7 + trackCurveAt(-55) * 0.05, (portrait ? -1.5 : 1.15) + trackCrestAt(-55) * 0.4, pos.z - 17);
  }

  function updateGame(dt, countdownTime = dt) {
    if (state.mode !== "paused") state.elapsed += dt;
    if(!["running","paused"].includes(state.mode)){challenges?.hide();director?.hide();service?.hide();strategy?.hide();}
    presentation.update(dt, state, playerCar);
    if (night) night.update(dt,state);
    window.BayStreet?.shadows(pc,root,state,playerCar,rivalCars,trafficCars);
    if(gates.size)updateGates();
    updateCountdown(countdownTime);
    updateLevelBanner(dt);
    const scene=world?.scene;
    const listener=playerCar.getLocalPosition();
    audio.updateEngine(listener.x,scene,rivalCars,listener.z);
    const racing=state.mode==='running'||state.mode==='paused';
    const cloud=racing?Math.round(Math.min(1,state.weatherAmount||0)*32)/32:0;
    const winter=scene?.route?.surface==='snow';
    const intensity=1.35-cloud*(winter?.27:.43);
    if(sun.light.intensity!==intensity){
      sun.light.intensity=intensity;
      sun.light.color=new pc.Color(1-.16*cloud,.96-.05*cloud,.90+.10*cloud);
    }

    if (state.mode !== "running") {
      updateCamera(dt);
      return;
    }

    handleKeyboard();
    state.raceTime += dt;
    service?.update(dt);strategy?.update(dt);
    director?.update(dt);
    challenges?.update(dt);
    updatePlayer(dt);
    updateRoad(dt);
    updateSpawns(dt);
    updateTraffic(dt);
    updateRivals(dt);
    updatePickups(dt);
    updateHazards(dt);
    updatePursuit(dt);
    state.chaseCamera+=(Number(state.siren>0)-state.chaseCamera)*Math.min(1,dt*4);
    updateCourseGates(dt);
    updateParticles(dt);
    updateCamera(dt);

    const distanceStep = state.roadSpeed * dt * driving.DISTANCE_SCALE;
    state.lastStep=distanceStep;
    state.distance += distanceStep;
    state.levelDistance += distanceStep;
    const doubles=state.cleanDoubles;
    window.RacerChallenges?.doublePass?.(state,rivalCars);
    if(state.cleanDoubles>doubles){
      const p=playerCar.getLocalPosition();
      createPopText('CLEAN DOUBLE',p.x,3.85,p.z-6,'#75ffba');
      toast('Clean double! Two rivals in eight seconds');
    }
    updateLapState(distanceStep);
    state.score += dt * state.roadSpeed * (1.75 + (state.boostFactor - 1) * 1.2) + tier() * dt * 14;
    if(state.raceTime-state.lastClose>=5)state.nearMissChain=0;

    if (state.levelDistance >= levelRaceDistance()) {
      advanceLevel();
      return;
    }

    if(challenges?.cut()){
      if(state.out)state.racePosition=state.rivalsTotal+1;
      endGame(!state.out);return;
    }
    updateHUD();
    postScore(false);
  }

  // Keep the starting lights on wall time on slow GPUs, without increasing
  // the collision step or letting a suspended tab skip the whole countdown.
  app.on("update", (dt) => {
    if(bay?.active){app.autoRender=true;return;}
    racePad?.poll();
    const covered = state.mode === "menu" && ["careerPanel","garagePanel"].some(
      id => $(id) && !$(id).classList.contains("hidden")
    );
    app.autoRender = !covered;
    if (!covered) updateGame(Math.min(dt, 1/30), Math.min(dt, .25));
  });

  function missionGoal(job) {
    if (job.goal === "delivery") return `Deliver with ${job.limit}%+ condition`;
    if (job.goal === "test") return `${job.limit}s under Nitro`;
    if (job.goal === "time") return `Beat ${job.limit}s`;
    return job.rivals === 1 ? "Beat Ivo" : `Finish top ${job.limit}`;
  }

  var bay = window.Bayline?.(app,camera,quality,()=>importedModels.astrion?.resource);
  var director=window.BayDirector?.setup({app,root,pc,state,quality,playerCar,rivalCars});
  var strategy=window.RaceStrategy?.create({state,playerCar,rivalCars,laneWorldX,driving,toast,collision:resolveContact,
    makeCar:()=>buildTrafficCar(trafficMats[0])});
  var service=window.CityRun?.create({app,pc,state,playerCar,road,rivals:rivalCars,driving,toast,director});
  var challenges=window.RacerChallenges?.create({pc,app,root,state,playerCar,profile,saveProfile,audio,laneWorldX,driving,rivalCars,trafficCars,quality,director,optionsHit:(side,power)=>service?.hit(side,power,-1)});
  var cabin=window.AstrionCabin?.(app,camera,state,playerCar,bay,()=>career.data.driver?.body||"male",()=>getSelectedCar().id,quality);
  $("driverPreview").addEventListener("click",()=>bay?.inspect($("driverBody").value));
  function portraitPreview(){
    $("driverPreview").dataset.body=$("driverBody").value;
    if(chosenJob===0) loadStoryCars();
    if(chosenJob===0) bay?.prepare($("driverBody").value);
  }
  $("driverBody").addEventListener("change",portraitPreview);
  function refreshCareerUi() {
    visitBay($("bayVisit").querySelector('[aria-pressed=true]')?.dataset.view);
    const driver = career.data.driver;
    $("driverBody").value=driver?.body || "male";
    $("driverPreview").dataset.body=$("driverBody").value;
    $("driverName").value = driver?.name || "";
    $("driverLook").value = driver?.look || "ember";
    $("driverIdentity").value = driver?.identity || "balanced";
    $("driverPreview").dataset.look = driver?.look || "ember";
    $("careerProgress").textContent = `${driver?.name || "Unknown driver"} · ${career.data.reputation} reputation · ${career.garage()}`;
    const count = career.JOBS.filter(j => career.data.completed[j.id]).length;
    $("garageMilestones").textContent = `${count > 0 ? "▣ First rival photograph" : "□ Empty photo wall"}  ·  ${count > 1 ? "▣ Customer showcase" : "□ Customer showcase"}  ·  ${count > 3 ? "★ Local trophy" : "☆ Local trophy"}  ·  ${count > 4 ? "★ Crew invitation" : "☆ Crew invitation"}`;
    $("careerJobs").innerHTML = career.JOBS.map((job,i) => `<button type="button" class="career-job${i===chosenJob ? " selected" : ""}" data-job="${i}" ${career.unlocked(i)?"":"disabled"} aria-pressed="${i===chosenJob}"><small>${career.data.completed[job.id]?"✓ COMPLETE":career.unlocked(i)?"AVAILABLE":"LOCKED"} · ${job.district}</small><b>${job.title}</b><span>${missionGoal(job)} · ${job.reward} coins</span></button>`).join("");
    const job = career.JOBS[chosenJob];
    $("careerStartBtn").textContent = career.data.acceptedJob === job.id ? "Restart job from grid" : "Accept job · Drive";
    $("jobTitle").parentElement?.classList.toggle("first-green",chosenJob===0);
    $("jobTitle").textContent = job.title;
    $("jobBrief").textContent = job.brief;
    $("jobRadio").textContent = job.radio;
    $("jobBest").textContent = career.data.best[job.id] ? `Personal best: ${career.data.best[job.id].time.toFixed(1)}s · ${Math.round(career.data.best[job.id].condition)}% condition` : `${job.weather === "rain" ? "Rain · reduced grip" : job.weather === "fog" ? "Fog · shorter visibility" : "Dry roads"} · ${job.distance}m`;
    $("careerChapter").textContent = count === career.JOBS.length ? "Chapter One complete · Revisit any job or race all twelve streets." : "Chapter One · Save the Family Garage";
    const ledger = count + "/6 jobs · " + career.data.reputation + " reputation";
    const earnings = "Tracked job payouts " + career.data.earnings + " coins" + (career.data.lastPayment ? " · Last +" + career.data.lastPayment : "");
    $("garageCareer").textContent = career.garage() + " · " + ledger;
    if ($("jobMeter")) $("jobMeter").value = count;
    if ($("garageJob")) {
      const label = career.data.acceptedJob ? "Retry" : career.next() < 0 ? "Replay" : "Briefing";
      $("garageJob").textContent = label + " · " + career.JOBS[career.garageJob()].title + " →";
    }
    $("careerProgress").textContent += " · " + count + "/6 jobs · " + profile.coins + " coins";
    for (const id of ["garagePayouts","jobPayouts"]) if ($(id)) $(id).textContent = earnings;
  }

  function visitBay(view="bay"){
    const won=career.data.completed["first-green"];
    const best=career.data.best["first-green"];
    const [image,label,note]={
      bay:["bay","The family workshop","BAY 280 · Astrion RZ-280"],
      shop:["shop","Mara’s work bay",["speed","handling","nitro"].map(k=>k+" "+profile.upgrades[k]+"/5").join(" · ")],
      wall:[won?(career.data.driver?.body==="female"?"finish":"win"):"bay","Photo wall",won?"First Green · "+(best?best.time.toFixed(1)+" s":"Won"):"Beat Ivo to add your first race photo."]
    }[view];
    $("bayVisit").style.backgroundImage="linear-gradient(transparent 35%,#020c17ed),url(assets/bayline/"+image+".jpg)";
    $("bayLabel").textContent=label;
    $("bayNote").textContent=note;
    $("bayVisit").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.view===view)));
  }
  $("bayVisit").addEventListener("click",e=>{if(e.target.dataset.view)visitBay(e.target.dataset.view)});
  function openCareer() {
    refreshCareerUi();
    $("careerPanel").classList.remove("hidden");
    portraitPreview();
    (career.data.driver ? $("careerStartBtn") : $("driverName")).focus();
  }

  function launchCareer(event) {
    event?.preventDefault();
    if (ui.startBtn?.disabled) { toast("Preparing your car and track…"); return; }
    if (!career.unlocked(chosenJob)) return;
    career.setDriver({body:$("driverBody").value,name:$("driverName").value,look:$("driverLook").value,identity:$("driverIdentity").value});
    $("careerPanel").classList.add("hidden");
    routeSelect.value = "career";
    if(chosenJob===0 && bay && !career.data.acceptedJob && !career.data.completed["first-green"]){
      audio.ensure();
      bay.play(career.data.driver.body,false,startGame);
    }else startGame();
  }

  $("careerBtn")?.addEventListener("click", openCareer);
  $("careerCloseBtn")?.addEventListener("click", () => { $("careerPanel").classList.add("hidden"); $("careerBtn").focus(); });
  $("careerForm")?.addEventListener("submit", launchCareer);
  $("driverLook")?.addEventListener("change", () => { $("driverPreview").dataset.look = $("driverLook").value; });
  $("careerJobs")?.addEventListener("click", e => {
    const button = e.target.closest("[data-job]");
    if (!button) return;
    const index = Number(button.dataset.job);
    if (!Number.isInteger(index) || !career.JOBS[index] || !career.unlocked(index)) return;
    // Keep edits while choosing a job; they are saved when the driver accepts it.
    const draft = {body:$("driverBody").value,name:$("driverName").value,look:$("driverLook").value,identity:$("driverIdentity").value};
    chosenJob = index; refreshCareerUi();
    $("driverBody").value=draft.body; portraitPreview();
    $("driverName").value = draft.name; $("driverLook").value = draft.look; $("driverIdentity").value = draft.identity;
    $("driverPreview").dataset.look = draft.look;
    $("careerJobs").querySelector(`[data-job="${index}"]`)?.focus();
  });
  $("nextJobBtn")?.addEventListener("click", () => {
    const nextJob = Math.min(career.JOBS.length - 1, chosenJob + 1);
    returnToMenu(); chosenJob = nextJob; openCareer();
  });

  function returnToMenu() {
    clearPursuit();
    if(road()){
      state.mode="menu";state.level=0;state.corner=null;state.roadS=0;
      applyLevelTheme(0);playerCar.setLocalPosition(0,.05,8);
      for(const e of [...rivalCars,...trafficCars,...pickups,...courseGates])e.enabled=false;
    }
    audio.stopEngine(); audio.stopMusic(); state.mode = "menu";
    if (state.careerJob) chosenJob = career.garageJob();
    state.city=null;state.careerJob = null; state.brakeHeld = false; state.nitroHeld = false;
    pointerBrake = false; pointerNitro = false;
    document.body.classList.remove("rain-race");
    ui.gameOverOverlay?.classList.add("hidden"); ui.startOverlay?.classList.remove("hidden");
    refreshRoutes();refreshPlayerCarModel(); refreshGarageUi(); setOverlayState();
  }

  function bindGarageControls() {
    const garageBtn = $("garageBtn");
    const garagePanel = $("garagePanel");
    const garageCloseBtn = $("garageCloseBtn");

    $("garageJob")?.addEventListener("click", () => {
      garagePanel.classList.add("hidden");
      chosenJob = career.garageJob();
      openCareer();
    });

    garageBtn?.addEventListener("click", () => {
      refreshGarageUi();
      garagePanel?.classList.remove("hidden");
    });

    garageCloseBtn?.addEventListener("click", () => {
      garagePanel?.classList.add("hidden");
    });

    $("garageCarList")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-car]");
      if (!btn) return;
      selectOrBuyCar(btn.dataset.car);
    });

    $("speedUpgradeBtn")?.addEventListener("click", () => buyUpgrade("speed"));
    $("handlingUpgradeBtn")?.addEventListener("click", () => buyUpgrade("handling"));
    $("nitroUpgradeBtn")?.addEventListener("click", () => buyUpgrade("nitro"));
  }

  $("menuAudioBtn")?.addEventListener("click", () => {
    audio.ensure(); audio.toggleMute();
    $("menuAudioBtn").textContent = audio.muted ? "Audio off" : "Audio on";
    $("menuAudioBtn").setAttribute("aria-pressed", String(!audio.muted));
  });
  $("helpBtn")?.addEventListener("click", () => $("helpPanel")?.classList.remove("hidden"));
  $("helpCloseBtn")?.addEventListener("click", () => { $("helpPanel")?.classList.add("hidden"); $("helpBtn")?.focus(); });
  $("changeStreetBtn")?.addEventListener("click", returnToMenu);
  const soundtrack=$("soundtrack");
  try{const saved=audioStorage?.getItem("high-speed-racer-music");if(["pursuit","summit","auto"].includes(saved))soundtrack.value=saved}catch{}
  soundtrack?.addEventListener("change",()=>{try{audioStorage?.setItem("high-speed-racer-music",soundtrack.value)}catch{}});
  refreshRoutes();
  bindGarageControls();
  refreshGarageUi();

  camera.setLocalPosition(0, 4.35, 17.8);
  camera.lookAt(0, 1, -8);
  applyLevelTheme(0);
  updateHUD();
  setOverlayState();
  if (typeof location !== "undefined" && new URLSearchParams(location.search).get("resume")==="1") {
    const point=window.RacerCareer.destination(careerStorage);
    if(point?.panel==="career") {
      openCareer();
      $("jobTitle").scrollIntoView({block:"center"});
    } else if(point?.panel==="garage") {
      $("garageBtn").click();
      $("garageCloseBtn").focus();
    }
  }
})();
