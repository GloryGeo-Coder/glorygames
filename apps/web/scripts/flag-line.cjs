// Flag Line • Last Light Mix. 32 bars at 120 BPM. Render directly into a circular stereo loop.
const { execFileSync } = require("node:child_process"),
  { join } = require("node:path");
const R = 44100,
  N = 64 * R,
  out = new Float32Array(N * 2),
  { sin, exp, PI } = Math,
  hz = (n) => 440 * 2 ** ((n - 69) / 12);
let seed = 19;
function noise() {
  return (seed = (Math.imul(1664525, seed) + 1013904223) | 0) / 2147483648;
}
function voice(at, len, pan, vol, fn) {
  const start = Math.round(at * R);
  for (let i = 0; i < len * R; i++) {
    const t = i / R,
      k = 2 * ((start + i) % N),
      a = vol * fn(t) * Math.min(1, t * 500, (len - t) * 80);
    out[k] += a * (1 - pan);
    out[k + 1] += a * (1 + pan);
  }
}
const chords = [
    [38, 53, 57, 60, 64],
    [34, 53, 57, 62, 65],
    [41, 52, 57, 60, 67],
    [36, 52, 55, 62, 65],
  ],
  mel = [
    [69, 72, 76, 74],
    [65, 69, 72, 69],
    [67, 69, 76, 77],
    [74, 72, 67, 64],
  ];
for (let bar = 0; bar < 32; bar++) {
  const t = bar * 2,
    c = chords[bar % 4],
    breakdown = bar >= 16 && bar < 20,
    peak = bar >= 20;
  for (let i = 0; i < 4; i++) {
    const u = t + i * 0.5;
    if (!breakdown || i === 0)
      voice(
        u,
        0.45,
        0,
        0.49,
        (x) => exp(-10 * x) * sin(2 * PI * (49 * x + 2.5 * (1 - exp(-45 * x)))),
      );
    if (i % 2)
      voice(
        u + 0.006,
        0.25,
        0.06,
        0.17,
        (x) =>
          noise() *
          (exp(-19 * x) + 0.5 * exp(-170 * (x % 0.013)) * exp(-28 * x)),
      );
    for (let j = 0; j < 4; j++) {
      let prev = 0;
      voice(
        u + j * 0.125 + (j % 2 ? 0.014 : 0),
        j === 2 ? 0.17 : 0.07,
        j % 2 ? 0.39 : -0.32,
        j === 2 ? 0.052 : 0.024,
        (x) => {
          const n = noise(),
            a = n - prev;
          prev = n;
          return a * exp(-(j === 2 ? 24 : 54) * x);
        },
      );
    }
  }
  for (const [j, n] of c.slice(1).entries())
    for (const delay of [0, 0.78, 1.52]) {
      const f = hz(n) * 2 * PI;
      voice(
        t + delay + j * 0.009,
        1.7,
        (j - 1.5) * 0.25,
        0.061,
        (x) =>
          (1 - exp(-56 * x)) *
          exp(-2.7 * x) *
          (sin(f * x + 0.45 * sin(2 * f * x) * exp(-6 * x)) +
            0.29 * sin(f * x * 1.004)),
      );
    }
  if (!breakdown)
    for (const [j, d] of (bar % 2
      ? [0.24, 0.68, 0.88, 1.26, 1.63, 1.87]
      : [0.24, 0.76, 1.13, 1.38, 1.76]
    ).entries()) {
      const f = hz(c[0] + (j === 3 ? 12 : j === 5 ? 7 : 0));
      voice(t + d, 0.54, 0, 0.33, (x) => {
        const a = 2 * PI * (f * x + 1.85 * (1 - exp(-25 * x)));
        return (
          exp(-7 * x) *
          (sin(a + 0.45 * sin(2 * a) * exp(-11 * x)) + 0.23 * sin(2 * a))
        );
      });
    }
  if (bar >= 4)
    for (const [j, d] of [0, 0.39, 0.77, 1.36].entries()) {
      const n = mel[bar % 4][j] + (bar % 8 === 7 && j === 3 ? 5 : 0);
      for (const echo of [0, 0.375, 0.75]) {
        const f = 2 * PI * hz(n);
        voice(
          t + d + echo,
          0.92,
          echo === 0.375 ? -0.49 : 0.28,
          0.103 * exp(-3 * echo),
          (x) =>
            exp(-4 * x) *
            (sin(f * x + 1.7 * sin(2 * f * x) * exp(-13 * x)) +
              0.29 * sin(f * x * 2.002)),
        );
      }
      if (peak && j % 2) {
        const f = 2 * PI * hz(n - 12);
        voice(
          t + d + 0.12,
          0.48,
          -0.25,
          0.08,
          (x) =>
            sin((PI * x) / 0.48) *
            (sin(f * x + 0.09 * sin(36 * x)) + 0.38 * sin(2 * f * x)),
        );
      }
    }
  if (bar % 8 === 7)
    for (let i = 0; i < 6; i++)
      voice(
        t + 1.25 + i * 0.125,
        0.16,
        0,
        0.06 + i * 0.012,
        (x) => exp(-23 * x) * (noise() + sin(2 * PI * 185 * x)),
      );
}
for (let i = 0; i < out.length; i++) out[i] = 0.88 * Math.tanh(out[i] * 1.55);
execFileSync(
  process.env.FFMPEG || "ffmpeg",
  [
    "-v",
    "error",
    "-y",
    "-f",
    "f32le",
    "-ar",
    String(R),
    "-ac",
    "2",
    "-i",
    "pipe:0",
    "-metadata",
    "title=Flag Line - Last Light Mix",
    "-b:a",
    "144k",
    join(__dirname, "../public/games/kasi-quest-2/finale.mp3"),
  ],
  { input: Buffer.from(out.buffer) },
);
