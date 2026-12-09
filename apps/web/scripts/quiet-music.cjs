// Softest Note. Original 115 BPM, 16-bar soulful house loop.
// Quiet centre leaves space for the three playable solo cues. Mono f32le, 44.1 kHz.
const rate = 44100,
  beat = 60 / 115,
  buf = new Float32Array(Math.round(64 * beat * rate)),
  sin = Math.sin,
  w = (n) => 2 * Math.PI * 440 * 2 ** ((n - 69) / 12);
let seed = 82;
function hit(b, d, fn) {
  let n = Math.round(d * rate),
    k = Math.round(b * beat * rate);
  for (let j = 0; j < n; j++)
    buf[(k + j) % buf.length] +=
      fn(j / rate) * Math.min(1, j / 82, (n - j) / 700);
}
function rhodes(b, n, v) {
  const f = w(n);
  hit(
    b,
    2.7,
    (t) =>
      v *
      Math.exp(-1.65 * t) *
      (sin(f * t + 0.68 * Math.exp(-6 * t) * sin(2 * f * t)) +
        0.25 * sin(f * 1.005 * t)),
  );
}
const chords = [
  [50, 57, 60, 65, 69],
  [46, 53, 57, 62, 65],
  [53, 60, 64, 67, 69],
  [48, 55, 58, 62, 67],
];
for (let bar = 0; bar < 16; bar++) {
  let b = bar * 4,
    ch = chords[bar % 4];
  for (let j = 0; j < 4; j++) {
    if (bar !== 7 || j < 2)
      hit(
        b + j,
        0.38,
        (t) =>
          0.39 *
          Math.exp(-11 * t) *
          sin(305 * t + 11 * (1 - Math.exp(-39 * t))),
      );
    for (let off of [0.5, 0.78])
      hit(
        b + j + off,
        0.13,
        (t) =>
          ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2147483648 -
            1) *
          Math.exp(-34 * t) *
          (off === 0.5 ? 0.038 : 0.013),
      );
    if (j % 2)
      hit(
        b + j,
        0.095,
        (t) => 0.058 * Math.exp(-57 * t) * (sin(2510 * t) + sin(4920 * t)),
      );
    const f = w(ch[0] - 12 + [0, 0, 7, 12][j]);
    hit(
      b + j + [0.22, 0.52, 0.25, 0.66][j],
      0.47,
      (t) =>
        0.21 *
        Math.exp(-6 * t) *
        sin(f * t + 1.1 * sin(f * t) * Math.exp(-8 * t)),
    );
  }
  ch.slice(1).forEach((n, j) => {
    rhodes(b + 0.015 * j, n, 0.078);
    rhodes(b + 2.55 + 0.015 * j, n, 0.043);
  });
  if (bar % 4 !== 3) {
    const notes = [
      [69, 72, 76],
      [72, 69, 65],
      [67, 69, 72],
    ][bar % 4];
    notes.forEach((n, j) => {
      const f = w(n + (bar >= 8 ? -12 : 0));
      hit(
        b + [0.76, 1.5, 2.25][j],
        1,
        (t) =>
          0.103 *
          Math.min(1, t * 16) *
          Math.exp(-3.2 * t) *
          sin(f * t + 0.09 * sin(29 * t) + 0.14 * sin(2 * f * t)),
      );
      rhodes(b + [1.51, 2.25, 3][j], n, 0.019);
    });
  }
}
for (let i = 0; i < buf.length; i++) buf[i] = 0.86 * Math.tanh(buf[i] * 1.7);
process.stdout.write(Buffer.from(buf.buffer));
