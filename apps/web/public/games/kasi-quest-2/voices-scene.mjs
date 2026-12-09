import { heights } from "./voices.mjs";
import { ink, gold, pink, cream, cyan } from "./models.mjs";
const pi = Math.PI,
  sin = Math.sin,
  copper = 0xd36b36,
  teal = 0x08787c,
  plum = 0x743f77;
export function voicesSet({
  s,
  group,
  house,
  neighbour,
  sign,
  moves,
  bulb,
  ring,
}) {
  const { joint: J, box: Q, round: R, disc: D, ball: A, panel: P } = s;
  function mast(o, x, y, lit) {
    let b = J(o, x, y, 1.1);
    for (let d of [-1, 1])
      Q(b, copper, d * 0.31, 1.75, 0, 0.11, 3.65, 0.11, d * 0.155);
    for (let n = 0; n < 6; n++)
      Q(
        b,
        cream,
        0,
        0.32 + n * 0.49,
        0,
        1.04 - n * 0.14,
        0.075,
        0.09,
        n % 2 ? 0.45 : -0.45,
      );
    Q(b, ink, 0, 3.7, 0, 0.11, 1.4, 0.1);
    let beacon = J(b, 0, 4.35, 0);
    bulb(beacon, gold, 0, 0, 0, 0.34);
    let waves = J(beacon);
    ring(waves, cyan, 0.52);
    moves.push((g, t) => {
      waves.setEnabled(lit(g));
      waves.scaling.setAll(1.1 + 0.35 * sin(t * 4));
    });
  }
  function stream(x, y, dir, boss = false) {
    const o = group(x, y, 1.5);
    for (let j = 0; j < 18; j++) {
      let f = J(o);
      Q(f, j % 3 ? cream : cyan, 0, 0, 0, 0.54, 0.038, 0.04);
      Q(f, gold, 0.24, 0.055, 0, 0.2, 0.055, 0.04, -0.62);
      Q(f, gold, 0.24, -0.055, 0, 0.2, 0.055, 0.04, 0.62);
      moves.push((g, t) => {
        f.setEnabled(g.gust && (!boss || g.fight));
        let d = boss ? (g.call === 94 ? -1 : 1) : dir;
        f.rotation.y = d < 0 ? pi : 0;
        f.position.set(
          d * (((j * 3.17 + t * 6) % 11) - 5.5),
          (j % 4) + 0.21 * sin(t * 4 + j),
          0,
        );
      });
    }
  }
  for (let i = 0; i < 3; i++) {
    let x = i * 30,
      h = heights[i],
      color = [teal, copper, plum][i],
      dir = i === 1 ? 1 : -1;
    house(x + 1, 3.4, color, ["EAST FM", "THE CHOIR", "ROOF RADIO"][i]);
    house(x + 17, 2.9, plum, "");
    house(x + 25, h + 2, color, "");
    let o = group(x + 24, h, 0);
    for (let k of [-1, 1]) {
      Q(o, ink, k * 1.76, -h / 2, 0.7, 0.26, h, 0.32);
      Q(o, color, k * 1.44, -0.72, 0.55, 0.19, 1.6, 0.18, -k * 0.65);
    }
    P(o, "fascia.webp", 0, -0.21, -1.15, 4, 0.39);
    mast(o, 0, 0, (g) => g.a.masts > i);
    neighbour(o, 1.35, 0, 0.63, i, true);
    sign(o, "RELAY " + (i + 1), 0, 2.78, 0.61, 2.34, 0.53);
    let sock = group(x + 9, 0, 0.87);
    Q(sock, ink, 0, 2.36, 0, 0.1, 4.72, 0.1);
    let fabric = J(sock, 0, 4.65, 0);
    for (let j = 0; j < 7; j++) {
      let strip = J(fabric, dir * (0.14 + 0.25 * j), 0, 0);
      Q(strip, j % 2 ? cream : color, 0, 0, 0, 0.27, 0.62 - j * 0.052, 0.11);
      moves.push(
        (g, t) =>
          (strip.position.y =
            0.088 * sin(t * 7 - j * 0.7) - (g.gust ? 0 : j * 0.16)),
      );
    }
    stream(x + 14, 1, dir);
    // A cable and hangers carry the moving roof cradle.
    let rail = group(x + 12, 0, 1);
    Q(rail, ink, 0, 5.7, 0, 9, 0.13, 0.18);
    for (let d of [-1, 1]) Q(rail, copper, d * 4.4, 2.8, 0, 0.15, 5.8, 0.19);
    let sling = J(rail);
    for (let d of [-1, 1]) Q(sling, ink, d * 1.44, -0.5, 0, 0.085, 1, 0.1);
    moves.push((g) => {
      let a = g.surface(i * 5 + 3);
      sling.position.x = (a.l + a.r) / 2 - x - 12;
      sling.position.y = 5.7;
      sling.scaling.y = 5.7 - a.y;
    });
  }
  // Frame the ends of the terrace with occupied, grounded buildings.
  house(-6, 3.2, copper, "");
  house(122, 3.7, teal, "");
  house(129, 4.4, plum, "");
  for (let x of [-4, 123]) {
    const deck = group(x, 0, 2.5);
    Q(deck, ink, 0, -3, 0, 7.9, 6, 3);
    P(deck, "brick.webp", 0, -2.98, -1.51, 7.9, 5.96);
    P(deck, "wood.webp", 0, 0.008, 0, 7.9, 3, pi / 2);
    P(deck, "fascia.webp", 0, -0.32, -1.53, 7.9, 0.58);
    for (let j = -1; j <= 1; j++)
      neighbour(deck, j * 1.85, 0, 0, j + 1, j === 0);
  }
  house(92, 4, teal, "ALEX");
  house(107, 4, plum, "FM");
  house(115, 4, copper, "");
  let stage = group(100, 0, 2),
    fan = J(stage, 0, 6.1, 1.6),
    rotor = J(fan);
  for (let d of [-1, 1]) {
    Q(stage, ink, d * 3.6, 3, 1.9, 0.26, 6, 0.29);
    Q(stage, copper, d * 3.15, 5.6, 1.9, 0.2, 1.6, 0.28, -d * 0.8);
  }
  D(fan, ink, 0, 0, 0.25, 5.7, 5.7, 0.45);
  ring(fan, copper, 2.85, 0.21);
  ring(fan, gold, 2.66, 0.06);
  for (let n = 0; n < 10; n++) {
    let b = J(rotor);
    b.rotation.z = (n * pi) / 5;
    Q(b, n % 2 ? teal : plum, 0.18, 1.59, 0, 0.69, 1.72, 0.18, -0.32);
    Q(b, cyan, 0.52, 1.55, -0.12, 0.058, 1.56, 0.05, -0.32);
  }
  D(fan, copper, 0, 0, -0.23, 2.08, 2.08, 0.23);
  R(fan, ink, 0, 0, -0.41, 1.8, 1, 0.18);
  for (let d of [-1, 1]) {
    const eye = J(fan, d * 0.41, 0.06, -0.55);
    Q(eye, cream, 0, 0, 0, 0.42, 0.13, 0.07);
    moves.push((g) => {
      eye.rotation.z = d * (g.fight ? 0.42 : -0.38);
      eye.scaling.y = g.tagged ? 1.8 : 1;
    });
  }
  for (let j = 0; j < 3; j++) {
    let light = J(fan, (j - 1) * 0.38, -0.76, -0.47);
    bulb(light, gold, 0, 0, 0, 0.2);
    moves.push((g) => light.setEnabled(g.a.round > j));
  }
  let target = J(stage, 0, 2, -2);
  ring(target, gold, 1.09, 0.105);
  ring(target, cyan, 0.99, 0.04);
  for (let j = 0; j < 8; j++)
    bulb(
      target,
      gold,
      1.09 * Math.cos((j * pi) / 4),
      1.09 * sin((j * pi) / 4),
      0,
      0.14,
    );
  moves.push((g, t) => {
    rotor.rotation.z = g.fight ? -2 * t : 0;
    fan.position.y = 6.1 + 0.14 * sin(2 * t);
    target.position.y = g.height;
    target.rotation.z = t;
    target.setEnabled(g.fight && !g.tagged);
  });
  stream(100, 0.65, -1, true);
  for (let x of [94, 106]) {
    let o = group(x, 0, 0.6);
    Q(o, ink, 0, 0.76, 0, 0.1, 1.52, 0.1);
    A(o, cream, 0, 1.56, 0, 0.39, 0.45, 0.4);
    for (let call of [true, false]) {
      let b = J(o);
      let col = call ? gold : cyan;
      sign(b, call ? "CALL" : "REPLY", 0, 3, 0, 2.35, 0.64);
      Q(b, col, 0, 0.04, -0.6, 3, 0.075, 1.86);
      moves.push((g) => b.setEnabled(g.fight && (g.call === x) === call));
    }
  }

  // Two linked notes follow the runner after the broadcast, including on replay.
  const badge = group(115, 0, 0);
  D(badge, gold, 0, 0, 0, 0.79, 0.79, 0.11);
  D(badge, ink, 0, 0, -0.07, 0.66, 0.66, 0.05);
  for (let d of [-1, 1]) {
    D(
      badge,
      d === 1 ? cyan : gold,
      d * 0.13 - 0.045,
      -0.105,
      -0.12,
      0.17,
      0.13,
      0.04,
    );
    Q(badge, cream, d * 0.13, 0.02, -0.12, 0.04, 0.26, 0.03);
  }
  Q(badge, cream, 0, 0.15, -0.12, 0.29, 0.055, 0.04);
  moves.push((g, t) => {
    badge.setEnabled(g.p.alex.voices.live);
    badge.position.set(
      g.x - g.face * 0.94,
      g.y + 1.72 + 0.06 * sin(t * 4),
      -0.42,
    );
  });
  // Each completed reply lights another strand across the roof.
  for (let i = 0; i < 3; i++) {
    let strand = J(stage, 0, 7 + i * 0.34, 0);
    for (let j = -12; j <= 12; j++)
      bulb(strand, [gold, cyan, pink][i], j * 0.66, 0.018 * j * j, 0, 0.095);
    moves.push((g) => strand.setEnabled(g.a.round > i));
  }
  let end = group(115, 0, 0);
  mast(end, 0, 0, (g) => g.won);
  neighbour(end, 1, 0, 0.45, 2, true);
  neighbour(end, -1.2, 0, 0.42, 1);
  sign(end, "TWO VOICES", 0, 3, 0.45, 3.6, 0.65);
  let air = J(end, 0, 5, 0);
  sign(air, "ON AIR", 0, 0, 0, 2.7, 0.68);
  moves.push((g) => air.setEnabled(g.won));
  for (let j = 0; j < 40; j++) {
    let bit = J(end);
    Q(bit, [gold, cyan, pink][j % 3], 0, 0, 0, 0.09, 0.22, 0.055);
    moves.push((g, t) => {
      bit.setEnabled(g.won);
      bit.position.set(
        ((j * 2.47) % 10) - 5 + sin(t + j),
        8 - ((j * 1.7 + t * 2) % 8),
        -0.6,
      );
      bit.rotation.z = t * 3 + j;
    });
  }
}
