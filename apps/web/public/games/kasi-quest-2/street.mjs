import { ink, gold, cyan, pink, cream } from "./models.mjs";
export function street(s) {
  const {
      joint: J,
      box: Q,
      ball: A,
      gem: G,
      tube: T,
      disc: D,
      mural,
      tower,
      person,
      random: R,
      flush,
    } = s,
    pi = Math.PI;
  const set = J(null),
    motions = [],
    paint = [0xd7623f, 0xffb267, 0xdf7b47, 0xe69652, 0x28a4ac, 0xc55945],
    trim = [gold, pink, cyan, 0x7136ad];
  // A layered skyline with physical depth. The towers are textured curved meshes.
  const far = J(null);
  Q(far, 0xffc895, 18, -2.56, 46, 170, 5, 89);
  for (let i = 0; i < 24; i++)
    A(far, 0x916fa4, i * 7 - 65, -1, 57 + R() * 7, 24, 10 + R() * 12, 17);
  for (let i = 0; i < 430; i++) {
    let x = R() * 143 - 50,
      y = R() * 5,
      z = 37 + y * 2 + R() * 3;
    Q(far, paint[i % 6], x, y, z, 2, 1.2, 1.3);
    Q(far, ink, x, y + 0.63, z, 2.13, 0.16, 1.4);
  }
  tower(far, 5, 1.25, 31, 8.6, false);
  tower(far, 10.4, 1.25, 32, 8.3, true);
  for (let i = 0; i < 14; i++) {
    let cloud = J(far, R() * 130 - 48, 9 + R() * 9, 38 + R() * 12);
    for (let j = 0; j < 9; j++)
      A(
        cloud,
        j < 3 ? 0xffdaaf : 0xfff5d9,
        R() * 11,
        R() * 2,
        0,
        3 + R() * 5,
        1 + R() * 4,
        3,
      );
    let x = cloud.position.x;
    motions.push((t) => (cloud.position.x = x + 2.5 * Math.sin(t * 0.06 + i)));
  }
  flush();
  function house(x, z, i) {
    let h = 1.98 + R() * 1.32,
      c = paint[i % 6],
      o = J(set, x, 0, z);
    Q(o, c, 0, h / 2, 0, 5, h, 3);
    Q(o, 0xac4836, 0, 0.25, -1.51, 5, 0.5, 0.08);
    if (i % 3 === 0) {
      Q(o, 0x973b30, 1.74, h + 0.6, 0.7, 0.47, 1.72, 0.46);
      Q(o, cream, 1.74, h + 1.48, 0.7, 0.58, 0.12, 0.58);
    }
    if (i % 2) {
      Q(o, 0x25656b, 0, 2.14, -1.97, 2.2, 0.15, 1.09, 0, -0.14);
      for (let k of [-1, 1]) Q(o, 0x673f39, k, 1, -2.4, 0.075, 2.1, 0.075);
    }
    for (let j = 0; j < 95; j++)
      Q(
        o,
        j % 2 ? 0xb85e3c : 0xe89358,
        Math.floor(R() * 12) * 0.4 - 2.2,
        0.4 + Math.floor(R() * (h - 0.55) * 6) * 0.16,
        -1.506,
        0.36,
        0.12,
        0.016,
      );
    for (let k of [-1, 1]) {
      Q(o, 0x6c3542, k * 1.34, h + 0.38, 0, 2.95, 0.18, 3.62, -k * 0.31);
      Q(o, 0xe96539, k * 1.34, h + 0.48, 0, 2.95, 0.065, 3.65, -k * 0.31);
      Q(o, cream, k * 1.34, h + 0.4, -1.84, 2.97, 0.09, 0.06, -k * 0.31);
      for (let j = 0; j < 10; j++)
        Q(
          o,
          c,
          k * (0.12 + j * 0.24),
          h + 0.32 - j * 0.037,
          0,
          0.25,
          0.68 - j * 0.073,
          3,
        );
      Q(o, cream, k * 1.6, 1.62, -1.54, 1.22, 1.17, 0.08);
      Q(o, 0x364265, k * 1.6, 1.62, -1.59, 1.06, 1, 0.04);
      Q(o, cream, k * 1.6, 1.62, -1.62, 0.055, 1, 0.02);
      Q(o, cream, k * 1.6, 1.75, -1.62, 1.06, 0.048, 0.02);
      Q(o, cream, k * 1.6, 1.04, -1.64, 1.35, 0.09, 0.22);
    }
    Q(o, ink, 0, 1, -1.55, 1.12, 2.18, 0.12);
    Q(o, 0x148a95, 0, 0.99, -1.64, 0.94, 1.97, 0.08);
    A(o, gold, 0.34, 1, -1.72, 0.1, 0.1, 0.1);
    Q(o, ink, 1.7, h + 1.1, 0, 0.045, 1.9, 0.05);
    Q(o, ink, 1.7, h + 1.95, 0, 1.1, 0.045, 0.05);
  }
  for (let i = 0; i < 15; i++) {
    house(i * 5.85 - 18, 15 + R() * 2, i);
    if (i % 4 === 3) flush();
  }
  function tree(x, z, h, i) {
    let o = J(set, x, 0, z);
    T(o, 0x593142, 0, h * 0.28, 0, 0.45, h * 0.56, 0.45);
    const crown = J(o, 0, h * 0.57, 0);
    for (let k of [-1, 1])
      Q(crown, 0x603045, k * 0.68, 0.06, 0, 0.24, 2.6, 0.26, -k * 0.65);
    for (let j = 0; j < 68; j++) {
      let a = R() * 6.28,
        r = R() * 2.55,
        y = h * 0.26 + 0.7 - r * 0.32 + R() * 1.22;
      let c = (
        i % 3
          ? [0x713d9a, 0xb060de, 0xe18aff, 0x8840b2]
          : [0x52843f, 0x83bc37, 0xc9df43, 0x236449]
      )[j % 4];
      G(
        crown,
        c,
        Math.cos(a) * r,
        y - 1,
        Math.sin(a) * r * 0.64,
        0.76 + R() * 0.8,
        0.72 + R() * 0.66,
        1,
      );
      for (let l = 0; l < 14; l++) {
        let leaf = (
          i % 3
            ? [0xb153bd, 0xf389fe, 0x8634a9, 0xe5a1ff]
            : [0x60a92e, 0xbed444, 0x35733c, 0xa0d64e]
        )[l % 4];
        G(
          crown,
          leaf,
          Math.cos(a) * (r + 0.35) + R() * 0.86 - 0.42,
          y - 1.63 + R() * 1.04,
          Math.sin(a) * r * 0.64 - 0.53,
          0.22,
          0.125,
          0.13,
          R() * pi,
        );
      }
    }
    motions.push((t) => (crown.rotation.z = 0.023 * Math.sin(t * 1.12 + i)));
  }
  [-7, -3, 13, 21, 25, 41, 49].forEach((x, i) =>
    tree(x, 10.4, 6.6 + (i % 3), i),
  );
  for (let i = 0; i < 16; i++) {
    let x = i * 4 - 8;
    Q(set, 0x72493d, x, 1, 5, 0.12, 2, 0.14);
    Q(set, 0x96633d, x + 2, 0.85, 5, 4, 0.12, 0.15);
    for (let j = 0; j < 14; j++)
      Q(
        set,
        j % 3 ? 0x805641 : 0xc08150,
        x + j * 0.285,
        0.42,
        5,
        0.21,
        0.82,
        0.1,
      );
  }
  Q(set, 0x554555, 19, -0.05, 8, 90, 0.1, 5);
  for (let i = 0; i < 23; i++)
    Q(set, cream, i * 3 - 12, 0.01, 8, 1, 0.02, 0.09);
  const taxi = J(set, 0, 0, 7.3);
  Q(taxi, cream, 0, 1, 0, 4.45, 1.54, 1.65);
  Q(taxi, ink, 0, 1.83, 0, 4.22, 0.06, 1.54);
  Q(taxi, gold, 0, 0.79, -0.84, 4.44, 0.12, 0.04);
  Q(taxi, 0xe13432, 0, 0.65, -0.845, 4.44, 0.045, 0.04);
  for (let j = 0; j < 5; j++)
    Q(taxi, 0x213957, j * 0.86 - 1.72, 1.35, -0.84, 0.75, 0.62, 0.04);
  for (let k of [-1, 1]) {
    D(taxi, ink, k * 1.43, 0.38, -0.75, 0.76, 0.76, 0.23);
    D(taxi, 0xcacbd2, k * 1.43, 0.38, -0.88, 0.39, 0.39, 0.035);
    Q(taxi, gold, k * 2.22, 0.65, -0.61, 0.1, 0.16, 0.27);
  }
  let passenger = person(set, 0, 0, 6.2, 4);
  motions.push((t) => {
    let u = t % 32;
    taxi.position.x =
      u < 7 ? -25 + u * 4.5 : u < 13 ? 6.5 : 6.5 + (u - 13) * 4.5;
    passenger.root.setEnabled(u >= 7 && u < 30);
    passenger.root.position.x = 6.5 + Math.min(10, (u - 7) * 1.1);
    passenger.animate(t, u < 16 ? "walk" : "dance");
  });
  for (let i = 0; i < 21; i++) {
    let x = i < 9 ? i * 2.75 - 1 : 25 + (i - 9) * 1.45,
      z = 3.8 + R() * 0.77,
      p = person(set, x, 0, z, i);
    s.shadow(set, x, 0.01, z, 1.1, 0.49);
    let offset = R() * 7;
    motions.push((t, g) => {
      let near = Math.abs(g.x - x) < 2.3,
        dance = g.won || g.fight || g.p.pads > i % 4;
      p.root.position.x =
        x + (dance || near ? 0 : 0.45 * Math.sin(t * 0.9 + offset));
      p.animate(
        t + offset,
        dance ? "dance" : near ? "point" : i % 2 ? "walk" : "idle",
        near ? Math.sign(g.x - x) : 0,
      );
    });
  }
  const vendor = person(set, 7, 0, 2.48, 5),
    lebo = person(set, 0.5, 0, 2.4, 1, "lebo");
  Q(set, 0x492231, 0.5, 0.48, 1.83, 2, 0.94, 0.7);
  mural(set, 0.5, 0.5, 1.47, 1.94, 0.82);
  for (let i = 0; i < 12; i++)
    Q(set, trim[i % 4], -0.35 + i * 0.15, 0.98, 1.68, 0.09, 0.055, 0.14);
  for (let i = 0; i < 9; i++)
    Q(
      set,
      i % 2 ? 0xc07745 : 0x9c502d,
      6 + i * 0.25,
      0.43,
      1.51,
      0.22,
      0.82,
      0.05,
    );
  Q(set, 0x825035, 7, 0.41, 1.85, 2.2, 0.82, 0.64);
  for (let j = 0; j < 24; j++)
    A(
      set,
      [gold, 0x7ad134, 0xff5736][j % 3],
      6.1 + (j % 8) * 0.25,
      0.87 + 0.09 * Math.floor(j / 8),
      1.66 + Math.floor(j / 8) * 0.13,
      0.23,
      0.23,
      0.23,
    );
  motions.push((t, g) => {
    let at = g.fight || (g.won && g.x > 24);
    lebo.root.position.x = at ? 27.3 : 0.5;
    lebo.root.position.z = at ? 1.62 : 2.4;
    lebo.animate(
      t,
      g.won ? "dance" : g.fight || Math.abs(g.x - 0.5) < 2 ? "point" : "mix",
      1,
    );
    lebo.root.position.y =
      g.fight && g.wave !== null
        ? Math.max(0, 1 - Math.abs(g.wave - 29) * 0.9)
        : 0;
    vendor.animate(
      t,
      g.won ? "dance" : Math.abs(g.x - 7) < 2 ? "point" : "mix",
      1,
    );
  });
  for (let x of [0, 14, 28]) {
    for (let j = 0; j < 22; j++) {
      let f = J(set, x + j * 0.65, 5.7 - 0.97 * Math.sin((j * pi) / 22), 5.3);
      Q(f, ink, 0.33, 0, 0, 0.7, 0.035, 0.035, -0.21 * Math.cos((j * pi) / 22));
      s.piece("cone", f, trim[j % 4], 0, -0.21, 0, 0.36, 0.46, 0.12, pi);
      motions.push((t) => (f.rotation.x = 0.32 * Math.sin(3 * t + j)));
    }
  }
  // Layered timber stage, painted fascia, foreground vegetation.
  Q(set, 0x633f3f, 19, -0.84, 0, 51, 1.6, 3.2);
  for (let i = 0; i < 85; i++) {
    let x = -6 + i * 0.6;
    Q(set, i % 3 ? 0xd49355 : 0xe5a764, x, -0.085, 0, 0.592, 0.16, 3.21);
    Q(set, i % 4 ? gold : cream, x, -0.15, -1.63, 0.595, 0.12, 0.05);
    Q(set, trim[i % 4], x, -0.53, -1.615, 0.41, 0.41, 0.03, pi / 4);
    Q(set, ink, x, -0.53, -1.64, 0.2, 0.2, 0.025, pi / 4);
  }
  for (let i = 0; i < 160; i++) {
    let x = R() * 52 - 7;
    G(
      set,
      [0x1c6951, 0x85b53c, 0x365038][i % 3],
      x,
      -1.02,
      -2.1,
      0.55,
      0.42 + R() * 0.8,
      0.42,
      R() - 0.5,
    );
    if (i % 2) G(set, trim[i % 4], x, -0.76, -2.22, 0.17, 0.19, 0.18);
  }
  for (let i = 0; i < 23; i++) {
    let x = i * 2.5 - 7;
    A(set, 0x906042, x, 0.01, 4.68, 3, 0.025, 0.64);
    for (let j = 0; j < 12; j++) {
      let u = x + R() * 2.1;
      G(
        set,
        [0x247144, 0x52a03a, 0x92bf3f][j % 3],
        u,
        0.24,
        4.62,
        0.32,
        0.4 + R() * 0.56,
        0.28,
        R() - 0.5,
      );
      G(set, trim[j % 4], u, 0.52 + R() * 0.21, 4.46, 0.12, 0.12, 0.13);
    }
  }
  for (let i = 0; i < 12; i++) {
    let x = i * 5.85 - 12;
    Q(set, 0x653842, x, 1.19, 12, 0.07, 2.36, 0.07);
    Q(set, 0x382642, x + 2.9, 2.38, 12, 5.86, 0.025, 0.025);
    for (let j = 0; j < 5; j++)
      Q(set, trim[(i + j) % 4], x + 0.4 + j * 0.38, 2.11, 12, 0.32, 0.5, 0.04);
    for (let j = 0; j < 6; j++)
      G(set, 0x45944b, x + j * 0.49, 0.4, 11.6, 0.85, 0.93, 0.67);
  }
  for (let x of [-3, 9, 17, 23, 35, 41]) {
    T(set, 0x824637, x, 0.25, 2.6, 0.65, 0.52, 0.65);
    for (let j = 0; j < 15; j++) {
      G(
        set,
        0x68ad37,
        x + R() * 0.66 - 0.33,
        0.71,
        2.6,
        0.16,
        0.67,
        0.18,
        R() - 0.5,
      );
      G(
        set,
        trim[j % 4],
        x + R() * 0.7 - 0.35,
        0.86 + R() * 0.19,
        2.54,
        0.17,
        0.15,
        0.16,
      );
    }
  }
  for (let j = 0; j < 750; j++) {
    let x = R() * 49 - 5;
    Q(
      set,
      j % 2 ? 0x995335 : 0xffca7f,
      x,
      0.0002,
      R() * 3 - 1.5,
      0.012,
      0.001,
      0.05 + R() * 0.43,
    );
  }
  for (let j = 0; j < 600; j++) {
    let x = R() * 49 - 5;
    G(
      set,
      [0x8f319b, 0xe783f4, 0xffc547][j % 3],
      x,
      0.008,
      R() * 2.9 - 1.45,
      0.035 + R() * 0.072,
      0.015,
      0.038,
      R(),
    );
  }
  for (let x of [0, 7, 15, 21, 28, 36, 40])
    A(set, 0x875233, x, 0.006, 2.08, 2.7, 0.024, 0.9);
  const petals = [];
  for (let j = 0; j < 62; j++) {
    let o = J(set);
    G(o, j % 2 ? 0xff95eb : 0xd664f4, 0, 0, 0, 0.078, 0.034, 0.055);
    petals.push(o);
  }
  motions.push((t, g) =>
    petals.forEach((o, i) => {
      o.position.set(
        g.x + ((i * 8.73 + t * 0.66) % 22) - 11,
        8 - ((t * 0.73 + i * 2.44) % 8),
        1 + (i % 4),
      );
      o.rotation.z = t * 2 + i;
    }),
  );
  flush();
  return (t, g) => motions.forEach((f) => f(t, g));
}
