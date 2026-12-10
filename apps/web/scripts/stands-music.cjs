// Low Rail Shuffle. Original 16-bar swung House loop. Output mono 44.1 kHz f32le.
const rate = 44100,
  beat = 60 / 118,
  out = new Float32Array(Math.round(rate * 64 * beat)),
  pi = Math.PI,
  s = Math.sin,
  e = Math.exp,
  hz = (n) => 440 * 2 ** ((n - 69) / 12);
let seed = 32;
const noise = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2147483648 - 1;
function hit(at, d, gain, fn) {
  const start = Math.round(at * beat * rate);
  for (let i = 0; i < d * rate; i++) {
    const t = i / rate;
    out[(start + i) % out.length] +=
      gain * Math.min(1, t * 440, (d - t) * 100) * fn(t);
  }
}
function key(at, n, v) {
  let w = 2 * pi * hz(n);
  hit(
    at,
    0.76,
    v,
    (t) =>
      e(-5.7 * t) *
      (s(w * t + 1.4 * e(-19 * t) * s(w * 2 * t)) + 0.22 * s(w * 3.01 * t)),
  );
}
const verse = [
  [40, 55, 59, 62, 66],
  [36, 52, 55, 59, 62],
  [43, 54, 57, 59, 62],
  [38, 52, 54, 57, 60],
];
for (let bar = 0; bar < 16; bar++) {
  const a = bar * 4,
    [bass, ...ch] = verse[bar % 4],
    breakdown = bar === 7 || bar === 8;
  for (let k = 0; k < 4; k++) {
    if (!breakdown)
      hit(
        a + k,
        0.41,
        0.38,
        (t) => e(-10 * t) * s(2 * pi * (48 * t + 1.65 * (1 - e(-42 * t)))),
      );
    if (k % 2)
      hit(
        a + k,
        0.19,
        0.16,
        (t) => noise() * (e(-23 * t) + 0.6 * e(-(((t - 0.031) / 0.009) ** 2))),
      );
    for (const [p, v] of [
      [0.29, 0.025],
      [0.52, 0.06],
      [0.81, 0.034],
    ]) {
      let last = 0;
      hit(a + k + p, 0.16, v, (t) => {
        const n = noise(),
          h = n - last;
        last = n;
        return h * e(-31 * t);
      });
    }
  }
  for (let i = 0; i < 4; i++) {
    for (const p of [0.29, 1.53, 2.81, 3.52])
      key(a + p + i * 0.012, ch[i], 0.077);
    hit(
      a,
      2.5,
      0.036,
      (t) =>
        Math.min(1, t * 3) *
        e(-0.74 * t) *
        (s(2 * pi * hz(ch[i]) * t) + s(2 * pi * hz(ch[i]) * 1.004 * t)),
    );
  }
  for (const [p, n] of [
    [0, 0],
    [0.81, 12],
    [1.53, 0],
    [2.29, 7],
    [2.81, 0],
    [3.54, 12],
  ]) {
    if (breakdown && p) continue;
    hit(a + p, 0.58, 0.215, (t) => {
      const x = 2 * pi * (hz(bass + n) * t + 0.95 * (1 - e(-27 * t)));
      return (
        e(-6 * t) * (s(x) + 0.41 * s(2 * x) + 0.31 * e(-14 * t) * s(4 * x))
      );
    });
  }
  // A brushed metal double tap answers the plucks like wheels crossing rail joints.
  for (const p of [0.53, 0.81, 2.53, 2.81])
    hit(
      a + p,
      0.22,
      0.058,
      (t) => e(-22 * t) * (s(1840 * t) + 0.38 * s(4127 * t) + noise()),
    );
  const hook =
    bar % 2
      ? [
          [0.29, 71],
          [1, 69],
          [1.53, 67],
          [2.81, 66],
          [3.52, 64],
        ]
      : [
          [0, 64],
          [0.81, 67],
          [1.53, 71],
          [2.29, 74],
          [3, 76],
        ];
  for (const [p, n] of hook) {
    key(a + p, n, 0.12);
    key(a + p + 0.375, n, 0.037);
    if (bar >= 9) key(a + p, n + 12, 0.042);
  }
  if (bar % 4 === 3)
    for (let i = 0; i < 5; i++)
      hit(
        a + 3 + i * 0.2,
        0.21,
        0.092,
        (t) => e(-18 * t) * s((1420 - i * 137) * t),
      );
}
for (let i = 0; i < out.length; i++) out[i] = 0.93 * Math.tanh(1.39 * out[i]);
process.stdout.write(Buffer.from(out.buffer));
