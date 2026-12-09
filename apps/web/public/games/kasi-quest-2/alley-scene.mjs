import { ink, cream, gold, pink, cyan } from "./models.mjs";
import { heights, pads, levels } from "./alley.mjs";
export function alleySet({
  s,
  root,
  group,
  house,
  neighbour,
  sign,
  moves,
  ticks,
  bulb,
  ring,
}) {
  const { joint: J, box: Q, disc: D, panel: P, round: R, glow: G } = s,
    pi = Math.PI,
    teal = 0x007e88,
    rust = 0xbf4936,
    brass = 0xdc8428;
  function fan(o, x, y, z) {
    const body = J(o, x, y, z);
    D(body, ink, 0, 0, 0, 1.5, 1.5, 0.45);
    ring(J(body, 0, 0, -0.25), brass, 0.71);
    const hub = J(body, 0, 0, -0.29);
    for (let j = 0; j < 6; j++) {
      let a = (j * pi) / 3;
      R(
        hub,
        cyan,
        0.37 * Math.cos(a),
        0.37 * Math.sin(a),
        0,
        0.47,
        0.21,
        0.09,
        a + 0.39,
      );
    }
    D(hub, gold, 0, 0, -0.09, 0.38, 0.38, 0.11);
    return hub;
  }
  heights.forEach((h, i) => {
    const x = i * 32,
      c = [teal, rust, 0x6743ac][i];
    house(x + 1, 3.7, c, ["ZEE FM", "VINYL", "ROOF CLUB"][i]);
    house(x + 15, 5 + i, teal, "");
    house(x + 26, 3.6, rust, "");
    const street = group(x, 0, 0);
    neighbour(street, 2, 0, 1.8, i, true);
    neighbour(street, 27, 0, 1.8, i + 1);
    // The wind lifts the washing along the line between the two upper roofs.
    for (let k = 0; k < 22; k++) {
      const y = h + 3 - 0.65 * Math.sin((k * pi) / 21);
      Q(street, ink, 11 + k * 0.65, y, 2.3, 0.67, 0.035, 0.04);
      if (k % 2) continue;
      const cloth = J(street, 11 + k * 0.65, y, 2.3);
      Q(
        cloth,
        [cream, pink, c, gold, cyan][k % 5],
        0,
        -0.38,
        0,
        0.72,
        0.78,
        0.045,
      );
      Q(cloth, cream, 0, -0.62, -0.03, 0.72, 0.064, 0.01);
      ticks.push((t) => (cloth.rotation.x = 0.29 * Math.sin(3 * t + k)));
    }
    Q(street, c, 10, h / 2, 0, 3.99, h, 2.18);
    P(street, "brick.webp", 10, h / 2, -1.105, 3.94, h);
    P(street, "mural.webp", 10, h * 0.48, -1.13, 3.35, h * 0.73);
    for (let j = 0; j < 2 * h; j++)
      Q(
        street,
        j % 2 ? ink : gold,
        8.12,
        j * 0.5 + 0.21,
        -1.16,
        0.32,
        0.49,
        0.1,
        -0.23,
      );
    for (let j = 0; j < 3; j++)
      for (const d of [-1, 1])
        Q(
          street,
          cyan,
          8.63 + d * 0.14,
          h * 0.37 + j * 0.54,
          -1.18,
          0.38,
          0.092,
          0.08,
          -d * 0.66,
        );
    sign(street, "WALL KICK", 10, h - 0.59, -1.21, 2.8, 0.59);
    const vent = fan(street, 29, 1, 1);
    sign(street, "VENT " + (i + 1), 29, 2.34, 1, 2, 0.5);
    const lamp = J(street, 29, 3, 1);
    bulb(lamp, cyan, 0, 0, 0, 0.24);
    const bot = J(street),
      rotor = fan(bot, 0, 0, 0);
    for (const d of [-1, 1])
      Q(bot, pink, d * 0.33, 0.17, -0.48, 0.28, 0.095, 0.05, d * 0.31);
    moves.push((g, t) => {
      const b = g.bot(i);
      bot.position.set(b.x - x, b.y, 0);
      rotor.rotation.z = g.stun ? 0 : t * 6;
      bot.setEnabled(g.a.vents === i);
      bot.rotation.z = g.stun ? 1.6 : 0;
      lamp.setEnabled(g.a.vents > i);
      vent.rotation.z = g.a.vents > i ? t * 4 : 0;
    });
    if (i === 2) {
      const ribbon = J(street, 23.5, h + 1.65, 0);
      for (const d of [-1, 1])
        Q(ribbon, pink, 0.13 * d, -0.37, 0, 0.18, 0.55, 0.05, d * 0.3);
      D(ribbon, gold, 0, 0, -0.09, 0.62, 0.62, 0.11);
      ring(J(ribbon, 0, 0, -0.17), cream, 0.24, 0.034);
      moves.push((g, t) => {
        ribbon.setEnabled(!g.a.shortcut);
        ribbon.rotation.y = 0.4 * Math.sin(t * 3);
      });
      sign(street, "ROOF EXPRESS", 23.5, h + 0.56, 1, 3, 0.54);
      for (let j = 0; j < 4; j++)
        for (const d of [-1, 1])
          Q(
            street,
            gold,
            25 + j * 0.85,
            h - 0.67 - j * 0.82 + d * 0.1,
            0,
            0.39,
            0.08,
            0.07,
            -d * 0.57,
          );
    }
  });
  house(99, 4, teal, "");
  house(115, 4, rust, "");
  const boss = group(107, 6, 1.65);
  R(boss, ink, 0, 0, 0, 3, 1.8, 1.4);
  sign(boss, "THE BELLOWS", 0, 1.18, 0, 3.2, 0.61);
  const fans = [];
  // Pleated brass body and piano grille follow the squeeze of the practice walls.
  const pleats = J(boss, 0, -1, 0);
  for (let n = 0; n < 10; n++)
    Q(
      pleats,
      n % 2 ? rust : brass,
      0,
      -n * 0.14,
      0,
      1.7 + (n % 2) * 0.28,
      0.14,
      1.05,
    );
  for (let n = 0; n < 8; n++)
    Q(
      boss,
      n % 3 ? cream : ink,
      -0.83,
      0.65 - n * 0.16,
      -0.76,
      0.33,
      0.14,
      0.08,
    );
  for (const d of [-1, 1]) {
    const wall = J(root, 0, 0, 0);
    Q(wall, 0x154491, 0, 2.55, 0, 0.54, 5.1, 1.93);
    for (let j = 0; j < 12; j++)
      Q(wall, j % 2 ? ink : gold, 0, 0.22 + 0.42 * j, -1, 0.52, 0.4, 0.08);
    sign(wall, d < 0 ? "›" : "‹", 0, 3.55, -1.12, 0.75, 0.75);
    moves.push((g) => {
      wall.position.x = 107 + d * (g.span + 0.27);
      wall.setEnabled(!g.won);
    });
  }
  const hatch = group(107, 3.39, 1);
  const lid = J(hatch, -1, 0, 0);
  Q(lid, teal, 1, 0, 0, 2, 0.14, 1.45);
  moves.push((g) => {
    lid.rotation.z = g.won ? 1.48 : 0;
    pleats.scaling.y = 0.32 + 0.68 * (1 - g.squeeze);
  });

  for (const d of [-1, 1]) {
    Q(boss, pink, d * 0.49, 0.26, -0.72, 0.75, 0.14, 0.06, d * 0.35);
    const bell = J(boss, d * 1.45, 0, 0);
    for (let j = 0; j < 7; j++)
      Q(
        bell,
        j % 2 ? brass : rust,
        d * (0.11 + j * 0.19),
        0,
        0,
        0.19,
        1.1 + (j % 2) * 0.29,
        0.95,
      );
    fans.push(fan(bell, d * 1.4, 0, -0.56));
    moves.push((g, t) => (bell.scaling.x = 1 - 0.48 * g.squeeze));
  }
  for (let n = 0; n < 9; n++)
    Q(boss, cream, (n - 4) * 0.16, -0.39, -0.72, 0.086, 0.28, 0.06);
  const medal = J(root);
  D(medal, gold, 0, 0, 0, 0.29, 0.29, 0.07);
  Q(medal, pink, 0, -0.17, 0.01, 0.14, 0.25, 0.04);
  moves.push((g) => {
    medal.setEnabled(g.a.shortcut || g.ride > 0);
    medal.position.set(g.x - 0.57 * g.face, g.y + 1.45, -0.47);
  });
  pads.forEach((x, k) => {
    const o = group(x, levels[k], 0),
      lit = J(o);
    sign(o, ["LEFT TAB", "RIGHT TAB", "HATCH"][k], 0, -0.23, -1.2, 2, 0.44);
    Q(lit, cyan, 0, 0.03, 0, 3, 0.1, 2.2);
    G(lit, cyan, 0, 0, -0.8, 4, 0.7);
    if (k !== 2) sign(lit, "RELEASE", 0, 2.35, 0.7, 1.5, 0.47, "#84ffec");
    moves.push((g) => lit.setEnabled(g.fight && g.target === k));
  });
  moves.push((g, t) => {
    boss.position.y = (g.a.round >= 2 ? 9 : 6.9) + 0.14 * Math.sin(t * 3);
    fans.forEach((f, k) => (f.rotation.z = g.won ? 0 : t * (k ? 8 : -8)));
  });
}
