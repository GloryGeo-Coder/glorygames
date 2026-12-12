import { festivalStage } from "./festival-stage.mjs";
import { stadium } from "./stadium.mjs";
import { matchDay } from "./match-day.mjs";
import { groups, bridges, stations, barriers, notes } from "./relay.mjs";
const navy = 0x172343,
  gold = 0xffbd31,
  mint = 0x54ffd3,
  white = 0xfff2ce,
  red = 0xff4662,
  steel = 0x8698b6,
  colors = [gold, 0x53ceff, 0xff57a7],
  { sin, cos } = Math;
export function relayScene(canvas, existing, game) {
  const { engine, scene, sky, cam, s, sign, root, hero } = festivalStage(
    canvas,
    existing,
    true,
    "mamelodi-vista.webp",
  );
  const { joint: J, box: b, ball: B, tube: T, gem: G, panel } = s,
    V = BABYLON.Vector3,
    C = BABYLON.Color3;
  sky.color = new BABYLON.Color4(0.65, 0.52, 0.88, 1);
  scene.fogColor = new C(0.44, 0.32, 0.64);
  scene.fogEnd = 66;
  scene.lights[1].diffuse = new C(1, 0.68, 0.46);
  scene.lights[2].diffuse = new C(0.42, 0.79, 1);
  const ticks = [],
    blocks = [],
    moves = [];
  function block(x, z = 0, y = 0) {
    const o = J(root, x, y, z);
    blocks.push(o);
    return o;
  }
  function fan(o, x, y, z, i, active) {
    const a = s.person(o, x, y, z, i);
    moves.push((g, t) =>
      a.animate(t, active(g) ? "dance" : "point", i % 2 ? 1 : -1),
    );
    return a.root;
  }
  // Keep instruments to the sides of the recording spot. Each terrace has
  // a different silhouette even when the music is muted.
  function instrument(stage, i, d) {
    const band = J(stage, d * 1.55, 0, 0.37),
      beat = (t) =>
        Math.max(0, Math.sin((t * 2 * Math.PI * 117) / 60 + d * 1.25));
    if (i === 0) {
      T(band, 0xaa462e, 0, 0.55, 0, 0.68, 1.05, 0.68);
      for (const y of [0.13, 0.81, 1.04])
        T(band, gold, 0, y, 0, 0.72, 0.07, 0.72);
      T(band, white, 0, 1.08, 0, 0.67, 0.04, 0.67);
      for (const side of [-1, 1]) {
        const stick = J(band, side * 0.32, 1.38, 0.24);
        b(stick, white, 0, -0.17, -0.14, 0.05, 0.48, 0.05, side * -0.3);
        B(stick, gold, side * -0.07, -0.36, -0.14, 0.13, 0.13, 0.13);
        moves.push(
          (g, t) =>
            (stick.position.y = 1.48 - 0.08 * beat(t + (side > 0 ? 0.25 : 0))),
        );
      }
    } else if (i === 1) {
      T(band, navy, 0, 0.65, 0, 0.055, 1.3, 0.055);
      T(band, steel, 0, 0.04, 0, 0.44, 0.06, 0.44);
      B(band, colors[1], 0, 1.34, 0, 0.23, 0.31, 0.23);
      const book = J(band, 0, 0.97, -0.12);
      for (const side of [-1, 1]) {
        b(book, colors[1], side * 0.18, 0, 0, 0.38, 0.44, 0.07, 0.18 * side);
        b(
          book,
          white,
          side * 0.18,
          0.035,
          -0.05,
          0.34,
          0.36,
          0.03,
          0.18 * side,
        );
        for (let j = 0; j < 3; j++)
          b(
            book,
            navy,
            side * 0.18,
            0.12 - j * 0.08,
            -0.072,
            0.21,
            0.018,
            0.01,
            0.18 * side,
          );
      }
    } else {
      // Flared stadium horns point away from the player.
      const horn = J(band, 0, 1.41, 0);
      for (let j = 0; j <= 8; j++) {
        const r = 0.1 + 0.41 * (j / 8) ** 3;
        b(horn, j % 3 ? gold : colors[2], d * j * 0.107, 0, 0, 0.12, r, r);
      }
      b(horn, navy, d * 0.924, 0, 0, 0.02, 0.38, 0.38);
      moves.push(
        (g, t) =>
          (horn.rotation.z =
            d * (0.24 + 0.22 * beat(t) + (g.step > i ? 0.25 : 0))),
      );
    }
  }
  function arrow(o, x, y, z, c) {
    for (const d of [-1, 1])
      b(o, c, x, y + d * 0.18, z, 0.66, 0.16, 0.09, -d * 0.66);
  }
  function crown(o, x, y, z) {
    const q = J(o, x, y, z);
    b(q, gold, 0, 0, 0, 1.48, 0.32, 0.64);
    for (let j = -2; j <= 2; j++) {
      const h = j % 2 ? 0.39 : 0.68;
      G(q, gold, j * 0.29, 0.22, 0, 0.48, h * 1.7, 0.6);
      B(q, white, j * 0.29, 0.22 + h * 0.77, 0, 0.14, 0.14, 0.14);
    }
    G(q, red, 0, 0, -0.34, 0.26, 0.26, 0.1);
    return q;
  }
  stadium(s, root, block, sign, ticks);
  for (let x = -1.5; x < 90; x += 3) {
    const o = block(x);
    b(o, navy, 0, -5, 0, 3, 10, 3.3);
    panel(o, "brick.webp", 0, -2.55, -1.66, 3, 4);
    panel(o, "fascia.webp", 0, -0.44, -1.67, 3, 0.62);
    b(o, 0x127576, 0, -0.065, 0, 3, 0.13, 3.4);
    b(o, gold, 0, -0.17, -1.7, 3, 0.065, 0.04);
  }
  fan(root, -0.7, 0, 1.1, 4, (g) => g.step > 0);
  for (const [x, rail] of barriers) {
    const o = block(x),
      y = rail ? 1.77 : 0.67;
    for (const z of [-1.3, 1.3]) {
      b(o, navy, 0, y / 2, z, 0.18, y, 0.18);
      b(o, steel, 0, 0.08, z, 0.64, 0.16, 0.36);
    }
    b(o, navy, 0, y, 0, 0.45, 0.34, 3.1);
    for (let j = -3; j <= 3; j++)
      b(o, gold, 0, y + 0.02, j * 0.42, 0.47, 0.35, 0.22);
    if (rail) {
      b(o, navy, 0, 2.5, 0, 0.41, 1.2, 3);
      sign(o, "SLIDE", 0, 2.48, -1.53, 1.72, 0.57);
    } else sign(o, "JUMP", 0, -0.51, -1.76, 1.85, 0.48);
  }
  // Glassy light cones follow the physical lamp heads. The sign and deck always show the same safe interval.
  function lamp(o, x, y, z, i) {
    const pivot = J(o, x, y, z);
    b(pivot, navy, 0, 0, 0, 2.35, 0.94, 0.76);
    const bulbs = J(pivot);
    for (let k = -2; k <= 2; k++)
      for (const h of [-0.19, 0.19])
        B(bulbs, white, k * 0.43, h, -0.36, 0.32, 0.32, 0.16);
    const cone = BABYLON.MeshBuilder.CreateCylinder(
      "Terrace light",
      { height: y, diameterTop: 1.6, diameterBottom: 6, tessellation: 20 },
      scene,
    );
    cone.parent = pivot;
    cone.position.y = -y / 2;
    cone.isPickable = false;
    const mat = new BABYLON.StandardMaterial("Light haze", scene);
    mat.disableLighting = true;
    mat.emissiveColor = C.FromInts(
      colors[i] >> 16,
      (colors[i] >> 8) & 255,
      colors[i] & 255,
    );
    mat.alpha = 0.2;
    mat.disableDepthWrite = true;
    cone.material = mat;
    moves.push((g, t) => {
      pivot.rotation.z = 0.34 * sin(t * 1.6 + i);
      pivot.rotation.y = 0.28 * cos(t + i);
      bulbs.setEnabled(g.light(i) !== "dark");
      cone.setEnabled(g.light(i) !== "dark");
    });
  }
  for (const [i, x] of bridges.entries()) {
    const o = block(x),
      c = colors[i];
    for (const dx of [-1, 7]) {
      for (const d of [-1, 1])
        b(o, navy, dx + d * 0.21, 3.6, 2.4, 0.09, 7.2, 0.09);
      for (let h = 0; h < 9; h++)
        b(
          o,
          steel,
          dx,
          h * 0.78 + 0.4,
          2.4,
          0.075,
          0.88,
          0.065,
          h % 2 ? 0.5 : -0.5,
        );
    }
    b(o, navy, 3, 7.2, 2.4, 8.6, 0.28, 0.42);
    lamp(o, 3, 6.65, 2, i);
    b(o, white, -0.1, 0.025, 0, 0.18, 0.05, 3.35);
    for (const state of ["lit", "warning", "dark"]) {
      const q = J(o),
        ok = state === "lit",
        tint = ok ? mint : state === "warning" ? gold : red;
      sign(
        q,
        ok ? "RUN   >>>" : "WAIT   X",
        1.2,
        3.65,
        1.5,
        3.05,
        0.76,
        ok ? "#71ffda" : "#ffcb88",
      );
      for (let j = 0; j < 6; j++) {
        b(q, ok ? 0x11886e : navy, j + 0.5, 0.012, 0, 0.97, 0.024, 3.35);
        if (ok) arrow(q, j + 0.5, -0.52, -1.77, tint);
        else
          for (const d of [-1, 1])
            b(q, tint, j + 0.5, -0.52, -1.77, 0.64, 0.09, 0.04, d * 0.78);
      }
      moves.push((g) => q.setEnabled(g.light(i) === state));
    }
    const [sx, h] = stations[i],
      p = block(sx, 0, h);
    b(p, navy, 0, -0.34, 0, 4, 0.68, 3.3);
    b(p, c, 0, -0.05, 0, 4, 0.1, 3.34);
    sign(p, groups[i].toUpperCase(), 0, -0.38, -1.68, 3.5, 0.48);
    for (const d of [-1, 1]) {
      b(p, navy, d * 1.77, -h / 2, 1, 0.19, h, 0.19);
      instrument(p, i, d);
      fan(p, d * 1.54, 0, 1.2, i * 2 + (d > 0 ? 1 : 0), (g) => g.step > i);
    }
    T(p, steel, 0.61, 0.58, 0.55, 0.09, 1.16, 0.09);
    B(p, navy, 0.61, 1.3, 0.55, 0.41, 0.55, 0.41);
    const live = J(p);
    B(live, mint, 0.61, 1.33, 0.31, 0.2, 0.2, 0.08);
    for (let j = 0; j < 7; j++) {
      const bar = J(live, (j - 3) * 0.21, 2.72, 0.64);
      b(bar, c, 0, 0, 0, 0.13, 1, 0.1);
      moves.push((g, t) => (bar.scaling.y = 0.48 + 0.32 * sin(t * 6 + j)));
    }
    moves.push((g) => live.setEnabled(g.step > i));
  }
  const pole = block(84, 1);
  T(pole, steel, 0, 2.5, 0, 0.11, 5, 0.11);
  const flag = J(pole);
  let fold = flag;
  for (let j = 0; j < 9; j++) {
    const q = J(fold, j ? 0.25 : 0);
    fold = q;
    b(q, colors[Math.floor(j / 3)], 0.125, 0, 0, 0.26, 1, 0.04);
    moves.push((g, t) => (q.rotation.y = 0.27 * sin(5 * t - j * 0.73)));
  }
  moves.push((g) => (flag.position.y = g.step >= 4 ? 4.38 : 1.9));
  sign(pole, "CENTRE", 0, -0.47, -2.73, 2.4, 0.5);
  // Each trunk rides on its own wheeled chassis. The lid becomes a seat back after the encore.
  for (let i = 4; i < game.platforms.length; i++) {
    const [l, r, h, m] = game.platforms[i],
      w = r - l,
      o = block((l + r) / 2, 0, h),
      c = i < 7 ? gold : colors[2];
    if (!m) {
      b(o, navy, 0, -(h + 5) / 2, 0, w, h + 5, 3.2);
      for (let j = 0; j < h + 4; j += 3)
        panel(o, "brick.webp", 0, -j - 2.7, -1.62, w, 3);
      panel(o, "fascia.webp", 0, -0.6, -1.63, w, 1.2);
      for (const d of [-1, 1])
        b(o, c, d * (w / 2 - 0.2), -1, -1.65, 0.12, 2, 0.1);
      sign(
        o,
        i === 6 ? "KIT KING   /   I" : "KIT KING   /   II",
        0,
        -0.55,
        -1.67,
        3.6,
        0.58,
      );
    } else {
      // Fixed tracks carry the moving cases. Wheel radius is 0.265.
      const frame = block((l + r) / 2, 0, h - 1.495);
      for (const z of [-1, 1]) {
        b(frame, steel, 0, -0.1, z, w + 1.3, 0.2, 0.24);
        b(frame, c, 0, -0.22, z, w + 1.3, 0.06, 0.26);
        for (const d of [-1, 1])
          b(frame, navy, d * 1.1, -(h + 4) / 2, z, 0.19, h + 4, 0.23);
        for (let y = -1.4; y > -h - 4; y -= 2.2)
          b(
            frame,
            0x37445d,
            0,
            y,
            z,
            0.13,
            3.1,
            0.12,
            Math.sin(y) > 0 ? 0.785 : -0.785,
          );
      }
      b(o, navy, 0, -0.55, 0, w, 1.1, 3.2);
      b(o, 0x465280, 0, -0.54, -1.61, w - 0.2, 0.82, 0.04);
      const lid = J(o, 0, 0, 1.55);
      b(lid, c, 0, 0.05, -1.55, w, 0.1, 3.1);
      for (const d of [-1, 1]) {
        b(o, steel, d * 0.97, -0.55, -1.66, 0.18, 1.1, 0.08);
        B(o, navy, d, -1.23, -1, 0.53, 0.53, 0.44);
        B(o, steel, d, -1.23, -1.24, 0.25, 0.25, 0.06);
      }
      b(o, steel, 0, -0.52, -1.7, 0.62, 0.12, 0.1);
      const passenger = fan(o, 0, 0, 0, i, (g) => g.won);
      moves.push((g, t, dt) => {
        o.position.x = g.surface(i).l + w / 2;
        lid.rotation.x +=
          ((g.won ? 1.5 : 0) - lid.rotation.x) * Math.min(1, dt * 5);
        passenger.setEnabled(g.won);
      });
    }
  }
  for (let i = 0; i < 2; i++) {
    const [x, h] = stations[4 + i],
      king = block(x, 2.6, h),
      head = J(king);
    const mount = J(king);
    b(mount, navy, 0, -0.16, -0.6, 1.68, 0.36, 2.3);
    T(mount, steel, 0, 1.55, 0, 0.78, 3.1, 0.78);
    for (let y = 0.25; y < 2.8; y += 0.43)
      b(mount, 0x70409a, 0, y, 0, 1, 0.25, 1);
    for (let j = -2; j <= 2; j++)
      b(head, gold, j * 0.21, 1.1, -0.7, 0.12, 0.16 + 0.08 * Math.abs(j), 0.1);
    b(head, navy, 0, 1.6, 0, 2.5, 2, 1.1);
    b(head, 0x70409a, 0, 1.6, -0.59, 2.29, 1.76, 0.16);
    b(head, navy, 0, 1.78, -0.71, 2.12, 0.73, 0.12);
    const hat = crown(head, 0, 2.7, 0);
    hat.scaling.setAll(1.55);
    for (const d of [-1, 1]) {
      const eye = J(head, d * 0.52, 1.8, -0.81);
      b(eye, mint, 0, 0, 0, 0.45, 0.21, 0.05, d * 0.23);
      const arm = J(head, d * 1.33, 1.52, 0);
      B(arm, 0xaa62ed, 0, 0, 0, 0.68, 0.68, 0.68);
      b(arm, navy, 0, -0.78, 0, 0.52, 0.48, 0.54);
      b(arm, mint, 0, -0.8, -0.28, 0.35, 0.09, 0.03);
      T(arm, steel, 0, -0.51, 0, 0.31, 1.1, 0.31);
      B(arm, gold, 0, -1.11, 0, 0.68, 0.68, 0.68);
      moves.push((g, t) => {
        eye.scaling.y = sin(t * 3) > 0.98 ? 0.1 : 1;
        arm.rotation.z =
          d * ((g.exposed ? 2.52 : 0.38) + 0.09 * sin(t * 4 + i));
      });
    }
    const prize = crown(king, 0.82, 1.47, -3.15);
    moves.push((g, t) => {
      const active = g.step === 4 + i;
      mount.setEnabled(active);
      head.setEnabled(active);
      head.position.y = 2.23 + 0.18 * sin(t * 3);
      head.rotation.z = 0.07 * sin(t * 2);
      prize.setEnabled(active && g.exposed);
      prize.position.y = 1.55 + 0.12 * sin(t * 4);
    });
  }
  const party = J(root, 113, 9, 0);
  for (let i = 0; i < 54; i++) {
    const q = J(party);
    b(q, colors[i % 3], 0, 0, 0, 0.11, 0.22, 0.02);
    moves.push((g, t) => {
      if (g.won) {
        q.position.set(
          ((i * 3.7) % 13) - 6,
          7 - ((i * 0.83 + t * 1.55) % 7),
          -1 - (i % 3),
        );
        q.rotation.z = i + t * 3;
      }
    });
  }
  moves.push((g) => party.setEnabled(g.won));
  notes.forEach(([x, y], i) => {
    const o = block(x, -0.55, y);
    B(o, gold, 0, 0, 0, 0.55, 0.55, 0.12);
    B(o, navy, 0, 0, -0.069, 0.42, 0.42, 0.03);
    B(o, gold, -0.04, -0.06, -0.1, 0.15, 0.1, 0.04);
    b(o, gold, 0.02, 0.02, -0.1, 0.045, 0.2, 0.03);
    moves.push((g, t) => {
      o.setEnabled(!(g.a.notes & (1 << i)));
      o.position.y = y + 0.08 * sin(t * 3 + i);
    });
  });
  const shadow = J(root),
    halo = J(root);
  s.shadow(shadow, 0, 0, 0, 1.46, 0.64);
  for (let i = 0; i < 14; i++)
    G(
      halo,
      gold,
      0.42 * cos(i * 0.449),
      0,
      0.42 * sin(i * 0.449),
      0.14,
      0.08,
      0.13,
    );
  s.flush();
  const match = matchDay(s, root, false);
  return {
    engine,
    scene,
    render(g, dt, reduced) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      const d = Math.min(devicePixelRatio, 1.55, 1750 / w);
      engine.setSize(Math.round(w * d), Math.round(h * d));
      const t = reduced ? 0 : g.t,
        aspect = w / h,
        width = g.won
          ? Math.max(16, aspect * 16)
          : g.fight
            ? Math.max(12, aspect * 15.5)
            : Math.max(12, aspect * 13),
        cx = g.x + (g.won ? -4 : 1.65),
        cy = g.won
          ? g.y - 0.4
          : g.fight
            ? 3.25 + Math.max(0, Math.min(g.y, (g.x - 85) * 0.33 + 1.3))
            : 2.18 + Math.max(0, g.y - 1.5) * 0.55;
      cam.position.set(cx, cy + 2.6, -12);
      cam.setTarget(new V(cx, cy, 0));
      cam.fov = 2 * Math.atan(width / 24);
      sky.texture.uScale = Math.min(0.98, aspect / 3);
      sky.texture.uOffset =
        (1 - sky.texture.uScale) * (0.12 + (0.76 * cx) / 121);
      for (const o of blocks)
        o.setEnabled(
          Math.abs(o.position.x - cx) < width * (0.65 + o.position.z / 20) + 14,
        );
      for (const tick of ticks) tick(t);
      for (const move of moves) move(g, t, reduced ? 1 : dt);
      shadow.setEnabled(g.on);
      shadow.position.set(g.x, g.y + 0.03, 0);
      halo.setEnabled(g.a.notes === 32767);
      halo.position.set(g.x, g.y + 2.33, 0);
      hero.animate(g, g.t);
      match(cx, width, t, g.won || (!reduced && g.t < g.until));
      scene.render();
    },
  };
}
