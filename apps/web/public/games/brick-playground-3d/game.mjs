import { crewRadio } from './crew.mjs';
import { rememberEdit,requestedWorld } from './returns.mjs';
import { keeperStation, keeperStatus } from './shopkeeper.mjs';
import { shopStock } from './shop-stock.mjs';
import { transportControls } from './transport-ui.mjs';
import {
  newTransport,
  chooseTransportStop,
  transportRun,
  transportObstacles,
  transportParking,
  serviceTransport,
  advanceTransport
} from './transport.mjs';
import { HOUSEHOLDS } from './settlement.mjs';
import { restingSeat } from './resident-trip.mjs';
import { residentControls } from './resident-ui.mjs';
import {
  BLOCKS,
  HALF,
  blockAt,
  blockIndex,
  blockInfo,
  citySave,
  spawnAt,
  householdsFor,
  neighbouring
} from './settlement.mjs';
import { directionControls } from './directions-ui.mjs';
import { postControls } from './post-ui.mjs';
import { marketControls } from './market-ui.mjs';
import { marketCounter, waitingAtTill } from './market-day.mjs';
import { currentStop, trailEntrance, canStamp, stampTrail } from './town-trail.mjs';
import { FLOWERS, gardenVisit, tendGarden } from './community-garden.mjs';
import { streetLocation } from './street-directory.mjs';
import { cityMap } from './city-map.mjs';
import { atHandover, routeHint, REPAIRS } from './upstairs.mjs';
import { plansAllowed, placement, bounds } from './blueprint.mjs';
import { planBook } from './plan-book.mjs';
import {
  FREIGHT_ACTIONS,
  cargoCount,
  starterBuggy,
  freightProblem,
  freightRun,
  canService,
  roadObstacles,
  advanceFreight
} from './freight.mjs';
import { LOTS, DISTRICT, checkpoint, atStop } from './district.mjs';
import {
  canalState,
  canEditCanal,
  attachmentIssue,
  fitsLeaf,
  mountOf,
  advanceMotor,
  sendBoat,
  advanceBoat
} from './canal.mjs';
import {
  canMount,
  mountHeight,
  drivingSeat,
  buildProblem,
  bodyLoad,
  TYRES,
  GATES,
  newRun,
  advanceVehicle
} from './vehicle.mjs';
import {
  TYPES,
  PALETTE,
  size,
  validPiece,
  snapHeight,
  saveKey,
  loadWorld,
  world,
  avatar,
  advanceAvatar,
  buggy,
  advanceBuggy,
  intervals,
  floorAt
} from './model.mjs';
import { studio } from './scene.mjs';
import { soundtrack } from './audio.mjs';
import { miniature } from './icons.mjs';

const $ = (id) => document.getElementById(id),
  canvas = $('plot'),
  menu = $('menu');
