import { ink, gold, cyan, pink, cream } from "./models.mjs";
export function street(s) {
  const {
      joint: J,
      box: Q,
      ball: A,
      gem: G,
      tube: T,
      disc: D,
      mural,
      tower,
      person,
      random: R,
      flush,
    } = s,
    pi = Math.PI;
  const set = J(null),
    motions = [],
    paint = [0xd7623f, 0xffb267, 0xdf7b47, 0xe69652, 0x28a4ac, 0xc55945],
    trim = [gold, pink, cyan, 0x7136ad];
  // A layered skyline with physical depth. The towers are textured curved meshes.
  const far = J(null);
  Q(far, 0xffc895, 18, -2.56, 46, 170, 5, 89);
  for (let i = 0; i < 24; i++)
    A(far, 0x916fa4, i * 7 - 65, -1, 57 + R() * 7, 24, 10 + R() * 12, 17);
  for (let i = 0; i < 430; i++) {
    let x = R() * 143 - 50,
      y = R() * 6.1,
      z = 37 + y * 2 + R() * 3;
    Q(far, paint[i % 6], x, y, z, 2, 1.2, 1.3);

    Q(far, 0x413759, x - 0.45, y, z - 0.66, 0.32, 0.36, 0.03);
    Q(far, cream, x + 0.36, y - 0.14, z - 0.66, 0.22, 0.65, 0.03);
    G(
      far,
      i % 2 ? 0x476442 : 0x596b37,
      x + 0.88,
      y - 0.32,
      z - 0.8,
      1.35,
      1.47,
      1.12,
    );
    Q(far, ink, x, y + 0.63, z, 2.13, 0.16, 1.4);
  }
  tower(far, 5, 1.25, 31, 8.6, false);
  tower(far, 10.4, 1.25, 32, 8.3, true);
  // Layered hillside roofs and tree crowns at different depths.
  for (let i = 0; i < 540; i++) {
    const x = -48 + ((i * 17.31) % 137),
      z = 43 + (i % 13) * 1.3,
      y =
        1.6 +
        0.31 * (z - 43) +
        1.14 * Math.sin(x * 0.16) +
        0.51 * Math.sin(i * 3.71);
    G(far, [0x465836, 0x748644, 0x435748][i % 3], x, y, z, 1.48, 1.25, 1.3);
    Q(far, paint[i % 6], x + 0.69, y - 0.49, z - 0.56, 1.06, 0.69, 0.91);
    Q(
      far,
      0x554659,
      x + 0.69,
      y - 0.103,
      z - 0.56,
      1.21,
      0.1,
      1.04,
      0.1 * Math.sin(i),
    );
  }
  flush();
  function house(x, z, i) {
    let h = 1.98 + R() * 1.32,
      c = paint[i % 6],
      o = J(set, x, 0, z);
    Q(o, c, 0, h / 2, 0, 5, h, 3);
    Q(o, 0xac4836, 0, 0.25, -1.51, 5, 0.5, 0.08);
    if (i % 3 === 0) {
      Q(o, 0x973b30, 1.74, h + 0.6, 0.7, 0.47, 1.72, 0.46);
      Q(o, cream, 1.74, h + 1.48, 0.7, 0.58, 0.12, 0.58);
    }
    if (i % 2) {
      Q(o, 0x25656b, 0, 2.14, -1.97, 2.2, 0.15, 1.09, 0, -0.14);
      for (let k of [-1, 1]) Q(o, 0x673f39, k, 1, -2.4, 0.075, 2.1, 0.075);
    }

    o.rotation.y = 0.19 * Math.sin(i * 2);
    o.scaling.y = 0.88 + 0.14 * Math.sin(i * 1.71);
    if (i % 4 !== 0) s.panel(o, "brick.webp", 0, h * 0.5, -1.507, 5, h);
    for (let j = 0; j < 4; j++)
      Q(o, 0x126171, 0, 0.27 + j * 0.45, -1.688, 0.72, 0.34, 0.016);
    for (let k of [-1, 1]) {
      for (let j = 0; j < 6; j++)
        Q(
          o,
          0xb09784,
          k * 1.6 - 0.46 + j * 0.184,
          1.61,
          -1.65,
          0.018,
          1,
          0.025,
        );
      for (let j = 0; j < 18; j++)
        Q(
          o,
          i % 2 ? 0x9d7974 : 0xac4932,
          k * 1.34,
          h + 0.518,
          -1.76 + j * 0.2,
          2.95,
          0.035,
          0.047,
          -k * 0.31,
        );
      Q(o, 0x643434, k * 1.6, 1.01, -1.602, 1.37, 0.086, 0.14);
    }
    for (let k of [-1, 1]) {
      Q(o, 0x6c3542, k * 1.34, h + 0.38, 0, 2.95, 0.18, 3.62, -k * 0.31);
      Q(
        o,
        i % 2 ? 0x8d8291 : 0xe96539,
        k * 1.34,
        h + 0.48,
        0,
        2.95,
        0.065,
        3.65,
        -k * 0.31,
      );
      Q(o, cream, k * 1.34, h + 0.4, -1.84, 2.97, 0.09, 0.06, -k * 0.31);
      for (let j = 0; j < 10; j++)
        Q(
          o,
          c,
          k * (0.12 + j * 0.24),
          h + 0.32 - j * 0.037,
          0,
          0.25,
          0.68 - j * 0.073,
          3,
        );
      Q(o, cream, k * 1.6, 1.62, -1.54, 1.22, 1.17, 0.08);
      Q(o, 0x364265, k * 1.6, 1.62, -1.59, 1.06, 1, 0.04);
      Q(o, cream, k * 1.6, 1.62, -1.62, 0.055, 1, 0.02);
      Q(o, cream, k * 1.6, 1.75, -1.62, 1.06, 0.048, 0.02);
      Q(o, cream, k * 1.6, 1.04, -1.64, 1.35, 0.09, 0.22);
    }
    Q(o, ink, 0, 1, -1.55, 1.12, 2.18, 0.12);
    Q(o, 0x148a95, 0, 0.99, -1.64, 0.94, 1.97, 0.08);
    A(o, gold, 0.34, 1, -1.72, 0.1, 0.1, 0.1);
    Q(o, ink, 1.7, h + 1.1, 0, 0.045, 1.9, 0.05);
    Q(o, ink, 1.7, h + 1.95, 0, 1.1, 0.045, 0.05);
  }
  for (let i = 0; i < 15; i++) {
    house(i * 5.85 - 18, 15 + R() * 2, i);
    if (i % 4 === 3) flush();
  }

  const bark = new BABYLON.StandardMaterial("Jacaranda bark", set.getScene());
  bark.diffuseTexture = new BABYLON.Texture("bark.webp", set.getScene());
  bark.specularColor = BABYLON.Color3.Black();
  bark.diffuseColor = new BABYLON.Color3(0.77, 0.67, 0.68);
  function limb(parent, points, radii) {
    const V = BABYLON.Vector3;
    const branch = BABYLON.MeshBuilder.CreateTube(
      "Tapered bough",
      {
        path: points.map((p) => V.FromArray(p)),
        radiusFunction: (i) => radii[i],
        tessellation: 12,
        cap: BABYLON.Mesh.CAP_ALL,
      },
      set.getScene(),
    );
    branch.parent = parent;
    branch.material = bark;
    branch.isPickable = false;
  }
  function tree(x, z, h, i) {
    let o = J(set, x, 0, z);

    s.shadow(o, 0, 0, 0, 1.9, 0.98);

    for (let k of [-1, 1])
      limb(
        o,
        [
          [k * 0.68, -0.08, 0.12],
          [k * 0.31, 0.05, 0.07],
          [0, 0.46, 0],
        ],
        [0.051, 0.159, 0.22],
      );
    const crown = J(o, 0, h * 0.45, 0);
    limb(
      o,
      [
        [0, 0, 0],
        [-0.083, 0.39, 0],
        [-0.175, h * 0.21, 0.06],
        [-0.03, h * 0.39, 0],
        [0, h * 0.46, 0],
      ],
      [0.43, 0.301, 0.218, 0.198, 0.162],
    );
    for (let k of [-1, 1]) {
      limb(
        crown,
        [
          [0, -0.22, 0],
          [k * 0.21, 0.28, 0],
          [k * 0.72, 0.77, 0.07],
          [k * 1.19, 1.09, 0],
          [k * 1.86, 1.39, 0],
        ],
        [0.184, 0.168, 0.134, 0.091, 0.036],
      );
      for (let j = 0; j < 4; j++) {
        const x = k * (0.43 + j * 0.57),
          y = h * 0.33 + 0.22 * Math.sin(j * 2 + i),
          z = R() - 0.5;

        limb(
          crown,
          [
            [k * 0.7, 0.76, 0.07],
            [x * 0.66, 0.98, z * 0.3],
            [x - 0.18 * k, y - 0.42, z * 0.81],
            [x, y + 0.16, z],
          ],
          [0.099, 0.081, 0.046, 0.018],
        );
        for (let n = 0; n < 6; n++)
          G(
            crown,
            0x402838,
            x + R() * 0.71 - 0.35,
            y - 0.08 + R() * 0.39,
            z - 0.12,
            0.22,
            0.38,
            0.24,
          );

        for (let n = 0; n < 7; n++)
          G(
            crown,
            i % 3 ? 0x642983 : 0x417335,
            x + R() - 0.5,
            y + R() * 0.71,
            z + R() - 0.5,
            1.24,
            0.86,
            1.06,
          );
        if (i % 3) {
          s.panel(
            crown,
            "flowers.webp",
            x,
            y + 0.24,
            z - 0.82,
            3.45,
            2.3,
            0,
            k * (0.22 - j * 0.16),
            k * 0.22,
          );
          s.panel(
            crown,
            "flowers.webp",
            x + 0.28,
            y - 0.03,
            z - 0.94,
            2.05,
            1.37,
            0.18,
            -k * 0.42,
            -k * 0.29,
          );
        } else
          for (let n = 0; n < 62; n++)
            G(
              crown,
              [0x548537, 0xbeca38, 0x86a934][n % 3],
              x + R() * 1.86 - 0.93,
              y + R() * 1.11 - 0.24,
              z - 0.81,
              0.32,
              0.13,
              0.15,
              R() * pi,
            );
      }
    }

    // Keep bark continuous on each moving crown without a draw per twig.
    for (const part of [o, crown]) {
      const meshes = part.getChildMeshes(true, (m) => m.material === bark);
      for (const mesh of meshes) mesh.parent = null;
      const merged = BABYLON.Mesh.MergeMeshes(meshes, true, true);
      merged.parent = part;
      merged.isPickable = false;
    }
    motions.push((t) => (crown.rotation.z = 0.023 * Math.sin(t * 1.12 + i)));
  }

  tree(-5.8, 2.8, 5.7, 1);
  tree(23.55, 3.7, 6.3, 2);
  [-7, -3, 13, 21, 25, 41, 49].forEach((x, i) =>
    tree(x, 10.4, 6.6 + (i % 3), i),
  );
  for (let i = 0; i < 16; i++) {
    let x = i * 4 - 8;
    Q(set, 0x72493d, x, 1, 5, 0.12, 2, 0.14);
    Q(set, 0x96633d, x + 2, 0.85, 5, 4, 0.12, 0.15);
    for (let j = 0; j < 14; j++)
      Q(
        set,
        j % 3 ? 0x805641 : 0xc08150,
        x + j * 0.285,
        0.42,
        5,
        0.21,
        0.82,
        0.1,
      );
  }
  Q(set, 0x554555, 19, -0.05, 8, 90, 0.1, 5);
  for (let i = 0; i < 23; i++)
    Q(set, cream, i * 3 - 12, 0.01, 8, 1, 0.02, 0.09);

  // Scattered late-afternoon shade beneath the trees, including on phones
  // where the moving shadow map is disabled.
  const B = globalThis.BABYLON,
    scene = set.getScene(),
    leafShade = new B.DynamicTexture("filtered sunlight", 512, scene, true),
    ctx = leafShade.getContext();
  let rng = 731;
  const next = () => (rng = Math.imul(rng, 16807) >>> 0) / 4294967296;
  for (let i = 0; i < 430; i++) {
    let u = next(),
      x = 256 + Math.cos(i * 2.4) * u * 204,
      y = 256 + Math.sin(i * 2.4) * u * 193,
      r = 9 + next() * 45;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, "rgba(48,17,63,.21)");
    grad.addColorStop(1, "rgba(48,17,63,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  leafShade.update();
  leafShade.hasAlpha = true;
  const shade = new B.StandardMaterial("canopy shade", scene);
  shade.disableLighting = true;
  shade.emissiveTexture = shade.opacityTexture = leafShade;
  shade.disableDepthWrite = true;
  shade.alpha = 0.58;
  for (let x of [-4, 4, 11, 19, 26, 35, 41]) {
    const pool = B.MeshBuilder.CreateGround(
      "leaf shadows",
      { width: 10, height: 12 },
      scene,
    );
    pool.position.set(x, 0.004, 3.9);
    pool.material = shade;
    pool.isPickable = false;
    motions.push(
      (t) =>
        (pool.rotation.y = 0.19 * Math.sin(x) + 0.025 * Math.sin(t * 0.8 + x)),
    );
  }

  // Small stones break up the bare earth without obscuring the stage.
  for (let i = 0; i < 520; i++) {
    const x = next() * 48 - 5,
      z = 1.68 + next() * 3.28;
    G(
      set,
      [0x976945, 0xba815b, 0xf9c982][i % 3],
      x,
      0.004,
      z,
      0.016 + 0.091 * next(),
      0.009,
      0.034,
    );
  }
  const taxi = J(set, 0, 0, 7.3);
  Q(taxi, cream, 0, 1, 0, 4.45, 1.54, 1.65);
  Q(taxi, ink, 0, 1.83, 0, 4.22, 0.06, 1.54);
  Q(taxi, gold, 0, 0.79, -0.84, 4.44, 0.12, 0.04);
  Q(taxi, 0xe13432, 0, 0.65, -0.845, 4.44, 0.045, 0.04);
  for (let j = 0; j < 5; j++)
    Q(taxi, 0x213957, j * 0.86 - 1.72, 1.35, -0.84, 0.75, 0.62, 0.04);
  for (let k of [-1, 1]) {
    D(taxi, ink, k * 1.43, 0.38, -0.75, 0.76, 0.76, 0.23);
    D(taxi, 0xcacbd2, k * 1.43, 0.38, -0.88, 0.39, 0.39, 0.035);
    Q(taxi, gold, k * 2.22, 0.65, -0.61, 0.1, 0.16, 0.27);
  }

  s.shadow(taxi, 0, 0.026, 0, 4.2, 1.78);
  for (let j = 0; j < 5; j++) {
    const x = j * 0.86 - 1.72;
    Q(taxi, 0x486384, x - 0.17, 1.36, -0.865, 0.067, 0.58, 0.009, -0.38);
    Q(taxi, 0x567490, x - 0.098, 1.36, -0.866, 0.019, 0.58, 0.01, -0.38);
    Q(taxi, 0x68565d, x + 0.23, 0.982, -0.85, 0.14, 0.026, 0.019);
  }
  let passenger = person(set, 0, 0, 6.2, 4);
  motions.push((t) => {
    let u = t % 32;
    taxi.position.x =
      u < 7 ? -25 + u * 4.5 : u < 13 ? 6.5 : 6.5 + (u - 13) * 4.5;
    passenger.root.setEnabled(u >= 7 && u < 30);
    passenger.root.position.x = 6.5 + Math.min(10, (u - 7) * 1.1);
    passenger.animate(t, u < 16 ? "walk" : "dance");
  });
  for (let i = 0; i < 21; i++) {
    let x = i < 9 ? i * 2.75 - 1 : 25 + (i - 9) * 1.45,
      z = 3.8 + R() * 0.77,
      p = person(set, x, 0, z, i);
    const stature = 0.88 + 0.14 * Math.sin(i * 2.77);
    p.root.scaling.setAll(stature);
    p.root.rotation.y = 0.32 * Math.cos(i * 2.47);
    s.shadow(p.root, 0, 0.01, 0, 1.1, 0.49);
    let offset = R() * 7;
    motions.push((t, g) => {
      let near = Math.abs(g.x - x) < 2.3,
        dance = g.won || g.fight || g.p.pads > i % 4;
      p.root.position.x =
        x + (dance || near ? 0 : 0.45 * Math.sin(t * 0.9 + offset));
      p.animate(
        t + offset,
        dance ? "dance" : near ? "point" : i % 2 ? "walk" : "idle",
        near ? Math.sign(g.x - x) : 0,
      );
    });
  }

  for (let x of [0.5, 7, 27.3]) s.shadow(set, x, 0.006, 2.31, 2.51, 1.5);

  // Food stall parasol with scalloped alternating cloth panels.
  const parasol = J(set, 7.13, 2.92, 3.18);
  T(set, 0x59403a, 7.13, 1.49, 3.18, 0.055, 2.98, 0.055);
  for (let j = 0; j < 12; j++) {
    const a = (j * pi) / 6,
      c = [gold, cream, 0xd34551, 0x149692][j % 4];
    const wedge = BABYLON.MeshBuilder.CreateCylinder(
      "Market parasol",
      {
        diameterTop: 0.06,
        diameterBottom: 3.47,
        height: 0.58,
        arc: 1 / 12,
        tessellation: 6,
      },
      set.getScene(),
    );
    wedge.parent = parasol;
    wedge.rotation.y = a;
    wedge.material = new BABYLON.StandardMaterial("Canvas", set.getScene());
    wedge.material.backFaceCulling = false;
    wedge.material.diffuseColor = BABYLON.Color3.FromInts(
      c >> 16,
      (c >> 8) & 255,
      c & 255,
    );
  }
  motions.push((t) => (parasol.rotation.z = 0.016 * Math.sin(t * 1.9)));
  const vendor = person(set, 7, 0, 2.48, 5),
    lebo = person(set, 0.5, 0, 2.4, 1, "lebo");

  // Suspended tungsten festoons and the DJ canopy frame the street.
  for (let x of [0.5, 27.3]) {
    for (let k of [-1, 1]) {
      T(set, 0x58324a, x + k * 1.77, 1.71, 3.19, 0.07, 3.42, 0.07);
      Q(set, 0x903596, x + k * 0.93, 3.53, 3.18, 2.05, 0.102, 2.07, -k * 0.18);
    }

    for (let j = 0; j < 23; j++) {
      let u = (j - 11) / 11;
      Q(
        set,
        j % 2 ? 0xaa3584 : 0x762678,
        x + u * 1.88,
        3.424 - 0.182 * Math.abs(u),
        2.148,
        0.176,
        0.156,
        0.06,
      );
    }
    for (let j = 0; j < 15; j++) {
      let u = (j - 7) / 7,
        y = 3.01 + 0.31 * u * u,
        xx = x + u * 1.76;
      Q(set, ink, xx, y, 2.13, 0.27, 0.018, 0.019, u * 0.34);
      if (j % 2 === 0) {
        A(set, cream, xx, y - 0.073, 2.13, 0.083, 0.112, 0.087);
        s.glow(set, 0xffab37, xx, y - 0.08, 2.064, 0.44, 0.44);
      }
    }
  }
  Q(set, 0x492231, 0.5, 0.48, 1.83, 2, 0.94, 0.7);
  mural(set, 0.5, 0.5, 1.47, 1.94, 0.82);

  for (let k of [-1, 1]) {
    T(set, ink, 0.5 + k * 0.59, 0.99, 1.92, 0.51, 0.044, 0.51);
    T(set, gold, 0.5 + k * 0.59, 1.02, 1.92, 0.13, 0.014, 0.13);
    Q(set, 0xa49ab0, 0.5 + k * 0.97, 0.48, 1.449, 0.061, 0.96, 0.045);
    for (let j of [0.08, 0.86])
      D(set, cream, 0.5 + k * 0.97, j, 1.417, 0.032, 0.032, 0.024);
  }
  for (let i = 0; i < 12; i++)
    Q(set, trim[i % 4], -0.35 + i * 0.15, 0.98, 1.68, 0.09, 0.055, 0.14);
  for (let i = 0; i < 9; i++)
    Q(
      set,
      i % 2 ? 0xc07745 : 0x9c502d,
      6 + i * 0.25,
      0.43,
      1.51,
      0.22,
      0.82,
      0.05,
    );
  Q(set, 0x825035, 7, 0.41, 1.85, 2.2, 0.82, 0.64);
  for (let j = 0; j < 24; j++)
    A(
      set,
      [gold, 0x7ad134, 0xff5736][j % 3],
      6.1 + (j % 8) * 0.25,
      0.87 + 0.09 * Math.floor(j / 8),
      1.66 + Math.floor(j / 8) * 0.13,
      0.23,
      0.23,
      0.23,
    );
  motions.push((t, g) => {
    let at = g.fight || (g.won && g.x > 24);
    lebo.root.position.x = at ? 27.3 : 0.5;
    lebo.root.position.z = at ? 1.62 : 2.4;
    lebo.animate(
      t,
      g.won ? "dance" : g.fight || Math.abs(g.x - 0.5) < 2 ? "point" : "mix",
      1,
    );
    lebo.root.position.y =
      g.fight && g.wave !== null
        ? Math.max(0, 1 - Math.abs(g.wave - 29) * 0.9)
        : 0;
    vendor.animate(
      t,
      g.won ? "dance" : Math.abs(g.x - 7) < 2 ? "point" : "mix",
      1,
    );
  });
  for (let x of [0, 14, 28]) {
    for (let j = 0; j < 22; j++) {
      let f = J(set, x + j * 0.65, 5.7 - 0.97 * Math.sin((j * pi) / 22), 5.3);
      Q(f, ink, 0.33, 0, 0, 0.7, 0.035, 0.035, -0.21 * Math.cos((j * pi) / 22));
      s.piece("cone", f, trim[j % 4], 0, -0.21, 0, 0.36, 0.46, 0.12, pi);
      motions.push((t) => (f.rotation.x = 0.32 * Math.sin(3 * t + j)));
    }
  }
  // Layered timber stage, painted fascia, foreground vegetation.
  Q(set, 0x633f3f, 19, -0.84, 0, 51, 1.6, 3.2);

  for (let j = 0; j < 17; j++)
    s.panel(set, "wood.webp", -5 + j * 3, 0, 0, 3, 3.2, pi / 2);

  for (let i = 0; i < 17; i++)
    s.panel(set, "fascia.webp", -5 + i * 3, -0.77, -1.619, 3, 1.11);
  for (let i = 0; i < 85; i++) {
    let x = -6 + i * 0.6;
    Q(set, i % 3 ? 0xd49355 : 0xe5a764, x, -0.085, 0, 0.592, 0.16, 3.21);
    Q(set, i % 4 ? gold : cream, x, -0.15, -1.63, 0.595, 0.12, 0.05);

    D(set, 0x624047, x - 0.22, -0.142, -1.665, 0.045, 0.045, 0.017);
    if (i % 4 === 0) {
      Q(set, 0x814d33, x, -0.75, -1.685, 0.14, 1.32, 0.093);
      D(set, cream, x, -0.32, -1.74, 0.052, 0.052, 0.023);
    }
  }
  // Layer different sizes of border planting around the raised stage.
  // Leave clear sightlines to the runner, sound pads and touch prompts.
  for (let j = 0; j < 36; j++) {
    const x = j * 1.46 - 6,
      y = -1.1 + 0.16 * Math.sin(j * 1.6),
      size = 1.65 + 0.48 * Math.cos(j * 2.1);
    const bed = s.panel(
      set,
      "garden.webp",
      x,
      y,
      -2.36,
      size,
      size * 0.5,
      0.08,
      0.09 * Math.sin(j),
    );
    if (j % 2) bed.scaling.x = -1;
    if (j % 3 === 1)
      s.panel(
        set,
        "flowers.webp",
        x - 0.37,
        y - 0.09,
        -2.52,
        1.25,
        0.78,
        0.08,
        -0.13,
      );

    const sizeBack = 1.61 + 0.49 * Math.cos(j * 1.9);
    const plants = s.panel(
      set,
      "garden.webp",
      x,
      sizeBack * 0.21,
      4.36,
      sizeBack,
      sizeBack * 0.48,
      0,
      0.055 * Math.cos(j),
    );
    if (j % 3) plants.scaling.x = -1;
    motions.push(
      (t) =>
        (plants.rotation.z =
          0.055 * Math.cos(j) + 0.018 * Math.sin(t * 1.9 + j)),
    );
  }
  for (let i = 0; i < 23; i++) {
    let x = i * 2.5 - 7;
    A(set, 0x906042, x, 0.01, 4.68, 3, 0.025, 0.64);
    for (let j = 0; j < 12; j++) {
      let u = x + R() * 2.1;
      G(
        set,
        [0x247144, 0x52a03a, 0x92bf3f][j % 3],
        u,
        0.24,
        4.62,
        0.32,
        0.4 + R() * 0.56,
        0.28,
        R() - 0.5,
      );
      G(set, trim[j % 4], u, 0.52 + R() * 0.21, 4.46, 0.12, 0.12, 0.13);
    }
  }

  for (let j = 0; j < 28; j++) {
    const x = -12 + j * 2.33;

    const size = 2.72 + 0.62 * Math.sin(j * 2.8);
    s.panel(
      set,
      "garden.webp",
      x,
      size * 0.18,
      11.16,
      size,
      size * 0.43,
      0,
      0.074 * Math.sin(j),
    );
  }
  for (let i = 0; i < 12; i++) {
    let x = i * 5.85 - 12;
    Q(set, 0x653842, x, 1.19, 12, 0.07, 2.36, 0.07);
    Q(set, 0x382642, x + 2.9, 2.38, 12, 5.86, 0.025, 0.025);
    for (let j = 0; j < 5; j++)
      Q(set, trim[(i + j) % 4], x + 0.4 + j * 0.38, 2.11, 12, 0.32, 0.5, 0.04);
    for (let j = 0; j < 6; j++)
      G(set, 0x45944b, x + j * 0.49, 0.4, 11.6, 0.85, 0.93, 0.67);
  }
  for (let x of [-3, 9, 17, 23, 35, 41]) {
    T(set, 0x824637, x, 0.25, 2.6, 0.65, 0.52, 0.65);
    for (let j = 0; j < 15; j++) {
      G(
        set,
        0x68ad37,
        x + R() * 0.66 - 0.33,
        0.71,
        2.6,
        0.16,
        0.67,
        0.18,
        R() - 0.5,
      );
      G(
        set,
        trim[j % 4],
        x + R() * 0.7 - 0.35,
        0.86 + R() * 0.19,
        2.54,
        0.17,
        0.15,
        0.16,
      );
    }
  }
  for (let j = 0; j < 600; j++) {
    let x = R() * 49 - 5;
    G(
      set,
      [0x8f319b, 0xe783f4, 0xffc547][j % 3],
      x,
      0.008,
      R() * 2.9 - 1.45,
      0.035 + R() * 0.072,
      0.015,
      0.038,
      R(),
    );
  }
  for (let x of [0, 7, 15, 21, 28, 36, 40])
    s.shadow(set, x, 0.006, 2.08, 2.7, 0.9);
  const petals = [];
  for (let j = 0; j < 62; j++) {
    let o = J(set);
    G(o, j % 2 ? 0xff95eb : 0xd664f4, 0, 0, 0, 0.078, 0.034, 0.055);
    petals.push(o);
  }
  motions.push((t, g) =>
    petals.forEach((o, i) => {
      o.position.set(
        g.x + ((i * 8.73 + t * 0.66) % 22) - 11,
        8 - ((t * 0.73 + i * 2.44) % 8),
        1 + (i % 4),
      );
      o.rotation.z = t * 2 + i;
    }),
  );
  flush();
  return (t, g) => motions.forEach((f) => f(t, g));
}
