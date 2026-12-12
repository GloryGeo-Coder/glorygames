import { festivalStage } from "./festival-stage.mjs";
import { stadium } from "./stadium.mjs";
import { matchDay } from "./match-day.mjs";
import { flags, centre, beams, hurdles, decks, notes } from "./finale.mjs";
const ink = 0x111737,
  steel = 0x57638b,
  cream = 0xfff6ca,
  gold = 0xffbc26,
  mint = 0x38ffb5,
  red = 0xff344d,
  palette = [gold, 0x36dcff, 0xff4786],
  { sin, cos, PI } = Math;
export function finaleScene(canvas, existing) {
  const { engine, scene, sky, cam, s, sign, root, hero } = festivalStage(
    canvas,
    existing,
    true,
    "mamelodi-vista.webp",
  );
  const { joint: J, box: b, ball: B, tube: T, gem: G, panel } = s,
    blocks = [],
    ticks = [],
    moves = [],
    D = BABYLON;
  sky.color = new D.Color4(0.26, 0.29, 0.58, 1);
  scene.fogColor = new D.Color3(0.22, 0.19, 0.46);
  scene.fogEnd = 74;
  scene.lights[1].diffuse = new D.Color3(1, 0.69, 0.49);
  scene.lights[2].diffuse = new D.Color3(0.33, 0.79, 1);
  function block(x, z = 0, y = 0) {
    const o = J(root, x, y, z);
    blocks.push(o);
    return o;
  }
  stadium(s, root, block, sign, ticks);
  b(root, ink, 60, -10, 2.97, 170, 10, 0.04);
  const haze = new D.DynamicTexture("Light falloff", 128, scene, false),
    ctx = haze.getContext(),
    grad = ctx.createRadialGradient(64, 64, 1, 64, 64, 64);
  for (const [u, a] of [
    [0, 0.94],
    [0.18, 0.51],
    [0.47, 0.17],
    [1, 0],
  ])
    grad.addColorStop(u, "rgba(255,255,255," + a + ")");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  haze.hasAlpha = true;
  haze.update();
  const mats = new Map();
  function glow(o, x, y, z, w, h, c) {
    if (!mats.has(c)) {
      const m = new D.StandardMaterial("Bloom", scene);
      m.disableLighting = true;
      m.emissiveColor = D.Color3.FromHexString(
        "#" + c.toString(16).padStart(6, "0"),
      );
      m.opacityTexture = haze;
      m.alphaMode = D.Engine.ALPHA_ADD;
      m.backFaceCulling = false;
      mats.set(c, m);
    }
    const p = D.MeshBuilder.CreatePlane(
      "Light",
      { width: w, height: h },
      scene,
    );
    p.parent = o;
    p.position.set(x, y, z);
    p.material = mats.get(c);
    p.isPickable = false;
    return p;
  }
  for (let x = 0; x < 151; x += 16) {
    const o = block(x, 23);
    for (let i = 0; i < 50; i++)
      B(
        o,
        cream,
        8 * sin(i * 17 + x),
        10 + 12 * (0.5 + 0.5 * cos(7 * i + x)),
        0,
        0.065,
        0.065,
        0.05,
      );
    for (const d of [-1, 1]) {
      const light = J(o, d * 5, 7, -2);
      glow(light, 0, 5, 0, 1.7, 19, d < 0 ? 0x194297 : 0x6a2348);
      moves.push(
        (g, t) => (light.rotation.z = d * (0.37 + 0.45 * sin(t * 0.63 + x))),
      );
    }
  }
  decks.forEach(([l, r, y, m], i) => {
    const o = block((l + r) / 2, 0, y),
      w = r - l;
    b(o, ink, 0, m ? -0.38 : -5, 0, w, m ? 0.76 : 10, 3.4);
    b(o, m ? gold : 0x236175, 0, -0.06, 0, w, 0.12, 3.44);
    for (let j = 0, n = Math.ceil(w / 3); j < n; j++) {
      const x = w * ((j + 0.5) / n - 0.5);
      if (!m) panel(o, "brick.webp", x, -3, -1.72, w / n, 4.6);
      panel(o, "fascia.webp", x, -0.46, -1.73, w / n, 0.59);
      b(o, m ? mint : gold, x, -0.13, -1.75, w / n - 0.07, 0.055, 0.07);
      for (let k = -1; k <= 1; k++)
        b(
          o,
          palette[(j + i) % 3],
          x + k * 0.24,
          -0.46,
          -1.75,
          0.14,
          0.31,
          0.03,
          -0.4,
        );
    }
    if (m) {
      for (const d of [-1, 1]) {
        T(o, steel, d * 0.87, -4, 0, 0.3, 7, 0.3);
        b(o, ink, 0, -3, 0, 0.13, 5, 0.12, d * 0.36);
      }
      glow(o, 0, -0.19, -1.8, 4, 0.55, 0x388277);
      moves.push((g) => {
        const p = g.surface(i);
        o.position.x = (p.l + p.r) / 2;
      });
    }
  });
  for (const [x, rail] of hurdles) {
    const o = block(x),
      y = rail ? 1.72 : 0.47,
      c = rail ? red : gold;
    if (rail)
      for (const z of [-1.4, 1.4]) b(o, steel, 0, 0.85, z, 0.14, 1.7, 0.14);
    b(o, ink, 0, y, 0, 1, rail ? 0.62 : 0.94, 3.1);
    for (let j = -1; j <= 1; j++)
      b(o, c, j * 0.29, y, -1.58, 0.15, 0.47, 0.06, -0.36);
    sign(o, rail ? "SLIDE" : "JUMP", 0, -0.5, -1.8, 2, 0.51);
  }
  flags.forEach((x, i) => {
    const o = block(x, 1.1),
      c = palette[i],
      cloth = J(o),
      fan = s.person(o, 2.6, 0, 0, i + 3);
    T(o, steel, 0, 2.8, 0, 0.13, 5.6, 0.13);
    B(o, gold, 0, 5.68, 0, 0.29, 0.29, 0.29);
    sign(o, "FLAG " + (i + 1) + "   >>>", 0, -0.47, -2.95, 3, 0.55);
    for (let j = 0; j < 10; j++) {
      const strip = J(cloth, 0.14 + j * 0.24);
      b(strip, c, 0, 0, 0, 0.26, 1.47, 0.04);
      b(strip, ink, 0, 0.42 - 0.095 * j, -0.03, 0.26, 0.33, 0.035);
      b(strip, cream, 0, -0.68, -0.03, 0.26, 0.07, 0.035);
      moves.push((g, t) => {
        strip.position.y = (0.17 * sin(j * 0.65 - t * 4) * j) / 9;
        strip.position.z = 0.15 * sin(j * 0.55 - t * 3);
      });
    }
    const flare = glow(o, 0, 5.7, -0.2, 2, 2, c);
    moves.push((g, t) => {
      const up = g.step > i;
      cloth.position.y = up
        ? 4.8 - (g.step === i + 1 ? (2 * g.flash) / 0.62 : 0)
        : 2.8;
      flare.setEnabled(up);
      fan.animate(t, up ? "dance" : "point", -1);
    });
  });
  beams.forEach((x, i) => {
    const o = block(x);
    for (const z of [-1.5, 1.5]) b(o, steel, 0, 2, z, 0.13, 4, 0.13);
    b(o, ink, 0, 4, 0, 0.45, 0.32, 3.2);
    b(o, cream, 0, 0.013, 0, 0.13, 0.025, 3);
    for (const [state, c, word] of [
      ["stop", red, "STOP"],
      ["wait", gold, "WAIT"],
      ["go", mint, "GO  >"],
      ["clear", mint, "CLEAR"],
    ]) {
      const a = J(o);
      sign(a, word, 0, 4, -1.7, 2, 0.6, "#" + c.toString(16));
      glow(a, 0, 4, -1.58, 4, 2, c);
      if (state === "stop" || state === "wait") {
        for (let j = 0; j < 6; j++)
          b(a, c, 0, 0.31 + j * 0.61, 0, 0.08, 0.055, 3);
        glow(a, 0, 2, -1.4, 0.8, 5, c);
      }
      moves.push((g) => a.setEnabled(g.gate(i) === state));
    }
  });
  // Finish gantry, enclosed east terrace and banks of lit apartment windows.
  const end = block(141, 0);
  b(end, ink, 0, -6.01, 0, 20, 12, 3.4);
  for (let j = 0; j < 7; j++)
    panel(end, "brick.webp", -8.5 + 3 * j, -2.8, -1.72, 3, 5.6);
  for (let j = 0; j < 9; j++) {
    const x = -10 + 2.45 * j;
    b(end, steel, x, 1.5, 1, 0.17, 3, 0.2);
    b(end, palette[j % 3], x + 1.2, 1, 1, 2.3, 1.65, 0.16);
    b(end, ink, x + 1.2, 1, 0.88, 2.25, 0.39, 0.05, 0.31);
  }
  for (let j = 0; j < 5; j++) {
    b(end, ink, 2 + j * 2, 2, 12, 2, 6, 20);
    b(end, palette[j % 3], 2 + j * 2, 4.9, 12, 2, 0.14, 20);
  }
  for (let x = -18; x < 170; x += 5) {
    const o = block(x, 27),
      h = 4 + 2 * sin(x * 15);
    b(o, ink, 0, h / 2, 0, 4.8, h, 1.5);
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 3; k++)
        if (sin(x + j * 6.6 + k * 3) > -0.3)
          b(
            o,
            k === 1 ? gold : cream,
            j - 1.5,
            h - 0.55 - k * 0.74,
            -0.8,
            0.39,
            0.26,
            0.06,
          );
  }
  for (let x = -2; x < 145; x += 3) {
    const o = block(x, -1.82);
    if (decks.slice(0, 4).some(([l, r]) => x > l + 0.55 && x < r - 0.55)) {
      b(o, ink, 0, -2.6, 0, 0.33, 3.65, 0.19);
      b(o, steel, 0, -1.14, 0, 0.55, 0.48, 0.23);
      b(o, cream, 0, -1.14, -0.13, 0.37, 0.12, 0.04);
      glow(o, 0, -1.16, -0.19, 1.9, 1.25, gold);
      b(o, ink, 0, -0.88, 0, 1.1, 0.14, 0.19);
    }
  }
  for (let x = -17; x < 156; x += 24)
    glow(block(x, 23.76, 8.6), 0, 0, 0, 6, 4, 0xffcc85);
  // Three crown banks are both the Giant's silhouette and the persistent score.
  const hall = block(centre),
    body = J(hall, 0, 4.9, 3.9);
  function plate(o, x, y, z, w, h, c) {
    b(o, ink, x, y, z, w + 0.14, h + 0.14, 0.49);
    b(o, c, x, y, z - 0.23, w, h, 0.16);
    for (const d of [-1, 1])
      for (const e of [-1, 1])
        B(
          o,
          cream,
          x + d * (w / 2 - 0.1),
          y + e * (h / 2 - 0.1),
          z - 0.33,
          0.08,
          0.08,
          0.05,
        );
  }
  plate(body, 0, 0, 0, 4, 2.3, 0x35466a);
  plate(body, 0, 0.03, -0.38, 3.55, 1.65, ink);
  for (let j = -3; j <= 3; j++)
    b(body, mint, j * 0.14, -0.46 + 0.022 * j * j, -0.74, 0.1, 0.085, 0.04);
  const light = new D.PointLight(
    "Restored stadium light",
    new D.Vector3(centre, 6, -2),
    scene,
  );
  light.diffuse = new D.Color3(1, 0.78, 0.44);
  light.range = 13;
  moves.push((g) => (light.intensity = Math.max(0, g.step - 3) * 0.46));
  for (const d of [-1, 1]) {
    const pillar = J(hall, d * 7.7, 0, 2);
    for (const e of [-1, 1])
      T(pillar, steel, 0.4 * e, 3.65, 0, 0.14, 7.6, 0.14);
    for (let j = 0; j < 9; j++)
      b(
        pillar,
        gold,
        0,
        j * 0.79 + 0.38,
        0,
        0.1,
        1.1,
        0.1,
        j % 2 ? 0.79 : -0.79,
      );
    plate(pillar, 0, 7.42, 0, 1.5, 0.71, ink);
    for (let j = -1; j <= 1; j++)
      B(pillar, cream, j * 0.43, 7.42, -0.44, 0.37, 0.38, 0.2);
    glow(pillar, 0, 7.42, -0.64, 3, 2, cream);
    const sash = J(pillar, 0, 4, -0.15);
    b(sash, palette[d + 1], 0, 0, 0, 1.08, 4.8, 0.12);
    for (let j = 0; j < 3; j++)
      for (const e of [-1, 1])
        b(sash, ink, e * 0.23, j * 0.6 - 0.5, -0.1, 0.66, 0.18, 0.06, e * 0.64);
    moves.push((g, t) => (sash.rotation.y = 0.2 * sin(t * 3 + d)));
    const burst = J(hall, d * 5.4, 8.7, 6);
    for (let j = 0; j < 16; j++) {
      const a = J(burst);
      a.rotation.z = (j * PI) / 8;
      b(a, palette[j % 3], 0, 1, 0, 0.045, 0.25, 0.04);
      B(a, cream, 0, 1.22, 0, 0.08, 0.08, 0.08);
    }
    moves.push((g, t) => {
      burst.setEnabled(g.won);
      const u = (t * 0.57 + (d + 2) * 0.33) % 1,
        r = 0.1 + 1.6 * Math.sqrt(u);
      burst.scaling.set(r, r, 1);
      burst.position.y = 9 - u * u;
      burst.rotation.z = t * 0.25;
    });
  }
  const eyes = J(body);
  for (const d of [-1, 1]) {
    const leg = J(hall, d * 1.22, 0, 4);
    plate(leg, 0, 0.49, 0, 1.6, 0.86, steel);
    for (const e of [-1, 1]) {
      b(leg, steel, e * 0.39, 2, 0, 0.18, 3.7, 0.25);
      b(leg, gold, 0, 2, 0, 0.12, 2.6, 0.19, e * 0.31);
    }
    b(eyes, mint, d * 0.79, 0.24, -0.75, 0.62, 0.18, 0.05, d * 0.27);
    glow(eyes, d * 0.79, 0.24, -0.79, 1.55, 0.86, mint);
    const arm = J(body, d * 2, 0, 0),
      hand = J(arm, d * 2, -1.22, 0);
    B(arm, steel, 0, 0, 0, 1, 1, 1);
    for (const e of [-1, 1])
      b(
        arm,
        e === 1 ? gold : steel,
        d,
        -0.61 + e * 0.19,
        0,
        2.42,
        0.22,
        0.25,
        -d * 0.55,
      );
    plate(hand, 0, 0, 0, 1.84, 1.64, steel);
    for (const u of [-1, 1])
      for (const v of [-1, 1]) {
        B(hand, ink, u * 0.41, v * 0.38, -0.34, 0.76, 0.76, 0.21);
        B(hand, cream, u * 0.41, v * 0.38, -0.46, 0.56, 0.56, 0.15);
      }
    const ray = glow(hand, 0, -2.6, -0.58, 2.7, 7, 0xbf333b);
    moves.push((g) =>
      ray.setEnabled(g.attack === (d === 1 ? "Left" : "Right")),
    );
    const lamp = glow(hand, 0, 0, -0.6, 3.6, 3.6, gold);
    moves.push((g, t) => {
      const strike = g.attack === (d === 1 ? "Left" : "Right");
      arm.rotation.z =
        d *
        ((g.won ? 0.98 : strike ? 0.69 : g.attack === "Slide" ? 0.36 : 0) +
          0.12 * sin(t * 3 + d));
      hand.rotation.z = -arm.rotation.z + 0.12 * d;
      lamp.visibility = strike || g.won ? 1 : 0.38;
    });
  }
  for (let j = 0; j < 3; j++) {
    const bank = J(body, (j - 1) * 1.64, 1.96, 0);
    bank.rotation.z = (1 - j) * 0.14;
    plate(bank, 0, 0, 0, 1.48, 1.16, steel);
    const lit = J(bank);
    for (let k = -1; k <= 1; k++)
      for (const d of [-1, 1]) {
        B(bank, ink, k * 0.43, d * 0.234, -0.34, 0.38, 0.38, 0.14);
        B(lit, cream, k * 0.43, d * 0.234, -0.45, 0.34, 0.34, 0.12);
      }
    glow(lit, 0, 0, -0.6, 3.9, 2.85, gold);
    glow(lit, 0, 2.7, 0, 1.3, 8, 0x996437);
    moves.push((g) => lit.setEnabled(g.step > j + 3));
  }
  moves.push((g, t) => {
    body.position.y = 4.9 + 0.09 * sin(t * 3) + g.flash * 0.4;
    body.rotation.z = 0.032 * sin(t * 2);
    body.position.y += 0.3;
    eyes.scaling.y = g.won ? 0.65 : 1;
  });
  T(hall, gold, 0, 0.016, 0, 2.95, 0.03, 2.3);
  T(hall, ink, 0, 0.04, 0, 2.67, 0.025, 2.04);
  for (const d of [-1, 1]) {
    const lane = J(hall, d * 3.5, 0.03, 0),
      hot = J(hall, d * 2.8, 0, 0);
    b(lane, mint, 0, 0, 0, 3.6, 0.045, 3);
    sign(
      lane,
      d < 0 ? "<  HOLD" : "HOLD  >",
      0,
      -0.48,
      -1.86,
      3,
      0.6,
      "#54ffbf",
    );
    glow(hot, 0, 2.3, -0.8, 6.8, 6.3, 0xaf273b);
    b(hot, red, 0, 0, 0, 5.6, 0.035, 3);
    moves.push((g) => {
      lane.setEnabled(g.attack === (d < 0 ? "Left" : "Right"));
      hot.setEnabled(g.attack === (d < 0 ? "Right" : "Left"));
    });
  }
  const sweep = J(hall),
    bars = [];
  b(sweep, red, 0, 0, 0.48, 11, 0.085, 0.05);
  glow(sweep, 0, 0, 0.42, 16, 0.78, red);
  for (const c of [gold, mint]) {
    const bar = J(hall, 0, 8.6, 3.5);
    b(bar, c, 0, 0, 0, 9, 0.27, 0.05);
    bars.push(bar);
  }
  const track = J(hall, 0, 8.6, 3.6);
  b(track, ink, 0, 0, 0, 9.25, 0.43, 0.05);
  moves.push((g) => track.setEnabled(g.engaged));
  const board = J(hall, 0, 2.85, 2.4);
  for (const [a, word] of Object.entries({
    Jump: "JUMP",
    Slide: "SLIDE",
    Light: "LIGHT",
    Left: "<  LEFT",
    Right: "RIGHT  >",
    idle: "FLOODLIGHT GIANT",
    won: "MAMELODI SHINES",
  })) {
    const label = J(board);
    sign(label, word, 0, 0, 0, 4.65, 0.72);
    moves.push((g) =>
      label.setEnabled((g.attack || (g.won ? "won" : "idle")) === a),
    );
  }
  moves.push((g) => {
    sweep.setEnabled(["Jump", "Slide"].includes(g.attack) && !g.evaded);
    sweep.position.y = g.attack === "Jump" ? 0.63 : 1.63;
    sweep.position.z =
      1.35 - 2.3 * Math.max(0, Math.min(1, 1.7 - g.remaining / g.rate));
    bars.forEach((bar, i) => {
      bar.setEnabled(g.engaged && i === Number(g.remaining / g.rate <= 0.7));
      bar.scaling.x = Math.max(0.001, g.remaining / g.limit);
    });
  });

  const party = J(hall);
  for (let j = 0; j < 44; j++) {
    const f = J(party);
    b(f, palette[j % 3], 0, 0, 0, 0.1, 0.22, 0.05);
    moves.push((g, t) => {
      if (g.won) {
        f.position.set(
          6 * sin(j * 71) + 0.22 * cos(t + j),
          7.3 - ((j * 0.71 + t * 1.6) % 7),
          -1.6,
        );
        f.rotation.z = t * 4 + j;
      }
    });
  }
  moves.push((g) => party.setEnabled(g.won));
  notes.forEach(([x, y], i) => {
    const o = block(x, -0.63, y);
    B(o, gold, 0, 0, 0, 0.59, 0.59, 0.12);
    B(o, ink, 0, 0, -0.08, 0.45, 0.45, 0.04);
    B(o, gold, -0.05, -0.07, -0.12, 0.16, 0.11, 0.03);
    b(o, gold, 0.024, 0.025, -0.12, 0.05, 0.24, 0.03);
    moves.push((g, t) => {
      o.setEnabled(!(g.a.notes & (1 << i)));
      o.position.y = y + 0.08 * sin(t * 3 + i);
    });
  });
  const shadow = J(root),
    halo = J(root);
  s.shadow(shadow, 0, 0, 0, 1.46, 0.64);
  for (let j = 0; j < 14; j++)
    G(
      halo,
      gold,
      0.42 * cos(j * 0.449),
      0,
      0.42 * sin(j * 0.449),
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
        arena = Math.min(1, Math.max(0, (g.x - 111) / 8)),
        width = Math.max(12 + arena * 5, aspect * (13 + arena * 3)),
        cx = (g.x + 1.65) * (1 - arena) + centre * arena,
        cy = 2.26 + arena * 1.16 + Math.max(0, g.y - 1.5) * 0.46;
      cam.position.set(cx, cy + 2.6, -12);
      cam.setTarget(new BABYLON.Vector3(cx, cy, 0));
      cam.fov = 2 * Math.atan(width / 24);
      sky.texture.uScale = Math.min(0.98, aspect / 3);
      sky.texture.uOffset =
        (1 - sky.texture.uScale) * (0.11 + (0.76 * cx) / 132);
      for (const o of blocks)
        o.setEnabled(
          Math.abs(o.position.x - cx) < width * (0.65 + o.position.z / 20) + 15,
        );
      for (const tick of ticks) tick(t);
      for (const move of moves) move(g, t);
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
