// "Blue Wall Bounce", 16 bars of original 112 BPM house. Pipe mono float PCM into ffmpeg.
const sr = 44100,
  beat = 60 / 112,
  N = Math.round(sr * 64 * beat),
  out = new Float32Array(N),
  sin = Math.sin,
  tau = Math.PI * 2;
let seed = 35;
const noise = () =>
  (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2147483648 - 1;
function voice(b, d, fn) {
  for (let n = 0; n < d * sr; n++) {
    let t = n / sr;
    out[(Math.round(b * beat * sr) + n) % N] +=
      fn(t) * Math.min(1, t * 460, (d - t) * 45);
  }
}
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
for (let bar = 0; bar < 16; bar++) {
  const b = 4 * bar,
    root = [38, 34, 41, 36][bar % 4],
    ch = [
      [53, 57, 60, 64],
      [53, 57, 62, 65],
      [53, 57, 60, 64],
      [52, 55, 60, 62],
    ][bar % 4];
  for (let j = 0; j < 4; j++) {
    if (bar !== 7 || j < 2)
      voice(
        b + j,
        0.43,
        (t) =>
          0.63 *
          Math.exp(-10 * t) *
          sin(tau * (49 * t + 2.5 * (1 - Math.exp(-36 * t)))),
      );
    if (j % 2)
      voice(
        b + j,
        0.2,
        (t) => noise() * 0.18 * Math.exp(-22 * t) * (1 + 0.6 * sin(204 * t)),
      );
    for (let k of [0.5, 0.79])
      voice(
        b + j + k,
        0.14,
        (t) => noise() * (k === 0.5 ? 0.062 : 0.029) * Math.exp(-29 * t),
      );
  }
  for (let [p, m] of [
    [0.33, 0],
    [1.55, 7],
    [2.35, 0],
    [3.29, 12],
    [3.8, 7],
  ])
    voice(
      b + p,
      0.35,
      (t) =>
        0.34 *
        Math.exp(-6 * t) *
        sin(
          tau * hz(root + m) * t +
            1.8 * (1 - Math.exp(-25 * t)) +
            0.35 * sin(225 * t),
        ),
    );
  for (let p of [0, 1.77, 2.54])
    for (let m of ch)
      voice(
        b + p,
        1.34,
        (t) =>
          0.071 *
          Math.exp(-3 * t) *
          (sin(tau * hz(m) * t + 0.53 * sin(tau * 2 * hz(m) * t)) +
            0.34 * sin(tau * hz(m) * 1.003 * t)),
      );
  const phrase =
    bar % 2
      ? [
          [0.5, 2],
          [1.25, 1],
          [2.8, 0],
        ]
      : [
          [0.77, 0],
          [1.54, 2],
          [2, 3],
          [3.32, 1],
        ];
  for (let [p, k] of phrase)
    for (let echo of [0, 1])
      voice(
        b + p + 0.75 * echo,
        0.65,
        (t) =>
          0.12 *
          (echo ? 0.24 : 1) *
          Math.exp(-5 * t) *
          sin(
            tau * hz(ch[k] + 12 + (bar >= 8 ? 12 : 0)) * t +
              0.65 * sin(tau * hz(ch[k] + 24) * t),
          ),
      );
}
process.stdout.write(
  Buffer.from(out.map((v) => 0.91 * Math.tanh(v * 1.6)).buffer),
);
