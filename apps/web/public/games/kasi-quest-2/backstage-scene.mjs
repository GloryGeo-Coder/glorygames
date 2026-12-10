import { festivalStage } from "./festival-stage.mjs";
import { avenue } from "./trees.mjs";
import { beat, allNotes } from "./backstage.mjs";
const ink = 0x201330,
  plum = 0x512454,
  wine = 0x951443,
  rose = 0xee3362,
  gold = 0xffbd39,
  cream = 0xffedb8,
  cyan = 0x40fff4,
  pink = 0xff408e;
const { sin, cos, PI } = Math,
  ease = (v, to, dt) => v + (to - v) * (1 - Math.exp(-5 * dt));

export function backstageScene(canvas, existing) {
  const { engine, scene, sky, cam, s, sign, root, hero } = festivalStage(
    canvas,
    existing,
    true,
    "thembisa-vista.webp",
  );
  const D = BABYLON,
    { joint: J, box: b, round: R, tube: T, ball: B, gem: G, glow, panel } = s;
  const moves = [],
    plant = avenue(s, scene);
  scene.fogColor = new D.Color3(0.42, 0.2, 0.45);
  scene.fogEnd = 70;
  function label(parent, name, x, y, z, w = 2, h = 0.52, color = "#ffde82") {
    const o = J(parent, x, y, z);
    sign(o, name, 0, 0, 0, w, h, color);
    return o;
  }
  function bulb(o, x, y, z, c = gold) {
    B(o, cream, x, y, z, 0.115, 0.115, 0.115);
    glow(o, c, x, y, z - 0.05, 0.47, 0.47);
  }
  // The outdoor theatre sits above a recessed orchestra pit.
  b(root, ink, 24, -9, 8, 62, 17, 9);
  for (let i = 0; i < 11; i++)
    panel(root, "brick.webp", i * 6 - 6, -3.5, 3.47, 6, 6);
  for (let i = 0; i < 9; i++) {
    const x = i * 7 - 4;
    if (i % 3 !== 1 || i === 4) {
      const sway = plant(root, x, 10, 8 + sin(i), i, true, -0.5);
      moves.push((g, t) => sway(t));
    }
    const house = J(root, x + 2, -0.5, 14);
    b(house, plum, 0, 2, 0, 6, 4, 3);
    panel(house, "brick.webp", 0, 2, -1.52, 6, 4);
    b(house, 0x356480, 0, 4.05, 0, 6.5, 0.23, 3.65);
    for (let j = -1; j <= 1; j++) {
      b(house, ink, j * 1.65, 2, -1.54, 1.3, 1.7, 0.12);
      b(house, 0xffa457, j * 1.65, 2, -1.63, 1.06, 1.42, 0.05);
      b(house, ink, j * 1.65, 2, -1.69, 0.08, 1.45, 0.04);
    }
  }
  // Footlights and a timber apron ground the performers on the promenade.
  for (let i = 0; i < 12; i++) {
    const x = i * 4.6 - 1;
    panel(root, "wood.webp", x, -0.49, 5.1, 4.6, 3.2, PI / 2);
    b(root, plum, x, -0.64, 3.48, 4.6, 0.26, 0.08);
    for (let j = -2; j <= 2; j++) bulb(root, x + j * 0.87, -0.61, 3.4);
  }
  for (const x of [6, 24, 42]) {
    const o = J(root, x, 0, 6.6);
    for (const side of [-1, 1]) {
      const fan = s.person(o, side * 1.84, -0.47, -2.24, x + side);
      moves.push((g, t) =>
        fan.animate(t / (2 * beat), "dance", 0, g.won ? 2 : -1),
      );
      const post = J(o, side * 3.3, 0, 0);
      for (const j of [-1, 1]) b(post, gold, j * 0.19, 3, 0, 0.06, 7, 0.08);
      for (let i = 0; i < 13; i++)
        b(
          post,
          0xaa6b55,
          0,
          i * 0.52 - 0.12,
          0,
          0.62,
          0.07,
          0.08,
          i % 2 ? 0.91 : -0.91,
        );
    }
    b(o, ink, 0, 6.6, 0, 6.96, 0.58, 0.52);
    for (let i = -7; i <= 7; i++) bulb(o, i * 0.44, 6.62, -0.31);
    label(
      o,
      x === 24 ? "THEMBISA" : x === 6 ? "MOON WING" : "SUN WING",
      0,
      5.94,
      -0.35,
      4,
      0.72,
    );
    // Behind each curtain the mirrored hall lights up for the encore.
    const hall = J(o, 0, 0, 1.15);
    b(hall, ink, 0, 2.75, 0, 6, 6.5, 0.12);
    for (let k = 0; k < 4; k++) {
      const w = 5.6 - k * 0.72,
        h = 5.5 - k * 0.52,
        c = [gold, rose, cyan, gold][k];
      for (const side of [-1, 1])
        b(hall, c, (side * w) / 2, h / 2 - 0.45, -0.11, 0.08, h, 0.05);
      b(hall, c, 0, h - 0.45, -0.11, w, 0.08, 0.05);
    }
    const mirror = J(hall, 0, 3.16, -0.65);
    b(hall, gold, 0, 4.27, -0.65, 0.035, 1.43, 0.035);
    B(mirror, 0x674389, 0, 0, 0, 1.29, 1.29, 1.29);
    for (let j = -3; j <= 3; j++)
      for (let k = 0; k < 12; k++) {
        const a = (k * PI) / 6,
          r = 0.67 * cos(j * 0.34);
        G(
          mirror,
          [cyan, cream, rose, gold][(k + j + 4) % 4],
          r * cos(a),
          0.67 * sin(j * 0.34),
          r * sin(a),
          0.16,
          0.17,
          0.16,
        );
      }
    const crew = [-1, 1].map((side, i) =>
      s.person(hall, side * 0.95, -0.47, -0.76, x + i + 3),
    );
    moves.push((g, t) => {
      hall.setEnabled(g.won);
      if (!g.won) return;
      mirror.rotation.y = t;
      crew.forEach((d, i) =>
        d.animate(t / (2 * beat), "dance", 0, (g.pose + i) % 3),
      );
    });
    // Pleated velvet panels slide apart on the final cue.
    for (const side of [-1, 1]) {
      const curtain = J(o, side * 1.56, 0, 0.25);
      for (let j = 0; j < 10; j++) {
        const u = j * 0.32 - 1.44;
        T(
          curtain,
          [wine, 0xc21b50, 0x821340][j % 3],
          u,
          2.82,
          0,
          0.48,
          6.3,
          0.56,
        );
        T(curtain, gold, u, 0.12, -0.01, 0.5, 0.11, 0.58);
        B(curtain, rose, u, 5.7 - 0.5 * cos(u), -0.24, 0.5, 0.8, 0.35);
        B(curtain, gold, u, 5.37 - 0.5 * cos(u), -0.36, 0.36, 0.08, 0.15);
      }
      moves.push((g, t, dt) => {
        curtain.position.x = ease(
          curtain.position.x,
          side * (g.won ? 3.15 : g.fight ? 1.95 : 1.57),
          dt,
        );
        curtain.rotation.z = 0.011 * sin(t * 2 + side);
      });
    }
  }
  // Two hand-built scenic flats travel on brass rails. Their return decks
  // use the same vertical offset as the walkable surface.
  for (const side of [-1, 1]) {
    const x = 24 + side * 9,
      sun = side > 0,
      c = sun ? 0xffac44 : 0x6fdcff;
    for (const j of [-1, 1]) {
      b(root, ink, x + j * 3.94, 1.5, 6, 0.2, 16, 0.28);
      b(root, gold, x + j * 3.94, 1.5, 5.83, 0.05, 16, 0.04);
    }
    const flat = J(root, x, -9, 6);
    b(flat, gold, 0, 3, 0, 7.82, 7.2, 0.25);
    b(flat, sun ? 0xac4161 : 0x252050, 0, 3, -0.15, 7.64, 7.04, 0.12);
    B(flat, c, sun ? 1 : -1, 4.38, -0.25, 2.65, 2.65, 0.15);
    if (!sun) B(flat, 0x252050, -0.52, 4.76, -0.35, 2.34, 2.34, 0.14);
    for (let i = 0; i < 15; i++) {
      const a = (i * 2 * PI) / 15;
      if (sun)
        b(
          flat,
          gold,
          1 + 1.66 * cos(a),
          4.38 + 1.66 * sin(a),
          -0.24,
          0.37,
          0.06,
          0.035,
          a,
        );
      else if (i > 6)
        G(
          flat,
          cream,
          1.8 + 1.44 * cos(a),
          4.75 + 1.2 * sin(a),
          -0.31,
          0.13,
          0.24,
          0.06,
        );
    }
    for (let j = 0; j < 10; j++) {
      const u = j * 0.75 - 3.37,
        h = 1.45 + (sun ? 0.54 : 1.56) * (1 + sin(j * 4.6)) * 0.5;
      b(flat, [plum, ink, 0x374179][j % 3], u, h / 2, -0.48, 0.76, h, 0.28);
      if (sun)
        for (const k of [-1, 1])
          b(
            flat,
            ink,
            u + k * 0.21,
            h + 0.12,
            -0.5,
            0.55,
            0.105,
            0.36,
            -k * 0.5,
          );
      for (const k of [-1, 1])
        b(flat, c, u + k * 0.15, h - 0.38, -0.635, 0.13, 0.19, 0.05);
    }
    const hand = s.person(root, x + 3, -0.47, 4.18, sun ? 1 : 4);
    moves.push((g, t, dt) => {
      flat.position.y = ease(
        flat.position.y,
        g.raised >= (sun ? 1 : 2) ? 0 : -9,
        dt,
      );
      hand.animate(t / (beat * 2), "dance", 0, g.won ? 1 : 0);
    });
  }
  // Move the playable surfaces from the same bounds used by the physics.
  const decks = Array.from({ length: 5 }, (_, i) => {
    const o = J(root);
    b(o, ink, 0, -0.39, 0, 1, 0.78, 2.7);
    panel(o, "wood.webp", 0, 0.012, 0, 1, 2.7, PI / 2);
    b(o, i === 3 || i === 4 ? gold : cyan, 0, -0.07, -1.36, 1, 0.09, 0.05);
    for (let j = 0; j < 10; j++)
      b(
        o,
        j % 2 ? gold : rose,
        j * 0.1 - 0.45,
        -0.51,
        -1.36,
        0.032,
        0.15,
        0.045,
        0.06,
      );
    if (i === 0 || i === 4) {
      b(o, ink, 0, -9.39, 0, 1, 17.3, 2.63);
      for (const y of [-4.76, -12.76])
        panel(o, "brick.webp", 0, y, -1.33, 1, 8);
    } else {
      T(o, 0x674876, 0, -8.72, 0, 0.19, 16, 0.78);
      T(o, gold, 0, -1.06, 0, 0.23, 0.19, 1);
    }
    return o;
  });
  [0, 2, 4].forEach((i, k) => {
    const o = J(root),
      c = k === 2 ? gold : cyan;
    T(o, c, 0, 0.032, 0, 3.02, 0.065, 1.92);
    T(o, ink, 0, 0.072, 0, 2.76, 0.04, 1.73);
    const tags = (
      k === 0
        ? ["ECHO"]
        : k === 1
          ? ["PIN", "HELD"]
          : ["RAISE", "LOCK", "PULL", "OPEN", "WAIT"]
    ).map((text) =>
      label(
        o,
        text,
        0,
        -0.43,
        -1.47,
        2.32,
        0.55,
        text === "WAIT" ? "#ff92c8" : k === 2 ? "#ffdf89" : "#82ffff",
      ),
    );
    const light = J(o);
    for (const side of [-1, 1]) bulb(light, side * 1.38, 0.18, 0, c);
    moves.push((g, t) => {
      o.position.set(decks[i].position.x, decks[i].position.y, 0);
      o.setEnabled(!g.won);
      const index =
        k === 2 && !g.ready
          ? 4
          : k === 2
            ? ["Raise", "Lock", "Pull", "Open"].indexOf(g.action)
            : k === 1 && g.pinned
              ? 1
              : 0;
      tags.forEach((v, j) => v.setEnabled(j === index));
      light.setEnabled(
        (k !== 2 || g.ready) && k === (!g.live ? 0 : g.pinned ? 2 : 1),
      );
      light.position.y = 0.08 + 0.07 * sin((t * PI) / beat);
    });
    return o;
  });
  // Curtain Caller is a masked marionette with independently operated hands.
  const boss = J(root, 24, 0, 3.18),
    head = J(boss, 0, 4, 0);
  T(boss, wine, 0, 1, 0, 3.16, 3, 1.64);
  for (let i = -4; i <= 4; i++)
    b(
      boss,
      i % 2 ? gold : rose,
      i * 0.28,
      1.48 + 0.11 * Math.abs(i),
      -0.94,
      0.15,
      1.4,
      0.14,
      i * 0.1,
    );
  R(head, ink, 0, 0, 0, 3.05, 2.42, 1.6);
  for (const side of [-1, 1]) {
    const c = side === 1 ? gold : cyan;
    G(
      head,
      side === 1 ? 0xffd576 : 0xb79cef,
      side * 0.64,
      0.06,
      -0.76,
      1.73,
      2.61,
      0.57,
    );
    R(head, ink, side * 0.59, 0.14, -1, 0.87, 0.42, 0.22, -side * 0.25);
    B(head, c, side * 0.59, 0.14, -1.14, 0.22, 0.23, 0.08);
    glow(head, c, side * 0.59, 0.14, -1.18, 0.68, 0.62);
    b(head, ink, side * 0.21, -0.48, -1, 0.51, 0.09, 0.12, side * 0.38);
    for (let j = 0; j < 3; j++)
      G(
        head,
        side * 0.44 * (j + 1),
        1.38 - j * 0.1,
        0,
        0.52,
        1.38,
        0.44,
        -side * (0.18 + j * 0.23),
      );
    const hand = J(boss, side * 2.31, 3, 0);
    B(hand, gold, 0, 0, 0, 0.75, 0.79, 0.66);
    for (let j = -1; j <= 1; j++)
      R(hand, cream, j * 0.23, 0.43, 0, 0.21, 0.62, 0.28, j * -0.22);
    b(hand, ink, 0, 0.85, 0, 1.36, 0.16, 0.18);
    for (const j of [-1, 1])
      b(hand, gold, j * 0.47, -0.83, 0, 0.027, 3.35, 0.027);
    moves.push((g, t) => {
      hand.position.y =
        3 +
        side * 0.52 * sin(((g.assist ? t : g.clock) * PI) / (2 * beat)) +
        (g.ready ? 0.35 : -0.1);
      hand.rotation.z = 0.17 * sin(t * 3 + side);
    });
  }
  const lamps = [-1, 0, 1].map((i) => {
    const o = J(boss, i * 0.7, 2.07, -1.2);
    G(o, gold, 0, 0, 0, 0.4, 0.55, 0.15);
    glow(o, gold, 0, 0, -0.12, 0.7, 0.7);
    return o;
  });
  boss.scaling.setAll(0.79);
  const calls = ["WAIT", "GOLD"].map((v, i) =>
    label(boss, v, 0, 1.18, -1.29, 2.23, 0.59, i ? "#ffdb63" : "#ff87c5"),
  );
  const rope = J(root);
  b(rope, gold, 0, 2.12, 0, 0.052, 2.8, 0.052);
  for (let j = 0; j < 12; j++) {
    const a = (j * PI) / 6;
    B(rope, cream, 0.23 * cos(a), 0.71 + 0.23 * sin(a), 0, 0.16, 0.16, 0.16);
  }
  G(rope, gold, 0, 0.3, 0, 0.36, 0.49, 0.25);
  moves.push((g, t) => {
    calls.forEach((o, i) =>
      o.setEnabled(g.pinned && g.distance > 15 && i === Number(g.ready)),
    );
    rope.setEnabled(g.fight && g.pinned);
    rope.position.set(
      g.target + g.dir * 1.32,
      g.ready ? 0.48 : 1.4 + 0.12 * sin(t * 3),
      0.53,
    );
  });
  const hems = [0, 1].map(() => {
    const o = J(root);
    for (let j = -3; j <= 3; j++) {
      T(o, j % 2 ? pink : wine, 0, 0.33, j * 0.35, 0.46, 0.66, 0.43);
      B(o, gold, 0, 0.68, j * 0.35, 0.42, 0.09, 0.4);
    }
    glow(o, pink, 0, 0.38, -1.28, 1.7, 1.6);
    label(o, "JUMP", 0, 1.22, 0.83, 1.47, 0.45, "#ffb3d6");
    return o;
  });
  const coins = [0, 1, 2].map(() => {
    const o = J(root);
    T(o, gold, 0, 0, 0, 0.51, 0.099, 0.51, 0, PI / 2);
    B(o, ink, -0.047, -0.058, -0.061, 0.15, 0.12, 0.026);
    b(o, ink, 0.012, 0.035, -0.061, 0.042, 0.23, 0.026);
    glow(o, gold, 0, 0, 0.11, 0.82, 0.82);
    return o;
  });
  const echoes = [s.hero(), s.hero(), s.hero()],
    shadow = J(root),
    halo = J(root);
  s.shadow(shadow, 0, 0, 0, 1.16, 0.6);
  for (let i = 0; i < 18; i++)
    G(
      halo,
      gold,
      0.48 * cos((i * PI) / 9),
      0,
      0.48 * sin((i * PI) / 9),
      0.12,
      0.14,
      0.1,
    );
  for (let i = 0; i < 50; i++) {
    const o = J(root);
    G(o, [gold, pink, 0xc684ff][i % 3], 0, 0, 0, 0.09, 0.17, 0.04);
    moves.push((g, t) => {
      o.position.set(
        ((i * 13) % 49) + 0.4 * sin(t + i),
        8 - ((i * 0.62 + t * (g.won ? 2.2 : 0.62)) % 9),
        2 + sin(i),
      );
      o.rotation.z = t + i;
    });
  }
  s.flush();
  const tint = new D.StandardMaterial("Echo light", scene);
  tint.emissiveColor = new D.Color3(0.06, 0.78, 0.94);
  tint.alpha = 0.69;
  tint.needDepthPrePass = true;
  for (const e of echoes)
    for (const m of e.root.getChildMeshes()) {
      m.material = tint;
      m.useVertexColors = false;
    }
  return {
    engine,
    scene,
    render(g, dt, reduced) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      const scale = Math.min(devicePixelRatio, 1.5, 1600 / w);
      engine.setSize(Math.round(w * scale), Math.round(h * scale));
      const t = reduced ? 0 : g.t,
        delta = reduced || dt >= 0.5 ? 10 : dt;
      const target =
        g.x +
        (g.won ? 1 : g.dir * Math.max(-1.1, Math.min(2.7, 17 - g.distance)));
      const cx =
        cam.position.z === -12
          ? ease(cam.position.x, target, delta * 2)
          : target;
      cam.position.set(cx, 5.6, -12);
      cam.setTarget(new D.Vector3(cx, 1.95, 0));
      cam.fov = 2 * Math.atan(Math.max(16, (10.6 * w) / h) / 25);
      sky.texture.uScale = Math.min(0.98, w / h / 3);
      sky.texture.uOffset = ((1 - sky.texture.uScale) * cx) / 52;
      decks.forEach((o, i) => {
        const { l, r, y } = g.surface(i);
        o.position.set((l + r) / 2, y, 0);
        o.scaling.x = r - l;
      });
      moves.forEach((f) => f(g, t, delta));
      boss.setEnabled(g.fight || g.won);
      boss.position.x = ease(
        boss.position.x,
        Math.max(7, Math.min(41, cx + g.dir * 2.7)),
        delta,
      );
      boss.position.y = ease(boss.position.y, g.won ? -10 : 0.54, delta);
      head.position.y = 3.69 + 0.15 * sin((t * PI) / beat);
      head.rotation.z = 0.14 * sin(t * 3);
      lamps.forEach((l, i) => l.setEnabled(i >= g.leg - 4));
      const hazards = g.hems;
      hems.forEach((o, i) => {
        o.setEnabled(!!hazards[i]);
        if (hazards[i]) o.position.set(hazards[i].x, hazards[i].y, 0);
      });
      g.coins.forEach(({ x, y, bit }, i) => {
        const o = coins[i];
        o.setEnabled(!g.won && !(g.a.notes & bit));
        o.position.set(x, y + 0.08 * sin(t * 4 + i), -0.37);
      });
      echoes.forEach((e, i) => {
        e.root.setEnabled(i === 0 ? g.live : g.raised >= i);
        if (!e.root.isEnabled()) return;
        e.animate(
          {
            p: g.p,
            x:
              i === 0
                ? g.pinned
                  ? g.mid - g.dir * 0.94
                  : g.from - g.dir * 0.94
                : i === 1
                  ? 43
                  : 5,
            y: i === 0 ? (g.pinned ? 1.2 : 0.09) : 0.09,
            on: true,
            face: i === 0 ? g.dir : i === 1 ? -1 : 1,
            vx: 0,
            vy: 0,
            circle: true,
            pose: g.won ? g.pose : 0,
          },
          t,
        );
        e.root.position.z = i === 0 ? 0.78 : 1.12;
      });
      hero.animate(g, g.t);
      hero.root.rotation.x = g.won ? 0.64 * sin((PI * g.pulseAge) / 0.34) : 0;
      shadow.position.set(g.x, g.y + 0.11, 0);
      shadow.setEnabled(g.on);
      halo.position.set(g.x, g.y + 2.4, 0);
      halo.setEnabled(g.a.notes === allNotes);
      scene.render();
    },
  };
}
