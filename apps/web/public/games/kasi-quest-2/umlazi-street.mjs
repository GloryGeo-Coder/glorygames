// Shared Umlazi streetscape. Decorative geometry stays behind the playable lane.
const { sin, cos, PI } = Math;
function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export function streetGardens(D, scene, root) {
  const atlas = new D.StandardMaterial(
    "Umlazi masonry, glass and metal",
    scene,
  );
  atlas.diffuseTexture = new D.Texture("umlazi-street.webp", scene);
  atlas.specularColor = new D.Color3(0.065, 0.068, 0.064);
  atlas.backFaceCulling = false;
  const bins = new Map(),
    grassBins = new Map(),
    key = (x) => Math.floor(x / 18);
  function bin(map, x) {
    const k = key(x);
    if (!map.has(k)) map.set(k, { p: [], idx: [], c: [], uv: [], flex: [] });
    return map.get(k);
  }
  const white = [1, 1, 1],
    shade = (c, k) => c.map((n) => n * k);
  function face(
    points,
    t = 15,
    c = white,
    rect = [0, 0, 1, 1],
    shadows = null,
  ) {
    const b = bin(bins, points[0][0]),
      i = b.p.length / 3;
    // Public texture atlas uses an inset to avoid bleeding at tile boundaries.
    const [l, v, r, u] = rect,
      uv = [
        [l, v],
        [r, v],
        [r, u],
        [l, u],
      ];
    points.forEach((p, j) => {
      b.p.push(...p);
      b.c.push(...shade(c, shadows?.[j] ?? 1), 1);
      b.uv.push(
        ((t % 4) + 0.012 + 0.976 * uv[j][0]) / 4,
        1 - (Math.floor(t / 4) + 0.012 + 0.976 * uv[j][1]) / 4,
      );
    });
    b.idx.push(i, i + 2, i + 1);
    if (points.length === 4) b.idx.push(i, i + 3, i + 2);
  }
  const dark = [0.27, 0.31, 0.33],
    bone = [1.03, 1.02, 0.98];
  function blades(
    x,
    y,
    z,
    w,
    d,
    count,
    seed,
    tall = 0.42,
    flower = false,
    opening = null,
  ) {
    const rnd = random(seed),
      b = bin(grassBins, x);
    const greens = [
      [0.16, 0.34, 0.16],
      [0.21, 0.42, 0.16],
      [0.28, 0.46, 0.18],
      [0.37, 0.52, 0.21],
      [0.43, 0.54, 0.22],
      [0.46, 0.49, 0.23],
    ];
    function vert(px, py, pz, c, f) {
      b.p.push(px, py, pz);
      b.c.push(...c, 1);
      b.flex.push(f);
    }
    for (let j = 0; j < count; j++) {
      const a = x + (rnd() - 0.5) * w,
        bz = z + (rnd() - 0.5) * d;
      if (opening != null && Math.abs(a - opening) < 0.49) continue;
      const green = greens[Math.floor(rnd() * greens.length)],
        base = tall * (0.5 + 0.8 * rnd());
      for (let k = 0; k < 5; k++) {
        const angle = rnd() * 2 * PI,
          wx = cos(angle),
          wz = sin(angle),
          h = base * (0.56 + 0.65 * rnd()),
          r = 0.023 + 0.021 * rnd(),
          bend = (rnd() - 0.5) * 0.48,
          xx = a + (rnd() - 0.5) * 0.17,
          zz = bz + (rnd() - 0.5) * 0.13,
          ii = b.p.length / 3;
        vert(xx - wx * r, y, zz - wz * r, shade(green, 0.53), 0);
        vert(xx + wx * r, y, zz + wz * r, shade(green, 0.65), 0);
        vert(
          xx + bend * 0.49 + wx * r * 0.52,
          y + h * 0.59,
          zz + 0.03 + wz * r * 0.52,
          green,
          0.37 * h,
        );
        vert(
          xx + bend * 0.49 - wx * r * 0.52,
          y + h * 0.59,
          zz + 0.03 - wz * r * 0.52,
          shade(green, 1.1),
          0.37 * h,
        );
        vert(
          xx + bend,
          y + h,
          zz + 0.09,
          [green[0] + 0.18, green[1] + 0.18, green[2] + 0.045],
          h,
        );
        b.idx.push(
          ii,
          ii + 1,
          ii + 2,
          ii,
          ii + 2,
          ii + 3,
          ii + 3,
          ii + 2,
          ii + 4,
        );
      }
      if (flower && j % 8 === 0) {
        const h = base * 0.92,
          ii = b.p.length / 3,
          c = j % 3 ? [0.91, 0.73, 0.32] : [0.84, 0.68, 0.77];
        for (let k = 0; k < 5; k++) {
          const ph = (k * 2 * PI) / 5;
          vert(a, y + h, bz, [0.77, 0.45, 0.16], h);
          vert(
            a + 0.056 * cos(ph - 0.42),
            y + h + 0.047 + 0.045 * sin(ph - 0.42),
            bz + 0.014,
            c,
            h,
          );
          vert(
            a + 0.072 * cos(ph + 0.42),
            y + h + 0.047 + 0.045 * sin(ph + 0.42),
            bz + 0.014,
            c,
            h,
          );
          b.idx.push(ii + 3 * k, ii + 3 * k + 1, ii + 3 * k + 2);
        }
      }
    }
  }
  function house(x, y, z, i, spacing, hillside) {
    const rnd = random(9761 + i * 213),
      flip = i % 2 ? 1 : -1;
    const w = 3.49 + 0.58 * rnd(),
      h = 1.75 + 0.46 * rnd(),
      depth = 2.67 + 0.46 * rnd(),
      f = -depth / 2,
      frontGable = i % 5 === 1 || i % 5 === 3,
      hip = i % 5 === 2;
    const tile = [0, 4, 2, 1, 5, 3, 1, 4][i % 8],
      metal = i % 3 === 1 ? 6 : 7,
      accents = [
        [0.22, 0.52, 0.56],
        [0.58, 0.24, 0.16],
        [0.23, 0.4, 0.48],
        [0.39, 0.55, 0.46],
        [0.69, 0.45, 0.24],
      ];
    const accent = accents[i % 5],
      dX = flip * w * 0.226;
    const P = (a, b, c) => [x + a, y + b, z + c],
      q = (p, t, c = white, rect, sh) =>
        face(
          p.map((v) => P(...v)),
          t,
          c,
          rect,
          sh,
        );
    function wall(a, b, zz, width, height, t, c = white, sh) {
      q(
        [
          [a - width / 2, b + height / 2, zz],
          [a + width / 2, b + height / 2, zz],
          [a + width / 2, b - height / 2, zz],
          [a - width / 2, b - height / 2, zz],
        ],
        t,
        c,
        undefined,
        sh,
      );
    }
    function box(a, b, zz, W, H, L, t = 15, c = white) {
      const l = a - W / 2,
        r = a + W / 2,
        lo = b - H / 2,
        hi = b + H / 2,
        n = zz - L / 2,
        s = zz + L / 2;
      wall(a, b, n, W, H, t, c);
      q(
        [
          [l, hi, s],
          [l, hi, n],
          [l, lo, n],
          [l, lo, s],
        ],
        t,
        shade(c, 0.85),
      );
      q(
        [
          [r, hi, n],
          [r, hi, s],
          [r, lo, s],
          [r, lo, n],
        ],
        t,
        shade(c, 0.92),
      );
      q(
        [
          [l, hi, s],
          [r, hi, s],
          [r, hi, n],
          [l, hi, n],
        ],
        t,
        c,
      );
    }
    const edge = hillside ? -4.24 : -3.4,
      W = spacing + 0.016;
    // Contiguous retaining base and converging stone courses keep the hillside anchored.
    box(0, -25.09, edge + 4.3, W, 50, 8.6, 10, [0.64, 0.7, 0.66]);
    if (hillside) {
      // A lower planted verge meets the stonework and slopes toward the valley floor.
      // Endpoints are shared across plots even where garden terraces step in height.
      const profile = [
        [1.32, -2.21],
        [-1.22, -2.56],
        [-2.65, -3.19],
        [-4.1, -4.68],
        [-5.8, -6.55],
        [-7.2, -7.3],
      ];
      const seam = (n) =>
        -0.46 + 0.054 * (n * 4.7 - 15) + 1.16 * sin(n * 0.57) - 4.04;
      for (let k = 0; k < profile.length - 1; k++) {
        const [z0, b0] = profile[k],
          [z1, b1] = profile[k + 1],
          l = -W / 2,
          r = W / 2;
        const y0 = seam(i - 0.5) - y,
          y1 = seam(i + 0.5) - y;
        q(
          [
            [l, y0 + b0, 10.8 - z + edge + z0],
            [r, y1 + b0, 10.8 - z + edge + z0],
            [r, y1 + b1, 10.8 - z + edge + z1],
            [l, y0 + b1, 10.8 - z + edge + z1],
          ],
          8,
          k < 2 ? [0.84, 1, 0.72] : [0.7, 0.87, 0.66],
          undefined,
          [0.91, 0.78, 1.08, 0.97],
        );
        if (k < 3) {
          for (let j = 0; j < 4; j++) {
            const u = (j + 0.5) / 4,
              v = 0.35 + 0.24 * sin(i * 2 + j),
              yy = (1 - u) * y0 + u * y1 + b0 + (b1 - b0) * v;
            blades(
              x + l + u * W,
              y + yy - 0.07,
              10.8 + edge + z0 + (z1 - z0) * v,
              0.82,
              0.22,
              12,
              974 + i * 33 + j * 5 + k,
              0.39 + 0.12 * (j % 2),
              k === 0,
            );
          }
        }
      }
      q(
        [
          [-W / 2, seam(i - 0.5) - y - 7.3, 10.8 - z + edge - 7.19],
          [W / 2, seam(i + 0.5) - y - 7.3, 10.8 - z + edge - 7.19],
          [W / 2, -50, 10.8 - z + edge - 7.19],
          [-W / 2, -50, 10.8 - z + edge - 7.19],
        ],
        10,
        [0.39, 0.49, 0.4],
      );
    }
    for (let row = 0; row < 8; row++) {
      const zoff = edge - 0.005 - row * 0.002,
        hh = 1.35,
        top = -2.33 - row * hh;
      wall(
        0,
        top - hh * 0.5,
        zoff,
        W,
        hh,
        10,
        shade([0.77, 0.82, 0.75], 1 - row * 0.035),
      );
    }
    wall(
      0,
      -1.18,
      edge - 0.029,
      W,
      2.37,
      10,
      [0.83, 0.86, 0.77],
      [0.81, 0.81, 1, 1],
    );
    box(0, -0.077, edge + 3.91, W, 0.16, 7.83, 8);
    box(0, -0.112, edge, W, 0.16, 0.21, 10, [0.83, 0.79, 0.67]);
    for (let j = 0; j < 6; j++) {
      const a = -spacing / 2 + j * 0.83;
      wall(
        a,
        -2.84 - 0.21 * j,
        edge - 0.022,
        0.62,
        0.056,
        10,
        [0.72, 0.77, 0.68],
      );
    }
    // Small fan-shaped ferns grow from irregular cracks in the old retaining wall.
    for (let j = 0; j < 4; j++) {
      const px = (rnd() - 0.5) * (W - 0.3),
        py = -0.22 - rnd() * 1.12,
        pz = edge - 0.12;
      for (let k = -4; k <= 4; k++) {
        const lean = k * 0.055,
          fall = 0.21 + rnd() * 0.33;
        q(
          [
            [px, py, pz],
            [px + lean * 0.4 - 0.026, py - 0.16, pz - 0.02],
            [px + lean, py - fall, pz - 0.03],
          ],
          8,
          [0.58, 0.94, 0.58],
        );
        for (let n = 1; n <= 4; n++) {
          const t = n / 5,
            dx = px + lean * t,
            dy = py - fall * t;
          for (const side of [-1, 1])
            q(
              [
                [dx, dy, pz - 0.04],
                [dx + side * 0.087 * (1 - t * 0.7), dy + 0.025, pz - 0.046],
                [dx + lean * 0.12, dy - 0.056, pz - 0.04],
              ],
              8,
              [0.79, 1.14, 0.69],
            );
        }
      }
    }
    box(0, 0.079, 0, w + 0.18, 0.16, depth + 0.13, 10);
    box(0, h / 2 + 0.12, 0, w, h, depth, tile);
    wall(0, 0.24, f - 0.014, w, 0.21, 4, [0.72, 0.68, 0.61]);
    wall(0, h - 0.025, f - 0.019, w, 0.29, tile, white, [0.55, 0.55, 1, 1]); // eave shadow
    const e = h + 0.14,
      high = e + 0.64 + 0.26 * rnd(),
      a = w / 2 + 0.17,
      n = f - 0.22,
      s = -f + 0.2;
    function roof(front) {
      if (front) {
        q(
          [
            [-a, e, s],
            [0, high, s],
            [0, high, n],
            [-a, e, n],
          ],
          metal,
          [0.91, 0.91, 0.89],
        );
        q(
          [
            [0, high, s],
            [a, e, s],
            [a, e, n],
            [0, high, n],
          ],
          metal,
          [1.07, 1.04, 1],
        );
        q(
          [
            [-w / 2, e, f],
            [0, high - 0.07, f],
            [w / 2, e, f],
          ],
          tile,
        );
        for (const side of [-1, 1]) {
          q(
            [
              [0, high, n - 0.02],
              [side * a, e, n - 0.02],
              [side * a, e - 0.09, n - 0.02],
              [0, high - 0.09, n - 0.02],
            ],
            15,
            bone,
          );
        }
        box(0, high + 0.015, 0, 0.09, 0.059, s - n, 6);
        wall(0, e + 0.17, f - 0.02, 0.46, 0.28, 13, dark);
        for (let k = 0; k < 3; k++)
          wall(0, e + 0.08 + k * 0.082, f - 0.029, 0.42, 0.018, 15, bone);
      } else {
        const rr = a - (hip ? 0.7 : 0);
        q(
          [
            [-rr, high, 0],
            [rr, high, 0],
            [a, e, n],
            [-a, e, n],
          ],
          metal,
        );
        q(
          [
            [rr, high, 0],
            [-rr, high, 0],
            [-a, e, s],
            [a, e, s],
          ],
          metal,
          [0.83, 0.85, 0.86],
        );
        for (const side of [-1, 1])
          q(
            [
              [side * a, e, n],
              [side * rr, high, 0],
              [side * a, e, s],
            ],
            hip ? metal : tile,
          );
        box(0, e - 0.034, n, 2 * a, 0.108, 0.093, 15, bone);
        box(0, high, 0, rr * 2, 0.076, 0.13, 6);
      }
    }
    roof(frontGable);
    // Fascia, downpipe and its collars have their own profiles against the wall.
    box(
      flip * (w / 2 - 0.075),
      h * 0.48,
      f - 0.062,
      0.061,
      h * 0.97,
      0.067,
      6,
      [0.69, 0.75, 0.78],
    );
    for (let j = 0; j < 3; j++)
      box(
        flip * (w / 2 - 0.075),
        0.23 + j * 0.63,
        f - 0.073,
        0.092,
        0.032,
        0.081,
        15,
        bone,
      );
    if (!frontGable)
      box(0, e - 0.083, n - 0.052, 2 * a, 0.054, 0.06, 6, [0.75, 0.79, 0.83]);
    const splitter = (dx, dy, zz, W, H, cols, t) => {
      // A deep reveal, separate sill, window sash and panes reflecting the garden.
      box(dx, dy, zz, W + 0.13, H + 0.12, 0.125, 15, [0.76, 0.73, 0.65]);
      wall(dx, dy, zz - 0.068, W + 0.018, H + 0.01, 15, dark);
      const pane = W / cols;
      for (let j = 0; j < cols; j++) {
        const px = dx - W / 2 + pane * (j + 0.5);
        wall(
          px,
          dy,
          zz - 0.073,
          pane - 0.047,
          H - 0.071,
          t,
          white,
          [0.76, 0.76, 1.04, 1.04],
        );
      }
      wall(dx, dy + 0.14, zz - 0.081, W, 0.029, 15, bone);
      box(dx, dy - H / 2 - 0.055, zz - 0.022, W + 0.24, 0.08, 0.26, 15, bone);
      wall(
        dx,
        dy - H / 2 - 0.138,
        zz + 0.029,
        W + 0.16,
        0.069,
        tile,
        [0.62, 0.61, 0.6],
      );
    };
    splitter(
      -dX,
      1.12,
      f - 0.04,
      w * 0.358,
      0.83 + 0.1 * (i % 2),
      2 + (i % 2),
      i % 3 ? 12 : 14,
    );
    box(dX, 0.912, f - 0.026, 0.89, 1.61, 0.086, 13, dark);
    wall(dX, 0.916, f - 0.074, 0.747, 1.52, 13, accent);
    for (let j = 0; j < 2; j++)
      for (const dx of [-0.171, 0.171]) {
        wall(
          dX + dx,
          0.59 + 0.65 * j,
          f - 0.084,
          0.275,
          0.5,
          13,
          shade(accent, 0.72),
        );
        wall(
          dX + dx,
          0.57 + 0.65 * j,
          f - 0.087,
          0.246,
          0.44,
          j === 1 && i % 4 === 1 ? 14 : 13,
          j === 1 && i % 4 === 1 ? white : accent,
        );
      }
    box(dX + 0.28, 0.89, f - 0.111, 0.09, 0.038, 0.068, 15, [1, 0.82, 0.38]);
    const pw = i % 3 === 0 ? w + 0.09 : 1.53,
      pc = i % 3 === 0 ? 0 : dX;
    box(pc, 0.089, f - 0.36, pw, 0.17, 0.85, 9);
    box(dX, 0.045, f - 0.91, 0.97, 0.09, 0.43, 9);
    const cz = f - 0.91,
      ch = 1.87;
    for (const side of [-1, 1]) {
      const px = pc + side * (pw / 2 - 0.085);
      box(px, ch / 2, cz, 0.074, ch, 0.078, 11, bone);
      box(px, 0.25, cz, 0.116, 0.48, 0.117, 4);
    }
    q(
      [
        [pc - pw / 2, ch + 0.28, f],
        [pc + pw / 2, ch + 0.28, f],
        [pc + pw / 2 + 0.07, ch, cz - 0.11],
        [pc - pw / 2 - 0.07, ch, cz - 0.11],
      ],
      i % 4 === 0 ? 11 : 6,
      shade(accent, 1.26),
    );
    box(pc, ch - 0.03, cz - 0.11, pw + 0.14, 0.09, 0.085, 15, bone);
    for (let k = 0; k < 3; k++)
      box(dX, 0.018, edge + 0.29 + k * 0.41, 0.82 - 0.044 * k, 0.052, 0.315, 9);
    const chimney = -flip * w * 0.28;
    if (i % 3 !== 1) {
      box(chimney, high - 0.03, 0.43, 0.32, 0.72, 0.39, 4);
      box(chimney, high + 0.345, 0.43, 0.41, 0.1, 0.47, 10);
    }
    if (i % 4 === 0) {
      const tx = flip * (w * 0.5 + 0.17);
      box(tx, 0.48, f + 0.4, 0.37, 0.96, 0.55, 15, [0.23, 0.42, 0.32]);
      for (let k = 0; k < 5; k++)
        box(
          tx,
          0.19 + 0.16 * k,
          f + 0.4,
          0.39,
          0.035,
          0.57,
          15,
          [0.2, 0.36, 0.28],
        );
    }
    if (i % 4 === 2 || i % 4 === 3) {
      // A short painted garden fence leaves the approach to the front door clear.
      const bx = -dX,
        fz = edge + 0.21,
        col = i % 2 ? bone : shade(accent, 1.34);
      for (const level of [0.23, 0.46])
        box(bx, level, fz, 1.49, 0.071, 0.064, 13, col);
      for (let k = 0; k < 7; k++) {
        const dx = bx - 0.69 + k * 0.23;
        box(dx, 0.31, fz - 0.047, 0.108, 0.62, 0.07, 11, col);
        q(
          [
            [dx - 0.054, 0.62, fz - 0.083],
            [dx, 0.71, fz - 0.083],
            [dx + 0.054, 0.62, fz - 0.083],
          ],
          11,
          col,
        );
      }
    }
    if (i % 4 === 1) {
      // A washing line in the side yard, seen between the eaves and the trees.
      const poleX = -flip * (w / 2 + 0.16),
        zz = f + 0.13;
      box(poleX, 1.04, zz, 0.056, 2.08, 0.056, 13);
      box(poleX, 1.97, zz - 0.88, 0.024, 0.025, 1.8, 15);
      for (let j = 0; j < 3; j++) {
        let z0 = zz - 0.16 - j * 0.52;
        q(
          [
            [poleX, 1.96, z0],
            [poleX, 1.96, z0 - 0.43],
            [poleX + 0.12, 1.44, z0 - 0.41],
            [poleX + 0.1, 1.51, z0],
          ],
          11,
          [bone, accent, [0.9, 0.52, 0.34]][j],
        );
      }
    }
    // Flower boxes and low walls vary the street silhouette without obscuring play.
    const bx = -dX;
    box(bx, 0.14, f - 0.41, 1.03, 0.27, 0.38, 4);
    blades(
      x + bx,
      y + 0.277,
      z + f - 0.41,
      0.91,
      0.28,
      19,
      136 + i,
      0.29,
      true,
    );
    blades(
      x,
      y + 0.003,
      z + edge + 0.71,
      spacing - 0.13,
      1.26,
      85,
      780 + i,
      0.38,
      true,
      x + dX,
    );
    blades(
      x,
      y + 0.016,
      z + edge + 0.19,
      spacing,
      0.27,
      43,
      3674 + i,
      0.56,
      false,
      x + dX,
    );
    if (i % 3 !== 0) {
      const end = -flip * (spacing * 0.5 - 0.14);
      box(end, 0.255, edge + 0.63, 0.143, 0.51, 1.05, 4);
      box(end, 0.526, edge + 0.63, 0.189, 0.055, 1.1, 10);
    }
  }

  function finish() {
    const wind = new D.ShaderMaterial(
      "Umlazi grass in the breeze",
      scene,
      {
        vertexSource: `precision highp float;attribute vec3 position;attribute vec4 color;attribute float flex;uniform mat4 worldViewProjection;uniform float clock;uniform float breeze;varying vec4 tint;void main(){vec3 p=position;float wave=sin(p.x*.71+p.z*.33-clock*1.84)+.38*sin(p.x*2.1+clock*2.47);p.x+=flex*flex*wave*breeze;p.z+=flex*.07*sin(clock*1.71+p.x*.4);gl_Position=worldViewProjection*vec4(p,1.);tint=color;}`,
        fragmentSource: `precision mediump float;varying vec4 tint;void main(){gl_FragColor=tint;}`,
      },
      {
        attributes: ["position", "color", "flex"],
        uniforms: ["worldViewProjection", "clock", "breeze"],
      },
    );
    wind.backFaceCulling = false;
    wind.setFloat("clock", 0);
    wind.setFloat("breeze", 0.25);
    function make(groups, grass) {
      for (const [k, b] of groups) {
        const m = new D.Mesh(
            (grass ? "Living grass" : "Street homes") + " · " + k,
            scene,
          ),
          v = new D.VertexData();
        v.positions = b.p;
        v.indices = b.idx;
        v.colors = b.c;
        if (!grass) {
          v.uvs = b.uv;
          const n = [];
          D.VertexData.ComputeNormals(b.p, b.idx, n);
          v.normals = n;
        }
        v.applyToMesh(m);
        if (grass) m.setVerticesData("flex", b.flex, false, 1);
        m.parent = root;
        m.material = grass ? wind : atlas;
        m.isPickable = false;
      }
    }
    make(bins, false);
    make(grassBins, true);
    return (t, b = 0.35) => {
      wind.setFloat("clock", t);
      wind.setFloat("breeze", 0.27 + 0.36 * b);
    };
  }
  return { house, blades, finish };
}
