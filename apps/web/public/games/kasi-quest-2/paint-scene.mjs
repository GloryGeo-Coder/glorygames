import { names, order, pads, heights, pots } from "./paint.mjs";
import { ink, gold, cream, cyan, pink } from "./models.mjs";
const colors = [gold, pink, cyan],
  pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos;
export function paintSet({
  s,
  group,
  house,
  neighbour,
  sign,
  moves,
  bulb,
  ring,
}) {
  const {
    joint: J,
    box: Q,
    round: R,
    disc: D,
    ball: A,
    tube: T,
    panel: P,
    shadow: S,
  } = s;
  // The exact same glyphs appear on the platforms and the rotating boss.
  function mark(o, k, x, y, z, size) {
    const b = J(o, x, y, z);
    b.scaling.setAll(size);
    D(b, ink, 0, 0, 0, 1.04, 1.04, 0.09);
    ring(b, colors[k], 0.52, 0.045);
    if (k === 0) {
      D(b, gold, 0, 0, -0.09, 0.4, 0.4, 0.05);
      for (let i = 0; i < 12; i++) {
        let a = (i * pi) / 6;
        Q(b, gold, -0.34 * sin(a), 0.34 * cos(a), -0.07, 0.061, 0.16, 0.05, a);
      }
    }
    if (k === 1)
      for (let i = 0; i < 5; i++) {
        let a = (i * 2 * pi) / 5;
        Q(b, pink, -0.15 * sin(a), 0.15 * cos(a), -0.08, 0.19, 0.52, 0.04, a);
      }
    if (k === 2)
      for (let row of [-1, 1])
        for (let n = -10; n <= 10; n++)
          A(
            b,
            cyan,
            n * 0.034,
            row * 0.1 + 0.09 * sin(n * 0.32),
            -0.09,
            0.094,
            0.094,
            0.07,
          );
    return b;
  }
  function roller(parent, c) {
    const o = J(parent),
      wheel = J(o, 0, 0.59, 0);
    D(wheel, ink, 0, 0, 0, 1.12, 1.12, 1.35);
    D(wheel, c, 0, 0, -0.7, 1, 1, 0.06);
    for (let j = 0; j < 8; j++) {
      let a = (j * pi) / 4;
      Q(
        wheel,
        cream,
        -0.36 * sin(a),
        0.36 * cos(a),
        -0.76,
        0.1,
        0.25,
        0.055,
        a,
      );
    }
    D(wheel, ink, 0, 0, -0.81, 0.55, 0.55, 0.08);
    for (let side of [-1, 1])
      Q(o, gold, side * 0.11, 0.63, -0.88, 0.16, 0.06, 0.04, side * 0.4);
    S(o, 0, 0.016, 0, 1.38, 0.63);
    moves.push((g) => (wheel.rotation.z = -o.position.x * 1.78));
    return o;
  }
  function brush(o, x, y, z, k) {
    const b = J(o, x, y, z);
    T(b, 0xa94525, 0, 0.29, 0, 0.1, 0.64, 0.1);
    Q(b, cream, 0, 0.66, 0, 0.35, 0.19, 0.13);
    for (let j = -2; j <= 2; j++)
      Q(b, colors[k], j * 0.071, 0.88, 0, 0.071, 0.35 + 0.07 * sin(j), 0.13);
    return b;
  }
  function bunting(o, y) {
    for (let j = -9; j <= 9; j++) {
      let f = J(o, j * 0.64, y + 0.009 * j * j, 0);
      Q(f, ink, 0, 0, 0, 0.68, 0.035, 0.04, j * 0.029);
      Q(f, colors[(j + 9) % 3], 0, -0.19, 0, 0.29, 0.29, 0.04, pi / 4);
      moves.push((g, t) => (f.rotation.x = 0.29 * sin(t * 3 + j * 0.6)));
    }
  }
  // Three workshops, each introducing one of the mural pigments.
  for (let i = 0; i < 3; i++) {
    const x = i * 30,
      c = colors[i],
      h = pots[i];
    house(x + 1, 4.4, c, ["SUN PRINTS", "STAR PRESS", "WAVE STUDIO"][i]);
    house(x + 20, 4.5 + i, c, "");
    house(x + 27, 3.4 + i, c, "");
    const street = group(x);
    neighbour(street, 4, 0, 1.45, i);
    bunting(group(x + 8, 0, 4), 6.3);
    sign(
      street,
      ["PAINT CREW   →", "SECOND COAT   →", "WALL KICK   →"][i],
      6,
      3.95,
      1.7,
      3.6,
      0.74,
    );
    for (let j = 0; j < 2; j++) {
      const sx = 10 + j * 4.4;
      Q(street, ink, sx, 1, 2, 0.16, 8, 0.19);
      for (let n = 0; n < 7; n++) Q(street, c, sx, n - 1, 2, 0.21, 0.32, 0.22);
    }
    Q(street, ink, 12.2, 5, 2, 4.6, 0.16, 0.2);
    const lift = J(street);
    let liftIndex;
    for (let side of [-1, 1])
      Q(lift, cream, side * 1.15, -0.5, 1.6, 0.045, 1, 0.045);
    moves.push((g) => {
      liftIndex ??= g.platforms.findIndex(
        ([l, , , type]) => type === "lift" && Math.floor(l / 30) === i,
      );
      let a = g.surface(liftIndex);
      lift.position.set((a.l + a.r) / 2 - x, 5, 0);
      lift.scaling.y = 5 - a.y;
    });
    const r = roller(street, pink);
    moves.push((g) => {
      r.position.x = g.roller(i) - x;
      r.rotation.y = g.stun && g.a.tins === i ? 0.48 : 0;
      r.position.y = g.stun && g.a.tins === i ? -0.84 : 0;
    });
    if (i === 2) {
      Q(street, ink, 24, h / 2, 0, 3.95, h - 0.32, 2);
      P(street, "brick.webp", 24, h / 2, -1.01, 3.9, h - 0.35);
      for (let j = 0; j < 14; j++)
        Q(
          street,
          j % 2 ? gold : ink,
          22.13,
          0.17 + j * 0.35,
          -1.065,
          0.36,
          0.31,
          0.16,
          0.35,
        );
      sign(street, "KICK ↑", 23.96, 2.82, -1.09, 2.32, 0.69);
    }
    const tin = J(street, 24, h, 0);
    T(tin, c, 0, 0.41, 0, 0.83, 0.79, 0.83);
    for (let y of [0.08, 0.8]) T(tin, cream, 0, y, 0, 0.9, 0.07, 0.9);
    T(tin, c, 0, 0.85, 0, 0.78, 0.032, 0.78);
    mark(tin, i, 0, 0.44, -0.44, 0.59);
    const brushTip = brush(tin, 0.16, 0.63, 0, i);
    moves.push((g, t) => {
      tin.setEnabled(g.a.tins === i);
      brushTip.rotation.z = -0.38 + 0.17 * sin(3 * t);
      tin.rotation.y = 0.22 * sin(t * 2);
    });
    neighbour(street, 26.65, 0, 1.45, (i + 1) % 4);
  }
  const yard = group(100),
    frame = J(yard, 0, 0, 2.45);
  for (let side of [-1, 1]) {
    Q(frame, ink, side * 6.6, 3.95, 0, 0.22, 8, 0.33);
    neighbour(yard, side * 7.1, 0, 1.6, side + 1);
  }
  Q(frame, ink, 0, 8, 0, 13.6, 0.28, 0.33);
  for (let i = 0; i < 3; i++) {
    const k = order[i],
      x = (i - 1) * 4.2,
      b = J(frame, x, 5.35, 0);
    Q(b, ink, 0, 0, 0, 4.2, 4.47, 0.29);
    const art = P(b, "phrase.webp", 0, 0, -0.16, 4.15, 4.16);
    const uv = art.getVerticesData("uv");
    for (let j = 0; j < uv.length; j += 2) uv[j] = (uv[j] + i) / 3;
    art.setVerticesData("uv", uv);
    art.material.emissiveColor = new globalThis.BABYLON.Color3(
      0.26,
      0.26,
      0.26,
    );
    for (let side of [-1, 1])
      Q(b, gold, side * 1.75, 2.36, 0, 0.07, 0.54, 0.09);
    const light = J(b, 0, -2.16, -0.17);
    Q(light, gold, 0, 0, 0, 4.1, 0.14, 0.12);
    for (let n = -3; n <= 3; n++) bulb(light, cream, n * 0.55, 0, -0.08, 0.085);
    const px = pads[k] - 100,
      py = heights[k];
    const label = J(yard);
    moves.push((g) => {
      label.position.y =
        Math.abs(g.x - pads[k]) < 1.9 && g.y < py - 0.45 ? -py : 0;
    });
    Q(label, ink, px, py - 0.5, -1.17, 2.93, 0.96, 0.1);
    mark(label, k, px - 0.95, py - 0.48, -1.25, 0.67);
    sign(
      label,
      names[k].toUpperCase(),
      px + 0.38,
      py - 0.48,
      -1.25,
      1.68,
      0.59,
    );
    moves.push((g) => {
      const up = g.a.raised > i;
      light.setEnabled(up);
      b.position.y += ((up ? 5.95 : 5.16) - b.position.y) * 0.18;
    });
  }
  const boss = J(yard, 0, 5.8, 0.83),
    wheel = J(boss);
  ring(wheel, ink, 2.04, 0.23);
  ring(wheel, gold, 1.93, 0.066);
  for (let j = 0; j < 12; j++) {
    let a = (j * pi) / 6,
      b = J(wheel);
    b.rotation.z = a;
    Q(b, ink, 0, 1.41, 0, 0.47, 1.28, 0.15, 0.24);
    Q(b, colors[j % 3], 0, 1.76, -0.11, 0.26, 0.37, 0.06, 0.24);
    bulb(b, cream, 0, 2.04, -0.1, 0.13);
  }
  D(boss, ink, 0, 0, -0.17, 2.43, 2.43, 0.42);
  const face = J(boss),
    targets = names.map((name, k) => {
      let b = J(boss);
      mark(b, k, 0, 0.22, -0.45, 1.31);
      sign(b, name.toUpperCase(), 0, -0.67, -0.54, 1.71, 0.49);
      return b;
    });
  for (let side of [-1, 1])
    R(face, pink, side * 0.4, 0.16, -0.43, 0.55, 0.16, 0.1, side * 0.4);
  sign(face, "LIFT FEET", 0, -0.38, -0.46, 1.71, 0.46);
  const sweep = roller(yard, pink);
  moves.push((g, t) => {
    boss.setEnabled(g.fight);
    wheel.rotation.z = t * 0.55 + g.clock * 1.2;
    boss.position.y = 5.8 + 0.1 * sin(t * 3);
    face.setEnabled(!g.open);
    targets.forEach((o, k) => o.setEnabled(g.open && g.target === k));
    sweep.setEnabled(g.sweep > 0);
    sweep.position.x = g.sweep - 100;
  });
  const arch = group(114);
  house(115, 5.8, cyan, "");
  bunting(group(114, 0, 3), 6.1);
  for (let side of [-1, 1]) {
    Q(arch, 0x16676a, side * 2, 1.5, 1, 0.55, 3, 1);
    const door = J(arch, side, 0, 1.25);
    Q(door, ink, 0, 1.46, 0, 1.96, 2.92, 0.23);
    for (let j = 0; j < 11; j++)
      Q(door, colors[j % 3], 0, 0.15 + j * 0.25, -0.14, 1.92, 0.16, 0.04);
    neighbour(arch, side * 3, 0, 1.5, side + 1, true);
    moves.push(
      (g) =>
        (door.position.x +=
          (side * (g.a.locked === 3 ? 3.15 : 1) - door.position.x) * 0.16),
    );
  }
  for (let j = 0; j <= 22; j++) {
    let a = (j * pi) / 22;
    Q(arch, colors[j % 3], 2 * cos(a), 3 + 2 * sin(a), 1, 0.66, 0.36, 0.8, a);
  }
  sign(arch, "REHEARSAL YARD", 0, 3.43, 0.48, 3.7, 0.8);
  for (let n = 0; n < 40; n++) {
    const p = J(arch);
    Q(p, colors[n % 3], 0, 0, 0, 0.12, 0.21, 0.04);
    moves.push((g, t) => {
      p.setEnabled(g.a.locked === 3);
      p.position.set(
        3 * sin(n * 3.7) + 0.28 * sin(t + n),
        5.7 - ((t * 1.5 + n * 0.71) % 5.7),
        -0.45,
      );
      p.rotation.z = t * 3 + n;
    });
  }
}
