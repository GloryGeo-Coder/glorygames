// Shared Mamelodi match. Detailed supporter models are built once per outfit.
// Thin instances keep the terraces to one draw per outfit, even during the wave.
const { sin, cos, PI } = Math;
const ink = 0x162238,
  white = 0xfff5da,
  gold = 0xffbd26,
  green = 0x08836b,
  red = 0xe84c45,
  blue = 0x1674b3;
const skin = [0x723f2c, 0xa96139, 0x472b23, 0xc88052, 0x8a4628, 0x593025];
const kits = [gold, green, white, blue, red, 0x722f74, 0x0c5956, 0xf48829];
function face(s, o, i, y, c, cap) {
  const { ball: B, box: b } = s,
    k = skin[i % 6],
    hair = i % 3 ? 0x201927 : 0x402024;
  B(o, k, 0, y, 0, 0.51, 0.56, 0.48);
  for (const d of [-1, 1]) {
    B(o, k, d * 0.24, y - 0.016, 0, 0.096, 0.13, 0.085);
    b(o, white, d * 0.1, y + 0.002, -0.219, 0.088, 0.061, 0.022);
    b(o, ink, d * 0.094, y + 0.003, -0.233, 0.043, 0.056, 0.014);
    b(o, hair, d * 0.104, y + 0.07, -0.218, 0.11, 0.028, 0.018, d * 0.14);
    if (i % 3 === 0)
      b(o, c, d * 0.14, y - 0.071, -0.21, 0.097, 0.035, 0.014, d * 0.23);
  }
  b(o, white, 0, y - 0.122, -0.217, 0.12, 0.034, 0.019);
  B(o, hair, 0, y + 0.178, 0.035, 0.545, 0.31, 0.48);
  if (cap && i % 5 === 0) {
    B(o, c, 0, y + 0.19, 0, 0.58, 0.34, 0.55);
    b(o, ink, 0, y + 0.13, -0.21, 0.57, 0.054, 0.31);
    b(o, white, 0, y + 0.22, -0.265, 0.12, 0.078, 0.02);
  } else if (i % 4 === 1)
    for (const d of [-1, 1])
      B(o, hair, d * 0.22, y + 0.285, 0.035, 0.27, 0.26, 0.27);
  else if (i % 4 === 2) {
    for (let j = -2; j <= 2; j++)
      B(o, hair, j * 0.1, y + 0.22 + 0.08 * cos(j), -0.06, 0.19, 0.22, 0.35);
    b(o, c, 0, y + 0.125, -0.233, 0.49, 0.055, 0.044);
  } else if (i % 4 === 3) {
    for (let j = -2; j <= 2; j++)
      B(o, hair, j * 0.102, y + 0.23, -0.08, 0.104, 0.17, 0.32);
    for (const d of [-1, 1])
      B(o, hair, d * 0.22, y - 0.09, 0.12, 0.12, 0.56, 0.14);
  } else if (cap) {
    s.tube(o, c, 0, y + 0.22, 0, 0.55, 0.26, 0.55);
    s.tube(o, white, 0, y + 0.145, 0, 0.67, 0.052, 0.67);
  }
}
function supporter(s, o, i, arms) {
  const { ball: B, box: b } = s,
    c = kits[i % 8],
    trim = i % 3 ? white : gold,
    k = skin[i % 6];
  for (const d of [-1, 1]) {
    b(o, ink, d * 0.135, 0.25, 0, 0.21, 0.49, 0.24);
    b(o, white, d * 0.135, 0.058, -0.045, 0.21, 0.11, 0.31);
  }
  B(o, c, 0, 0.76, 0, 0.65, 0.83, 0.41);
  b(o, trim, 0, 0.78, -0.203, 0.54, 0.07, 0.026);
  b(o, trim, 0.14, 0.92, -0.181, 0.079, 0.093, 0.04);
  face(s, o, i, 1.31, c, true);
  s.tube(o, trim, 0, 1.053, 0, 0.42, 0.086, 0.36);
  b(o, trim, -0.15, 0.91, -0.204, 0.095, 0.31, 0.044, -0.18);
  for (const d of [-1, 1]) {
    const raised = i % 3 === 0 || (d === 1 && i % 3 === 1);
    B(arms, c, d * 0.303, 0.929, 0, 0.218, 0.24, 0.26);
    b(
      arms,
      k,
      d * 0.35,
      raised ? 1.138 : 0.82,
      -0.055,
      0.129,
      0.47,
      0.145,
      d * (raised ? -0.18 : 0.18),
    );
    B(arms, k, d * 0.39, raised ? 1.39 : 0.605, -0.055, 0.16, 0.18, 0.158);
  }
  if (i % 3 === 0) {
    b(arms, trim, 0, 1.68, -0.056, 1.06, 0.15, 0.06);
    for (let j = -3; j <= 3; j++)
      b(arms, c, j * 0.14, 1.68, -0.091, 0.084, 0.15, 0.02);
    for (const d of [-1, 1])
      b(arms, trim, d * 0.39, 1.52, -0.05, 0.11, 0.24, 0.035);
  } else if (i % 3 === 1) {
    b(arms, ink, 0.39, 1.58, -0.08, 0.034, 0.79, 0.035);
    b(arms, c, 0.56, 1.827, -0.08, 0.35, 0.28, 0.036);
    b(arms, trim, 0.56, 1.83, -0.104, 0.35, 0.061, 0.013);
  } else if (i % 2 === 0) {
    s.tube(o, green, 0, 0.65, -0.29, 0.55, 0.44, 0.55);
    for (const h of [0.43, 0.86])
      s.tube(o, gold, 0, h, -0.29, 0.58, 0.047, 0.58);
  }
}
function terraces(s, root, under) {
  // Distant faces occupy only a few pixels. Use low-poly geometry there and keep rounded models at the rail.
  const variants = 32,
    groups = [],
    distant = { ...s, ball: s.gem, tube: s.box };
  for (let i = 0; i < variants; i++) {
    const o = s.joint(root),
      arms = s.joint(root);
    const style = i % 16;
    supporter(i < 16 ? s : distant, o, style, arms);
    groups.push({ o, arms, seats: [], i: style });
  }
  s.flush();
  function seat(x, y, z, n, size, near = false) {
    const i = (((n % 16) + 16) % 16) + (near ? 0 : 16);
    groups[i].seats.push({
      x,
      y,
      z,
      size,
      near,
      phase: x * 0.57 + z * 0.71 + n * 0.033,
      angle: 0.28 * sin(n * 31),
    });
  }
  // Leave sightlines through the front rows. Separate small groups line the rail.
  for (let j = 0; j < 136; j++)
    for (let r = 0; r < 4; r++) {
      if ((j * 13 + r * 7) % 19 === 0) continue;
      seat(
        j * 1.12 - 15 + (r % 2) * 0.33,
        (under ? -0.3 : 0.06) + r * 0.34,
        21 + r,
        j * 17 + r * 29 + Math.floor(j / 6) * 7,
        0.86 + 0.12 * sin(j * 17 + r),
      );
    }
  for (let i = 0; i < 14; i++) {
    const x = 10 * i - 7;
    for (let j = 0; j < 4; j++) {
      const px = x + j * 1.06 + (under ? 4.3 : 0);
      if (
        !under &&
        [-5, 14, 29, 47, 59, 76, 88, 113, 123].some(
          (t) => Math.abs(px - t) < 0.94,
        )
      )
        continue;
      seat(px, -0.29, under ? 6.35 : 5.8, 13 * i + 5 * j, 1.05, true);
      s.shadow(root, px, -0.28, under ? 6.35 : 5.8, 1.04, 0.62);
    }
    if (under)
      for (let r = 0; r < 3; r++)
        for (let j = 0; j < 9; j++)
          seat(
            x - 7.4 + j * 1.1,
            8.32 + r * 0.48,
            2 + r * 1.2,
            i * 17 + j * 5 + r * 3,
            0.94,
          );
  }
  for (const group of groups) {
    const mesh = group.o.getChildMeshes()[0];
    mesh.name = "Supporter section";
    mesh.alwaysSelectAsActive = true;
    group.hands = group.arms.getChildMeshes()[0];
    group.hands.name = "Cheering arms";
    group.hands.alwaysSelectAsActive = true;
    group.pose = new Float32Array(group.seats.length * 16);
    group.hands.thinInstanceSetBuffer("matrix", group.pose, 16, false);
    group.mesh = mesh;
    group.data = new Float32Array(group.seats.length * 16);
    mesh.thinInstanceSetBuffer("matrix", group.data, 16, false);
  }
  return (cx, width, t, cheer) => {
    for (const { mesh, seats, data, hands, pose, i } of groups) {
      let count = 0;
      for (const a of seats) {
        if (Math.abs(a.x - cx) > width * (0.54 + a.z / 23) + 1.6) continue;
        const beat = Math.max(0, sin(t * 6.1 + a.phase)),
          wave = Math.max(0, sin(t * 2 - a.x * 0.33)),
          h = beat * (cheer ? 0.25 : 0.07) + wave ** 5 * 0.16;
        const yaw = a.angle + 0.14 * sin(2 * t + a.phase),
          k = a.size,
          j = count++ * 16;
        data[j] = k * cos(yaw);
        data[j + 2] = -k * sin(yaw);
        data[j + 5] = k * (1 + 0.028 * beat);
        data[j + 8] = k * sin(yaw);
        data[j + 10] = k * cos(yaw);
        data[j + 12] = a.x + 0.045 * sin(3 * t + a.phase);
        data[j + 13] = a.y + (a.near && !cheer ? 0 : h);
        data[j + 14] = a.z;
        data[j + 15] = 1;
        // Roll the arm rig around shoulder height. Scarf holders sway, flag carriers wave and drummers keep time.
        const roll =
            (i % 3 === 0 ? 0.14 : 0.22) *
            sin(t * (i % 3 === 1 ? 4.8 : 3.1) + a.phase),
          cr = cos(roll),
          sr = sin(roll),
          sway = 0.93 * sr * k;
        pose[j] = data[j] * cr;
        pose[j + 1] = k * sr;
        pose[j + 2] = data[j + 2] * cr;
        pose[j + 4] = -data[j] * sr;
        pose[j + 5] = data[j + 5] * cr;
        pose[j + 6] = -data[j + 2] * sr;
        pose[j + 8] = data[j + 8];
        pose[j + 10] = data[j + 10];
        pose[j + 12] = data[j + 12] + sway * cos(yaw);
        pose[j + 13] =
          data[j + 13] +
          0.93 * k * (1 - cr) +
          (i % 3 === 2 ? 0.09 : 0.045) * sin(8 * t + a.phase);
        pose[j + 14] = data[j + 14] - sway * sin(yaw);
        pose[j + 15] = 1;
      }
      for (const part of [mesh, hands]) {
        part.setEnabled(count > 0);
        part.thinInstanceCount = count;
        if (count) part.thinInstanceBufferUpdated("matrix");
      }
    }
  };
}
// Articulated team kits, boots, socks and keeper gloves. Local forward is -Z.
function athlete(s, parent, i, c, keeper = false, official = false) {
  const { joint: J, box: b, gem: B } = s,
    o = J(parent),
    body = J(o, 0, 0.94),
    parts = [],
    k = skin[i % 6],
    trim = c === gold ? ink : white;
  body.name = official
    ? "Touchline official"
    : keeper
      ? "Goalkeeper"
      : "Outfield player";
  s.shadow(o, 0, 0.036, 0, 1.32, 0.7);
  face({ ...s, ball: s.gem }, body, i, 0.62, c, false);
  B(body, c, 0, 0.06, 0, 0.64, 0.75, 0.42);
  b(body, ink, 0, -0.23, 0, 0.51, 0.2, 0.36);
  for (const d of [-1, 1]) {
    b(body, trim, d * 0.1, 0.19, -0.202, 0.056, 0.16, 0.026, -d * 0.52);
    const arm = J(body, d * 0.324, 0.25),
      leg = J(o, d * 0.14, 0.68),
      shin = J(leg, 0, -0.29);
    B(arm, c, 0, -0.066, 0, 0.2, 0.28, 0.22);
    b(arm, k, 0, -0.26, 0, 0.124, 0.32, 0.14);
    B(arm, keeper ? gold : k, 0, -0.44, -0.024, 0.16, 0.17, 0.18);
    b(leg, ink, 0, -0.096, 0, 0.22, 0.23, 0.25);
    b(leg, k, 0, -0.24, 0, 0.15, 0.17, 0.165);
    b(shin, c, 0, -0.16, 0, 0.152, 0.32, 0.16);
    b(shin, trim, 0, -0.076, 0, 0.158, 0.042, 0.17);
    b(shin, ink, 0, -0.326, -0.07, 0.17, 0.135, 0.32);
    if (official && d === 1) {
      b(arm, white, 0, -0.68, 0, 0.029, 0.54, 0.03);
      b(arm, gold, 0.14, -0.83, 0, 0.28, 0.26, 0.04);
      b(arm, red, 0.14, -0.83, -0.026, 0.29, 0.068, 0.02, 0.66);
    }
    parts.push({ arm, leg, shin, d });
  }
  return (x, z, t, heading, speed, kick = 0, reach = 0) => {
    o.position.set(x, -0.302, z);
    o.rotation.y = heading;
    const step = sin(t * 8 + i) * speed;
    body.position.y = 0.94 + 0.048 * Math.abs(step);
    body.rotation.z = reach * 0.33;
    for (const { arm, leg, shin, d } of parts) {
      leg.rotation.x = d * step * 0.69 + (d === 1 ? kick * 1.19 : 0);
      shin.rotation.x = -0.08 - Math.max(0, -d * step) * 0.78;
      arm.rotation.x = -d * step * 0.68 + 0.18;
      arm.rotation.z = d * (0.18 + kick * 0.43 + reach * 1.78);
    }
  };
}
export function matchDay(s, root, under) {
  const crowd = terraces(s, root, under),
    { joint: J, box: b, ball: B, gem: G } = s,
    fields = [];
  for (let i = 0; i < 5; i++) {
    const x = 4 + i * 28,
      o = J(root, x, 0, 0);
    if (under) {
      b(o, ink, 0, -0.48, 22, 28, 0.36, 4);
      for (let r = 0; r < 4; r++)
        b(o, r % 2 ? green : gold, 0, -0.5 + r * 0.34, 21 + r, 28, 0.4, 1);
    }
    for (const d of [-1, 1]) b(o, white, d * 3, 1.04, 18, 0.12, 2.68, 0.12);
    b(o, white, 0, 2.36, 18, 6.12, 0.12, 0.12);
    for (let j = -10; j <= 10; j++)
      b(o, white, j * 0.3, 1, 18.12, 0.012, 2.62, 0.014);
    for (let j = 0; j < 9; j++) b(o, white, 0, j * 0.3, 18.13, 6, 0.014, 0.014);
    for (const d of [-1, 1])
      b(o, white, d * 5.6, -0.292, 15.55, 0.08, 0.02, 5.2);
    b(o, white, 0, -0.292, 13, 11.2, 0.02, 0.085);
    // Penalty arc and spot tie the passing drill to each marked practice goal.
    for (let n = 0; n < 20; n++) {
      const a = ((n + 0.5) * PI) / 20;
      b(
        o,
        white,
        2.25 * cos(a),
        -0.29,
        13 - 2.25 * sin(a),
        0.36,
        0.016,
        0.065,
        0,
        0,
        PI / 2 + a,
      );
    }
    b(o, white, 0, -0.287, 14.5, 0.22, 0.015, 0.22);
    const players = [gold, gold, blue, blue, green, red, gold, blue].map(
      (c, j) => athlete(s, o, i * 8 + j, c, j === 4, j === 5),
    );
    const ball = J(o),
      shade = J(o);
    s.shadow(shade, 0, 0, 0, 0.73, 0.39);
    B(ball, white, 0, 0, 0, 0.53, 0.53, 0.53);
    for (let j = 0; j < 5; j++)
      G(
        ball,
        ink,
        0.175 * cos(j * 1.257),
        0.175 * sin(j * 1.257),
        -0.16,
        0.155,
        0.155,
        0.16,
      );
    G(ball, ink, 0, 0, -0.256, 0.14, 0.14, 0.036);
    fields.push((cx, width, t, cheer) => {
      o.setEnabled(Math.abs(cx - x) < width * 1.22 + 11);
      if (!o.isEnabled()) return;
      const time = t + i * 0.84,
        u = time % 6,
        pass = u < 3 ? u / 3 : (6 - u) / 3,
        travel = Math.min(1, Math.max(0, (pass - 0.13) / 0.74)),
        arc = 4 * travel * (1 - travel);
      const l = -5 + 0.62 * cos(time * 1.7),
        r = 4.8 + 0.74 * sin(time * 1.44);
      const bx = l + 0.52 + (r - l - 1.04) * travel,
        bz = 10.3 + 2.1 * travel;
      ball.position.set(
        bx,
        -0.026 +
          arc * (i % 2 ? 0.78 : 0.49) +
          0.13 * Math.abs(sin(travel * PI * 3)),
        bz,
      );
      ball.rotation.z = -bx * 3.8;
      shade.position.set(bx, -0.277, bz);
      const pulse = (k) => Math.max(0, 1 - Math.abs(u - k) * 4);
      players[0](l, 10.3, time, -1.8, 0.34, pulse(0.39));
      players[1](r, 12.4, time, 1.33, 0.4, pulse(3.39));
      players[2](bx * 0.47 + 1, 14.5, time, -0.94 * cos(time), 0.89);
      players[3](-7 + 2 * sin(time * 1.3), 13.25, time, -1.27, 0.9);
      players[4](
        bx * 0.31,
        17.1,
        time,
        0,
        0.49,
        0,
        cheer ? 1 : 0.32 + 0.45 * arc,
      );
      players[5](
        7 + 2 * sin(time * 0.8),
        8.8,
        time,
        -PI + 0.8 * cos(time * 0.8),
        0.65,
        0,
        cheer ? 0.75 : 0,
      );
      players[6](10 + 2 * cos(time), 15, time, 1.4, 0.88);
      players[7](12 + 1.8 * cos(time + 0.5), 11, time, 1.23, 0.96);
    });
  }
  s.flush();
  return (cx, width, t, cheer) => {
    crowd(cx, width, t, cheer);
    for (const run of fields) run(cx, width, t, cheer);
  };
}
