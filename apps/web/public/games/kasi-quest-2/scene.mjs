import { studio, ink, gold, cyan, pink, cream } from "./models.mjs";
import { street } from "./street.mjs";
import { pads, targets } from "./level.mjs";
const B = globalThis.BABYLON,
  V = B.Vector3,
  pi = Math.PI;
function bouncer(s) {
  const { joint: J, round: Q, ball: A, tube: T, disc: D } = s,
    root = J(null, 36.2, 0, 0.62),
    body = J(root, 0, 2.38, 0),
    grip = [],
    hands = [],
    springs = [];
  body.enameled = true;
  root.rotation.y = 0.39;
  for (let k of [-1, 1]) {
    Q(body, 0x573746, k * 1.26, 0, -0.78, 0.15, 2.42, 0.1);
    for (let j of [-1, 1]) {
      Q(body, ink, k * 1.17, j * 1.12, -0.87, 0.38, 0.21, 0.13);
      D(body, cream, k * 1.19, j * 1.11, -0.96, 0.072, 0.072, 0.025);
    }
    for (let j = 0; j < 5; j++)
      Q(
        body,
        ink,
        k * 1.05,
        0.01 - j * 0.125,
        -0.94,
        0.16,
        0.052,
        0.04,
        -0.35 * k,
      );
  }

  for (let k of [-1, 1]) {
    const pod = J(body, k * 1.08, 1.02, -0.27);
    pod.rotation.z = -k * 0.29;
    Q(pod, ink, 0, 0, 0, 0.67, 0.95, 1.17);
    Q(pod, 0xf49924, 0, 0, -0.57, 0.59, 0.84, 0.14);
    D(pod, ink, 0, -0.098, -0.66, 0.5, 0.5, 0.09);
    D(pod, gold, 0, -0.098, -0.72, 0.36, 0.36, 0.049);
    A(pod, ink, 0, -0.098, -0.75, 0.17, 0.17, 0.08);
    for (let n = 0; n < 4; n++)
      Q(pod, ink, 0, 0.18 + n * 0.055, -0.66, 0.42, 0.034, 0.025);
    for (let n = 0; n < 4; n++)
      Q(body, 0x9c5927, k * 1.306, -0.59 + n * 0.25, 0, 0.05, 0.114, 0.91);
    Q(body, cyan, k * 0.392, 1.007, -1.012, 0.24, 0.038, 0.045, k * 0.26);
    s.glow(body, 0x08eafa, k * 0.4, 0.8, -1.052, 0.79, 0.35);
  }
  Q(body, ink, 0, 0, 0, 2.48, 2.59, 1.43);
  Q(body, gold, 0, 0.03, -0.09, 2.62, 2.38, 1.45);
  Q(body, 0x392c47, 0, 0.79, -0.81, 2.24, 0.77, 0.22);
  Q(body, 0x141129, 0, 0.8, -0.94, 2.05, 0.58, 0.06);
  let eyes = J(body, 0, 0.8, -1);
  for (let k of [-1, 1])
    A(eyes, cyan, k * 0.43, 0, 0, 0.44, 0.18, 0.07, k * 0.36);
  D(body, ink, 0, -0.36, -0.88, 1.76, 1.76, 0.23);
  D(body, 0xa06643, 0, -0.36, -1.01, 1.6, 1.6, 0.1);
  for (let i = 0; i < 24; i++) {
    let a = (i * pi) / 12;
    D(
      body,
      i % 3 ? 0xb8802b : cream,
      0.84 * Math.cos(a),
      -0.36 + 0.84 * Math.sin(a),
      -1.047,
      0.04,
      0.04,
      0.027,
    );
  }
  let cone = J(body, 0, -0.36, -1.12);

  const diaphragm = [0x28152f, 0x951354, 0x570a48].map((c, i) => {
    let m = new B.StandardMaterial("speaker rubber", root.getScene());
    m.diffuseColor = B.Color3.FromInts(c >> 16, (c >> 8) & 255, c & 255);
    m.specularPower = 32;
    m.emissiveColor = m.diffuseColor.scale(i ? 0.4 : 0);
    return m;
  });
  // Concentric rolled surrounds over a recessed diaphragm.
  const rings = [];
  for (let j = 0; j < 22; j++) {
    const r = 0.737 - j * 0.026,
      z = -0.04 + (0.18 * j) / 22;
    const ring = B.MeshBuilder.CreateTorus(
      "woofer",
      { diameter: r * 2, thickness: j === 0 ? 0.11 : 0.037, tessellation: 32 },
      root.getScene(),
    );
    ring.parent = cone;
    ring.rotation.x = pi / 2;
    ring.position.z = z;
    rings.push(ring);
    ring.material = diaphragm[j === 0 ? 0 : j % 3 ? 1 : 2];
  }

  // Merge by finish before parenting so the diaphragm moves as three draws.
  for (const material of diaphragm) {
    const group = rings.filter((m) => m.material === material);
    for (const ring of group) ring.parent = null;
    const mesh = B.Mesh.MergeMeshes(group, true, true);
    mesh.parent = cone;
  }
  A(cone, 0x50113e, 0, 0, 0.06, 0.48, 0.48, 0.41);
  const pulse = s.glow(cone, 0xff008c, 0, -0.23, -0.21, 2.26, 1.62);
  T(body, ink, 0, 1.37, 0, 0.51, 0.13, 0.51);
  let beacon = J(body, 0, 1.54, 0);
  A(beacon, 0xff244e, 0, 0, 0, 0.42, 0.43, 0.42);
  Q(beacon, cream, 0, 0.09, -0.19, 0.08, 0.1, 0.05);
  for (let k of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      D(body, ink, k * 1.07, -0.85 + j * 0.43, -0.85, 0.21, 0.21, 0.11);
      D(body, cream, k * 1.07, -0.85 + j * 0.43, -0.92, 0.085, 0.085, 0.03);
    }
    let a = J(body, k * 1.35, 0.44, 0);
    grip.push(a);
    D(a, ink, 0, 0, 0, 0.7, 0.7, 0.73);
    Q(a, 0x4b3952, k * 0.4, -0.27, 0, 0.98, 0.37, 0.42, -k * 0.56);
    D(a, gold, k * 0.78, -0.53, 0, 0.59, 0.59, 0.56);
    for (let j = 0; j < 4; j++)
      Q(
        a,
        j % 2 ? ink : gold,
        k * (0.32 + j * 0.12),
        -0.24 - j * 0.074,
        0,
        0.105,
        0.43,
        0.45,
        -k * 0.56,
      );

    const wrist = J(a, k * 0.78, -0.53, 0),
      digits = [];
    hands.push({ wrist, digits });
    D(a, ink, k * 0.78, -0.53, -0.312, 0.42, 0.42, 0.093);
    D(a, cream, k * 0.78, -0.53, -0.382, 0.18, 0.18, 0.041);
    T(wrist, ink, 0, 0.33, 0, 0.456, 0.65, 0.456);
    for (let n = 0; n < 4; n++)
      T(
        wrist,
        n % 2 ? gold : 0xa66321,
        0,
        0.29 + n * 0.104,
        0,
        0.71 + n * 0.046,
        0.104,
        0.71 + n * 0.046,
      );
    T(wrist, ink, 0, 0.68, 0, 0.85, 0.1, 0.85);
    A(wrist, 0x37253c, 0, 0.9, -0.02, 0.85, 0.76, 0.63);
    for (let j = -1; j <= 1; j++) {
      const finger = J(wrist, j * 0.265, 1.05, -0.12);
      digits.push(finger);
      Q(finger, 0x46324a, 0, 0.135, 0, 0.269, 0.38, 0.355);
      Q(finger, 0x1c152d, 0, 0.32, -0.04, 0.257, 0.116, 0.312);
      Q(
        finger,
        0x513b51,
        0,
        0.431,
        -0.091,
        0.252,
        0.24,
        0.32,
        -0.07 * j,
        -0.42,
      );
      Q(finger, 0xc47c3e, 0, 0.29, -0.201, 0.196, 0.025, 0.02);
    }
    A(wrist, 0x483548, -k * 0.39, 0.923, -0.17, 0.33, 0.56, 0.36, k * 0.64);
    let foot = J(root, k * 0.88, 0, 0);

    Q(foot, ink, 0, 0.14, 0, 1, 0.28, 1.16);
    A(foot, gold, 0, 0.28, 0, 1.03, 0.54, 1.08);

    const strut = J(foot, 0, 0.34, 0);
    springs.push(strut);
    T(strut, 0x493141, 0, 0.46, 0, 0.26, 0.95, 0.26);
    T(strut, ink, 0, 0.77, 0, 0.49, 0.33, 0.49);
    const path = Array.from(
      { length: 101 },
      (_, i) =>
        new V(
          0.286 * Math.cos((i * pi) / 12),
          0.009 * i,
          0.286 * Math.sin((i * pi) / 12),
        ),
    );
    const spring = B.MeshBuilder.CreateTube(
      "suspension",
      { path, radius: 0.052, tessellation: 9, cap: B.Mesh.CAP_ALL },
      root.getScene(),
    );
    spring.parent = strut;
    spring.material = new B.StandardMaterial("brass", root.getScene());
    spring.material.diffuseColor = new B.Color3(1, 0.51, 0.06);
    Q(foot, ink, 0, 0.24, -0.54, 0.72, 0.15, 0.04);
    for (let j = 0; j < 4; j++)
      Q(foot, cream, -0.24 + j * 0.15, 0.24, -0.57, 0.065, 0.13, 0.02, -0.4);
  }
  let last = 0,
    compression = 0;
  return (t, g) => {
    let wind = g.fight && g.warned && g.wave === null && !g.ready,
      bounce = g.won ? 0.18 : 0.085;

    const dt = Math.max(0, t - last);
    last = t;
    compression += ((wind ? 1 : 0) - compression) * (1 - Math.exp(-10 * dt));
    const kick = g.wave === null ? 0 : Math.max(0, 1 - (35.8 - g.wave) / 1.5);
    pulse.scaling.setAll(
      0.48 + 0.49 * compression + 0.65 * kick + 0.08 * Math.sin(t * 12),
    );
    body.position.y =
      (g.won ? 2.01 : 2.56) -
      compression * 0.43 +
      kick * 0.22 +
      bounce * Math.sin(t * 6);
    body.rotation.z =
      0.055 * Math.sin(t * 3) + 0.064 * compression - 0.073 * kick;
    eyes.position.x = g.won ? 0 : -0.12;
    eyes.scaling.y = g.won ? 0.48 : 1;
    grip.forEach((a, i) => {
      const k = i ? 1 : -1;
      a.rotation.z =
        k *
        (g.won
          ? 0.55 + 0.24 * Math.sin(t * 6 + i)
          : 0.16 * Math.sin(t * 4 + i) - compression * 0.31 + kick * 0.44);
      hands[i].wrist.rotation.z =
        k * (-0.37 + 0.12 * Math.sin(t * 4 + i) + 0.32 * compression);
      hands[i].wrist.rotation.x = -0.44 - 0.81 * compression - 0.52 * kick;
      hands[i].digits.forEach((finger, j) => {
        finger.rotation.x =
          -0.3 - 1.25 * compression - 0.15 * Math.sin(t * 4 + j);
        finger.rotation.z = (1 - j) * (0.18 - 0.14 * compression);
      });
      springs[i].scaling.y = Math.max(0.33, (body.position.y - 1.44) / 0.93);
    });
    cone.position.z =
      -1.12 - (g.wave !== null ? 0.16 : 0.04) * (1 + Math.sin(t * 29));
    beacon.rotation.y = t * 5;
    beacon.setEnabled(!g.won);
  };
}
export function createScene(canvas, existing) {
  const engine =
      existing ??
      new B.Engine(canvas, true, {
        preserveDrawingBuffer: true,
        stencil: false,
        adaptToDeviceRatio: false,
      }),
    scene = new B.Scene(engine);
  scene.clearColor = new B.Color4(0.36, 0.7, 0.98, 1);

  const skyLight = new B.Layer("evening", "orlando-vista.webp", scene, true);

  skyLight.texture.wrapU = skyLight.texture.wrapV = B.Texture.CLAMP_ADDRESSMODE;
  skyLight.texture.uScale = 0.72;
  skyLight.texture.vScale = 1;
  skyLight.texture.vOffset = 0;
  scene.fogMode = B.Scene.FOGMODE_LINEAR;
  scene.fogStart = 15;
  scene.fogEnd = 95;
  scene.fogColor = new B.Color3(0.96, 0.73, 0.76);
  const cam = new B.FreeCamera("track", new V(0, 3, -10), scene);
  cam.minZ = 0.1;
  cam.maxZ = 160;
  const sky = new B.HemisphericLight("sky", new V(0, 1, -0.18), scene);
  sky.intensity = 0.72;
  sky.diffuse = new B.Color3(0.87, 0.85, 1);
  sky.groundColor = new B.Color3(0.48, 0.38, 0.55);
  const sun = new B.DirectionalLight("sun", new V(0.82, -0.62, 0.24), scene);
  sun.diffuse = new B.Color3(1, 0.86, 0.68);
  sun.intensity = 1.24;
  const rim = new B.DirectionalLight("rim", new V(-0.56, -0.33, -0.91), scene);

  rim.diffuse = new B.Color3(1, 0.69, 0.42);
  rim.intensity = 1.36;

  const bassLight = new B.PointLight(
    "speaker reflection",
    new V(35, 1.5, -1.12),
    scene,
  );
  bassLight.diffuse = new B.Color3(1, 0.04, 0.45);
  bassLight.range = 4;
  const s = studio(scene),
    { joint: J, box: Q, ball: A, tube: T, disc: D } = s,
    ambient = street(s),
    player = s.hero(),
    boss = bouncer(s),
    set = J(null);
  function deck(x, y, w) {
    let o = J(set, x, y, 0);
    Q(o, ink, 0, -0.23, 0, w, 0.45, 1.52);
    Q(o, gold, 0, -0.055, 0, w, 0.11, 1.56);
    for (let i = 0; i < w * 3 - 1; i++)
      Q(
        o,
        cyan,
        -w / 2 + 0.2 + i * 0.33,
        -0.28,
        -0.78,
        0.14,
        0.14,
        0.04,
        pi / 4,
      );
    return o;
  }
  deck(12, 1.25, 3.1);
  deck(20, 2.25, 3.15);
  let lift = deck(15.75, 0, 2.2),
    shade = deck(7, 1.4, 2.85);
  for (let x of [14.88, 16.63]) {
    Q(set, ink, x, 1.3, 0.83, 0.15, 2.6, 0.2);
    Q(set, cyan, x, 1.3, 0.71, 0.055, 2.6, 0.03);
  }
  let poster = J(set, 7, 2.68, 0.05);
  Q(poster, gold, 0, 0, 0, 0.83, 0.72, 0.08);
  s.mural(poster, 0, 0, -0.05, 0.74, 0.62);
  for (let i = 0; i < 7; i++)
    Q(
      shade,
      i % 2 ? cream : pink,
      -1.2 + i * 0.4,
      -0.17,
      -0.8,
      0.39,
      0.28,
      0.08,
    );
  const flag = J(set, 24, 0, 0.91);
  T(flag, cream, 0, 1.17, 0, 0.075, 2.34, 0.075);
  let cloth = J(flag, 0, 2, 0);
  Q(cloth, 0x00dac2, 0.47, 0, 0, 0.96, 0.62, 0.08);
  D(cloth, cream, 0.43, -0.1, -0.055, 0.19, 0.15, 0.04);
  Q(cloth, cream, 0.5, 0.05, -0.06, 0.05, 0.29, 0.03);
  Q(set, 0x453253, 39, 1.8, 1.5, 3.1, 3.6, 0.6);
  Q(set, 0x231537, 39, 1.36, 1.18, 2.06, 2.72, 0.05);
  s.mural(set, 39, 1.45, 1.14, 1.85, 1.95);
  for (let x of [37.9, 40.1]) Q(set, gold, x, 1.47, 1.11, 0.14, 2.94, 0.15);
  Q(set, 0xe4583b, 39, 3.63, 1.51, 3.55, 0.2, 1.5);
  let door = J(set, 39, 0, 1.02);
  Q(door, 0x148c90, 0, 1.35, 0, 1.95, 2.7, 0.15);
  for (let i = 0; i < 6; i++) Q(door, cyan, 0, i * 0.42, 0, 1.9, 0.04, 0.04);
  Q(set, 0x371f46, 19, -5.8, -1.48, 51, 9, 0.25);
  for (let j = 0; j < 96; j++) {
    let x = -6 + j * 0.53;
    s.gem(
      set,
      j % 2 ? 0x215143 : 0x213957,
      x,
      -2.1,
      -2.12,
      0.89,
      1.76,
      0.65,
      0.32 * Math.sin(j),
    );
  }
  // Truss, hinged stage lamps and speaker stacks frame the final encounter.
  const lamps = [];
  for (let x of [25.9, 39.1]) {
    for (let k of [-1, 1])
      Q(set, ink, x + k * 0.17, 2.9, 4.78, 0.085, 5.8, 0.12);
    for (let j = 0; j < 16; j++)
      Q(
        set,
        0x926578,
        x,
        0.2 + j * 0.35,
        4.78,
        0.058,
        0.49,
        0.07,
        j % 2 ? 0.76 : -0.76,
      );
  }
  Q(set, ink, 32.5, 5.55, 4.78, 13.6, 0.15, 0.17);
  for (let i = 0; i < 14; i++) {
    let a = J(set, 26.2 + i * 0.96, 5.5, 4.73);
    lamps.push(a);
    Q(a, ink, 0, -0.17, 0, 0.34, 0.38, 0.29);
    D(a, i % 2 ? pink : gold, 0, -0.21, -0.16, 0.24, 0.24, 0.04);

    D(a, cream, 0, -0.21, -0.19, 0.13, 0.13, 0.02);
    s.glow(a, i % 2 ? 0xff5387 : 0xffbb42, 0, -0.21, -0.21, 0.78, 0.78);
  }
  for (let x of [26, 37.8]) {
    Q(set, ink, x, 1, 3.62, 1.17, 2, 0.75);
    for (let j of [0.55, 1.45]) {
      D(set, 0x775775, x, j, 3.21, 0.85, 0.85, 0.08);
      D(set, ink, x, j, 3.15, 0.72, 0.72, 0.06);
      D(set, 0x99577a, x, j, 3.11, 0.29, 0.29, 0.04);
    }
  }
  const markers = [...pads, ...targets.map((x) => [x, 0])].map(([x, y]) => {
    let o = J(set, x, y, 0),
      off = J(o),
      on = J(o),
      hint = J(o, 0, 1.22, 0);
    for (let [v, c] of [
      [off, 0x734060],
      [on, gold],
    ]) {
      T(v, ink, 0, 0.025, 0, 1.6, 0.064, 1.23);
      T(v, c, 0, 0.065, 0, 1.52, 0.055, 1.18);
      T(v, ink, 0, 0.099, 0, 1.23, 0.022, 0.94);
      T(v, c, 0, 0.115, 0, 0.98, 0.024, 0.74);

      T(v, ink, 0, 0.129, 0, 0.92, 0.016, 0.69);
      T(v, c, -0.085, 0.146, 0, 0.259, 0.015, 0.18);
      Q(v, c, 0.033, 0.145, 0.081, 0.055, 0.019, 0.24);
      Q(v, c, 0.112, 0.145, 0.19, 0.21, 0.019, 0.054);
      Q(v, c, 0, -0.18, -0.82, 0.86, 0.12, 0.03);
    }

    s.glow(on, 0xff9815, 0, 0.166, 0, 2.57, 1.92, true);
    s.glow(hint, 0xffb224, 0, 0, -0.1, 1.16, 1.16);
    D(hint, gold, 0, 0, 0, 0.61, 0.61, 0.095);
    D(hint, 0x962e48, 0, 0, -0.05, 0.47, 0.47, 0.028);
    D(hint, cream, -0.045, -0.08, -0.074, 0.16, 0.13, 0.025);
    Q(hint, cream, 0.014, 0.03, -0.075, 0.046, 0.22, 0.022);
    Q(hint, cream, 0.075, 0.13, -0.075, 0.16, 0.048, 0.021);
    return { off, on, hint };
  });

  // Only the bright leading crest collides. The thin tail dissolves behind it.
  const ripple = J(set);
  s.glow(ripple, 0xff008b, 0, 0.22, -0.13, 1.42, 1.09);
  s.glow(ripple, 0xff009f, 0, 0.016, 0, 1.97, 2.75, true);
  A(ripple, 0xff33ac, 0, 0.19, 0, 0.22, 0.37, 1.72);
  A(ripple, 0xffefff, 0, 0.19, -0.068, 0.116, 0.31, 1.76);
  const trails = [0xff2da6, 0xffd8f9, 0xff53de].map((c, i) => {
    // World-space ribbons stay readable on small screens where a WebGL
    // line would only occupy one pixel. Taper each strand away from impact.
    const pathArray = [-1, 1].map((k) =>
      Array.from({ length: 49 }, (_, j) => new V(j * 0.082, k * 0.02, 0)),
    );
    const line = B.MeshBuilder.CreateRibbon(
      "bass trail",
      { pathArray, updatable: true },
      scene,
    );
    line.parent = ripple;
    const mat = new B.StandardMaterial("neon", scene);
    mat.disableLighting = true;
    mat.backFaceCulling = false;
    mat.emissiveColor = B.Color3.FromInts(c >> 16, (c >> 8) & 255, c & 255);
    line.material = mat;
    return (t) => {
      pathArray.forEach((row, n) =>
        row.forEach((p, j) => {
          p.y =
            0.23 +
            0.129 * Math.sin(j * 0.29 - t * 13 + i * 0.54) +
            (n ? 1 : -1) * (i === 1 ? 0.026 : 0.016) * (1 - j / 49);
          p.z = -0.51 + i * 0.14;
        }),
      );
      B.MeshBuilder.CreateRibbon(
        "bass trail",
        { pathArray, instance: line },
        scene,
      );
    };
  });
  const shimmer = Array.from({ length: 12 }, (_, j) =>
    s.glow(ripple, 0xea008c, j * 0.22, 0.21, -0.59, 0.64, 0.47 * (1 - j / 15)),
  );
  const warning = J(set);
  for (let j = 0; j < 27; j++)
    Q(warning, pink, 27 + j * 0.32, 0.02, -0.54, 0.19, 0.025, 0.15, 0, 0, 0.5);
  const shadow = J(set);
  s.shadow(shadow, 0, 0, 0, 1.18, 0.73);
  s.shadow(shadow, 0.37, 0, 0.15, 1.54, 0.52);
  s.shadow(set, 36, 0, 0.36, 4.7, 1.42);

  for (let x of [35.32, 37.08]) s.shadow(set, x, 0.01, 0.62, 1.49, 1.51);
  const fx = [];
  for (let i = 0; i < 32; i++) {
    let o = J(set);
    Q(o, [gold, cyan, pink, cream][i % 4], 0, 0, 0, 0.07, 0.15, 0.032);
    fx.push(o);
  }
  s.flush(); // Dynamic contact and directional shadows follow moving characters and props.
  sun.position.set(8, 22, -12);
  sun.autoCalcShadowZBounds = true;
  if (
    !/swiftshader|llvmpipe|software/i.test(engine.getGlInfo().renderer) &&
    !matchMedia("(pointer:coarse)").matches
  ) {
    const shadows = new B.ShadowGenerator(768, sun);
    shadows.usePercentageCloserFiltering = true;
    shadows.filteringQuality = B.ShadowGenerator.QUALITY_LOW;
    shadows.bias = 0.0006;
    shadows.normalBias = 0.04;
    shadows.setDarkness(0.27);
    for (const m of scene.meshes) {
      m.receiveShadows = true;
      const size = m.getBoundingInfo().boundingBox.extendSize;
      if (!m.material?.disableDepthWrite && size.x < 16 && size.y > 0.05)
        shadows.addShadowCaster(m, false);
    }
  }
  let cx = null,
    cy = 1.8,
    lastW = 0,
    lastH = 0;
  function render(g, dt, reduced) {
    let w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    if (w !== lastW || h !== lastH) {
      let ratio = Math.min(devicePixelRatio, 1.45, 1440 / w, 900 / h);
      engine.setSize(Math.round(w * ratio), Math.round(h * ratio));
      lastW = w;
      lastH = h;
    }
    const t = g.t,
      soft = reduced ? 0 : t,
      arena = g.fight || (g.won && g.x >= 29 && g.x < 37);
    let goal = arena ? 32.3 : g.x + 1.25,
      look = arena ? 1.88 : 2.02 + 0.42 * g.y;
    if (cx === null || Math.abs(goal - cx) > 8) cx = goal;
    cx += (goal - cx) * (1 - Math.exp(-dt * 8));
    cy += (look - cy) * (1 - Math.exp(-dt * 7));
    let width = arena ? 15.6 : Math.max(9.8, (7.12 * w) / h),
      distance = 11.7;
    cam.fovMode = B.Camera.FOVMODE_HORIZONTAL_FIXED;
    cam.fov = 2 * Math.atan(width / (2 * distance));
    cam.position.set(cx, cy + 1.05, -distance);
    cam.setTarget(new V(cx, cy, 0));
    skyLight.texture.uOffset =
      0.04 + 0.003 * cx + 0.013 * Math.sin(soft * 0.044);
    player.animate(g, t);
    ambient(soft, g);
    boss(t, g);
    bassLight.intensity = g.fight
      ? g.wave !== null
        ? 1.85
        : g.warned
          ? 1.21
          : 0.36
      : 0;
    lift.position.y = g.lift;
    shade.setEnabled(g.p.shade);
    poster.setEnabled(g.p.shade && !g.p.poster);
    poster.rotation.y = 0.42 * Math.sin(soft * 2);
    flag.setEnabled(g.p.pads === 3);
    cloth.rotation.y = 0.23 * Math.sin(soft * 3);
    door.scaling.y = g.won ? 0.07 : 1;
    door.position.y = g.won ? 2.61 : 0;
    let floor = 0;
    for (let [l, r, y] of g.platforms())
      if (g.x >= l && g.x <= r && g.y >= y - 0.02) floor = Math.max(floor, y);
    shadow.position.set(g.x, floor + 0.012, 0);
    shadow.scaling.x = 1 / (1 + 0.14 * (g.y - floor));
    markers.forEach(({ off, on, hint }, i) => {
      let current =
          i < 3 ? g.p.met && g.p.pads === i : g.fight && g.round === i - 3,
        lit = i < 3 ? i < g.p.pads : i - 3 < g.round;
      on.setEnabled(lit || current);
      off.setEnabled(!lit && !current);
      on.scaling.x = current ? 1 + 0.08 * Math.sin(soft * 6) : 1;
      hint.setEnabled(current);
      hint.position.y = 1.12 + 0.1 * Math.sin(soft * 4);
    });
    lamps.forEach(
      (o, i) => (o.rotation.z = 0.37 * Math.sin(soft * (g.won ? 3 : 1.2) + i)),
    );
    ripple.setEnabled(g.fight && g.wave !== null);
    if (ripple.isEnabled()) {
      trails.forEach((draw) => draw(soft));
      shimmer.forEach(
        (p, j) =>
          (p.position.y = 0.23 + 0.129 * Math.sin(j * 0.78 - soft * 13 + 0.54)),
      );
    }
    ripple.position.x = g.wave ?? 0;
    warning.setEnabled(g.fight && g.warned && g.wave === null && !g.ready);
    fx.forEach((o, i) => {
      o.setEnabled(g.won && !reduced);
      o.position.set(27 + (i % 13), 6 - ((t * 1.45 + i * 0.71) % 6), 1.32);
      o.rotation.z = t * 3 + i;
    });
    scene.render();
  }
  return { render, engine, scene };
}
