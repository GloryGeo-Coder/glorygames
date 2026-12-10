import { festivalStage } from "./festival-stage.mjs";
import { avenue } from "./trees.mjs";
import { beat, decks, suns, allSuns, latch, post, wind } from "./shower.mjs";

const { PI, sin, cos } = Math,
  ink = 0x162743,
  teal = 0x008c92,
  foam = 0x69ffcb,
  gold = 0xffbb19,
  cream = 0xfff2cf,
  orange = 0xff5b25,
  plum = 0x722989,
  lime = 0x9ad831;
export function showerScene(canvas, existing) {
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
  scene.fogColor = new D.Color3(0.67, 0.82, 0.84);
  scene.fogEnd = 67;
  const label = (o, txt, x, y, z, w = 2, h = 0.52, c = "#ffdf83") => {
    const n = J(o, x, y, z);
    sign(n, txt, 0, 0, 0, w, h, c);
    return n;
  };
  const stripe = [teal, plum, orange, 0x205db5, 0xcb214f];

  // Deep storm channels separate the foreground walkways from the hillside street.
  b(root, 0x102939, 55, -13, 11, 142, 24.9, 14);
  for (let j = 0; j < 26; j++) {
    const x = j * 5.4 - 13;
    const h = 1.55 + 0.63 * (1 + sin(j * 4)),
      o = J(root, x, -0.46, 14.1 + sin(j * 3));
    const wall = [0xeebc74, 0x55afa9, 0xf29c86, 0xeee2ac, 0x7c91ca][j % 5];
    b(o, wall, 0, h / 2, 0, 4.24, h, 2.4);
    b(o, 0x683947, 0, 0.18, -1.21, 4.24, 0.36, 0.035);
    b(o, ink, -1.03, 0.82, -1.23, 0.81, 1.64, 0.06);
    b(o, stripe[j % 5], -1.03, 0.79, -1.28, 0.69, 1.55, 0.04);
    b(o, cream, 0.78, 1, -1.23, 1.45, 0.94, 0.05);
    for (const side of [-1, 1])
      b(o, 0x315376, 0.78 + side * 0.34, 1, -1.28, 0.61, 0.81, 0.05);
    b(o, ink, 0, h, 0, 4.59, 0.16, 2.89, 0, 0.075);
    for (let k = 0; k < 22; k++)
      b(
        o,
        j % 2 ? 0x944632 : 0x466178,
        k * 0.205 - 2.15,
        h + 0.09,
        0,
        0.2,
        0.06,
        2.9,
        0,
        0.075,
      );
    b(o, 0x783835, 1.6, h + 0.24, 0, 0.3, 0.68, 0.35);
    // Paving joints, grass and fallen jacaranda petals break up the wet terrace.
    panel(root, "brick.webp", x, -0.451, 6.3, 5.4, 5.55, PI / 2);
    for (let k = 0; k < 32; k++) {
      const px = x + 2.6 * sin(k * 9),
        z = 9.55 + 0.53 * cos(k);
      G(
        root,
        k % 2 ? 0x49773c : 0x6f9a39,
        px,
        -0.2,
        z,
        0.54,
        0.5 + 0.38 * sin(j + k),
        0.44,
      );
      B(
        root,
        k % 3 ? 0xcb74da : gold,
        px,
        -0.437,
        6 + 2.28 * sin(k * 7),
        0.08,
        0.016,
        0.054,
      );
    }
  }
  for (let j = 0; j < 6; j++) {
    const o = J(root, 8 + j * 20, -0.46, 8);
    for (const x of [-3, 3]) T(o, ink, x, 1.65, 0, 0.085, 3.3, 0.085);
    for (let k = 0; k < 12; k++) {
      const x = -2.75 + k * 0.5,
        y = 2.94 + 0.04 * x * x;
      b(o, ink, x, y, 0, 0.52, 0.032, 0.03, 0.08 * x);
      const n = J(o, x, y, 0);
      G(n, k % 3 ? stripe[k % 5] : gold, 0, -0.17, 0, 0.39, 0.46, 0.054);
      motion.push(
        (g, t, w) => (n.rotation.z = 0.14 * sin(t * 4 + k) + w.force * -0.66),
      );
    }
  }

  b(root, 0x344b45, 55, -5.46, 10, 142, 10, 13);
  for (let i = 0; i < 24; i++)
    b(root, 0x163643, i * 6 - 13, -3.49, 3.47, 6, 6, 0.07);
  for (let i = 0; i < 14; i++) {
    const x = i * 9 - 4;
    const sway = plant(
      root,
      x,
      10 + 3 * sin(i),
      6 + 2 * cos(i),
      i,
      i % 3 === 1,
      -0.46,
    );
    motion.push((g, t) => sway(t));
    const o = J(root, x + 2, -0.46, 4.7);
    b(o, 0x853d28, 0, 0.19, 0, 2, 0.38, 0.8);
    for (let j = 0; j < 17; j++)
      G(
        o,
        [teal, lime, 0x237849][j % 3],
        sin(j) * 0.83,
        0.59,
        cos(j) * 0.24,
        0.26,
        0.9 + 0.37 * sin(j * 5),
        0.17,
        sin(j),
      );
  }
  const platforms = decks.map(({ l, r, ferry }, i) => {
    const o = J(root, (l + r) / 2, 0, 0),
      w = r - l;
    b(o, ink, 0, ferry ? -0.18 : -11, 0, w, ferry ? 0.34 : 22, 2.36);
    if (!ferry) {
      panel(o, "brick.webp", 0, -2.83, -1.19, w, 5);
      for (const side of [-1, 1])
        b(o, ink, side * (w / 2 - 0.12), -3, -1.21, 0.22, 5.5, 0.06);
      b(o, stripe[i % 5], 0, -1.19, -1.22, w, 0.12, 0.04);
      b(o, ink, 0, -4, -1.22, w, 4.7, 0.04);
      for (let j = 0; j < Math.floor(w); j++)
        G(
          o,
          j % 2 ? cream : gold,
          j - w / 2 + 0.51,
          -0.48,
          -1.22,
          0.32,
          0.31,
          0.05,
        );
    } else
      for (const side of [-1, 1])
        B(o, orange, side * 0.87, -0.4, 0, 0.53, 0.56, 2.2);
    b(o, stripe[i % 5], 0, -0.31, -1.24, w, 0.53, 0.09);
    panel(o, "wood.webp", 0, 0.001, 0, w, 2.32, PI / 2);
    for (let j = 0; j < 4; j++)
      b(
        o,
        j % 2 ? ink : gold,
        w / 2 - 0.085 - 0.16 * j,
        0.02,
        0,
        0.155,
        0.035,
        2.37,
      );
    b(o, cream, 0, -0.07, -1.31, w, 0.064, 0.04);
    // Broken sky reflections, with rings from the last drops falling off the awnings.
    const pool = J(o, -0.4, 0.03, 0.4);
    B(pool, 0x365f76, 0, 0, 0, w * 0.44, 0.016, 0.61);
    for (let j = 0; j < 9; j++)
      b(
        pool,
        j % 3 ? 0x64b8c4 : cream,
        sin(j) * w * 0.14,
        0.012,
        0.2 * cos(j * 7),
        0.13 + 0.18 * (j % 2),
        0.008,
        0.022,
      );
    const ripple = J(pool),
      drop = J(pool);
    B(drop, cream, 0, 0, 0, 0.04, 0.09, 0.04);
    for (let j = 0; j < 14; j++)
      B(
        ripple,
        0x9df5ff,
        0.32 * cos(j * 0.45),
        0.016,
        0.17 * sin(j * 0.45),
        0.066,
        0.008,
        0.02,
      );
    motion.push((g, t) => {
      const f = (t * 0.66 + i * 0.33) % 1;
      ripple.scaling.setAll(0.15 + 0.85 * f);
      ripple.setEnabled(f < 0.59);
      drop.setEnabled(f > 0.71);
      drop.position.y = 2.7 * (1 - f * f);
    });
    return o;
  });
  const guide = s.person(root, 1.42, -0.45, 4.09, 1);
  label(root, "AMAHLE", 1.4, 2.04, 4, 1.75);
  label(root, "UMLAZI  →", 5.3, 2.26, 4.8, 3, 0.72);
  for (const x of [4, 6.6]) T(root, ink, x, 0.76, 4.95, 0.11, 2.5, 0.11);
  motion.push((g, t) => guide.animate(t, "point", 1));
  for (let i = 0; i < 5; i++) {
    const x = latch(i),
      c = stripe[i],
      stall = J(root, x, -0.46, 5.8);
    const vendor = s.person(stall, -1.17, 0, -1.24, i + 2),
      cloth = [],
      goods = J(stall);
    for (const dx of [-2.42, 2.42])
      T(stall, ink, dx, 1.79, 0, 0.14, 3.58, 0.14);
    b(stall, c, 0, 3.45, 0, 5.02, 0.19, 0.18);
    label(
      stall,
      ["IZITHELO", "FABRIC", "MARKET STAGE", "WEST SAIL", "EAST SAIL"][i],
      0,
      2.71,
      -0.33,
      3,
      0.63,
    );
    b(stall, ink, 0.74, 0.43, -1.18, 2.47, 0.86, 0.9);
    b(stall, c, 0.74, 0.4, -1.65, 2.4, 0.59, 0.06);
    for (let j = 0; j < 9; j++) {
      G(stall, cream, j * 0.25 - 0.26, 0.42, -1.69, 0.14, 0.24, 0.04);
      const n = J(stall, j * 0.55 - 2.2, 3.52, 0);
      cloth.push(n);
      b(n, j % 2 ? cream : c, 0, 0, -1, 0.56, 0.075, 2);
      B(n, j % 2 ? cream : c, 0, -0.07, -2, 0.55, 0.32, 0.06);
      if (i === 1)
        b(goods, stripe[j % 5], j * 0.23 - 0.18, 1.11, -1.24, 0.21, 0.52, 0.65);
      else
        for (let k = 0; k < 3; k++)
          B(
            goods,
            [gold, lime, orange][j % 3],
            j * 0.23 - 0.18,
            1 + 0.16 * (k === 2),
            -1.38 + k * 0.18,
            0.25,
            0.26,
            0.25,
          );
    }
    const pole = J(root, post(i), 0, 0.76);
    T(pole, ink, 0, 1.86, 0, 0.16, 3.72, 0.16);
    for (let j = 0; j < 7; j++)
      T(pole, j % 2 ? ink : cream, 0, 0.2 + j * 0.4, 0, 0.23, 0.39, 0.23);
    label(pole, "SHELTER", 0, 2.76, -0.24, 1.92);
    const sock = J(pole, 0, 3.71, 0);
    for (let j = 0; j < 6; j++)
      B(
        sock,
        j % 2 ? cream : orange,
        -0.18 - 0.33 * j,
        0,
        0,
        0.52,
        0.59 - j * 0.067,
        0.51 - j * 0.056,
      );
    const flag = J(pole);
    b(flag, foam, 0.43, 3.35, 0, 0.82, 0.44, 0.06);
    const ring = J(root, x, 1, 0.78),
      lamp = J(ring),
      done = J(ring);
    T(ring, ink, 0, -0.5, 0, 0.12, 1, 0.12);
    for (let j = 0; j < 20; j++)
      B(
        ring,
        gold,
        0.42 * cos((j * PI) / 10),
        0.42 * sin((j * PI) / 10),
        0,
        0.18,
        0.18,
        0.16,
      );
    G(lamp, foam, 0, 0, 0, 0.45, 0.69, 0.29);
    glow(lamp, foam, 0, 0, -0.13, 1.4, 1.4);
    label(done, "OPEN", 0, 1.42, 0, 1.35, 0.44, "#61ffd1");
    const cue = ["LATCH", "WAIT", "GUST"].map((v, j) =>
      label(
        ring,
        v,
        0,
        1.42,
        0,
        1.56,
        0.5,
        ["#61ffd1", "#ffcf68", "#ff8862"][j],
      ),
    );
    motion.push((g, t, w) => {
      const open = g.step >= 2 * i + 2;
      flag.setEnabled(g.step > 2 * i);
      goods.setEnabled(open);
      done.setEnabled(open);
      vendor.animate(t / (2 * beat), open ? "dance" : "mix", 0, open ? 1 : -1);
      cloth.forEach(
        (n, j) =>
          (n.rotation.x = open
            ? -0.16
            : -0.1 + w.force * 0.84 + 0.13 * sin(t * 4 - j * 0.6)),
      );
      sock.rotation.z = 0.06 + 1.29 * (1 - w.force) + 0.08 * sin(t * 5 + i);
      lamp.setEnabled(!open && w.state === "calm");
      lamp.rotation.y = t * 2;
      cue.forEach((n, j) =>
        n.setEnabled(
          i === g.lane &&
            !open &&
            j === ["calm", "warning", "gust"].indexOf(w.state),
        ),
      );
    });
  }

  // Gust Gecko clings to the market beam. Its tail curls up two beats before a blast.
  const beast = J(root),
    head = J(beast, -0.99, 0.21, 0),
    jaw = J(head, -0.35, -0.36, 0);
  B(beast, teal, 0.22, 0, 0, 2.66, 1.24, 1.22);
  B(beast, lime, 0.19, 0.13, -0.13, 2.37, 1.02, 1.17);
  B(head, lime, 0, 0, 0, 1.78, 1.4, 1.49);
  B(head, lime, -0.58, -0.15, 0, 1.36, 0.61, 1.14);
  B(jaw, cream, -0.32, 0, 0, 1.14, 0.23, 1.09);
  B(jaw, 0xf4336b, -0.72, 0.09, -0.23, 0.54, 0.09, 0.24);
  for (const side of [-1, 1]) {
    B(head, teal, -0.29, 0.28, side * 0.54, 0.86, 0.92, 0.54);
    B(head, gold, -0.34, 0.32, side * 0.72, 0.65, 0.71, 0.32);
    B(head, ink, -0.45, 0.32, side * 0.86, 0.16, 0.55, 0.087);
    B(head, cream, -0.54, 0.47, side * 0.91, 0.12, 0.13, 0.06);
    B(head, ink, -1.13, -0.08, side * 0.24, 0.13, 0.1, 0.105);
    for (const x of [-0.51, 1]) {
      B(beast, teal, x, -0.41, side * 0.52, 0.45, 0.85, 0.36, -0.36);
      for (let j = -1; j <= 1; j++)
        B(
          beast,
          lime,
          x - 0.17 + j * 0.16,
          -0.81,
          side * 0.63,
          0.24,
          0.22,
          0.29,
        );
    }
  }
  for (let j = 0; j < 9; j++) {
    G(
      beast,
      orange,
      j * 0.21 - 0.68,
      0.64 + 0.08 * sin(j),
      0,
      0.21,
      0.44,
      0.23,
    );
    B(
      beast,
      teal,
      j * 0.21 - 0.68,
      0.18 + 0.14 * sin(j * 2),
      -0.695,
      0.15,
      0.16,
      0.06,
    );
  }
  const tail = [];
  let joint = J(beast, 1.14, 0, 0);
  for (let j = 0; j < 11; j++) {
    const d = 0.67 - j * 0.049;
    joint = J(joint, j ? 0.28 : 0, 0, 0);
    tail.push(joint);
    B(joint, j % 3 ? teal : gold, 0.14, 0, 0, 0.53, d, d);
  }
  b(beast, ink, 0.24, -0.99, 0, 3.7, 0.18, 0.82);
  for (const x of [-1.36, 1.85]) T(beast, ink, x, -3.48, 0.13, 0.18, 5, 0.18);
  const leaves = Array.from({ length: 24 }, (_, i) => {
    const n = J(beast);
    G(n, i % 3 ? lime : cream, 0, 0, 0, 0.28, 0.12, 0.05);
    return n;
  });
  const deck = J(root, 107, 0, 1),
    vane = J(deck, 1, 3.2, 0);
  label(deck, "DRYING DECK", 0, 2.25, 0, 2.64);
  T(deck, teal, 1, 1.58, 0, 0.11, 3.16, 0.11);
  b(vane, gold, -0.62, 0, 0, 1.3, 0.13, 0.11);
  G(vane, gold, -1.25, 0, 0, 0.49, 0.49, 0.2);
  for (let j = 0; j < 5; j++) {
    const n = J(deck, j - 2, 3.59, 3);
    b(n, stripe[j], 0, -0.62, 0, 0.91, 1.24, 0.05);
    G(n, cream, 0, -0.59, -0.035, 0.44, 0.53, 0.04);
    motion.push(
      (g, t, w) => (n.rotation.x = 0.14 * sin(t * 3 + j) + 0.44 * w.force),
    );
  }
  b(deck, ink, 0, 3.61, 3, 5.1, 0.08, 0.09);
  for (const side of [-1, 1])
    T(deck, ink, side * 2.5, 1.57, 3, 0.09, 4.1, 0.09);
  const coins = suns.map(([x, y]) => {
    const n = J(root, x, y, -0.39);
    T(n, gold, 0, 0, 0, 0.47, 0.12, 0.47, 0, PI / 2);
    G(n, cream, 0, 0, -0.09, 0.24, 0.31, 0.08);
    for (let j = 0; j < 8; j++)
      G(
        n,
        gold,
        0.31 * cos((j * PI) / 4),
        0.31 * sin((j * PI) / 4),
        0,
        0.1,
        0.12,
        0.08,
      );
    glow(n, gold, 0, 0, 0.14, 0.89, 0.89);
    return n;
  });
  const shadow = J(root),
    halo = J(root);
  s.shadow(shadow, 0, 0, 0, 1.16, 0.6);
  for (let j = 0; j < 16; j++)
    B(
      halo,
      gold,
      0.39 * cos((j * PI) / 8),
      0.09 * sin((j * PI) / 8),
      0.27 * sin((j * PI) / 8),
      0.11,
      0.1,
      0.1,
    );
  s.flush();
  let cx;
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
        w = g.won ? wind(4, g.clock) : g.weather;
      const target = g.x + (g.won ? 1.65 : 2.5);
      cx =
        cx == null || reduced || Math.abs(cx - target) > 9
          ? target
          : cx + (target - cx) * (1 - Math.exp(-10 * dt));
      cam.position.set(cx, 5.6, -12);
      cam.setTarget(new D.Vector3(cx, 1.95, 0));
      cam.fov = 2 * Math.atan(Math.max(16, (10.6 * width) / h) / 25);
      sky.texture.uScale = Math.min(0.98, width / h / 3);
      sky.texture.uOffset = ((1 - sky.texture.uScale) * cx) / 115;
      platforms.forEach((o, i) => {
        if (decks[i].ferry) {
          const { l, r, y } = g.surface(i);
          o.position.set((l + r) / 2, y, 0);
        }
      });
      motion.forEach((f) => f(g, t, w));
      deck.setEnabled(g.won);
      vane.rotation.z = 1.19 * (1 - w.force);
      beast.setEnabled(g.fight || g.won);
      beast.position.set(g.won ? 108 : post(g.lane) + 5, 4.65, 3.65);
      head.rotation.z =
        0.06 * sin(t * 3) + (w.state === "warning" ? -0.25 : 0.13);
      jaw.rotation.z =
        w.state === "gust" && !g.won ? 0.53 : 0.06 + 0.04 * sin(t * 5);
      tail.forEach(
        (n, j) =>
          (n.rotation.z =
            (w.state === "warning"
              ? 0.27
              : w.state === "gust"
                ? -0.04
                : 0.105) +
            0.055 * sin(t * 4 - j * 0.52)),
      );
      leaves.forEach((n, j) => {
        n.setEnabled(w.state === "gust" && g.fight && !reduced);
        const f = (t * 1.2 + j / 24) % 1;
        n.position.set(
          -2 - 5 * f,
          -0.2 - 3.8 * f + sin(j * 4) * f * 1.3,
          -3 * f,
        );
        n.rotation.z = t * 6 + j;
      });
      coins.forEach((n, i) => {
        n.setEnabled(!(g.a.suns & (1 << i)));
        n.position.y = suns[i][1] + 0.09 * sin(t * 4 + i);
        n.rotation.y = 0.48 * sin(t * 3 + i);
      });
      hero.animate(g, g.t);
      hero.root.rotation.x =
        g.won && !reduced ? 0.56 * sin((PI * g.pulseAge) / 0.34) : 0;
      shadow.position.set(g.x, g.y + 0.11, 0);
      shadow.setEnabled(g.on);
      halo.position.set(g.x, g.y + 2.38, 0);
      halo.setEnabled(g.a.suns === allSuns);
      halo.rotation.y = t;
      scene.render();
    },
  };
}
