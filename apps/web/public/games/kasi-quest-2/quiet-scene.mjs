import { bands, volume, ledges, spots } from "./quiet.mjs";
import { ink, gold, pink, cream, cyan } from "./models.mjs";
const pi = Math.PI,
  sin = Math.sin,
  teal = 0x116670,
  plum = 0x553878,
  red = 0xb63c40,
  copper = 0xca702f;
export function quietSet({
  s,
  group,
  house,
  neighbour,
  sign,
  moves,
  bulb,
  ring,
  horn,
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
  function meter(parent, i, x, y, z) {
    const m = J(parent, x, y, z);
    R(m, ink, 0, 0, 0, 1.67, 0.88, 0.13);
    for (let j = 0; j < 3; j++)
      Q(
        m,
        j < volume[i] ? gold : 0x5c5471,
        (j - 1) * 0.42,
        -0.12 + 0.071 * j,
        -0.09,
        0.29,
        0.24 + 0.142 * j,
        0.045,
      );
    return m;
  }
  function player(o, i, x, y, z, perform) {
    const p = s.person(o, x, y, z, i),
      b = J(p.root, 0, 1, -0.45);
    if (i === 0) {
      const h = horn(b, 0, 0, 0);
      h.rotation.z = 0.13;
    }
    if (i === 1) {
      R(b, red, 0, 0, 0, 1.38, 0.35, 0.38);
      for (let j = -5; j <= 5; j++) {
        Q(b, cream, j * 0.107, 0.02, -0.21, 0.099, 0.2, 0.04);
        if (j % 3 !== 0)
          Q(b, ink, j * 0.107 + 0.045, 0.066, -0.24, 0.054, 0.11, 0.03);
      }
    }
    if (i === 2) {
      T(b, copper, 0, -0.15, 0, 0.63, 0.67, 0.63);
      for (let h of [0.18, -0.47]) T(b, cream, 0, h, 0, 0.69, 0.08, 0.69);
      for (let j = -2; j <= 2; j++)
        Q(
          b,
          teal,
          j * 0.114,
          -0.15,
          -0.31,
          0.065,
          0.43,
          0.04,
          j % 2 ? 0.16 : -0.16,
        );
    }
    moves.push((g, t) => {
      const playing = perform(g);
      p.animate(
        t,
        playing ? "dance" : "point",
        Math.sign(g.x - x - o.position.x),
      );
      b.position.y =
        (playing ? 1.1 : 0.78) + 0.05 * sin(playing ? t * 9 : t * 2);
      b.rotation.z = playing ? 0.09 * sin(t * 7) : -0.2;
    });
  }
  function lights(o, y) {
    for (let j = -10; j <= 10; j++) {
      const h = y + j * j * 0.009;
      Q(o, ink, j * 0.48, h, 0, 0.51, 0.032, 0.035, 0.037 * j);
      bulb(o, [gold, cyan, pink][(j + 12) % 3], j * 0.48, h - 0.105, 0, 0.095);
    }
  }
  for (let i = 0; i < 3; i++) {
    const x = i * 30,
      y = ledges[i],
      color = [red, teal, plum][i];
    house(x + 1, 4.5, color, ["HORN LANE", "IVORY ROW", "DRUM COURT"][i]);
    house(x + 18, 3.45, teal, "");
    house(x + 25, 6 + y, color, "");
    const o = group(x);
    neighbour(o, 4, 0, 1.5, i);
    lights(group(x + 8, 0, 4), 5.7);
    sign(o, bands[i].toUpperCase() + "   →", 6, 3.95, 1.7, 3.35, 0.71);
    // Each balcony projects out from the music rooms and is braced to the pavement.
    const b = J(o, 24, y, 2.8);
    Q(b, ink, 0, -0.21, 0, 5.12, 0.42, 4.1);
    for (let side of [-1, 1]) {
      Q(b, color, side * 1.92, -y / 2, -1.65, 0.24, y, 0.28);
      Q(b, copper, side * 1.68, -0.55, -1.65, 0.14, 1.26, 0.17, -side * 0.72);
      Q(b, gold, side * 2.42, 1.56, 0, 0.14, 3.14, 0.2);
    }
    P(b, "fascia.webp", 0, -0.2, -2.07, 5, 0.38);
    Q(b, color, 0, 3.19, 0, 5.13, 0.23, 3.8);
    sign(b, bands[i].toUpperCase(), -1.06, 3.35, -1.97, 2.9, 0.67);
    const booth = J(b, 1.66, 0.32, 0);
    Q(booth, ink, 0, -0.16, 0, 4.96, 0.32, 2.35);
    Q(booth, color, 1.68, -y / 2 - 0.32, 0, 0.24, y, 0.28);
    Q(booth, color, 0, 2.98, 0, 4.96, 0.14, 2.35);
    player(booth, i, 0, 0, 0.26, (g) => g.a.heard > i || g.shutter(i) > 0.54);
    const m = meter(booth, i, 0, 2.46, -1.24);
    for (let side of [-1, 1]) {
      const shutter = J(booth, side * 0.7, 1.52, -0.92);
      Q(shutter, ink, 0, 0, 0, 1.41, 2.94, 0.19);
      for (let j = 0; j < 14; j++)
        Q(
          shutter,
          j % 5 ? color : copper,
          0,
          j * 0.2 - 1.31,
          -0.14,
          1.31,
          0.17,
          0.12,
          0.0,
          0,
          -0.22,
        );
      Q(shutter, gold, side * -0.58, 0, -0.23, 0.055, 2.78, 0.06);
      moves.push((g) => {
        const v = g.a.heard > i ? 1 : g.shutter(i);
        shutter.position.x = side * (0.7 + v * 1.05);
        m.setEnabled(g.a.heard > i);
      });
    }
  }
  const stage = group(100);
  house(94, 6.6, plum, "");
  house(100, 7.1, teal, "");
  house(106, 6.6, red, "");
  lights(group(100, 0, 3.9), 7.6);
  const vote = J(stage),
    duel = J(stage);
  for (let i = 0; i < 3; i++) {
    const x = spots[i] - 100;
    Q(stage, ink, x, 3.57, 3, 4.35, 0.4, 2.7);
    for (let side of [-1, 1])
      Q(stage, teal, x + side * 2, 1.7, 3, 0.19, 3.4, 0.21);
    P(stage, "fascia.webp", x, 3.58, 1.62, 4.3, 0.4);
    player(
      stage,
      i,
      x,
      3.78,
      2.65,
      (g) => !g.a.selected || (g.fight && Math.abs(g.mic - spots[i]) < 1),
    );
    meter(vote, i, x, 6.55, 2);
    sign(vote, bands[i].toUpperCase(), x, 3.04, 1.57, 2.86, 0.68);
    Q(vote, gold, x, 0.025, 0, 3.08, 0.05, 2.04);
  }
  moves.push((g) => {
    vote.setEnabled(!g.a.selected);
    duel.setEnabled(g.fight);
  });
  // Woven mats and inset brass plates mark exactly where noise is generated.
  for (let i = 0; i < 18; i++) {
    const x = i - 8.5;
    Q(duel, teal, x, 0.028, 0, 1, 0.056, 2.15);
    for (let z of [-0.9, 0.9]) Q(duel, cream, x, 0.063, z, 0.83, 0.008, 0.05);
  }
  const plateSets = [J(duel), J(duel)];
  for (let k = 0; k < 2; k++)
    for (let x of k ? [-1, 1] : [0]) {
      const plate = J(plateSets[k], x, 0.084, 0);
      Q(plate, ink, 0, 0, 0, 1.46, 0.07, 2.2);
      for (let j = -2; j <= 2; j++)
        Q(plate, gold, j * 0.28, 0.045, 0, 0.15, 0.02, 2.16);
      sign(plate, "JUMP", 0, -0.48, -1.16, 1.7, 0.58);
    }
  const bell = J(duel),
    mic = J(duel);
  sign(bell, "RING", 0, 3, 1.36, 2.35, 0.61);
  sign(mic, "SOLO", 0, 3, 1.36, 2.35, 0.61);
  const chime = J(bell, 0, 1.96, 1.39);
  A(chime, gold, 0, -0.28, 0, 0.74, 0.83, 0.74);
  T(chime, copper, 0, -0.62, 0, 1, 0.13, 1);
  A(chime, cream, 0, -0.78, 0, 0.29, 0.29, 0.29);
  Q(bell, ink, 0, 2.31, 1.39, 0.08, 0.9, 0.08);
  T(mic, ink, 0, 0.76, 1.3, 0.09, 1.53, 0.09);
  A(mic, cream, 0, 1.58, 1.3, 0.45, 0.52, 0.45);
  T(mic, copper, 0, 1.54, 1.3, 0.47, 0.095, 0.47);
  moves.push((g, t) => {
    bell.position.x = g.bell - 100;
    mic.position.x = g.mic - 100;
    chime.rotation.z = g.lure ? 0.48 * sin(t * 10) : 0;
    plateSets.forEach((o, k) => o.setEnabled(k === g.a.round));
  });
  // Hush Hound has hinged speaker ears, a pulsing woofer, jointed paws and a wagging cable tail.
  const dog = J(stage),
    body = J(dog, 0, 0.68, 0),
    head = J(body, 0.57, 0.57, 0),
    tail = J(body, -0.64, 0.1, 0);
  R(body, plum, 0, 0, 0, 1.5, 0.88, 0.87);
  R(body, copper, 0.48, 0, 0, 0.16, 0.99, 0.92);
  R(head, ink, 0, 0, 0, 1.19, 0.94, 1.04);
  R(head, teal, 0.17, 0.02, -0.48, 0.89, 0.52, 0.14);
  R(head, cream, 0.5, -0.27, -0.25, 0.54, 0.37, 0.74);
  A(head, ink, 0.74, -0.19, -0.32, 0.2, 0.18, 0.38);
  for (let x of [-0.05, 0.34])
    R(head, gold, x, 0.055, -0.59, 0.12, 0.24, 0.045);
  R(head, pink, 0.48, -0.45, -0.44, 0.16, 0.17, 0.09);
  for (let x of [-0.05, 0.34])
    A(head, cream, x - 0.02, 0.11, -0.62, 0.055, 0.064, 0.025);
  const ears = [],
    legs = [];
  for (let side of [-1, 1]) {
    const ear = J(head, side === 1 ? 0.16 : -0.28, 0.36, side * 0.38);
    ears.push(ear);
    R(ear, pink, 0, 0.26, 0, 0.36, 0.71, 0.24);
    R(ear, ink, 0, 0.28, -0.12, 0.2, 0.45, 0.04);
    D(body, ink, -0.08, 0, side * 0.46, 0.76, 0.76, 0.12);
    D(body, gold, -0.08, 0, side * 0.54, 0.57, 0.57, 0.05);
    D(body, ink, -0.08, 0, side * 0.59, 0.43, 0.43, 0.04);
    for (let x of [-0.43, 0.42]) {
      let leg = J(body, x, -0.19, side * 0.29);
      legs.push(leg);
      R(leg, ink, 0, -0.19, 0, 0.21, 0.41, 0.23);
      R(leg, gold, 0.07, -0.39, 0, 0.33, 0.18, 0.29);
    }
  }
  const cone = J(body, -0.08, 0, -0.63);
  D(cone, cyan, 0, 0, 0, 0.22, 0.22, 0.05);
  R(tail, ink, -0.25, 0.16, 0, 0.68, 0.12, 0.12, -0.57);
  bulb(tail, cyan, -0.51, 0.32, 0, 0.18);
  S(dog, 0, 0.065, 0, 1.91, 0.82);
  const alarm = J(dog, 0, 2.45, 0);
  sign(alarm, "TOO LOUD", 0, 0, 0, 2.5, 0.58, "#ff9381");
  moves.push((g, t) => {
    dog.setEnabled(g.a.selected);
    dog.position.set(g.dog - 100, 0, 0.74);
    const rest = g.a.round === 2,
      target = g.alert ? g.noise : g.lure ? g.bell : g.mic,
      run = !rest && Math.abs(g.dog - target) > 0.1;
    // Keep the expressive visor and speaker cone facing the side camera on both crossings.
    body.scaling.x = (run ? target < g.dog : g.x < g.dog) ? -1 : 1;
    body.position.y =
      (rest ? 0.43 : 0.68) + (run ? 0.1 : 0.027) * sin(t * (run ? 16 : 4));
    head.rotation.z = rest ? -0.41 : 0.11 * sin(t * 4);
    tail.rotation.z = 0.42 * sin(t * (run ? 14 : 6));
    ears.forEach(
      (e, j) => (e.rotation.z = (rest ? 1.28 : 0.22) + 0.18 * sin(t * 6 + j)),
    );
    legs.forEach(
      (l, j) =>
        (l.rotation.z = rest
          ? 1.26
          : run
            ? 0.74 * sin(t * 13 + (j === 0 || j === 3 ? pi : 0))
            : 0),
    );
    cone.scaling.setAll(1 + 0.3 * sin(t * 12));
    alarm.setEnabled(g.alert > 0);
  });
  const lift = group(115);
  house(115, 6, teal, "");
  neighbour(lift, -3, 0, 1.52, 1);
  Q(lift, ink, 0, 2, 2, 4, 4, 0.4);
  sign(lift, "BACKSTAGE ↑", 0, 4.15, 1.58, 4.18, 0.75);
  for (let side of [-1, 1]) {
    const door = J(lift, side, 1.92, 1.63);
    Q(door, plum, 0, 0, 0, 1.99, 3.84, 0.16);
    for (let j = -3; j <= 3; j++)
      Q(
        door,
        j % 2 ? gold : pink,
        0,
        j * 0.44,
        -0.11,
        1.85,
        0.14,
        0.035,
        side * 0.18,
      );
    moves.push(
      (g) =>
        (door.position.x +=
          (side * (g.a.round === 2 ? 2.88 : 1) - door.position.x) * 0.18),
    );
  }
}
