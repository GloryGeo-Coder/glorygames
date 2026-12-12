// Wet Paint Waltz. Original 16-bar Alexandra cue. Triplet keys over a straight house kick.
// stdout is mono f32le, 44.1 kHz. Wrap note tails across the loop boundary.
const rate = 44100,
  beat = 60 / 112,
  out = new Float32Array(Math.round(rate * 64 * beat)),
  tau = 2 * Math.PI;
let seed = 81;
const noise = () =>
  (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2147483648 - 1;
const freq = (n) => 440 * 2 ** ((n - 69) / 12),
  s = Math.sin;
function hit(at, len, fn) {
  const start = Math.round(at * beat * rate),
    N = Math.round(len * rate);
  for (let i = 0; i < N; i++)
    out[(start + i) % out.length] +=
      fn(i / rate) * Math.min(1, i / 60, (N - i) / 430);
}
function key(at, n, amp, len = 1.7) {
  const w = tau * freq(n);
  hit(
    at,
    len,
    (t) =>
      amp *
      Math.exp(-3 * t) *
      (s(w * t + 0.62 * s(2 * w * t) * Math.exp(-6 * t)) +
        0.33 * s(w * 1.003 * t) +
        0.12 * s(3 * w * t)),
  );
}
const chords = [
  [53, 60, 63, 68],
  [49, 56, 60, 65],
  [44, 55, 60, 63],
  [51, 58, 62, 65],
];
const hooks = [
  [72, 75, 77, 80, 77],
  [77, 75, 72, 68, 70],
  [68, 72, 75, 79, 75],
  [70, 74, 77, 75, 72],
];
for (let bar = 0; bar < 16; bar++) {
  let t = 4 * bar,
    ch = chords[bar % 4],
    root = ch[0] - (ch[0] > 48 ? 24 : 12);
  for (let j = 0; j < 4; j++) {
    if (bar !== 11 || j === 0)
      hit(
        t + j,
        0.43,
        (u) =>
          0.54 *
          s(tau * (51 * u + 2.3 * (1 - Math.exp(-43 * u)))) *
          Math.exp(-11 * u),
      );
    hit(t + j + 0.5, 0.14, (u) => noise() * 0.057 * Math.exp(-31 * u));
    if (j % 2)
      hit(
        t + j,
        0.19,
        (u) => noise() * 0.14 * Math.exp(-22 * u) * (u < 0.03 ? 1 : 0.63),
      );
    for (let k = 0; k < 3; k++)
      hit(
        t + j + k / 3,
        0.055,
        (u) => noise() * (k === 2 ? 0.036 : 0.018) * Math.exp(-56 * u),
      );
    const w = tau * freq(root + [0, 7, 0, 12][j]);
    hit(
      t + j + (j === 1 ? 1 / 3 : 0.5),
      0.44,
      (u) =>
        0.28 *
        s(w * u + 0.83 * Math.exp(-12 * u) * s(2 * w * u)) *
        Math.exp(-6 * u),
    );
  }
  ch.forEach((n, i) => {
    key(t + i * 0.012, n, 0.069);
    key(t + 2 + 2 / 3 + i * 0.012, n, 0.05);
  });
  hooks[bar % 4].forEach((n, i) => {
    const at = t + [0, 2 / 3, 1, 2 + 1 / 3, 3][i],
      note = n + (bar >= 8 && bar < 12 ? -12 : 0);
    key(at, note, 0.104);
    key(at + 0.75, note, 0.027);
    if (bar % 8 >= 4) {
      let w = tau * freq(note - 12);
      hit(
        at,
        0.46,
        (u) =>
          0.067 *
          Math.min(1, u * 19) *
          Math.exp(-4 * u) *
          s(w * u + 0.45 * s(w * u) + 0.06 * s(32 * u)),
      );
    }
  });
}
for (let i = 0; i < out.length; i++) out[i] = 0.9 * Math.tanh(out[i] * 1.52);
process.stdout.write(Buffer.from(out.buffer));
