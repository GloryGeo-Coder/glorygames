// The shell, brow and lens follow the same curved cross sections.
// Local +X is forward. The camera sees both flanks as the runner turns.
const B = globalThis.BABYLON,
  pi = Math.PI;
const purple = 0x8432b6,
  light = 0xb85dd7,
  deep = 0x51157b,
  cloth = 0x302139,
  rubber = 0x201727,
  silver = 0xd4bfd0,
  steel = 0x856d87,
  yellow = 0xffb51b,
  cyan = 0x3cfbff;
function helmet(head, scene, glow) {
  const data = new B.VertexData(),
    positions = [],
    indices = [],
    colors = [],
    uvs = [],
    normals = [];
  // Each patch has its own edge vertices so the visor lip catches light
  // independently of the dome. Orient triangles towards the outside.
  function patch(nx, ny, point, colour) {
    const start = positions.length / 3;
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++) {
        const u = i / nx,
          v = j / ny,
          [x, y, z] = point(u, v),
          c = typeof colour === "function" ? colour(u, v) : colour;
        positions.push(x, y, z);
        uvs.push((x + z * 0.61) * 1.7, (y + z * 0.43) * 1.7);
        colors.push(
          (c >> 16) / 255,
          ((c >> 8) & 255) / 255,
          (c & 255) / 255,
          1,
        );
        if (i && j) {
          const d = start + j * (nx + 1) + i,
            a = d - nx - 2,
            b = a + 1,
            c0 = d - 1;
          const p = B.Vector3.FromArray(positions, a * 3),
            q = B.Vector3.FromArray(positions, b * 3),
            r = B.Vector3.FromArray(positions, c0 * 3);
          if (
            B.Vector3.Dot(B.Vector3.Cross(q.subtract(p), r.subtract(p)), p) > 0
          )
            indices.push(a, c0, b, b, c0, d);
          else indices.push(a, b, c0, b, d, c0);
        }
      }
  }
  function dome(a, b, r = 1) {
    return [
      0.411 * r * Math.cos(a) * Math.cos(b),
      0.027 + 0.405 * r * Math.sin(a) * Math.cos(b),
      0.397 * r * Math.sin(b),
    ];
  }
  for (const [l, r, c] of [
    [-1.569, -0.17, purple],
    [-0.17, -0.154, deep],
    [-0.154, 0.154, 0xe4ace9],
    [0.154, 0.17, deep],
    [0.17, 1.569, purple],
  ]) {
    patch(
      56,
      Math.max(2, Math.ceil((r - l) * 13)),
      (u, v) => dome(u * 2 * pi, l + (r - l) * v),
      c,
    );
  }
  // The cheek plates taper below the glass. The silver brow rises above
  // each temple and dips over the middle of the visor.
  const arc = (u, y, r) => [
    r * Math.cos((u - 0.5) * 2.45),
    y,
    r * 0.925 * Math.sin((u - 0.5) * 2.45),
  ];
  const brow = (u) =>
    0.164 +
    0.072 * Math.exp(-(((Math.abs(u - 0.5) - 0.29) / 0.095) ** 2)) -
    0.065 * Math.pow(Math.abs(2 * u - 1), 7);
  const lip = (u) =>
    0.063 + 0.038 * Math.sin(u * pi) ** 2 - 0.05 * Math.abs(2 * u - 1) ** 6;
  const jaw = (u) => -0.142 + 0.074 * Math.abs(2 * u - 1) ** 4;
  function band(lo, hi, r0, r1, c) {
    patch(
      56,
      8,
      (u, v) =>
        arc(
          u,
          lo(u) * (1 - v) + hi(u) * v,
          r0 + (r1 - r0) * v + (r0 === 0.283 ? 0.035 * Math.sin(pi * v) : 0),
        ),
      c,
    );
  }
  band(
    () => -0.306,
    jaw,
    0.283,
    0.423,
    (u) => (Math.abs(u - 0.5) < 0.12 ? deep : purple),
  );
  band(jaw, (u) => jaw(u) + 0.015, 0.423, 0.44, light);
  band((u) => jaw(u) + 0.015, lip, 0.44, 0.443, 0x100f22);
  band(lip, (u) => lip(u) + 0.015, 0.443, 0.461, steel);
  band((u) => lip(u) + 0.015, brow, 0.461, 0.422, silver);
  band(brow, (u) => brow(u) + 0.017, 0.422, 0.36, 0xffdfcd);
  band(
    (u) => brow(u) + 0.017,
    (u) => brow(u) + 0.024,
    0.36,
    0.31,
    deep,
  );
  for (const k of [0, 1]) {
    patch(
      2,
      12,
      (u, v) =>
        arc(k ? 1 - u * 0.04 : u * 0.04, jaw(k) * (1 - v) + brow(k) * v, 0.448),
      steel,
    );
  }
  const shell = new B.Mesh("Striped helmet and cheek guards", scene);
  shell.parent = head;
  B.VertexData.ComputeNormals(positions, indices, normals);
  Object.assign(data, { positions, indices, normals, colors, uvs });
  data.applyToMesh(shell);
  const enamel = new B.StandardMaterial("Pearl violet lacquer", scene);
  enamel.specularColor = new B.Color3(0.78, 0.57, 0.67);
  enamel.specularPower = 54;
  const fleck = new B.DynamicTexture("Lacquer grain", 256, scene, true),
    ctx = fleck.getContext();
  ctx.fillStyle = "#faf6ff";
  ctx.fillRect(0, 0, 256, 256);
  let seed = 41;
  const rand = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296;
  for (let i = 0; i < 9400; i++) {
    ctx.fillStyle = i % 4 ? "#e8dfe9" : "#b6a5c450";
    ctx.fillRect(rand() * 256, rand() * 256, 1, 1);
  }
  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = i % 2 ? "#56364faa" : "#b794ac";
    ctx.fillRect(rand() * 256, rand() * 256, 1 + rand() * 3, 1);
  }
  fleck.update();
  enamel.diffuseTexture = fleck;
  enamel.emissiveFresnelParameters = new B.FresnelParameters({
    leftColor: new B.Color3(0.19, 0.063, 0.24),
    rightColor: B.Color3.Black(),
    power: 3,
  });
  shell.material = enamel;
  const path = Array.from(
    { length: 31 },
    (_, j) =>
      new B.Vector3(
        ...arc(
          0.16 + (j * 0.68) / 30,
          -0.017 + 0.016 * ((j - 15) / 15) ** 2,
          0.447,
        ),
      ),
  );
  const lens = B.MeshBuilder.CreateTube(
    "Signal visor",
    { path, radius: 0.029, cap: B.Mesh.CAP_ALL, tessellation: 12 },
    scene,
  );
  lens.parent = head;
  lens.material = new B.StandardMaterial("Cyan glass", scene);
  lens.material.disableLighting = true;
  lens.material.emissiveColor = new B.Color3(0.21, 1, 1);
  glow(head, 0x00edff, 0.454, -0.014, 0, 0.78, 0.26).rotation.y = -pi / 2;
  for (const k of [-1, 1])
    glow(head, 0x00dcff, 0.34, -0.014, k * 0.28, 0.52, 0.205);
}
export function runner(
  scene,
  { joint: J, round: Q, ball: A, tube: T, disc: D, box, glow },
) {
  const root = J(null);
  root.name = "Signal runner";
  root.enameled = true;
  const body = J(root, 0, 0.91),
    head = J(body, 0, 0.862),
    pack = J(body, -0.302, 0.12, 0),
    legs = [],
    arms = [];
  body.name = "Runner torso";
  head.name = "Runner helmet";
  pack.name = "Cassette pack";
  helmet(head, scene, glow);
  A(body, cloth, 0, 0.074, 0, 0.401, 0.68, 0.516);
  Q(body, cloth, 0, -0.123, 0, 0.375, 0.235, 0.475);
  Q(body, purple, 0.173, 0.224, 0, 0.114, 0.244, 0.391);
  Q(body, light, 0.236, 0.236, 0, 0.012, 0.027, 0.248);
  A(body, deep, 0, 0.422, 0, 0.48, 0.147, 0.53);
  A(body, purple, 0, 0.451, 0, 0.5, 0.098, 0.538);
  Q(body, rubber, 0, -0.02, 0, 0.455, 0.103, 0.525);
  Q(body, silver, 0.231, -0.018, 0, 0.039, 0.103, 0.159);
  Q(body, steel, 0.254, -0.018, 0, 0.009, 0.062, 0.109);
  // Yellow tape deck with two inset spools, punched grille and record key.
  Q(pack, 0x884b20, 0, 0, 0, 0.25, 0.516, 0.53);
  Q(pack, yellow, -0.021, 0.012, 0, 0.257, 0.493, 0.509);
  Q(pack, rubber, -0.157, 0.059, 0, 0.016, 0.175, 0.406);
  Q(pack, steel, -0.168, 0.054, 0, 0.01, 0.108, 0.187);
  for (let i = 0; i < 4; i++)
    Q(
      pack,
      i === 3 ? 0xe13340 : rubber,
      -0.045,
      0.273,
      (i - 1.5) * 0.09,
      0.103,
      0.069,
      0.066,
    );
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 3; j++)
      box(
        pack,
        rubber,
        -0.157,
        -0.071 - j * 0.032,
        -0.168 + i * 0.028,
        0.009,
        0.014,
        0.014,
      );
  for (const k of [-1, 1]) {
    // Raised wing-shaped ear fins and metal headphone hinges.

    const fin = J(head, -0.052, -0.022, k * 0.393);
    fin.rotation.y = k * 0.39;
    Q(fin, deep, -0.14, 0.093, 0, 0.366, 0.133, 0.065, -0.57);
    Q(fin, light, -0.16, 0.135, 0, 0.323, 0.066, 0.07, -0.57);
    Q(fin, purple, -0.16, 0.12, k * 0.021, 0.314, 0.085, 0.045, -0.57);
    Q(fin, deep, -0.127, 0.028, 0, 0.276, 0.063, 0.061, -0.37);
    for (const [angle, y] of [
      [0.65, 0.14],
      [1.12, 0.09],
      [1.12, -0.095],
    ]) {
      const r = y > 0 ? 0.45 : 0.44;
      A(
        head,
        steel,
        r * Math.cos(angle),
        y,
        k * r * 0.925 * Math.sin(angle),
        0.037,
        0.037,
        0.037,
      );
      A(
        head,
        silver,
        (r + 0.014) * Math.cos(angle),
        y + 0.003,
        k * (r + 0.014) * 0.925 * Math.sin(angle),
        0.017,
        0.017,
        0.017,
      );
    }
    D(head, steel, -0.048, -0.035, k * 0.393, 0.222, 0.222, 0.096);
    D(head, silver, -0.048, -0.035, k * 0.445, 0.18, 0.18, 0.024);
    D(head, 0x9b629b, -0.048, -0.035, k * 0.461, 0.147, 0.147, 0.016);
    D(head, 0xc595ba, -0.048, -0.046, k * 0.472, 0.118, 0.103, 0.009);
    for (const [x, y, z] of [
      [0.34, 0.149, 0.232],
      [0.207, 0.099, 0.354],
      [0.201, -0.084, 0.359],
    ]) {
      A(head, steel, x, y, k * z, 0.036, 0.036, 0.036);
      A(
        head,
        0xffedd3,
        x + 0.007,
        y + 0.005,
        k * (z + 0.012),
        0.018,
        0.018,
        0.018,
      );
    }

    A(body, silver, 0.246, 0.239, k * 0.11, 0.028, 0.028, 0.028);
    Q(body, steel, 0.229, 0.007, k * 0.118, 0.028, 0.074, 0.021);
    D(pack, steel, -0.034, 0.214, k * 0.255, 0.025, 0.025, 0.021);
    Q(body, yellow, 0.014, 0.307, k * 0.214, 0.455, 0.115, 0.09, 0.06);
    Q(body, yellow, 0.196, 0.188, k * 0.21, 0.073, 0.326, 0.09, 0.25);
    Q(body, silver, 0.191, 0.087, k * 0.147, 0.087, 0.196, 0.067, 0, k * 0.75);
    Q(body, steel, 0.193, 0.114, k * 0.215, 0.094, 0.036, 0.104);
    Q(body, deep, 0.203, 0.402, k * 0.095, 0.075, 0.074, 0.259, 0, -k * 0.31);
    Q(pack, rubber, -0.038, 0.047, k * 0.26, 0.171, 0.192, 0.017);
    for (let j = 0; j < 3; j++)
      Q(pack, steel, -0.038, -0.084 - j * 0.029, k * 0.26, 0.13, 0.01, 0.014);
    for (let j = 0; j < 2; j++)
      D(pack, silver, -0.082 + j * 0.087, 0.05, k * 0.274, 0.062, 0.062, 0.014);
    const spool = J(pack, -0.176, 0.057, k * 0.111);
    spool.rotation.y = pi / 2;
    D(spool, silver, 0, 0, 0, 0.113, 0.113, 0.013);
    D(spool, rubber, 0, 0, -0.011, 0.052, 0.052, 0.014);
    for (let j = 0; j < 6; j++)
      D(
        spool,
        rubber,
        0.039 * Math.cos((j * pi) / 3),
        0.039 * Math.sin((j * pi) / 3),
        -0.012,
        0.013,
        0.013,
        0.012,
      );
    const thigh = J(body, 0, -0.154, k * 0.132),
      shin = J(thigh, 0, -0.326),
      boot = J(shin, 0, -0.296);
    thigh.rotation.x = -k * 0.095;
    boot.rotation.y = -k * 0.095;
    legs.push([thigh, shin, boot]);
    A(thigh, cloth, 0, -0.132, 0, 0.262, 0.445, 0.241);
    Q(thigh, cloth, 0, -0.147, 0, 0.245, 0.24, 0.23);
    Q(thigh, silver, 0, -0.143, k * 0.114, 0.075, 0.245, 0.023);
    T(thigh, rubber, 0, -0.28, 0, 0.21, 0.098, 0.218);
    Q(shin, purple, 0.105, -0.008, 0, 0.105, 0.184, 0.195);
    Q(shin, light, 0.16, 0.038, 0, 0.014, 0.023, 0.132);
    T(shin, cloth, 0, -0.17, 0, 0.218, 0.32, 0.219);
    T(shin, purple, 0, -0.153, 0, 0.282, 0.171, 0.27);
    T(shin, light, 0, -0.081, 0, 0.288, 0.025, 0.276);
    Q(shin, yellow, 0.008, -0.18, k * 0.133, 0.172, 0.047, 0.021, 0.34);
    D(shin, steel, 0, -0.275, k * 0.116, 0.102, 0.102, 0.026);

    D(shin, steel, 0.11, -0.013, k * 0.101, 0.028, 0.028, 0.012);
    D(shin, steel, -0.046, -0.087, k * 0.13, 0.018, 0.018, 0.014);
    Q(boot, purple, 0.052, -0.014, 0, 0.368, 0.175, 0.27);
    A(boot, purple, 0.128, 0.007, 0, 0.231, 0.159, 0.273);
    Q(boot, light, 0.144, 0.083, 0, 0.021, 0.011, 0.107);
    Q(boot, silver, 0.056, -0.091, 0, 0.387, 0.07, 0.284);
    for (let j = 0; j < 5; j++)
      box(boot, rubber, -0.091 + j * 0.072, -0.133, 0, 0.054, 0.029, 0.247);
    const arm = J(body, 0, 0.316, k * 0.291),
      elbow = J(arm, 0, -0.284),
      hand = J(elbow, 0, -0.267);
    arms.push([arm, elbow, hand]);
    A(arm, cloth, 0, -0.144, 0, 0.17, 0.353, 0.179);
    A(arm, purple, 0, -0.018, 0, 0.265, 0.229, 0.258);
    T(arm, light, 0, -0.061, 0, 0.265, 0.027, 0.261);
    for (let j = 0; j < 3; j++)
      T(arm, 0x49304b, 0, -0.151 - j * 0.046, 0, 0.178, 0.019, 0.186);
    A(elbow, purple, 0, -0.125, 0, 0.263, 0.31, 0.245);
    T(elbow, purple, 0, -0.177, 0, 0.25, 0.141, 0.238);
    T(elbow, deep, 0, -0.245, 0, 0.253, 0.022, 0.239);
    Q(elbow, light, 0, -0.14, k * 0.109, 0.13, 0.162, 0.03);
    for (let j of [-1, 1])
      D(elbow, silver, 0, -0.14 + j * 0.057, k * 0.131, 0.021, 0.021, 0.013);
    A(hand, rubber, 0, -0.065, 0, 0.218, 0.23, 0.209);
    Q(hand, purple, 0, -0.055, k * 0.089, 0.173, 0.115, 0.044);
    for (let j = 0; j < 4; j++)
      A(
        hand,
        0x43263e,
        -0.072 + j * 0.047,
        -0.131,
        k * 0.032,
        0.052,
        0.099,
        0.124,
      );
    A(hand, cloth, 0.096, -0.085, 0, 0.091, 0.136, 0.095);
  }

  const trim = J(body);
  trim.name = "Market citrus trim";
  Q(trim, 0xff7415, 0, -0.02, 0, 0.463, 0.071, 0.538);
  A(trim, 0xff8d16, 0, 0.445, 0, 0.514, 0.077, 0.555);
  for (const k of [-1, 1]) {
    D(trim, 0xffde47, 0, 0.19, k * 0.273, 0.178, 0.178, 0.028);
    D(trim, 0xff711c, 0, 0.19, k * 0.292, 0.13, 0.13, 0.019);
  }
  const accents = [trim];
  for (let i = 0; i < 2; i++) {
    const k = i ? 1 : -1,
      shoe = J(legs[i][2]),
      sleeve = J(arms[i][0]);
    accents.push(shoe, sleeve);
    Q(shoe, 0xff7b12, 0.056, -0.063, 0, 0.394, 0.047, 0.293);
    D(sleeve, 0xffed72, 0, -0.018, k * 0.128, 0.19, 0.19, 0.028);
    D(sleeve, 0xff7415, 0, -0.018, k * 0.145, 0.145, 0.145, 0.019);
  }
  // The crew's woven patch stays on both sides of the cassette pack.
  const splitSoles=legs.map(([, ,boot],i)=>{
 const sole=J(boot);sole.name="Floor Captain sole";
 Q(sole,i?0xff428e:0x29efff,.056,-.102,0,.405,.063,.304);
 Q(sole,i?0x29efff:0xff428e,.16,-.102,0,.204,.064,.31);
 return sole;
 });
  const muralPatch = J(pack);
  for (const side of [-1, 1]) {
    D(muralPatch, yellow, 0, -0.031, side * 0.285, 0.194, 0.194, 0.018);
    D(muralPatch, deep, 0, -0.031, side * 0.298, 0.157, 0.157, 0.014);
    for (let j = -1; j <= 1; j++)
      Q(
        muralPatch,
        [cyan, yellow, 0xff3980][j + 1],
        j * 0.037,
        -0.031,
        side * 0.308,
        0.029,
        j === 0 ? 0.115 : 0.075,
        0.012,
        0.18,
      );
  }
  let last = null,
    phase = 0,
    pace = 0,
    flight = 0,
    land = 0,
    low = 0,
    grounded = true;
  root.rotation.y = 0.39;
  return {
    root,
    animate(g, t) {
      for(const sole of splitSoles)sole.setEnabled(g.p?.spin?.moves?.length===15);
      muralPatch.setEnabled(!!g.p?.alex?.paint?.patch);
      for (const part of accents) part.setEnabled(g.p?.market?.locks === 3);
      const dt = last === null ? 0 : Math.max(0, Math.min(0.1, t - last)),
        ease = 1 - Math.exp(-18 * dt);
      last = t;
      const speed = Math.min(1, Math.abs(g.vx) / 5);
      pace += (speed - pace) * ease;
      flight += ((g.on ? 0 : 1) - flight) * ease;
      if (!grounded && g.on) land = 1;
      grounded = g.on;
      land *= Math.exp(-9 * dt);
      phase = (phase + dt * (1.4 + speed * 0.99)) % 1;
      const stride = Math.cos(phase * 2 * pi),
        breath = Math.sin(t * 3.2),
        rise = Math.tanh(g.vy * 0.24),
        mix = (a, b) => a + (b - a) * flight;
      const dip = 0.5 + 0.5 * Math.cos((phase - 0.185) * 4 * pi);
      root.position.set(g.x, g.y, 0);
      root.rotation.y +=
        ((g.face === 1 ? 0.39 : pi - 0.39) - root.rotation.y) * ease;
      body.position.y = mix(
        0.905 + 0.008 * breath + pace * (0.058 - 0.154 * dip) - 0.125 * land,
        0.91,
      );
      body.rotation.z =
        -0.18 * pace -
        0.19 * land +
        0.075 * flight * rise +
        (g.alley || g.paint
          ? (g.wall ? 0.27 : 0) + (g.kick || 0) * 1.25
          : g.stun > t
            ? 0.29
            : 0);
      body.rotation.y = 0.18 * stride * pace;
      head.rotation.y =
        -body.rotation.y * 0.8 + 0.058 * Math.sin(t * 2) + (g.fight ? 0.09 : 0);
      head.rotation.z =
        0.024 * breath + 0.11 * pace + 0.14 * flight * rise + 0.13 * land;
      pack.rotation.z = 0.055 * pace * Math.sin(phase * 4 * pi) + 0.12 * land;
      pack.position.y = 0.111 + 0.018 * breath + 0.038 * pace * (1 - dip);
      // Feet first, one knee folded, helmet upright and the free arm balancing.
      low += (Number(!!g.sliding) - low) * (1 - Math.exp(-dt * 32));
      if (low > 0.001) {
        body.position.y += (0.27 - body.position.y) * low;
        body.rotation.z += (0.95 - body.rotation.z) * low;
        head.rotation.z += (-0.63 - head.rotation.z) * low;
      }
      for (let i = 0; i < 2; i++) {
        const k = i ? 1 : -1,
          [l, f, b] = legs[i],
          [a, e, h] = arms[i],
          u = (phase + i * 0.5) % 1;
        // Plant the sole for the contact part of a stride. Solve the two leg
        // angles from the ankle target, lifting the heel on the return.
        const swing = Math.max(0, (u - 0.37) / 0.63),
          lift = Math.sin(pi * swing);
        const x =
          -0.045 +
          0.055 * k * (1 - pace) +
          pace *
            (u < 0.37
              ? 0.32 - (0.64 * u) / 0.37
              : -0.32 * Math.cos(pi * swing));
        const down =
          body.position.y -
          0.154 -
          0.146 -
          pace * lift * (0.26 + 0.13 * Math.cos(pi * swing));
        const knee = Math.acos(
          Math.max(
            -1,
            Math.min(
              1,
              (x * x + down * down - 0.326 ** 2 - 0.296 ** 2) /
                (2 * 0.326 * 0.296),
            ),
          ),
        );
        const thigh =
          Math.atan2(x, down) +
          Math.atan2(0.296 * Math.sin(knee), 0.326 + 0.296 * Math.cos(knee));
        l.rotation.x = -k * (0.112 - 0.084 * pace);
        b.rotation.y = -k * 0.14 * (1 - pace);
        l.rotation.z =
          mix(thigh, 0.34 + k * (1.04 + 0.11 * rise)) - body.rotation.z;
        f.rotation.z = mix(-knee, (i ? -0.59 : -0.41) - 0.26 * rise);
        b.rotation.z = mix(
          knee - thigh - pace * lift * (0.47 + 0.65 * Math.cos(pi * swing)),
          i ? 0.1 : -0.27,
        );
        a.rotation.z = mix(
          -0.26 + k * stride * pace * 0.93 + 0.046 * breath,
          -0.16 - k * 1.32 - 0.17 * rise,
        );
        a.rotation.x = -k * (0.147 + 0.31 * flight);
        e.rotation.z = mix(
          0.33 + 0.83 * pace + 0.23 * k * stride * pace,
          0.67 + 0.21 * k,
        );
        if(g.gliding){
          a.rotation.z=i?1.89:2.3;
          e.rotation.z=.41;
          l.rotation.z=i?-.86:-.38;
          f.rotation.z=-.69;
        }
        if ((g.alley || g.paint) && (g.wall || g.kick > 0)) {
          const push = Math.min(1, g.kick / 0.26);
          l.rotation.z = i ? 1.18 - 0.82 * push : 0.29;
          f.rotation.z = i ? -1.49 + 1.22 * push : -0.78;
          a.rotation.z = i ? 0.39 : 1.27;
          e.rotation.z = 0.41 + 0.32 * push;
        }
        if (g.pulseAge > 0) {
          const push = Math.sin((Math.PI * g.pulseAge) / 0.34);
          a.rotation.z += (1.45 - a.rotation.z) * push;
          e.rotation.z *= 1 - push;
          a.rotation.x -= k * 0.45 * push;
        }
        h.rotation.z = 0.09 * breath + 0.13 * pace * k * stride;
        e.rotation.x=0;
        if((g.circle || g.holdStage || g.spin || g.backstage || g.mirror || g.shower || g.valley || g.delivery || g.ridge || g.windOrgan) && g.pose>=0 && g.on && speed<.15){
          root.rotation.y=pi/2;
          body.rotation.y=0;
          head.rotation.y=0;
          a.rotation.z=e.rotation.z=0;
          a.rotation.x=-k*[2.35,1.22,1.84][g.pose];
          e.rotation.x=-k*[.98,-1.52,1.15][g.pose];
          if(g.pose===2 && i){l.rotation.z=.95;f.rotation.z=-1.3;}
        }
        if (low > 0.001) {
          for (const [joint, angle] of [
            [l, i ? 1.5 : 0.55],
            [f, i ? -1.86 : -0.14],
            [b, 0.54],
            [a, i ? -0.98 : 0.55],
            [e, i ? 0.28 : 0.41],
          ])
            joint.rotation.z += (angle - joint.rotation.z) * low;
        }
      }
    },
  };
}
