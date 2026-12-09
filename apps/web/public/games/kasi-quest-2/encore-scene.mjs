import { studio, ink, gold, cream, cyan, pink } from "./models.mjs";
import { street } from "./street.mjs";
import { notes } from "./encore.mjs";
const B = globalThis.BABYLON,
  V = B.Vector3,
  pi = Math.PI,
  teal = 0x02867a,
  plum = 0x3b204b,
  copper = 0xee7842;
export function encoreScene(canvas, existing) {
  const engine =
      existing ??
      new B.Engine(canvas, true, {
        preserveDrawingBuffer: true,
        stencil: false,
      }),
    scene = new B.Scene(engine);
  const sky = new B.Layer("Sunset", "sky.webp", scene, true);
  sky.texture.wrapU = sky.texture.wrapV = B.Texture.CLAMP_ADDRESSMODE;
  sky.texture.uScale = 0.76;
  sky.texture.vScale = 1.7;
  sky.texture.vOffset = -0.8;
  scene.fogMode = B.Scene.FOGMODE_LINEAR;
  scene.fogStart = 17;
  scene.fogEnd = 96;
  scene.fogColor = new B.Color3(1, 0.64, 0.62);
  const cam = new B.FreeCamera("Encore", new V(0, 3.6, -12), scene);
  cam.minZ = 0.1;
  cam.maxZ = 180;
  cam.fovMode = B.Camera.FOVMODE_HORIZONTAL_FIXED;
  const fill = new B.HemisphericLight("Indigo", new V(0.1, 1, -0.4), scene);
  fill.diffuse = new B.Color3(0.84, 0.8, 1);
  fill.groundColor = new B.Color3(0.48, 0.32, 0.6);
  fill.intensity = 0.89;
  const sun = new B.DirectionalLight(
    "Apricot",
    new V(0.69, -0.71, 0.22),
    scene,
  );
  sun.diffuse = new B.Color3(1, 0.78, 0.54);
  sun.intensity = 1.28;
  const rim = new B.DirectionalLight(
    "Festival",
    new V(-0.48, -0.22, -0.9),
    scene,
  );
  rim.diffuse = new B.Color3(0.95, 0.44, 0.75);
  rim.intensity = 1.37;
  const s = studio(scene),
    { joint: J, box: Q, round: R, ball: A, tube: T, disc: D, glow: G } = s;
  const animate = street(s),
    back = J(null, -15, -1.35, 10);
  for (const n of scene.transformNodes)
    if (n !== back && !n.parent) n.parent = back;
  const root = J(null),
    hero = s.hero(),
    lebo = s.person(root, -6, 0.01, 3, 1, "lebo"),
    dancer = s.person(root, 6, 0.01, 3, 2);
  function sign(o, txt, x, y, z, w, h, color = "#ffe283") {
    const tex = new B.DynamicTexture(
        txt,
        { width: 512, height: 128 },
        scene,
        true,
      ),
      c = tex.getContext();
    c.fillStyle = "#201535";
    c.fillRect(0, 0, 512, 128);
    c.strokeStyle = color;
    c.lineWidth = 7;
    c.strokeRect(6, 6, 500, 116);
    c.fillStyle = color;
    c.font = "900 84px system-ui";
    c.textAlign = "center";
    c.textBaseline = "middle";
    if (txt.length === 1) c.font = "900 105px system-ui";
    if (txt.length === 1) c.scale(2.45, 1);
    c.fillText(txt, txt.length === 1 ? 256 / 2.45 : 256, 57, 466);
    tex.update();
    const m = B.MeshBuilder.CreatePlane(txt, { width: w, height: h }, scene);
    m.parent = o;
    m.position.set(x, y, z);
    m.material = new B.StandardMaterial(txt, scene);
    m.material.disableLighting = true;
    m.material.emissiveTexture = tex;
  }
  Q(root, plum, 0, -6, 1, 42, 12, 8);
  for (let i = -4; i <= 4; i++) {
    s.panel(root, "wood.webp", i * 3, 0.006, 1, 3, 8, pi / 2);
    s.panel(root, "fascia.webp", i * 3, -0.82, -3.01, 3, 1.32);
    s.panel(root, "garden.webp", i * 3, -2.08, -3.08, 3.3, 1.4);
  }
  Q(root, gold, 0, -0.06, -3.025, 27, 0.12, 0.04);
  // Twin shopfronts with striped canvas, lit windows, fruit crates and strings of bulbs.
  const bulbs = [],
    pads = [],
    arms = [],
    eyes = [],
    keys = [];
  for (const k of [-1, 1]) {
    const shop = J(root, k * 8.5, 0, 6);
    Q(shop, copper, 0, 2, 0, 5, 4, 1);
    s.panel(shop, "brick.webp", 0, 2, -0.51, 5, 4);
    R(shop, teal, 0, 4.03, 0, 5.24, 0.27, 1.23);
    sign(shop, k < 0 ? "ORLANDO" : "SPAZA", 0, 3.5, -0.55, 4.3, 0.74);
    Q(shop, ink, 0, 1.56, -0.54, 4, 2.17, 0.05);
    for (let j = -5; j <= 5; j++) {
      const col = j % 2 ? cream : k < 0 ? teal : copper;
      Q(shop, col, j * 0.43, 2.82, -1.2, 0.433, 0.12, 1.54, 0, -0.22);
      R(shop, col, j * 0.43, 2.56, -1.93, 0.43, 0.32, 0.09);
      for (let n = 0; n < 3; n++)
        T(
          shop,
          [gold, teal, pink][(j + 6 + n) % 3],
          j * 0.32,
          1 + n * 0.43,
          -0.67,
          0.17,
          0.28,
          0.17,
        );
    }
    Q(shop, teal, 0, 0.48, -0.75, 4.5, 0.96, 0.75);
    for (let j = 0; j < 17; j++)
      A(
        shop,
        j % 3 ? copper : gold,
        (j % 9) * 0.24 - 1,
        0.99 + Math.floor(j / 9) * 0.16,
        -1,
        0.27,
        0.26,
        0.28,
      );
    const pad = J(root, k * 4, 0, 0);
    T(pad, ink, 0, 0.026, 0, 2.1, 0.055, 1.54);
    const light = J(pad);
    T(light, gold, 0, 0.068, 0, 1.92, 0.04, 1.36);
    G(light, gold, 0, 0.09, 0, 2.7, 1.64, true);
    pads.push(light);
    const speaker = J(root, 3.95 * k, 0, 4.45);
    R(speaker, plum, 0, 1.29, 0, 1.35, 2.57, 1);
    for (const y of [0.74, 1.88]) {
      D(speaker, copper, 0, y, -0.53, 1.07, 1.07, 0.13);
      D(speaker, ink, 0, y, -0.64, 0.95, 0.95, 0.13);
      D(speaker, teal, 0, y, -0.73, 0.49, 0.49, 0.1);
      G(speaker, pink, 0, y, -0.82, 0.53, 0.53);
    }
    for (let j = 0; j < 12; j++) {
      let x = k * (1 + j * 0.69),
        y = 4.92 + 0.033 * (j - 6) ** 2;
      const dx = j === 0 ? 1 : 0.69,
        dy = j === 0 ? 0 : y - (4.92 + 0.033 * (j - 7) ** 2);
      Q(
        root,
        ink,
        x - (k * dx) / 2,
        y - dy / 2,
        5,
        Math.hypot(dx, dy) + 0.03,
        0.034,
        0.032,
        k * Math.atan2(dy, dx),
      );
      let b = J(root, x, y - 0.1, 5);
      A(b, cream, 0, 0, 0, 0.12, 0.2, 0.12);
      G(b, j % 2 ? gold : pink, 0, 0, -0.09, 0.54, 0.54);
      bulbs.push(b);
    }
  }
  // Brass and jade conductor, hinged elbows, cap, white gloves and a luminous baton.
  const body = J(root, 0, 2.53, 3.65),
    head = J(body, 0, 1.05, -0.24),
    hat = J(head);
  R(body, teal, 0, 0, 0, 2.04, 1.52, 1.04);
  R(body, gold, 0, -0.55, 0, 2.09, 0.16, 1.08);
  for (const k of [-1, 1]) {
    Q(body, gold, k * 0.44, 0.05, -0.54, 0.14, 0.68, 0.08, -k * 0.55);
    D(head, copper, k * 1.17, 0, 0, 0.36, 0.65, 0.36);
  }
  R(head, copper, 0, 0, 0, 2.31, 1.29, 1.21);
  R(head, ink, 0, 0, -0.42, 2.17, 1.06, 0.53);
  for (const k of [-1, 1]) {
    let e = J(head, k * 0.46, 0.04, -0.71);
    R(e, cyan, 0, 0, 0, 0.44, 0.144, 0.06, -k * 0.26);
    G(e, cyan, 0, 0, -0.06, 0.67, 0.27);
    eyes.push(e);
  }
  R(head, cream, 0, -0.27, -0.71, 0.31, 0.055, 0.04);
  for (const k of [-1, 1]) {
    D(body, gold, k * 0.22, -0.24, -0.55, 0.084, 0.084, 0.04);
    D(head, gold, k * 1.12, 0.06, -0.36, 0.19, 0.19, 0.1);
  }
  T(hat, teal, 0, 0.69, 0, 2.52, 0.48, 1.64);
  T(hat, gold, 0, 0.51, 0, 2.55, 0.096, 1.67);
  R(hat, ink, 0, 0.43, -0.73, 2.11, 0.13, 0.93);
  D(hat, gold, 0, 0.78, -0.81, 0.42, 0.42, 0.07);
  D(hat, plum, 0, 0.78, -0.855, 0.25, 0.25, 0.04);
  for (const k of [-1, 1]) {
    const a = J(body, k * 1.04, 0.27, 0),
      el = J(a, k * 0.68, -0.21, 0),
      hand = J(el, k * 0.54, 0.28, -0.18);
    arms.push({ a, el, k });
    A(a, gold, 0, 0, 0, 0.56, 0.55, 0.59);
    Q(a, teal, k * 0.34, -0.1, 0, 0.76, 0.39, 0.42, -k * 0.29);
    A(el, copper, 0, 0, 0, 0.4, 0.4, 0.4);
    R(el, ink, k * 0.25, 0.14, -0.08, 0.72, 0.36, 0.41, k * 0.47);
    R(hand, cream, 0, 0, 0, 0.52, 0.47, 0.42);
    for (let j = 0; j < 3; j++)
      R(hand, cream, k * (j - 0.9) * 0.14, 0.05, -0.22, 0.135, 0.27, 0.14);
    if (k === 1) {
      T(hand, gold, 0, 0.68, 0, 0.075, 1.42, 0.075);
      A(hand, cream, 0, 1.4, 0, 0.16, 0.16, 0.16);
      G(hand, gold, 0, 1.4, -0.08, 0.62, 0.62);
    }
  }
  R(root, ink, 0, 1.08, 2.85, 4.03, 1.4, 0.9);
  for (let i = 0; i < 3; i++) {
    let x = (i - 1) * 1.23;
    sign(root, notes[i], x, 1.22, 2.38, 0.99, 0.6);
    const l = J(root, x, 0.79, 2.34);
    R(l, gold, 0, 0, 0, 0.88, 0.14, 0.06);
    G(l, gold, 0, 0, -0.05, 1.23, 0.38);
    keys.push(l);
  }
  for (let i = -8; i <= 8; i++) {
    Q(root, cream, i * 0.22, 0.53, 2.23, 0.202, 0.29, 0.15);
    if (![2, 6].includes((i + 8) % 7))
      Q(root, ink, i * 0.22 + 0.11, 0.59, 2.13, 0.102, 0.19, 0.09);
  }
  const gate = J(root),
    arrows = J(root),
    wave = J(root),
    pin = J(root, 4, 1.88, 0),
    trail = J(root),
    shadow = J(root);
  // The shutter drops below the floor on a valid opening. Separate silhouettes for stop and go.
  for (let i = 0; i < 2; i++)
    R(gate, i % 2 ? copper : plum, 0, i * 0.26 + 0.13, 0.14, 0.59, 0.26, 0.42);
  for (const k of [-1, 1])
    Q(gate, pink, 0, 0.89, 0.06, 0.12, 0.76, 0.11, (k * pi) / 4);
  for (let i = -1; i <= 1; i++)
    for (const k of [-1, 1])
      Q(
        arrows,
        gold,
        i * 0.45,
        k * 0.14 + 0.75,
        0.25,
        0.11,
        0.42,
        0.09,
        k * 0.74,
      );
  G(arrows, gold, 0, 0.74, 0.36, 2.55, 1.48);
  const ring = B.MeshBuilder.CreateTorus(
    "Pink ripple",
    { diameter: 0.64, thickness: 0.105, tessellation: 28 },
    scene,
  );
  ring.parent = wave;
  ring.rotation.x = pi / 2;
  ring.material = new B.StandardMaterial("Signal", scene);
  ring.material.emissiveColor = new B.Color3(1, 0.045, 0.44);
  G(wave, pink, 0, 0, -0.08, 1.48, 1.05);
  Q(wave, cream, 0, 0, 0, 0.065, 0.064, 2.16);
  G(wave, pink, 0, -0.26, 0, 1.64, 2.31, true);
  D(pin, gold, 0, 0, 0, 0.81, 0.81, 0.13);
  D(pin, teal, 0, 0, -0.08, 0.62, 0.62, 0.06);
  D(pin, gold, -0.09, -0.11, -0.12, 0.17, 0.13, 0.05);
  Q(pin, gold, 0, 0.05, -0.12, 0.052, 0.35, 0.05);
  Q(pin, gold, 0.09, 0.18, -0.12, 0.21, 0.07, 0.05);
  for (let i = 0; i < 6; i++)
    G(trail, cyan, -0.23 - i * 0.28, 0.97, -0.29, 0.9, 0.69 - i * 0.095);
  s.shadow(shadow, 0, 0, 0, 1.16, 0.74);
  s.flush();
  let width = 0,
    height = 0;
  function render(g, dt, reduced) {
    let w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    if (w !== width || h !== height) {
      const r = Math.min(devicePixelRatio, 1.45, 1440 / w, 900 / h);
      engine.setSize(Math.round(w * r), Math.round(h * r));
      width = w;
      height = h;
    }
    const t = reduced ? 0 : g.t,
      p = Math.sin(t * 4 * pi),
      done = g.round === 3,
      open = g.phase === "gold",
      up = open || done || g.phase === "crossed";
    cam.fov = 2 * Math.atan(Math.max(14.5, (7.7 * w) / h) / 24);
    cam.setTarget(new V(0, 2.36, 0));
    sky.texture.uOffset = 0.08 + 0.009 * Math.sin(t * 0.05);
    animate(t, { x: g.x, p: { pads: done ? 3 : 0 }, fight: false, won: done });
    hero.animate(g, g.t);
    lebo.animate(t, done ? "mix" : "point", 1);
    dancer.animate(t, done ? "dance" : "point", -1);
    const bow = done ? 0.5 + 0.45 * Math.cos((t * pi) / 2) : 0;
    body.position.y = 2.52 + 0.06 * p - 0.44 * bow;
    head.position.z = -0.24 - 0.42 * bow;
    head.rotation.x = -0.31 * bow;
    head.rotation.y = -0.055 * g.x;
    eyes.forEach((e) => (e.scaling.y = t % 3.1 < 0.09 && t > 0 ? 0.12 : 1));
    arms.forEach(({ a, el, k }) => {
      a.rotation.z =
        k *
        (done
          ? 0.82 + 0.28 * p
          : open
            ? 0.44
            : g.phase === "waves" && g.clock < 0
              ? 0.91
              : 0.1 + 0.13 * p);
      el.rotation.z = k * (open ? -0.54 : 0.17 * p);
    });
    bulbs.forEach((b, i) => b.scaling.setAll(1 + 0.12 * Math.sin(t * 6 + i)));
    gate.position.y +=
      ((up ? -3.1 : 0) - gate.position.y) * (1 - Math.exp(-dt * 24));
    arrows.setEnabled(open);
    arrows.rotation.y = g.dir < 0 ? pi : 0;
    wave.setEnabled(g.wave !== null);
    wave.position.set(g.wave ?? 0, 0.31, 0);
    pads.forEach((l, i) =>
      l.setEnabled(
        done || (i === 0 ? -1 : 1) === (g.phase === "crossed" ? g.dir : -g.dir),
      ),
    );
    keys.forEach((l, i) => l.setEnabled(i < g.round));
    pin.setEnabled(done && !g.won);
    pin.position.y = 2.82 + 0.11 * Math.sin(t * 3);
    pin.rotation.y = 0.47 * Math.sin(t * 2);
    shadow.position.set(g.x, 0.015, 0);
    trail.setEnabled(!reduced && g.dashing > 0);
    trail.position.set(g.x, g.y, 0);
    trail.scaling.x = g.face;
    scene.render();
  }
  return { engine, scene, render };
}
