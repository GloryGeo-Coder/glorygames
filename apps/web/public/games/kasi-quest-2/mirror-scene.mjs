import { festivalStage } from "./festival-stage.mjs";
import { avenue } from "./trees.mjs";
import { beat, allNotes, padX } from "./mirror.mjs";

const { PI, sin, cos } = Math,
  ink = 0x19132e,
  plum = 0x412451,
  gold = 0xffbd39,
  cream = 0xffefbe,
  cyan = 0x37efef,
  rose = 0xff4682,
  violet = 0xb182ff;
const colours = [cyan, rose, gold];
export function mirrorScene(canvas, existing) {
  const { engine, scene, sky, cam, s, sign, root, hero } = festivalStage(
    canvas,
    existing,
    true,
    "thembisa-vista.webp",
  );
  const D = BABYLON,
    { joint: J, box: b, round: R, tube: T, ball: B, gem: G, glow, panel } = s;
  const reflections = [],
    animate = [],
    plant = avenue(s, scene);
  scene.fogColor = new D.Color3(0.41, 0.22, 0.46);
  scene.fogEnd = 68;
  function label(o, text, x, y, z, w, h, c = "#ffe49b") {
    const n = J(o, x, y, z);
    sign(n, text, 0, 0, 0, w, h, c);
    return n;
  }
  function bulb(o, x, y, z, c) {
    B(o, cream, x, y, z, 0.115, 0.115, 0.115);
    glow(o, c, x, y, z - 0.055, 0.45, 0.45);
  }
  function arch(o, r, z, c) {
    for (let j = 0; j < 32; j++) {
      const a = ((j + 0.5) * PI) / 32;
      b(o, c, r * cos(a), r * sin(a), z, 0.11, r * 0.108, 0.1, a);
    }
  }
  // The open-sided hall looks out into the same jacaranda avenue as the rehearsals.
  b(root, ink, 0, -9, 7, 54, 17.4, 16.8);
  for (let i = 0; i < 8; i++) {
    const x = i * 6.4 - 22.4;
    b(root, plum, x, 1.62, 16, 6.1, 4, 3);
    panel(root, "brick.webp", x, 1.6, 14.48, 6, 3.88);
    b(root, 0x386480, x, 3.71, 16, 6.36, 0.22, 3.52);
    for (const j of [-1, 0, 1]) {
      b(root, ink, x + j * 1.66, 1.7, 14.4, 1.28, 1.6, 0.08);
      b(root, 0xffa34e, x + j * 1.66, 1.7, 14.32, 1.08, 1.39, 0.05);
      b(root, ink, x + j * 1.66, 1.7, 14.26, 0.09, 1.42, 0.04);
    }
  }
  for (const side of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const sway = plant(
        root,
        side * (10 + j * 4.8),
        10 + (j % 2),
        8.9 + sin(j),
        j + (side > 0 ? 4 : 0),
        true,
        -0.31,
      );
      animate.push((g, t) => sway(t));
    }
    // Tiered spectators and velvet wings frame the three mirror bays.
    for (let row = 0; row < 2; row++) {
      const y = row * 1.28 - 0.26,
        z = 3.1 + row * 2.4;
      b(root, plum, side * 12, y - 0.7, z, 8.5, 1.38, 2.35);
      panel(root, "wood.webp", side * 12, y, z, 8.5, 2.35, PI / 2);
      b(root, gold, side * 12, y - 0.12, z - 1.2, 8.5, 0.055, 0.06);
      for (let j = 0; j < 5; j++) {
        const fan = s.person(
          root,
          side * (8.62 + j * 1.45),
          y,
          z,
          j + row * 5 + (side > 0 ? 1 : 0),
        );
        fan.root.rotation.y = -side * 0.44;
        animate.push((g, t) =>
          fan.animate(
            t / (2 * beat),
            "dance",
            0,
            g.won ? g.pose : g.phase === 2 ? g.pose : -1,
          ),
        );
      }
    }
    for (let j = 0; j < 7; j++) {
      const x = side * (7.4 + j * 0.22);
      T(root, [0x952145, 0xca2255, 0x70143f][j % 3], x, 3.5, 7, 0.42, 8, 0.42);
      T(root, gold, x, 1.3 + 0.12 * j, 6.99, 0.44, 0.12, 0.45);
    }
    for (let j = 0; j < 23; j++) {
      const x = side * (7 + j * 0.5),
        y = 7.7 - 1.7 * sin((j * PI) / 22);
      b(
        root,
        ink,
        x,
        y,
        5,
        0.57,
        0.038,
        0.04,
        -side * 0.44 * cos((j * PI) / 22),
      );
      bulb(root, x, y - 0.12, 5, gold);
    }
  }
  // Timber dance floor, inlaid light strips and a woven apron.
  b(root, ink, 0, -0.5, 1, 17, 0.94, 5.6);
  for (let i = 0; i < 5; i++) {
    const x = padX(i + 1);
    panel(root, "wood.webp", x, 0, 1, 3.4, 5.6, PI / 2);
    panel(root, "brick.webp", x, -5.03, -1.79, 3.4, 8);
    for (let j = -4; j <= 4; j++) {
      const xx = x + j * 0.35;
      b(
        root,
        colours[(i + j + 6) % 3],
        xx,
        -1.19,
        -1.82,
        0.11,
        0.31,
        0.04,
        j % 2 ? 0.68 : -0.68,
      );
    }
  }
  b(root, gold, 0, -0.08, -1.83, 17, 0.055, 0.055);
  b(root, violet, 0, -1.49, -1.83, 17, 0.04, 0.055);
  b(root, ink, 0, 0.29, 5.63, 15.5, 1.2, 4);
  b(root, gold, 0, 0.85, 3.6, 15.5, 0.065, 0.08);
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 4.86,
      c = colours[i],
      bay = J(root, x, 0, 0);
    panel(bay, "wood.webp", 0, 0.91, 5.63, 4.88, 4, PI / 2);
    // Silvered arches carry a second animated rig with the same pose,
    // reflected in depth behind the glass. No live render targets on phones.
    const frame = J(bay, 0, 4.13, 7.3);
    b(frame, ink, 0, -1.67, 0, 4.62, 3.4, 0.21);
    T(frame, ink, 0, 0, 0, 4.62, 0.19, 4.62, 0, PI / 2);
    b(frame, 0x314270, 0, -1.65, -0.14, 4.12, 3.34, 0.04);
    T(frame, 0x314270, 0, 0, -0.14, 4.12, 0.045, 4.12, 0, PI / 2);
    arch(frame, 2.24, -0.19, gold);
    arch(frame, 2.09, -0.2, c);
    for (const side of [-1, 1]) {
      b(frame, gold, side * 2.24, -1.66, -0.19, 0.11, 3.4, 0.1);
      b(frame, c, side * 2.09, -1.66, -0.2, 0.07, 3.4, 0.08);
      for (let j = 0; j < 6; j++)
        bulb(frame, side * 2.24, -0.3 - j * 0.54, -0.28, c);
    }
    for (let j = 0; j < 13; j++)
      bulb(
        frame,
        2.24 * cos((j * PI) / 12),
        2.24 * sin((j * PI) / 12),
        -0.29,
        c,
      );
    for (let j = 0; j < 11; j++)
      G(
        frame,
        j % 2 ? cream : c,
        1.73 * cos((j * PI) / 10),
        1.73 * sin((j * PI) / 10),
        -0.22,
        0.09,
        0.18,
        0.04,
      );
    for (const j of [0, 1])
      b(
        frame,
        0xa5d5ea,
        -1.38 + j * 0.17,
        0.27,
        -0.235,
        0.055 + j * 0.046,
        1.18,
        0.03,
        -0.54,
      );
    const dancer = s.person(bay, 0, 0.94, 4.65, i + 2),
      reflection = s.person(bay, 0, 1.04, 6.8, i + 2);
    dancer.root.scaling.setAll(1.18);
    reflections.push(reflection);
    reflection.root.scaling.setAll(0.88);
    reflection.root.rotation.y = PI;
    const podium = J(bay, 0, 0.94, 4.7);
    T(podium, c, 0, 0, 0, 3, 0.055, 1.7);
    const spotlight = J(bay, 0, 0, 0);
    glow(spotlight, c, 0, 2.45, 6.55, 4.6, 5.4);
    for (let j = 0; j < 9; j++) {
      const bar = J(bay, (j - 4) * 0.37, 0.15, 3.56);
      b(bar, c, 0, 0.24, 0, 0.22, 0.48, 0.04);
      animate.push(
        (g, t) =>
          (bar.scaling.y = 0.28 + 0.7 * (1 + sin(j * 1.7 + (t * PI) / beat))),
      );
    }
    // The active dancer calls the two pad numbers in order. Both are
    // also printed in the HUD so players can solve the puzzle without sound.
    const digits = Array.from({ length: 5 }, (_, j) =>
      label(frame, String(j + 1), 0, 0.93, -0.42, 0.56, 0.56, "#ffffff"),
    );
    animate.push((g) =>
      digits.forEach((o, j) => {
        const part = g.call.indexOf(j + 1);
        o.setEnabled(!g.won && g.duet === i && part >= 0);
        o.position.x = part === 0 ? -1.58 : 1.58;
        o.scaling.setAll(part === Math.floor(g.rhythm / 2) ? 1.23 : 0.86);
      }),
    );
    // Four lamps count the repeating response window even with sound muted.
    const lamps = Array.from({ length: 4 }, (_, j) => {
      const o = J(frame, (j - 1.5) * 0.44, 0.34, -0.48);
      B(o, j === 0 ? gold : j === 1 ? cyan : rose, 0, 0, 0, 0.26, 0.26, 0.13);
      glow(o, j === 0 ? gold : j === 1 ? cyan : rose, 0, 0, -0.07, 0.59, 0.59);
      return o;
    });
    animate.push((g) =>
      lamps.forEach((l, j) => {
        l.setEnabled(!g.won && g.duet === i);
        l.scaling.setAll((g.assist ? 0 : g.rhythm) === j ? 1.12 : 0.46);
      }),
    );
    const crown = J(frame, 0, 1.04, -0.35);
    for (const j of [-1, 0, 1])
      G(crown, gold, j * 0.26, 0, 0, 0.36, j ? 0.55 : 0.86, 0.14, j * -0.25);
    const active = label(
      frame,
      ["COPY", "REVERSE", "MIRROR"][i],
      0,
      0.93,
      -0.39,
      2.53,
      0.64,
    );
    animate.push((g, t) => {
      const lead = g.duet === i && !g.won,
        call = g.call[g.rhythm < 2 ? 0 : 1],
        pose = g.won
          ? g.pose
          : g.phase === 2
            ? g.pose
            : lead
              ? call % 3
              : (i + g.rhythm) % 3;
      const phase = t / beat,
        turn = (phase % 8) / 8,
        spin =
          lead && !g.won && i === 1 && turn > 0.76
            ? (2 * PI * (turn - 0.76)) / 0.24
            : 0,
        hop = 0.15 * (1 - cos(phase * PI)),
        sway = sin((phase * PI) / 2 + i);
      spotlight.setEnabled(lead || g.won);
      active.setEnabled(lead);
      crown.setEnabled(g.won || i < g.duet);
      dancer.root.position.x = (lead && i === 2 ? 0.77 : 0.46) * sway;
      dancer.root.position.y = 0.98 + (lead || g.won ? hop : 0.07 * hop);
      dancer.root.rotation.y = 0.26 * sway + spin;
      if (i === 1 && g.won) dancer.root.position.x = -1.52 + 0.13 * sway;
      reflection.root.setEnabled(!(i === 1 && g.won));
      reflection.root.position.x =
        dancer.root.position.x * 0.62 + (i === 2 ? -0.82 : 0.82);
      reflection.root.position.y = dancer.root.position.y + 0.23;
      reflection.root.rotation.y = PI - dancer.root.rotation.y;
      for (const r of [dancer, reflection])
        r.animate(phase / 2, "dance", 0, pose);
    });
  }
  // Lebo brings the percussion back at the end. Use her original orange
  // outfit and the mixing gesture from Orlando East.
  const booth = J(root, 0.63, 0.94, 4.54),
    lebo = s.person(booth, 0, 0, 0, 1, "lebo");
  lebo.root.scaling.setAll(1.18);
  R(booth, ink, 0, 0.49, -0.59, 2.46, 1.04, 0.69);
  b(booth, gold, 0, 0.95, -0.96, 2.35, 0.055, 0.045);
  label(booth, "TOGETHER", 0, 0.4, -0.98, 2.12, 0.48, "#75fff6");
  for (const side of [-1, 1]) {
    const deck = J(booth, side * 0.76, 1.04, -0.61);
    T(deck, cyan, 0, 0, 0, 0.59, 0.04, 0.59);
    T(deck, ink, 0, 0.03, 0, 0.51, 0.04, 0.51);
    T(deck, rose, 0, 0.06, 0, 0.18, 0.02, 0.18);
    b(deck, cream, 0.18, 0.058, 0, 0.08, 0.01, 0.026);
    animate.push((g, t) => (deck.rotation.y = t * side * 2.2));
  }
  for (let j = 0; j < 5; j++) {
    const fader = J(booth, (j - 2) * 0.17, 1.06, -0.6);
    b(fader, colours[j % 3], 0, 0, 0, 0.11, 0.08, 0.12);
    animate.push((g, t) => (fader.position.z = -0.6 + 0.18 * sin(t * 3 + j)));
  }
  animate.push((g, t) => {
    booth.setEnabled(g.won);
    if (g.won) lebo.animate(t, "mix");
  });
  // A faceted mirror ball and a ring of moving pin lights above the stage.
  // A twelve-light marquee fills the deep apron visible on upright phones.
  // Grouping by duet lets players see the 3 / 4 / 5 progression at a glance.
  const marquee = J(root, 0, -4.45, -1.93);
  R(marquee, plum, 0, 0, 0, 16.1, 5.2, 0.2);
  R(marquee, ink, 0, 0, -0.15, 15.85, 4.97, 0.17);
  for (const side of [-1, 1]) {
    b(marquee, gold, 0, side * 2.37, -0.26, 15.45, 0.075, 0.03);
    for (let i = 0; i < 29; i++)
      bulb(marquee, i * 0.53 - 7.42, side * 2.13, -0.28, gold);
    for (const y of [-0.94, 0.94]) {
      const x = side * 6.61;
      for (const [r, c, z] of [
        [1.73, violet, -0.25],
        [1.59, ink, -0.32],
        [1.23, plum, -0.39],
        [0.66, cyan, -0.46],
        [0.52, ink, -0.52],
      ]) {
        T(marquee, c, x, y, z, r, 0.12, r, 0, PI / 2);
      }
    }
    for (let j = 0; j < 11; j++)
      b(
        marquee,
        colours[j % 3],
        side * (j * 0.61 + 0.31),
        -3.07,
        -0.28,
        0.22,
        0.48,
        0.05,
        side * 0.68,
      );
  }
  label(marquee, "THE MIRROR CREW", 0, 0.87, -0.31, 9.62, 1.46, "#ffe09a");
  for (let i = 0; i < 12; i++) {
    const group = i < 3 ? 0 : i < 7 ? 1 : 2,
      x = -4.78 + i * 0.8 + group * 0.38;
    G(marquee, colours[group], x, -0.64, -0.34, 0.63, 0.99, 0.1);
    G(marquee, ink, x, -0.64, -0.43, 0.49, 0.78, 0.09);
    const lit = J(marquee, x, -0.64, -0.5);
    G(lit, gold, 0, 0, 0, 0.46, 0.74, 0.1);
    glow(lit, gold, 0, 0, -0.08, 0.89, 1.2);
    animate.push((g, t) => {
      lit.setEnabled(g.step >= 3 * (i + 1) || i === g.pair);
      lit.scaling.setAll(
        g.step >= 3 * (i + 1) ? 1 : 0.45 + 0.13 * sin((t * PI) / beat),
      );
    });
  }
  const ball = J(root, 0, 7.73, 6);
  b(root, gold, 0, 8.86, 6, 0.04, 1.1, 0.04);
  B(ball, plum, 0, 0, 0, 1.51, 1.51, 1.51);
  for (let j = -4; j <= 4; j++)
    for (let k = 0; k < 16; k++) {
      const a = (k * PI) / 8,
        r = 0.77 * cos(j * 0.32);
      G(
        ball,
        [cream, cyan, violet, gold][(k + j + 4) % 4],
        r * cos(a),
        0.77 * sin(j * 0.32),
        r * sin(a),
        0.17,
        0.22,
        0.17,
      );
    }
  animate.push((g, t) => (ball.rotation.y = t * 0.85));
  // Scene labels are built once. Pad numbers stay readable underneath both dancers.
  for (let n = 1; n <= 5; n++) {
    const o = J(root, padX(n), 0, 0);
    T(o, ink, 0, 0.038, 0, 2.98, 0.075, 2.42);
    const rings = [0x796c98, cyan, gold, rose].map((c, i) => {
      const r = J(o);
      T(r, c, 0, 0.081, 0, 2.88, 0.035, 2.3);
      if (i) glow(r, c, 0, 0.12, 0, 3.15, 2.52, true);
      return r;
    });
    T(o, ink, 0, 0.112, 0, 2.57, 0.042, 2.03);
    const number = label(o, String(n), 0, 0.19, -1.99, 1.76, 1.02, "#ffffff");
    const tags = ["ECHO", "LAND", "SYNC", "WAIT", "GOLD"].map((v, i) =>
      label(
        o,
        v,
        0,
        0.36,
        1.26,
        1.98,
        0.55,
        ["#7cffff", "#ffdc70", "#ffffff", "#ffaabc", "#ffdc70"][i],
      ),
    );
    const cursor = J(o);
    G(cursor, cream, 0, 0, 0, 0.22, 0.32, 0.13);
    animate.push((g, t) => {
      const echo = g.phase && n === g.source,
        guide = g.show && n === g.wanted;
      const color = g.won
        ? ((n + g.rhythm) % 3) + 1
        : echo
          ? 1
          : g.phase === 2 && n === g.target
            ? g.ready
              ? 2
              : 3
            : guide
              ? g.phase
                ? 2
                : 1
              : 0;
      rings.forEach((r, i) => r.setEnabled(i === color));
      const tag = g.won
        ? -1
        : echo
          ? 0
          : g.phase === 2 && n === g.target
            ? g.gold
              ? 4
              : g.ready
                ? 2
                : 3
            : guide
              ? g.phase
              : -1;
      tags.forEach((r, i) => {
        r.setEnabled(i === tag);
        r.position.y = 2.72 + 0.055 * sin((t * PI) / beat);
      });
      number.scaling.setAll(g.pad === n ? 1.08 : 1);
      cursor.setEnabled(g.pad === n);
      cursor.position.set(-1.19, 0.19, -2.03);
    });
  }
  const echo = s.hero(),
    shadow = J(root),
    halo = J(root),
    link = J(root);
  s.shadow(shadow, 0, 0, 0, 1.16, 0.6);
  for (let j = 0; j < 18; j++) {
    const a = (j * PI) / 9;
    G(halo, gold, 0.48 * cos(a), 0, 0.46 * sin(a), 0.13, 0.17, 0.11);
  }
  for (let j = 0; j < 26; j++) {
    const o = J(link);
    G(o, j % 2 ? cyan : gold, 0, 0, 0, 0.085, 0.13, 0.075);
    animate.push((g, t) => {
      if (!g.phase) return;
      const f = (j / 26 + t * 0.32) % 1;
      o.position.set(
        padX(g.source) + (padX(g.target) - padX(g.source)) * f,
        0.33 + 0.23 * sin(PI * f),
        -1.24,
      );
      o.rotation.z = t * 3 + j;
    });
  }
  for (let j = 0; j < 72; j++) {
    const o = J(root);
    G(o, colours[j % 3], 0, 0, 0, 0.1, 0.21, 0.04);
    animate.push((g, t) => {
      o.setEnabled(g.won || j < 18);
      o.position.set(
        ((j * 13) % 23) - 11 + 0.55 * sin(t + j),
        9 - ((j * 0.52 + t * (g.won ? 2.1 : 0.66)) % 10),
        2 + sin(j),
      );
      o.rotation.z = t * 2 + j;
    });
  }
  s.flush();
  const glass = new D.StandardMaterial("Silvered reflection", scene);
  glass.emissiveColor = new D.Color3(0.17, 0.26, 0.47);
  glass.alpha = 0.54;
  glass.needDepthPrePass = true;
  for (const r of reflections)
    for (const m of r.root.getChildMeshes()) {
      m.material = glass;
      m.useVertexColors = false;
    }
  const tint = new D.StandardMaterial("Echo light", scene);
  tint.emissiveColor = new D.Color3(0.04, 0.72, 0.93);
  tint.alpha = 0.7;
  tint.needDepthPrePass = true;
  for (const m of echo.root.getChildMeshes()) {
    m.material = tint;
    m.useVertexColors = false;
  }
  return {
    engine,
    scene,
    render(g, dt, reduced) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      const scale = Math.min(devicePixelRatio, 1.5, 1600 / w);
      engine.setSize(Math.round(w * scale), Math.round(h * scale));
      const t = reduced ? 0 : g.t;
      marquee.setEnabled(h > w);
      cam.position.set(0, 6.6, -15);
      cam.setTarget(new D.Vector3(0, 2.24, 0));
      cam.fov = 2 * Math.atan(Math.max(20.4, (11.4 * w) / h) / 31);
      sky.texture.uScale = Math.min(0.98, w / h / 3);
      sky.texture.uOffset = (1 - sky.texture.uScale) * 0.5;
      animate.forEach((f) => f(g, t));
      hero.animate(g, g.t);
      hero.root.position.y += 0.13;
      shadow.position.set(g.x, g.y + 0.14, 0);
      shadow.setEnabled(g.on);
      echo.root.setEnabled(g.phase > 0);
      link.setEnabled(g.phase === 2 || (g.phase === 1 && g.show));
      if (g.phase) {
        echo.animate(
          {
            p: g.p,
            x: padX(g.source),
            y: 0.17,
            on: true,
            face: 1,
            vx: 0,
            vy: 0,
            circle: true,
            pose: g.source % 3,
          },
          t,
        );
        echo.root.position.z = 0.6;
        if (Math.abs(g.x - padX(g.source)) < 0.75)
          echo.root.position.x += g.source === 5 ? -0.84 : 0.84;
      }
      halo.position.set(g.x, g.y + 2.53, 0);
      halo.setEnabled(g.noteMask === allNotes);
      scene.render();
    },
  };
}
