// Open Stand. Render 16 bars of original supporter House to mono f32le.
// node kickoff-music.cjs | ffmpeg -f f32le -ar 44100 -ac 1 -i - -b:a 128k kickoff.mp3
const sr = 44100,
  beat = 60 / 116,
  pcm = new Float32Array(Math.round(64 * beat * sr)),
  tau = 2 * Math.PI;
let seed = 1731;
const noise = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2147483648 - 1;
function play(at, d, amp, voice) {
  const start = Math.round(at * beat * sr);
  for (let i = 0; i < sr * d; i++) {
    const t = i / sr;
    pcm[(start + i) % pcm.length] +=
      amp * voice(t) * Math.min(1, t * 350, (d - t) * 80);
  }
}
const hz = (n) => 440 * 2 ** ((n - 69) / 12),
  s = Math.sin,
  e = Math.exp;
function pluck(at, n, v) {
  const f = tau * hz(n);
  play(
    at,
    0.81,
    v,
    (t) =>
      e(-6 * t) *
      (s(f * t + 0.8 * e(-22 * t) * s(2 * f * t)) +
        0.36 * s(f * 2.006 * t) +
        0.24 * e(-11 * t) * s(f * 3 * t)),
  );
}
const chords = [
  [50, 57, 61, 66, 69],
  [45, 52, 59, 61, 64],
  [47, 54, 57, 62, 66],
  [43, 50, 54, 59, 62],
];
for (let bar = 0; bar < 16; bar++) {
  const a = bar * 4,
    [root, ...ch] = chords[bar % 4],
    breakdown = bar === 8 || bar === 9;
  for (let i = 0; i < 4; i++) {
    if (!breakdown && !(bar === 15 && i === 3))
      play(
        a + i,
        0.39,
        0.38,
        (t) => e(-10 * t) * s(tau * (49 * t + 1.8 * (1 - e(-40 * t)))),
      );
    let prev = 0;
    play(a + i + 0.51, 0.19, 0.066, (t) => {
      let v = noise(),
        h = v - prev;
      prev = v;
      return h * e(-25 * t);
    });
    if (i % 2)
      play(
        a + i,
        0.21,
        0.14,
        (t) => noise() * (e(-19 * t) + 0.45 * e(-((t - 0.024) ** 2) / 0.00002)),
      );
    for (let j = 0; j < 4; j++)
      play(
        a + i + j / 4 + (j % 2 ? 0.026 : 0),
        0.062,
        j % 2 ? 0.032 : 0.017,
        (t) => noise() * e(-55 * t),
      );
  }
  ch.forEach((n, j) => {
    for (const k of [0.01, 0.78, 1.53, 2.52, 3.26])
      pluck(
        a + k + j * 0.009,
        n + (bar >= 12 && j === 3 ? 12 : 0),
        k === 0.01 ? 0.083 : 0.057,
      );
    play(
      a,
      2.45,
      0.031,
      (t) =>
        Math.min(1, t * 4) *
        e(-0.72 * t) *
        (s(tau * hz(n) * t) + s(tau * hz(n) * 1.003 * t)),
    );
  });
  if (!breakdown)
    for (const [k, n] of [
      [0.01, 0],
      [0.77, 12],
      [1.5, 0],
      [2.28, 7],
      [2.77, 0],
      [3.51, bar % 2 ? 12 : 7],
    ]) {
      const f = hz(root + n - 12);
      play(a + k, 0.57, 0.22, (t) => {
        let x = tau * (f * t + 0.7 * (1 - e(-30 * t)));
        return (
          e(-6 * t) * (s(x) + 0.38 * s(2 * x) + 0.27 * e(-17 * t) * s(4 * x))
        );
      });
    }
  const phrase =
    bar % 2
      ? [
          [0.5, 76],
          [1, 73],
          [1.75, 71],
          [2.5, 69],
          [3, 66],
        ]
      : [
          [0, 69],
          [0.75, 73],
          [1.5, 74],
          [2.75, 78],
        ];
  for (const [k, n] of phrase) {
    pluck(a + k, n, 0.093);
    pluck(a + k + 0.375, n, 0.026);
    if (bar >= 4 && bar !== 15)
      play(a + k, 0.37, 0.065, (t) => {
        let x = tau * hz(n - 12) * t + 0.08 * s(33 * t);
        return (
          Math.min(1, 18 * t) *
          e(-4 * t) *
          (s(x) + 0.47 * s(2 * x) + 0.24 * s(3 * x))
        );
      });
  }
  if (bar % 4 === 3)
    for (let j = 0; j < 6; j++)
      play(
        a + 3 + j / 6,
        0.22,
        0.112,
        (t) => e(-20 * t) * s(tau * (220 - j * 16) * t),
      );
}
for (let i = 0; i < pcm.length; i++) pcm[i] = 0.92 * Math.tanh(1.38 * pcm[i]);
process.stdout.write(Buffer.from(pcm.buffer));
