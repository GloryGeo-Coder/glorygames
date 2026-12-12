import { ink, gold, cream, cyan, pink } from "./models.mjs";
import { festivalStage } from "./festival-stage.mjs";
import { roofs, half, heights } from "./market.mjs";
const B = globalThis.BABYLON,
  V = B.Vector3,
  pi = Math.PI,
  plum = 0x341c47,
  orange = 0xff781e,
  jade = 0x008774,
  lime = 0x9ec831,
  red = 0xd62e47,
  copper = 0xe27732,
  steel = 0x746583;
export function marketScene(canvas, existing) {
  const { engine, scene, sky, cam, s, animate, sign, root, hero } =
    festivalStage(canvas, existing);
  const { joint: J, box: Q, round: R, ball: A, tube: T, disc: D, glow: G } = s;
  const carts = [],
    legs = [],
    claws = [],
    flags = [],
    eyes = [],
    sellers = [];
  const colours = [orange, jade, red];
  // Hand-painted timber promenade and brick arcades frame the two ends of the route.
  Q(root, plum, 0, -7, 1, 55, 14, 9);
  for (let i = -6; i <= 6; i++) {
    s.panel(root, "wood.webp", i * 3, 0.006, 1, 3, 9, pi / 2);
    s.panel(root, "fascia.webp", i * 3, -0.72, -3.51, 3, 1.26);
    s.panel(root, "garden.webp", i * 3, -1.94, -3.59, 3.18, 1.36);
  }
  Q(root, gold, 0, -0.05, -3.52, 40, 0.11, 0.06);
  for (const k of [-1, 1]) {
    let wall = J(root, k * 11, 0, 5.3);
    Q(wall, orange, 0, 2.4, 0, 4.8, 4.8, 1);
    s.panel(wall, "brick.webp", 0, 2.4, -0.51, 4.8, 4.8);
    s.panel(wall, "mural.webp", 0, 2.25, -0.53, 3.6, 3.5);
    R(wall, jade, 0, 4.81, 0, 5, 0.21, 1.24);
    sign(wall, k < 0 ? "ORLANDO" : "FRESH TODAY", 0, 4.4, -0.62, 4.23, 0.58);
  }
  for (let i = 0; i < 37; i++) {
    const x = i - 18,
      y = 6.45 + 0.86 * Math.cos(x * 0.58);
    const dy = y - (6.45 + 0.86 * Math.cos((x - 1) * 0.58));
    Q(
      root,
      ink,
      x - 0.5,
      y - dy / 2,
      6,
      Math.hypot(1, dy) + 0.02,
      0.028,
      0.03,
      Math.atan2(dy, 1),
    );
    const flag = J(root, x, y, 6);
    flags.push(flag);
    Q(flag, colours[i % 3], 0, -0.2, 0, 0.37, 0.37, 0.042, pi / 4);
    D(flag, gold, 0, -0.19, -0.04, 0.13, 0.13, 0.04);
  }
  for (let i = 0; i < 3; i++) {
    const cart = J(root),
      shade = J(root, roofs[i], 0, 4.9),
      col = colours[i];
    // Fixed striped shade shelters. The lower traversable cloth rolls onto its own spindle.
    for (const k of [-1, 1])
      T(shade, plum, k * 1.99, 1.99, 0.3, 0.105, 3.98, 0.105);
    for (let j = -5; j <= 5; j++) {
      const c = j % 2 ? cream : col;
      Q(shade, c, j * 0.39, 4, 0, 0.391, 0.08, 2.34, 0, -0.14);
      R(shade, c, j * 0.39, 3.74, -1.16, 0.39, 0.36, 0.09);
    }
    sign(shade, ["ORANGES", "LIMES", "TOMATOES"][i], 0, 3.28, -0.84, 2.66, 0.5);
    sellers.push(s.person(root, roofs[i] + 1.45, 0.02, 3.24, i + 1));
    const wheels = [];
    for (const k of [-1, 1]) {
      const wheel = J(cart, k * 0.92, 0.32, 1.22);
      wheels.push(wheel);
      D(wheel, ink, 0, 0, 0, 0.64, 0.64, 0.16);
      D(wheel, steel, 0, 0, -0.11, 0.5, 0.5, 0.06);
      for (let j = 0; j < 4; j++)
        Q(wheel, cream, 0, 0, -0.15, 0.041, 0.46, 0.025, (j * pi) / 4);
      D(wheel, gold, 0, 0, -0.18, 0.15, 0.15, 0.05);
    }
    R(cart, col, 0, 0.61, 1.85, 2.81, 0.5, 1.16);
    Q(cart, cream, 0, 0.88, 1.86, 2.97, 0.09, 1.24);
    for (let j = -1; j <= 1; j++) {
      const x = j * 0.9;
      R(cart, 0x9e5129, x, 1, 1.8, 0.84, 0.21, 0.81);
      for (let h = 0; h < 2; h++)
        for (let n = 0; n < 3 - h; n++) {
          const a = x + (n - 1 + h * 0.5) * 0.24,
            y = 1.14 + h * 0.16;
          A(cart, [orange, lime, red][i], a, y, 1.58, 0.265, 0.247, 0.27);
          A(cart, jade, a + 0.04, y + 0.119, 1.57, 0.114, 0.06, 0.082);
          A(cart, gold, a, 1.14, 1.9, 0.22, 0.23, 0.23);
        }
    }
    sign(cart, String(i + 1), 0, 0.62, 1.24, 0.8, 0.39);
    const roller = J(cart),
      cloth = J(roller),
      catchArm = J(cart),
      marker = J(cart),
      locked = J(cart),
      timer = J(cart);
    Q(timer, gold, 0, 0, 0, 3.52, 0.06, 0.05);

    const mast = J(cart, half, 0, 1.29);
    for (const k of [-1, 1]) T(mast, steel, 0, 0.5, k * 0.95, 0.099, 1, 0.099);
    D(roller, plum, 0, -0.09, 0, 0.29, 0.29, 2.28);
    D(roller, gold, 0, -0.09, -1.17, 0.23, 0.23, 0.08);
    for (let j = 0; j < 12; j++) {
      const x = (-(j + 0.5) * half) / 6,
        c = j % 2 ? cream : col;
      Q(cloth, c, x, -0.053, 0, half / 6 + 0.004, 0.106, 2.15);
      R(cloth, c, x, -0.167, -1.065, half / 6, 0.265, 0.074);
      Q(cloth, gold, x, -0.08, -1.11, half / 6, 0.035, 0.025);
    }
    // catches sit behind the runner and turn upright when secured.
    D(catchArm, plum, 0, 0.35, 0.75, 0.52, 0.52, 0.12);
    D(catchArm, gold, 0, 0.35, 0.67, 0.39, 0.39, 0.08);
    Q(catchArm, ink, 0, 0.54, 0.58, 0.1, 0.46, 0.09);
    A(catchArm, orange, 0, 0.79, 0.57, 0.24, 0.24, 0.22);
    G(marker, gold, 0, 0, 0.5, 1.23, 1.23);
    for (const k of [-1, 1])
      Q(marker, gold, k * 0.126, 0, 0.39, 0.11, 0.42, 0.09, -k * 0.76);
    D(locked, jade, 0, 0.34, -1.16, 0.44, 0.44, 0.08);
    Q(locked, cream, -0.063, 0.306, -1.215, 0.055, 0.145, 0.025, 0.79);
    Q(locked, cream, 0.047, 0.353, -1.215, 0.055, 0.23, 0.025, -0.73);
    carts.push({
      cart,
      wheels,
      roller,
      cloth,
      mast,
      catchArm,
      marker,
      locked,
      timer,
    });
  }
  const portal = J(root);
  for (const [x, y] of [
    [-7, 0],
    [6, heights[2]],
  ]) {
    const door = J(portal, x, y, 0.95);
    R(door, plum, 0, 1.22, 0.38, 1.56, 2.45, 0.19);
    R(door, jade, 0, 1.16, 0.25, 1.32, 2.32, 0.12);
    sign(door, x < 0 ? "ROOF ↑" : "ALLEY ↓", 0, 2.58, 0.15, 1.82, 0.47);
    G(door, cyan, 0, 1.08, 0.161, 1.81, 2.44);
  }
  // The walking stall is a citrus-orange crab with a fabric shell, eye stalks,
  // geared knees and hinged pincers. Its low claw marks the folding roof.
  const crab = J(root),
    shell = J(crab);
  R(shell, red, 0, 0, 0, 2.55, 1.01, 1.21);
  R(shell, orange, 0, 0.21, 0, 2.76, 0.89, 1.33);
  R(shell, ink, 0, 0.04, -0.61, 1.48, 0.44, 0.19);
  for (let i = -2; i <= 2; i++)
    Q(
      shell,
      gold,
      i * 0.17,
      0.05,
      -0.725,
      0.08,
      0.15 + 0.025 * Math.abs(i),
      0.05,
    );
  for (let i = -4; i <= 4; i++) {
    let c = i % 2 ? orange : cream;
    Q(shell, c, i * 0.285, 0.73, 0.08, 0.29, 0.15, 1.25);
    R(shell, c, i * 0.285, 0.59, -0.53, 0.29, 0.31, 0.11);
  }
  for (const k of [-1, 1]) {
    T(shell, plum, k * 0.65, 0.97, 0, 0.14, 0.56, 0.14);
    const eye = J(shell, k * 0.65, 1.23, 0);
    eyes.push(eye);
    A(eye, orange, 0, 0, 0, 0.65, 0.66, 0.63);
    D(eye, cream, 0, 0, -0.23, 0.51, 0.51, 0.17);
    D(eye, ink, 0, -0.035, -0.34, 0.32, 0.32, 0.08);
    D(eye, cyan, 0, 0, -0.39, 0.14, 0.14, 0.04);
    for (let j = 0; j < 3; j++) {
      const leg = J(crab, k * (0.45 + j * 0.31), -0.31, 0.38 - j * 0.37),
        knee = J(leg, k * (0.18 + j * 0.18), -0.32, 0);
      A(leg, plum, 0, 0, 0, 0.26, 0.26, 0.26);
      Q(
        leg,
        copper,
        k * (0.09 + j * 0.09),
        -0.16,
        0,
        0.19,
        0.4 + j * 0.14,
        0.21,
        k * (0.52 + j * 0.24),
      );
      A(knee, gold, 0, 0, 0, 0.25, 0.25, 0.25);
      Q(knee, plum, k * 0.05, -0.24, 0, 0.14, 0.54, 0.14, k * 0.2);
      R(knee, red, k * 0.13, -0.51, 0, 0.36, 0.14, 0.24);
      legs.push({ leg, knee, k, j });
    }
    const arm = J(shell, k * 1.18, 0.14, 0),
      hand = J(arm, k * 0.98, 0, -0.16),
      jaw = J(hand, k * 0.18, 0, 0);
    A(arm, gold, 0, 0, 0, 0.39, 0.39, 0.39);
    R(arm, plum, k * 0.52, 0, 0, 1, 0.23, 0.25);
    A(hand, orange, 0, 0, 0, 0.85, 0.81, 0.64);
    D(hand, red, 0, 0, -0.29, 0.46, 0.46, 0.1);
    D(hand, gold, 0, 0, -0.36, 0.18, 0.18, 0.04);
    R(hand, red, k * 0.43, -0.2, 0, 0.77, 0.25, 0.37, k * 0.15);
    R(jaw, orange, k * 0.27, 0.18, 0, 0.78, 0.27, 0.37, -k * 0.18);
    claws.push({ arm, hand, jaw, k });
  }
  const cable = J(root);
  T(cable, plum, 0, -0.5, 0, 0.045, 1, 0.045);
  const rail = J(root);
  Q(rail, plum, 1, 5.06, 4.15, 19, 0.14, 0.36);
  Q(rail, gold, 1, 5.11, 3.95, 19, 0.044, 0.04);
  for (const x of [-8.4, 10.4]) T(rail, plum, x, 2.54, 4.15, 0.12, 5.08, 0.12);
  const trail = J(root),
    shadow = J(root);
  s.shadow(shadow, 0, 0, 0, 1.13, 0.73);
  for (let i = 0; i < 6; i++)
    G(trail, cyan, -0.23 - i * 0.28, 0.97, -0.29, 0.9, 0.69 - i * 0.095);
  s.flush();
  let width = 0,
    height = 0,
    cx = null,
    cy = 2.3,
    bx = 1;
  function render(g, dt, reduced) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    if (width !== w || height !== h) {
      width = w;
      height = h;
      const r = Math.min(devicePixelRatio, 1.45, 1440 / w, 900 / h);
      engine.setSize(Math.round(w * r), Math.round(h * r));
    }
    const t = reduced ? 0 : g.t,
      step = Math.sin(t * 9),
      follow = 1 - Math.exp(-dt * 8),
      index = Math.min(2, g.round);
    const target = Math.max(-5.7, Math.min(5.7, g.x + 1.2));
    if (cx === null) cx = target;
    cx += (target - cx) * follow;
    cy += ((g.fight ? 3.6 + 0.26 * g.y : 3.56 + 0.32 * g.y) - cy) * follow;
    cam.fov = 2 * Math.atan(Math.max(13.6, (9.05 * w) / h) / 24);
    cam.position.set(cx, cy + 1.17, -12);
    cam.setTarget(new V(cx, cy, 0));
    sky.texture.uOffset = 0.12 + 0.004 * cx + 0.008 * Math.sin(t * 0.04);
    animate(t, {
      x: g.x,
      p: { pads: g.won ? 3 : 0 },
      fight: false,
      won: g.won,
    });
    hero.animate(g, g.t);
    flags.forEach((o, i) => (o.rotation.x = 0.16 * Math.sin(t * 2 + i * 0.4)));
    let floor = 0;
    carts.forEach(
      (
        { cart, wheels, roller, cloth, mast, catchArm, marker, locked, timer },
        i,
      ) => {
        const { left, right, y } = g.surface(i),
          ext = g.extension(i);
        cart.position.x = g.cart(i);
        wheels.forEach((o) => (o.rotation.z = -g.fraction(i) * 6.25));
        roller.position.set(half, y, 1.29);
        mast.scaling.y = y;
        cloth.scaling.x = Math.max(0.001, ext);
        cloth.setEnabled(ext > 0.005);
        const target = g.fight && i === index;
        timer.setEnabled(target && g.open);
        timer.position.set(0, y - 0.36, 0.075);
        timer.scaling.x = Math.max(0.001, 1 - g.phase / g.span);
        marker.setEnabled(
          (!g.climbing && i === g.m.parked) || (target && g.open),
        );
        marker.position.set(
          g.climbing ? 0 : -1.26,
          (g.climbing ? y + 1.26 : 2.26) + 0.084 * Math.sin(t * 4),
          0,
        );
        locked.setEnabled(i < g.round);
        locked.position.set(-1.44, y - 0.45, 1.28);
        catchArm.setEnabled(target && ext > 0.51);
        catchArm.position.y = y;
        catchArm.rotation.z = 0.15 * step;
        sellers[i].animate(
          t,
          g.won ? "dance" : g.rolling === i ? "walk" : "point",
          Math.sign(g.x - roofs[i]),
        );
        if (ext > 0.04 && g.x >= left && g.x <= right && g.y >= y - 0.03)
          floor = Math.max(floor, y);
      },
    );
    const aim = g.fight ? roofs[index] - 0.85 : g.won ? 7.35 : g.x * 0.58;
    bx += (aim - bx) * (1 - Math.exp(-dt * 3));
    crab.position.set(bx, 6.28, 4.12);
    cable.setEnabled(g.fight);
    if (g.fight) {
      const dx = roofs[index] + half - (bx + 0.69),
        dy = 4.94 - heights[index];
      cable.position.set(bx + 0.69, 4.94, 3.88);
      cable.rotation.z = Math.atan2(dx, dy);
      cable.scaling.y = Math.hypot(dx, dy);
    }
    shell.position.y = 0.05 * step;
    portal.setEnabled(g.won);
    eyes.forEach(
      (o) => (o.rotation.y = -0.09 * Math.max(-4, Math.min(4, g.x - bx))),
    );
    legs.forEach(({ leg, knee, k, j }) => {
      const a = Math.sin(t * 10 + j * pi + k * 1.57);
      leg.rotation.z = 0.19 * a;
      knee.rotation.z = -0.19 * a;
      leg.position.y = -0.31 + 0.1 * Math.max(0, a);
    });
    claws.forEach(({ arm, hand, jaw, k }) => {
      const snap = g.fight && (!g.open || g.closing);
      arm.rotation.z =
        k *
        (g.won
          ? 0.89 + 0.25 * step
          : k === 1 && g.fight
            ? -0.98
            : 0.32 + 0.16 * step);
      hand.rotation.z = k * (g.fight ? -0.33 : 0.12);
      jaw.rotation.z = k * (snap ? 0.12 + 0.14 * step : 0.72 + 0.08 * step);
    });
    shadow.position.set(g.x, floor + 0.017, 0);
    trail.setEnabled(!reduced && g.dashing > 0);
    trail.position.set(g.x, g.y, 0);
    trail.scaling.x = g.face;
    scene.render();
  }
  return { engine, scene, render };
}
