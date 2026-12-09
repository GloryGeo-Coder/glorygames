import { jacarandas } from "./street.mjs";
import { festivalStage } from "./festival-stage.mjs";
import { ink, gold, pink, cyan, cream } from "./models.mjs";
const B = globalThis.BABYLON,
  V = B.Vector3,
  pi = Math.PI;
export function streetScene(canvas, existing, run) {
  const { engine, scene, sky, cam, s, sign, root, hero } = festivalStage(
    canvas,
    existing,
    true,
  );
  const {
    joint: J,
    round: R,
    box: Q,
    disc: D,
    ball: A,
    gem: F,
    tube: T,
    panel: P,
    glow: G,
    shadow: S,
  } = s;
  const m = run.map,
    i = run.i,
    j = run.j,
    accent = [0x743aba, 0x087caa, 0xd53965, 0xe56821, 0x4640b1][i],
    lime = 0x7ff59c;
  sky.color = new B.Color4(
    ...[
      [1, 1, 1],
      [0.92, 0.95, 1],
      [1, 0.78, 0.89],
      [1, 0.92, 0.77],
      [0.57, 0.51, 0.86],
    ][i],
    1,
  );
  const moves = [],
    groups = [],
    ticks = [],
    sin = Math.sin;
  const group = (x, y = 0, z = 0, w = 5) => {
    const o = J(root, x, y, z);
    groups.push([o, w]);
    return o;
  };
  const ring = (o, c, r, t, z = 0) => {
    for (let k = 0; k < 32; k++) {
      const a = (k * pi) / 16;
      Q(o, c, r * Math.cos(a), r * sin(a), z, t, r * 0.207, t, a);
    }
  };
  const lamp = (o, c, x, y, z, r) => {
    A(o, c, x, y, z, r, r, r);
    G(o, c, x, y, z - 0.04, r * 3, r * 3);
  };
  // Painted retaining walls, timber decks and individual brass edge studs.
  m.shapes.forEach(([l, r, y, type], n) => {
    const w = r - l,
      o = group((l + r) / 2, y, 0, w / 2 + 1),
      road = type === "road" || type === "stage",
      key = type.startsWith("key");
    const c = type === "ferry" ? cyan : type === "lift" ? pink : accent;
    Q(o, ink, 0, road ? -2 : -0.22, 0, w, road ? 4 : 0.44, 2.2);
    for (let k = 0, N = Math.ceil(w / 4); k < N; k++) {
      const a = w / N,
        x = -w / 2 + a * (k + 0.5);
      P(o, "wood.webp", x, 0.003, 0, a, 2.19, pi / 2);
      if (road) {
        P(o, "brick.webp", x, -2, -1.107, a, 3.3);
        P(o, "fascia.webp", x, -0.74, -1.13, a, 1.39);
        for (let q of [-1, 1]) {
          Q(o, 0xdb6821, x + q * (a / 2 - 0.12), -0.58, -1.16, 0.2, 1.11, 0.13);
          D(o, ink, x + q * (a / 2 - 0.12), -0.18, -1.25, 0.077, 0.077, 0.04);
        }
        Q(o, 0xff913c, x, -0.135, -1.15, a - 0.02, 0.24, 0.14);
        P(
          o,
          "garden.webp",
          x,
          -1.57 - (k % 3) * 0.16,
          -1.25,
          a + 0.25,
          1.6,
          0,
          0,
          0,
        );
        if (k % 2 === 0) P(o, "flowers.webp", x, -1.04, -1.32, 1.9, 1.04);
      } else {
        Q(o, c, x, -0.24, -1.1, a, 0.29, 0.06);
        for (let b = -1; b <= 1; b++)
          Q(o, cream, x + b * 0.32, -0.25, -1.15, 0.13, 0.22, 0.035, -0.49);
      }
    }
    Q(o, gold, 0, -0.058, -1.12, w, 0.075, 0.07);
    for (const x of [-w / 2 + 0.11, w / 2 - 0.11])
      D(o, gold, x, -0.23, -1.17, 0.12, 0.12, 0.04);
    if (key) {
      const k = Number(type.at(-1)),
        lit = J(o),
        done = J(o);
      sign(o, String(k + 1), 0, -0.26, -1.2, 0.52, 0.5);
      for (const [part, col] of [
        [lit, gold],
        [done, cyan],
      ]) {
        Q(part, col, 0, 0.035, 0, w, 0.065, 2.22);
        G(part, col, 0, 0.1, -1.23, 3, 0.99);
        Q(part, col, 0, -0.07, -1.17, w, 0.1, 0.05);
      }
      for (const side of [-1, 1])
        Q(lit, gold, 0.16 * side, 1, -0.6, 0.46, 0.14, 0.1, side * 0.62);
      moves.push((g) => {
        lit.setEnabled(g.ready && m.order[g.keys] === k);
        done.setEnabled(m.order.indexOf(k) < g.keys);
        lit.position.y = 0.09 * sin(g.clock * 5);
      });
    }
    if (type === "ferry" && i === 3) {
      for (let k = 0; k < 7; k++)
        Q(
          o,
          k % 2 ? cream : accent,
          ((k - 3) * w) / 7,
          0.012,
          0,
          w / 7,
          0.02,
          2.2,
        );
    }
    if (type === "ferry" || type === "lift" || n === 11 || key)
      moves.push((g) => {
        let a = g.surface(n);
        o.position.set((a.l + a.r) / 2, a.y, 0);
        o.scaling.x = (a.r - a.l) / w;
      });
  });
  const tree = jacarandas(s, root, ticks);
  if (i === 0) tree(-2.6, 2.7, 6.7, 1);
  // Each opening has its own silhouette behind the player. The near edge
  // remains clear so a moving train or a canopy never covers a landing.
  const entrance = group(0, -0.18, 3.25, 11);
  Q(entrance, 0x863937, 0, -1.21, 0.7, 13, 2.26, 1.3);
  for (let k = -3; k <= 3; k++) {
    P(entrance, "brick.webp", k * 1.88, -1.22, 0.03, 1.88, 2.23);
    P(entrance, "garden.webp", k * 1.88, -0.16, -0.03, 2.24, 0.89);
  }
  if (i === 0) {
    for (let k = 0; k < 6; k++)
      P(
        entrance,
        "flowers.webp",
        -3 + k * 0.49,
        0.08,
        -0.15,
        1.08,
        0.72,
        0,
        k * 0.7,
      );
    tree(-3.5, -0.8, 5.8, 2);
  } else if (i === 1) {
    for (const x of [-2.5, 3.2, 8.9]) {
      Q(entrance, 0x175273, x, 2, 0.8, 0.22, 4, 0.28);
      Q(entrance, gold, x, 1, 0.79, 0.24, 0.36, 0.32);
      Q(entrance, 0x175273, x + 0.55, 3.53, 0.8, 1.71, 0.14, 0.21, 0.71);
      Q(entrance, 0x245774, x + 2.85, 4, 0.8, 5.71, 0.29, 1.8);
      for (let b = 0; b < 12; b++)
        Q(entrance, cream, x + b * 0.48, 4.16, 0.8, 0.39, 0.055, 1.95);
    }
    sign(entrance, "ORLANDO   /   WEST", 0.25, 3.49, -0.16, 3.42, 0.65);
  } else if (i === 2) {
    for (const x of [-2.6, 2.7]) {
      Q(entrance, ink, x, 1.62, 0.8, 0.91, 3.24, 0.64);
      for (let k = 0; k < 3; k++) {
        D(entrance, 0x873674, x, 0.56 + k, 0.42, 0.79, 0.79, 0.1);
        D(entrance, ink, x, 0.56 + k, 0.33, 0.64, 0.64, 0.09);
        lamp(entrance, k === 1 ? cyan : pink, x, 0.56 + k, 0.25, 0.22);
      }
    }
    sign(entrance, "SPAZA  ♫  LIVE", 0, 3.62, 0.44, 5.92, 0.78, "#ff95c7");
    for (let k = 0; k < 16; k++)
      lamp(entrance, k % 2 ? gold : cyan, -2.54 + k * 0.34, 3.13, 0.39, 0.09);
  } else if (i === 3) {
    for (const x of [-2.65, 2.65])
      T(entrance, 0x774129, x, 1.77, 0.32, 0.13, 3.54, 0.13);
    const cloth = J(entrance, 0, 3.65, 1.1);
    for (let b = -5; b <= 5; b++) {
      const c = b % 2 ? 0xe94d18 : 0xffdc65;
      Q(cloth, c, b * 0.52, 0, 0, 0.52, 0.09, 3, 0, -0.24);
      R(cloth, c, b * 0.52, -0.48, -1.43, 0.52, 0.36, 0.07);
    }
    ticks.push((t) => (cloth.rotation.x = 0.035 * sin(t * 2)));
    for (let b = 0; b < 3; b++) {
      const x = -2.47 + b * 0.67;
      Q(entrance, 0x97582f, x, 0.25, -0.32, 0.65, 0.5, 0.54);
      for (let a = 0; a < 9; a++)
        A(
          entrance,
          [gold, lime, 0xff5825][b],
          x + ((a % 3) - 1) * 0.19,
          0.53 + 0.05 * sin(a),
          -0.5 + Math.floor(a / 3) * 0.16,
          0.21,
          0.21,
          0.21,
        );
    }
  } else {
    const dish = J(entrance, -2.1, 2.69, 0.1);
    T(entrance, ink, -2.1, 1.34, 0.1, 0.18, 2.68, 0.18);
    A(dish, 0xdde6ff, 0, 0, 0, 2, 0.29, 2, 0, -0.32);
    T(dish, gold, 0, 0.4, -0.12, 0.08, 0.83, 0.08);
    lamp(dish, pink, 0, 0.86, -0.12, 0.22);
    ticks.push((t) => (dish.rotation.z = 0.49 + 0.24 * sin(0.87 * t)));
    sign(entrance, "ORLANDO FM", 1, 3.68, 0.5, 3, 0.7, "#aefaff");
    for (let b = 0; b < 29; b++)
      lamp(
        entrance,
        b % 3 ? cream : cyan,
        Math.sin(b * 4.1) * 11,
        4.1 + Math.sin(b * 8) * 2,
        7,
        0.055,
      );
  }
  for (let n = 0; n < 7; n++)
    tree(14 + n * 13, 5 + (n % 2) * 3, 5.5 + (n % 3), n + 1);
  // Neighbourhood silhouettes are separate depth layers. Keep the playing lane clear.
  for (let k = 0; k < 11; k++) {
    const x = k * 10 - 7,
      z = 7 + (k % 3) * 2,
      o = group(x, -1.16, z, 7),
      h = 1.4 + ((k * 7 + j) % 4) * 0.45;
    Q(o, accent, 0, h / 2, 0, 5, h, 2.6);
    P(o, k % 2 ? "mural.webp" : "brick.webp", 0, h / 2, -1.32, 5, h);
    Q(o, ink, 0, h, 0, 5.45, 0.2, 3.2);
    for (let b = 0; b < 17; b++)
      Q(
        o,
        b % 2 ? 0xa44337 : 0xbd5842,
        b * 0.32 - 2.56,
        h + 0.11,
        0,
        0.32,
        0.09,
        3.1,
      );
    Q(o, ink, 1, 0.86, -1.34, 1.6, 1.4, 0.1);
    Q(o, 0xffad55, 1, 0.86, -1.41, 1.4, 1.21, 0.04);
    Q(o, ink, 1, 0.86, -1.45, 0.07, 1.25, 0.04);
    for (let b = 0; b < 9; b++)
      Q(
        o,
        b % 2 ? cream : accent,
        (b - 4) * 0.43,
        h - 0.2,
        -1.83,
        0.43,
        0.18,
        1.16,
        0,
        -0.26,
      );
    if (k % 2 === 0)
      sign(
        o,
        [
          ["SOWETO", "GARDENS"],
          ["WEST", "TAXI"],
          ["SPAZA", "PIANO"],
          ["FRUIT", "MARKET"],
          ["FM  98", "ON AIR"],
        ][i][k % 4 ? 1 : 0],
        0,
        h + 0.41,
        -1.41,
        2.55,
        0.59,
      );
    for (let b = 0; b < 4; b++)
      P(o, "garden.webp", b * 2 - 3, 0.34, -2, 2.6, 1.46);
    for (let b = 0; b < 3; b++) {
      const u = J(o, b * 1.8 - 1.8, 0, -1.47);
      Q(u, 0x49334b, 0, 0.7, 0, 1.38, 1.47, 0.09);
      for (let a = 0; a < 4; a++)
        Q(u, 0xf8c69c, a * 0.39 - 0.59, 0.73, -0.08, 0.045, 1.33, 0.04);
      Q(u, cream, 0, 0.93, -0.09, 1.32, 0.04, 0.04);
    }
  }
  // Animated railway, festival equaliser and radio beacons distinguish the routes.
  if (i === 1) {
    const train = J(root, 0, -0.52, 6.2);
    Q(root, ink, 40, -0.54, 6.2, 110, 0.17, 1.52);
    for (let k = 0; k < 4; k++) {
      const car = J(train, k * 4.27);
      R(car, 0xf3ab35, 0, 0.64, 0, 4.12, 1.29, 1.2);
      Q(car, 0x284463, 0, 0.4, -0.62, 4.09, 0.22, 0.04);
      for (let b = 0; b < 5; b++)
        Q(car, 0x294363, b * 0.72 - 1.44, 0.88, -0.62, 0.61, 0.47, 0.04);
      for (let x of [-1.4, 1.4]) D(car, ink, x, 0.02, 0, 0.39, 0.39, 1);
    }
    ticks.push((t) => (train.position.x = 104 - ((t * 5 + 76) % 139)));
  }
  if (i === 2)
    for (let k = 0; k < 5; k++) {
      const o = group(6 + k * 18, 0, 6);
      for (let b = 0; b < 11; b++) {
        const bar = J(o, b * 0.24);
        Q(bar, [pink, gold, cyan][b % 3], 0, 0.5, 0, 0.18, 1, 0.24);
        ticks.push(
          (t) => (bar.scaling.y = 0.44 + 0.36 * sin(6.28 * t + b) + 0.1 * b),
        );
      }
    }
  if (i === 4)
    for (let k = 0; k < 7; k++) {
      const o = group(k * 14, -1.2, 6);
      Q(o, 0x352947, 0, 0.55, 0, 6, 1.1, 2.2);
      for (let b = 0; b < 6; b++)
        Q(o, gold, b - 2.5, 0.58, -1.12, 0.47, 0.36, 0.03);
      for (let d of [-1, 1]) Q(o, ink, d * 0.35, 3, 0, 0.094, 5, 0.1, d * 0.12);
      for (let b = 0; b < 12; b++)
        Q(o, ink, 0, 1.35 + b * 0.35, 0, 1.09 - b * 0.08, 0.055, 0.09);
      const beacon = J(o, 0, 5.62);
      lamp(beacon, pink, 0, 0, 0, 0.26);
      ticks.push((t) => beacon.scaling.setAll(1 + 0.37 * sin(4 * t)));
    }
  // Street details change with the neighbourhood.
  for (let k = 0; k < 5; k++) {
    const o = group(k * 19 + 0.1, -0.09, 4.3, 7);
    Q(o, 0x77473b, 0, -0.19, 0, 4, 0.36, 1.6);
    P(o, "fascia.webp", 0, -0.2, -0.81, 4, 0.36);
    const npc = s.person(o, -0.85, 0, 0, 1 + (k % 3));
    S(o, -0.85, 0.01, 0, 1, 0.48);
    moves.push((g, t) => {
      if (o.isEnabled())
        npc.animate(
          t,
          g.ready || g.x > k * 19 + 4 ? "dance" : "point",
          Math.sign(g.x - o.position.x),
        );
    });
    const dancer = s.person(o, -2.05, 0, 0.3, 1 + ((k + 1) % 3));
    S(o, -2.05, 0.01, 0.3, 0.9, 0.41);
    moves.push((g, t) => {
      if (o.isEnabled())
        dancer.animate(
          t,
          g.mask ? "dance" : "point",
          Math.sign(g.x - o.position.x),
        );
    });
    for (let a = -3; a <= 3; a++)
      P(o, "garden.webp", a * 0.98, -0.17, -1.04, 1.32, 0.84);
    if (i === 1) {
      R(o, cream, 2, 0.76, 0, 3.4, 1.44, 1.28);
      Q(o, gold, 2, 0.7, -0.66, 3.35, 0.14, 0.06);
      for (let a = -1; a <= 1; a++)
        Q(o, ink, 2 + a, 1.12, -0.65, 0.89, 0.48, 0.06);
      for (const x of [0.95, 3.05]) {
        D(o, ink, x, 0.28, -0.61, 0.65, 0.65, 0.24);
        D(o, cream, x, 0.28, -0.75, 0.33, 0.33, 0.06);
      }
    } else if (i === 3) {
      Q(o, 0x6b3842, 0.9, 0.43, 0, 1.72, 0.84, 1);
      for (let b = 0; b < 20; b++)
        A(
          o,
          [gold, 0xfb6023, lime][b % 3],
          0.28 + (b % 5) * 0.29,
          0.92 + 0.09 * sin(b),
          Math.floor(b / 5) * 0.22 - 0.34,
          0.32,
          0.32,
          0.32,
        );
      for (let a = 0; a < 6; a++)
        Q(
          o,
          a % 2 ? cream : accent,
          -1.45 + 0.58 * a,
          2.32,
          0,
          0.58,
          0.18,
          2.1,
        );
      for (let x of [-1.7, 1.7]) T(o, ink, x, 1.15, 0.59, 0.08, 2.3, 0.08);
    } else {
      Q(o, ink, 0.84, 0.77, 0, 0.97, 1.54, 0.76);
      for (let y of [0.46, 1.14]) {
        D(o, accent, 0.84, y, -0.4, 0.63, 0.63, 0.08);
        D(o, ink, 0.84, y, -0.46, 0.46, 0.46, 0.06);
        D(o, gold, 0.84, y, -0.52, 0.18, 0.18, 0.05);
      }
      if (i === 4) {
        T(o, ink, 0.84, 2.4, 0, 0.09, 2, 0.09);
        for (let a = 0; a < 4; a++)
          Q(o, cream, 0.84, 2.6 + 0.21 * a, 0, 1.5 - 0.25 * a, 0.045, 0.05);
        lamp(o, pink, 0.84, 3.5, 0, 0.18);
      }
    }
    if (k % 2 === 0)
      for (let b = 0; b < 28; b++) {
        const x = b * 0.69 - 6,
          y = 4.8 + 0.009 * x * x;
        Q(o, ink, x, y, 2, 0.71, 0.027, 0.025, x * 0.018);
        if (b % 3 === 0) lamp(o, gold, x, y - 0.32, 2, 0.13);
        Q(
          o,
          [gold, pink, cyan, cream][b % 4],
          x,
          y - 0.145,
          2,
          0.21,
          0.21,
          0.027,
          0.78,
        );
      }
  }
  // Spinning embossed music tokens. Both faces carry the note.
  m.coins.forEach(([x, y], n) => {
    const o = group(x, y, -0.35, 1);
    D(o, 0xe89216, 0, 0, 0, 0.66, 0.66, 0.14);
    for (const d of [-1, 1]) {
      D(o, 0xffdc44, 0, 0, d * 0.078, 0.59, 0.59, 0.03);
      D(o, 0xb75a09, 0, 0, d * 0.1, 0.48, 0.48, 0.018);
      D(o, cream, 0.055 * d, -0.092, d * 0.13, 0.18, 0.13, 0.02);
      Q(o, cream, -0.018 * d, 0.012, d * 0.13, 0.045, 0.27, 0.022);
      Q(o, cream, -0.08 * d, 0.125, d * 0.13, 0.15, 0.059, 0.021, -0.25 * d);
    }
    ring(o, 0xffe662, 0.307, 0.036, -0.13);
    G(o, gold, 0, 0, -0.17, 1.55, 1.55);
    lamp(o, cream, -0.21, 0.23, -0.16, 0.065);
    moves.push((g, t) => {
      o.setEnabled(!(g.e.coins[g.j] & (1 << n)));
      o.rotation.y = 0.69 * sin(t * 2 + n);
      const [cx, cy] = g.coin(n);
      o.position.x = cx;
      o.position.y = cy + 0.08 * sin(t * 3 + n);
    });
  });
  // The checkpoint arch lights up when the crew can cross.
  const gate = group(m.lane, 0, 1.65),
    litGate = J(gate);
  for (const d of [-1, 1]) {
    T(gate, ink, d, 1.48, 0, 0.12, 2.96, 0.12);
    lamp(litGate, cyan, d, 3, 0, 0.23);
  }
  sign(gate, "SOUND CHECK", 0, 2.86, 0, 2.14, 0.52);
  Q(litGate, cyan, 0, 2.53, 0, 2.11, 0.055, 0.09);
  moves.push((g) => litGate.setEnabled(g.ready));
  const [px, py] = m.pickup,
    power = group(px, py, 0),
    col = { Shield: cyan, Magnet: pink, "Slow beat": lime }[m.power];
  F(power, col, 0, 0, 0, 0.88, 1, 0.88);
  ring(power, col, 0.62, 0.044);
  G(power, col, 0, 0, 0, 1.9, 1.9);
  sign(
    power,
    m.power,
    0,
    1,
    -0.1,
    1.68,
    0.39,
    col === cyan ? "#85fffc" : "#fff1a5",
  );
  moves.push((g, t) => {
    power.setEnabled(!g.used);
    power.rotation.y = 0.32 * sin(t * 2.4);
  });
  m.hazards.forEach((_, n) => {
    const base = group(0),
      spikes = J(base),
      warning = J(base);
    Q(base, ink, 0, 0.03, 0, 1.4, 0.08, 1.2);
    for (let a = -2; a <= 2; a++) {
      F(spikes, pink, a * 0.25, 0.23, 0, 0.32, 1.46, 0.44);
      F(spikes, cream, a * 0.25, 0.78, 0, 0.08, 0.36, 0.09);
    }
    Q(warning, gold, 0, 0.1, 0, 1.38, 0.08, 1.15);
    moves.push((g) => {
      const h = g.danger(n);
      base.position.x = h.x;
      spikes.scaling.y = h.up ? h.h : 0.03;
      warning.setEnabled(h.warn);
    });
  });
  m.foes.forEach(({ kind }, n) => {
    const o = group(0),
      shell = J(o),
      legs = [],
      eyes = J(o);
    R(o, ink, 0, 0, 0, 1.04, 0.78, 0.74);
    R(o, 0xba3161, 0, 0.25, 0, 1.06, 0.37, 0.8);
    R(o, 0x23132f, 0, 0.04, -0.38, 0.92, 0.37, 0.09);
    for (const d of [-1, 1]) {
      Q(eyes, 0xffce62, d * 0.2, 0.06, -0.45, 0.23, 0.08, 0.04, d * 0.35);
      const l = J(o, d * 0.44, -0.12);
      legs.push(l);
      if (kind === "kite") {
        Q(l, pink, d * 0.42, 0.16, 0, 1, 0.2, 0.37);
        Q(l, gold, d * 0.8, 0.2, 0, 0.3, 0.12, 0.45);
      } else if (kind === "roller") {
        D(l, ink, 0, -0.13, 0, 0.48, 0.48, 0.52);
        Q(l, pink, 0, -0.13, -0.28, 0.31, 0.065, 0.05);
      } else {
        T(l, cream, 0, -0.11, 0, 0.12, 0.27, 0.12);
        R(l, pink, 0, -0.26, -0.03, 0.36, 0.18, 0.38);
      }
    }
    T(o, ink, 0, 0.48, 0, 0.06, 0.25, 0.06);
    lamp(o, pink, 0, 0.63, 0, 0.19);
    ring(shell, cyan, 0.79, 0.09, -0.53);
    Q(shell, cyan, 0, 0.03, -0.5, 0.93, 0.16, 0.05);
    moves.push((g) => {
      const b = g.bot(n);
      o.setEnabled(!(g.mask & (1 << n)));
      o.position.set(b.x, b.y, 0);
      shell.setEnabled(b.closed);
      o.rotation.z = 0.1 * sin(g.clock * 4);
      legs.forEach(
        (l, a) =>
          (l.rotation.z =
            kind === "roller"
              ? -b.x * 4
              : (a ? 1 : -1) * 0.5 * sin(g.clock * 10)),
      );
    });
  });
  if (i === 4)
    for (let k = 0; k < 12; k++) {
      const o = group(m.far + sin(k * 5) * 1.25);
      Q(o, cyan, 0, 0, 0, 0.052, 0.46, 0.05);
      moves.push((g) => (o.position.y = ((g.clock * 3 + k * 0.47) % 5) - 0.55));
    }
  const flag = group(m.end);
  T(flag, ink, 0, 1.45, 0, 0.12, 3, 0.12);
  const banner = J(flag, 0, 1, 0.2);
  sign(banner, "FINISH", 0, 2.48, 0, 1.95, 0.48);
  const flags = [pink, cyan].map((c) => {
    let o = J(flag);
    Q(o, c, 0.59, 2.43, 0, 1.19, 0.72, 0.07);
    lamp(o, c, 0, 3, 0, 0.25);
    return o;
  });
  moves.push((g, t) =>
    flags.forEach((o, n) => {
      o.setEnabled(n === Number(g.keys === 3));
      o.rotation.x = 0.08 * sin(t * 4);
    }),
  );
  const aura = J(root),
    wave = J(root),
    shade = S(root, 0, 0, 0, 1.18, 0.56);
  ring(aura, cyan, 1.12, 0.03);
  ring(wave, cyan, 1, 0.045);
  ring(wave, cream, 0.91, 0.013);
  const trail = Array.from({ length: 12 }, (_, n) => {
    const o = J(root);
    F(o, n % 2 ? cream : gold, 0, 0, 0, 0.089, 0.15, 0.068);
    return o;
  });
  const sparks = Array.from({ length: 14 }, (_, n) => {
    let o = J(root);
    F(o, n % 2 ? gold : cyan, 0, 0, 0, 0.12, 0.23, 0.1);
    return o;
  });
  const petals = Array.from({ length: 27 }, (_, n) => {
    let o = J(root);
    F(o, n % 2 ? 0xff8bc8 : 0xffcc75, 0, 0, 0, 0.09, 0.045, 0.04);
    return o;
  });
  s.flush();
  let cx = 4,
    cy = 1.68;
  return {
    engine,
    scene,
    render(g, dt, reduced) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      const d = Math.min(devicePixelRatio, 1.6, 1750 / w);
      engine.setSize(Math.round(w * d), Math.round(h * d));
      const aspect = w / h,
        width = Math.max(9.5, 7.28 * aspect),
        t = reduced ? 0 : g.clock;
      const ease = dt >= 0.9 ? 1 : 1 - Math.exp(-dt * 9);
      cx += (g.x + 1.7 * g.face - cx) * ease;
      cy += (1.56 + Math.max(0, g.y - 0.65) * 0.62 - cy) * ease;
      cam.position.set(cx, cy + 2.1, -12);
      cam.setTarget(new V(cx, cy, 0));
      cam.fov = 2 * Math.atan(width / 24);
      sky.texture.uScale = Math.min(0.9, aspect * 0.44);
      sky.texture.uOffset =
        (1 - sky.texture.uScale) * (0.63 + (0.15 * cx) / m.end);
      sky.texture.vScale = 1;
      sky.texture.vOffset = 0;

      for (const [o, size] of groups)
        o.setEnabled(
          Math.abs(o.position.x - cx) <
            width * (0.6 + Math.max(0, o.position.z) / 20) + size,
        );
      for (const f of moves) f(g, t);
      for (const f of ticks) f(t);
      hero.animate(g, g.t);
      const floor = m.shapes
        .map((_, n) => g.surface(n))
        .filter((a) => a.l <= g.x && g.x <= a.r && a.y <= g.y + 0.04)
        .sort((a, b) => b.y - a.y)[0];
      shade.setEnabled(!!floor);
      if (floor) shade.position.set(g.x, floor.y + 0.024, 0);
      aura.setEnabled(!!(g.shield || g.magnet || g.slow || g.safe));
      aura.position.set(g.x, g.y + 1, -0.56);
      wave.setEnabled(g.pulseAge > 0);
      wave.position.set(g.x, g.y + 0.9, -0.47);
      wave.scaling.setAll(0.25 + (g.radius - 0.25) * (1 - g.pulseAge / 0.34));
      trail.forEach((o, n) => {
        o.setEnabled(!reduced && g.count === 10 && Math.abs(g.vx) > 1);
        const a = (t * 1.8 + n / 12) % 1;
        o.position.set(
          g.x - g.face * (0.42 + a * 1.4),
          g.y + 0.38 + 0.58 * a + 0.13 * sin(n + t * 5),
          -0.13,
        );
        o.rotation.z = t * 5 + n;
      });
      const hit = g.burst > g.lastCoin,
        age = g.t - (hit ? g.burst : g.lastCoin);
      sparks.forEach((o, n) => {
        o.setEnabled(!reduced && age < 0.48);
        const a = n * 2.4;
        o.position.set(
          (hit ? g.bx : g.x) + age * 3 * sin(a),
          (hit ? g.by : g.y + 1) + age * (3 + 2 * Math.cos(a)) - 5 * age * age,
          -0.59,
        );
        o.rotation.z = a + t * 6;
      });
      petals.forEach((o, n) => {
        o.setEnabled(!reduced);
        o.position.set(
          cx + ((((n * 5.41 + t * 0.8 - cx * 0.6) % 20) + 20) % 20) - 10,
          7 - ((n * 2.41 + t * 0.44) % 9),
          1 + (n % 4),
        );
        o.rotation.z = n + t * 2;
      });
      scene.render();
    },
  };
}
