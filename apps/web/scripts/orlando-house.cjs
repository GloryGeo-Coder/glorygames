// Original score, Keys for Orlando. Node + ffmpeg. All instruments are synthesized.
// 32 bars, D minor, 120 BPM. Wrap release tails and delays across the loop seam.
const fs = require("node:fs"),
  cp = require("node:child_process");
const R = 44100,
  N = 64 * R,
  P = 2 * Math.PI,
  S = Math.sin,
  E = Math.exp,
  T = Math.tanh;
const L = new Float32Array(N),
  H = new Float32Array(N);
let seed = 913;
function noise() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 2147483648 - 1;
}
function put(beat, dur, g, pan, fn, echo = 0) {
  const at = Math.round((beat * R) / 2);
  for (let i = 0; i < dur * R; i++) {
    const t = i / R,
      k = (at + i) % N,
      a = fn(t) * g * Math.min(1, t * 480, (dur - t) * 25);
    L[k] += a * (1 - pan);
    H[k] += a * (1 + pan);
    if (echo) {
      H[(k + 33075) % N] += echo * a;
      L[(k + 16538) % N] += echo * a * 0.84;
    }
  }
}
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
function keys(b, n, g, pan, d = 1.5) {
  const f = P * hz(n);
  put(
    b,
    d,
    g,
    pan,
    (t) => {
      const p = t * f;
      return (
        E(-2 * t) *
        (S(p + 1.3 * E(-10 * t) * S(2 * p)) +
          0.32 * S(2.003 * p) +
          0.23 * E(-6 * t) * S(4.01 * p)) *
        (0.9 + 0.1 * S(29 * t))
      );
    },
    0.16,
  );
}
const harmony = [
  [38, 53, 57, 60, 64],
  [34, 53, 57, 62, 65],
  [41, 52, 57, 60, 67],
  [36, 52, 55, 58, 62],
  [38, 53, 57, 60, 64],
  [34, 50, 53, 57, 60],
  [31, 50, 53, 58, 65],
  [33, 49, 55, 58, 64],
];
for (let bar = 0; bar < 32; bar++) {
  const b = 4 * bar,
    [root, ...ch] = harmony[bar % 8],
    breakdown = bar >= 16 && bar < 20;
  for (let j = 0; j < 4; j++) {
    const q = b + j;
    if (!breakdown && !(bar % 8 === 7 && j === 3))
      put(
        q,
        0.43,
        0.69,
        0,
        (t) =>
          T(1.6 * S(P * (48 * t + 3.5 * (1 - E(-36 * t))))) * E(-10 * t) +
          0.18 * noise() * E(-230 * t),
      );
    if (j % 2 && bar !== 16)
      put(
        q + 0.012,
        0.25,
        0.29,
        0.04,
        (t) =>
          noise() *
          (E(-22 * t) +
            0.6 * E(-110 * ((t + 0.002) % 0.012)) * (t < 0.038 ? 1 : 0)) *
          (0.58 + 0.42 * S(t * 6500)),
      );
    for (const [off, v] of [
      [0.5, 0.115],
      [0.79, 0.047],
      [0.28, 0.028],
    ]) {
      let last = 0;
      put(
        q + off,
        0.19,
        v * (breakdown ? 0.42 : 1),
        off === 0.5 ? -0.26 : 0.38,
        (t) => {
          const x = noise(),
            y = x - last;
          last = x;
          return y * E(-(off === 0.5 ? 26 : 69) * t);
        },
      );
    }
    if (bar >= 4 && j !== 1)
      put(
        q + 0.77,
        0.22,
        0.15,
        -0.24,
        (t) => S(P * (185 * t + 0.8 * (1 - E(-66 * t)))) * E(-26 * t),
        0.13,
      );
  }
  if (!breakdown)
    for (const [o, n, d] of [
      [0.32, 0, 0.39],
      [1.52, 7, 0.21],
      [2.28, 0, 0.46],
      [3.52, 12, 0.15],
    ]) {
      const f = P * hz(root + n);
      put(
        b + o,
        d,
        0.32,
        0,
        (t) =>
          (1 - E(-70 * t)) *
          E(-2 * t) *
          T(1.4 * S(f * t) + 0.38 * S(2 * f * t) + 0.14 * S(3 * f * t)),
      );
    }
  ch.forEach((n, i) => {
    keys(b + i * 0.016, n, 0.099, i * 0.13 - 0.22, 1.7);
    keys(
      b + (bar % 2 ? 2.54 : 1.79) + i * 0.013,
      n,
      0.074,
      0.18 - i * 0.12,
      1.04,
    );
    if (bar >= 8) {
      const f = P * hz(n + 12);
      put(
        b,
        2.6,
        0.033,
        i % 2 ? 0.38 : -0.38,
        (t) =>
          Math.min(1, t * 2, (2.6 - t) * 1.6) *
          (S(f * t) + 0.45 * S(f * 1.004 * t) + 0.18 * S(2 * f * t)),
      );
    }
  });
  if (bar % 2 === 0 || bar >= 20) {
    const phrase = [
      [69, 72, 76, 74],
      [77, 74, 72, 69],
      [69, 72, 79, 76],
      [74, 72, 70, 67],
      [76, 77, 76, 72],
      [69, 72, 74, 77],
      [79, 77, 74, 70],
      [69, 70, 73, 76],
    ][bar % 8];
    phrase.forEach((n, i) =>
      keys(
        b + [0.52, 1.28, 2.54, 3.02][i],
        n,
        bar < 4 ? 0.085 : 0.135,
        0.09,
        0.88,
      ),
    );
  } else if (bar >= 4) {
    const f = P * hz(ch[2] + 12);
    put(
      b + 1.5,
      1,
      0.095,
      -0.15,
      (t) =>
        Math.min(1, t * 10) *
        (1 - t) *
        (S(f * t + 0.12 * S(33 * t)) +
          0.45 * S(f * t * 2) +
          0.25 * S(f * t * 3)),
      0.26,
    );
  }
}
const pcm = Buffer.alloc(N * 4);
let peak = 0;
for (let i = 0; i < N; i++)
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(H[i]));
for (let i = 0; i < N; i++)
  for (const [j, a] of [L, H].entries())
    pcm.writeInt16LE(
      Math.round(31600 * T((a[i] * 1.48) / peak)),
      4 * i + j * 2,
    );
if (!process.argv[3]) throw Error("Supply ffmpeg executable and output MP3");
cp.execFileSync(
  process.argv[2],
  [
    "-v",
    "error",
    "-y",
    "-f",
    "s16le",
    "-ar",
    String(R),
    "-ac",
    "2",
    "-i",
    "pipe:0",
    "-codec:a",
    "libmp3lame",
    "-b:a",
    "144k",
    "-metadata",
    "title=Keys for Orlando",
    process.argv[3],
  ],
  { input: pcm },
);
console.log("64 seconds stereo", fs.statSync(process.argv[3]).size);
