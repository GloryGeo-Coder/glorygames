import { festivalStage } from "./festival-stage.mjs";
import { avenue } from "./trees.mjs";
import { beat, stops, half, notes, allNotes } from "./valley.mjs";
const { PI, sin, cos } = Math;
const ink = 0x142442,
  blue = 0x1659ac,
  cyan = 0x23dcd4,
  mint = 0x76ffbd,
  gold = 0xffba1c,
  ivory = 0xfff5cb,
  pink = 0xe7296f,
  red = 0xff502b,
  plum = 0x7025ac;
const dyes = [cyan, gold, pink, blue, ivory, plum];
// Paired, articulated fabric panels. The taper, camber and stitched colour bands
// are in the geometry so the cloth stays legible when the fins turn edge-on.
function sail(D, scene, J, parent, side, span, depth, player) {
  let pivot = parent;
  const joints = [],
    n = 12;
  const material = new D.StandardMaterial("Woven sail", scene);
  material.backFaceCulling = false;
  material.twoSidedLighting = true;
  material.specularColor = new D.Color3(0.16, 0.18, 0.23);
  material.emissiveColor = new D.Color3(0.065, 0.05, 0.08);
  for (let k = 0; k < n; k++) {
    const o = J(pivot, k ? (side * span) / n : 0, 0, 0);
    joints.push(o);
    pivot = o;
    const pos = [],
      idx = [],
      colors = [],
      normals = [];
    function vertex(u, v, c) {
      const t = (k + u) / n,
        cut = Math.pow(1 - t, 0.59);
      pos.push(
        (side * u * span) / n,
        depth * (0.14 * sin(v * PI) * cut + 0.07 * t),
        depth * ((v - 0.39) * cut + 0.32 * t * t),
      );
      colors.push((c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255, 1);
    }
    for (let r = 0; r < 18; r++) {
      const zig = Math.abs((k % 6) - 3),
        c =
          r === 0 || r === 17
            ? gold
            : r === 1 || r === 16
              ? ink
              : r === 4 + zig
                ? ivory
                : r === 5 + zig
                  ? ink
                  : r < 5 + zig
                    ? player
                      ? red
                      : cyan
                    : r === 12 - zig
                      ? gold
                      : r < 14
                        ? player
                          ? blue
                          : plum
                        : pink;
      const j = pos.length / 3;
      vertex(0, r / 18, c);
      vertex(1, r / 18, c);
      vertex(1, (r + 1) / 18, c);
      vertex(0, (r + 1) / 18, c);
      idx.push(j, j + 2, j + 1, j, j + 3, j + 2);
    }
    D.VertexData.ComputeNormals(pos, idx, normals);
    const mesh = new D.Mesh("Stitched panel", scene),
      v = new D.VertexData();
    v.positions = pos;
    v.indices = idx;
    v.normals = normals;
    v.colors = colors;
    v.applyToMesh(mesh);
    mesh.material = material;
    mesh.parent = o;
    mesh.isPickable = false;
  }
  return (t, up) =>
    joints.forEach((o, k) => {
      o.rotation.z =
        side *
        ((k === 0 ? (player ? 0.16 : up ? 0.25 : -0.31) : 0) +
          (player ? 0.009 : 0.029) * sin(t * 3 - k * 0.37) +
          (player ? -0.019 : up ? 0.024 : -0.014));
    });
}
export function valleyScene(canvas, existing) {
  const { engine, scene, sky, cam, s, sign, root, hero } = festivalStage(
    canvas,
    existing,
    true,
    "umlazi-vista.webp",
  );
  const D = BABYLON,
    { joint: J, box: b, tube: T, ball: B, gem: G, glow, panel } = s;
  const motion = [],
    plant = avenue(s, scene);
  scene.fogColor = new D.Color3(0.68, 0.83, 0.92);
  scene.fogEnd = 65;
  function tag(o, txt, x, y, z, w = 2.3, c = "#ffe072") {
    const n = J(o, x, y, z);
    sign(n, txt, 0, 0, 0, w, w / 4, c);
    return n;
  }
  // The view opens as the route climbs above the roofs.
  for (let i = 0; i < 32; i++) {
    const x = i * 4.7 - 15,
      y = -4.5 + 0.054 * x + 1.4 * sin(i * 0.57),
      z = 14 + 2 * sin(i);
    const o = J(root, x, y, z);

    // Each house stands on a continuous terrace down to the valley floor.
    b(o, 0x365043, 0, -15, 0, 4.73, 30, 8.4);
    b(o, 0x779841, 0, -0.08, 0, 4.74, 0.16, 8.44);
    b(o, 0x94624b, 0, -0.69, -4.23, 4.72, 1.26, 0.09);
    panel(o, "brick.webp", 0, -0.78, -4.29, 4.7, 1.39);
    b(o, 0x293c44, 0, -4, -4.21, 4.71, 4.98, 0.04);
    for (let j = 0; j < 12; j++) {
      const dx = j * 0.4 - 2.19,
        h = 0.29 + 0.16 * sin(i + j * 3);
      B(
        o,
        j % 2 ? 0x386637 : 0x5c9234,
        dx,
        0.08,
        -4.16,
        0.68,
        h * 2 + 0.3,
        0.62,
      );
      G(
        o,
        j % 3 ? 0x4b7435 : 0x90b139,
        dx,
        -0.27,
        -4.52,
        0.38,
        0.9 + 0.44 * cos(j + i),
        0.25,
      );
      B(o, j % 3 ? ivory : pink, dx, h, -4.41, 0.13, 0.12, 0.12);
      if (j % 2 === 0) b(o, 0xc8a478, dx, -0.015, -2.58, 0.39, 0.043, 0.94);
    }
    for (const side of [-1, 1])
      b(o, ivory, side * 1.94, 1, -1.42, 0.063, 2, 0.07);
    b(o, 0x75422e, 1.34, 2.5, 0, 0.28, 0.61, 0.34);
    b(o, ink, 1.34, 2.82, 0, 0.38, 0.07, 0.42);
    b(o, 0x614944, 0, 0.09, -1.41, 3.91, 0.18, 0.08);

    b(
      o,
      [0xefa95a, 0x7ce1ce, 0xf98878, 0xffdb91][i % 4],
      0,
      1,
      0,
      3.92,
      2.2,
      2.8,
    );
    b(o, ink, 0, 2.19, 0, 4.29, 0.14, 3.14, 0, 0.1);
    for (let k = 0; k < 20; k++)
      b(
        o,
        i % 2 ? 0x984435 : 0x356181,
        k * 0.215 - 2.04,
        2.28,
        0,
        0.2,
        0.08,
        3.14,
        0,
        0.1,
      );
    b(o, ink, -0.96, 0.78, -1.44, 0.84, 1.61, 0.07);
    b(o, dyes[i % 6], -0.94, 0.77, -1.49, 0.71, 1.49, 0.04);
    b(o, ivory, 0.75, 1.16, -1.43, 1.49, 0.94, 0.04);
    for (const side of [-1, 1])
      b(o, blue, 0.75 + side * 0.35, 1.16, -1.47, 0.62, 0.82, 0.04);
    if (i % 2 === 0) {
      const sway = plant(root, x + 2, z - 2, 6.3 + sin(i), i, i % 4 === 0, y);
      motion.push((g, t) => sway(t));
    }
  }
  for (let i = 0; i < 10; i++) {
    const bird = J(root),
      wings = [];
    for (const side of [-1, 1]) {
      const wing = J(bird);
      wings.push(wing);
      B(wing, ink, side * 0.31, 0, 0, 0.71, 0.08, 0.18);
    }
    motion.push((g, t) => {
      bird.position.set(
        ((i * 17 + 2 * t) % 151) - 14,
        6 + i * 0.61 + 0.6 * sin(t + i),
        18 + i,
      );
      wings.forEach(
        (o, j) =>
          (o.rotation.z = (j ? 1 : -1) * (0.32 + 0.48 * sin(t * 5 + i))),
      );
    });
  }
  function flags(o, w) {
    for (const side of [-1, 1])
      T(o, ink, (side * w) / 2, 1.85, 2.95, 0.08, 3.7, 0.08);
    for (let j = 0; j < 14; j++) {
      const u = (j + 0.5) / 14 - 0.5,
        y = 3.12 + 2.28 * u * u;
      b(
        o,
        ink,
        u * w,
        y,
        2.95,
        w / 14 + 0.07,
        0.026,
        0.027,
        Math.atan((4.56 * u) / w),
      );
      const n = J(o, u * w, y, 2.95);
      G(n, dyes[j % 6], 0, -0.18, 0, w / 17, 0.42, 0.05);
      motion.push(
        (g, t) => (n.rotation.z = 0.33 + 0.24 * sin(t * 4 - j * 0.61)),
      );
    }
  }
  function pad(o, r) {
    panel(o, "wood.webp", 0, 0, 0, r * 2, 2.32, PI / 2);
    b(o, ink, 0, -0.17, 0, r * 2, 0.32, 2.37);
    b(o, gold, 0, -0.09, -1.2, r * 2, 0.14, 0.06);
    for (let j = 0; j < 3; j++)
      T(
        o,
        [gold, ink, gold][j],
        0,
        0.012 + j * 0.014,
        0,
        2.01 - j * 0.55,
        0.018,
        2.01 - j * 0.55,
      );
    for (const side of [-1, 1])
      for (let j = 0; j < 3; j++)
        b(
          o,
          j % 2 ? ink : gold,
          side * (r - 0.14 - 0.18 * j),
          0.035,
          0,
          0.17,
          0.045,
          2.31,
        );
  }
  for (let i = 0; i < 5; i++) {
    const o = J(root, stops[i], i, 0),
      r = half(i);
    b(o, ink, 0, -10, 0.85, r * 2 - 0.19, 19.6, 5.05);
    for (let j = 0; j < 3; j++)
      panel(o, "brick.webp", 0, -3.4 - j * 6, -1.69, r * 2 - 0.21, 6);
    b(o, dyes[i], 0, -0.53, -1.73, r * 2, 0.45, 0.12);
    for (let j = -3; j <= 3; j++)
      G(o, ivory, j * 0.61, -0.53, -1.82, 0.25, 0.27, 0.04);
    pad(o, r);
    flags(o, 2 * r - 0.3);
    const title = tag(
      o,
      [
        "DRYING DECK",
        "CURRENT TWO",
        "FLUTE PLAYER",
        "WEST PERCH",
        "EAST PERCH",
      ][i],
      0,
      2.4,
      2.57,
      2.66,
    );
    const saved = tag(o, "✓ SAVED", 0, 2.4, 2.56, 2.18, "#6effc7");
    const npc = s.person(o, -1.36, 0, 2.07, i + 1);
    if (i === 2) {
      T(npc.head, gold, 0.48, -0.11, -0.31, 0.067, 1.03, 0.067, 1.57);
      for (let j = 0; j < 6; j++)
        B(npc.head, ink, 0.24 + j * 0.1, -0.105, -0.36, 0.044, 0.044, 0.03);
    }
    motion.push((g, t) => {
      npc.animate(
        t / (2 * beat),
        i === 2 ? "flute" : g.step >= i ? "dance" : "point",
        i === 2 ? 0 : 1,
      );
      saved.setEnabled(i > 0 && i === g.step && g.on);
      title.setEnabled(!saved.isEnabled());
    });
  }
  // A short fan of notes answers each saved landing.
  const response = J(root);
  for (let j = 0; j < 6; j++) {
    const n = J(response);
    B(n, gold, 0, 0, 0, 0.17, 0.14, 0.12);
    b(n, ivory, 0.07, 0.12, 0, 0.038, 0.28, 0.04);
    b(n, gold, 0.13, 0.25, 0, 0.15, 0.06, 0.04, -0.28);
    motion.push((g, t) => {
      const f = (t + j * 0.13) % 1;
      n.position.set(-1.05 + f * (j * 0.39 - 0.85), 1.56 + f * 2.2, 1.12);
      n.scaling.setAll(1 - f * 0.72);
    });
  }
  motion.push((g) => {
    response.setEnabled(
      g.on && (g.t < g.until || g.pulseAge > 0) && g.step > 0,
    );
    response.position.set(g.x, g.y, 0);
  });
  const road = J(root, 108, 5, 0);
  b(road, ink, 0, -10, 0.94, 16, 19.94, 5.08);
  for (let j = 0; j < 4; j++) {
    panel(road, "wood.webp", j * 4 - 6, 0, 0, 4, 2.39, PI / 2);
    panel(road, "brick.webp", j * 4 - 6, -3, -1.62, 4, 6);
    const fan = s.person(road, j * 3 - 5, 0, 2, j + 1);
    motion.push((g, t) => fan.animate(t / (2 * beat), "dance", 0, j % 3));
  }
  flags(road, 15);
  tag(road, "HILLSIDE RETURN →", 2, 2.49, 2.25, 3.7);
  const wing = J(root),
    cloth = J(wing, 0, 2.78, 0),
    panels = [];
  cloth.rotation.x = -0.62;
  for (const side of [-1, 1]) {
    panels.push(sail(D, scene, J, cloth, side, 1.82, 1.49, true));

    T(wing, ink, side * 0.55, 2.15, 0.14, 0.065, 1.85, 0.065, -side * 0.53);
    T(wing, gold, side * 0.69, 2.16, -0.12, 0.031, 2.06, 0.031, -side * 0.69);
    B(wing, ink, side * 0.24, 1.37, 0, 0.28, 0.24, 0.21);
  }
  G(cloth, gold, 0, 0, -0.48, 0.29, 0.25, 0.36);
  // A large manta signals from beyond the next stream, then descends to carry the final pad.
  const ray = J(root),
    body = J(ray, 0, -0.91, 0),
    fins = [],
    tail = [];
  B(body, ink, 0, 0, 0, 3.47, 1.57, 2.53);
  B(body, cyan, 0, -0.26, -0.24, 3.28, 1.04, 2.25);
  B(body, ivory, 0, -0.47, -0.57, 2.31, 0.52, 1.68);
  B(body, ink, 0, -0.4, -1.39, 0.88, 0.13, 0.07);
  G(body, gold, 0, 0.16, -1.25, 0.49, 0.77, 0.11);
  for (const side of [-1, 1]) {
    const fin = J(body, side * 1.22, 0.08, 0);
    fin.rotation.x = -0.48;
    fins.push(sail(D, scene, J, fin, side, 3.38, 3.19, false));
    B(body, ink, side * 0.94, 0.04, -1, 0.64, 0.58, 0.41);
    B(body, gold, side * 0.94, 0.06, -1.22, 0.41, 0.39, 0.1);
    B(body, ink, side * 0.94, 0.06, -1.3, 0.21, 0.32, 0.06);
    B(body, ivory, side * 0.87, 0.15, -1.35, 0.09, 0.11, 0.05);
    B(body, plum, side * 1.26, -0.32, -1.31, 0.37, 0.43, 1.24, 0, 0.48);
    G(body, gold, side * 1.26, -0.03, -1.82, 0.25, 0.36, 0.37);
  }
  let chain = J(body, 0, -0.32, 1);
  for (let j = 0; j < 18; j++) {
    chain = J(chain, 0, -0.22, 0.17);
    tail.push(chain);
    B(chain, j % 3 ? plum : gold, 0, 0, 0, 0.32 - j * 0.012, 0.41, 0.39);
  }
  const back = J(ray);
  pad(back, half(5));
  const signalUp = tag(ray, "↑  LIFT  ↑", 0, 1.04, 0, 2.36, "#84ffc8"),
    signalDown = tag(ray, "↓  WAIT  ↓", 0, 1.04, 0, 2.36, "#ff9f75");

  const currents = [true, false].map((up) => {
    const o = J(root),
      c = up ? mint : red;

    for (let j = 0; j < 22; j++) {
      const arrow = J(o);
      for (const side of [-1, 1])
        b(
          arrow,
          c,
          side * 0.096,
          0,
          0,
          0.29,
          0.069,
          0.065,
          -side * (up ? 1 : -1) * 0.61,
        );
      motion.push((g, t) => {
        const f = (t * 0.51 + j * 0.37) % 1;
        arrow.position.set(
          ((j % 5) - 2) * 0.86 + 0.17 * sin(t * 3 + j),
          -1 + 6 * (up ? f : 1 - f),
          1.37 + sin(j),
        );
        arrow.scaling.setAll(0.52 + 0.61 * sin(f * PI));
      });
    }
    return o;
  });
  const tokens = notes.map(([x, y]) => {
    const o = J(root, x, y, -0.43);
    B(o, ink, 0, 0.17, 0.18, 0.76, 0.83, 0.11);
    B(o, gold, -0.1, 0, 0, 0.31, 0.24, 0.19);
    b(o, gold, 0.03, 0.22, 0, 0.088, 0.49, 0.08);
    b(o, gold, 0.16, 0.42, 0, 0.28, 0.14, 0.08, -0.26);
    glow(o, gold, 0, 0.19, 0.14, 0.91, 0.91);
    return o;
  });
  const halo = J(root),
    shadow = J(root);
  s.shadow(shadow, 0, 0, 0, 1.25, 0.54);
  for (let j = 0; j < 19; j++)
    B(
      halo,
      gold,
      0.4 * cos((j * PI * 2) / 19),
      0,
      0.33 * sin((j * PI * 2) / 19),
      0.12,
      0.07,
      0.1,
    );
  s.flush();
  let cx,
    cy,
    spread = 0;
  return {
    engine,
    scene,
    render(g, dt, reduced) {
      const width = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!width || !h) return;
      const scale = Math.min(devicePixelRatio, 1.5, 1600 / width);
      engine.setSize(Math.round(width * scale), Math.round(h * scale));
      const t = reduced ? 0 : g.t,
        up = g.launched ?? g.air.up;
      const tx = g.x + (g.won ? 1.5 : 3.1),
        ty =
          g.step +
          2.38 +
          Math.max(0, g.y - g.step) * (g.step === 4 ? 0.31 : 0.48);
      const k =
        reduced || cx == null || Math.abs(tx - cx) > 9
          ? 1
          : 1 - Math.exp(-12 * dt);
      cx = cx == null ? tx : cx + (tx - cx) * k;
      cy = cy == null ? ty : cy + (ty - cy) * k;
      cam.position.set(cx, cy + 3.8, -13);
      cam.setTarget(new D.Vector3(cx, cy, 0));
      cam.fov = 2 * Math.atan(Math.max(18, (11.7 * width) / h) / 27);
      sky.texture.uScale = Math.min(0.98, width / h / 3);
      sky.texture.uOffset = ((1 - sky.texture.uScale) * cx) / 121;
      motion.forEach((f) => f(g, t));
      currents.forEach((n, j) => {
        n.setEnabled(!g.won && j === Number(!up));
        n.position.set(stops[g.step] + 6.35, g.step, 0);
      });
      tokens.forEach((n, i) => {
        n.setEnabled(
          !g.won && Math.floor(i / 3) === g.step && !(g.a.notes & (1 << i)),
        );
        n.position.y = notes[i][1] + 0.09 * sin(t * 4 + i);
        n.rotation.y = 0.45 * sin(t * 2 + i);
      });
      road.setEnabled(g.won);
      ray.setEnabled(g.fight || g.won);
      const landing = g.surface(5),
        approach = g.won
          ? 1
          : g.step === 4
            ? Math.max(0, Math.min(1, (g.x - 78) / 10))
            : 0;
      const scoutX = stops[g.step] + 8.7 + (g.x - stops[g.step]) * 0.75;
      ray.position.set(
        scoutX * (1 - approach) + landing.x * approach,
        (g.step + 5.69 + 0.13 * sin(t * 3)) * (1 - approach) +
          landing.y * approach,
        5.7 * (1 - approach),
      );
      back.setEnabled(approach > 0.72);
      signalUp.setEnabled(approach < 0.32 && up);
      signalDown.setEnabled(approach < 0.32 && !up);
      fins.forEach((f) => f(t, up && approach < 0.7));
      tail.forEach(
        (n, j) => (n.rotation.z = 0.088 * sin(t * 3 - j * 0.36) + 0.029),
      );
      hero.animate(g, g.t);
      spread +=
        (Number(g.gliding) - spread) * (reduced ? 1 : 1 - Math.exp(-19 * dt));
      wing.setEnabled(spread > 0.05);
      wing.position.set(g.x, g.y, 0);
      wing.scaling.set(Math.max(0.01, spread), 1, spread);
      wing.rotation.z = -g.vx * 0.009;
      panels.forEach((f) => f(t, true));
      halo.position.set(g.x, g.y + (g.gliding ? 3.31 : 2.39), 0);
      halo.setEnabled(g.a.notes === allNotes);
      shadow.setEnabled(g.on);
      shadow.position.set(g.x, g.y + 0.11, 0);
      scene.render();
    },
  };
}
