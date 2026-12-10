import { festivalStage } from "./festival-stage.mjs";
import { jacarandas } from "./street.mjs";
import { gates, lamps, notes, ramp } from "./stands.mjs";
const navy = 0x162339,
  steel = 0x344969,
  cream = 0xffe6b3,
  gold = 0xffb525,
  teal = 0x027d82,
  mint = 0x47ffbf,
  coral = 0xff5549,
  plum = 0x653656;
const { sin, cos, PI } = Math;
export function standsScene(canvas, existing) {
  const { engine, scene, cam, sky, hero, s, sign, root } = festivalStage(
    canvas,
    existing,
    true,
    "mamelodi-vista.webp",
  );
  const { joint: J, box: b, ball: B, gem: G, tube: T, panel, shadow, glow } = s;
  scene.fogColor = new BABYLON.Color3(0.95, 0.72, 0.48);
  scene.fogStart = 18;
  scene.fogEnd = 65;
  scene.lights[2].diffuse = new BABYLON.Color3(0.32, 0.83, 1);
  const ticks = [],
    moves = [],
    blocks = [],
    tree = jacarandas(s, root, ticks);
  function block(x, z = 0) {
    const o = J(root, x, 0, z);
    blocks.push(o);
    return o;
  }
  function actor(o, x, y, z, i, mode) {
    const a = s.person(o, x, y, z, i);
    shadow(o, x, y + 0.016, z, 1.25, 0.62);
    moves.push((g, t) => {
      if (o.isEnabled()) a.animate(t, mode(g), g.x > x + o.position.x ? 1 : -1);
    });
    return a.root;
  }
  function arrow(o, x, y, z, c, d = 1) {
    for (const k of [-1, 1])
      b(o, c, x, y + k * 0.16, z, 0.54, 0.12, 0.055, -d * k * 0.72);
  }
  function lamp(o, x, y, z, c) {
    B(o, c, x, y, z, 0.32, 0.32, 0.19);
    glow(o, c, x, y, z - 0.13, 1.25, 1.25);
  }
  // Open bays reveal the active pitch. Solid retaining walls extend below every elevated surface.
  b(root, 0x386b43, 55, -9, 19, 190, 17.35, 31);
  b(root, 0x468443, 55, -1, 29, 195, 1, 52);
  b(root, 0x342c40, 55, -10, 5, 185, 19, 6);
  for (let x = -12; x < 138; x += 4) {
    b(root, x % 8 ? 0x549946 : 0x6aaa4c, x, -0.35, 18, 4, 0.09, 28);
    panel(root, "brick.webp", x, -3.4, 3.47, 4, 6.2);
    panel(root, "garden.webp", x, -0.86, 3.43, 4, 1.15);
  }
  for (const z of [9, 23]) b(root, cream, 60, -0.29, z, 155, 0.03, 0.12);
  for (let x = -8; x < 135; x += 20) {
    tree(x, 8, 7.6, 1);
    const o = block(x + 8, 14),
      a = actor(o, 0, -0.3, 0, 2, () => "walk"),
      ball = J(o, 0, 0.1, -0.7);
    B(ball, cream, 0, 0, 0, 0.8, 0.8, 0.8);
    for (let i = 0; i < 5; i++)
      G(
        ball,
        navy,
        0.29 * cos(i * 1.257),
        0.29 * sin(i * 1.257),
        -0.2,
        0.2,
        0.2,
        0.24,
      );
    moves.push((g, t) => {
      a.position.x = 3 * sin(t * 1.6);
      ball.position.x = 3.8 * sin(t * 1.6);
      ball.rotation.z = -ball.position.x * 2;
      ball.position.y = 0.12 + 0.32 * Math.abs(sin(t * 4));
    });
  }
  for (let x = -10; x < 134; x += 10) {
    const o = block(x, 5);
    shadow(o, -4, -0.287, 0, 3, 2.4);
    b(o, navy, 0, 7.55, 0, 10, 1.15, 9);
    b(o, navy, -4, -0.39, 0, 1.55, 0.51, 1.52);
    b(o, teal, 0, 7.02, -4.55, 10, 0.38, 0.2);
    for (const dx of [-4, -2, 0, 2, 4]) {
      b(o, steel, dx, 6.76, 0, 0.25, 0.44, 9);
      b(o, gold, dx, 6.54, -3, 0.14, 0.06, 1.9);
    }
    for (const y of [6.18, 6.39])
      b(o, y > 6.2 ? gold : coral, 0, y, -0.8, 10, 0.11, 0.12);
    b(o, steel, -4, 3, 0, 1.38, 7, 1.25);
    panel(o, "brick.webp", -4, 2.75, -0.64, 1.38, 6.25);
    for (const d of [-1, 1])
      b(o, navy, -4 + d * 1.23, 5.55, 0, 3.16, 0.45, 1, d * 0.63);
    b(o, teal, -4, 0.88, -0.69, 1.41, 2.43, 0.08);
    panel(o, "fascia.webp", -4, 2.26, -0.75, 1.43, 0.43);
    for (const dx of [-2, 2]) {
      b(o, navy, dx, 6, -1, 0.06, 1, 0.06);
      b(o, steel, dx, 5.51, -1, 1.36, 0.16, 0.45);
      b(o, cream, dx, 5.41, -1, 1.15, 0.06, 0.37);
      glow(o, gold, dx, 5.35, -1.25, 2.1, 0.66);
    }
    // Painted parapet and bobbing rows of supporters above the open concourse.
    for (let k = 0; k < 3; k++) {
      b(o, k % 2 ? teal : gold, 0, 8 + k * 0.48, k * 1.2 - 3, 10, 0.64, 1.25);
      const row = J(o, 0, 8.4 + k * 0.48, k * 1.2 - 3);
      for (let i = 0; i < 12; i++) {
        const dx = i * 0.82 - 4.5;
        B(
          row,
          [coral, teal, gold, cream][(i + k) % 4],
          dx,
          0.32,
          0,
          0.58,
          0.71,
          0.45,
        );
        B(row, i % 2 ? 0x713f2d : 0x4c2f28, dx, 0.83, 0, 0.38, 0.43, 0.38);
        b(row, gold, dx, 1, 0, 0.44, 0.1, 0.44);
      }
      moves.push(
        (g, t) =>
          (row.position.y =
            8.4 + k * 0.48 + 0.16 * Math.max(0, sin(6 * t + k + x))),
      );
    }
  }
  for (const [l, r] of [
    [-12, 36],
    [39, 64],
    [67, 128],
  ]) {
    const w = r - l,
      o = block((l + r) / 2);
    b(o, navy, 0, -10, 0, w, 20, 3.3);
    b(o, teal, 0, -0.055, 0, w, 0.11, 3.32);
    b(o, gold, 0, -0.15, -1.67, w, 0.085, 0.08);
    for (let i = 0; i < Math.ceil(w / 4); i++) {
      const dw = w / Math.ceil(w / 4),
        dx = -w / 2 + dw * (i + 0.5);
      panel(o, "brick.webp", dx, -3.49, -1.67, dw, 6.52);
      panel(o, "fascia.webp", dx, -0.65, -1.7, dw, 0.65);
      panel(o, "garden.webp", dx, -3.9, -1.73, dw, 2.5);
    }
  }
  const pad = block(3);
  b(pad, plum, -2.68, 0.23, 0, 0.59, 0.58, 3.28);
  b(pad, plum, 0, 0.14, 0, 6.08, 0.68, 3.36, -Math.atan(1 / 6));
  b(pad, gold, 0, 0.49, -1.69, 6.08, 0.09, 0.05, -Math.atan(1 / 6));
  sign(pad, "SLIDE SCHOOL", 0, 3.42, 1.55, 3.5, 0.65);
  for (const dx of [-1.78, 1.78]) b(pad, navy, dx, 1.75, 1.6, 0.085, 3.5, 0.08);
  actor(pad, 1, ramp(4), 1.1, 4, () => "point");
  for (const x of [35, 63]) {
    const o = block(x);
    for (let j = 0; j < 3; j++) arrow(o, -j * 0.55, 0.32, 0.8, gold);
    b(o, navy, -0.56, 0.32, 0.86, 2.06, 0.83, 0.08);
  }
  for (const [i, [x, y]] of lamps.entries()) {
    const o = block(x),
      lit = J(o),
      off = J(o);
    for (const dx of [-1.86, 1.86]) b(o, steel, dx, y / 2, 1, 0.18, y, 0.21);
    b(o, navy, 0, y - 0.17, 0, 4, 0.34, 2.9);
    b(o, gold, 0, y - 0.1, -1.48, 4, 0.1, 0.06);
    b(o, steel, 0, y + 0.45, 1.1, 1.56, 0.9, 0.48);
    b(o, navy, 0, y + 2.32, 1.32, 2.54, 1, 0.22);
    for (const dx of [-0.88, -0.44, 0, 0.44, 0.88])
      for (const dy of [2.12, 2.52]) {
        lamp(lit, dx, y + dy, 1.13, mint);
        B(off, steel, dx, y + dy, 1.13, 0.32, 0.32, 0.19);
      }
    for (const dx of [-0.59, 0.59])
      b(o, navy, dx, y + 1.3, 1.29, 0.09, 1.9, 0.09);
    sign(o, i ? "EAST LIGHTS" : "WEST LIGHTS", 0, y + 0.53, 0.83, 1.95, 0.46);
    moves.push((g) => {
      lit.setEnabled(g.step > 2 + i * 2);
      off.setEnabled(g.step <= 2 + i * 2);
    });
  }
  for (const q of gates) {
    const o = block(q.x),
      sh = J(o),
      go = J(o),
      wait = J(o),
      clear = J(o);
    b(o, navy, -2.94, -0.6, -1.75, 2.12, 0.6, 0.055);
    b(o, gold, -2.9, 0.014, 0, 3.52, 0.023, 3.32);
    for (let j = 0; j < 3; j++) arrow(o, -3.6 + j * 0.64, -0.6, -1.79, gold);
    sh.scaling.z = 0.58;
    b(o, navy, 0, 2.9, 1.6, 0.65, 5.8, 0.33);
    b(o, steel, 0, 6.1, 0, 0.62, 1.23, 0.5);
    b(o, steel, 0, 5.44, 0, 1.63, 1.1, 3.54);
    for (let j = 0; j < 9; j++) {
      b(sh, j % 2 ? 0x587393 : steel, 0, 0.36 + j * 0.47, 0, 1, 0.44, 3.06);
      b(sh, navy, 0, 0.49 + j * 0.47, -1.55, 0.96, 0.045, 0.04);
    }
    b(sh, plum, 0, 0.15, 0, 1.13, 0.3, 3.18);
    for (let j = 0; j < 4; j++)
      b(sh, gold, -0.42 + j * 0.28, 0.14, -1.61, 0.14, 0.25, 0.04, -0.45);
    for (const [group, c] of [
      [go, mint],
      [wait, coral],
      [clear, gold],
    ]) {
      lamp(group, 0, 5.45, -1.83, c);
      b(group, -2.94, -0.24, -1.78, 3.46, 0.11, 0.06);
    }
    arrow(go, 0, 2.94, -0.99, mint);
    for (const d of [-1, 1])
      b(wait, coral, 0, 2.94, -1.64, 0.69, 0.12, 0.04, d * 0.78);
    sign(clear, "OPEN", 0, 4.82, -1.83, 1.53, 0.44);
    // Mechanical travel gauge mirrors the opening, with a separate shape cue.
    const gauge = J(o, 0, 4.24, -1.72);
    b(gauge, navy, 0, 0, 0, 1.48, 0.32, 0.07);
    for (let j = 0; j < 5; j++) {
      const bar = J(gauge, j * 0.258 - 0.516, 0, -0.06);
      b(bar, j === 4 ? mint : gold, 0, 0, 0, 0.17, 0.16, 0.05);
      moves.push((g) =>
        bar.setEnabled(
          g.step === q.step &&
            (j === 4
              ? g.shutter(q).open
              : g.shutter(q).height > 0.27 + j * 0.35),
        ),
      );
    }
    moves.push((g) => {
      const v = g.shutter(q);
      gauge.setEnabled(g.step === q.step);
      sh.position.y = v.height;
      sh.scaling.y = (5.15 - v.height) / 4.36;
      go.setEnabled(v.open);
      wait.setEnabled(g.step <= q.step && !v.open);
      clear.setEnabled(g.step > q.step);
    });
  }
  const drum = block(92, 1.8),
    head = J(drum, 0, 3.9),
    wheel = J(head);
  for (const d of [-1, 1]) {
    b(drum, navy, d * 1.7, 2.37, 0, 0.29, 4.74, 0.33);
    b(drum, gold, d * 3, 5.4, 0, 6, 0.23, 0.22);
    for (let j = 0; j < 5; j++)
      b(drum, steel, d * (2 + j * 0.82), 5, 0.02, 0.16, 1, 0.18, d * 0.55);
  }
  for (let j = 0; j < 24; j++) {
    const a = (j * PI) / 12;
    b(
      wheel,
      j % 2 ? gold : coral,
      1.62 * cos(a),
      1.62 * sin(a),
      0,
      0.34,
      0.41,
      1.65,
      a,
    );
  }
  B(head, navy, 0, 0, -0.51, 3.12, 3.12, 1.48);
  const eyes = J(head, 0, 0.18, -1.26);
  for (const d of [-1, 1]) {
    b(eyes, cream, d * 0.52, 0.03, 0, 0.67, 0.36, 0.15, d * 0.17);
    B(eyes, teal, d * 0.5, 0, -0.105, 0.21, 0.27, 0.09);
    b(eyes, gold, d * 0.52, 0.34, -0.09, 0.81, 0.13, 0.12, d * 0.32);
  }
  for (let j = -3; j <= 3; j++)
    b(head, mint, j * 0.18, -0.5, -1.26, 0.09, 0.23, 0.05);
  sign(drum, "ROLLER GATE", 0, 1.59, -0.97, 3.26, 0.61);
  // Moving signal lights connect the drum to the active shutter.
  for (const d of [-1, 1])
    for (let j = 0; j < 8; j++) {
      const q = J(drum, d * (1.84 + j * 0.48), 5.39, -0.25);
      B(q, mint, 0, 0, 0, 0.22, 0.22, 0.09);
      glow(q, mint, 0, 0, -0.1, 0.62, 0.62);
      moves.push((g) =>
        q.setEnabled(
          g.won ||
            (g.step === (d < 0 ? 5 : 6) &&
              (Math.floor(g.clock * 10) - j + 8) % 8 < 3),
        ),
      );
    }
  const stop = block(106),
    cover = J(stop),
    open = J(stop);
  b(stop, navy, 0, 0.04, 0, 2.54, 0.08, 2.8);
  b(open, mint, 0, 0.1, 0, 2.42, 0.09, 2.6);
  for (let j = 0; j < 7; j++)
    b(cover, j % 2 ? gold : plum, j * 0.34 - 1, 0.14, 0, 0.34, 0.15, 2.6);
  sign(stop, "STOP", 0, -0.57, -1.81, 2.3, 0.69);
  const tunnel = block(112, 2.1),
    door = J(tunnel),
    band = J(tunnel);
  b(tunnel, navy, 0, 2.15, 0, 6, 4.3, 0.44);
  panel(tunnel, "mural.webp", 0, 2, -0.23, 5.5, 3.8);
  for (const d of [-1, 1])
    b(tunnel, gold, d * 2.94, 2.16, -0.31, 0.18, 4.32, 0.15);
  b(door, teal, 0, 2, -0.32, 5.7, 4, 0.14);
  // Mount the lettering on the lintel so the rolling door never compresses it.
  b(tunnel, navy, 0, 4.48, -0.41, 6, 0.88, 0.2);
  sign(tunnel, "PITCH TUNNEL", 0, 4.48, -0.53, 4, 0.71);
  actor(tunnel, -3.54, 0, -0.97, 3, (g) => (g.won ? "dance" : "point"));
  for (let j = -1; j <= 1; j++) {
    const p = actor(band, j * 1.29, 0, -0.94, 4 + j, () => "dance");
    T(p, teal, 0, 0.89, -0.44, 0.65, 0.49, 0.65);
    T(p, gold, 0, 1.14, -0.44, 0.69, 0.06, 0.69);
  }
  moves.push((g, t) => {
    const up = g.exposed || g.won;
    cover.position.z = up ? 3 : 0;
    open.setEnabled(up);
    door.position.y = g.won ? 4 : 0;
    door.scaling.y = g.won ? 0.18 : 1;
    band.setEnabled(g.won);
    wheel.rotation.z = g.won ? 0 : (g.step === 6 ? 3.1 : -2.2) * g.clock;
    head.rotation.z = g.won ? 0 : 0.085 * sin(4 * t);
    eyes.position.x = g.won
      ? 0
      : Math.max(-0.19, Math.min(0.19, (g.x - 92) * 0.05));
    eyes.scaling.y = g.won ? 0.14 : 1;
  });
  notes.forEach(([x, y], i) => {
    const o = J(root, x, y, -0.52);
    B(o, gold, 0, 0, 0, 0.53, 0.53, 0.12);
    B(o, navy, 0, 0, -0.067, 0.4, 0.4, 0.03);
    B(o, gold, -0.04, -0.06, -0.09, 0.14, 0.1, 0.035);
    b(o, gold, 0.018, 0.02, -0.09, 0.043, 0.19, 0.03);
    moves.push((g, t) => {
      o.setEnabled(!(g.a.notes & (1 << i)));
      o.position.y = y + 0.07 * sin(3 * t + i);
      o.rotation.y = 0.66 * sin(t * 3 + i);
    });
  });
  const celebration = J(tunnel);
  for (let i = 0; i < 42; i++) {
    const q = J(celebration);
    b(q, [mint, coral, gold, cream][i % 4], 0, 0, 0, 0.09, 0.17, 0.025);
    moves.push((g, t) => {
      if (!g.won) return;
      q.position.set(
        ((i * 3.43) % 10) - 5 + 0.38 * sin(t + i),
        5.8 - ((i * 0.75 + t * 1.44) % 5.8),
        -1 - (i % 3),
      );
      q.rotation.z = i + t * 3;
      q.rotation.y = t * 2 + i;
    });
  }
  moves.push((g) => celebration.setEnabled(g.won));
  const shade = J(root),
    halo = J(root),
    trail = J(root);
  shadow(shade, 0, 0, 0, 1.46, 0.64);
  for (let j = 0; j < 14; j++) {
    G(
      halo,
      gold,
      0.43 * cos(j * 0.449),
      0,
      0.43 * sin(j * 0.449),
      0.14,
      0.08,
      0.13,
    );
    G(
      trail,
      j % 2 ? mint : gold,
      -0.45 - j * 0.098,
      0.06 + 0.16 * sin(j) ** 2,
      0,
      0.16,
      0.045,
      0.04,
    );
  }
  s.flush();
  return {
    engine,
    scene,
    render(g, dt, reduced) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      const d = Math.min(devicePixelRatio, 1.55, 1750 / w),
        ratio = w / h,
        width = Math.max(11.6, ratio * 12.7),
        cx = g.x + 1.85,
        cy = 2.19 + Math.max(0, g.y - 1) * 0.39;
      engine.setSize(Math.round(w * d), Math.round(h * d));
      cam.position.set(cx, cy + 2.26, -12);
      cam.setTarget(new BABYLON.Vector3(cx, cy, 0));
      cam.fov = 2 * Math.atan(width / 24);
      sky.texture.uScale = Math.min(0.97, ratio / 3);
      sky.texture.uOffset =
        (1 - sky.texture.uScale) * (0.12 + (0.76 * cx) / 118);
      for (const o of blocks)
        o.setEnabled(
          Math.abs(o.position.x - cx) < width * (0.7 + o.position.z / 16) + 39,
        );
      const t = reduced ? 0 : g.t;
      for (const f of ticks) f(t);
      for (const f of moves) f(g, t);
      shade.setEnabled(g.on);
      shade.position.set(g.x, g.y + 0.035, 0);
      halo.setEnabled(g.a.notes === 32767);
      halo.position.set(g.x, g.y + (g.sliding ? 1.23 : 2.32), 0);
      trail.setEnabled(g.sliding && !reduced);
      trail.position.set(g.x, g.y, 0);
      trail.scaling.x = g.face;
      hero.animate(g, g.t);
      scene.render();
    },
  };
}
