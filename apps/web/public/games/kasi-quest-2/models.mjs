import { runner } from "./runner.mjs";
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
      if (file === "flowers.webp" || file === "garden.webp") {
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
    return runner(scene, { joint, round, ball, tube, disc, box, glow });
  }
  function person(parent, x, y, z, i, role = "") {
    let root = joint(parent, x, y, z),
      body = joint(root, 0, 0.85),
      head = joint(body, 0, 0.77),
      skin = [0x814428, 0x522e22, 0x9f5934, 0x663422][i % 4],
      shirt =
        role === "lebo"
          ? 0xf27820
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
      ball(eyes, cream, k * 0.101, 0, -0.222, 0.102, 0.081, 0.041);
      ball(eyes, ink, k * 0.101, 0, -0.243, 0.058, 0.066, 0.024);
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
      for (let j = 0; j < 17; j++) {
        const a = (j * pi) / 16;
        ball(
          head,
          gold,
          0.303 * Math.cos(a),
          0.377 * Math.sin(a),
          0,
          0.065,
          0.088,
          0.078,
        );
      }
      for (let k of [-1, 1]) {
        for (let j = 0; j < 4; j++) {
          const braid = joint(
            head,
            k * (0.19 + j * 0.028),
            0.18,
            0.027 + j * 0.044,
          );
          braid.rotation.z = k * (0.13 + j * 0.043);
          for (let n = 0; n < 11; n++)
            ball(
              braid,
              n === 8 ? gold : n % 2 ? 0x331d33 : 0x1c1429,
              0.012 * Math.sin(n * 3),
              -n * 0.071,
              0,
              0.084,
              0.122,
              0.091,
            );
        }
        round(
          body,
          0x32223b,
          k * 0.17,
          0.19,
          -0.186,
          0.044,
          0.425,
          0.035,
          k * 0.13,
        );
        round(
          arms[k === 1 ? 1 : 0],
          cream,
          0,
          -0.113,
          -0.092,
          0.043,
          0.224,
          0.012,
        );
      }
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

    ball(head, 0x411726, 0, -0.124, -0.228, 0.135, 0.052, 0.024);
    ball(head, cream, 0, -0.121, -0.241, 0.101, 0.019, 0.012);
    for (let k of [-1, 1]) {
      ball(head, skin, k * 0.081, -0.083, -0.211, 0.122, 0.087, 0.055);
      if (i % 3 === 2)
        ball(head, 0x29182b, k * 0.213, 0.25, 0.067, 0.246, 0.222, 0.22);
      if (i % 3 === 0)
        round(body, shirt, k * 0.129, 0.187, -0.166, 0.123, 0.48, 0.056);
      round(
        knees[k === 1 ? 1 : 0],
        shirt,
        0,
        -0.36,
        -0.21,
        0.141,
        0.029,
        0.031,
      );
    }
    let last = null;
    return {
      root,
      head,
      animate(t, mode, look = 0, pose = -1, ropePhase = 0) {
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
            point = (mode === "point" && j === 1) || (mode === "pointLeft" && j === 0);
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
          if(mode==="turnRope"){
            const phase=ropePhase+(j?0:Math.PI);
            body.position.y=.87+.028*Math.cos(phase*2);
            arms[j].rotation.set(.84+.30*Math.cos(phase),0,k*(.97+.12*Math.sin(phase)));
            elbows[j].rotation.set(.65+.34*Math.sin(phase),0,k*.19);
          }
          if(mode==="flute"){
            // Bring the forearms up to the transverse flute and pulse the fingers with the phrase.
            head.rotation.x=0;head.rotation.y=.055*s;
            arms[j].rotation.set(1.04,0,j?.58:.82);
            elbows[j].rotation.set(1.05+.07*s,0,j?.24:.73);
          }
          if(pose>=0){body.position.y=.85;body.rotation.set(0,0,0);head.rotation.set(0,0,0);
            arms[j].rotation.z=k*[2.48,1.33,1.8][pose];
            elbows[j].rotation.z=k*[.99,-1.62,1.27][pose];
            arms[j].rotation.x=.15;
            knees[j].rotation.x=pose===2&&j?-.98:-.15;
            legs[j].rotation.x=pose===2&&j?.83:.08;
          }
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
