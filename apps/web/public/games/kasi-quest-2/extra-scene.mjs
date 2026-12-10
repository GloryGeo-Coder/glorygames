import { festivalStage } from "./festival-stage.mjs";
import { stadium } from "./stadium.mjs";
import { matchDay } from "./match-day.mjs";
import { booths, gates, obstacles, notes, names } from "./extra.mjs";
const ink = 0x141938,
  steel = 0x6b789e,
  cream = 0xfff1c6,
  gold = 0xffb526,
  mint = 0x40ffd0,
  red = 0xff4959,
  palette = [gold, 0x25caff, 0xff498b],
  { sin, cos, PI } = Math;
export function extraScene(canvas, existing) {
  const { engine, scene, sky, cam, s, sign, root, hero } = festivalStage(
    canvas,
    existing,
    true,
    "mamelodi-vista.webp",
  );
  const { joint: J, box: b, ball: B, tube: T, gem: G, panel } = s,
    blocks = [],
    ticks = [],
    moves = [];
  sky.color = new BABYLON.Color4(0.52, 0.43, 0.78, 1);
  scene.fogColor = new BABYLON.Color3(0.33, 0.27, 0.59);
  scene.fogEnd = 72;
  scene.lights[1].diffuse = new BABYLON.Color3(1, 0.74, 0.5);
  scene.lights[2].diffuse = new BABYLON.Color3(0.4, 0.8, 1);
  function block(x, z = 0, y = 0) {
    const o = J(root, x, y, z);
    blocks.push(o);
    return o;
  }
  stadium(s, root, block, sign, ticks);
  function fan(o, x, y, z, i, active) {
    const a = s.person(o, x, y, z, i);
    moves.push((g, t) =>
      a.animate(t, active(g) ? "dance" : "point", i % 2 ? 1 : -1),
    );
    return a.root;
  }
  function striped(o, x, y, z, w, c) {
    b(o, ink, x, y, z, w, 0.32, 0.09);
    for (let u = -w / 2 + 0.22; u < w / 2; u += 0.42)
      b(o, c, x + u, y, z - 0.06, 0.17, 0.29, 0.03, -0.38);
  }
  for (let x = -1.5; x < 114; x += 3) {
    const o = block(x);
    b(o, ink, 0, -5, 0, 3, 10, 3.4);
    panel(o, "brick.webp", 0, -2.7, -1.72, 3, 4);
    panel(o, "fascia.webp", 0, -0.46, -1.73, 3, 0.59);
    b(o, 0x236c78, 0, -0.06, 0, 3, 0.12, 3.44);
    b(o, gold, 0, -0.14, -1.73, 3, 0.05, 0.06);
    if (x < 84 && x % 12 === 7.5) {
      const arch = J(o, 0, 0, 3.1);
      T(arch, ink, 0, 3.6, 0, 0.13, 7.2, 0.13);
      for (let i = 0; i < 12; i++) {
        const y = 7.1 - 0.87 * sin((PI * i) / 12);
        b(arch, ink, i, y, 0, 1.04, 0.04, 0.04, -0.22 * cos((PI * i) / 12));
        const pennant = J(arch, i, y, 0);
        G(pennant, palette[i % 3], 0, -0.26, 0, 0.41, 0.57, 0.05);
        B(pennant, cream, 0, 0, 0, 0.13, 0.13, 0.13);
        moves.push((g, t) => (pennant.rotation.x = 0.52 * sin(t * 3 + i)));
      }
    }
  }
  fan(root, -0.7, 0, 1, 3, (g) => g.step > 0);
  for (const [x, low] of obstacles) {
    const o = block(x);
    if (low) {
      for (const z of [-1.35, 1.35]) b(o, steel, 0, 0.98, z, 0.19, 1.96, 0.21);
      b(o, ink, 0, 1.74, 0, 1.3, 0.65, 3.15);
      striped(o, 0, 1.98, -1.6, 1.36, red);
      sign(o, "SLIDE", 0, 1.62, -1.62, 1.23, 0.38);
      sign(o, "SLIDE", 0, -0.46, -1.84, 2, 0.52);
    } else {
      b(o, 0x803b69, 0, 0.52, 0, 1.2, 1.04, 3);
      striped(o, 0, 0.83, -1.54, 1.23, gold);
      b(o, steel, 0, 0.46, -1.54, 0.42, 0.11, 0.1);
      sign(o, "JUMP", 0, -0.46, -1.84, 2, 0.52);
    }
  }
  function rotor(o, x, y, z, r, c) {
    const hub = J(o, x, y, z);
    for (let j = 0; j < 3; j++) {
      const a = J(hub);
      a.rotation.z = (j * 2 * PI) / 3;
      b(a, steel, 0, r * 0.5, 0, 0.17, r, 0.18);
      b(a, c, 0, r * 0.81, -0.05, 0.28, r * 0.39, 0.21);
      b(a, cream, 0, r * 0.94, -0.17, 0.29, 0.07, 0.04);
    }
    B(hub, ink, 0, 0, 0, 0.87, 0.87, 0.48);
    G(hub, c, 0, 0, -0.24, 0.53, 0.53, 0.15);
    return hub;
  }
  gates.forEach((x, i) => {
    const o = block(x),
      c = palette[i],
      bar = J(o, 0, 0, 0);
    b(o, cream, 0, 0.015, 0, 0.17, 0.03, 3.45);
    for (const d of [-1, 1]) {
      b(o, ink, d * 2, 2.46, 1.7, 0.31, 4.92, 0.4);
      b(o, c, d * 2, 2.5, 1.46, 0.09, 4.8, 0.06);
    }
    b(o, ink, 0, 4.86, 1.68, 4.5, 0.5, 0.52);
    b(o, c, 0, 5.14, 1.68, 4.6, 0.09, 0.6);
    const wheel = rotor(bar, 0, 1.68, 0.48, 1.38, c);
    b(bar, ink, 0, 1.67, 1.02, 0.48, 3.34, 0.75);
    b(bar, red, 0, 1, -0.06, 0.23, 2, 0.12);
    for (const state of ["stop", "go", "closing", "clear"]) {
      const a = J(o),
        ok = ["go", "clear"].includes(state),
        color = ok ? mint : state === "closing" ? gold : red;
      sign(
        a,
        ok ? "GO   >>>" : state === "closing" ? "WAIT   ..." : "STOP   X",
        0,
        4.86,
        1.38,
        3,
        0.71,
        ok ? "#61ffcf" : "#ffbd82",
      );
      for (let j = -3; j <= 3; j++)
        B(a, color, j * 0.54, 4.4, 1.4, 0.18, 0.18, 0.18);
      for (const d of [-1, 1]) {
        b(a, color, d * 0.48, 0.023, 0, 0.15, 0.032, 3.4);
        b(a, color, d * 2, 2.3, 1.38, 0.11, 3.95, 0.07);
      }
      moves.push((g) => a.setEnabled(g.gate(i) === state));
    }
    moves.push((g, t) => {
      // Retract into the deck so the signal stays readable on short screens.
      const open = ["go", "clear"].includes(g.gate(i));
      bar.setEnabled(!open);
      wheel.rotation.z = -t * 2.1;
    });
  });
  booths.forEach(([x, h], i) => {
    const o = block(x, 0, h),
      c = palette[i];
    b(o, ink, 0, -h / 2, 0, 4, h, 3.28);
    panel(o, "brick.webp", 0, -h / 2, -1.66, 3.98, h);
    b(o, c, 0, -0.1, 0, 4.14, 0.2, 3.4);
    sign(
      o,
      names[i].toUpperCase() + "   /   0" + (i + 1),
      0,
      -0.57,
      -1.72,
      3.34,
      0.62,
    );
    for (const d of [-1, 1]) {
      b(o, ink, d * 1.86, 1.55, 1.45, 0.15, 3.1, 0.15);
      b(o, c, d * 1.86, 1.5, 1.32, 0.07, 3, 0.05);
    }
    for (let j = -4; j <= 4; j++) {
      const col = j % 2 ? cream : c;
      b(o, col, j * 0.49, 3.22, 0.5, 0.49, 0.15, 2.4);
      b(o, col, j * 0.49, 3.06, -0.68, 0.49, 0.29, 0.12);
    }
    fan(o, -1.32, 0, 0.79, i + 3, (g) => g.step > i);
    b(o, ink, 1.22, 0.58, 0.51, 0.89, 1.16, 0.8);
    b(o, c, 1.22, 1.12, 0.51, 1, 0.13, 0.9);
    const stub = J(o, 1.22, 1.8, 0.45);
    b(stub, cream, 0, 0, 0, 0.98, 0.61, 0.08);
    b(stub, c, -0.31, 0, -0.06, 0.22, 0.59, 0.06);
    for (let k = 0; k < 5; k++)
      b(stub, ink, 0.035 + k * 0.07, 0, -0.06, 0.03, 0.32, 0.03);
    const done = J(o);
    sign(done, "PUNCHED", 1.12, 1.76, 0.37, 1.33, 0.47, "#49ffcc");
    moves.push((g, t) => {
      stub.setEnabled(g.step <= i);
      done.setEnabled(g.step > i);
      stub.rotation.z = 0.18 * sin(3 * t);
      stub.position.y = 1.85 + 0.09 * cos(3 * t);
    });
  });
  // Each gatekeeper has its own face, headwear and three-spoked turnstile.
  const hall = block(101, 3.5);
  b(hall, ink, 0, -0.23, 0, 15, 0.46, 3.8);
  b(hall, gold, 0, 7.1, 0, 14, 0.14, 1.5);
  for (let j = -12; j <= 12; j++)
    B(hall, cream, j * 0.55, 6.88, -0.72, 0.14, 0.14, 0.14);
  for (const d of [-1, 1]) b(hall, ink, d * 6.8, 3.55, 0, 0.28, 7.1, 0.33);
  T(root, gold, 101, 0.018, 0, 3, 0.036, 3);
  T(root, ink, 101, 0.043, 0, 2.76, 0.025, 2.76);
  sign(root, "TURNSTILE   TRIO", 101, -0.49, -1.8, 4.55, 0.68);
  palette.forEach((c, i) => {
    const o = J(hall, (i - 1) * 4.15, 0, 0),
      head = J(o, 0, 4.2, 0);
    for (const d of [-1, 1]) {
      b(o, steel, d * 1.63, 3, 0, 0.28, 6, 0.42);
      b(o, c, d * 1.63, 3, -0.23, 0.11, 5.95, 0.06);
    }
    b(o, ink, 0, 6, 0, 3.44, 0.22, 0.6);
    // Suspension struts keep the three masks attached when the crowd passes below.
    for (const d of [-1, 1]) {
      b(o, steel, d * 0.93, 5.33, 0.36, 0.18, 1.33, 0.22);
      b(o, ink, d * 0.93, 5.51, 0.36, 0.28, 0.55, 0.31);
      const arm = J(head, d * 1.08, -0.64, -0.5);
      B(arm, steel, 0, 0, 0, 0.42, 0.42, 0.42);
      b(arm, ink, 0, -0.41, 0, 0.23, 0.82, 0.24);
      B(arm, c, 0, -0.86, 0, 0.44, 0.46, 0.48);
      b(arm, cream, 0, -0.73, -0.18, 0.27, 0.08, 0.06);
      moves.push((g, t) => {
        const active = g.step === 3 + i;
        arm.rotation.z =
          d *
          (g.step > 3 + i
            ? 2.38 + 0.17 * sin(t * 6)
            : active
              ? 0.46 + 0.4 * sin(t * 6 + d) + g.flash * 2
              : 0.12);
      });
    }
    b(head, c, 0, 0, 0, 2.52, 1.61, 1.33);
    b(head, ink, 0, 0.07, -0.69, 2.29, 0.91, 0.15);
    for (const d of [-1, 1]) {
      B(head, steel, d * 1.29, 0, 0, 0.51, 0.85, 0.87);
      b(
        head,
        cream,
        d * 0.51,
        0.1,
        -0.8,
        0.44,
        i === 1 ? 0.35 : 0.16,
        0.07,
        d * (i - 1) * 0.31,
      );
    }
    for (let j = -2; j <= 2; j++)
      b(head, ink, j * 0.17, -0.58, -0.69, 0.08, 0.21, 0.09);
    if (!i) {
      b(head, ink, 0, 0.88, -0.36, 2.86, 0.17, 1.83);
      B(head, c, 0, 0.89, 0, 2.37, 0.81, 1.42);
    }
    if (i === 1)
      for (let j = -2; j <= 2; j++)
        G(head, c, j * 0.35, 0.98, 0, 0.44, 0.98 - 0.15 * Math.abs(j), 0.41);
    if (i === 2) {
      T(head, c, 0, 0.99, 0, 1.77, 0.55, 1.77);
      B(head, cream, 0, 1.39, 0, 0.44, 0.44, 0.44);
    }
    const wheel = rotor(o, 0, 1.73, -0.7, 1.48, c),
      lit = J(o),
      done = J(o);
    // Mirror the next action on the active gate. Lit bulbs count accepted moves.
    for (const word of ["START", "Jump", "Slide", "Stamp"]) {
      const q = J(lit);
      sign(q, word.toUpperCase(), 0, 6.01, -0.37, 2.34, 0.63, "#fff595");
      moves.push((g) =>
        q.setEnabled(word === (g.performing ? g.sequence[g.cursor] : "START")),
      );
    }
    for (let j = 0; j < i + 3; j++) {
      const x = (j - (i + 2) / 2) * 0.45;
      B(lit, ink, x, 5.58, -0.64, 0.29, 0.29, 0.14);
      const bulb = J(lit, x, 5.58, -0.74);
      B(bulb, mint, 0, 0, 0, 0.21, 0.21, 0.1);
      moves.push((g) => bulb.setEnabled(g.cursor > j));
    }
    sign(done, "OPEN", 0, 6.01, -0.37, 2.26, 0.54, "#58ffcd");
    const crowd = fan(o, 0.73, 0, 0.54, i + 1, () => true);
    moves.push((g, t) => {
      const active = g.step === 3 + i,
        open = g.step > 3 + i;
      lit.setEnabled(active);
      done.setEnabled(open);
      crowd.setEnabled(open);
      wheel.setEnabled(!open);
      wheel.rotation.z = t * (active ? 2.6 : 0.63) * (i === 1 ? 1 : -1);
      head.position.y = 4.09 + 0.11 * sin(t * 4 + i) + (active ? 0.24 : 0);
      head.rotation.z = (active ? 0.13 : 0.04) * sin(t * 3 + i);
    });
  });
  // A shrinking strip represents time left without relying on colour or audio.
  const timer = J(root, 97.5, -1.03, -1.86),
    fill = J(timer);
  b(timer, ink, 3.5, 0, 0, 7.16, 0.31, 0.08);
  b(fill, mint, 3.5, 0, -0.06, 7, 0.18, 0.05);
  moves.push((g) => {
    timer.setEnabled(g.performing && g.cursor > 0);
    fill.scaling.x = g.cursor ? Math.max(0.001, g.remaining / g.limit) : 1;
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
    halo = J(root),
    stamp = J(root);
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
  b(stamp, gold, 0, 0, 0, 0.8, 0.21, 0.52);
  T(stamp, red, 0, 0.29, 0, 0.3, 0.46, 0.3);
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
        arena = Math.min(1, Math.max(0, (g.x - 94) / 6)),
        width = Math.max(12 + arena * 4, aspect * (13 + arena * 2)),
        cx = g.x + 1.65 * (1 - arena),
        cy = 2.26 + arena * 1.03 + Math.max(0, g.y - 1.5) * 0.46;
      cam.position.set(cx, cy + 2.6, -12);
      cam.setTarget(new BABYLON.Vector3(cx, cy, 0));
      cam.fov = 2 * Math.atan(width / 24);
      sky.texture.uScale = Math.min(0.98, aspect / 3);
      sky.texture.uOffset =
        (1 - sky.texture.uScale) * (0.11 + (0.76 * cx) / 121);
      for (const o of blocks)
        o.setEnabled(
          Math.abs(o.position.x - cx) < width * (0.65 + o.position.z / 20) + 15,
        );
      for (const tick of ticks) tick(t);
      for (const move of moves) move(g, t);
      const action = g.flash ? g.sequence[g.cursor - 1] : "",
        lift = action === "Jump" ? 1.2 * sin((PI * g.flash) / 0.34) : 0;
      shadow.setEnabled(g.on);
      shadow.position.set(g.x, g.y + 0.03, 0);
      halo.setEnabled(g.a.notes === 32767);
      halo.position.set(g.x, g.y + 2.33 + lift, 0);
      stamp.setEnabled(action === "Stamp");
      stamp.position.set(g.x + 0.82, 1 + g.flash * 3, -0.35);
      hero.animate(
        action
          ? {
              ...g,
              y: g.y + lift,
              on: !lift,
              vy: lift ? 5 : 0,
              sliding: action === "Slide",
              slideTime: action === "Slide" ? 0.3 : 0,
            }
          : g,
        g.t,
      );
      match(cx, width, t, g.won || (!reduced && g.t < g.until));
      scene.render();
    },
  };
}
