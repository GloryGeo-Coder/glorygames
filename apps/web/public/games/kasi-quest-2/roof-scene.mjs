import { festivalStage } from "./festival-stage.mjs";
import { ink, gold, cyan, cream, pink } from "./models.mjs";
import { aerialX as X, coverRadius, dialEnds } from "./broadcast.mjs";
const B = globalThis.BABYLON,
  V = B.Vector3,
  pi = Math.PI,
  plum = 0x432459,
  teal = 0x008994,
  red = 0xe04435,
  brass = 0xc87832;
export function roofScene(canvas, existing) {
  const { engine, scene, sky, cam, s, animate, sign, root, hero } =
    festivalStage(canvas, existing);
  const { joint: J, box: Q, round: R, tube: T, disc: D, glow: G, ball: A } = s;
  // Lower the street behind the studio so the skyline clears the parapet.
  const street = scene.transformNodes.find(
    (n) => !n.parent && n.position.x === -15,
  );
  if (street) street.position.y = -3.4;
  const lamps = [],
    radios = [],
    dishes = [],
    fans = [],
    bars = [],
    streamers = [];
  const beam = (o, c, x, y, z, w, h) => {
    Q(o, c, x, y, z, w, h, 0.055);
    G(o, c, x, y, z - 0.04, w * 4, h * 1.1);
  };
  Q(root, ink, 0, -5, 1, 24, 10, 6);
  for (let i = -4; i <= 4; i++) {
    const x = i * 2.6;
    s.panel(root, "wood.webp", x, 0.006, 1, 2.6, 6, pi / 2);
    s.panel(root, "brick.webp", x, -2.1, -2.015, 2.6, 4.2);
    s.panel(root, "fascia.webp", x, -0.41, -2.025, 2.6, 0.78);
    Q(root, brass, x, -0.03, -2.05, 2.6, 0.08, 0.08);
    T(root, plum, x, 0.53, 3.7, 0.07, 1.06, 0.07);
    const radio = J(root, x, -1.48, -2.15);
    if (Math.abs(i) === 1 || Math.abs(i) === 3) {
      radio.position.set(
        x + (Math.abs(i) === 3 ? -Math.sign(i) * 0.6 : 0),
        1.36,
        3.61,
      );
      radio.scaling.setAll(0.68);
    }
    R(radio, i % 2 ? teal : red, 0, 0, 0, 1.54, 0.86, 0.34);
    R(radio, ink, 0, 0.45, 0, 0.76, 0.24, 0.16);
    D(radio, ink, -0.35, 0, -0.19, 0.59, 0.59, 0.07);
    for (let j = -2; j <= 2; j++)
      Q(radio, brass, -0.35, 0.09 * j, -0.235, 0.41, 0.027, 0.03);
    D(radio, cream, 0.51, -0.13, -0.2, 0.19, 0.19, 0.07);
    Q(radio, ink, 0.32, 0.13, -0.2, 0.65, 0.17, 0.06);
    const lit = J(radio);
    beam(lit, cyan, 0.32, 0.13, -0.25, 0.58, 0.08);
    G(lit, gold, -0.35, 0, -0.25, 1.2, 1.2);
    radios.push(lit);
  }
  Q(root, teal, 0, 1.05, 3.7, 23, 0.09, 0.1);
  const host = s.person(root, -1.28, 0.03, 2, 1),
    shadow = J(root);
  s.shadow(shadow, 0, 0.02, 0, 1.15, 0.72);
  R(root, plum, 0, 0.52, 1.46, 1.49, 1, 0.82);
  sign(root, "ORLANDO FM", 0, 0.7, 1.02, 1.38, 0.36);
  T(root, ink, 0.37, 1.35, 1.44, 0.045, 0.76, 0.045);
  A(root, cream, 0.37, 1.74, 1.44, 0.16, 0.21, 0.16);
  for (let j = -4; j <= 4; j++) {
    let b = J(root, j * 0.124, 0.15, 1.01);
    Q(b, j % 2 ? gold : cyan, 0, 0.16, 0, 0.081, 0.32, 0.038);
    bars.push(b);
  }
  const top = 2.9 + X / Math.sqrt(3),
    target = J(root, 0, top, 2.45);
  Q(target, ink, 0, 0, 0, 0.69, 0.69, 0.1, pi / 4);
  Q(target, gold, 0, 0, -0.08, 0.54, 0.54, 0.08, pi / 4);
  G(target, gold, 0, 0, -0.16, 2.1, 2.1);
  for (const k of [-1, 1]) {
    const x = k * X;
    const wall = J(root, x, 0, 2.45);
    for (const h of [-1, 1]) T(wall, plum, h * 0.57, 1.32, 0, 0.1, 2.62, 0.1);
    R(wall, teal, 0, 1, 0, 1.96, 1.89, 0.44);
    R(wall, ink, 0, 1, -0.24, 1.79, 1.59, 0.11);
    for (let j = 0; j < 6; j++)
      Q(wall, brass, 0, 0.38 + j * 0.12, -0.315, 1.53, 0.044, 0.04);
    D(wall, cream, 0, 1.42, -0.34, 0.63, 0.63, 0.09);
    const dial = J(wall, 0, 1.42, -0.41);
    Q(dial, red, 0, 0.12, 0, 0.063, 0.28, 0.05);
    const turn = J(wall, 0, 2.9, 0);
    D(wall, brass, 0, 2.45, 0, 0.61, 0.61, 0.29);
    T(turn, ink, 0, -0.16, 0, 0.18, 0.68, 0.18);
    for (let j = -5; j <= 5; j++) {
      let a = j * 0.206;
      Q(
        turn,
        j % 2 ? cream : brass,
        Math.sin(a) * 1.03,
        0.98 - Math.cos(a) * 1.03,
        0,
        0.25,
        0.14,
        0.54,
        a,
      );
    }
    T(turn, ink, 0, 0.42, 0, 0.045, 0.88, 0.045);
    A(turn, cyan, 0, 0.86, 0, 0.22, 0.22, 0.22);
    const ray = J(turn, 0, 0.93, 0);
    beam(ray, cyan, 0, 2.19, 0, 0.068, 4.38);
    const end = J(ray, 0, 4.38, 0);
    G(end, cyan, 0, 0, 0, 0.85, 0.85);
    const cover = J(root, x, 0, 0),
      tune = J(root, x, 0, 0);
    for (let j = -4; j <= 4; j++)
      Q(cover, j % 2 ? gold : ink, j * 0.25, 0.027, 0, 0.245, 0.024, 1.5);
    for (let h of [-1, 1]) {
      Q(cover, gold, h * coverRadius, 0.055, 0, 0.048, 0.036, 1.69);
      T(cover, gold, h * coverRadius, 0.88, 0.56, 0.065, 1.74, 0.065);
    }
    sign(cover, "COVER", 0, 2.41, 0.68, 1.76, 0.46);
    sign(tune, "TUNE", 0, 2.41, 0.68, 1.69, 0.46, "#63ffff");
    G(tune, cyan, 0, 0.035, 0, 3.6, 1.9, true);
    dishes.push({ turn, ray, dial, cover, tune, k });
    const tower = J(root, k * 9.6, 0, 4);
    Q(tower, red, 0, 1.35, 0, 3.14, 2.7, 2.4);
    s.panel(tower, "mural.webp", 0, 1.34, -1.21, 3.1, 2.65);
    R(tower, teal, 0, 2.73, 0, 3.31, 0.19, 2.57);
    fans.push(s.person(tower, 0, 2.82, 0, k < 0 ? 2 : 3));
    for (let j = 0; j < 12; j++) {
      let a = j * 0.49;
      const f = J(
        tower,
        -k * (1.55 + j * 0.48),
        4.36 + 0.39 * Math.cos(a),
        2.1,
      );
      Q(f, ink, 0, 0, 0, 0.52, 0.028, 0.03, k * 0.18 * Math.sin(a));
      Q(f, [pink, cyan, gold][j % 3], 0, -0.2, 0, 0.22, 0.3, 0.04);
      streamers.push(f);
    }
  }
  // A broadcast receiver with an analogue tuning crown, rotating antenna rotor and twin speaker pods.
  const mast = J(root, 0, 0, 4.4),
    head = J(mast, 0, 4.52, 0),
    rotor = J(head, 0, 1.19, 0),
    needle = J(head, 0, 0.08, -0.71);
  for (const k of [-1, 1]) {
    T(mast, plum, k * 0.53, 2, 0, 0.14, 4, 0.14);
    for (let j = 0; j < 5; j++)
      Q(mast, brass, 0, 0.41 + j * 0.72, 0, 1.27, 0.077, 0.09, k * 0.58);
  }
  R(head, ink, 0, 0, 0, 3.13, 2.13, 1.15);
  R(head, red, 0, 0, -0.22, 3.03, 2.02, 0.79);
  D(head, gold, 0, 0.08, -0.64, 1.94, 1.94, 0.09);
  D(head, plum, 0, 0.08, -0.7, 1.79, 1.79, 0.06);
  for (let j = -8; j <= 8; j++) {
    const a = j * 0.16;
    Q(
      head,
      cream,
      0.77 * Math.sin(a),
      0.08 + 0.77 * Math.cos(a),
      -0.76,
      0.035,
      j % 4 ? 0.09 : 0.19,
      0.04,
      -a,
    );
  }
  Q(needle, cyan, 0, 0.38, -0.09, 0.058, 0.72, 0.03);
  const angry = J(head),
    happy = J(head);
  for (const k of [-1, 1]) {
    Q(angry, pink, k * 0.34, 0.12, -0.86, 0.43, 0.17, 0.05, k * 0.32);
    G(angry, pink, k * 0.34, 0.12, -0.9, 0.9, 0.56);
    Q(happy, cyan, k * 0.34, 0.17, -0.86, 0.23, 0.25, 0.05);
    Q(happy, cyan, k * 0.13, -0.19, -0.86, 0.32, 0.07, 0.05, k * 0.46);
    const pod = J(head, k * 1.67, 0, 0);
    R(pod, brass, 0, 0, 0, 0.61, 1.54, 0.93);
    for (const y of [-0.36, 0.36]) {
      D(pod, ink, 0, y, -0.48, 0.51, 0.51, 0.12);
      D(pod, teal, 0, y, -0.57, 0.35, 0.35, 0.07);
      D(pod, cream, 0, y, -0.63, 0.13, 0.13, 0.04);
    }
    T(rotor, brass, k * 1.33, 0.25, 0, 0.085, 0.72, 0.085);
    A(rotor, gold, k * 1.33, 0.6, 0, 0.22, 0.22, 0.22);
    G(rotor, pink, k * 1.33, 0.6, 0, 1, 1);
  }
  Q(rotor, ink, 0, 0, 0, 2.83, 0.13, 0.14);
  for (let j = -1; j <= 1; j++) {
    let o = J(head, j * 0.32, -0.43, -0.82);
    D(o, cyan, 0, 0, 0, 0.16, 0.16, 0.05);
    G(o, cyan, 0, 0, -0.04, 0.56, 0.56);
    lamps.push(o);
  }
  const live = J(mast),
    studio = J(root),
    ready = J(root);
  sign(live, "ON AIR", 0, 2.88, -0.56, 2.31, 0.56, "#73fff0");
  sign(ready, "GO LIVE", 0, 2.37, 0.72, 2.05, 0.48);
  sign(studio, "REHEARSAL", 0, 2.46, 1.05, 2.71, 0.53);
  for (let k of [-1, 1])
    sign(studio, k < 0 ? "EXIT" : "KEYS", k * X, 2.4, 0.62, 1.74, 0.46);
  const scan = J(root),
    flash = J(root);
  for (let j = 0; j < 13; j++)
    Q(
      scan,
      j % 2 ? pink : cream,
      0.085 * Math.sin(j * 3),
      0.13 + j * 0.23,
      -0.28,
      0.055,
      0.33,
      0.06,
      j % 2 ? 0.57 : -0.57,
    );
  G(scan, pink, 0, 1.5, -0.33, 1.02, 5.8);
  G(scan, pink, 0, 0.05, 0, 2, 1.3, true);
  Q(flash, pink, 0, 0.5, 0, 0.065, 1, 0.054);
  Q(flash, cream, 0, 0.5, -0.04, 0.022, 1, 0.034);
  const halo = J(root);
  G(halo, cyan, 0, 0, 0, 2.8, 2.8);
  const notes = Array.from({ length: 24 }, (_, i) => {
    const n = J(root);
    Q(n, [cyan, gold, pink][i % 3], 0, 0, 0, 0.085, 0.18, 0.04);
    return n;
  });
  s.flush();
  let cx = 0,
    w = 0,
    h = 0;
  function render(g, dt, reduced) {
    if (canvas.clientWidth !== w || canvas.clientHeight !== h) {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      let r = Math.min(devicePixelRatio, 1.45, 1440 / w, 900 / h);
      engine.setSize(Math.round(w * r), Math.round(h * r));
    }
    const t = reduced ? 0 : g.t,
      beat = Math.sin((t * 2 * pi * 114) / 60),
      ease = 1 - Math.exp(-dt * 9);
    const width = Math.max(14.5, (9.3 * w) / h);
    cx += (Math.max(-1.6, Math.min(1.6, g.x * 0.23)) - cx) * ease;
    cam.fov = 2 * Math.atan(width / 24);
    cam.position.set(cx, 4.13, -12);
    cam.setTarget(new V(cx, 2.9, 0));
    sky.texture.uOffset = 0.13 + 0.003 * cx + 0.008 * Math.sin(t * 0.04);
    animate(t, {
      x: g.x,
      p: { pads: g.won ? 3 : 0 },
      fight: false,
      won: g.won,
    });
    hero.animate(g, g.t);
    shadow.position.x = g.x;
    const point = g.fight
      ? g.clear
        ? -g.side
        : g.side
      : g.aligned(0)
        ? 1
        : -1;
    host.animate(t, g.won ? "mix" : point < 0 ? "pointLeft" : "point", point);
    fans.forEach((f) => f.animate(t, g.won ? "dance" : "mix"));
    streamers.forEach((n, i) => (n.rotation.x = 0.34 * Math.sin(t * 3 + i)));
    bars.forEach(
      (n, i) => (n.scaling.y = 0.24 + 0.73 * Math.abs(Math.sin(t * 5 + i))),
    );
    target.setEnabled(!g.r.linked);
    mast.setEnabled(g.r.linked);
    live.setEnabled(g.won && !g.jam);
    studio.setEnabled(g.jam);
    ready.setEnabled(!g.won && g.r.tuned === 6);
    dishes.forEach(({ turn, ray, dial, cover, tune, k }, i) => {
      turn.rotation.z +=
        ((-g.angle(i) * pi) / 180 - turn.rotation.z) * (reduced ? 1 : ease);
      ray.setEnabled(!g.r.linked);
      dial.rotation.z = 1.15 - 0.36 * g.r.tuned;
      cover.setEnabled(g.fight && !g.clear && k === g.side);
      tune.setEnabled(g.clear && k !== g.side);
    });
    halo.setEnabled(!g.r.linked || g.fight);
    halo.position.set(point * X, g.fight ? 0.3 : 2.95, 1.8);
    head.position.y = 4.52 + 0.11 * beat;
    rotor.rotation.y = t * (g.sweeping ? 5 : 1.55);
    needle.rotation.z = g.fight
      ? 1.14 - (2.28 * g.clock) / g.limit
      : -0.25 * beat;
    angry.setEnabled(g.fight);
    happy.setEnabled(!g.fight);
    lamps.forEach((n, i) => n.setEnabled(g.r.tuned >= dialEnds[i]));
    scan.setEnabled(g.sweeping);
    flash.setEnabled(g.sweeping);
    if (g.sweeping) {
      const x = g.beamX,
        dy = head.position.y - 2.94;
      scan.position.x = x;
      flash.position.set(x, 2.94, -0.27);
      flash.rotationQuaternion = B.Quaternion.FromUnitVectorsToRef(
        V.Up(),
        new V(-x, dy, 3.85).normalize(),
        flash.rotationQuaternion ?? B.Quaternion.Identity(),
      );
      flash.scaling.y = Math.hypot(x, dy, 3.85);
    }
    radios.forEach((n, i) =>
      n.setEnabled(g.won || [1, 7, 3, 5, 0, 8, 2, 6, 4].indexOf(i) < g.r.tuned),
    );
    notes.forEach((n, i) => {
      n.setEnabled(g.won && !reduced);
      if (g.won) {
        n.position.set(
          (i % 2 ? -1 : 1) *
            (2.4 + ((i * 7) % 17) * 0.23 + 0.32 * Math.sin(t + i)),
          (i * 1.23 + t * 0.96) % 6.9,
          1,
        );
        n.rotation.z = t * 2 + i;
      }
    });
    scene.render();
  }
  return { engine, scene, render };
}
