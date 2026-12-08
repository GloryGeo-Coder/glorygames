import { studio, ink, gold, cyan, pink, cream } from "./models.mjs";
import { street } from "./street.mjs";
import { pads, targets } from "./level.mjs";
const B = globalThis.BABYLON,
  V = B.Vector3,
  pi = Math.PI;
function bouncer(s) {
  const { joint: J, box: Q, ball: A, tube: T, disc: D } = s,
    root = J(null, 36.2, 0, 0.62),
    body = J(root, 0, 2.38, 0),
    grip = [],
    feet = [];
  root.rotation.y = 0.29;
  for (let k of [-1, 1]) {
    Q(body, 0x573746, k * 1.26, 0, -0.78, 0.15, 2.42, 0.1);
    for (let j of [-1, 1]) {
      Q(body, ink, k * 1.17, j * 1.12, -0.87, 0.38, 0.21, 0.13);
      D(body, cream, k * 1.19, j * 1.11, -0.96, 0.072, 0.072, 0.025);
    }
    for (let j = 0; j < 5; j++)
      Q(
        body,
        ink,
        k * 1.05,
        0.01 - j * 0.125,
        -0.94,
        0.16,
        0.052,
        0.04,
        -0.35 * k,
      );
  }
  Q(body, ink, 0, 0, 0, 2.48, 2.59, 1.43);
  Q(body, gold, 0, 0.03, -0.09, 2.62, 2.38, 1.45);
  Q(body, 0x392c47, 0, 0.79, -0.81, 2.24, 0.77, 0.22);
  Q(body, 0x141129, 0, 0.8, -0.94, 2.05, 0.58, 0.06);
  let eyes = J(body, 0, 0.8, -1);
  for (let k of [-1, 1])
    A(eyes, cyan, k * 0.43, 0, 0, 0.44, 0.18, 0.07, k * 0.36);
  D(body, ink, 0, -0.36, -0.88, 1.76, 1.76, 0.23);
  D(body, 0xa06643, 0, -0.36, -1.01, 1.6, 1.6, 0.1);
  for (let i = 0; i < 24; i++) {
    let a = (i * pi) / 12;
    D(
      body,
      i % 3 ? 0xb8802b : cream,
      0.84 * Math.cos(a),
      -0.36 + 0.84 * Math.sin(a),
      -1.047,
      0.04,
      0.04,
      0.027,
    );
  }
  let cone = J(body, 0, -0.36, -1.12);
  for (let j = 0; j < 8; j++)
    D(
      cone,
      [ink, 0x48354c, 0x17152a, pink, 0x421a41, 0x652350, pink, 0xffb7df][j],
      0,
      0,
      -0.026 * j,
      1.51 - j * 0.18,
      1.51 - j * 0.18,
      0.09,
    );
  T(body, ink, 0, 1.37, 0, 0.51, 0.13, 0.51);
  let beacon = J(body, 0, 1.54, 0);
  A(beacon, 0xff244e, 0, 0, 0, 0.42, 0.43, 0.42);
  Q(beacon, cream, 0, 0.09, -0.19, 0.08, 0.1, 0.05);
  for (let k of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      D(body, ink, k * 1.07, -0.85 + j * 0.43, -0.85, 0.21, 0.21, 0.11);
      D(body, cream, k * 1.07, -0.85 + j * 0.43, -0.92, 0.085, 0.085, 0.03);
    }
    let a = J(body, k * 1.35, 0.44, 0);
    grip.push(a);
    D(a, ink, 0, 0, 0, 0.7, 0.7, 0.73);
    Q(a, 0x4b3952, k * 0.4, -0.27, 0, 0.98, 0.37, 0.42, -k * 0.56);
    D(a, gold, k * 0.78, -0.53, 0, 0.59, 0.59, 0.56);
    for (let j = 0; j < 4; j++)
      Q(
        a,
        j % 2 ? ink : gold,
        k * (0.32 + j * 0.12),
        -0.24 - j * 0.074,
        0,
        0.105,
        0.43,
        0.45,
        -k * 0.56,
      );
    Q(a, ink, k * 0.94, -0.17, 0, 0.42, 0.85, 0.46, -k * 0.33);
    Q(a, gold, k * 1.07, 0.14, 0, 0.74, 0.41, 0.72);
    for (let j = 0; j < 3; j++) {
      Q(a, ink, k * (0.82 + j * 0.24), 0.52, -0.09, 0.22, 0.5, 0.46);
      A(a, 0x765061, k * (0.82 + j * 0.24), 0.72, -0.13, 0.235, 0.23, 0.42);
    }
    let foot = J(root, k * 0.88, 0, 0);
    feet.push(foot);
    Q(foot, ink, 0, 0.14, 0, 1, 0.28, 1.16);
    A(foot, gold, 0, 0.28, 0, 1.03, 0.54, 1.08);
    T(foot, 0x554363, 0, 0.84, 0, 0.35, 1.08, 0.35);
    for (let j = 0; j < 5; j++) {
      T(foot, ink, 0, 0.44 + j * 0.17, 0, 0.62, 0.1, 0.62, 0, 0.1);
      T(foot, gold, 0, 0.49 + j * 0.17, 0, 0.61, 0.05, 0.61, 0, 0.1);
    }
    Q(foot, ink, 0, 0.24, -0.54, 0.72, 0.15, 0.04);
    for (let j = 0; j < 4; j++)
      Q(foot, cream, -0.24 + j * 0.15, 0.24, -0.57, 0.065, 0.13, 0.02, -0.4);
  }
  return (t, g) => {
    let wind = g.fight && g.warned && g.wave === null && !g.ready,
      bounce = g.won ? 0.18 : 0.085;
    body.position.y =
      (g.won ? 1.67 : 2.43) + (wind ? -0.38 : 0) + bounce * Math.sin(t * 6);
    body.rotation.z = 0.035 * Math.sin(t * 3);
    eyes.position.x = g.won ? 0 : -0.12;
    eyes.scaling.y = g.won ? 0.48 : 1;
    grip.forEach((a, i) => {
      a.rotation.z =
        (i ? 1 : -1) *
        (g.won
          ? -1.45 + 0.18 * Math.sin(t * 6)
          : wind
            ? -0.3
            : 0.18 * Math.sin(t * 4 + i));
      feet[i].scaling.y = body.position.y / 2.4;
    });
    cone.position.z =
      -1.12 - (g.wave !== null ? 0.16 : 0.04) * (1 + Math.sin(t * 29));
    beacon.rotation.y = t * 5;
    beacon.setEnabled(!g.won);
  };
}
export function createScene(canvas) {
  const engine = new B.Engine(canvas, true, {
      preserveDrawingBuffer: true,
      stencil: false,
      adaptToDeviceRatio: false,
    }),
    scene = new B.Scene(engine);
  scene.clearColor = new B.Color4(0.36, 0.7, 0.98, 1);
  const horizon = new B.DynamicTexture(
      "sky light",
      { width: 4, height: 512 },
      scene,
      false,
    ),
    ctx = horizon.getContext(),
    gradient = ctx.createLinearGradient(0, 0, 0, 512);
  gradient.addColorStop(0, "#396fe2");
  gradient.addColorStop(0.31, "#ffbc9c");
  gradient.addColorStop(0.56, "#fff0b5");
  gradient.addColorStop(1, "#734688");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 4, 512);
  horizon.update();
  const skyLight = new B.Layer("atmosphere", null, scene, true);
  skyLight.texture = horizon;
  scene.fogMode = B.Scene.FOGMODE_LINEAR;
  scene.fogStart = 18;
  scene.fogEnd = 84;
  scene.fogColor = new B.Color3(1, 0.8, 0.8);
  const cam = new B.FreeCamera("track", new V(0, 3, -10), scene);
  cam.minZ = 0.1;
  cam.maxZ = 160;
  const sky = new B.HemisphericLight("sky", new V(0, 1, -0.18), scene);
  sky.intensity = 0.86;
  sky.groundColor = new B.Color3(0.48, 0.38, 0.55);
  const sun = new B.DirectionalLight("sun", new V(0.52, -0.81, 0.31), scene);
  sun.diffuse = new B.Color3(1, 0.86, 0.68);
  sun.intensity = 1.02;
  const rim = new B.DirectionalLight("rim", new V(-0.8, -0.15, -0.6), scene);
  rim.diffuse = new B.Color3(1, 0.54, 0.84);
  rim.intensity = 0.52;
  const s = studio(scene),
    { joint: J, box: Q, ball: A, tube: T, disc: D } = s,
    ambient = street(s),
    player = s.hero(),
    boss = bouncer(s),
    set = J(null);
  function deck(x, y, w) {
    let o = J(set, x, y, 0);
    Q(o, ink, 0, -0.23, 0, w, 0.45, 1.52);
    Q(o, gold, 0, -0.055, 0, w, 0.11, 1.56);
    for (let i = 0; i < w * 3 - 1; i++)
      Q(
        o,
        cyan,
        -w / 2 + 0.2 + i * 0.33,
        -0.28,
        -0.78,
        0.14,
        0.14,
        0.04,
        pi / 4,
      );
    return o;
  }
  deck(12, 1.25, 3.1);
  deck(20, 2.25, 3.15);
  let lift = deck(15.75, 0, 2.2),
    shade = deck(7, 1.4, 2.85);
  for (let x of [14.88, 16.63]) {
    Q(set, ink, x, 1.3, 0.83, 0.15, 2.6, 0.2);
    Q(set, cyan, x, 1.3, 0.71, 0.055, 2.6, 0.03);
  }
  let poster = J(set, 7, 2.68, 0.05);
  Q(poster, gold, 0, 0, 0, 0.83, 0.72, 0.08);
  s.mural(poster, 0, 0, -0.05, 0.74, 0.62);
  for (let i = 0; i < 7; i++)
    Q(
      shade,
      i % 2 ? cream : pink,
      -1.2 + i * 0.4,
      -0.17,
      -0.8,
      0.39,
      0.28,
      0.08,
    );
  const flag = J(set, 24, 0, 0.91);
  T(flag, cream, 0, 1.17, 0, 0.075, 2.34, 0.075);
  let cloth = J(flag, 0, 2, 0);
  Q(cloth, 0x00dac2, 0.47, 0, 0, 0.96, 0.62, 0.08);
  D(cloth, cream, 0.43, -0.1, -0.055, 0.19, 0.15, 0.04);
  Q(cloth, cream, 0.5, 0.05, -0.06, 0.05, 0.29, 0.03);
  Q(set, 0x453253, 39, 1.8, 1.5, 3.1, 3.6, 0.6);
  Q(set, 0x231537, 39, 1.36, 1.18, 2.06, 2.72, 0.05);
  s.mural(set, 39, 1.45, 1.14, 1.85, 1.95);
  for (let x of [37.9, 40.1]) Q(set, gold, x, 1.47, 1.11, 0.14, 2.94, 0.15);
  Q(set, 0xe4583b, 39, 3.63, 1.51, 3.55, 0.2, 1.5);
  let door = J(set, 39, 0, 1.02);
  Q(door, 0x148c90, 0, 1.35, 0, 1.95, 2.7, 0.15);
  for (let i = 0; i < 6; i++) Q(door, cyan, 0, i * 0.42, 0, 1.9, 0.04, 0.04);
  Q(set, 0x371f46, 19, -5.8, -1.48, 51, 9, 0.25);
  for (let j = 0; j < 96; j++) {
    let x = -6 + j * 0.53;
    s.gem(
      set,
      j % 2 ? 0x215143 : 0x213957,
      x,
      -2.1,
      -2.12,
      0.89,
      1.76,
      0.65,
      0.32 * Math.sin(j),
    );
  }
  // Truss, hinged stage lamps and speaker stacks frame the final encounter.
  const lamps = [];
  for (let x of [25.9, 39.1]) {
    for (let k of [-1, 1])
      Q(set, ink, x + k * 0.17, 2.9, 4.78, 0.085, 5.8, 0.12);
    for (let j = 0; j < 16; j++)
      Q(
        set,
        0x926578,
        x,
        0.2 + j * 0.35,
        4.78,
        0.058,
        0.49,
        0.07,
        j % 2 ? 0.76 : -0.76,
      );
  }
  Q(set, ink, 32.5, 5.55, 4.78, 13.6, 0.15, 0.17);
  for (let i = 0; i < 14; i++) {
    let a = J(set, 26.2 + i * 0.96, 5.5, 4.73);
    lamps.push(a);
    Q(a, ink, 0, -0.17, 0, 0.34, 0.38, 0.29);
    D(a, i % 2 ? pink : gold, 0, -0.21, -0.16, 0.24, 0.24, 0.04);
    D(a, cream, 0, -0.21, -0.19, 0.13, 0.13, 0.02);
  }
  for (let x of [26, 37.8]) {
    Q(set, ink, x, 1, 3.62, 1.17, 2, 0.75);
    for (let j of [0.55, 1.45]) {
      D(set, 0x775775, x, j, 3.21, 0.85, 0.85, 0.08);
      D(set, ink, x, j, 3.15, 0.72, 0.72, 0.06);
      D(set, 0x99577a, x, j, 3.11, 0.29, 0.29, 0.04);
    }
  }
  const markers = [...pads, ...targets.map((x) => [x, 0])].map(([x, y]) => {
    let o = J(set, x, y, 0),
      off = J(o),
      on = J(o),
      hint = J(o, 0, 1.22, 0);
    for (let [v, c] of [
      [off, 0x734060],
      [on, gold],
    ]) {
      T(v, ink, 0, 0.025, 0, 1.6, 0.064, 1.23);
      T(v, c, 0, 0.065, 0, 1.52, 0.055, 1.18);
      T(v, ink, 0, 0.099, 0, 1.23, 0.022, 0.94);
      T(v, c, 0, 0.115, 0, 0.98, 0.024, 0.74);
      Q(v, c, 0, -0.18, -0.82, 0.86, 0.12, 0.03);
    }
    D(hint, gold, 0, 0, 0, 0.61, 0.61, 0.095);
    D(hint, 0x962e48, 0, 0, -0.05, 0.47, 0.47, 0.028);
    D(hint, cream, -0.045, -0.08, -0.074, 0.16, 0.13, 0.025);
    Q(hint, cream, 0.014, 0.03, -0.075, 0.046, 0.22, 0.022);
    Q(hint, cream, 0.075, 0.13, -0.075, 0.16, 0.048, 0.021);
    return { off, on, hint };
  });
  let ripple = J(set);
  for (let j = 0; j < 12; j++)
    A(
      ripple,
      j % 2 ? pink : 0xffbbec,
      0.035 * j,
      0.18 + 0.14 * Math.sin(j * 0.61),
      -0.91,
      0.11,
      0.065,
      0.07,
    );
  for (let i = 0; i < 3; i++) {
    A(
      ripple,
      [0xb41964, pink, 0xffd8ee][i],
      0,
      0.21,
      -0.015 * i,
      0.48 - i * 0.16,
      0.47 - i * 0.15,
      2.3,
    );
    Q(ripple, pink, 0.32 + i * 0.22, 0.14, 0.02, 0.05, 0.22, 2.1);
  }
  const warning = J(set);
  for (let j = 0; j < 27; j++)
    Q(warning, pink, 27 + j * 0.32, 0.02, -0.54, 0.19, 0.025, 0.15, 0, 0, 0.5);
  const shadow = J(set);
  s.shadow(shadow, 0, 0, 0, 1.07, 0.51);
  s.shadow(set, 36, 0, 0.36, 4.7, 1.42);
  const fx = [];
  for (let i = 0; i < 32; i++) {
    let o = J(set);
    Q(o, [gold, cyan, pink, cream][i % 4], 0, 0, 0, 0.07, 0.15, 0.032);
    fx.push(o);
  }
  s.flush(); // Dynamic contact and directional shadows follow moving characters and props.
  sun.position.set(8, 22, -12);
  sun.autoCalcShadowZBounds = true;
  if (
    !/swiftshader|llvmpipe|software/i.test(engine.getGlInfo().renderer) &&
    !matchMedia("(pointer:coarse)").matches
  ) {
    const shadows = new B.ShadowGenerator(768, sun);
    shadows.usePercentageCloserFiltering = true;
    shadows.filteringQuality = B.ShadowGenerator.QUALITY_LOW;
    shadows.bias = 0.0006;
    shadows.normalBias = 0.04;
    shadows.setDarkness(0.27);
    for (const m of scene.meshes) {
      m.receiveShadows = true;
      const size = m.getBoundingInfo().boundingBox.extendSize;
      if (size.x < 16 && size.y > 0.05) shadows.addShadowCaster(m, false);
    }
  }
  let cx = null,
    cy = 1.8,
    lastW = 0,
    lastH = 0;
  function render(g, dt, reduced) {
    let w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    if (w !== lastW || h !== lastH) {
      let ratio = Math.min(devicePixelRatio, 1.45, 1440 / w, 900 / h);
      engine.setSize(Math.round(w * ratio), Math.round(h * ratio));
      lastW = w;
      lastH = h;
    }
    const t = g.t,
      soft = reduced ? 0 : t,
      arena = g.fight || (g.won && g.x >= 29 && g.x < 37);
    let goal = arena ? 32.3 : g.x + 1.25,
      look = arena ? 1.88 : 2.02 + 0.42 * g.y;
    if (cx === null || Math.abs(goal - cx) > 8) cx = goal;
    cx += (goal - cx) * (1 - Math.exp(-dt * 8));
    cy += (look - cy) * (1 - Math.exp(-dt * 7));
    let width = arena ? 14.8 : Math.max(9.8, (7.45 * w) / h),
      distance = 11.7;
    cam.fovMode = B.Camera.FOVMODE_HORIZONTAL_FIXED;
    cam.fov = 2 * Math.atan(width / (2 * distance));
    cam.position.set(cx, cy + 1.05, -distance);
    cam.setTarget(new V(cx, cy, 0));
    player.animate(g, t);
    ambient(soft, g);
    boss(t, g);
    lift.position.y = g.lift;
    shade.setEnabled(g.p.shade);
    poster.setEnabled(g.p.shade && !g.p.poster);
    poster.rotation.y = 0.42 * Math.sin(soft * 2);
    flag.setEnabled(g.p.pads === 3);
    cloth.rotation.y = 0.23 * Math.sin(soft * 3);
    door.scaling.y = g.won ? 0.07 : 1;
    door.position.y = g.won ? 2.61 : 0;
    let floor = 0;
    for (let [l, r, y] of g.platforms())
      if (g.x >= l && g.x <= r && g.y >= y - 0.02) floor = Math.max(floor, y);
    shadow.position.set(g.x, floor + 0.01, 0);
    shadow.scaling.x = 1 / (1 + 0.14 * (g.y - floor));
    markers.forEach(({ off, on, hint }, i) => {
      let current =
          i < 3 ? g.p.met && g.p.pads === i : g.fight && g.round === i - 3,
        lit = i < 3 ? i < g.p.pads : i - 3 < g.round;
      on.setEnabled(lit || current);
      off.setEnabled(!lit && !current);
      on.scaling.x = current ? 1 + 0.08 * Math.sin(soft * 6) : 1;
      hint.setEnabled(current);
      hint.position.y = 1.12 + 0.1 * Math.sin(soft * 4);
    });
    lamps.forEach(
      (o, i) => (o.rotation.z = 0.37 * Math.sin(soft * (g.won ? 3 : 1.2) + i)),
    );
    ripple.setEnabled(g.fight && g.wave !== null);
    ripple.position.x = g.wave ?? 0;
    warning.setEnabled(g.fight && g.warned && g.wave === null && !g.ready);
    fx.forEach((o, i) => {
      o.setEnabled(g.won && !reduced);
      o.position.set(27 + (i % 13), 6 - ((t * 1.45 + i * 0.71) % 6), 1.32);
      o.rotation.z = t * 3 + i;
    });
    scene.render();
  }
  return { render, engine, scene };
}
