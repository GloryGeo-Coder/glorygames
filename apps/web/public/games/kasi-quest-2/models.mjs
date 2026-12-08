// Batch rigid pieces by joint. A moving limb costs one mesh regardless of its trim.
const B = globalThis.BABYLON,
  V = B.Vector3,
  pi = Math.PI;
export const ink = 0x211933,
  gold = 0xffb621,
  cyan = 0x35faff,
  pink = 0xff338b,
  cream = 0xffefc7;
export function studio(scene) {
  let seed = 312,
    random = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  // A small tile of procedural pigment breaks up large surfaces without a texture download.
  const grain = new B.DynamicTexture("paint grain", 256, scene, false),
    brush = grain.getContext(),
    pixels = brush.createImageData(256, 256);
  let grainSeed = 37;
  for (let i = 0; i < pixels.data.length; i += 4) {
    grainSeed = (Math.imul(grainSeed, 1664525) + 1013904223) >>> 0;
    let x = (i / 4) % 256,
      y = Math.floor(i / 1024),
      v =
        231 +
        18 * (grainSeed / 2147483648 - 1) +
        4 * Math.sin(x * 0.3927 + Math.sin(y * 0.098)) +
        4 * Math.cos(y * 0.245);
    pixels.data.set([v, v, v, 255], i);
  }
  brush.putImageData(pixels, 0, 0);
  grain.update();
  const bins = new Map(),
    shapes = {
      box: B.VertexData.CreateBox({ size: 1 }),
      ball: B.VertexData.CreateSphere({ segments: 5, diameter: 1 }),
      gem: B.VertexData.CreateIcoSphere({
        radius: 0.5,
        subdivisions: 1,
        flat: true,
      }),
      tube: B.VertexData.CreateCylinder({
        height: 1,
        diameter: 1,
        tessellation: 20,
      }),
      cone: B.VertexData.CreateCylinder({
        height: 1,
        diameterTop: 0.04,
        diameterBottom: 1,
        tessellation: 8,
      }),
      taper: B.VertexData.CreateCylinder({
        height: 1,
        diameterTop: 0.67,
        diameterBottom: 1,
        tessellation: 16,
      }),
    };
  const mat = new B.StandardMaterial("paint", scene);
  mat.diffuseTexture = grain;
  mat.diffuseColor = new B.Color3(1.06, 1.06, 1.06);
  mat.specularColor = new B.Color3(0.37, 0.32, 0.39);
  mat.specularPower = 23;

  // Project a subdivided sphere onto a rounded cube. Preserve smooth corner
  // normals and planar faces, even on the speaker's inset chrome trim.
  const shell = B.VertexData.CreateSphere({ segments: 6, diameter: 2 });
  for (let i = 0; i < shell.positions.length; i += 3) {
    const p = V.FromArray(shell.positions, i),
      m = Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z));
    p.scaleInPlace(0.5 / m);
    const q = V.Clamp(p, new V(-0.35, -0.35, -0.35), new V(0.35, 0.35, 0.35)),
      n = p.subtract(q).normalize();
    q.add(n.scale(0.15)).toArray(shell.positions, i);
    n.toArray(shell.normals, i);
  }
  shapes.shell = shell;
  const round = (...args) => piece("shell", ...args);
  const finish = new B.StandardMaterial("enamel", scene);
  finish.diffuseColor = mat.diffuseColor.clone();
  finish.specularPower = 40;
  finish.specularColor = new B.Color3(0.78, 0.68, 0.86);
  const surfaces = new Map();
  function panel(o, file, x, y, z, w, h, tilt = 0, roll = 0, yaw = 0) {
    if (!surfaces.has(file)) {
      const m = new B.StandardMaterial(file, scene);
      m.diffuseTexture = new B.Texture(file, scene);
      m.specularColor = B.Color3.Black();
      if (file === "flowers.webp") {
        m.diffuseTexture.hasAlpha = true;
        m.useAlphaFromDiffuseTexture = true;
        m.opacityTexture = m.diffuseTexture;
        m.transparencyMode = B.Material.MATERIAL_ALPHATEST;
        m.alphaCutOff = 0.38;
        m.backFaceCulling = false;
        m.emissiveColor = new B.Color3(0.14, 0.1, 0.18);
      }
      surfaces.set(file, m);
    }
    const p = B.MeshBuilder.CreatePlane(file, { width: w, height: h }, scene);
    p.parent = o;
    p.position.set(x, y, z);
    p.rotation.set(tilt, yaw, roll);
    p.material = surfaces.get(file);
    p.isPickable = false;
    return p;
  }
  function radial(name, stops, add) {
    const tex = new B.DynamicTexture(name, 128, scene, true),
      ctx = tex.getContext(),
      g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    stops.forEach(([at, c]) => g.addColorStop(at, c));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    tex.hasAlpha = true;
    tex.update();
    const m = new B.StandardMaterial(name, scene);
    m.disableLighting = true;
    m.emissiveTexture = add ? null : tex;
    m.opacityTexture = tex;
    m.transparencyMode = B.Material.MATERIAL_ALPHABLEND;
    m.backFaceCulling = false;
    m.disableDepthWrite = true;
    if (add) m.alphaMode = B.Engine.ALPHA_ADD;
    return m;
  }
  const shade = radial("contact", [
      [0, "#251027e8"],
      [0.32, "#301032a9"],
      [0.72, "#35163936"],
      [1, "#32163500"],
    ]),
    halo = radial(
      "light bloom",
      [
        [0, "#ffffffff"],
        [0.17, "#ffffffab"],
        [0.47, "#ffffff35"],
        [1, "#ffffff00"],
      ],
      true,
    );
  const colours = new Map();
  function glow(o, c, x, y, z, w, h, flat = false) {
    if (!colours.has(c)) {
      // Cloning a dynamic texture can allocate an empty canvas. Share its
      // painted opacity map across colours so highlights survive offline too.
      const m = new B.StandardMaterial("light", scene);
      m.opacityTexture = halo.opacityTexture;
      m.disableLighting = true;
      m.disableDepthWrite = true;
      m.transparencyMode = B.Material.MATERIAL_ALPHABLEND;
      m.alpha = 0.72;
      m.alphaMode = B.Engine.ALPHA_ADD;
      m.emissiveColor = B.Color3.FromInts(c >> 16, (c >> 8) & 255, c & 255);
      colours.set(c, m);
    }
    let p = B.MeshBuilder.CreatePlane("bloom", { width: w, height: h }, scene);
    p.parent = o;
    p.position.set(x, y, z);
    p.rotation.x = flat ? pi / 2 : 0;
    p.material = colours.get(c);
    p.isPickable = false;
    return p;
  }
  function joint(parent, x = 0, y = 0, z = 0) {
    let o = new B.TransformNode("joint", scene);
    o.parent = parent;
    o.enameled = parent?.enameled;
    o.position.set(x, y, z);
    return o;
  }
  function piece(type, o, c, x, y, z, w, h, d, rz = 0, rx = 0, ry = 0) {
    if (!bins.has(o))
      bins.set(o, {
        positions: [],
        normals: [],
        colors: [],
        indices: [],
        uvs: [],
      });
    let m = bins.get(o),
      a = shapes[type],
      base = m.positions.length / 3,
      M = B.Matrix.RotationYawPitchRoll(ry, rx, rz).m;
    let r = (c >> 16) / 255,
      g = ((c >> 8) & 255) / 255,
      b = (c & 255) / 255;
    for (let i = 0; i < a.positions.length; i += 3) {
      let X = a.positions[i] * w,
        Y = a.positions[i + 1] * h,
        Z = a.positions[i + 2] * d;
      m.positions.push(
        x + X * M[0] + Y * M[4] + Z * M[8],
        y + X * M[1] + Y * M[5] + Z * M[9],
        z + X * M[2] + Y * M[6] + Z * M[10],
      );
      X = a.normals[i] / w;
      Y = a.normals[i + 1] / h;
      Z = a.normals[i + 2] / d;
      let n = Math.hypot(X, Y, Z) || 1;
      m.normals.push(
        (X * M[0] + Y * M[4] + Z * M[8]) / n,
        (X * M[1] + Y * M[5] + Z * M[9]) / n,
        (X * M[2] + Y * M[6] + Z * M[10]) / n,
      );
      let v = m.positions.length - 3;
      m.uvs.push(
        (m.positions[v] + m.positions[v + 2] * 0.63) * 0.58,
        (m.positions[v + 1] + m.positions[v + 2] * 0.42) * 0.61,
      );
      let k = 0.91 + 0.34 * a.positions[i + 1];
      m.colors.push(r * k, g * k, b * k, 1);
    }
    for (let i of a.indices) m.indices.push(base + i);
  }
  const box = (...a) => piece("box", ...a),
    ball = (...a) => piece("ball", ...a),
    gem = (...a) => piece("gem", ...a),
    tube = (...a) => piece("tube", ...a),
    disc = (o, c, x, y, z, w, h, d) => tube(o, c, x, y, z, w, d, h, 0, pi / 2);
  function flush() {
    for (let [o, v] of bins) {
      let mesh = new B.Mesh("paint", scene),
        data = new B.VertexData();
      Object.assign(data, v);
      data.applyToMesh(mesh);
      mesh.material = o.enameled ? finish : mat;
      mesh.parent = o;
      mesh.isPickable = false;
    }
    bins.clear();
  }
  function mural(o, x, y, z, w, h) {
    let m = B.MeshBuilder.CreatePlane(
      "festival print",
      { width: w, height: h },
      scene,
    );
    m.parent = o;
    m.position.set(x, y, z);
    m.material = print;
  }
  const print = new B.StandardMaterial("Orlando mural", scene);
  print.diffuseTexture = new B.Texture("mural.webp", scene);
  print.specularColor = B.Color3.Black();
  function tower(o, x, y, z, s, flip) {
    let paths = [];
    for (let j = 0; j <= 24; j++) {
      let t = j / 24,
        r = s * (0.23 + 0.36 * (t - 0.69) ** 2),
        row = [];
      for (let k = 0; k <= 48; k++) {
        let a = (k / 48 - 0.5) * 2 * pi;
        row.push(new V(x + r * Math.sin(a), y + s * t, z - r * Math.cos(a)));
      }
      paths.push(row);
    }
    let m = B.MeshBuilder.CreateRibbon(
      "painted cooling tower",
      { pathArray: paths, sideOrientation: B.Mesh.DOUBLESIDE },
      scene,
    );
    m.parent = o;
    m.material = print.clone("tower");
    let t = m.material.diffuseTexture;
    t.uScale = flip ? -2 : 2;
    t.uOffset = flip ? 1.48 : -0.5;
    tube(o, 0x684d63, x, y + s, z, s * 0.535, 0.14, s * 0.535);
    tube(o, cream, x, y + s - 0.16, z, s * 0.534, 0.12, s * 0.534);
    for (let j = 0; j < 22; j++) {
      let a = (j * pi) / 11;
      box(
        o,
        0x775345,
        x + Math.sin(a) * s * 0.38,
        y - 0.38,
        z + Math.cos(a) * s * 0.38,
        0.22,
        1,
        0.24,
      );
    }
  }
  function shadow(o, x, y, z, w, d) {
    const p = B.MeshBuilder.CreateGround(
      "contact",
      { width: w * 1.85, height: d * 2.1 },
      scene,
    );
    p.parent = o;
    p.position.set(x, y + 0.008, z);
    p.material = shade;
    p.isPickable = false;
    return p;
  }
  function hero() {
    const root = joint(null);
    root.enameled = true;
    const body = joint(root, 0, 0.73),
      head = joint(body, 0, 0.64),
      legs = [],
      arms = [],
      vio = 0x7537d3,
      bright = 0xab66ff;
    ball(body, ink, 0, 0.02, 0, 0.55, 0.63, 0.45);
    ball(body, vio, 0, 0.14, 0, 0.61, 0.39, 0.49);
    box(body, ink, 0, -0.12, 0, 0.53, 0.11, 0.47);
    box(body, gold, 0, -0.11, -0.242, 0.17, 0.08, 0.035);
    round(body, 0x9c4a1a, -0.32, 0.09, 0, 0.24, 0.48, 0.44);
    round(body, gold, -0.345, 0.12, 0, 0.23, 0.42, 0.47);
    box(body, ink, -0.36, 0.12, -0.242, 0.18, 0.21, 0.035);
    for (let i of [-1, 1])
      disc(body, cream, -0.36 + i * 0.045, 0.12, -0.266, 0.06, 0.06, 0.01);
    box(body, 0x241640, 0.1, 0.12, -0.222, 0.28, 0.14, 0.045);
    box(body, cyan, 0.105, 0.125, -0.25, 0.14, 0.06, 0.018);
    ball(head, 0x351169, 0, 0, 0, 1.03, 0.86, 0.93);
    ball(head, vio, 0, 0.06, 0, 1.04, 0.84, 0.95);
    ball(head, bright, -0.09, 0.29, -0.13, 0.81, 0.37, 0.64);
    ball(head, 0xbab4d9, 0.19, 0.13, -0.16, 0.86, 0.49, 0.71, -0.09);
    ball(head, 0x100d32, 0.22, 0.045, -0.18, 0.88, 0.48, 0.74, -0.09);
    ball(head, 0x009edd, 0.26, 0.04, -0.225, 0.79, 0.185, 0.69, -0.09);
    ball(head, 0x65ffff, 0.265, 0.065, -0.24, 0.78, 0.092, 0.68, -0.09);
    ball(head, 0xf4ffff, 0.36, 0.075, -0.49, 0.24, 0.038, 0.055, -0.09);
    ball(head, 0xd7bcff, 0.03, 0.368, -0.31, 0.31, 0.047, 0.085, -0.16);
    ball(head, 0xe9dfff, -0.13, 0.32, -0.335, 0.084, 0.043, 0.047);
    box(head, cyan, 0.32, -0.241, -0.39, 0.105, 0.027, 0.024, -0.12);
    ball(head, 0x522096, 0.115, -0.205, -0.08, 0.72, 0.26, 0.74);

    // Lacquered racing shell, inset glass and a luminous visor strip.
    round(head, 0x231443, 0.275, 0.044, -0.394, 0.655, 0.22, 0.275, -0.095);
    round(head, 0x016897, 0.284, 0.052, -0.527, 0.61, 0.11, 0.048, -0.095);
    round(head, cyan, 0.289, 0.06, -0.551, 0.58, 0.054, 0.019, -0.095);
    round(head, 0xf3ffff, 0.34, 0.066, -0.563, 0.4, 0.022, 0.01, -0.095);
    glow(head, 0x13cfff, 0.33, 0.06, -0.58, 0.99, 0.34);
    for (let j = 0; j < 3; j++)
      round(
        head,
        ink,
        0.12 + j * 0.052,
        -0.22,
        -0.406,
        0.022,
        0.059,
        0.034,
        -0.38,
      );
    for (let side of [-1, 1]) {
      round(
        head,
        0xc491ff,
        -0.405,
        0.16,
        side * 0.435,
        0.47,
        0.126,
        0.11,
        -0.43,
      );
      round(
        head,
        0x63319e,
        -0.405,
        0.125,
        side * 0.456,
        0.44,
        0.091,
        0.095,
        -0.43,
      );
      disc(head, 0xe3c3ff, -0.28, 0.015, side * 0.565, 0.196, 0.196, 0.021);
      disc(head, 0x563683, -0.28, 0.015, side * 0.58, 0.15, 0.15, 0.016);
      for (let j = 0; j < 6; j++)
        disc(
          head,
          cream,
          -0.28 + 0.14 * Math.cos((j * pi) / 3),
          0.015 + 0.14 * Math.sin((j * pi) / 3),
          side * 0.54,
          0.022,
          0.022,
          0.018,
        );
      round(body, ink, -0.377, 0.13, side * 0.246, 0.18, 0.21, 0.026);
      for (let j = 0; j < 2; j++)
        disc(
          body,
          gold,
          -0.415 + j * 0.077,
          0.125,
          side * 0.267,
          0.054,
          0.054,
          0.021,
        );

      piece(
        "cone",
        head,
        vio,
        -0.39,
        0.17,
        side * 0.37,
        0.29,
        0.53,
        0.24,
        0.85,
      );
      disc(head, ink, -0.28, 0.015, side * 0.435, 0.4, 0.4, 0.13);
      disc(head, bright, -0.28, 0.015, side * 0.51, 0.32, 0.32, 0.045);
      disc(head, 0x482192, -0.28, 0.015, side * 0.54, 0.23, 0.23, 0.04);
      let leg = joint(body, 0, -0.17, side * 0.14),
        shin = joint(leg, 0, -0.24),
        arm = joint(body, 0, 0.2, side * 0.305),
        elbow = joint(arm, 0, -0.23);
      let boot = joint(shin, 0, -0.202);
      legs.push([leg, shin, boot]);
      arms.push([arm, elbow]);
      ball(leg, ink, 0, -0.12, 0, 0.24, 0.38, 0.23);
      ball(shin, 0x4f1994, 0, -0.12, 0, 0.3, 0.36, 0.28);
      ball(shin, bright, 0.075, 0, 0, 0.24, 0.23, 0.28);

      round(boot, ink, 0.05, -0.068, 0, 0.44, 0.107, 0.31);
      round(boot, vio, 0.055, -0.01, 0, 0.42, 0.14, 0.306);
      round(boot, 0xc490ff, 0.13, 0.04, 0, 0.19, 0.038, 0.265);
      round(boot, cyan, 0.09, -0.059, side * 0.156, 0.15, 0.021, 0.016);
      for (let j = 0; j < 5; j++)
        box(boot, 0x361452, -0.104 + j * 0.076, -0.126, 0, 0.052, 0.017, 0.259);
      disc(shin, ink, 0, 0, side * 0.133, 0.14, 0.14, 0.035);
      disc(shin, gold, 0, 0, side * 0.154, 0.072, 0.072, 0.015);
      tube(shin, 0xb98afa, 0, -0.11, 0, 0.292, 0.033, 0.287);
      for (let j = 0; j < 3; j++)
        round(
          elbow,
          0x54327c,
          -0.055 + j * 0.06,
          -0.268,
          side * 0.089,
          0.053,
          0.111,
          0.051,
        );
      ball(elbow, ink, 0.1, -0.232, 0, 0.096, 0.123, 0.17);
      ball(arm, ink, 0, -0.125, 0, 0.2, 0.35, 0.2);
      ball(arm, bright, 0, 0, 0, 0.29, 0.27, 0.26);
      ball(arm, vio, 0, -0.043, side * 0.043, 0.32, 0.21, 0.24);
      box(arm, cyan, 0, -0.04, side * 0.168, 0.1, 0.025, 0.015);
      ball(elbow, vio, 0, -0.11, 0, 0.245, 0.31, 0.24);
      tube(elbow, cyan, 0, -0.165, 0, 0.24, 0.045, 0.24);
      ball(elbow, ink, 0, -0.255, 0, 0.23, 0.22, 0.21);
    }

    let last = 0,
      phase = 0,
      pace = 0,
      flight = 0,
      land = 0,
      grounded = true;
    return {
      root,
      animate(g, t) {
        const dt = Math.min(0.1, Math.max(0, t - last)),
          ease = 1 - Math.exp(-dt * 16),
          speed = Math.min(1, Math.abs(g.vx) / 5);
        last = t;
        phase += dt * (6 + 9 * speed);
        pace += (speed - pace) * ease;
        flight += ((g.on ? 0 : 1) - flight) * ease;
        if (!grounded && g.on) land = 1;
        grounded = g.on;
        land *= Math.exp(-dt * 10);
        const stride = Math.sin(phase),
          rise = Math.tanh(g.vy * 0.23),
          breath = Math.sin(t * 3.3);
        root.position.set(g.x, g.y, 0);
        root.rotation.y += ((g.face === 1 ? 0 : 2.42) - root.rotation.y) * ease;
        body.position.y =
          0.731 + 0.009 * breath + 0.095 * pace * stride ** 2 - 0.108 * land;
        body.rotation.z =
          -0.19 * pace -
          0.19 * land +
          0.07 * flight * rise +
          (g.stun > t ? 0.32 : 0);
        body.rotation.y = 0.14 * stride * pace;
        head.rotation.y = -body.rotation.y * 0.8 + 0.044 * Math.sin(t * 2);
        head.rotation.z =
          0.025 * breath + 0.11 * pace + 0.16 * flight * rise + 0.14 * land;
        for (let i = 0; i < 2; i++) {
          const k = i ? 1 : -1,
            [l, f, b] = legs[i],
            [a, e] = arms[i],
            s = k * stride,
            lift = Math.max(0, -k * Math.cos(phase)),
            mix = (u, v) => u + (v - u) * flight;
          l.rotation.z = mix(
            0.14 + pace * (0.3 + 0.98 * s) + 0.59 * land,
            0.29 + k * (1.05 + 0.14 * rise),
          );
          f.rotation.z = mix(
            -0.27 - pace * (0.14 + 1.08 * lift) - 1.04 * land,
            (i ? -0.58 : -0.46) - 0.26 * rise,
          );
          b.rotation.z =
            -(l.rotation.z + f.rotation.z) * (0.91 - 0.66 * flight) +
            pace * (0.19 * s - 0.44 * lift);
          a.rotation.z = mix(
            -0.28 - 0.98 * s * pace + 0.05 * breath,
            -0.14 - k * 1.41 - 0.16 * rise,
          );
          a.rotation.x = -k * (0.06 + flight * 0.39);
          e.rotation.z = mix(
            0.48 + 0.67 * pace + 0.2 * s * pace,
            0.65 + 0.28 * k,
          );
        }
      },
    };
  }
  function person(parent, x, y, z, i, role = "") {
    let root = joint(parent, x, y, z),
      body = joint(root, 0, 0.85),
      head = joint(body, 0, 0.77),
      skin = [0x814428, 0x522e22, 0x9f5934, 0x663422][i % 4],
      shirt =
        role === "lebo"
          ? gold
          : [0x1cb6a3, 0xed4364, gold, 0x8753e5, 0x38ace5, cream][i % 6],
      arms = [],
      legs = [];

    const eyes = joint(head, 0, 0.023, 0),
      elbows = [],
      knees = [];
    tube(body, skin, 0, 0.5, 0, 0.18, 0.21, 0.18);
    tube(body, shirt, 0, 0.16, 0, 0.46, 0.42, 0.33);
    tube(body, 0x24213d, 0, -0.066, 0, 0.45, 0.11, 0.33);
    tube(body, cream, 0, 0.42, 0, 0.26, 0.045, 0.25);
    if (role === "lebo") {
      for (let k of [-1, 1]) {
        round(
          body,
          0xff9525,
          k * 0.15,
          0.17,
          -0.13,
          0.163,
          0.47,
          0.089,
          k * 0.05,
        );
        round(body, ink, k * 0.07, 0.19, -0.2, 0.019, 0.38, 0.018);
        disc(head, ink, k * 0.274, 0.01, -0.109, 0.155, 0.21, 0.072);
        disc(head, gold, k * 0.274, 0.01, -0.153, 0.09, 0.145, 0.019);
        for (let j = 0; j < 6; j++)
          ball(
            head,
            0x352138,
            k * (0.22 + 0.012 * j),
            0.14 - 0.072 * j,
            -0.11,
            0.082,
            0.104,
            0.086,
          );
        ball(head, gold, k * 0.29, -0.295, -0.11, 0.056, 0.06, 0.065);
      }
    }
    ball(body, shirt, 0, 0.19, 0, 0.55, 0.71, 0.37);
    box(body, cream, 0, 0.24, -0.185, 0.21, 0.08, 0.016);
    ball(head, skin, 0, 0, 0, 0.53, 0.61, 0.5);
    ball(head, 0x211525, 0, 0.205, 0.025, 0.57, 0.37, 0.52);
    for (let k of [-1, 1]) {
      ball(head, skin, k * 0.249, 0, 0, 0.115, 0.15, 0.12);
      ball(eyes, cream, k * 0.101, 0, -0.222, 0.082, 0.067, 0.035);
      ball(eyes, ink, k * 0.101, 0, -0.243, 0.04, 0.049, 0.024);
      box(head, ink, k * 0.105, 0.097, -0.221, 0.09, 0.018, 0.025, k * 0.12);
      let a = joint(body, k * 0.27, 0.4, 0),
        leg = joint(body, k * 0.13, -0.06, 0);

      ball(eyes, cream, k * 0.101 - 0.008, 0.013, -0.258, 0.014, 0.016, 0.009);
      let elbow = joint(a, 0, -0.267),
        knee = joint(leg, 0, -0.34);
      elbows.push(elbow);
      knees.push(knee);
      tube(a, cream, 0, -0.222, 0, 0.17, 0.025, 0.17);
      ball(elbow, skin, 0, -0.108, 0, 0.151, 0.34, 0.148);
      tube(
        elbow,
        role === "lebo" ? gold : shirt,
        0,
        -0.207,
        0,
        0.149,
        0.043,
        0.151,
      );
      ball(elbow, skin, 0, -0.286, 0, 0.164, 0.182, 0.158);
      ball(elbow, skin, -k * 0.064, -0.256, -0.04, 0.077, 0.108, 0.074);
      ball(leg, 0x29315e, 0, -0.156, 0, 0.227, 0.476, 0.245);
      ball(knee, 0x29315e, 0, -0.166, 0, 0.207, 0.47, 0.227);
      tube(knee, shirt, 0, -0.312, 0, 0.21, 0.042, 0.229);
      round(knee, cream, 0, -0.374, -0.05, 0.234, 0.124, 0.35);
      round(knee, ink, 0, -0.434, -0.05, 0.24, 0.037, 0.36);
      arms.push(a);
      legs.push(leg);
      ball(a, shirt, 0, -0.12, 0, 0.19, 0.38, 0.19);
      if (role === "lebo" || i % 4 === 1) {
        for (let j = 0; j < 4; j++)
          ball(
            head,
            0x231527,
            k * (0.21 + j * 0.03),
            -0.13,
            j * 0.08,
            0.09,
            0.88 + j * 0.08,
            0.095,
            k * 0.1,
          );
        disc(head, gold, k * 0.295, 0.01, -0.03, 0.16, 0.235, 0.13);
      }
    }
    if (role === "lebo") {
      ball(head, ink, 0, 0.42, 0.09, 0.48, 0.46, 0.44);
      box(head, gold, 0, 0.326, 0, 0.55, 0.045, 0.1);
    } else if (i % 3 === 0) {
      ball(head, shirt, 0, 0.24, 0, 0.62, 0.29, 0.57);
      box(head, shirt, 0, 0.18, -0.24, 0.53, 0.045, 0.39);
    }
    for (let j = 0; j < 8; j++)
      ball(
        head,
        0x271a26,
        Math.cos((j * pi) / 4) * 0.19,
        0.225,
        Math.sin((j * pi) / 4) * 0.16,
        0.19,
        0.17,
        0.18,
      );
    if (role === "lebo") {
      for (let j = 0; j < 5; j++)
        ball(head, 0x241628, (j - 2) * 0.055, 0.275, -0.21, 0.055, 0.15, 0.065);
      box(body, 0xff7824, 0, 0.19, -0.18, 0.08, 0.52, 0.018);
    } else if (i % 2) box(body, cream, 0, 0.04, -0.17, 0.36, 0.034, 0.018);
    ball(head, skin, 0, -0.042, -0.244, 0.09, 0.086, 0.09);
    ball(head, cream, 0, -0.125, -0.216, 0.117, 0.04, 0.018);
    let last = null;
    return {
      root,
      animate(t, mode, look = 0) {
        let a = t * (mode === "dance" ? 5.97 : 2.1) + i * 1.8,
          s = Math.sin(a),
          walk = mode === "walk",
          dance = mode === "dance";

        const dt = last === null ? 1 : Math.max(0, t - last),
          blend = 1 - Math.exp(-dt * 10),
          ease = (a, b) => a + (b - a) * blend;
        last = t;
        const step = Math.sin(t * 7 + i),
          dip = 0.5 + 0.5 * Math.cos(a * 2),
          mix = mode === "mix";
        eyes.scaling.y =
          1 - 0.94 * Math.pow(Math.max(0, Math.cos(t * 1.6 + i * 3)), 370);
        body.position.y = ease(
          body.position.y,
          0.85 -
            (dance
              ? 0.106 * dip
              : walk
                ? 0.032 * (1 - step * step)
                : 0.009 * dip),
        );
        body.rotation.z = ease(body.rotation.z, (dance ? 0.14 : 0.024) * s);
        body.rotation.y = ease(
          body.rotation.y,
          (dance ? 0.29 : 0.08) * s + (mix ? 0.19 : 0),
        );
        head.rotation.y = ease(head.rotation.y, 0.17 * s - look * 0.51);
        head.rotation.z = 0.065 * Math.cos(a);
        head.rotation.x = ease(
          head.rotation.x,
          (mix ? 0.25 : 0) + 0.075 * Math.sin(2 * a),
        );
        for (let j = 0; j < 2; j++) {
          const k = j ? 1 : -1,
            point = mode === "point" && j === 1;
          let bend = dance
            ? 0.21 + 0.72 * dip
            : walk
              ? 0.13 + 0.71 * Math.max(0, k * Math.cos(t * 7 + i))
              : 0.07;
          knees[j].rotation.x = ease(knees[j].rotation.x, -bend);
          legs[j].rotation.x = ease(
            legs[j].rotation.x,
            bend * 0.49 + (walk ? k * step * 0.54 : dance ? k * s * 0.19 : 0),
          );
          arms[j].rotation.x = ease(
            arms[j].rotation.x,
            walk ? -k * step * 0.46 : mix ? 0.76 + 0.17 * k * s : 0.05,
          );
          elbows[j].rotation.x = ease(
            elbows[j].rotation.x,
            mix ? -0.31 + 0.15 * k * s : point ? 0.08 : 0.37 + 0.19 * s,
          );
          elbows[j].rotation.z = ease(
            elbows[j].rotation.z,
            k *
              (dance ? 0.65 + 0.21 * k * s : point ? 0.12 : mix ? -0.44 : 0.06),
          );
          arms[j].rotation.z = ease(
            arms[j].rotation.z,
            k *
              (dance
                ? 1.25 + 0.79 * Math.sin(a + k * 0.66)
                : point
                  ? 1.74 + 0.13 * s
                  : 0.18 + 0.13 * s),
          );
        }
      },
    };
  }
  return {
    round,
    panel,
    glow,
    joint,
    box,
    ball,
    gem,
    tube,
    disc,
    piece,
    mural,
    tower,
    shadow,
    hero,
    person,
    random,
    flush,
  };
}
