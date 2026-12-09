import { studio, ink, gold, cyan, pink, cream } from "./models.mjs";
import { street } from "./street.mjs";
import { brakes } from "./crossing.mjs";
const B = globalThis.BABYLON,
  V = B.Vector3,
  pi = Math.PI;
export function westScene(canvas, existing) {
  const engine =
      existing ??
      new B.Engine(canvas, true, {
        preserveDrawingBuffer: true,
        stencil: false,
      }),
    scene = new B.Scene(engine);
  scene.clearColor = new B.Color4(0.26, 0.13, 0.31, 1);
  const sky = new B.Layer("Late afternoon", "orlando-vista.webp", scene, true);
  sky.texture.wrapU = sky.texture.wrapV = B.Texture.CLAMP_ADDRESSMODE;
  sky.texture.uScale = 0.75;
  sky.texture.vScale = 1;
  sky.texture.vOffset = 0;
  scene.fogMode = B.Scene.FOGMODE_LINEAR;
  scene.fogStart = 16;
  scene.fogEnd = 97;
  scene.fogColor = new B.Color3(1, 0.69, 0.68);
  const cam = new B.FreeCamera("Crossing", new V(0, 3, -12), scene);
  cam.minZ = 0.1;
  cam.maxZ = 175;
  cam.fovMode = B.Camera.FOVMODE_HORIZONTAL_FIXED;
  const fill = new B.HemisphericLight("Twilight", new V(0, 1, -0.32), scene);
  fill.intensity = 0.79;
  fill.diffuse = new B.Color3(0.89, 0.85, 1);
  fill.groundColor = new B.Color3(0.48, 0.4, 0.59);
  const sun = new B.DirectionalLight("Amber", new V(0.77, -0.65, 0.29), scene);
  sun.diffuse = new B.Color3(1, 0.83, 0.61);
  sun.intensity = 1.22;
  const rim = new B.DirectionalLight("Edge", new V(-0.53, -0.29, -0.93), scene);
  rim.diffuse = new B.Color3(1, 0.58, 0.39);
  rim.intensity = 1.44;
  const s = studio(scene),
    { joint: J, box: Q, round: R, ball: A, tube: T, disc: D, glow: G } = s;
  // The moving neighbourhood is visible behind both fictional festival sets.
  const animateStreet = street(s),
    back = J(null, 0, -1.45, 10);
  for (const n of scene.transformNodes)
    if (n !== back && !n.parent) n.parent = back;
  const root = J(null),
    player = s.hero(),
    mechanic = s.person(root, 4.5, 0, 3.71, 3),
    host = s.person(root, 31.8, 0, 2.35, 2);
  const teal = 0x009e9d,
    orange = 0xf58226,
    navy = 0x29203f;
  function sign(p, text, x, y, z, w, h, colour = "#ffdc75") {
    const tex = new B.DynamicTexture(
        text,
        { width: 512, height: 112 },
        scene,
        true,
      ),
      c = tex.getContext();
    c.fillStyle = "#241934";
    c.fillRect(0, 0, 512, 112);
    c.strokeStyle = colour;
    c.lineWidth = 5;
    c.strokeRect(5, 5, 502, 102);
    c.fillStyle = colour;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "900 64px system-ui";
    c.fillText(text, 256, 53, 465);
    tex.update();
    const m = B.MeshBuilder.CreatePlane(text, { width: w, height: h }, scene);
    m.parent = p;
    m.position.set(x, y, z);
    m.material = new B.StandardMaterial(text, scene);
    m.material.disableLighting = true;
    m.material.emissiveTexture = tex;
  }
  function deck(p, x, y, w, depth = 1.25) {
    const o = J(p, x, y, 0);
    Q(o, navy, 0, -depth / 2, 0, w, depth, 2.8);
    const count = Math.ceil(w / 3);
    for (let n = 0; n < count; n++) {
      const a = -w / 2 + ((n + 0.5) * w) / count;
      s.panel(o, "wood.webp", a, 0.004, 0, w / count, 2.8, pi / 2);
      s.panel(
        o,
        "fascia.webp",
        a,
        -depth * 0.52,
        -1.41,
        w / count,
        depth * 0.79,
      );
    }
    Q(o, gold, 0, -0.079, -1.433, w, 0.13, 0.07);
    for (let i = 0; i < w; i++)
      D(o, steel, -w / 2 + 0.27 + i, -0.08, -1.48, 0.048, 0.048, 0.019);
    return o;
  }
  // Continue the service trench below the portrait camera and ground the
  // street behind the left edge of the workshop.
  Q(root, 0x171128, 16, -13, 3.9, 100, 17, 15);
  Q(root, 0x483044, -10.6, -5.55, 7, 19.2, 9.6, 1);
  for (let i = 0; i < 6; i++) {
    const x = -2.2 - 2.35 * i;
    s.panel(root, "garden.webp", x, -0.4, 6.35, 2.95, 1.58);
    s.panel(root, "garden.webp", x - 0.7, -0.53, 6.22, 2.6, 1.21);
  }
  const steel = 0x827895;
  for (const [x, w] of [
    [5, 12],
    [19.5, 5],
    [31, 6],
  ]) {
    deck(root, x, 0, w);
    Q(root, navy, x, -3.6, 0, w, 4.74, 2.69);
    Q(root, 0x855546, x, -0.15, 3.42, w, 0.29, 4.02);
    for (let i = 0; i < w; i += 2)
      s.panel(
        root,
        "garden.webp",
        x - w / 2 + i + 0.85,
        -1.71,
        -1.52,
        2.5,
        1.28,
      );
  }
  deck(root, 6.75, 1.42, 2.5, 0.42);
  deck(root, 0.95, 3.01, 2.6, 0.43);
  deck(root, 30.85, 3.75, 4.3, 0.44);
  // Open workshop, tool wall, rooftop balcony and two hand-operated switches.
  for (let x of [1.2, 5.2, 9.2]) {
    Q(root, 0xad6947, x, 1.95, 4.34, 4, 4.9, 0.24);
    s.panel(root, "brick.webp", x, 1.95, 4.2, 4, 4.9);
    T(root, ink, x - 2, 2.27, 4.02, 0.16, 4.54, 0.16);
    for (let j = 0; j < 3; j++)
      Q(root, 0x354566, x - 0.74 + j * 0.74, 3.64, 4.05, 0.68, 0.76, 0.065);
  }
  Q(root, teal, 5.2, 4.5, 4, 12.3, 0.18, 2.9);
  for (let j = 0; j < 54; j++)
    Q(root, 0x5b9eaa, -0.83 + j * 0.225, 4.607, 4, 0.042, 0.045, 2.96);
  sign(root, "EAST   /   WORKSHOP", 5.1, 4.25, 2.45, 4.2, 0.79);
  sign(root, "←   LEBO", 0.04, 1.31, 2.15, 1.74, 0.45);
  Q(root, navy, 4.45, 1.82, 3.94, 3.4, 2.32, 0.19);
  for (let i = 0; i < 9; i++) {
    let x = 3.1 + i * 0.34;
    Q(root, i % 2 ? gold : cyan, x, 2.13, 3.81, 0.066, 0.52, 0.06);
    D(root, steel, x, 2.42, 3.8, 0.191, 0.19, 0.059);
    D(root, ink, x, 2.42, 3.76, 0.09, 0.09, 0.031);
  }
  Q(root, 0x93512f, 4.4, 0.41, 3.15, 3.6, 0.81, 0.76);
  Q(root, gold, 4.4, 0.84, 3.15, 3.7, 0.08, 0.83);
  for (let x of [5.72, 7.78]) Q(root, teal, x, 0.68, 0.91, 0.17, 1.36, 0.22);
  const poster = J(root, 1, 4.01, 0.4);
  Q(poster, gold, 0, 0, 0, 1.19, 1.21, 0.09);
  s.mural(poster, 0, 0, -0.06, 1.08, 1.11);
  s.glow(poster, 0xffca56, 0, 0, -0.075, 1.51, 1.52);
  function lever(x, y) {
    const o = J(root, x, y, 0.61),
      stick = J(o, 0, 0.63, -0.25),
      light = J(o);
    R(o, ink, 0, 0.42, 0, 0.69, 0.83, 0.45);
    R(o, orange, 0, 0.47, -0.23, 0.61, 0.68, 0.09);
    D(o, navy, 0, 0.63, -0.3, 0.38, 0.38, 0.06);
    D(o, cream, 0, 0.63, -0.34, 0.21, 0.21, 0.04);
    T(stick, steel, 0, 0.24, -0.14, 0.083, 0.55, 0.083);
    A(stick, gold, 0, 0.52, -0.14, 0.28, 0.28, 0.28);
    G(stick, 0xffbd0e, 0, 0.52, -0.31, 0.69, 0.69);
    Q(light, cyan, 0, 0.29, -0.31, 0.45, 0.093, 0.035);
    G(light, cyan, 0, 0.29, -0.37, 0.78, 0.38);
    return (on) => {
      stick.rotation.z = on ? -1.92 : 0.54;
      light.setEnabled(on);
    };
  }
  const switches = [lever(3, 0), lever(7, 1.42)];
  function arrows(p, x, y, z, c, dir) {
    const o = J(p, x, y, z);
    for (let k of [-1, 1])
      R(o, c, 0, k * 0.132, 0, 0.39, 0.099, 0.075, -k * dir * 0.78);
    G(o, c, 0, 0, -0.072, 0.73, 0.72);
    return o;
  }
  const gates = [12.3, 14, 15.7].map((x) => arrows(root, x, 1.52, 0, cyan, 1));
  sign(root, "WEST   →", 10, 2.76, 2.32, 2.19, 0.55);
  sign(root, "←   EAST", 18, 1.98, 2.31, 1.94, 0.49);
  for (let x of [11, 17, 22, 28]) {
    Q(root, orange, x, -1.86, -1.42, 0.19, 3.73, 0.17);
    for (let i = 0; i < 6; i++)
      Q(root, ink, x, -0.21 - i * 0.47, -1.52, 0.17, 0.14, 0.02, 0.39);
  }

  // Separate the non-playable street from the gaps with recessed service walls.
  for (const x of [14, 25]) {
    Q(root, 0x201832, x, -3.44, 6.4, 6.3, 6.74, 0.3);
    for (let j = 0; j < 10; j++) {
      const xx = x - 2.85 + j * 0.632;
      Q(root, 0x43304d, xx, -2.2, 6.2, 0.17, 4.35, 0.1);
      Q(root, teal, xx, -0.68, 6.11, 0.061, 0.82, 0.041);
      Q(root, 0x81555c, xx, -2.79, 6.11, 0.059, 2.3, 0.045);
    }
  }
  // The recessed channel and moving utility cables leave the jump path clear.
  for (let y of [-2.11, -2.42, -3.52])
    Q(root, steel, 19, y, 2.14, 21, 0.081, 0.12);
  const pulses = Array.from({ length: 15 }, (_, i) => {
    const o = J(root, 0, -2.11, 2);
    A(o, cyan, 0, 0, 0, 0.14, 0.083, 0.1);
    G(o, cyan, 0, 0, -0.08, 0.46, 0.32);
    return o;
  });
  const lift = deck(root, 25, 0, 6, 0.48),
    wings = [-1, 1].map((k) => deck(root, 25 + 3 * k, 0, 1.11, 0.28));
  const pads = brakes.map((x, i) => {
    const o = J(root, x, 0, 0),
      lamp = J(o),
      done = J(o);
    T(o, ink, 0, 0.05, 0, 1.63, 0.1, 1.17);
    T(o, steel, 0, 0.115, 0, 1.48, 0.047, 1.02);
    T(lamp, gold, 0, 0.146, 0, 1.36, 0.04, 0.95);
    G(lamp, gold, 0, 0.18, 0, 2.4, 1.85, true);
    T(done, cyan, 0, 0.146, 0, 1.36, 0.04, 0.95);
    sign(o, "BRAKE  " + (i + 1), 0, -0.38, -1.49, 1.67, 0.4);
    return (active, locked) => {
      lamp.setEnabled(active);
      done.setEnabled(locked);
    };
  });
  const gate = J(root, 25, 0, 0.12),
    go = J(gate),
    stop = J(gate);
  for (let i = 0; i < 3; i++) arrows(go, (i - 1) * 0.5, 1.46, 0, cyan, 1);
  for (let k of [-1, 1])
    R(stop, pink, 0, 1.46, 0, 0.98, 0.145, 0.1, (k * pi) / 4);
  G(stop, pink, 0, 1.46, -0.08, 1.48, 1.48);

  // A shrinking light bar shows how much crossing time remains.
  const timer = J(gate, -1.12, 0.77, 0);
  Q(gate, ink, 0, 0.77, 0.02, 2.32, 0.113, 0.071);
  Q(timer, cyan, 1.12, 0, -0.046, 2.24, 0.056, 0.035);
  const track = J(root, 25, 0.36, 3.12);
  for (let z of [-0.45, 0.52]) {
    Q(track, steel, 0, 0, z, 7.22, 0.145, 0.12);
    Q(track, ink, 0, -0.105, z, 7.22, 0.11, 0.16);
  }
  for (let i = 0; i < 16; i++)
    Q(track, 0x745044, -3.46 + i * 0.46, -0.18, 0, 0.23, 0.16, 1.48);
  const trolley = J(root, 25, 1.9, 3.12),
    wheels = [],
    arms = [];
  trolley.enameled = true;
  // Rail Rumbler is a rolling stage winch. The face, drum, wheels, arms
  // and retractable decks all follow the same clock as the crossing cue.
  R(trolley, navy, 0, 0, 0, 3.72, 2.56, 1.52);
  R(trolley, orange, 0, 0.07, -0.16, 3.8, 2.32, 1.38);
  R(trolley, ink, 0, 0.34, -0.88, 3.3, 1.08, 0.19);
  const eyes = J(trolley, 0, 0.33, -1.01),
    smile = J(trolley, 0, -0.34, -0.94);
  for (let k of [-1, 1]) {
    R(eyes, cyan, k * 0.68, 0, 0, 0.6, 0.19, 0.083, k * 0.26);
    G(eyes, cyan, k * 0.68, 0, -0.07, 0.96, 0.54);
    R(smile, cyan, k * 0.18, 0, 0, 0.42, 0.081, 0.04, k * 0.41);
    const arm = J(trolley, k * 1.85, 0.18, 0);
    arms.push(arm);
    D(arm, ink, 0, 0, 0, 0.72, 0.72, 0.89);
    D(arm, gold, 0, 0, -0.47, 0.45, 0.45, 0.07);
    Q(arm, steel, k * 0.43, -0.17, 0, 1.01, 0.3, 0.39, -k * 0.36);
    D(arm, teal, k * 0.91, -0.33, 0, 0.59, 0.59, 0.62);
    for (let j = 0; j < 3; j++)
      R(arm, navy, k * (0.73 + 0.18 * j), -0.64, -0.15, 0.177, 0.43, 0.35);
    const wheel = J(trolley, k * 1.21, -1.17, -0.45);
    wheels.push(wheel);
    D(wheel, ink, 0, 0, 0, 1.01, 1.01, 0.69);
    D(wheel, steel, 0, 0, -0.37, 0.84, 0.84, 0.08);
    D(wheel, navy, 0, 0, -0.42, 0.66, 0.66, 0.07);
    D(wheel, gold, 0, 0, -0.47, 0.24, 0.24, 0.05);
    for (let j = 0; j < 6; j++)
      Q(wheel, orange, 0, 0, -0.46, 0.73, 0.051, 0.035, (j * pi) / 3);

    for (let j = 0; j < 4; j++) {
      D(trolley, steel, k * (0.32 + j * 0.38), 0.992, -0.86, 0.07, 0.07, 0.042);
      Q(
        trolley,
        ink,
        k * (1.12 + j * 0.127),
        -0.286,
        -0.87,
        0.064,
        0.21,
        0.037,
        -0.27,
      );
    }
    R(trolley, teal, k * 1.71, 0.27, -0.94, 0.118, 0.72, 0.092);
    D(arm, steel, 0, 0, -0.536, 0.23, 0.23, 0.04);
    D(arm, ink, k * 0.91, -0.33, -0.33, 0.38, 0.38, 0.071);
    D(arm, gold, k * 0.91, -0.33, -0.39, 0.23, 0.23, 0.058);
    T(trolley, ink, k * 1.47, 1.37, 0, 0.41, 0.19, 0.41);
    A(trolley, pink, k * 1.47, 1.59, 0, 0.34, 0.39, 0.34);
    for (let j = 0; j < 3; j++)
      Q(
        trolley,
        ink,
        k * (0.88 + j * 0.31),
        -0.65,
        -0.884,
        0.147,
        0.43,
        0.031,
        -0.48,
      );
  }
  const drum = J(trolley, 0, -0.77, -0.97);
  D(drum, ink, 0, 0, 0, 1.21, 1.21, 0.38);
  D(drum, teal, 0, 0, -0.21, 0.98, 0.98, 0.052);
  for (let j = 0; j < 8; j++)
    D(
      drum,
      gold,
      0.39 * Math.cos((j * pi) / 4),
      0.39 * Math.sin((j * pi) / 4),
      -0.26,
      0.09,
      0.09,
      0.042,
    );
  D(drum, navy, 0, 0, -0.27, 0.5, 0.5, 0.06);
  const beacon = G(trolley, pink, 0, 0.27, -1.09, 3.62, 1.41);
  for (let x of [21.6, 28.4]) {
    T(root, navy, x, 1.55, 5, 0.19, 7.9, 0.19);
    for (let j = 0; j < 9; j++)
      Q(root, gold, x, j * 0.61 - 0.54, 4.88, 0.13, 0.17, 0.06);
  }
  Q(root, ink, 25, 5.45, 5, 7, 0.22, 0.24);
  sign(root, "WEST   /   RAIL RUMBLER", 25, 5.47, 4.83, 5.3, 0.73);
  const door = J(root, 30.7, 3.75, 0.92);
  R(door, navy, 0, 1.13, 0, 1.74, 2.26, 0.4);
  R(door, teal, 0, 1.04, -0.22, 1.42, 2.05, 0.09);
  sign(door, "SHORTCUT", 0, 2.36, -0.28, 2.12, 0.46);
  const unlocked = J(door);
  G(unlocked, cyan, 0, 1, -0.33, 2.2, 2.6);
  const shadow = J(root);
  s.shadow(shadow, 0, 0, 0, 1.15, 0.75);
  const trail = J(root);
  for (let i = 0; i < 6; i++)
    G(trail, cyan, -0.23 - i * 0.28, 0.97, -0.29, 0.9, 0.69 - i * 0.095);
  s.flush();
  let cx = null,
    cy = 1.95,
    width = 0,
    height = 0;
  function render(g, dt, reduced) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    if (w !== width || h !== height) {
      const r = Math.min(devicePixelRatio, 1.45, 1440 / w, 900 / h);
      engine.setSize(Math.round(w * r), Math.round(h * r));
      width = w;
      height = h;
    }
    const t = reduced ? 0 : g.t,
      west = g.w.area === "west",
      fixed = g.w.stage >= 3,
      signDir = g.w.stage === 2 ? -1 : 1;
    const target = west ? 25 + (fixed ? 0.56 : 0.14) * (g.x - 25) : g.x + 1.14;
    if (cx === null || Math.abs(cx - target) > 8) cx = target;
    cx += (target - cx) * (1 - Math.exp(-dt * 9));
    cy += (1.94 + 0.55 * Math.max(0, g.y) - cy) * (1 - Math.exp(-dt * 8));
    cam.fov = 2 * Math.atan(Math.max(west ? 13.6 : 10.7, (7.58 * w) / h) / 24);
    cam.position.set(cx, cy + 1.29, -12);
    cam.setTarget(new V(cx, cy, 0));
    sky.texture.uOffset = 0.04 + 0.004 * cx + 0.009 * Math.sin(t * 0.05);
    animateStreet(t, {
      x: g.x,
      p: { pads: fixed ? 3 : 0 },
      fight: false,
      won: fixed,
    });
    player.animate(g, g.t);
    mechanic.animate(t, g.canDash ? "dance" : "point", Math.sign(g.x - 4));
    host.animate(t, fixed ? "dance" : "point", -1);
    switches.forEach((f, i) => f(!!(g.w.bits & (1 << i))));
    poster.setEnabled(!g.w.poster);
    poster.rotation.y = 0.25 * Math.sin(t * 2);
    gates.forEach((o, i) => {
      o.setEnabled(g.canDash);
      o.position.y = 1.53 + 0.12 * Math.sin(t * 4 - i);
    });
    pulses.forEach((o, i) => (o.position.x = 10 + ((i * 1.42 + t * 3) % 19)));
    pads.forEach((f, i) =>
      f(g.fight && g.w.stage === i + 1, g.w.stage > i + 1),
    );
    lift.setEnabled(fixed);
    lift.position.y = g.lift;
    wings.forEach((o, i) => {
      o.setEnabled(!fixed);
      o.position.x = 25 + (i ? 1 : -1) * (3.55 - g.extension * 1.05);
    });

    track.position.y = fixed ? g.lift - 3.46 : 0.36 + 0.085 * Math.sin(t * 6);
    timer.scaling.x = Math.max(0.001, g.open ? 1 - g.phase / 0.62 : 0);
    gate.setEnabled(g.fight);
    go.setEnabled(g.open);
    stop.setEnabled(!g.open);
    go.rotation.y = signDir === 1 ? 0 : pi;
    const slide = fixed ? 0 : 1.27 * Math.sin(2 * pi * g.phase);
    trolley.position.set(
      25 + slide,
      fixed ? g.lift - 1.79 : 2.13 + 0.085 * Math.sin(t * 6),
      3.12,
    );
    trolley.rotation.z = fixed ? 0 : 0.043 * Math.sin(t * 4);
    eyes.position.x = 0.17 * Math.sign(g.x - 25);
    smile.setEnabled(fixed);
    wheels.forEach((o) => (o.rotation.z = -slide * 2));
    drum.rotation.z = fixed ? g.lift * 2 : -slide * 1.6;
    arms.forEach(
      (o, i) =>
        (o.rotation.z =
          (i ? 1 : -1) * (fixed ? 0.36 : 1.03 * g.extension - 0.54)),
    );
    beacon.setEnabled(!fixed && !g.open);
    unlocked.setEnabled(g.won);
    let floor = -Infinity;
    for (const [l, r, y] of g.platforms())
      if (g.x >= l && g.x <= r && g.y >= y - 0.04) floor = Math.max(floor, y);
    shadow.setEnabled(Number.isFinite(floor));
    if (Number.isFinite(floor)) shadow.position.set(g.x, floor + 0.012, 0);
    trail.setEnabled(!reduced && g.dashing > 0);
    trail.position.set(g.x, g.y, 0);
    trail.scaling.x = g.face;
    scene.render();
  }
  return { engine, scene, render };
}