function start() {
  const s = studio(canvas),
    music = soundtrack(),
    keys = new Set(),
    volatile = new Map();
  let kind = 'free',
    data,
    canSave = true,
    history = [],
    selected = null,
    tool = 'add',
    copy = null,
    mode = 'build',
    draft,
    person,
    car,
    jump = false,
    run = newRun(),
    driverSeat = null,
    freight = null,
    townVehicle = null,
    canal = canalState(),
    braking = false;
  let elapsed = 0,
    stepSound = 0,
    noticeTimer,
    top = false,
    activeStick = null,
    renderedBlock = null,
    cityOverview = false;
  const unreadable = new Set(), snapshots = new Map();
  const vec = { x: 0, z: 0 },
    pressed = (id, b) => $(id).setAttribute('aria-pressed', String(b));
  const announce = (text) => {
    clearTimeout(noticeTimer);
    $('notice').textContent = text;
    noticeTimer = setTimeout(() => ($('notice').textContent = ''), 3400);
  };
  function save() {
    volatile.set(kind, data);
    if (!canSave) return;
    try {
      const key=saveKey(kind),previous=snapshots.get(kind);
      if(localStorage.getItem(key)!==previous){
        unreadable.add(kind);canSave=false;
        $('stored').textContent='Another tab changed this world. Reopen it for the newer save.';
        announce('Newer save in another tab. Changes here are temporary.');
        return;
      }
      const text=kind==='city'?citySave(data):JSON.stringify(data);
      if(text!==previous){
        localStorage.setItem(key,text);
        snapshots.set(kind,text);
        try{rememberEdit(localStorage,kind);}catch{/* The world itself is already saved. */}
      }
      $('stored').textContent = 'Saved on this device.';
    } catch {
      $('stored').textContent = 'Storage unavailable. This world is open for this session.';
      announce('Device storage unavailable');
    }
  }
  function drawPieces(items, id) {
    if (kind === 'city') {
      const b =
        mode === 'build'
          ? BLOCKS[data.focus]
          : blockAt(townVehicle ? run.x : person.x, townVehicle ? run.z : person.z);
      renderedBlock = b;
      $('cityMapButton').textContent = 'Map · ' + b.code;
      const info = blockInfo(data, b);
      $('cityMapButton').title = [info.neighbourhood, info.name || b.code]
        .filter(Boolean)
        .join(' · ');
      $('areaLocation').hidden = !info.neighbourhood;
      $('areaLocation').textContent = info.neighbourhood || '';
      items = s.citySector(data, b);
    }
    s.drawPieces(items, id);
  }
  function remember(trailEdited = false) {
    history.push(
      kind === 'city'
        ? {
            pieces: data.pieces,
            blocks: data.blocks,
            streets: data.streets,
            streetNames: data.streetNames,
            ...(trailEdited ? { trail: data.trail } : {}),
            lighting: data.lighting
          }
        : data.pieces
    );
    if (history.length > 80) history.shift();
  }
  function change(items) {
    remember();
    resetTrafficOnEdit(items);
    data.pieces = items;
    save();
    drawPieces(items, selected);
    refresh();
  }
  function openWorld(next) {
    if (kind === 'city' && (data.market?.daily || householdsFor(data).some(({ key }) => data?.[key]))) save();
    residents.reset();
    transport.reset();
    townVehicle = null;
    s.showTransport(null);
    s.showShopkeeper(null);
    for (const profile of HOUSEHOLDS) s.showResident(profile, null, false, 0);
    clearTimeout(noticeTimer);
    $('notice').textContent = '';
    s.freightBodywork(null);
    freight = null;
    driverSeat = null;
    copy = null;
    kind = next;
    renderedBlock = null;
    cityOverview = false;
    canSave = !unreadable.has(kind);
    try {
      if(!snapshots.has(kind))snapshots.set(kind,localStorage.getItem(saveKey(kind)));
      data = volatile.get(kind) || loadWorld(kind, localStorage);
      $('stored').textContent = canSave
        ? 'Autosaves on this device.'
        : 'Saved data unavailable. Changes stay in this session.';
    } catch {
      data = volatile.get(kind) || world(kind);
      canSave = false;
      unreadable.add(kind);
      $('stored').textContent = 'Saved data unavailable. Changes stay in this session.';
      announce('World storage is unavailable');
    }
    try {
      localStorage.setItem('wga.brick.active', kind);
    } catch {}
    history = [];
    selected = null;
    tool = 'add';
    mode = 'build';
    person = avatar(kind);
    if (kind === 'district') Object.assign(person, checkpoint(data.stage));
    car = buggy();
    canal = canalState();
    if (kind === 'canal' && data.boatPassed) canal.boatZ = 8;
    if (kind === 'canal' && data.complete) canal.traffic = 'done';
    run = newRun();
    if (kind === 'garage' && !Object.hasOwn(TYRES, data.tyres)) data.tyres = 'road';
    draft = {
      type: next === 'garage' ? 'cab' : next === 'bridge' ? 'deck' : 'pair',
      color: next === 'garage' ? 'Lagoon' : next === 'bridge' ? 'Sun' : 'Coral',
      x: next === 'garage' ? -1 : next === 'bridge' ? -3 : 0,
      z: next === 'bridge' ? -1 : 0,
      y: 0,
      r: 0
    };
    if (kind === 'canal')
      Object.assign(draft, {
        type: 'deck',
        mount: 'east',
        color: 'Sun',
        x: 0,
        z: -1
      });
    Object.assign(s.orbit, {
      pitch: 0.91,
      yaw: -0.63,
      zoom: 1,
      focusX: 0,
      focusZ: 0
    });
    if (kind === 'district') {
      Object.assign(draft, { type: 'step', color: 'Sun', r: 1 });
      focusLot(data.stage > 0 && data.stage < 4 ? data.stage - 1 : 1);
    }
    if (kind === 'upstairs') {
      Object.assign(draft, REPAIRS.stairs);
      Object.assign(s.orbit, { zoom: 0.8, focusX: 0.5, focusZ: -1.5 });
    }
    if (kind === 'city') {
      const b = BLOCKS[data.focus];
      Object.assign(person, spawnAt(b));
      focusCity(b);
    }
    if (kind === 'garage') s.orbit.zoom = 0.45;
    top = false;
    pressed('view', false);
    s.neighbourhood(kind);
    s.workshop(false, run, data.tyres);
    drawPieces(data.pieces, null);
    s.chase.yaw = 0;
    $('worldName').textContent = data.name;
    $('name').value = data.name;
    $('delivery').hidden = kind !== 'bridge';
    for (const btn of $('tray').children) {
      const t = TYPES[btn.dataset.type];
      btn.hidden = kind === 'garage' ? t.w > 4 || t.d > 4 : t.garageOnly;
      btn.style.order = t.garageOnly ? -1 : 0;
    }
    $('cityMapButton').hidden = kind !== 'city';
    residents.refresh();
    $('shopPanel').hidden = kind !== 'upstairs';
    $('districtPanel').hidden = kind !== 'district';
    $('canalPanel').hidden = kind !== 'canal';
    $('garagePanel').hidden = kind !== 'garage';
    if (kind === 'garage') $('tyres').value = data.tyres;
    $('play').textContent = kind === 'garage' ? 'Drive' : 'Play';
    adjustHeight();
    syncMode();
    updateTest();
    s.view(mode, person, run);
    menu.open && menu.close();
  }
  function editorAvailable() {
    return (
      mode === 'build' &&
      !cityOverview &&
      car.state !== 'running' &&
      (kind !== 'canal' || canEditCanal(canal))
    );
  }
  function resetTrafficOnEdit(next) {
    if (kind !== 'canal') return;
    // Paint alone does not invalidate a successful clearance test.
    const prev = new Map(data.pieces.map((p) => [p.id, p]));
    const unchanged =
      next.length === prev.size &&
      next.every((p) => {
        const b = prev.get(p.id);
        return (
          b && ['x', 'y', 'z', 'r', 'type'].every((k) => p[k] === b[k]) && mountOf(p) === mountOf(b)
        );
      });
    if (unchanged) return;
    resetCanalTests();
  }
  function resetCanalTests() {
    const retest = data.boatPassed;
    data.boatPassed = data.complete = false;
    car = buggy();
    canal = canalState();
    if (retest) canal.reason = 'Crossing changed. Raise the bridge and test the ferry again.';
  }
  function chosen() {
    return data.pieces.find((p) => p.id === selected);
  }
  function canPlace(p, ignore) {
    return kind === 'garage'
      ? canMount(p, data.pieces, ignore)
      : validPiece(p, data.pieces, ignore, kind) && (kind !== 'canal' || fitsLeaf(p));
  }
  function adjustHeight() {
    const moving = tool === 'move' ? chosen() : null;
    if (moving) {
      draft.y = moving.y;
      if (canPlace(draft, selected)) return;
    }
    draft.y =
      kind === 'garage'
        ? mountHeight(draft, data.pieces, moving?.id)
        : snapHeight(
            draft,
            kind === 'city' ? blockIndex(data.pieces)[blockAt(draft.x, draft.z).id] : data.pieces,
            moving?.id
          );
  }
  function projectCopy() {
    return placement(
      copy.plan,
      draft,
      copy.turns,
      $('copyBase').value === 'stack',
      data.pieces,
      kind
    );
  }
  const openPlans = planBook((plan) => {
    copy = { plan, footprint: bounds(plan.pieces), turns: 0 };
    tool = 'copy';
    selected = null;
    $('copyBase').value = 'ground';
    if (kind === 'city') fitCityCopy(BLOCKS[data.focus]);
    drawPieces(data.pieces, null);
    refresh();
    announce('Tap the starting stud, then Place copy');
  });
  $('blueprints').onclick = () => {
    if (!editorAvailable() || !plansAllowed(kind)) return;
    clearInputs();
    const seed = chosen();
    const source =
      kind === 'city'
        ? blockIndex(data.pieces)[seed ? blockAt(seed.x, seed.z).id : data.focus]
        : data.pieces;
    openPlans(source, seed, kind, Number($('lot').value));
  };
  $('copyBase').onchange = refresh;
  $('cancelCopy').onclick = () => $('add').click();
  function refresh() {
    const editable = editorAvailable();
    const showing = editable && tool !== 'select';
    const projecting = showing && tool === 'copy';
    const group = projecting ? projectCopy() : null;
    const ok = showing && (group ? group.ok : canPlace(draft, tool === 'move' ? selected : null));
    s.ghost(showing && !group ? draft : null, ok);
    const stamped =
      kind === 'city' &&
      group &&
      !ok &&
      copy.stamp?.x === draft.x &&
      copy.stamp.z === draft.z &&
      copy.stamp.turns === copy.turns;
    s.planGhost(stamped ? [] : group?.pieces || [], ok);
    $('copyTools').hidden = !group;
    $('colors').hidden = !!group;
    $('blueprints').hidden = !editable || !plansAllowed(kind);
    if (group) $('copyName').textContent = copy.plan.name;
    $('place').disabled = !ok;
    $('place').textContent = group ? 'Place copy' : tool === 'move' ? 'Set down' : 'Place brick';
    $('undo').disabled = !history.length || !editable;
    $('editTools').hidden = tool !== 'select' || !chosen();
    $('nudgeTools').hidden = tool !== 'move' || !editable;
    $('tray').hidden = tool === 'select' || tool === 'move' || !!group;
    $('rotate').disabled = !editable || (tool === 'select' && !chosen());
    pressed('select', tool === 'select' || tool === 'move');
    pressed('add', tool === 'add');
    for (const btn of $('tray').children)
      btn.setAttribute('aria-pressed', String(btn.dataset.type === draft.type));
    for (const btn of $('colors').children)
      btn.setAttribute('aria-pressed', String(btn.title === draft.color));
    if (kind === 'garage') {
      const problem = buildProblem(data.pieces);
      $('play').disabled = Boolean(problem);
      $('starterBuggy').hidden = mode !== 'build' || data.pieces.length > 0;
      $('toMarket').hidden = mode !== 'build' || !data.pieces.length;
      const freightIssue = freightProblem(data.pieces);
      $('toMarket').title = freightIssue || 'Drive this buggy on the market street';
      $('tyreLabel').hidden = mode === 'drive';
      if (mode !== 'drive')
        $('garageStatus').textContent =
          problem ||
          (data.complete
            ? 'Course cleared. Edit or drive again.'
            : 'Body ready. Drive through the numbered gates.');
    }
    if (kind === 'canal') {
      $('mount').value = mountOf(draft);
      $('mount').disabled = tool === 'select';
      canalPanel();
    }
    $('readout').textContent = showing
      ? (ok ? '' : stamped ? 'Placed · ' : 'Blocked · ') +
        `(${draft.x}, ${draft.z}) ↑${Number((group?.base ?? draft.y).toFixed(2))}`
      : chosen()
        ? TYPES[chosen().type].label
        : data.pieces.length + ' pieces';
  }
  function select(id) {
    selected = id ?? null;
    tool = 'select';
    if (chosen()) draft = { ...chosen() };
    drawPieces(data.pieces, selected);
    refresh();
  }
  function place() {
    if (!editorAvailable() || tool === 'select') return;
    if (tool === 'copy') {
      const group = projectCopy();
      if (!group.ok) return;
      copy.stamp = { x: draft.x, z: draft.z, turns: copy.turns };
      change([
        ...data.pieces,
        ...group.pieces.map((p) => ({
          ...p,
          id: crypto.getRandomValues(new Uint32Array(4)).join('-')
        }))
      ]);
      music.snap();
      announce('Placed ' + copy.plan.name + ' · ' + group.pieces.length + ' bricks');
      return;
    }
    const moving = tool === 'move',
      p = {
        ...draft,
        id: moving ? selected : crypto.getRandomValues(new Uint32Array(4)).join('-')
      };
    if (!canPlace(p, moving ? selected : null)) return;
    change(moving ? data.pieces.map((b) => (b.id === selected ? p : b)) : [...data.pieces, p]);
    music.snap();
    if (!moving) globalThis.WgaPassport?.award("brick-playground-3d"); if (moving) select(selected);
    else {
      adjustHeight();
      refresh();
    }
  }
  function rotation() {
    if (!editorAvailable()) return;
    if (tool === 'copy') {
      copy.turns = (copy.turns + 1) % 4;
      refresh();
      return;
    }
    if (tool === 'select') {
      const current = chosen();
      if (!current) return;
      const p = { ...current, r: (current.r + 1) % 4 };
      if (!canPlace(p, p.id)) {
        announce('No room to rotate here');
        return;
      }
      change(data.pieces.map((b) => (b.id === p.id ? p : b)));
      select(p.id);
    } else {
      draft.r = (draft.r + 1) % 4;
      adjustHeight();
      refresh();
    }
  }
  function draftSize() {
    if (tool !== 'copy') return size(draft);
    const { w, d } = copy.footprint;
    return copy.turns % 2 ? { w: d, d: w } : { w, d };
  }
  function aim(x, z) {
    const a = draftSize();
    const edge =
      kind === 'city' ? HALF : kind === 'district' ? DISTRICT.x : kind === 'garage' ? 2 : 10;
    const depth = kind === 'district' ? DISTRICT.z : edge;
    draft.x = Math.max(-edge, Math.min(edge - a.w, x));
    draft.z = Math.max(-depth, Math.min(depth - a.d, z));
    if (kind === 'city') {
      const b = blockAt(draft.x, draft.z);
      if (b.id !== data.focus) {
        data.focus = b.id;
        drawPieces(data.pieces, selected);
      }
    }
    adjustHeight();
    refresh();
  }
  const controller = { x: 0, z: 0, brake: false };
  let direction = '', repeatAt = 0, shoulder = 0;
  function resetPad() {
    controller.x = controller.z = shoulder = 0;
    direction = '';
    controller.brake = false;
  }
  function clearInputs() {
    resetPad();
    vec.x = vec.z = 0;
    jump = false;
    activeStick = null;
    braking = false;
    keys.clear();
    $('stick').firstElementChild.style.transform = '';
  }
  function syncMode() {
    const edit = mode === 'build';
    pressed('build', edit);
    pressed('play', !edit && !freight && !townVehicle);
    $('bench').hidden = !editorAvailable();
    $('walk').hidden = edit;
    for (const id of ['view', 'closer', 'farther', 'center']) $(id).hidden = !edit || cityOverview;
    $('home').hidden = edit;
    $('home').textContent = townVehicle
      ? 'Last stop'
      : freight
        ? 'Last bay'
        : kind === 'garage'
          ? 'Restart'
          : 'Return';
    $('routeMap').hidden = mode !== 'drive' || kind !== 'garage';
    $('jump').hidden = mode === 'drive' || onDelivery() || carryingParcel();
    if (kind === 'upstairs') shopPanel();
    if (kind === 'district') districtPanel();
    $('brake').hidden = mode !== 'drive';
    updateTransport();
    $('stick').setAttribute(
      'aria-label',
      mode === 'drive' ? 'Driving joystick' : 'Movement joystick'
    );
    $('play').disabled = car.state === 'running';
    refresh();
  }
  function fitCityCopy(b) {
    if (tool !== 'copy') return;
    const { w, d } = draftSize();
    draft.x = Math.max(b.x - 10, Math.min(b.x + 10 - w, draft.x));
    draft.z = Math.max(b.z - 10, Math.min(b.z + 10 - d, draft.z));
  }
  function focusCity(b) {
    if (cityOverview) {
      Object.assign(s.orbit, { pitch: 0.91, yaw: -0.63 });
      top = false;
      pressed('view', false);
    }
    cityOverview = false;
    data.focus = b.id;
    Object.assign(s.orbit, { focusX: b.x, focusZ: b.z, zoom: 0.88 });
    Object.assign(draft, { x: b.x - 2, z: b.z - 2 });
    fitCityCopy(b);
  }
  const residents = residentControls({
    city: () => (kind === 'city' ? data : null),
    removeModel: s.removeResident,
    editing: () => mode === 'build' && !cityOverview,
    save,
    add: (pieces) => change([...data.pieces, ...pieces]),
    focus: (t, blocker, follow) => {
      if (!t) return;
      if (mode !== 'build') switchMode('build');
      const b = blockAt(t.x, t.z);
      focusCity(b);
      Object.assign(s.orbit, {
        focusX: t.x,
        focusZ: t.z,
        zoom: follow ? 0.56 : 0.63
      });
      if (!follow) {
        copy = null;
        select(blocker || null);
      }
      drawPieces(data.pieces, selected);
      syncMode();
    }
  });
  const transport = transportControls({
    clearInputs,
    city: () => (kind === 'city' ? data : null),
    driving: () => !!townVehicle,
    saveRoute: (pickup, dropoff, second) => {
      const trip = newTransport(pickup, dropoff, second);
      if (!trip) return 'Choose different laid streets for every stop.';
      if (townVehicle) switchMode('build');
      data.transport = trip;
      save();
      return true;
    },
    dispatch: () => {
      let garage;
      try {
        garage = volatile.get('garage') || loadWorld('garage', localStorage);
      } catch {
        return 'Open and save a usable Vehicle Workshop buggy first.';
      }
      const issue = freightProblem(garage.pieces);
      if (issue) return issue + ' Open Vehicle Workshop from Worlds.';
      if (!data.transport) return 'Save a delivery route first.';
      const obstacles = transportObstacles(data.pieces, garage.pieces);
      const checkpoint = transportRun(garage.pieces, data.transport, obstacles, data);
      if (!checkpoint)
        return 'Last stop is blocked or its street was removed. Clear room beside the bay or restore the street.';
      townVehicle = {
        pieces: garage.pieces,
        tyres: Object.hasOwn(TYRES, garage.tyres) ? garage.tyres : 'road',
        obstacles
      };
      run = checkpoint;
      driverSeat = drivingSeat(garage.pieces);
      s.freightBodywork(garage.pieces);
      s.showTransport(data.transport);
      switchMode('drive');
      drawPieces(data.pieces, null);
      updateTransport();
      return true;
    },
    chooseStop: (key) => {
      if (!townVehicle || !chooseTransportStop(data.transport, key)) return;
      clearInputs();
      save();
      s.showTransport(data.transport);
      updateTransport();
    },
    service: () => {
      const before = shopStock(data);
      if (!townVehicle || !serviceTransport(run, data.transport, data, townVehicle.obstacles))
        return;
      clearInputs();
      save();
      s.showTransport(data.transport);
      if (shopStock(data) > before) announce('Shop restocked · 2 household supplies added');
      music.snap();
      updateTransport();
    }
  });
  function updateTransport() {
    const parking = townVehicle
      ? transportParking(run, data.transport, data, townVehicle.obstacles)
      : null;
    transport.refresh({
      trip: kind === 'city' ? data.transport : null,
      run: townVehicle ? run : null,
      parking,
      canService: parking === 'ready'
    });
  }
  const openCityMap = cityMap((layout, b, action, changed) => {
    const walk = action.kind === 'walk' || action.kind === 'trail';
    if (changed) {
      remember(layout.trail !== data.trail);
      Object.assign(data, {
        trail: layout.trail,
        lighting: layout.lighting,
        pieces: layout.pieces,
        blocks: layout.blocks,
        streetNames: layout.streetNames,
        streets: layout.streets
      });
    }
    if (action.kind === 'directions') {
      data.directions = action.destination;
      // Choosing a walking destination must not eject the driver or move either actor.
      // Guidance stays saved and paused until the player chooses to leave the buggy.
      if (!townVehicle) {
        focusCity(blockAt(person.x, person.z));
        switchMode('play');
      }
      clearInputs();
      drawPieces(data.pieces, selected);
      syncMode();
      save();
      updateDirections();
      announce(
        townVehicle
          ? 'Directions saved. Leave the buggy to follow on foot.'
          : 'Walking directions started'
      );
      return;
    }
    if (!walk && mode !== 'build') switchMode('build');
    if (walk) switchMode('play');
    if (tool !== 'copy') {
      selected = null;
      tool = 'add';
    }
    focusCity(b);
    adjustHeight();
    if (walk || blockAt(person.x, person.z) !== b) Object.assign(person, avatar(kind), spawnAt(b));
    if (action.kind === 'trail') {
      Object.assign(person, avatar('city'), action.front.curb, { y: 0 });
      s.chase.yaw = Math.atan2(
        action.front.center.x - action.front.curb.x,
        action.front.center.z - action.front.curb.z
      );
    }
    if (action.kind === 'overview') {
      cityOverview = true;
      Object.assign(s.orbit, {
        focusX: 0,
        focusZ: 0,
        yaw: 0,
        pitch: 1.25,
        zoom: 11
      });
      top = false;
      pressed('view', false);
      announce('Tap a block to open its editor');
    }
    if (action.lamp) {
      copy = null;
      tool = 'add';
      selected = null;
      draft.type = action.lamp.type;
      draft.r = action.lamp.r;
      aim(action.lamp.x, action.lamp.z);
      announce('Streetlamp aimed at the gap. Choose Place brick to install it.');
    }
    clearInputs();
    drawPieces(data.pieces, selected);
    syncMode();
    save();
  });
  $('cityMapButton').onclick = () => {
    residents.stopFollowing();
    clearInputs();
    openCityMap(
      data,
      mode === 'build'
        ? BLOCKS[data.focus]
        : blockAt(townVehicle ? run.x : person.x, townVehicle ? run.z : person.z),
      mode === 'build'
    );
  };
  function trailStatus() {
    const trail = data.trail,
      button = $('trailHud');
    if (button.hidden !== !trail) button.hidden = !trail;
    if (!trail) {
      s.showTrail(null);
      return;
    }
    const next = currentStop(data),
      front = next && trailEntrance(data, next.door);
    let label = trail.name + ' · ' + trail.stamps + '/' + trail.stops.length;
    if (!next) label += ' · Complete';
    else if (!front) label += ' · Missing ' + next.label;
    else if (canStamp(data, person, mode === 'play')) label = 'Stamp ' + next.label;
    else
      label +=
        ' · ' +
        next.label +
        ' · ' +
        front.block.code +
        (mode === 'play'
          ? ' · ' +
            Math.ceil(Math.hypot(person.x - front.inside.x, person.z - front.inside.z)) +
            ' studs'
          : '');
    if (button.textContent !== label) button.textContent = label;
    s.showTrail(front);
  }
  $('trailHud').onclick = () => {
    const stop = stampTrail(data, person, mode === 'play');
    if (stop) {
      music.snap();
      save();
      trailStatus();
      announce('Stamped ' + stop.label);
    } else {
      $('cityMapButton').click();
      $('trailBoard').open = true;
      $('trailBoard').scrollIntoView({ block: 'nearest' });
    }
  };
  for (const [key, flower] of Object.entries(FLOWERS))
    $('gardenSeed').add(new Option(flower.name, key));
  let gardenTarget,
    gardenUpdated = -Infinity;
  function refreshGarden(now) {
    gardenTarget = gardenVisit(data, person, mode === 'play', now);
    $('gardenHud').hidden = !gardenTarget;
    if (gardenTarget) {
      $('gardenHint').textContent = gardenTarget.hint;
      $('gardenSeed').hidden = gardenTarget.action !== 'sow';
      $('gardenAction').hidden = !gardenTarget.action;
      $('gardenAction').textContent = gardenTarget.label || '';
    }
    s.showFlowers(data, renderedBlock, now, mode === 'play');
    gardenUpdated = now;
  }
  $('gardenAction').onclick = () => {
    const now = Date.now();
    if (
      kind === 'city' &&
      tendGarden(data, person, mode === 'play', gardenTarget, $('gardenSeed').value, now)
    ) {
      music.snap();
      save();
      if (gardenTarget.action === 'display') announce('Bouquet placed on the park bench');
    }
    if (kind === 'city') refreshGarden(now);
  };
  const updateDirections = directionControls({
    city: () => (kind === 'city' ? data : null),
    player: () => person,
    playing: () => mode === 'play',
    save,
    show: s.showDirections
  });
  const updatePost = postControls({
    city: () => (kind === 'city' ? data : null),
    player: () => person,
    playing: () => mode === 'play',
    save,
    sound: () => music.snap(),
    announce,
    show: s.showPost
  });
  function rescue() {
    if (kind === 'city') {
      person = { ...avatar(kind), ...spawnAt(blockAt(person.x, person.z)) };
      s.chase.yaw = 0;
      clearInputs();
      return;
    }
    if (kind === 'upstairs') {
      person = avatar(kind);
      s.chase.yaw = 0;
      clearInputs();
      return;
    }
    if (kind === 'district') {
      // Checkpoints sit on reserved land where edits cannot trap the explorer.
      person = { ...avatar(kind), ...checkpoint(data.stage) };
      s.chase.yaw = 0;
      clearInputs();
      return;
    }
    const candidates = [
      avatar(kind),
      ...Array.from({ length: 400 }, (_, i) => ({
        ...avatar(kind),
        x: (i % 20) - 9.5,
        z: Math.floor(i / 20) - 9.5
      }))
    ];
    const safe = candidates.find(
      (a) =>
        Number.isFinite(floorAt(kind, a.x, a.z)) &&
        !data.pieces.some((p) => intervals(p, a.x, a.z).some(([lo, hi]) => lo < 1.66 && hi > 0))
    );
    person = safe || {
      ...avatar(kind),
      y: Math.max(0, ...data.pieces.map((p) => p.y + size(p).h))
    };
    s.chase.yaw = 0;
    clearInputs();
  }
  const market = marketControls({
    canPlan: () => !townVehicle,
    planDelivery: (street) => transport.planStockDelivery(street),
    city: () => (kind === 'city' ? data : null),
    player: () => person,
    playing: () => mode === 'play',
    save,
    ring: (name, count) => {
      music.snap();
      announce('Served ' + name + ' · ' + count + '/2 households');
    },
    walkFrom: (counter) => {
      focusCity(counter.block);
      switchMode('play');
      Object.assign(person, avatar('city'), counter.curb, { y: 0 });
      s.chase.yaw = Math.atan2(
        counter.center.x - counter.curb.x,
        counter.center.z - counter.curb.z
      );
      clearInputs();
      drawPieces(data.pieces, null);
      syncMode();
    }
  });
  function switchMode(to) {
    if (kind === 'garage' && to === 'play') to = 'drive';
    if (car.state === 'running' || mode === to || (kind === 'canal' && !canEditCanal(canal)))
      return;
    if (to === 'drive' && kind === 'garage') {
      const problem = buildProblem(data.pieces);
      if (problem) {
        announce(problem);
        return;
      }
      driverSeat = drivingSeat(data.pieces);
      run = newRun(bodyLoad(data.pieces));
      s.chase.yaw = 0;
    }
    if (townVehicle && to !== 'drive') {
      Object.assign(person, avatar('city'), { x: run.x, z: run.z });
      data.focus = blockAt(run.x, run.z).id;
      townVehicle = null;
      s.freightBodywork(null);
      s.showTransport(null);
      driverSeat = null;
      s.workshop(false, run);
    }
    if (freight && to !== 'drive') {
      s.freightBodywork(null);
      freight = null;
      driverSeat = null;
      s.workshop(false, run);
      s.chase.yaw = 0;
    }
    if (tool === 'copy') {
      copy = null;
      tool = 'add';
      adjustHeight();
    }
    cityOverview = false;
    if (to !== 'build') residents.stopFollowing();
    mode = to;
    if (kind === 'city' && to === 'build') {
      focusCity(blockAt(person.x, person.z));
      adjustHeight();
      drawPieces(data.pieces, selected);
    }
    if (kind === 'city' && to === 'play' && blockAt(person.x, person.z).id !== data.focus) {
      Object.assign(person, avatar(kind), spawnAt(BLOCKS[data.focus]));
    }
    if (kind === 'district') $('play').textContent = freight ? 'Walk' : 'Play';
    if (to === 'build' && onDelivery()) {
      focusLot(data.stage - 1);
      adjustHeight();
    }
    clearTimeout(noticeTimer);
    $('notice').textContent = '';
    if (kind === 'garage') {
      s.workshop(mode === 'drive', run, data.tyres);
      if (mode === 'drive') routeStatus();
    }

    clearInputs();
    if (
      to === 'play' &&
      data.pieces.some((p) =>
        intervals(p, person.x, person.z).some(
          ([lo, hi]) => lo < person.y + 1.65 && hi > person.y + 0.01
        )
      )
    ) {
      if (kind === 'district') {
        // A new approach may occupy the builder's feet. Step out onto the clear pavement of this lot.
        const nearest = LOTS.reduce((a, b) =>
          Math.abs(a.x - person.x) < Math.abs(b.x - person.x) ? a : b
        );
        person = { ...avatar(kind), x: nearest.x + 0.5, z: -7.5 };
      } else rescue();
    }
    syncMode();
    s.view(mode, person, run);
  }
  const map = $('routeMap').getContext('2d');
  function drawMap() {
    const scale = 6,
      c = 67;
    map.clearRect(0, 0, 134, 134);
    map.fillStyle = '#234a44';
    map.fillRect(5, 5, 124, 124);
    map.lineWidth = 2;
    map.strokeStyle = '#83a496';
    map.setLineDash([3, 4]);
    map.beginPath();
    map.moveTo(c - 5 * scale, c + 5 * scale);
    for (const g of GATES) map.lineTo(c + g.x * scale, c - g.z * scale);
    map.stroke();
    map.setLineDash([]);
    GATES.forEach((g, i) => {
      const x = c + g.x * scale,
        y = c - g.z * scale;
      map.fillStyle = i === run.gate ? '#ffd45c' : i < run.gate ? '#87ddbf' : '#b0bcb3';
      map.beginPath();
      map.arc(x, y, 8, 0, Math.PI * 2);
      map.fill();
      map.fillStyle = '#183936';
      map.font = 'bold 11px sans-serif';
      map.textAlign = 'center';
      map.fillText(String(i + 1), x, y + 4);
    });
    map.save();
    map.translate(c + run.x * scale, c - run.z * scale);
    map.rotate(run.yaw);
    map.fillStyle = '#fff9e3';
    map.strokeStyle = '#152d28';
    map.beginPath();
    map.moveTo(0, -8);
    map.lineTo(5, 5);
    map.lineTo(0, 3);
    map.lineTo(-5, 5);
    map.closePath();
    map.fill();
    map.stroke();
    map.restore();
  }
  function routeStatus() {
    $('garageStatus').textContent =
      run.gate < GATES.length
        ? `Gate ${run.gate + 1} of ${GATES.length} · ${GATES[run.gate].name}. Follow the amber markers.`
        : 'Test lap complete! Build to edit, or Restart to drive again.';
  }
  function canalPanel() {
    $('canalPanel').hidden = mode !== 'build';
    const moving = canal.angle !== canal.target;
    const stopped = ['boatStopped', 'buggyStopped'].includes(canal.traffic);
    const busy = ['boat', 'buggy'].includes(canal.traffic);
    const closed = canal.angle === 0;
    $('play').disabled = !canEditCanal(canal);
    $('canalSettings').hidden = !editorAvailable();
    $('liftLimit').value = String(data.liftDegrees);
    $('lever').disabled = moving || busy || stopped || canal.traffic === 'done';
    $('lever').textContent = closed ? 'Raise bridge' : 'Lower bridge';
    $('dispatch').disabled = moving || busy || (!stopped && data.boatPassed && !closed);
    $('dispatch').textContent = stopped
      ? 'Retry'
      : canal.traffic === 'done'
        ? 'Retest crossing'
        : data.boatPassed
          ? 'Send buggy'
          : 'Send boat';
    let message = canal.reason;
    if (!message) {
      if (moving)
        message = canal.target > canal.angle ? 'Raising the bridge…' : 'Lowering the bridge…';
      else if (canal.traffic === 'boat') message = 'Ferry approaching the crossing.';
      else if (canal.traffic === 'buggy') message = 'Buggy travelling to the shop.';
      else if (canal.traffic === 'done')
        message = 'Both deliveries complete. The canal is open for business!';
      else if (data.boatPassed)
        message = closed
          ? 'Ferry clear. Send the buggy across your deck.'
          : 'Ferry clear. Lower the bridge for the buggy.';
      else if (!closed) message = 'Check the raised leaves. Send the ferry down the channel.';
      else
        message = 'Build from the bearings across the marked lane. Raise the leaves for the ferry.';
    }
    $('canalStatus').textContent = message;
  }
  $('mount').onchange = () => {
    if (!editorAvailable() || kind !== 'canal' || tool === 'select') return;
    draft.mount = $('mount').value;
    if (tool === 'add' && draft.mount !== 'fixed') {
      draft.x = draft.mount === 'west' ? -3 : 0;
      draft.z = -1;
    }
    adjustHeight();
    refresh();
  };
  $('liftLimit').onchange = () => {
    const degrees = Number($('liftLimit').value);
    if (
      kind !== 'canal' ||
      !editorAvailable() ||
      ![10, 40, 80].includes(degrees) ||
      degrees === data.liftDegrees
    )
      return;
    data.liftDegrees = degrees;
    resetCanalTests();
    save();
    refresh();
  };
  $('lever').onclick = () => {
    if (kind !== 'canal' || mode !== 'build' || $('lever').disabled) return;
    const issue = canal.angle === 0 ? attachmentIssue(data.pieces) : '';
    canal.reason = issue;
    if (!issue) canal.target = canal.angle === 0 ? (data.liftDegrees * Math.PI) / 180 : 0;
    clearInputs();
    syncMode();
  };
  $('dispatch').onclick = () => {
    if (kind !== 'canal' || mode !== 'build' || $('dispatch').disabled) return;
    if (canal.traffic === 'done') {
      data.boatPassed = data.complete = false;
      save();
      canal = canalState();
      car = buggy();
    } else if (canal.traffic === 'boatStopped' || canal.traffic === 'buggyStopped') {
      canal.traffic = 'ready';
      canal.reason = '';
      canal.boatZ = data.boatPassed ? 8 : -8;
      car = buggy();
    } else if (data.boatPassed) {
      car = buggy();
      car.state = 'running';
      canal.traffic = 'buggy';
      canal.reason = '';
    } else {
      sendBoat(canal);
    }
    clearInputs();
    syncMode();
  };
  function tickCanal(dt) {
    if (canal.angle !== canal.target) {
      advanceMotor(canal, data.pieces, dt);
      if (canal.angle === canal.target) {
        music.snap();
        syncMode();
      }
    }
    if (canal.traffic === 'boat') {
      advanceBoat(canal, data.pieces, dt);
      if (canal.traffic === 'boatPassed') {
        // Only an operated drawbridge qualifies the road delivery.
        if (canal.angle === 0) {
          canal.traffic = 'boatStopped';
          canal.reason = 'The ferry passed an open gap. Raise a connected bridge to qualify.';
        } else {
          canal.traffic = 'ready';
          data.boatPassed = true;
          save();
        }
      }
      if (canal.traffic !== 'boat') syncMode();
    }
    if (canal.traffic === 'buggy') {
      advanceBuggy(car, data.pieces, dt);
      if (car.state === 'won') {
        data.complete = true;
        save();
        canal.traffic = 'done';
        syncMode();
      } else if (car.state !== 'running') {
        canal.traffic = 'buggyStopped';
        canal.reason = car.reason + '. Retry, repair the deck and test again.';
        syncMode();
      }
    }
  }
  function updateTest() {
    const copy = {
      ready: data.complete
        ? 'Delivery complete. Try another crossing.'
        : 'Bridge both wheel tracks between the dashed lines.',
      running: 'Out for delivery…',
      fell: 'A wheel lost the deck. Fill the gap here.',
      stopped: 'The step is too high. Try a plate or ramp.',
      won: 'Delivered! The buggy reached the spaza shop.'
    };
    $('result').textContent = copy[car.state];
    $('test').textContent = car.state === 'ready' ? 'Test buggy' : 'Retry';
  }
  $('build').onclick = () => switchMode('build');
  crewRadio(()=>({kind,data,mode}),clearInputs);
  $('play').onclick = () => switchMode('play');
  $('test').onclick = () => {
    if (car.state !== 'ready') {
      Object.assign(car, buggy());
      updateTest();
      syncMode();
      announce('Buggy back at the start');
      return;
    }
    switchMode('build');
    // Keep both banks in sight even if the last edit was made while zoomed in.
    Object.assign(s.orbit, { focusX: 0, focusZ: 0, zoom: 1 });
    car.state = 'running';
    clearInputs();
    syncMode();
    updateTest();
  };
  $('home').onclick = () => {
    if (townVehicle) {
      const checkpoint = transportRun(
        townVehicle.pieces,
        data.transport,
        townVehicle.obstacles,
        data
      );
      if (!checkpoint) {
        announce('Last stop blocked. Return to Build and clear the bay.');
        return;
      }
      run = checkpoint;
      clearInputs();
      s.chase.yaw = 0;
      announce('Returned to the last delivery stop. Cargo is kept.');
      return;
    }
    if (freight) {
      resetFreightRun();
      announce('Returned to the last serviced bay');
      return;
    }
    if (mode === 'drive') {
      run = newRun(bodyLoad(data.pieces));
      clearInputs();
      s.chase.yaw = 0;
      routeStatus();
      return;
    }
    rescue();
    announce('Back on the plot');
  };
  $('select').onclick = () => select(null);
  $('add').onclick = () => {
    selected = null;
    tool = 'add';
    drawPieces(data.pieces, null);
    adjustHeight();
    refresh();
  };
  $('rotate').onclick = rotation;
  $('place').onclick = place;
  $('undo').onclick = () => {
    if (!history.length || !editorAvailable()) return;
    const previous = history.pop();
    if (kind === 'city') Object.assign(data, previous);
    else {
      resetTrafficOnEdit(previous);
      data.pieces = previous;
    }
    selected = null;
    tool = 'add';
    save();
    drawPieces(data.pieces, null);
    adjustHeight();
    refresh();
  };
  for (const button of $('nudgeTools').querySelectorAll('button')) {
    button.onclick = () =>
      aim(draft.x + Number(button.dataset.dx || 0), draft.z + Number(button.dataset.dz || 0));
  }
  $('move').onclick = () => {
    draft = { ...chosen() };
    tool = 'move';
    refresh();
    announce('Aim at the new stud, then Set down');
  };
  $('duplicate').onclick = () => {
    draft = { ...chosen() };
    selected = null;
    tool = 'add';
    drawPieces(data.pieces, null);
    aim(draft.x + 1, draft.z);
  };
  $('paint').onclick = () => {
    change(data.pieces.map((p) => (p.id === selected ? { ...p, color: draft.color } : p)));
    music.snap();
  };
  $('remove').onclick = () => {
    const id = selected;
    selected = null;
    change(data.pieces.filter((p) => p.id !== id));
  };
  function zoom(scale) {
    s.orbit.zoom = Math.max(
      0.32,
      Math.min(cityOverview ? 14 : kind === 'district' ? 2.25 : 1.65, s.orbit.zoom * scale)
    );
  }
  $('closer').onclick = () => zoom(0.82);
  $('farther').onclick = () => zoom(1.22);
  $('center').onclick = () => {
    const a = draftSize();
    s.orbit.focusX = draft.x + a.w / 2;
    s.orbit.focusZ = draft.z + a.d / 2;
  };
  $('view').onclick = () => {
    top = !top;
    s.orbit.pitch = top ? Math.PI / 2 - 0.001 : 0.91;
    s.orbit.yaw = top ? 0 : -0.63;
    pressed('view', top);
  };
  $('worlds').onclick = () => {
    clearInputs();
    menu.showModal();
  };
  $('name').oninput = () => {
    data.name = $('name').value.trim().slice(0, 40) || world(kind).name;
    $('worldName').textContent = data.name;
    save();
  };
  function carryingParcel() {
    return kind === 'upstairs' && data.stage === 2;
  }
  function shopPanel() {
    const stage = data.stage,
      editing = mode === 'build';
    $('shopProgress').textContent = [
      'Parcel round',
      '1 / 2 · Shop counter',
      '2 / 2 · Upstairs flat',
      'Parcel delivered'
    ][stage];
    $('shopRepair').hidden = !editing;
    $('shopAction').hidden = editing && (stage === 1 || stage === 2);
    $('shopAction').textContent = [
      'Start delivery',
      'Collect parcel',
      'Deliver parcel',
      'Deliver again'
    ][stage];
    updateHandover();
  }
  function updateHandover() {
    const active = data.stage === 1 || data.stage === 2;
    const disabled = active && (mode !== 'play' || !atHandover(data.stage, person));
    if ($('shopAction').disabled !== disabled) $('shopAction').disabled = disabled;
    const hint = routeHint(data.stage, mode === 'build', person);
    if ($('shopHint').textContent !== hint) $('shopHint').textContent = hint;
  }
  function aimRepair(which) {
    if (kind !== 'upstairs' || !editorAvailable()) return;
    copy = null;
    selected = null;
    tool = 'add';
    Object.assign(draft, REPAIRS[which]);
    adjustHeight();
    drawPieces(data.pieces, null);
    s.orbit.focusX = draft.x + size(draft).w / 2;
    s.orbit.focusZ = draft.z + size(draft).d / 2;
    refresh();
    announce('Preview ready. Tap Place brick to build here.');
  }
  $('aimStairs').onclick = () => aimRepair('stairs');
  $('aimLink').onclick = () => aimRepair('balcony');
  $('shopAction').onclick = () => {
    if (kind !== 'upstairs') return;
    if (data.stage === 0 || data.stage === 3) {
      data.stage = 1;
      rescue();
      switchMode('play');
    } else if (mode === 'play' && atHandover(data.stage, person)) {
      data.stage++;
      if (data.stage === 3) data.complete = true;
      music.snap();
    } else return;
    save();
    syncMode();
  };
  function onDelivery() {
    return kind === 'district' && data.stage > 0 && data.stage < 4;
  }
  function focusLot(index) {
    const lot = LOTS[index];
    $('lot').value = String(index);
    if (!lot) {
      Object.assign(s.orbit, {
        focusX: 0,
        focusZ: 0,
        yaw: 0,
        pitch: 1.02,
        zoom: 2.25
      });
      top = false;
      pressed('view', false);
      return;
    }
    Object.assign(s.orbit, { focusX: lot.x, focusZ: 0, zoom: 0.7 });
    if (tool === 'add' || tool === 'copy') Object.assign(draft, { x: lot.x - 1, z: -3 });
  }
  function resetFreightRun() {
    run = freightRun(freight.pieces, data.freightStop);
    run.load += cargoCount(data.freightStop) * 5;
    clearInputs();
    s.chase.yaw = 0;
  }
  function dispatchFreight(garage) {
    const issue = freightProblem(garage.pieces);
    if (issue) {
      if (kind !== 'garage') openWorld('garage');
      announce(issue);
      return;
    }
    if (kind !== 'district') openWorld('district');
    if (!data.freightStop || data.freightStop === 4) data.freightStop = 1;
    freight = {
      pieces: garage.pieces,
      tyres: Object.hasOwn(TYRES, garage.tyres) ? garage.tyres : 'road',
      obstacles: roadObstacles(data.pieces, garage.pieces)
    };
    driverSeat = drivingSeat(garage.pieces);
    resetFreightRun();
    s.freightBodywork(freight.pieces);
    s.showFreightStop(data.freightStop);
    switchMode('drive');
    save();
  }
  function updateBay() {
    const stop = data.freightStop,
      lot = LOTS[stop - 1];
    let hint = 'Both shops received their crates.';
    if (lot) {
      const dx = lot.x - run.x;
      if (canService(run, stop)) hint = 'Parked in the bay';
      else if (run.blocked) hint = 'Path blocked. Reverse and steer clear.';
      else if (Math.abs(dx) > 1.4)
        hint =
          (dx > 0 ? 'East' : 'West') +
          ' · ' +
          Math.round(Math.abs(dx)) +
          ' studs to the marked bay';
      else hint = 'Line up along the street and brake inside the gold bay.';
    }
    if ($('direction').textContent !== hint) $('direction').textContent = hint;
    const disabled = !!lot && !canService(run, stop);
    if ($('handover').disabled !== disabled) $('handover').disabled = disabled;
  }
  function serviceFreight() {
    if (data.freightStop === 4) {
      switchMode('build');
      return;
    }
    if (!canService(run, data.freightStop)) return;
    data.freightStop++;
    if (data.freightStop === 4) data.freightComplete = true;
    run.speed = 0;
    run.load = bodyLoad(freight.pieces) + cargoCount(data.freightStop) * 5;
    clearInputs();
    s.showFreightStop(data.freightStop);
    music.snap();
    save();
    districtPanel();
  }
  $('starterBuggy').onclick = () => {
    if (kind !== 'garage' || mode !== 'build' || data.pieces.length) return;
    change(starterBuggy());
    adjustHeight();
    refresh();
  };
  $('toMarket').onclick = () => dispatchFreight(data);
  $('freightStart').onclick = () => {
    let garage;
    try {
      garage = volatile.get('garage') || loadWorld('garage', localStorage);
    } catch {
      openWorld('garage');
      announce('Open a usable workshop buggy to dispatch.');
      return;
    }
    dispatchFreight(garage);
  };
  function districtPanel() {
    const stage = data.stage;
    $('lotLabel').hidden = mode !== 'build';
    $('freightStart').hidden = mode !== 'build';
    $('freightStart').textContent =
      data.freightStop > 0 && data.freightStop < 4
        ? 'Resume freight'
        : data.freightComplete
          ? 'Replay freight'
          : 'Market Freight';
    if (freight) {
      const stop = data.freightStop;
      $('districtTitle').textContent = 'Market Freight · ' + (LOTS[stop - 1]?.name || 'Complete');
      $('districtStatus').textContent = cargoCount(stop) + ' / 2 crates on board';
      $('direction').hidden = false;
      $('handover').hidden = false;
      $('handover').textContent = FREIGHT_ACTIONS[stop] || 'Return to district';
      updateBay();
      return;
    }
    $('districtTitle').textContent = onDelivery()
      ? 'Stop ' + stage + ' / 3 · ' + LOTS[stage - 1].name
      : 'Market District';
    const prompts = [
      'Build on any plot or start the produce round.',
      'Collect the crate on the depot deck.',
      'Weigh the crate on the market deck.',
      'Deliver to the spaza deck.',
      'Delivery complete. All three stops served.'
    ];
    $('districtStatus').textContent = prompts[stage];
    $('handover').textContent = [
      'Start delivery',
      'Collect crate',
      'Weigh crate',
      'Deliver crate',
      'Deliver again'
    ][stage];
    $('handover').hidden = onDelivery() && mode === 'build';
    districtDirection();
  }
  function districtDirection() {
    const active = onDelivery();
    const lot = active && LOTS[data.stage - 1];
    const atDeck = active && atStop(data.stage, person);
    let hint = '';
    if (active && mode === 'build')
      hint = 'Fit steps or a ramp to the deck edge, then return to Play.';
    else if (active) {
      const dx = lot.x - person.x;
      hint = atDeck
        ? 'At the counter'
        : Math.abs(dx) > 3
          ? (dx > 0 ? 'East' : 'West') +
            ' · ' +
            Math.round(Math.abs(dx)) +
            ' studs along the market street'
          : 'Walk up to the deck. Add steps in Build if the edge is too high.';
    }
    if ($('direction').textContent !== hint) $('direction').textContent = hint;
    $('direction').hidden = !hint;
    if ($('handover').disabled !== (active && !atDeck)) $('handover').disabled = active && !atDeck;
  }
  $('lot').add(new Option('Whole district', '-1'));
  for (const [i, lot] of LOTS.entries()) $('lot').add(new Option(lot.name, String(i)));
  $('lot').onchange = () => {
    focusLot(Number($('lot').value));
    adjustHeight();
    refresh();
  };
  $('handover').onclick = () => {
    if (kind !== 'district') return;
    if (freight) {
      serviceFreight();
      return;
    }
    if (!onDelivery()) {
      data.stage = 1;
      rescue();
      switchMode('play');
      announce('Fragile produce · walk and use ramps or steps');
    } else if (mode === 'play' && atStop(data.stage, person)) {
      data.stage++;
      if (data.stage === 4) data.complete = true;
      music.snap();
    } else return;
    save();
    syncMode();
  };
  $('cityWorld').onclick = () => {
    openWorld('city');
    announce('City map opens all 64 blocks. Plans has buildings ready to place.');
  };
  $('shopWorld').onclick = () => openWorld('upstairs');
  $('districtWorld').onclick = () => openWorld('district');
  $('freeWorld').onclick = () => openWorld('free');
  $('bridgeWorld').onclick = () => openWorld('bridge');
  $('canalWorld').onclick = () => openWorld('canal');
  $('garageWorld').onclick = () => openWorld('garage');
  for (const [id, t] of Object.entries(TYRES)) {
    const opt = document.createElement('option');
    opt.value = id;
    opt.textContent = t.label + ' · ' + t.note;
    $('tyres').append(opt);
  }
  $('tyres').onchange = () => {
    if (kind === 'garage' && mode === 'build' && Object.hasOwn(TYRES, $('tyres').value)) {
      data.tyres = $('tyres').value;
      save();
      s.workshop(false, run, data.tyres);
    }
  };
  $('brake').onpointerdown = (e) => {
    braking = true;
    $('brake').setPointerCapture(e.pointerId);
  };
  $('brake').onpointerup =
    $('brake').onpointercancel =
    $('brake').onlostpointercapture =
      () => {
        braking = false;
      };
  $('audio').onclick = () => {
    music.toggle();
    audioLabel();
  };
  function audioLabel() {
    $('audio').textContent = music.muted ? 'Enable audio' : 'Mute audio';
  }
  audioLabel();
  $('fullscreen').hidden = !document.documentElement.requestFullscreen;
  $('fullscreen').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      announce('Fullscreen unavailable');
    }
  };
  for (const [id, t] of Object.entries(TYPES)) {
    const b = document.createElement('button');
    b.dataset.type = id;
    b.title = t.label + ' · ' + t.w + ' × ' + t.d;
    b.append(
      miniature(
        id,
        ['#d66a4c', '#e9ac38', '#458f82', '#599eaf'][Object.keys(TYPES).indexOf(id) % 4]
      ),
      document.createTextNode(t.label)
    );
    b.onclick = () => {
      selected = null;
      tool = 'add';
      draft.type = id;
      draft.r = 0;
      drawPieces(data.pieces, null);
      aim(draft.x, draft.z);
    };
    $('tray').append(b);
  }
  for (const [name, hex] of Object.entries(PALETTE)) {
    const b = document.createElement('button');
    b.title = name;
    b.setAttribute('aria-label', name);
    b.style.background = hex;
    b.onclick = () => {
      draft.color = name;
      refresh();
    };
    $('colors').append(b);
  }
  // A tap only moves the preview. Camera gestures never commit edits.
  const touches = new Map();
  let lastSelectionStud = '';
  let gesture = false,
    previousPinch;
  const pinch = () => {
    const [a, b] = touches.values();
    return {
      d: Math.hypot(a.x - b.x, a.y - b.y),
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2
    };
  };
  canvas.onpointerdown = (e) => {
    if (kind === 'city') residents.stopFollowing();
    canvas.setPointerCapture(e.pointerId);
    touches.set(e.pointerId, {
      x: e.clientX,
      y: e.clientY,
      startX: e.clientX,
      startY: e.clientY
    });
    if (touches.size === 1) gesture = false;
    if (touches.size === 2) {
      gesture = true;
      previousPinch = pinch();
    }
  };
  canvas.onpointermove = (e) => {
    const pt = touches.get(e.pointerId);
    if (!pt) return;
    const dx = e.clientX - pt.x,
      dy = e.clientY - pt.y;
    pt.x = e.clientX;
    pt.y = e.clientY;
    if (Math.hypot(pt.x - pt.startX, pt.y - pt.startY) > 5) gesture = true;
    if (!gesture) return;
    if (touches.size === 2 && mode === 'build') {
      const n = pinch();
      if (previousPinch?.d && n.d) {
        zoom(previousPinch.d / n.d);
        const scale = (s.orbit.zoom * 28) / canvas.clientHeight;
        const px = (n.x - previousPinch.x) * scale,
          pz = (n.y - previousPinch.y) * scale;
        const c = Math.cos(s.orbit.yaw),
          t = Math.sin(s.orbit.yaw);
        const edgeX = kind === 'city' ? HALF : kind === 'district' ? DISTRICT.x : 10;
        const edgeZ = kind === 'city' ? HALF : kind === 'district' ? DISTRICT.z : 10;
        s.orbit.focusX = Math.max(-edgeX, Math.min(edgeX, s.orbit.focusX - px * c + pz * t));
        s.orbit.focusZ = Math.max(-edgeZ, Math.min(edgeZ, s.orbit.focusZ - px * t + pz * c));
      }
      previousPinch = n;
      return;
    }
    if (mode !== 'build') s.chase.yaw += dx * 0.009;
    else {
      s.orbit.yaw -= dx * 0.009;
      s.orbit.pitch = Math.max(0.32, Math.min(1.57, s.orbit.pitch + dy * 0.006));
      top = false;
      pressed('view', false);
    }
  };
  canvas.onpointerup = (e) => {
    const pt = touches.get(e.pointerId);
    touches.delete(e.pointerId);
    if (!pt || gesture || e.button !== 0) return;
    if (cityOverview) {
      const hit = s.pick(e.clientX, e.clientY);
      if (hit) {
        focusCity(blockAt(hit.x, hit.z));
        adjustHeight();
        drawPieces(data.pieces, selected);
        syncMode();
        save();
      }
      return;
    }
    if (!editorAvailable()) return;
    const hit = s.pick(e.clientX, e.clientY);
    if (!hit) return;
    if (tool === 'select') {
      let id = hit.id;
      if (kind === 'garage' && id) {
        const stud = Math.floor(hit.x) + ',' + Math.floor(hit.z);
        if (lastSelectionStud === stud && selected) {
          const stack = data.pieces
            .filter((p) => {
              const { w, d } = size(p);
              return hit.x >= p.x && hit.x < p.x + w && hit.z >= p.z && hit.z < p.z + d;
            })
            .sort((a, b) => b.y + size(b).h - (a.y + size(a).h));
          const current = stack.findIndex((p) => p.id === selected);
          if (current !== -1) id = stack[(current + 1) % stack.length].id;
        }
        lastSelectionStud = stud;
      }
      select(id);
    } else aim(Math.floor(hit.x + 0.00001), Math.floor(hit.z + 0.00001));
  };
  canvas.onpointercancel = (e) => {
    touches.delete(e.pointerId);
    gesture = true;
  };
  canvas.onwheel = (e) => {
    if (mode === 'build') {
      e.preventDefault();
      zoom(Math.exp(e.deltaY * 0.001));
    }
  };
  const stick = $('stick');
  function steer(e) {
    const r = stick.getBoundingClientRect(),
      x = (e.clientX - r.left - r.width / 2) / 32,
      z = -(e.clientY - r.top - r.height / 2) / 32;
    const n = Math.max(1, Math.hypot(x, z));
    vec.x = x / n;
    vec.z = z / n;
    stick.firstElementChild.style.transform = `translate(${vec.x * 28}px,${-vec.z * 28}px)`;
  }
  stick.onpointerdown = (e) => {
    activeStick = e.pointerId;
    stick.setPointerCapture(e.pointerId);
    steer(e);
  };
  stick.onpointermove = (e) => {
    if (activeStick === e.pointerId) steer(e);
  };
  stick.onpointerup = stick.onpointercancel = () => {
    activeStick = null;
    vec.x = vec.z = 0;
    stick.firstElementChild.style.transform = '';
  };
  $('jump').onpointerdown = () => {
    jump = true;
  };
  $('jump').onclick = (e) => {
    if (!e.detail) jump = true;
  };
  window.addEventListener('keydown', (e) => {
    if (
      $('crewRadio').open ||
      menu.open ||
      $('cityMap').open ||
      $('planBook').open ||
      $('residentSetup').open ||
      $('transportSetup').open ||
      ['INPUT', 'SELECT'].includes(e.target.tagName)
    )
      return;
    const k = e.key.toLowerCase();
    if (k === 'tab') return;
    if (k === 'b' && !e.ctrlKey && !e.metaKey) {
      switchMode(mode === 'build' ? 'play' : 'build');
      return;
    }
    if (mode !== 'build') {
      if (
        ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)
      ) {
        if (k === ' ' && !e.repeat) jump = true;
        keys.add(k);
        e.preventDefault();
      }
      return;
    }
    if (!editorAvailable()) return;
    if (k === 'r') rotation();
    if (k === 'enter' && !['BUTTON', 'A'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      place();
    }
    if (k === 'z' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      $('undo').click();
    }
    if (k.startsWith('arrow') && tool !== 'select') {
      e.preventDefault();
      aim(
        draft.x + (k === 'arrowright') - (k === 'arrowleft'),
        draft.z + (k === 'arrowup') - (k === 'arrowdown')
      );
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur', clearInputs);
  document.addEventListener('visibilitychange', () => {
    clearInputs();
    if (document.hidden) {
      music.quiet();
      if (kind === 'city' && (data.market?.daily || householdsFor(data).some(({ key }) => data?.[key]))) save();
    }
  });
  document.addEventListener('pointerdown', () => music.unlock());
  document.addEventListener('keydown', () => music.unlock());
  window.addEventListener('pagehide', () => {
    if (kind === 'city' && (data.market?.daily || householdsFor(data).some(({ key }) => data?.[key]))) save();
  });
  const playing = () => !document.querySelector('dialog[open]');
  const pad = window.MovementPad?.({
    storageKey: 'wga_brick_playground_controller_v1',
    south: 'Place / jump / brake', west: 'Rotate brick',
    east: 'Undo last build', north: 'Build / play or drive',
    instructions: 'Move the preview with the left stick or D-pad. Tilt further to move faster. LB and RB cycle brick shapes. Press A once per brick. In Play, tilt to walk or run. In Drive, steer left or right and push up or down for forward or reverse. Start opens Worlds.',
    activePlay: playing,
    menu: () => menu.open ? menu : null,
    selectable: () => menu.open,
    preferred: () => menu.querySelector('.padSetup'),
    back: () => menu.close(),
    setPaused: () => $('worlds').click(),
    release: resetPad,
    fire() {},
    jumpHeld(held) { controller.brake = mode === 'drive' && held; },
    jump() {
      if (mode === 'build') {
        if ($('place').disabled && editorAvailable())
          announce(tool === 'select' ? 'Choose Add or Move first' : 'Move the preview to a free stud');
        else $('place').click();
      }
      else if (mode === 'play') jump = true;
    },
    use() { if (mode === 'build') $('rotate').click(); },
    dash() { if (mode === 'build') $('undo').click(); },
    openMap() { $(mode === 'build' ? 'play' : 'build').click(); },
    look(value) {
      if (Math.abs(value) < .4) { shoulder = 0; return; }
      const step = Math.sign(value);
      if (step === shoulder) return;
      shoulder = step;
      if (!editorAvailable() || $('tray').hidden) return;
      const pieces = [...$('tray').querySelectorAll('button:not(:disabled)')];
      const index = pieces.findIndex(b => b.dataset.type === draft.type);
      const next = pieces[(index + step + pieces.length) % pieces.length];
      next?.click();
      next?.scrollIntoView({block:'nearest',inline:'nearest'});
    },
    move(x, y) {
      if (mode !== 'build') {
        controller.x = x;
        controller.z = -y;
        return;
      }
      const horizontal = Math.abs(x) > Math.abs(y);
      const axis = horizontal ? x : -y;
      if (Math.abs(axis) < .16 || !editorAvailable() || tool === 'select') {
        direction = '';
        return;
      }
      const step = Math.sign(axis), key = (horizontal ? 'x' : 'z') + step;
      const now = performance.now();
      if (direction === key && now < repeatAt) return;
      repeatAt = now + (direction === key ? 85 + 270 * (1 - Math.abs(axis)) : 360);
      direction = key;
      aim(draft.x + (horizontal ? step : 0), draft.z + (horizontal ? 0 : step));
    }
  });
  let first = 'free';
  try {
    const last = localStorage.getItem('wga.brick.active');
    if (['bridge', 'garage', 'canal', 'district', 'upstairs', 'city'].includes(last)) first = last;
    first=requestedWorld(localStorage,location.search)||first;
  } catch {}
  openWorld(first);
  if (first !== 'canal')
    announce(
      first === 'garage'
        ? 'Build on the chassis, then choose Drive'
        : 'Tap a stud or move the stick, then Place brick or A'
    );
  window.addEventListener('resize', () => s.engine.resize());
  s.engine.runRenderLoop(() => {
    pad?.poll();
    if (!playing()) resetPad();
    if (document.hidden) return;
    const dt = Math.min(0.1, s.engine.getDeltaTime() / 1000);
    elapsed += dt;
    let walking = false;
    if (
      !$('crewRadio').open &&
      !menu.open &&
      !$('cityMap').open &&
      !$('residentSetup').open &&
      !$('transportSetup').open &&
      !$('planBook').open
    ) {
      const count = Math.max(1, Math.ceil(dt / 0.0167)),
        delta = dt / count;
      for (let i = 0; i < count; i++) {
        if (kind === 'city') {
          residents.step(delta);
          market.step(delta);
        }
        if (mode === 'play') {
          const x =
            vec.x + controller.x +
            Number(keys.has('d') || keys.has('arrowright')) -
            Number(keys.has('a') || keys.has('arrowleft'));
          const z =
            vec.z + controller.z +
            Number(keys.has('w') || keys.has('arrowup')) -
            Number(keys.has('s') || keys.has('arrowdown'));
          walking = !!(x || z);
          const frontYaw = s.chase.yaw;
          advanceAvatar(
            person,
            kind,
            data.pieces,
            x * Math.cos(frontYaw) + z * Math.sin(frontYaw),
            z * Math.cos(frontYaw) - x * Math.sin(frontYaw),
            jump && !onDelivery() && !carryingParcel(),
            delta
          );
          jump = false;
          if (person.y < -5) rescue();
        }
        if (mode === 'drive') {
          const gas =
            vec.z + controller.z +
            Number(keys.has('w') || keys.has('arrowup')) -
            Number(keys.has('s') || keys.has('arrowdown'));
          const steer =
            vec.x + controller.x +
            Number(keys.has('d') || keys.has('arrowright')) -
            Number(keys.has('a') || keys.has('arrowleft'));
          const controls = [
            Math.max(-1, Math.min(1, gas)),
            Math.max(-1, Math.min(1, steer)),
            braking || controller.brake || keys.has(' '),
            delta
          ];
          if (townVehicle) {
            advanceTransport(run, townVehicle.tyres, ...controls, townVehicle.obstacles);
          } else if (freight) {
            if (data.freightStop < 4)
              advanceFreight(run, freight.tyres, ...controls, freight.obstacles);
          } else {
            const old = run.gate;
            advanceVehicle(run, data.tyres, ...controls);
            if (old !== run.gate) {
              music.snap();
              routeStatus();
              if (run.gate === GATES.length) {
                data.complete = true;
                save();
                clearInputs();
              }
            }
          }
        }
        if (kind === 'canal') tickCanal(delta);
        else if (car.state === 'running') {
          advanceBuggy(car, data.pieces, delta);
          if (car.state !== 'running') {
            if (car.state === 'won') {
              data.complete = true;
              save();
            }
            updateTest();
            syncMode();
          }
        }
      }
      if (walking && person.grounded && elapsed > stepSound) {
        music.foot();
        stepSound = elapsed + 0.31;
      }
      music.tick(
        elapsed,
        car.state === 'running' ||
          (mode === 'drive' && Math.abs(run.speed) > 0.1) ||
          (kind === 'canal' && (canal.angle !== canal.target || canal.traffic === 'boat'))
      );
    } else music.tick(elapsed, false);
    if (kind === 'garage') s.workshop(mode === 'drive', run, data.tyres);
    if (townVehicle) {
      s.workshop(true, run, townVehicle.tyres);
      updateTransport();
    } else if (freight) {
      s.workshop(true, run, freight.tyres);
      updateBay();
    } else if (mode === 'drive') drawMap();
    if (kind === 'canal') {
      s.canalMechanism(canal.angle, canal.boatZ, canal.angle !== canal.target);
      const angle = Math.round((canal.angle * 180) / Math.PI) + '°';
      if ($('angleReadout').textContent !== angle) $('angleReadout').textContent = angle;
    }
    if (kind === 'district' && mode === 'play') districtDirection();
    if (kind === 'upstairs' && mode === 'play') updateHandover();
    if (
      kind === 'city' &&
      ((mode === 'play' && renderedBlock !== blockAt(person.x, person.z)) ||
        (townVehicle && renderedBlock !== blockAt(run.x, run.z)))
    )
      drawPieces(data.pieces, null);
    if (kind === 'city') {
      const trip = residents.selectedTrip;
      if (trip && residents.watching && mode === 'build') {
        const b = blockAt(trip.x, trip.z);
        if (data.focus !== b.id) {
          data.focus = b.id;
          drawPieces(data.pieces, selected);
        }
        s.orbit.focusX = trip.x;
        s.orbit.focusZ = trip.z;
      }
      for (const profile of householdsFor(data)) {
        const occupant = data[profile.key];
        const visible =
          occupant &&
          (!profile.visit ||
            cityOverview ||
            (renderedBlock && neighbouring(renderedBlock, blockAt(occupant.x, occupant.z))));
        s.showResident(
          profile,
          visible ? occupant : null,
          !!visible && !occupant.paused && residents.moving(profile.key),
          elapsed,
          waitingAtTill(data, profile, occupant),
          visible ? restingSeat(data, occupant) : null
        );
      }
      s.showMarket(
        data.market && (data.market.supplied || data.market.receipts.length < 2)
          ? marketCounter(data)
          : null,
        data.market?.supplied ? shopStock(data) : null
      );
      s.showShopkeeper(data.market?.keeper, keeperStation(data), keeperStatus(data) === 'serving', elapsed);
      s.townLighting(
        data,
        townVehicle ? run.x : mode === 'build' ? s.orbit.focusX : s.camera.position.x,
        townVehicle ? run.z : mode === 'build' ? s.orbit.focusZ : s.camera.position.z
      );
      market.update();
      const street =
        mode === 'play' && data.streetNames ? streetLocation(data, person.x, person.z) : '';
      if ($('roadLocation').textContent !== street) {
        $('roadLocation').textContent = street;
        $('roadLocation').hidden = !street;
      }
      trailStatus();
      const now = Date.now();
      if (now < gardenUpdated || now - gardenUpdated >= 180) {
        refreshGarden(now);
        updatePost();
        updateDirections();
      }
      residents.refresh();
      updateTransport();
    }
    s.actors(
      mode,
      person,
      car,
      walking,
      elapsed,
      driverSeat,
      (kind === 'district' && !freight) || kind === 'upstairs' ? data.stage : 0
    );
    s.view(mode, person, run);
    s.scene.render();
  });
}
try {
  start();
} catch (e) {
  console.error(e);
  $('bench').hidden = true;
  $('notice').textContent = 'The 3D workshop could not start. Enable WebGL and refresh this tab.';
}
