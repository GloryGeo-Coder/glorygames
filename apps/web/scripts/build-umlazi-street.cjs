// Original, deterministic material swatches. Run from apps/web to rebuild the shared game atlas.
const sharp = require("sharp"),
  path = require("node:path");
const out = path.join(
  __dirname,
  "../public/games/kasi-quest-2/umlazi-street.webp",
);
const N = 256,
  size = N * 4,
  pix = Buffer.alloc(size * size * 3);
const { sin, cos, floor, abs, min, max } = Math;
function hash(x, y, s = 0) {
  let n =
    Math.imul(x + 127 * s, 1597334677) ^ Math.imul(y - 161 * s, 3812015801);
  n = Math.imul(n ^ (n >>> 16), 2246822519);
  return ((n ^ (n >>> 13)) >>> 0) / 4294967296;
}
function noise(x, y, s) {
  const i = floor(x),
    j = floor(y);
  let a = x - i,
    b = y - j;
  a = a * a * (3 - 2 * a);
  b = b * b * (3 - 2 * b);
  const n = hash(i, j, s),
    r = hash(i + 1, j, s),
    u = hash(i, j + 1, s),
    v = hash(i + 1, j + 1, s);
  return (n + (r - n) * a) * (1 - b) + (u + (v - u) * a) * b;
}
function put(t, x, y, c, k = 1) {
  let p = 3 * ((floor(t / 4) * N + y) * size + (t % 4) * N + x);
  for (let a = 0; a < 3; a++) pix[p + a] = max(0, min(255, c[a] * k));
}
const colors = [
  [220, 150, 98],
  [219, 200, 157],
  [119, 174, 159],
  [203, 145, 119],
  [180, 126, 89],
  [185, 144, 98],
  [138, 159, 161],
  [157, 101, 76],
  [87, 124, 58],
  [153, 131, 99],
  [116, 122, 103],
  [205, 190, 155],
  [135, 161, 163],
  [139, 115, 80],
  [124, 155, 164],
  [234, 225, 196],
];
for (let t = 0; t < 16; t++)
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const h = hash(x, y, t),
        a = noise(x * 0.034, y * 0.039, t),
        v = noise(x * 0.009, y * 0.012, 4 + t);
      let c = colors[t],
        k = 0.89 + 0.17 * a + 0.095 * v + 0.1 * (h - 0.5);
      if (t < 4) {
        // limewash, porous render, rain marks concentrated at the sill and foundation
        k +=
          0.038 * sin(y * 0.23 + 0.8 * sin(x * 0.043)) +
          0.075 * (noise(x * 0.17, y * 0.012, t) - 0.5);
        if (y > 192) k -= ((y - 192) / 470) * (0.4 + 1.2 * a);
        if (h > 0.97) k -= 0.11;
      } else if (t < 6 || t === 10) {
        const stone = t === 10,
          hh = stone ? 34 : 16,
          ww = stone ? 68 : 42;
        const row = floor(y / hh),
          warp = stone ? 3 * sin(x * 0.07 + row) : 0.7 * sin(x * 0.11);
        const yy = (y + warp + hh) % hh,
          xx =
            (x + (row % 2) * ww * 0.5 + ww + (stone ? 4 * sin(0.13 * y) : 0)) %
            ww;
        const j = hash(floor((x + (row % 2) * ww * 0.5) / ww), row, t);
        if (yy < 1.5 || xx < 1.6) {
          c = stone ? [95, 92, 76] : [179, 161, 136];
          k = 0.82 + 0.2 * h;
        } else {
          k +=
            0.43 * (j - 0.5) +
            0.09 * (a - 0.5) +
            (yy < 3 ? 0.15 : yy > hh - 2 ? -0.11 : 0);
        }
      } else if (t === 6 || t === 7) {
        const rib = cos((x * 2 * Math.PI) / 10);
        k += rib * 0.095 + 0.13 * max(0, rib) ** 7;
        if (x % 64 < 2) k -= 0.21;
        if (y % 70 === 9 && x % 30 === 5) k -= 0.45;
        k -= max(0, noise(x * 0.13, y * 0.024, t) - 0.57) * 0.8;
      } else if (t === 8) {
        k += 0.51 * (a - 0.5) + 0.22 * (h - 0.5);
        if (h > 0.945) c = [157, 166, 77];
      } else if (t === 9) {
        const seam = min((x + (floor(y / 45) % 2) * 32) % 64, y % 45);
        k += seam < 2 ? -0.25 : 0;
      } else if (t === 11 || t === 13) {
        k +=
          0.095 * sin(x * 0.31 + 2 * a) +
          0.085 * (noise(x * 0.18, y * 0.015, t) - 0.5);
        if (x % 42 < 2) k -= 0.25;
      } else if (t === 12 || t === 14) {
        let u = x / N,
          v = y / N;
        const ridge = 0.49 + 0.055 * sin(u * 8) + 0.061 * sin(u * 18 + 0.7);
        c = v > ridge ? [60, 87, 83] : [137, 181, 202];
        k = 0.88 + 0.19 * (1 - v) + 0.13 * a;
        if ((x + y * 0.56) % 149 < 14) k += 0.24;
        if (u < 0.23 * (1 - v) + 0.06 || u > 1 - (0.23 * (1 - v) + 0.06)) {
          c = t === 12 ? [217, 201, 157] : [156, 176, 168];
          k = 0.9 + 0.12 * sin(100 * u);
        }
      }
      put(t, x, y, c, k);
    }
sharp(pix, { raw: { width: size, height: size, channels: 3 } })
  .webp({ quality: 89 })
  .toFile(out)
  .then((r) => console.log("Street atlas", r.size))
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
