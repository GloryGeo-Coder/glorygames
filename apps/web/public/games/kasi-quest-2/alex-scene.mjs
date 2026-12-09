import { voicesSet } from "./voices-scene.mjs";
import { voiceNotes } from "./voices.mjs";
import { quietSet } from "./quiet-scene.mjs";
import { quietNotes } from "./quiet.mjs";
import { paintSet } from "./paint-scene.mjs";
import { paintNotes } from "./paint.mjs";
import { alleySet } from "./alley-scene.mjs";
import { coins } from "./alley.mjs";
import { festivalStage } from "./festival-stage.mjs";
import { jacarandas } from "./street.mjs";
import { ink, gold, pink, cream, cyan } from "./models.mjs";
import { symbols, notes, base, balcony, bellX } from "./alex.mjs";
const B = globalThis.BABYLON,
  pi = Math.PI,
  blue = 0x1b4897,
  coral = 0xd55238,
  teal = 0x087977,
  brass = 0xe79225;
export function alexScene(canvas, existing, run) {
  const { engine, scene, sky, cam, s, sign, root, hero } = festivalStage(
    canvas,
    existing,
    true,
    "alex-vista.webp",
  );
  const {
    joint: J,
    box: Q,
    round: R,
    disc: D,
    ball: A,
    tube: T,
    panel: P,
    glow: G,
    shadow: S,
  } = s;
  const ticks = [],
    moves = [],
    groups = [],
    sin = Math.sin;
  function group(x, y = 0, z = 0) {
    const o = J(root, x, y, z);
    groups.push(o);
    return o;
  }
  function bulb(o, c, x, y, z, r = 0.11) {
    A(o, c, x, y, z, r, r, r);
    G(o, c, x, y, z - 0.08, r * 3.9, r * 3.9);
  }
  function ring(o, c, r, w = 0.06) {
    for (let n = 0; n < 32; n++) {
      let a = (n * pi) / 16;
      Q(o, c, r * Math.cos(a), r * sin(a), 0, w, r * 0.21, w, a);
    }
  }
  function symbol(o, k, x, y, z) {
    const b = J(o, x, y, z);
    D(b, ink, 0, 0, 0, 0.96, 0.96, 0.12);
    ring(b, gold, 0.47);
    if (!k) {
      D(b, gold, 0, 0, -0.09, 0.37, 0.37, 0.045);
      for (let n = 0; n < 8; n++) {
        let a = (n * pi) / 4;
        Q(
          b,
          cream,
          0.3 * Math.cos(a),
          0.3 * sin(a),
          -0.11,
          0.13,
          0.044,
          0.04,
          a,
        );
      }
    }
    if (k === 1) {
      D(b, cream, 0, 0, -0.09, 0.61, 0.61, 0.04);
      D(b, ink, 0.13, 0.08, -0.124, 0.52, 0.52, 0.016);
    }
    if (k === 2)
      for (let n = 0; n < 5; n++) {
        let a = (n * 2 * pi) / 5;
        Q(
          b,
          gold,
          -0.13 * sin(a),
          0.13 * Math.cos(a),
          -0.1,
          0.2,
          0.43,
          0.04,
          a,
        );
      }
  }
  function horn(o, x, y, z) {
    const b = J(o, x, y, z);
    T(b, brass, 0, 0, 0, 0.09, 0.81, 0.09, pi / 2);
    for (let h = 0; h < 8; h++)
      T(
        b,
        gold,
        0.38 + h * 0.038,
        0,
        0,
        0.12 + h * h * 0.008,
        0.052,
        0.12 + h * h * 0.008,
        pi / 2,
      );
    T(b, 0x703a19, 0.68, 0, 0, 0.41, 0.025, 0.41, pi / 2);
    for (let h = -1; h <= 1; h++)
      T(b, cream, h * 0.095, 0.03, 0, 0.05, 0.26, 0.05);
    R(b, brass, 0.16, -0.14, 0, 0.48, 0.11, 0.1);
    return b;
  }
  function neighbour(o, x, y, z, n, band = false) {
    const a = s.person(o, x, y, z, n);
    S(o, x, y + 0.01, z, 1, 0.52);
    const h = band ? horn(a.root, 0.34, 1.32, -0.26) : null;
    moves.push((g, t) => {
      if (!o.isEnabled()) return;
      a.animate(
        t,
        g.won || g.x > x + o.position.x ? "dance" : "point",
        Math.sign(g.x - o.position.x - x),
      );
      if (h) h.rotation.z = 0.17 + 0.1 * sin(t * 5);
    });
  }
  const tree = jacarandas(s, root, ticks);
  // Keep the neighbourhood on solid terraces even when the camera drops into a gap.
  // All scenery stays behind the playable lane. The lower street is recessed so
  // the gaps between playable platforms are still easy to see.
  for (let x = -12; x <= 140; x += 8) {
    const bank = group(x, -3.35, 7);
    Q(bank, 0x493144, 0, -18, 0, 8, 36, 8);
    P(bank, "brick.webp", 0, -2.25, -4.015, 8, 4.5);
    Q(bank, 0x683d35, 0, -0.08, -4.03, 8, 0.16, 0.17);
    for (let k = -3; k <= 3; k += 2)
      P(bank, "garden.webp", k, 0.18, -4.13, 2.16, 1.27);
  }
  for (const x of [-3, 15, 33, 58, 80, 95, 120]) {
    tree(x, 3.8, 6.3, 1);
    const bed = group(x, 0, 4.18);
    Q(bed, 0x634032, 0, -1.8, 0, 3.3, 3.62, 1.86);
    P(bed, "brick.webp", 0, -1.76, -0.942, 3.3, 3.53);
    for (let k of [-0.82, 0.82]) P(bed, "garden.webp", k, 0.08, -1, 1.87, 1.36);
  }
  function house(x, h, c, name) {
    const o = group(x, -0.25, 6.7);
    // Footing intersects the hill, with a shaded doorstep and planted retaining wall.
    Q(o, 0x764438, 0, -1.72, 0, 6.24, 3.46, 5.78);
    P(o, "brick.webp", 0, -1.68, -2.902, 6.24, 3.38);
    for (const side of [-1, 1])
      P(
        o,
        "brick.webp",
        side * 3.125,
        -1.71,
        0,
        5.78,
        3.4,
        0,
        0,
        (-side * pi) / 2,
      );
    Q(o, 0xb07850, 0, -0.08, -2.88, 6.29, 0.19, 0.2);
    Q(o, 0x442938, 0, 0.015, -1.62, 5.88, 0.028, 0.27);
    for (let j = -2; j <= 2; j++)
      P(o, "garden.webp", j * 1.24, -0.18, -3.01, 1.48, 1.09);
    Q(o, c, 0, h / 2, 0, 5.85, h, 3);
    P(o, "brick.webp", 0, h / 2, -1.51, 5.82, h);
    for (const side of [-1, 1]) {
      Q(o, blue, side * 2.71, h / 2, -1.56, 0.42, h, 0.14);
      Q(o, cream, side * 1.34, 1.35, -1.59, 1.76, 2, 0.09);
      Q(o, 0x39284d, side * 1.34, 1.35, -1.66, 1.58, 1.84, 0.05);
      for (let n = 0; n < 6; n++)
        Q(
          o,
          0xffc16d,
          side * 1.34 + ((n % 3) - 1) * 0.49,
          1.04 + Math.floor(n / 3) * 0.69,
          -1.71,
          0.4,
          0.55,
          0.04,
        );
    }
    for (let n = 0; n < 27; n++)
      Q(
        o,
        n % 2 ? 0x924349 : 0xaa5350,
        n * 0.23 - 3,
        h,
        0,
        0.23,
        0.12,
        3.62,
        0,
        -0.11,
      );
    for (let n = 0; n < 13; n++)
      Q(
        o,
        n % 2 ? c : cream,
        (n - 6) * 0.47,
        h - 0.48,
        -1.98,
        0.47,
        0.14,
        1.32,
        0,
        -0.34,
      );
    if (name) sign(o, name, 0, h - 0.02, -2.06, 3.26, 0.65);
    for (let n = 0; n < 4; n++)
      P(o, "garden.webp", n * 1.52 - 2.22, 0.22, -2.16, 1.98, 1.2);
  }
  if (run.voices || run.quiet || run.paint || run.alley)
    (run.voices
      ? voicesSet
      : run.quiet
        ? quietSet
        : run.paint
          ? paintSet
          : alleySet)({
      horn,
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
    });
  else {
    for (let i = 0; i < 3; i++) {
      const x = i * 32,
        c = [coral, teal, blue][i];
      house(x - 4, 4.1, c, ["ALEX", "RECORDS", "BRASS"][i]);
      house(x + 9, 3.15, c, ["BARBER", "BAKERY", "STUDIO"][i]);
      house(x + 15, 4.3, blue, "REHEARSAL");
      const o = group(x, 0, 3.4);
      Q(o, ink, 1.5, 0.28, 0, 5, 0.56, 1.72);
      P(o, "fascia.webp", 1.5, 0.29, -0.88, 5, 0.53);
      neighbour(o, 0.2, 0.56, 0, 1, true);
      neighbour(o, 3.35, 0.56, 0, 3);
      for (let n = 0; n < 2; n++) {
        Q(o, 0x653639, n * 4.68 - 0.84, 2.18, 0.1, 0.15, 4.4, 0.19);
        T(o, brass, n * 4.68 - 0.84, 1.12, -0.9, 0.09, 1.2, 0.09);
      }
      Q(o, brass, 1.5, 1.67, -0.91, 4.78, 0.05, 0.06);
      for (let n = 0; n < 17; n++)
        Q(o, brass, n * 0.28 - 0.74, 1.08, -0.92, 0.033, 1.12, 0.035);
      Q(o, teal, 1.5, 4.35, 0, 5.28, 0.17, 2.65);
      for (let n = 0; n < 17; n++) {
        let a = n * 0.32 - 1,
          y = 4.1 - 0.38 * sin((n * pi) / 16);
        Q(
          o,
          ink,
          a,
          y,
          -1.24,
          0.34,
          0.026,
          0.03,
          -0.23 * Math.cos((n * pi) / 16),
        );
        if (!(n % 2)) bulb(o, gold, a, y - 0.08, -1.24);
      }
      sign(
        o,
        ["ALEX  •  01", "BLUE LANE  •  02", "HORN ROW  •  03"][i],
        1.5,
        4.39,
        -1.36,
        3.36,
        0.57,
      );
      const barber = group(x + 6.6, 1.94, 3.8);
      Q(barber, ink, 0, 1.15, 0.94, 0.08, 0.09, 1.9);
      for (let n = 0; n < 13; n++)
        T(
          barber,
          [cream, coral, blue][n % 3],
          0,
          n * 0.08,
          0,
          0.25,
          0.09,
          0.25,
        );
      for (let y of [-0.08, 1.03]) A(barber, brass, 0, y, 0, 0.34, 0.22, 0.34);
      ticks.push((t) => (barber.rotation.z = 0.09 * sin(t * 2)));
      const bot = group(x + 7),
        shell = J(bot);
      R(bot, ink, 0, 0, 0, 1, 0.75, 0.77);
      R(bot, pink, 0, 0.28, 0, 1.02, 0.29, 0.8);
      for (let d of [-1, 1]) {
        Q(bot, gold, d * 0.19, 0.04, -0.41, 0.2, 0.075, 0.03, d * 0.38);
        D(bot, brass, d * 0.38, -0.29, 0, 0.4, 0.4, 0.5);
        T(bot, cyan, d * 0.57, 0.15, 0, 0.1, 0.39, 0.1, -d * 0.6);
      }
      ring(shell, cyan, 0.8);
      Q(shell, cyan, 0, 0, -0.46, 0.93, 0.12, 0.06);
      const danger = group(x + 17.95),
        blade = J(danger),
        warn = J(danger);
      Q(danger, ink, 0, 0.03, 0, 1.05, 0.09, 1.3);
      for (let n = 0; n < 5; n++)
        Q(blade, n % 2 ? ink : pink, 0, 0.1 + n * 0.19, 0, 0.95, 0.18, 0.82);
      Q(warn, gold, 0, 0.12, 0, 1, 0.1, 1);
      const barrier = group(x + 31);
      Q(barrier, blue, 0, 1.72, 0.34, 0.21, 3.44, 1.42);
      for (let n = 0; n < 7; n++)
        Q(barrier, gold, 0, 0.28 + n * 0.46, -0.41, 0.23, 0.17, 0.08);
      sign(barrier, "REPLY", 0, 3.41, 0, 1.76, 0.46);
      moves.push((g) => {
        const b = g.bot(i),
          h = g.gate(i);
        bot.setEnabled(!(g.a.bots & (1 << i)));
        bot.position.set(b.x, b.y, 0);
        bot.rotation.z = 0.14 * sin(g.clock * 5);
        shell.setEnabled(b.closed);
        blade.scaling.y = h.up ? h.h : 0.04;
        warn.setEnabled(h.warn);
        barrier.setEnabled(g.a.answered <= i);
      });
    }
    for (let i = 0; i < 4; i++) {
      const mic = group(i * 32 + 2, 0, 0.58);
      T(mic, ink, 0, 0.66, 0, 0.08, 1.32, 0.08);
      R(mic, blue, 0, 0.86, 0, 0.54, 0.52, 0.34);
      D(mic, cyan, 0, 0.86, -0.2, 0.31, 0.31, 0.06);
      A(mic, ink, 0, 1.44, 0, 0.31, 0.41, 0.31);
      bulb(mic, cyan, 0, 1.62, -0.11);
      sign(mic, i === 3 ? "START" : "CALL", 0, 2.12, 0, 1.17, 0.41, "#85fff5");
    }
    // The slats open in pairs. Shape, text and the horn all identify the same answer.
    for (let i = 0; i <= 3; i++)
      for (let k = 0; k < 3; k++) {
        const boss = i === 3,
          x = boss ? balcony(k) : bellX(i, k),
          o = group(x, 0, 2.6),
          y = boss ? [1.45, 2.65, 1.85][k] : 0.02;
        Q(o, blue, 0, 2.18, 1, 3.68, 5.21, 1.12);
        P(o, "brick.webp", 0, 2.17, 0.42, 3.45, 5.17);
        const top = Math.max(4.78, y + 2.97);
        if (top > 4.78) {
          Q(o, blue, 0, (top + 4.75) / 2, 1, 3.68, top - 4.75, 1.12);
          P(o, "brick.webp", 0, (top + 4.75) / 2, 0.42, 3.45, top - 4.75);
        }
        for (let n = 0; n < 18; n++)
          Q(
            o,
            n % 2 ? 0x84424b : 0xa75949,
            n * 0.21 - 1.78,
            top,
            0.56,
            0.22,
            0.14,
            2.1,
            0,
            -0.17,
          );
        Q(o, cream, 0, top - 0.26, -0.33, 3.66, 0.11, 0.08);
        for (const d of [-1, 1]) {
          Q(o, teal, d * 1.72, top / 2, 0.28, 0.17, top, 0.12);
          Q(o, brass, d * 1.72, top - 0.51, 0.13, 0.21, 0.13, 0.19);
          P(o, "garden.webp", d * 1.54, 0.17, -0.15, 0.91, 0.82);
          T(o, coral, d * 1.46, y + 0.33, -0.52, 0.38, 0.41, 0.38);
          P(o, "flowers.webp", d * 1.46, y + 0.68, -0.57, 0.88, 0.6);
        }
        if (!boss) {
          Q(o, teal, 0, 3.19, -0.24, 2.93, 0.14, 0.82);
          for (let b = -4; b <= 4; b++)
            bulb(o, gold, b * 0.32, 3.01, -0.61, 0.065);
          P(o, "fascia.webp", 0, 3.92, -0.04, 2.92, 0.57);
        }
        Q(o, ink, 0, y + 1.45, 0, 2.88, 2.83, 0.24);
        Q(o, 0xffb454, 0, y + 1.45, -0.14, 2.62, 2.54, 0.04);
        for (let a = -1; a <= 1; a++)
          Q(o, ink, a * 0.68, y + 1.45, -0.19, 0.065, 2.58, 0.05);
        const light = J(o, 0, y + 1.54, -0.28);
        G(light, gold, 0, 0, 0, 4.2, 4.6);
        const doors = [-1, 1].map((d) => {
          const b = J(o, 0, y + 1.45, -0.35);
          Q(b, blue, 0, 0, 0, 1.32, 2.53, 0.12);
          for (let n = 0; n < 12; n++)
            Q(b, 0x3472ab, 0, n * 0.19 - 1.05, -0.08, 1.18, 0.13, 0.08);
          return b;
        });
        symbol(o, k, 0, y + 1.63, -0.53);
        sign(o, symbols[k], 0, y + 0.76, -0.52, 1.7, 0.46);
        const pad = group(x, y, 0),
          on = J(pad);
        Q(pad, ink, 0, 0.035, 0, 2.3, 0.09, 1.95);
        Q(on, gold, 0, 0.093, 0, 2.29, 0.04, 1.95);
        G(on, gold, 0, 0.17, -0.91, 3, 0.66);
        sign(pad, symbols[k], 0, -0.25, -1.19, 1.64, 0.44, "#ffefac");
        for (const d of [-1, 1])
          Q(on, gold, d * 0.15, 2.48, -0.63, 0.45, 0.1, 0.07, d * 0.6);
        moves.push((g, t) => {
          const active = boss
            ? g.timed && g.target === k
            : g.a.answered === i && g.activeWindow === k;
          const open = active || (boss ? g.a.round === 2 : g.a.answered > i);
          light.setEnabled(open);
          on.setEnabled(active);
          on.position.y = 0;
          doors.forEach(
            (d, n) =>
              (d.position.x +=
                ((n ? 1 : -1) * (open ? 1.65 : 0.66) - d.position.x) * 0.24),
          );
        });
      }
  }
  run.platforms.forEach(([l, r, y, type], n) => {
    const o = group((l + r) / 2, y),
      w = r - l,
      road = !type && y === 0;
    Q(o, ink, 0, road ? -18 : -0.22, 0, w, road ? 36 : 0.44, 2.2);
    for (let a = 0, N = Math.ceil(w / 3.8); a < N; a++) {
      let v = w / N,
        x = (a + 0.5) * v - w / 2;
      P(o, "wood.webp", x, 0.003, 0, v, 2.2, pi / 2);
      if (road) {
        P(o, "brick.webp", x, -2, -1.11, v, 3.98);
        P(o, "fascia.webp", x, -0.6, -1.14, v, 1.1);
        P(o, "garden.webp", x, -1.76, -1.28, v + 0.12, 1.48);
        if (a % 2 === 0) P(o, "flowers.webp", x, -1.26, -1.35, 1.8, 1.2);
      } else Q(o, blue, x, -0.24, -1.11, v, 0.32, 0.05);
      Q(o, brass, x, -0.065, -1.14, v - 0.015, 0.13, 0.06);
      for (let d of [-1, 1])
        D(o, cream, x + d * (v / 2 - 0.14), -0.13, -1.185, 0.065, 0.065, 0.02);
    }
    if (type === "lift")
      moves.push((g) => {
        let a = g.surface(n);
        o.position.set((a.l + a.r) / 2, a.y, 0);
      });
  });
  (run.voices
    ? voiceNotes
    : run.quiet
      ? quietNotes
      : run.paint
        ? paintNotes
        : run.alley
          ? coins
          : notes
  ).forEach(([x, y], n) => {
    const o = group(x, y, -0.35);
    D(o, brass, 0, 0, 0, 0.58, 0.58, 0.15);
    ring(o, gold, 0.3, 0.065);
    D(o, cream, -0.065, -0.08, -0.13, 0.17, 0.14, 0.035);
    Q(o, cream, 0.01, 0.04, -0.13, 0.045, 0.27, 0.025);
    Q(o, cream, 0.065, 0.15, -0.13, 0.13, 0.05, 0.03);
    G(o, gold, 0, 0, -0.18, 1.4, 1.4);
    moves.push((g, t) => {
      o.setEnabled(!(g.a.notes & (1 << n)));
      o.rotation.y = 0.65 * sin(t * 2 + n);
      o.position.y = y + 0.08 * sin(t * 3 + n);
    });
  });
  let snapTick = () => {};
  if (!run.voices && !run.quiet && !run.alley && !run.paint) {
    const boss = group(base + 10, 5.36, 1),
      arms = [];
    R(boss, ink, 0, 0, 0, 2.55, 1.57, 1.1);
    R(boss, blue, 0, 0.38, 0, 2.73, 0.69, 1.17);
    sign(boss, "SHUTTER SNAP", 0, 0.98, 0, 2.64, 0.51);
    for (let d of [-1, 1]) {
      Q(boss, pink, d * 0.48, 0.03, -0.62, 0.61, 0.14, 0.06, d * 0.31);
      const arm = J(boss, d * 1.23, 0, 0);
      arms.push(arm);
      T(arm, brass, d * 0.55, 0, 0, 0.25, 1.11, 0.25, pi / 2);
      D(arm, ink, d * 1.26, 0, 0, 0.88, 0.88, 0.52);
      D(arm, gold, d * 1.26, 0, -0.31, 0.59, 0.59, 0.11);
      for (let n = 0; n < 4; n++)
        Q(arm, blue, d * 1.26, n * 0.18 - 0.27, -0.4, 0.74, 0.1, 0.09);
    }
    for (let n = 0; n < 7; n++)
      Q(boss, cream, n * 0.15 - 0.45, -0.42, -0.59, 0.08, 0.19, 0.04);
    const ripple = J(root);
    ring(ripple, pink, 0.41, 0.1);
    G(ripple, pink, 0, 0, 0, 1.63, 1.25);
    const zee = group(base + 19, 0, 1.25);
    // Keep the band visible when the player stands at the duet microphone.
    Q(zee, ink, 0.6, 1.56, 0, 4.31, 0.28, 1.67);
    P(zee, "fascia.webp", 0.6, 1.56, -0.85, 4.3, 0.29);
    for (const x of [-1.45, 2.65]) T(zee, teal, x, 0.82, 0.4, 0.15, 1.64, 0.15);
    for (let n = 0; n < 15; n++)
      Q(zee, brass, -1.48 + n * 0.29, 2.08, -0.79, 0.027, 0.75, 0.028);
    Q(zee, brass, 0.6, 2.46, -0.79, 4.31, 0.045, 0.05);
    neighbour(zee, 0, 1.71, 0, 0, true);
    sign(zee, "ZEE", 0, 4.33, 0, 1.44, 0.48);
    neighbour(zee, 1.65, 1.71, 0.24, 3);
    house(base + 19, 4.4, teal, "");
    Q(zee, teal, 0.63, 4.99, 0, 4.59, 0.16, 1.4);
    for (let n = 0; n < 11; n++) bulb(zee, gold, n * 0.41 - 1.42, 4.78, -0.55);
    for (let d of [-1, 1])
      T(zee, brass, 0.63 + d * 2.14, 2.48, 0.42, 0.097, 4.96, 0.097);
    const flag = J(zee, -1.16, 0, 0.35);
    T(flag, gold, 0, 1.22, 0, 0.08, 2.44, 0.08);
    Q(flag, cyan, 0.38, 2.09, 0, 0.78, 0.49, 0.07);
    snapTick = (g, t) => {
      boss.position.y = (g.a.round === 2 ? 7.26 : 6.08) + 0.14 * sin(t * 3);
      boss.rotation.z = 0.07 * sin(t * 2);
      arms.forEach(
        (a, n) =>
          (a.rotation.z =
            (n ? 1 : -1) * (0.4 * sin(t * 4) + (g.timed ? -0.48 : 0.24))),
      );
      ripple.setEnabled(g.wave() > 0);
      ripple.position.set(g.wave(), 0.41, -0.47);
      flag.setEnabled(g.a.round === 2);
      flag.rotation.x = 0.09 * sin(t * 5);
    };
  }
  const halo = J(root);
  ring(halo, gold, 0.42, 0.047);
  halo.rotation.x = 1.23;
  const pulse = J(root);
  ring(pulse, cyan, 1, 0.035);
  ring(pulse, cream, 0.9, 0.015);
  const shadow = S(root, 0, 0, 0, 1.14, 0.55),
    petals = Array.from({ length: 32 }, () => {
      const o = J(root);
      s.gem(o, 0xff96cb, 0, 0, 0, 0.095, 0.052, 0.04);
      return o;
    });
  s.flush();
  let cx = 4,
    cy = 1.7;
  return {
    engine,
    scene,
    render(g, dt, reduced) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      const d = Math.min(devicePixelRatio, 1.6, 1750 / w);
      engine.setSize(Math.round(w * d), Math.round(h * d));
      const t = reduced ? 0 : g.clock,
        ratio = w / h,
        court =
          (g.voices && g.fight) || (g.quiet && g.street === 3 && g.a.round < 2),
        plaza = g.paint && g.a.tins === 3 && g.x < 109,
        width = Math.max(
          court ? 18 : plaza ? 17 : g.alley && g.a.vents === 3 ? 16 : 10,
          ratio *
            (g.voices || g.quiet
              ? 13
              : g.paint
                ? 13
                : g.alley
                  ? 10.6
                  : g.fight
                    ? 9.15
                    : 7.8),
        ),
        ease = dt >= 0.9 ? 1 : 1 - Math.exp(-dt * 10);
      cx +=
        ((court
          ? 100 + (g.x - 100) * 0.14
          : plaza
            ? 100 + (g.x - 100) * 0.33
            : g.alley && g.a.vents === 3
              ? 107 + (g.x - 107) * 0.39
              : g.x + 1.56 * g.face) -
          cx) *
        ease;
      cy +=
        (court
          ? 3.65 - cy
          : plaza
            ? 3.6 - cy
            : (g.voices || g.quiet || g.alley || g.paint
                ? 3.2
                : g.fight
                  ? 2.97
                  : 1.72) +
              Math.max(0, g.y - 1) *
                (g.voices || g.quiet || g.alley || g.paint ? 0.73 : 0.49) -
              cy) * ease;
      cam.position.set(cx, cy + 2.1, -12);
      cam.setTarget(new B.Vector3(cx, cy, 0));
      cam.fov = 2 * Math.atan(width / 24);
      sky.texture.uScale = Math.min(0.92, ratio * 0.42);
      sky.texture.uOffset =
        (1 - sky.texture.uScale) * (0.41 + (0.48 * cx) / 118);
      sky.texture.vScale = 1;
      sky.texture.vOffset = 0;
      for (const o of groups)
        o.setEnabled(
          Math.abs(o.position.x - cx) <
            width * (0.65 + Math.max(0, o.position.z) / 20) + 12,
        );
      for (const f of ticks) f(t);
      for (const f of moves) f(g, t);
      snapTick(g, t);
      pulse.setEnabled(g.pulseAge > 0);
      pulse.position.set(g.x, g.y + 0.91, -0.57);
      pulse.scaling.setAll(0.22 + (g.power - 0.22) * (1 - g.pulseAge / 0.34));
      halo.setEnabled(g.a.notes === 32767);
      halo.position.set(g.x, g.y + 2.36 + 0.05 * sin(t * 3), 0);
      hero.animate(g, g.t);
      const floor = g.platforms
        .map((_, n) => g.surface(n))
        .filter((a) => g.x >= a.l && g.x <= a.r && a.y <= g.y + 0.04)
        .sort((a, b) => b.y - a.y)[0];
      shadow.setEnabled(!!floor);
      if (floor) shadow.position.set(g.x, floor.y + 0.026, 0);
      petals.forEach((o, n) => {
        o.setEnabled(!reduced);
        o.position.set(
          cx + ((((n * 4.27 + t * 0.83 - cx * 0.6) % 22) + 22) % 22) - 11,
          8 - ((n * 2.41 + t * 0.44) % 10),
          1 + (n % 4),
        );
        o.rotation.z = t * 2 + n;
      });
      scene.render();
    },
  };
}
