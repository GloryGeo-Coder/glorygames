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
  function joint(parent, x = 0, y = 0, z = 0) {
    let o = new B.TransformNode("joint", scene);
    o.parent = parent;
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
      mesh.material = mat;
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
    ball(o, 0x563642, x, y + 0.008, z, w, 0.018, d);
  }
  function hero() {
    const root = joint(null),
      body = joint(root, 0, 0.73),
      head = joint(body, 0, 0.64),
      legs = [],
      arms = [],
      vio = 0x7537d3,
      bright = 0xab66ff;
    ball(body, ink, 0, 0.02, 0, 0.55, 0.63, 0.45);
    ball(body, vio, 0, 0.14, 0, 0.61, 0.39, 0.49);
    box(body, ink, 0, -0.12, 0, 0.53, 0.11, 0.47);
    box(body, gold, 0, -0.11, -0.242, 0.17, 0.08, 0.035);
    box(body, 0x9c4a1a, -0.32, 0.09, 0, 0.24, 0.48, 0.44);
    box(body, gold, -0.345, 0.12, 0, 0.23, 0.42, 0.47);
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
    for (let side of [-1, 1]) {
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
      legs.push([leg, shin]);
      arms.push([arm, elbow]);
      ball(leg, ink, 0, -0.12, 0, 0.24, 0.38, 0.23);
      ball(shin, 0x4f1994, 0, -0.12, 0, 0.3, 0.36, 0.28);
      ball(shin, bright, 0.075, 0, 0, 0.24, 0.23, 0.28);
      ball(shin, ink, 0.07, -0.255, 0, 0.41, 0.16, 0.31);
      ball(shin, vio, 0.07, -0.205, 0, 0.4, 0.16, 0.305);
      box(shin, cyan, 0.09, -0.26, side * 0.15, 0.15, 0.025, 0.015);
      box(shin, 0xb98afa, 0.09, -0.11, side * 0.13, 0.16, 0.04, 0.02);
      box(shin, ink, 0.06, -0.31, 0, 0.31, 0.036, 0.24);
      ball(arm, ink, 0, -0.125, 0, 0.2, 0.35, 0.2);
      ball(arm, bright, 0, 0, 0, 0.29, 0.27, 0.26);
      ball(arm, vio, 0, -0.043, side * 0.043, 0.32, 0.21, 0.24);
      box(arm, cyan, 0, -0.04, side * 0.168, 0.1, 0.025, 0.015);
      ball(elbow, vio, 0, -0.11, 0, 0.245, 0.31, 0.24);
      tube(elbow, cyan, 0, -0.165, 0, 0.24, 0.045, 0.24);
      ball(elbow, ink, 0, -0.255, 0, 0.23, 0.22, 0.21);
    }
    return {
      root,
      animate(g, t) {
        let speed = Math.min(1, Math.abs(g.vx) / 5),
          s = Math.sin(t * 13),
          air = !g.on;
        root.position.set(g.x, g.y, 0);
        root.rotation.y = g.face === 1 ? 0 : 2.33;
        body.position.y =
          0.73 + 0.022 * Math.sin(t * 4) + speed * 0.068 * Math.abs(s);
        body.rotation.z = -0.14 * speed + (g.stun > t ? 0.32 : 0);
        head.rotation.z = 0.05 * Math.sin(t * 5) + 0.09 * speed;
        for (let i = 0; i < 2; i++) {
          let k = i ? 1 : -1,
            [l, f] = legs[i],
            [a, e] = arms[i];
          l.rotation.z = air
            ? 0.3 + k * 0.86
            : 0.14 + speed * (0.27 + k * s * 0.88);
          f.rotation.z = air
            ? -0.84
            : -0.27 - speed * Math.max(0, -k * Math.cos(t * 13)) * 0.91;
          a.rotation.z = air ? -0.3 - k * 1.05 : -0.26 - k * s * speed * 0.97;
          e.rotation.z = 0.55 + speed * 0.7;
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
    ball(body, shirt, 0, 0.19, 0, 0.55, 0.71, 0.37);
    box(body, cream, 0, 0.24, -0.185, 0.21, 0.08, 0.016);
    ball(head, skin, 0, 0, 0, 0.53, 0.61, 0.5);
    ball(head, 0x211525, 0, 0.205, 0.025, 0.57, 0.37, 0.52);
    for (let k of [-1, 1]) {
      ball(head, skin, k * 0.249, 0, 0, 0.115, 0.15, 0.12);
      ball(head, cream, k * 0.101, 0.023, -0.222, 0.082, 0.067, 0.035);
      ball(head, ink, k * 0.101, 0.023, -0.243, 0.04, 0.049, 0.024);
      box(head, ink, k * 0.105, 0.097, -0.221, 0.09, 0.018, 0.025, k * 0.12);
      let a = joint(body, k * 0.27, 0.4, 0),
        leg = joint(body, k * 0.13, -0.06, 0);
      arms.push(a);
      legs.push(leg);
      ball(a, shirt, 0, -0.12, 0, 0.19, 0.38, 0.19);
      ball(a, skin, 0, -0.38, 0, 0.145, 0.36, 0.145);
      ball(a, skin, 0, -0.55, 0, 0.17, 0.19, 0.17);
      ball(leg, 0x29315e, 0, -0.35, 0, 0.24, 0.84, 0.26);
      ball(leg, cream, 0, -0.72, -0.052, 0.26, 0.14, 0.36);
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
    return {
      root,
      animate(t, mode, look = 0) {
        let a = t * (mode === "dance" ? 5.97 : 2.1) + i * 1.8,
          s = Math.sin(a),
          walk = mode === "walk",
          dance = mode === "dance";
        body.position.y =
          0.85 + (dance ? 0.12 : walk ? 0.06 : 0.015) * Math.abs(s);
        body.rotation.z = (dance ? 0.14 : 0.024) * s;
        head.rotation.y = 0.17 * s - look * 0.51;
        head.rotation.z = 0.065 * Math.cos(a);
        head.position.y = 0.77 + 0.035 * Math.sin(a * 2);
        for (let j = 0; j < 2; j++) {
          let k = j ? 1 : -1;
          legs[j].rotation.x = walk
            ? k * Math.sin(t * 7) * 0.56
            : dance
              ? k * s * 0.19
              : 0;
          arms[j].rotation.x = walk
            ? -legs[j].rotation.x
            : mode === "mix"
              ? 0.86 + 0.22 * k * s
              : 0.09;
          arms[j].rotation.z =
            k *
            (dance
              ? 1.82 + 1.02 * s
              : mode === "point" && j === 1
                ? 1.78 + 0.18 * s
                : 0.18 + 0.13 * s);
        }
      },
    };
  }
  return {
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
