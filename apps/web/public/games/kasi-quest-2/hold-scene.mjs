import { festivalStage } from "./festival-stage.mjs";
import { avenue } from "./trees.mjs";
import { pads, notes, beat } from "./hold.mjs";
const ink = 0x211632,
  cyan = 0x34faff,
  gold = 0xffc448,
  pink = 0xff479f,
  cream = 0xffecd0,
  { sin, cos, PI } = Math;
export function holdScene(canvas, existing, game) {
  const { engine, scene, sky, cam, s, sign, root, hero } = festivalStage(
    canvas,
    existing,
    true,
    "thembisa-vista.webp",
  );
  const D = BABYLON,
    { joint: J, box: b, round: R, tube: T, ball: B, gem: G, glow, panel } = s,
    moves = [],
    plant = avenue(s, scene);
  scene.fogColor = new D.Color3(0.37, 0.23, 0.52);
  scene.fogEnd = 64;
  const echo = s.hero(),
    shadow = J(root),
    ring = J(root);
  s.shadow(shadow, 0, 0, 0, 1.16, 0.6);
  for (let i = 0; i < 20; i++) {
    const a = (i * PI) / 10;
    G(ring, gold, 0.45 * cos(a), 0, 0.45 * sin(a), 0.12, 0.14, 0.11);
  }
  const label = (o, txt, x, y, z, w, h, color) => {
    const node = J(o, x, y, z);
    sign(node, txt, 0, 0, 0, w, h, color);
    return node;
  };
  // The back promenade connects the shops without introducing a false playable ledge.
  b(root, ink, 24, -13.25, 8, 61, 26, 7);
  for (let i = 0; i < 10; i++)
    panel(root, "brick.webp", -3.45 + i * 6.1, -2.25, 4.49, 6.1, 4);
  // Keep the retaining wall and lift shafts grounded even at portrait jump height.
  for (let i = 0; i < 61; i++) {
    const x = i - 6;
    b(
      root,
      [0x57315d, 0x385570, 0x854568][i % 3],
      x,
      -6.2,
      4.45,
      0.92,
      3.9,
      0.06,
    );
    b(
      root,
      i % 2 ? cyan : gold,
      x,
      -5.1 + 0.45 * sin(i),
      4.38,
      0.54,
      0.14,
      0.05,
      i % 2 ? 0.64 : -0.64,
    );
    b(root, 0x402842, x, -11, 4.43, 0.88, 5.4, 0.05);
  }
  for (let k = 0; k < 8; k++) {
    const x = k * 7 - 1,
      o = J(root, x, 0, 9),
      c = [0x9b4164, 0x3d6984, 0x6b4187, 0xb86848][k % 4];
    if (k !== 5) {
      b(o, c, 0, 1.7, 0, 6.4, 3.95, 3);
      panel(o, "brick.webp", 0, 1.6, -1.52, 6.35, 3.7);
      b(o, ink, 0, 1.16, -1.55, 5, 2.7, 0.1);
      for (let i = -2; i <= 2; i++) {
        b(o, 0xffac50, i * 0.86, 1.48, -1.64, 0.76, 1.55, 0.04);
        for (let j = 0; j < 4; j++)
          b(
            o,
            [c, ink, pink, cyan][j],
            i * 0.86 + j * 0.15 - 0.22,
            0.91,
            -1.68,
            0.12,
            0.35 + 0.15 * sin(i + j),
            0.05,
          );
      }
      b(o, c, 0, 0.64, -1.89, 5.1, 0.12, 0.8);
      for (let i = 0; i < 12; i++)
        b(
          o,
          i % 2 ? c : cream,
          i * 0.5 - 2.75,
          2.52,
          -1.99,
          0.51,
          0.12,
          1.2,
          0,
          -0.25,
        );
      sign(
        o,
        [
          "RECORDS",
          "ECHO LANE",
          "VINYL",
          "STEP CLUB",
          "THEMBISA",
          "",
          "DJ MIX",
          "SOUL FOOD",
        ][k],
        0,
        3.18,
        -1.57,
        4,
        0.72,
      );
    }
    if (k !== 5 && k !== 6) {
      const sway = plant(
        root,
        x - 2.55,
        5.65,
        6.6 + 0.55 * sin(k),
        k,
        true,
        -0.25,
      );
      moves.push((g, t) => sway(t));
    }
    for (const j of [-1, 1]) {
      if (k === 5 || (k === 6 && j < 0)) continue;
      const fan = s.person(
        root,
        x + j * 0.93,
        -0.24,
        5.48,
        2 * k + (j + 1) / 2,
      );
      moves.push((g, t) =>
        fan.animate((t / beat) * 0.5, "dance", 0, g.won ? 2 : -1),
      );
    }
    for (let j = 0; j < 10; j++) {
      const xx = x + j * 0.7 - 3.5,
        y = 5.65 + 0.45 * cos((j * PI) / 5);
      b(root, ink, xx, y, 5, 0.74, 0.025, 0.025, -0.38 * sin((j * PI) / 5));
      B(root, cream, xx, y - 0.09, 5, 0.11, 0.14, 0.11);
      if (j % 2 === 0) glow(root, gold, xx, y - 0.12, 4.96, 0.6, 0.6);
    }
  }
  // The collision surfaces drive the actual lift geometry, including during a drop.
  for (let i = 0; i < 10; i++) {
    const { l, r } = game.surface(i),
      w = r - l,
      o = J(root, (l + r) / 2, 0, 0),
      fixed = i < 4;
    b(o, ink, 0, -0.38, 0, w, 0.74, 2.8);
    panel(o, "wood.webp", 0, 0, 0, w, 2.8, PI / 2);
    b(o, fixed ? gold : cyan, 0, -0.08, -1.42, w, 0.066, 0.04);
    if (fixed) {
      b(o, ink, 0, -13.74, 0, w, 26, 2.76);
      for (let j = 0; j < 3; j++)
        panel(o, "brick.webp", 0, -3.74 - 6 * j, -1.39, w, 6);
      for (let j = -4; j <= 4; j++)
        b(
          o,
          [cyan, pink, gold][(j + 6) % 3],
          j * 0.61,
          -0.45,
          -1.422,
          0.38,
          0.14,
          0.04,
          j * 0.5,
        );
      const pad = J(o);
      T(pad, ink, 0, 0.035, 0, 2.85, 0.07, 2.05);
      const states = [cyan, gold].map((c, n) => {
        const p = J(pad);
        T(p, c, 0, 0.076, 0, 2.65, 0.02, 1.87);
        T(p, ink, 0, 0.094, 0, 2.43, 0.02, 1.67);
        glow(p, c, 0, 0.11, 0, 3.5, 2.1, true);
        label(
          p,
          n ? "LINK" : "ECHO",
          0,
          -0.46,
          -1.49,
          2.16,
          0.56,
          n ? "#ffd56c" : "#7effff",
        );
        return p;
      });
      const meter = J(o, -1.4, 2.52, 0);
      b(meter, cyan, 1.4, 0, 0, 2.8, 0.095, 0.09);
      moves.push((g) => {
        states[0].setEnabled(!g.won && pads[i] === g.from);
        states[1].setEnabled(!g.won && pads[i] === g.target);
        meter.setEnabled(g.live && pads[i] === g.from);
        meter.scaling.x = g.live ? g.left / g.duration : 1;
      });
    } else {
      T(o, 0x66456f, 0, -13, 0, 0.75, 25, 0.75);
      T(o, gold, 0, -1, 0, 0.86, 0.21, 0.86);
      const warning = J(o),
        safe = J(o);
      for (let j = 0; j < 6; j++) {
        const x = w * ((j + 0.5) / 6 - 0.5);
        b(
          warning,
          j % 2 ? pink : gold,
          x,
          -0.4,
          -1.44,
          w / 10,
          0.43,
          0.045,
          -0.32,
        );
        b(safe, cyan, x, -0.4, -1.44, w / 10, 0.095, 0.045);
      }
      const down = label(warning, "DROP", 0, 0.46, 1.14, 1.58, 0.42, "#ffb483");
      moves.push((g) => {
        o.position.y = g.surface(i).y;
        const danger = i >= 8 && g.fight && Number.isFinite(g.drop(i % 2));
        warning.setEnabled(danger);
        safe.setEnabled(!danger);
        down.scaling.setAll(danger && g.drop(i % 2) < 0.65 ? 1.25 : 1);
      });
    }
  }
  // Twin Deck is a two-headed sampler. Each head cues its own lift, even with audio off.
  for (const x of [38, 41.55]) {
    const wave = J(root, x, 0, 0);
    for (let i = -3; i <= 3; i++) {
      const tooth = J(wave, i * 0.12, 0, 0);
      R(tooth, pink, 0, 0.44, 0, 0.11, 0.88, 0.8);
      moves.push((g, t) => (tooth.scaling.y = 0.69 + 0.29 * cos(i + t * 6)));
    }
    glow(wave, pink, 0, 0.42, -0.43, 1.6, 1.6);
    label(
      wave,
      x === 38 ? "JUMP" : "AGAIN",
      0,
      1.32,
      0.6,
      1.34,
      0.4,
      "#ffbacf",
    );
    moves.push((g) => wave.setEnabled(g.waves.includes(x)));
  }
  const dj = J(root, 38, 0, 5.75);
  R(dj, ink, 0, 0.62, 0, 8.2, 1.8, 1.75);
  label(dj, "TWIN DECK", 0, 5.93, 0, 4, 0.69);
  for (const side of [-1, 1]) {
    const c = side < 0 ? cyan : pink,
      head = J(dj, side * 1.85, 3.65, 0);
    T(dj, 0x63477f, side * 1.85, 2, 0, 0.68, 2, 0.68);
    R(head, c, 0, 0, 0, 2.84, 2.03, 1.52);
    R(head, ink, 0, 0, -0.23, 2.69, 1.88, 1.38);
    const eyes = J(head);
    for (const j of [-1, 1]) {
      R(eyes, c, j * 0.49, 0.08, -0.94, 0.22, 0.52, 0.08);
      glow(eyes, c, j * 0.49, 0.08, -1, 0.65, 0.88);
      T(head, gold, j * 1.48, 0, 0, 0.93, 0.33, 0.93, PI / 2);
      B(head, ink, j * 1.67, 0, 0, 0.27, 0.82, 0.82);
      b(head, ink, j * 1.4, 0.79, 0, 0.16, 1.4, 0.23);
    }
    R(head, gold, 0, 1.45, 0, 2.95, 0.15, 0.25);
    for (let i = -2; i <= 2; i++)
      b(head, cream, i * 0.12, -0.41 + 0.025 * i * i, -0.947, 0.11, 0.07, 0.05);
    const disc = J(dj, side * 2.54, 1.57, -0.52);
    T(disc, c, 0, 0, 0, 2.55, 0.12, 2.55);
    T(disc, ink, 0, 0.1, 0, 2.42, 0.12, 2.42);
    T(disc, gold, 0, 0.18, 0, 0.68, 0.04, 0.68);
    b(disc, cream, 0.77, 0.18, 0, 0.63, 0.025, 0.07);
    const lamps = [];
    for (let i = 0; i < 8; i++) {
      const l = J(dj, side * (0.3 + i * 0.42), 1.4, 0.85);
      b(l, c, 0, 0.5, 0, 0.23, 1, 0.1);
      lamps.push(l);
    }
    moves.push((g, t) => {
      const dropping = g.live && g.drop(side < 0 ? 0 : 1) < 0.48;
      head.position.y =
        3.65 + 0.16 * sin((t * PI) / beat + side) - (dropping ? 0.34 : 0);
      head.rotation.z = side * (0.09 * sin(t * 3) + (dropping ? 0.24 : 0));
      eyes.scaling.y = dropping ? 0.23 : 1;
      disc.rotation.y = side * t * 2;
      lamps.forEach(
        (v, i) => (v.scaling.y = 0.2 + 0.7 * (1 + sin(i + (t * PI) / beat))),
      );
    });
  }
  notes.forEach(([x, y], i) => {
    const o = J(root, x, y, -0.36);
    T(o, gold, 0, 0, 0, 0.46, 0.083, 0.46, 0, PI / 2);
    B(o, ink, -0.044, -0.055, -0.06, 0.14, 0.11, 0.025);
    b(o, ink, 0.01, 0.03, -0.06, 0.042, 0.21, 0.025);
    moves.push((g, t) => {
      o.setEnabled(!(g.a.notes & (1 << i)));
      o.position.y = y + 0.09 * sin(t * 3 + i);
    });
  });
  for (let i = 0; i < 55; i++) {
    const o = J(root);
    G(o, i % 2 ? pink : 0xbc81ff, 0, 0, 0, 0.09, 0.16, 0.05);
    moves.push((g, t) => {
      o.position.set(
        (i % 51) + 0.62 * sin(t + i),
        7 - ((i * 0.53 + t * (g.won ? 2.4 : 0.72)) % 8),
        2 + sin(i),
      );
      o.rotation.z = t * 2 + i;
    });
  }
  s.flush();
  const tint = new D.StandardMaterial("Cyan echo projection", scene);
  tint.emissiveColor = new D.Color3(0.08, 0.75, 0.94);
  tint.alpha = 0.73;
  tint.needDepthPrePass = true;
  for (const m of echo.root.getChildMeshes()) {
    m.material = tint;
    m.useVertexColors = false;
  }
  const projection = J(root);
  for (let i = 0; i < 3; i++) {
    const band = J(projection);
    for (let j = 0; j < 16; j++) {
      const a = (j * PI) / 8;
      G(band, cyan, 0.65 * cos(a), 0, 0.48 * sin(a), 0.068, 0.032, 0.04);
    }
    moves.push((g, t) => {
      band.position.y = 0.14 + ((t * 0.6 + i / 3) % 1) * 1.91;
      band.rotation.y = t * 0.5;
    });
  }
  s.flush();
  return {
    engine,
    scene,
    render(g, dt, reduced) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      const scale = Math.min(devicePixelRatio, 1.5, 1600 / w);
      engine.setSize(Math.round(w * scale), Math.round(h * scale));
      const t = reduced ? 0 : g.t,
        width = Math.max(16, (10.4 * w) / h),
        target = g.won
          ? Math.min(42, g.x + 1)
          : g.x + g.dir * (g.fight ? 3.1 : 2.3);
      const cx =
        cam.position.z === -12 && dt < 0.5
          ? cam.position.x + (target - cam.position.x) * (1 - Math.exp(-8 * dt))
          : target;
      cam.position.set(cx, 5.25, -12);
      cam.setTarget(new D.Vector3(cx, 1.7, 0));
      cam.fov = 2 * Math.atan(width / 25);
      sky.texture.uScale = Math.min(0.98, w / h / 3);
      sky.texture.uOffset = ((1 - sky.texture.uScale) * Math.max(0, cx)) / 52;
      moves.forEach((f) => f(g, t));
      hero.animate(g, g.t);
      projection.setEnabled(g.live);
      projection.position.x = g.from;
      echo.root.setEnabled(g.live);
      if (g.live)
        echo.animate(
          {
            p: g.p,
            x: g.from,
            y: 0.1,
            on: true,
            face: g.dir,
            vx: 0,
            vy: 0,
            circle: true,
            pose: 0,
          },
          t,
        );
      echo.root.position.z = 0.42;
      shadow.position.set(g.x, g.y + 0.12, 0);
      shadow.setEnabled(g.on);
      ring.position.set(g.x, g.y + 2.4, 0);
      ring.setEnabled(g.a.notes === 32767);
      scene.render();
    },
  };
}
