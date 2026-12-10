import { festivalStage } from "./festival-stage.mjs";
import { centres, decks, notes, beat } from "./circle.mjs";
const ink = 0x211632,
  cream = 0xffebc8,
  gold = 0xffb637,
  cyan = 0x31e8ff,
  pink = 0xff58d6,
  colors = [cyan, pink, gold],
  { sin, cos, PI } = Math;
export function circleScene(canvas, existing) {
  const { engine, scene, sky, cam, s, sign, root, hero } = festivalStage(
    canvas,
    existing,
    true,
    "thembisa-vista.webp",
  );
  const D = BABYLON,
    { joint: J, box: b, tube: T, ball: B, gem: G, round: R, glow, panel } = s,
    moves = [],
    groups = [];
  scene.fogColor = new D.Color3(0.35, 0.24, 0.55);
  scene.fogEnd = 60;
  scene.lights[1].diffuse = new D.Color3(1, 0.65, 0.41);
  scene.lights[2].diffuse = new D.Color3(0.47, 0.65, 1);
  function group(x, z = 0) {
    const o = J(root, x, 0, z);
    groups.push(o);
    return o;
  }
  // Draw the same outlined shapes on the stage, deck fascia and the demonstration board.
  const mats = new Map();
  function symbol(o, n, x, y, z, size, flat = false) {
    if (!mats.has(n)) {
      const tex = new D.DynamicTexture("Neon inlay", 256, scene, true),
        c = tex.getContext(),
        color = ["#42ffff", "#ff70e1", "#ffce51"][n];
      c.fillStyle = "#211536";
      c.beginPath();
      c.arc(128, 128, 122, 0, 2 * PI);
      c.fill();
      c.strokeStyle = color;
      c.lineWidth = 6;
      c.shadowColor = color;
      c.shadowBlur = 16;
      c.stroke();
      c.beginPath();
      if (n === 1) c.arc(128, 128, 66, 0, 2 * PI);
      else {
        const count = n === 0 ? 3 : 4;
        for (let j = 0; j < count; j++) {
          const a = (j * 2 * PI) / count;
          c.lineTo(128 + 82 * sin(a), 128 - 82 * cos(a));
        }
        c.closePath();
      }
      c.lineWidth = 15;
      c.lineJoin = "round";
      c.stroke();
      c.strokeStyle = "white";
      c.lineWidth = 5;
      c.stroke();
      tex.hasAlpha = true;
      tex.update();
      const m = new D.StandardMaterial("Luminous shape", scene);
      m.disableLighting = true;
      m.emissiveTexture = tex;
      m.opacityTexture = tex;
      m.backFaceCulling = false;
      mats.set(n, m);
    }
    const p = D.MeshBuilder.CreatePlane("Dance symbol", { size }, scene);
    p.material = mats.get(n);
    p.parent = o;
    p.position.set(x, y, z);
    if (flat) p.rotation.x = PI / 2;
    return p;
  }
  function tree(o, x, z, seed) {
    const tr = J(o, x, 0, z);
    T(tr, 0x482b3d, 0, 2, 0, 0.52, 4, 0.55);
    for (let i = 0; i < 6; i++) {
      const a = i * 2.4 + seed,
        dx = cos(a) * 2.1,
        dz = sin(a) * 1.2,
        h = 4.6 + 0.8 * sin(i * 5);
      b(
        tr,
        0x503345,
        dx / 2,
        (h + 2) / 2,
        dz / 2,
        0.25,
        Math.hypot(dx, h - 2),
        0.34,
        -Math.atan2(dx, h - 2),
        Math.atan2(dz, h - 2),
      );
      const crown = J(tr, dx, h, dz);
      for (let j = 0; j < 105; j++) {
        const v = j * 2.4,
          r = Math.sqrt(j / 105),
          h = sin(j * 35.1);
        G(
          crown,
          [0xf1a4ff, 0xba56fa, 0x8a3fe3, 0xd685ff][j % 4],
          1.87 * r * cos(v),
          0.5 * h + 0.17,
          1.45 * r * sin(v) - 0.39,
          0.19,
          0.18,
          0.21,
        );
      }
      for (let j = 0; j < 34; j++) {
        const u = j * 2.4,
          r = Math.sqrt(j / 34),
          v = sin(j * 15 + seed);
        G(
          crown,
          [0x552588, 0x8038bc, 0xbc54ef, 0xec83fe][
            Math.min(3, Math.floor((v + 1) * 1.99))
          ],
          1.6 * r * cos(u),
          v * 0.47 + 0.25,
          1.3 * r * sin(u),
          1.05,
          0.86,
          1,
        );
      }
      moves.push((g, t) => (crown.rotation.z = 0.044 * sin(t + i)));
    }
  }
  function shop(o, x, side, k) {
    const a = J(o, x, 0, 7);
    a.rotation.y = side * 0.24;
    b(a, 0x453046, 0, -3, 0, 6, 6, 4);
    b(a, ink, 0, 1.83, 0, 6, 3.7, 4);
    panel(a, "brick.webp", 0, 1.8, -2.02, 6, 3.6);
    b(a, 0x704190, 0, 3.71, 0, 6.5, 0.2, 4.4);
    b(a, ink, 0, 1.45, -2.07, 4.6, 2.85, 0.13);
    for (let i = -2; i <= 2; i++) {
      b(a, 0xffae51, i * 0.85, 1.85, -2.15, 0.75, 1.37, 0.05);
      for (let j = 0; j < 4; j++)
        T(
          a,
          colors[(i + j + 4) % 3],
          i * 0.85 + j * 0.16 - 0.23,
          1.29,
          -2.24,
          0.1,
          0.28,
          0.11,
        );
    }
    b(a, 0x392544, 0, 1.06, -2.5, 4.9, 0.16, 1);
    glow(a, 0xff8824, 0, 1.9, -2.4, 6, 3);
    sign(
      a,
      [
        "KOTA CORNER",
        "NEO · DANCE",
        "VINYL & SOUL",
        "FRESH CUTS",
        "THEMBISA",
        "NIGHT MIX",
      ][k],
      0,
      3.31,
      -2.13,
      4.7,
      0.72,
    );
    for (let i = 0; i < 12; i++) {
      const c =
        k === 2 || k === 3
          ? i % 2
            ? 0x164b80
            : 0x18bdc4
          : i % 2
            ? 0x6a22ad
            : 0xba61e2;
      b(a, c, i * 0.5 - 2.75, 2.84, -2.68, 0.51, 0.1, 1.55, 0, -0.29);
      R(a, c, i * 0.5 - 2.75, 2.48, -3.41, 0.5, 0.35, 0.1);
      B(a, gold, i * 0.5 - 2.75, 2.31, -3.44, 0.09, 0.11, 0.09);
    }
  }
  decks.forEach(([l, r, y, amp], i) => {
    const o = group((l + r) / 2),
      w = r - l;
    o.position.y = y;
    b(o, ink, 0, amp ? -0.26 : -2, 0, w, amp ? 0.48 : 3.98, amp ? 2.5 : 6);
    if (!amp) {
      // Continue the retaining wall below the portrait camera, including on jumps.
      b(o, ink, 0, -10, 0, w, 12, 6);
      panel(o, "brick.webp", 0, -2.2, -3.01, w, 3.6);
      panel(o, "brick.webp", 0, -5.8, -3.01, w, 3.6);
      b(o, ink, 0, -2.48, -3.04, w, 1.58, 0.05);
      for (let j = 0; j < Math.floor(w); j++) {
        const x = j - w / 2 + 0.5;
        for (const side of [-1, 1]) {
          b(
            o,
            colors[(i + j) % 3],
            x + side * 0.22,
            -2.36,
            -3.09,
            0.15,
            0.67,
            0.035,
            -side * 0.76,
          );
          b(
            o,
            cream,
            x + side * 0.22,
            -2.78,
            -3.09,
            0.06,
            0.67,
            0.035,
            side * 0.76,
          );
        }
        G(o, colors[(i + j + 1) % 3], x, -2.54, -3.13, 0.19, 0.21, 0.06);
      }
      for (let j = 0; j < w * 2; j++) {
        const x = -w / 2 + 0.25 + j * 0.5;
        b(
          o,
          colors[j % 3],
          x,
          -1.18,
          -3.04,
          0.13,
          0.77,
          0.05,
          j % 2 ? 0.58 : -0.58,
        );
      }
    }
    for (let j = 0; j < Math.ceil(w * 3); j++)
      b(
        o,
        j % 2 ? 0x88526b : 0x765377,
        -w / 2 + ((j + 0.5) * w) / Math.ceil(w * 3),
        -0.045,
        0,
        w / Math.ceil(w * 3) - 0.012,
        0.09,
        amp ? 2.5 : 6,
      );
    b(o, amp ? cyan : gold, 0, -0.08, amp ? -1.26 : -3.04, w, 0.08, 0.06);
    if (amp) {
      sign(o, "JUMP  >", 0, -0.35, -1.27, 2, 0.42);
      moves.push((g) => (o.position.x = g.surface(i).l + w / 2));
    }
  });
  centres.forEach((x, k) => {
    const o = group(x),
      captain = k === 2;
    b(o, 0x513444, 0, -4, 7, 22, 8, 9);
    for (let j = 0; j < 32; j++) {
      const u = j * 0.69 - 10.7;
      b(o, 0x614363, u, 0.006, 6, 0.67, 0.015, 6.9);
    }
    panel(o, "brick.webp", 0, -3, 2.48, 22, 6);
    b(o, gold, 0, -0.12, 2.46, 22, 0.08, 0.06);
    // Festival bunting and warm footlights distinguish the final circle from the lessons.
    if (captain)
      for (const side of [-1, 1]) {
        for (let j = 0; j < 7; j++) {
          const pennant = J(o, side * (3.6 + j * 0.44), 5.44 + j * 0.12, 3.6);
          G(pennant, colors[j % 3], 0, 0, 0, 0.37, 0.54, 0.05);
          moves.push((g, t) => (pennant.rotation.x = 0.25 * sin(t * 2 + j)));
        }
        for (let j = 0; j < 4; j++) {
          const u = side * (1.45 + j * 0.54);
          B(o, gold, u, 0.22, 1.73, 0.12, 0.11, 0.08);
          glow(o, gold, u, 0.22, 1.65, 0.7, 0.55);
        }
      }
    shop(o, -7, -1, k * 2);
    shop(o, 7, 1, k * 2 + 1);
    tree(o, -6, 4, k);
    tree(o, 6, 6, k + 2);
    for (let j = -12; j <= 12; j++) {
      const y = 5.25 + 0.011 * j * j;
      b(o, ink, j * 0.55, y, 5, 0.57, 0.032, 0.04, j * 0.04);
      B(o, cream, j * 0.55, y - 0.11, 5, 0.11, 0.15, 0.12);
      if (j % 2 === 0) glow(o, gold, j * 0.55, y - 0.1, 4.91, 0.58, 0.58);
    }
    for (const side of [-1, 1]) {
      const a = J(o, side * 4.62, 0, 3.1);
      R(a, ink, 0, 1.21, 0, 1.06, 2.42, 0.9);
      for (const y of [0.65, 1.72]) {
        B(a, 0x694489, 0, y, -0.46, 0.92, 0.92, 0.12);
        const cone = J(a, 0, y, -0.54);
        B(cone, ink, 0, 0, 0, 0.81, 0.81, 0.1);
        B(cone, captain ? gold : pink, 0, 0, -0.07, 0.27, 0.27, 0.08);
        moves.push((g, t) =>
          cone.scaling.setAll(0.96 + 0.05 * cos((2 * PI * t) / beat)),
        );
      }
      for (let i = 0; i < 4; i++) {
        const px = side * (1.65 + i * 0.66),
          z = 4.4 + (i % 2) * 0.56,
          fan = s.person(o, px, 0, z, i + k + (side > 0 ? 3 : 0));
        s.shadow(o, px, 0, z, 0.94, 0.46);
        moves.push((g, t) =>
          fan.animate(
            t * 0.98 + i * 0.14,
            g.won || i % 2 ? "dance" : "point",
            side,
            g.won ? g.pose : -1,
          ),
        );
      }
    }
    const lead = s.person(o, 0, 0.25, 2.55, captain ? 2 : 0);
    lead.root.scaling.setAll(captain ? 1.35 : 1.17);
    R(o, ink, 0, 0.1, 2.55, 7.7, 0.2, 1.52);
    b(o, captain ? gold : cyan, 0, 0.19, 1.79, 7.5, 0.055, 0.04);
    const head = lead.head;
    if (captain) {
      T(head, gold, 0, 0.29, 0, 0.64, 0.12, 0.62);
      for (let j = -2; j <= 2; j++)
        G(head, gold, j * 0.125, 0.4, -0.13, 0.15, j === 0 ? 0.41 : 0.28, 0.13);
    } else {
      B(head, 0x322038, 0, 0.46, 0.05, 0.56, 0.51, 0.55);
      T(head, pink, 0, 0.27, 0, 0.59, 0.1, 0.59);
    }
    sign(o, captain ? "STEP CAPTAIN" : "NEO", 0, 5.04, 2.73, 2.55, 0.44);
    for (const side of [-1, 1]) {
      T(o, ink, side * 3.12, 2.14, 3.08, 0.115, 4.28, 0.115);
      T(o, gold, side * 3.12, 2.14, 2.99, 0.038, 4.28, 0.038);
    }
    const floor = [],
      board = [];
    for (let n = 0; n < 3; n++) {
      const u = (n - 1) * 3,
        c = colors[n];
      T(o, ink, u, 0.02, 0, 2.32, 0.05, 2.32);
      symbol(o, n, u, 0.065, 0, 2.26, true);
      symbol(o, n, u, -0.53, -3.12, 0.86);
      const flare = glow(o, c, u, 0.14, 0, 3.3, 2.7, true),
        spot = glow(o, c, u, 1, 1.1, 2.25, 3.7);
      floor.push([flare, spot]);
    }
    const meter = J(o, 0, 3.51, 2.9);
    b(meter, cyan, 0, 0, 0, 5.4, 0.09, 0.07);
    moves.push((g) => {
      meter.setEnabled(k === g.court && g.hold > 0);
      meter.scaling.x = Math.max(0.01, g.hold / g.holdTime);
    });
    const display = J(o, 0, 4.25, 2.9);
    R(display, ink, 0, 0, 0, 6.3, 1.24, 0.2);
    for (let i = 0; i < 5; i++) {
      const cell = J(display, 0, 0, -0.13),
        icons = colors.map((c, n) => symbol(cell, n, 0, 0, 0, 1)),
        light = glow(cell, gold, 0, 0, -0.04, 1.55, 1.55);
      b(cell, cream, 0, -0.48, -0.03, 0.28, 0.04, 0.02);
      const hidden = J(cell);
      for (let j = 0; j < 6; j++)
        B(
          hidden,
          cream,
          0.13 * cos((j * PI) / 3),
          0.13 * sin((j * PI) / 3),
          0,
          0.05,
          0.05,
          0.05,
        );
      board.push({ cell, icons, light, hidden });
    }
    const barrier = J(o, 5.27, 0, 0);
    if (!captain) {
      for (let i = 0; i < 4; i++)
        b(barrier, i % 2 ? pink : ink, 0, 0.37 + i * 0.34, 0, 0.13, 0.29, 1.35);
      sign(barrier, "DUET", 0, 1.8, 0, 1.36, 0.38);
    }
    moves.push((g, t, dt) => {
      const active = k === g.court,
        seq = active && g.a.arrived && !g.won ? g.seq : [0, 1, 2],
        cue = active ? g.cue : -1;
      barrier.setEnabled(active && !g.won);
      lead.root.position.x +=
        ((cue < 0 ? 0 : (cue - 1) * 2.6) - lead.root.position.x) *
        (t ? 1 - Math.exp(-14 * dt) : 1);
      lead.root.position.y =
        0.25 +
        (cue < 0 || g.demo >= seq.length
          ? 0
          : 0.19 * Math.abs(sin(g.demo * PI)));
      lead.animate(t * 0.98, "dance", 0, g.won || g.hold ? g.pose : cue);
      for (let n = 0; n < 3; n++) {
        floor[n][0].setEnabled(active && (g.pad === n || cue === n));
        floor[n][1].setEnabled(active && (cue === n || g.pose === n || g.won));
      }
      board.forEach(({ cell, icons, light, hidden }, i) => {
        cell.setEnabled(i < seq.length);
        cell.position.x = (i - (seq.length - 1) / 2) * 1.16;
        const current =
          active &&
          (g.showing
            ? Math.min(seq.length - 1, Math.floor(g.demo))
            : g.a.cursor) === i;
        cell.scaling.setAll(current ? 1.16 : 0.84);
        const reveal =
          !active ||
          !g.fight ||
          g.showing ||
          g.assist ||
          i < g.a.cursor ||
          (i === g.a.cursor && (g.hint || g.hold > 0));
        hidden.setEnabled(!reveal);
        icons.forEach((p, n) => p.setEnabled(n === seq[i] && reveal));
        light.setEnabled(current || (active && g.won));
      });
    });
  });
  notes.forEach(([x, y], i) => {
    const o = group(x, -0.55);
    T(o, gold, 0, 0, 0, 0.44, 0.095, 0.44, 0, PI / 2);
    B(o, ink, -0.05, -0.045, -0.065, 0.14, 0.1, 0.025);
    b(o, ink, 0.01, 0.03, -0.065, 0.045, 0.2, 0.02);
    moves.push((g, t) => {
      o.position.y = y + 0.09 * sin(t * 3 + i);
      o.scaling.setAll(g.a.notes & (1 << i) ? 0 : 1);
    });
  });
  const petals = Array.from({ length: 54 }, (_, i) => {
    const o = J(root);
    G(o, [pink, 0xca72ff, gold][i % 3], 0, 0, 0, 0.08, 0.16, 0.045);
    return o;
  });
  const shadow = J(root);
  s.shadow(shadow, 0, 0, 0, 1.25, 0.63);
  const halo = J(root);
  for (let i = 0; i < 16; i++)
    G(
      halo,
      gold,
      0.45 * cos((i * PI) / 8),
      0,
      0.45 * sin((i * PI) / 8),
      0.13,
      0.09,
      0.13,
    );
  s.flush();
  return {
    engine,
    scene,
    render(g, dt, reduced) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      const d = Math.min(devicePixelRatio, 1.5, 1600 / w);
      engine.setSize(Math.round(w * d), Math.round(h * d));
      const t = reduced ? 0 : g.t,
        width = Math.max(13.6, (10.4 * w) / h),
        target = g.a.arrived ? g.centre : g.x + 2;
      const cx =
        cam.position.z === -12 && dt < 0.5
          ? cam.position.x + (target - cam.position.x) * (1 - Math.exp(-7 * dt))
          : target;
      cam.position.set(cx, 5.5, -12);
      cam.setTarget(new D.Vector3(cx, 1.92, 0));
      cam.fov = 2 * Math.atan(width / 25);
      sky.texture.uScale = Math.min(0.96, w / h / 3);
      sky.texture.uOffset = ((1 - sky.texture.uScale) * cx) / 60;
      groups.forEach((o) =>
        o.setEnabled(Math.abs(o.position.x - cx) < width + 10),
      );
      moves.forEach((f) => f(g, t, dt));
      petals.forEach((o, i) => {
        o.position.set(
          cx + width * (0.5 * sin(i * 79) + 0.03 * sin(t + i)),
          7 - ((i * 0.53 + t * (g.won ? 2 : 0.72)) % 9),
          1 + sin(i) * 2,
        );
        o.rotation.z = t * 2 + i;
      });
      shadow.position.set(g.x, g.y + 0.13, 0);
      shadow.setEnabled(g.on);
      halo.position.set(g.x, g.y + 2.35, 0);
      halo.setEnabled(g.a.notes === 32767);
      hero.animate(g, g.t);
      scene.render();
    },
  };
}
