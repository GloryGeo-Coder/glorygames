import { festivalStage } from "./festival-stage.mjs";
import { avenue } from "./trees.mjs";
import { beat, names } from "./spin.mjs";
const ink = 0x22142e,
  cyan = 0x29efff,
  pink = 0xff499b,
  gold = 0xffc74e,
  cream = 0xffebc7,
  colors = [cyan, pink, gold],
  { sin, cos, PI } = Math,
  third = (2 * PI) / 3;
export function spinScene(canvas, existing) {
  const D = BABYLON,
    { engine, scene, sky, cam, s, sign, root, hero } = festivalStage(
      canvas,
      existing,
      true,
      "thembisa-vista.webp",
    );
  const {
      joint: J,
      box: b,
      round: R,
      tube: T,
      gem: G,
      ball: B,
      glow,
      panel,
    } = s,
    moves = [],
    plant = avenue(s, scene);
  scene.fogColor = new D.Color3(0.37, 0.21, 0.47);
  scene.fogEnd = 62;
  const tag = (o, text, x, y, z, w, h, c) => {
    const n = J(o, x, y, z);
    sign(n, text, 0, 0, 0, w, h, c);
    return n;
  };
  // Raised courtyard, stepped seating and the lit record-shop arcade.
  b(root, ink, 0, -14, 2, 35, 26, 18);
  for (let i = -2; i <= 2; i++) {
    panel(root, "brick.webp", i * 7, -4, -7.02, 7, 6);
    panel(root, "brick.webp", i * 7, -10, -7.02, 7, 6);
    panel(root, "wood.webp", i * 7, -0.98, 2, 7, 18, PI / 2);
    const a = J(root, i * 6.6, 0, 10);
    b(a, ink, 0, 1.3, 0, 6.55, 5, 2);
    panel(a, "brick.webp", 0, 1.4, -1.02, 6.5, 4.7);
    for (let j = -2; j <= 2; j++) {
      b(a, 0xffb65c, j, 1.85, -1.05, 0.82, 2, 0.08);
      b(a, ink, j, 1.85, -1.11, 0.045, 2, 0.02);
      b(a, ink, j, 2.12, -1.11, 0.85, 0.05, 0.02);
    }
    for (let j = 0; j < 14; j++)
      b(
        a,
        j % 2 ? cream : i % 2 ? 0x9d3980 : 0x206181,
        j * 0.45 - 2.93,
        3.12,
        -1.52,
        0.46,
        0.1,
        1.1,
        0,
        -0.24,
      );
    tag(
      a,
      ["SOUL FOOD", "VINYL CLUB", "THEMBISA", "DANCE HALL", "FRESH CUTS"][
        i + 2
      ],
      0,
      3.78,
      -1.11,
      4.4,
      0.65,
    );
  }
  for (const side of [-1, 1]) {
    const sway = plant(root, side * 8.3, 5.8, 7.65, side + 3, true, -1);
    moves.push((g, t) => sway(t));
    for (let j = 0; j < 2; j++) {
      b(root, 0x603453, 0, -0.83 + j * 0.42, 5.2 + j * 1.55, 14, 0.65, 1.53);
      b(
        root,
        j ? pink : gold,
        0,
        -0.57 + j * 0.42,
        4.42 + j * 1.55,
        14,
        0.045,
        0.05,
      );
      for (let k = 0; k < 4; k++) {
        const fan = s.person(
          root,
          side * (1.57 + k * 1.54 + j * 0.32),
          -0.5 + j * 0.42,
          5.28 + j * 1.55,
          k + j * 4 + (side > 0 ? 2 : 0),
        );
        moves.push((g, t) =>
          fan.animate(t / (2 * beat), "dance", 0, g.crowdPose),
        );
      }
    }
    const stack = J(root, side * 7.65, -0.94, 1.9);
    R(stack, ink, 0, 1.71, 0, 1.34, 3.42, 1.1);
    for (let i = 0; i < 3; i++) {
      T(
        stack,
        side < 0 ? cyan : pink,
        0,
        0.65 + i * 1.04,
        -0.56,
        0.94,
        0.08,
        0.94,
        0,
        PI / 2,
      );
      T(stack, ink, 0, 0.65 + i * 1.04, -0.62, 0.83, 0.09, 0.83, 0, PI / 2);
      const cone = J(stack, 0, 0.65 + i * 1.04, -0.69);
      B(cone, 0x914887, 0, 0, 0, 0.42, 0.42, 0.12);
      moves.push((g, t) =>
        cone.scaling.setAll(0.97 + 0.12 * cos((t * 2 * PI) / beat)),
      );
    }
  }
  for (let i = -21; i <= 21; i++) {
    const y = 4.42 + 0.004 * i * i;
    b(root, ink, i * 0.44, y, 6, 0.46, 0.032, 0.04, 0.018 * i);
    B(root, cream, i * 0.44, y - 0.11, 6, 0.13, 0.16, 0.13);
    if (i % 2 === 0) glow(root, gold, i * 0.44, y - 0.13, 5.97, 0.65, 0.65);
  }
  // The emblems are geometry so their outlines stay sharp at phone sizes.
  function glyph(o, n, x, y, z, size, flat = false) {
    const p = J(o, x, y, z);
    p.scaling.setAll(size);
    if (flat) p.rotation.x = PI / 2;
    const count = [3, 24, 4][n];
    for (let i = 0; i < count; i++) {
      const a = ((i + 0.5) * 2 * PI) / count,
        r = 0.41 * cos(PI / count);
      b(
        p,
        colors[n],
        r * sin(a),
        r * cos(a),
        0,
        0.84 * sin(PI / count) + 0.045,
        0.095,
        0.055,
        -a,
      );
    }
    return p;
  }
  // Eight gold lights count the optional note window independently of the boss timer.
  // Painted apron and recessed beat lamps frame the stage from low and tall screens.
  b(root, ink, 0, -1.56, -7.06, 35, 1.1, 0.1);
  for (let j = -24; j <= 24; j++) {
    const x = j * 0.7;
    for (const side of [-1, 1]) {
      b(
        root,
        colors[(j + 24) % 3],
        x + side * 0.14,
        -1.48,
        -7.13,
        0.11,
        0.65,
        0.04,
        side * (j % 2 ? 0.48 : -0.48),
      );
      b(
        root,
        cream,
        x + side * 0.14,
        -1.83,
        -7.13,
        0.053,
        0.29,
        0.04,
        -side * (j % 2 ? 0.84 : -0.84),
      );
    }
  }
  b(root, ink, 0, -0.44, -3.87, 2.8, 0.36, 0.08);
  const timing = J(root, 0, -0.43, -3.99);
  for (let j = 0; j < 8; j++) {
    const light = J(timing, (j - 3.5) * 0.32, 0, 0);
    G(light, gold, 0, 0, 0, 0.24, 0.28, 0.19);
    moves.push((g) =>
      light.setEnabled(!g.won && !g.turning && g.elapsed < (8 - j) * beat),
    );
  }
  const title = J(root, 0, 3.25, 4.1);
  const titleTags = [
    "FOLLOW NEO",
    "YOUR LEAD",
    "SPIN MASTER",
    "PRACTICE CIRCLE",
  ].map((v, i) =>
    tag(title, v, 0, 0, 0, 4.6, 0.8, i === 1 ? "#72ffff" : "#ffcc66"),
  );
  const pips = [];
  for (let i = 0; i < 15; i++) {
    const p = J(title, (i - 7) * 0.29, -0.61, 0);
    B(p, gold, 0, 0, 0, 0.18, 0.18, 0.14);
    pips.push(p);
  }
  const neo = s.person(root, 0, 0, 0, 0),
    boss = s.person(root, 0, 0, 0, 3);
  neo.root.scaling.setAll(1.14);
  boss.root.scaling.setAll(1.29);
  // Spin Master's gold vinyl crown, ear cups and orbiting record halo.
  const crown = J(boss.head, 0, 0.4, 0);
  T(crown, ink, 0, 0.07, 0, 0.72, 0.14, 0.72);
  T(crown, gold, 0, 0.16, 0, 0.85, 0.06, 0.85);
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    G(
      crown,
      i % 2 ? pink : gold,
      0.33 * cos(a),
      0.27,
      0.33 * sin(a),
      0.14,
      0.32,
      0.14,
    );
  }
  for (const side of [-1, 1])
    B(boss.head, gold, side * 0.36, 0.08, 0, 0.18, 0.35, 0.34);
  const halo = J(root);
  for (let i = 0; i < 24; i++) {
    const a = (i * PI) / 12;
    G(
      halo,
      i % 3 ? gold : cyan,
      0.43 * cos(a),
      0,
      0.43 * sin(a),
      0.09,
      0.12,
      0.09,
    );
  }
  const targets = [],
    current = [1, 1],
    from = [1, 1],
    age = [1, 1];
  for (let k = 0; k < 2; k++) {
    const side = k ? 1 : -1,
      x = side * 3.47,
      base = J(root, x, 0, 0),
      disc = J(base),
      accent = k ? gold : cyan;
    T(base, ink, 0, -0.54, 0, 6.76, 0.93, 6.76);
    T(base, accent, 0, -0.17, 0, 6.79, 0.07, 6.79);
    T(disc, 0x49234c, 0, -0.07, 0, 6.56, 0.13, 6.56);
    for (let i = 0; i < 48; i++) {
      const a = (i * PI) / 24;
      b(
        disc,
        i % 4 ? 0x985077 : cream,
        3.14 * sin(a),
        0.012,
        -3.14 * cos(a),
        0.05,
        0.021,
        i % 4 ? 0.11 : 0.24,
        0,
        0,
        -a,
      );
    }
    T(disc, ink, 0, 0.015, 0, 1.54, 0.03, 1.54);
    T(disc, accent, 0, 0.036, 0, 0.78, 0.03, 0.78);
    T(disc, ink, 0, 0.06, 0, 0.16, 0.04, 0.16);
    const lamp = J(base);
    const beam = D.MeshBuilder.CreateCylinder(
      "Spotlight",
      { height: 7, diameterTop: 0.24, diameterBottom: 2.38, tessellation: 32 },
      scene,
    );
    beam.parent = lamp;
    beam.position.y = 3.56;
    beam.isPickable = false;
    beam.material = new D.StandardMaterial("Stage haze", scene);
    beam.material.disableLighting = true;
    beam.material.emissiveColor = k
      ? new D.Color3(1, 0.72, 0.24)
      : new D.Color3(0.14, 0.96, 1);
    beam.material.alpha = 0.16;
    glow(lamp, accent, 0, 0.11, 0, 3, 2.6, true);
    const selected = J(base);
    for (let i = 0; i < 16; i++) {
      const a = (i * PI) / 8;
      G(selected, cream, 1.05 * sin(a), 0.11, 1.05 * cos(a), 0.09, 0.12, 0.09);
    }
    const status = tag(
      base,
      k ? "PARTNER" : "YOU",
      0,
      -0.32,
      -3.58,
      1.9,
      0.49,
      k ? "#ffd066" : "#72ffff",
    );
    const hints = [];
    for (let n = 0; n < 3; n++) {
      const a = (n - 1) * third,
        p = J(disc, 1.87 * sin(a), 0, -1.87 * cos(a));
      T(p, colors[n], 0, 0.04, 0, 2.06, 0.07, 2.06);
      T(p, ink, 0, 0.08, 0, 1.91, 0.045, 1.91);

      const badge = J(base);
      R(badge, ink, 0, 0, 0, 0.91, 0.84, 0.1);
      glyph(badge, n, 0, 0, -0.09, 0.7);
      hints.push(badge);
      if (!k) targets.push({ p, badge, n });
    }
    moves.push((g, t, dt, reduced) => {
      const angle =
        (reduced
          ? g.turns(g.turning && g.turn > 1.5 * beat ? g.step - 1 : g.step, !!k)
          : g.angle(!!k)) * third;
      disc.rotation.y = -angle;
      const tile = k ? g.partner : g.selected;
      if (current[k] !== tile) {
        from[k] = current[k];
        current[k] = tile;
        age[k] = 0;
      }
      age[k] = Math.min(1, age[k] + dt / 0.24);
      const u = reduced ? 1 : age[k],
        v = u * u * (3 - 2 * u);
      const pos = (n) => {
        const a = (n - 1) * third + angle;
        return [1.87 * sin(a), -1.87 * cos(a)];
      };
      const [px, pz] = pos(tile),
        [ax, az] = pos(from[k]),
        dx = ax + (px - ax) * v,
        dz = az + (pz - az) * v;
      const y = 0.13 + 0.42 * sin(PI * u);
      selected.setEnabled(!(k && g.memory));
      selected.position.set(px, 0, pz);
      lamp.setEnabled(g.won || g.lead !== !!k);
      lamp.position.set(k && g.memory ? 0 : px, 0, k && g.memory ? 0 : pz);
      status.scaling.setAll(g.lead !== !!k ? 1.09 : 1);
      hints.forEach((badge, n) => {
        const [xx, zz] = pos(n);

        badge.position.set(xx, 0.19, zz - 1.02);
        badge.rotation.x = 0.46;
        badge.scaling.setAll(tile === n ? 1.06 : 0.89);
      });
      if (k) {
        const rival = g.fight || g.won ? boss : neo;
        neo.root.setEnabled(rival === neo);
        boss.root.setEnabled(rival === boss);
        rival.root.position.set(
          x + (g.memory ? 0 : dx),
          y + 0.055 * (1 - cos((t * 2 * PI) / beat)),
          g.memory ? 0 : dz,
        );
        rival.root.rotation.y =
          -0.17 +
          (g.turning && !reduced
            ? 2 * PI * Math.min(1, g.turn / (1.5 * beat))
            : 0);
        rival.animate(t / (2 * beat), "dance", 0, g.memory ? -1 : tile);
        crown.rotation.y = t;
      } else {
        hero.animate(g, g.t);
        hero.root.position.set(
          x + dx,
          y + 0.055 * (1 - cos((t * 2 * PI) / beat)),
          dz,
        );
        hero.root.rotation.y =
          1.35 -
          (g.turning && !reduced
            ? 2 * PI * Math.min(1, g.turn / (1.5 * beat))
            : 0);
        halo.setEnabled(g.noteMask === 32767);
        halo.position.set(x + dx, y + 2.38, dz);
      }
    });
  }
  for (let i = 0; i < 45; i++) {
    const p = J(root);
    G(p, i % 2 ? pink : gold, 0, 0, 0, 0.07, 0.13, 0.04);
    moves.push((g, t) => {
      p.position.set(
        9 * sin(i * 23) + 0.4 * sin(t + i),
        6 - ((i * 0.37 + t * (g.won ? 1.7 : 0.44)) % 7),
        2 + sin(i) * 3,
      );
      p.rotation.z = t + i;
    });
  }
  s.flush();
  return {
    engine,
    scene,
    pick(g, x, y) {
      if (g.turning || g.failed) return;
      const r = canvas.getBoundingClientRect(),
        vp = new D.Viewport(0, 0, r.width, r.height);
      let nearest = Math.max(24, r.width * 0.072),
        tile = -1;
      for (const { p, badge, n } of targets)
        for (const node of [p, badge]) {
          const pt = D.Vector3.Project(
            D.Vector3.Zero(),
            node.computeWorldMatrix(true),
            scene.getTransformMatrix(),
            vp,
          );
          const d = Math.hypot(pt.x + r.left - x, pt.y + r.top - y);
          if (d < nearest) {
            nearest = d;
            tile = n;
          }
        }
      if (tile >= 0) {
        g.selected = tile;
        g.until = 0;
      }
    },
    render(g, dt, reduced) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      const scale = Math.min(devicePixelRatio, 1.5, 1600 / w);
      engine.setSize(Math.round(w * scale), Math.round(h * scale));
      const width = Math.max(15.9, (10.1 * w) / h);
      cam.position.set(0, 9.1, -15.8);
      cam.setTarget(new D.Vector3(0, 0.91, 0));
      cam.fov = 2 * Math.atan(width / 35);
      sky.texture.uScale = Math.min(0.95, w / h / 3);
      sky.texture.uOffset = (1 - sky.texture.uScale) * 0.46;
      titleTags.forEach((p, i) =>
        p.setEnabled(i === (g.won ? 3 : g.lead ? 1 : g.fight ? 2 : 0)),
      );
      pips.forEach((p, i) => p.setEnabled(i < g.step));
      moves.forEach((f) => f(g, reduced ? 0 : g.t, dt, reduced));
      scene.render();
    },
  };
}
