import { festivalStage } from "./festival-stage.mjs";
import { jacarandas } from "./street.mjs";
import { flags, tokens } from "./kickoff.mjs";
const navy = 0x142641,
  teal = 0x008776,
  gold = 0xffbc26,
  white = 0xfff2cf,
  red = 0xff395a,
  mint = 0x54ffd3;
const { sin, cos, PI } = Math;
export function kickoffScene(canvas, existing, game) {
  const { engine, scene, sky, cam, s, sign, root, hero } = festivalStage(
    canvas,
    existing,
    true,
    "mamelodi-vista.webp",
  );
  const { joint: J, box: b, ball: B, gem: G, tube: T, panel } = s;
  scene.fogColor = new BABYLON.Color3(0.89, 0.82, 0.67);
  scene.fogEnd = 70;
  scene.lights[2].diffuse = new BABYLON.Color3(0.74, 0.85, 1);
  const moves = [],
    ticks = [],
    blocks = [],
    tree = jacarandas(s, root, ticks);
  function block(x, z) {
    const o = J(root, x, 0, z);
    blocks.push(o);
    return o;
  }
  function person(o, x, y, z, i, mode) {
    const a = s.person(o, x, y, z, i);
    moves.push((g, t) =>
      a.animate(
        t,
        typeof mode === "string" ? mode : mode(g),
        g.x > o.position.x + x ? 1 : -1,
      ),
    );
    return a.root;
  }
  function football(o) {
    const q = J(o);
    B(q, white, 0, 0, 0, 0.88, 0.88, 0.88);
    for (let i = 0; i < 6; i++)
      G(
        q,
        navy,
        0.37 * cos((i * PI) / 3),
        0.37 * sin((i * PI) / 3),
        -0.16,
        0.25,
        0.25,
        0.27,
      );
    G(q, navy, 0, 0, -0.41, 0.32, 0.32, 0.13);
    return q;
  }
  // Articulated strips keep the hoist anchored while the free edge ripples.
  function cloth(o, x, y, z, c, w, h, n) {
    const pole = J(o, x, y, z);
    let hinge = pole;
    for (let i = 0; i < 7; i++) {
      hinge = J(hinge, i ? w / 7 : 0);
      const q = hinge;
      b(q, c, w / 14, 0, 0, w / 7 + 0.012, h, 0.034);
      b(q, white, w / 14, -h * 0.29, -0.021, w / 7 + 0.012, h * 0.08, 0.01);
      if (i === 3) G(q, navy, w / 14, 0.05, -0.035, h * 0.55, h * 0.53, 0.07);
      if (i === 3) {
        const badge = J(q, w / 14, 0.05, -0.09);
        badge.scaling.setAll(h);
        if (n === 0) {
          B(badge, gold, 0, 0, 0, 0.18, 0.18, 0.04);
          for (let j = 0; j < 8; j++)
            b(
              badge,
              gold,
              0.15 * cos((j * PI) / 4),
              0.15 * sin((j * PI) / 4),
              0,
              0.06,
              0.025,
              0.02,
              (j * PI) / 4,
            );
        }
        if (n === 1)
          for (let j = -3; j <= 3; j++)
            for (const y of [-0.05, 0.05])
              b(
                badge,
                mint,
                j * 0.045,
                y + 0.031 * sin(j),
                0,
                0.064,
                0.033,
                0.02,
                0.55 * cos(j),
              );
        if (n === 2)
          for (let j = 0; j < 5; j++)
            b(
              badge,
              white,
              0.075 * sin((j * 2 * PI) / 5),
              0.075 * cos((j * 2 * PI) / 5),
              0,
              0.065,
              0.21,
              0.02,
              (-j * 2 * PI) / 5,
            );
      }
      moves.push((g, t) => {
        q.rotation.y = 0.18 * sin(t * 5 - i * 0.86 + x);
        q.rotation.z = 0.065 * cos(t * 4 - i * 0.75);
      });
    }
    return pole;
  }
  // Continuous turf bank and retaining wall below the raised touchline.
  b(root, 0x314535, 60, -12, 15, 178, 22.86, 24);
  for (let j = -5; j < 35; j++) {
    panel(root, "garden.webp", 4 * j, -1.22, 2.96, 4, 1.8);
    panel(root, "brick.webp", 4 * j, -3.4, 2.98, 4, 5.6);
  }
  for (let i = -6; i < 47; i++) {
    b(root, i % 2 ? 0x489446 : 0x57a948, i * 3, -0.57, 16, 3, 0.5, 26);
  }
  for (const z of [4, 26]) b(root, white, 60, -0.307, z, 150, 0.018, 0.11);
  for (const x of [0, 30, 60, 90, 120])
    b(root, white, x, -0.306, 15, 0.1, 0.018, 22);
  for (const x of [3, 35, 65, 109]) {
    const o = block(x, 12);
    for (const dx of [-2.5, 2.5]) b(o, white, dx, 1, 0, 0.14, 2.7, 0.14);
    b(o, white, 0, 2.32, 0, 5.1, 0.14, 0.14);
    for (let i = -10; i <= 10; i++)
      b(o, white, i / 4, 1, 0.14, 0.014, 2.65, 0.016);
    for (let i = 0; i < 10; i++) b(o, white, 0, i / 4, 0.15, 5, 0.014, 0.012);
    const ball = football(o),
      runner = person(o, 0, -0.32, -1, 1, "walk");
    moves.push((g, t) => {
      runner.position.x = 3 * sin(t * 1.6);
      ball.position.set(
        3.8 * sin(t * 1.6),
        0.12 + 0.45 * Math.abs(cos(t * 4)),
        -1.8,
      );
      ball.rotation.z = -ball.position.x * 2;
    });
  }
  for (let x = -9; x < 139; x += 12) {
    const o = block(x, 21);
    for (let j = 0; j < 4; j++) {
      b(o, j % 2 ? 0xef8c23 : gold, 0, j * 0.34 - 0.43, j, 11.95, 0.96, 1);
      b(o, teal, 0, j * 0.34 + 0.08, j, 11.95, 0.09, 0.96);
    }
    // Batch each vertical column of supporters into one animated group.
    const crowd = Array.from({ length: 12 }, (_, i) => {
      const q = J(o, i - 5.5, 0, 0);
      moves.push((g, t) => {
        if (o.isEnabled())
          q.position.y = 0.23 * Math.max(0, sin(t * 6.07 + (x + i) * 0.31));
      });
      return q;
    });
    for (let j = 0; j < 48; j++) {
      const y = Math.floor(j / 12),
        q = crowd[j % 12],
        h = y * 0.34 + 0.18;
      B(
        q,
        [gold, teal, white, red, navy][(j + x + 10) % 5],
        0,
        h + 0.45,
        y,
        0.65,
        0.83,
        0.42,
      );
      B(
        q,
        [0x653828, 0x9a5232, 0x402523][j % 3],
        0,
        h + 1,
        y,
        0.43,
        0.48,
        0.43,
      );
      b(q, j % 2 ? gold : teal, 0, h + 1.2, y, 0.51, 0.11, 0.51);
    }
    b(o, navy, 0, 0.13, -0.56, 12, 0.62, 0.12);
    sign(o, "M A M E L O D I", 0, 0.15, -0.64, 4, 0.49);
    if (x % 24 === 3) {
      T(o, navy, 4, 4, 3, 0.18, 9, 0.18);
      b(o, navy, 4, 8.6, 3, 2.55, 1, 0.18);
      for (let j = 0; j < 12; j++)
        B(
          o,
          white,
          3 + (j % 6) * 0.4,
          8.4 + Math.floor(j / 6) * 0.42,
          2.87,
          0.31,
          0.31,
          0.15,
        );
    }
  }
  for (const x of [-5, 14, 29, 47, 59, 76, 88, 113, 123]) tree(x, 5.4, 8, 1);
  for (const [i, [l, r, y, type]] of game.platforms.entries()) {
    const w = r - l,
      o = block((l + r) / 2, 0);
    o.position.y = y;
    b(o, navy, 0, -0.22, 0, w, 0.44, 3.35);
    b(o, i % 2 ? teal : 0x167463, 0, -0.04, 0, w, 0.08, 3.36);
    b(o, gold, 0, -0.12, -1.69, w, 0.1, 0.04);
    for (let x = -w / 2 + 0.5; x < w / 2; x++)
      b(o, white, x, -0.29, -1.69, 0.32, 0.06, 0.04);
    if (type) {
      for (const x of [-1.3, 1.3]) {
        B(o, navy, x, -0.57, 0, 0.78, 0.78, 0.55);
        B(o, gold, x, -0.57, -0.25, 0.44, 0.44, 0.12);
      }
      b(o, navy, 0, -1.03, 0, 10, 0.1, 0.15);
      moves.push((g) => {
        o.position.x = g.surface(i).l + w / 2;
      });
    } else if (y) {
      for (const x of [-w / 2 + 0.3, w / 2 - 0.3])
        b(o, navy, x, -y / 2, 1, 0.21, y, 0.2);
      panel(o, "wood.webp", 0, -0.67, 1, w, 0.55);
    } else {
      b(o, 0x753c29, 0, -10.37, 0, w, 20, 3.32);
      for (let j = 0; j < Math.ceil(w / 4); j++) {
        const dw = w / Math.ceil(w / 4),
          x = -w / 2 + (j + 0.5) * dw;
        panel(o, "brick.webp", x, -2.39, -1.67, dw, 4);
        panel(o, "garden.webp", x, -4.3, -1.7, dw, 2.4);
        panel(o, "fascia.webp", x, -0.76, -1.69, dw, 0.62);
      }
    }
  }
  // Keep the raised route legible against the grass.
  for (const [x, y] of [
    [24, 1.5],
    [54, 2],
    [80, 4.8],
  ]) {
    b(root, teal, x, y - 0.83, 0.99, 3.6, 0.52, 0.09);
    sign(root, "★   SUPPORTERS   ★", x, y - 0.83, 0.93, 3, 0.43);
  }
  const wall = block(85.4, 0);
  b(wall, navy, 0, 2.65, 0, 1, 5.3, 2);
  for (let i = 0; i < 9; i++)
    b(wall, i % 2 ? gold : teal, 0, 0.32 + i * 0.57, -1.03, 1, 0.51, 0.05);
  sign(wall, "KICK", 0, 3, -1.1, 1.5, 0.58);
  for (let i = 0; i < 5; i++) {
    const [x, y, name, c] = flags[i] ?? [
      i === 3 ? 94 : 106,
      0,
      "",
      flags[i - 3][3],
    ];
    const o = block(x, 1);
    o.position.y = y;
    T(o, navy, 0, 1.85, 0, 0.09, 3.7, 0.09);
    B(o, gold, 0, 3.75, 0, 0.22, 0.22, 0.22);
    const f = cloth(o, 0, 1, 0, c, 1.85, 1, i % 3);
    if (name) sign(o, name.toUpperCase(), 0.4, 4.15, 0, 3, 0.56);
    moves.push((g) => {
      f.position.y = (i < 3 ? g.stage > i : g.a.round > i - 3) ? 3.1 : 1.36;
    });
  }

  const ball = football(root);
  moves.push((g) => {
    ball.setEnabled(g.stage < 3);
    if (g.stage < 3) {
      ball.position.set(g.ball, 0.44, 0);
      ball.rotation.z = -2.4 * g.ball;
    }
  });
  tokens.forEach(([x, y], i) => {
    const q = J(root, x, y, -0.36);
    B(q, gold, 0, 0, 0, 0.51, 0.51, 0.11);
    B(q, navy, 0, 0, -0.055, 0.38, 0.38, 0.04);
    B(q, gold, -0.045, -0.065, -0.084, 0.14, 0.1, 0.04);
    b(q, gold, 0.01, 0.023, -0.08, 0.04, 0.18, 0.024);
    moves.push((g, t) => {
      q.setEnabled(!(g.a.notes & (1 << i)));
      q.position.y = y + 0.09 * sin(t * 3 + i);
      q.rotation.y = 0.77 * sin(t * 3 + i);
    });
  });
  const guide = J(root),
    palesa = person(guide, 0, 0, 0, 4, (g) => (g.won ? "dance" : "point"));
  s.shadow(guide, 0, 0.012, 0, 1.42, 0.55);
  sign(guide, "PALESA", 0, 2.56, 0, 1.98, 0.42);
  b(palesa, gold, 0, 1.38, -0.04, 0.67, 0.14, 0.49);
  T(palesa, teal, 0, 0.94, -0.44, 0.62, 0.55, 0.62);
  for (const y of [0.67, 1.2]) T(palesa, gold, 0, y, -0.44, 0.65, 0.06, 0.65);
  moves.push((g) =>
    guide.position.set([5, 34, 76, g.fight ? 101 : 117][g.stage], 0, 1.46),
  );
  const desk = block(115, 1);
  b(desk, navy, 0, 0.58, 0, 2.7, 1.16, 0.92);
  sign(desk, "LIGHTING", 0, 0.49, -0.47, 2, 0.44);
  flags.forEach(([, , , c], i) => {
    const light = J(desk, i * 0.76 - 0.76, 1.19, 0);
    B(light, c, 0, 0, 0, 0.49, 0.25, 0.49);
    const banner = cloth(desk, i * 2.5 - 3.6, 4, 2, c, 2.3, 2.5, i);
    moves.push((g) => {
      light.setEnabled(g.stage > i);
      banner.setEnabled(g.won);
    });
  });
  b(desk, navy, 0, 5.4, 2, 8, 0.12, 0.12);
  for (const x of [-4, 4]) b(desk, navy, x, 2.7, 2, 0.12, 5.4, 0.12);
  const bird = J(root),
    danger = J(root),
    wings = [];
  G(bird, navy, 0, 0, 0, 1.7, 2, 1.35);
  G(bird, teal, 0, 0, -0.49, 1.29, 1.66, 0.67);
  G(bird, white, 0, 0.72, -0.36, 1.55, 1.18, 1.12);
  G(bird, navy, 0, 0.66, -0.89, 1.35, 0.54, 0.4);
  G(bird, gold, 0, 0.45, -1.14, 0.52, 0.51, 0.48);
  G(bird, 0xe77018, 0, 0.24, -1.18, 0.27, 0.38, 0.25);
  for (const d of [-1, 1]) {
    b(bird, mint, d * 0.34, 0.66, -1.09, 0.37, 0.1, 0.06, d * 0.33);
    G(bird, gold, d * 0.37, -0.84, 0, 0.43, 0.56, 0.43);
    for (let j = -1; j <= 1; j++)
      G(bird, white, d * 0.37 + j * 0.125, -1.09, -0.11, 0.11, 0.38, 0.19);
    const wing = J(bird, d * 0.62, 0.26, 0);
    wings.push([wing, d]);
    for (let j = 0; j < 5; j++) {
      const x = d * (0.35 + j * 0.43),
        y = 0.14 * j;
      b(wing, navy, x, y, 0, 0.57, 1.36 - j * 0.13, 0.25, -d * 0.44);
      b(
        wing,
        j % 2 ? teal : 0x185988,
        x,
        y,
        -0.145,
        0.42,
        1.14 - j * 0.13,
        0.07,
        -d * 0.44,
      );
      b(
        wing,
        gold,
        x + d * 0.15,
        y + 0.37 - j * 0.046,
        -0.2,
        0.48,
        0.24,
        0.09,
        -d * 0.44,
      );
      b(wing, mint, x, y - 0.2, -0.21, 0.31, 0.065, 0.05, -d * 0.44);
    }
  }
  b(danger, navy, 0, 0.017, 0, 3.7, 0.022, 3.3);
  for (let j = -4; j <= 4; j++)
    b(danger, red, j * 0.4, 0.038, 0, 0.21, 0.014, 3.29);
  b(danger, gold, 0, -0.16, -1.74, 3.7, 0.28, 0.055);
  sign(danger, "!   D O D G E   !", 0, -0.58, -1.76, 3, 0.53);
  moves.push((g, t, dt) => {
    bird.setEnabled(g.fight);
    danger.setEnabled(g.fight && g.phase !== "turn");
    danger.position.x = g.mark;
    const dive = g.phase === "dive" ? Math.min(1, (0.52 - g.timer) / 0.28) : 0,
      turn = g.phase === "turn",
      rise = turn ? Math.min(1, ((g.a.round ? 2.7 : 3.4) - g.timer) * 2) : 0;
    // Bank back overhead between passes. The warning stripe always stays at the real target.
    const x = g.mark + (turn ? (g.a.round ? -1 : 1) * rise : 0);
    const follow =
      bird.position.x > 80 && g.phase === "track" && dt < 0.5
        ? 1 - Math.exp(-dt * 7)
        : 1;
    bird.position.set(
      bird.position.x + (x - bird.position.x) * follow,
      5 + 0.17 * sin(t * 4) - 3.85 * (turn ? 1 - rise : dive),
      0.55,
    );
    bird.rotation.y = turn ? PI * rise : 0;
    bird.rotation.z = 0.12 * sin(t * 3);
    for (const [wing, d] of wings)
      wing.rotation.z = d * (0.19 + 0.36 * sin(t * 7) - 0.83 * dive);
  });
  // A matching light chase and shower of paper celebrate the saved sequence.
  const party = J(desk);
  for (let i = 0; i < 3; i++) {
    const lamp = J(party, (i - 1) * 2.56, 5.41, 1.83);
    B(lamp, flags[i][3], 0, 0, 0, 0.43, 0.43, 0.22);
    s.glow(lamp, flags[i][3], 0, 0, -0.15, 2.5, 2.5);
    moves.push((g, t) =>
      lamp.scaling.setAll(1 + 0.19 * cos(t * 6.07 - i * 2.09)),
    );
  }
  for (let i = 0; i < 48; i++) {
    const q = J(party);
    b(q, flags[i % 3][3], 0, 0, 0, 0.094, 0.2, 0.023);
    moves.push((g, t) => {
      if (!g.won) return;
      q.position.set(
        ((i * 3.71) % 11) - 5.5 + 0.38 * sin(t * 2 + i),
        7 - ((i * 0.91 + t * 1.7) % 7),
        -1 + (i % 4),
      );
      q.rotation.z = i + t * 3;
      q.rotation.y = t * 2 + i;
    });
  }
  moves.push((g) => party.setEnabled(g.won));
  const halo = J(root);
  for (let i = 0; i < 14; i++)
    G(
      halo,
      gold,
      0.42 * cos(i * 0.449),
      0,
      0.42 * sin(i * 0.449),
      0.13,
      0.08,
      0.12,
    );
  const shadow = J(root);
  s.shadow(shadow, 0, 0, 0, 1.42, 0.67);
  s.flush();
  return {
    engine,
    scene,
    render(g, dt, reduced) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      const d = Math.min(devicePixelRatio, 1.55, 1750 / w);
      engine.setSize(Math.round(w * d), Math.round(h * d));
      const t = reduced ? 0 : g.clock,
        aspect = w / h,
        width = Math.max(g.fight ? 19 : 11, aspect * 12.6),
        cx = g.fight ? 100 : g.x + 1.4,
        cy = g.fight ? 2.8 : 1.84 + Math.max(0, g.y - 1) * 0.55;
      cam.position.set(cx, cy + 2.6, -12);
      cam.setTarget(new BABYLON.Vector3(cx, cy, 0));
      cam.fov = 2 * Math.atan(width / 24);
      sky.texture.uScale = Math.min(0.98, aspect / 3);
      sky.texture.uOffset =
        (1 - sky.texture.uScale) * (0.12 + (0.76 * cx) / 121);
      for (const o of blocks)
        o.setEnabled(
          Math.abs(o.position.x - cx) < width * (0.65 + o.position.z / 20) + 14,
        );
      for (const tick of ticks) tick(t);
      for (const move of moves) move(g, t, dt);
      halo.setEnabled(g.a.notes === 32767);
      halo.position.set(g.x, g.y + 2.32, 0);
      shadow.setEnabled(g.on);
      shadow.position.set(g.x, g.y + 0.03, 0);
      hero.animate(g, g.t);
      scene.render();
    },
  };
}
