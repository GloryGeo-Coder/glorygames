/* A rooted trunk and two independently swaying fans of boughs. Each fan
   batches its bark and alpha-tested foliage separately so the cutouts can
   overlap in depth without sorting or one draw call per leaf cluster. */
export function avenue(s, scene) {
  const B = BABYLON,
    V = B.Vector3,
    { sin, cos, PI } = Math;
  const bark = new B.StandardMaterial("Fissured bark", scene);
  bark.diffuseTexture = new B.Texture("bark.webp", scene);
  bark.diffuseTexture.vScale = 2;
  bark.diffuseColor = new B.Color3(0.53, 0.51, 0.62);
  bark.specularColor = B.Color3.Black();
  const leaves = new B.StandardMaterial("Sunlit flower sprays", scene);
  leaves.diffuseTexture = new B.Texture("tree-crowns.webp", scene);
  leaves.diffuseTexture.hasAlpha = true;
  leaves.useAlphaFromDiffuseTexture = true;
  leaves.opacityTexture = leaves.diffuseTexture;
  leaves.transparencyMode = B.Material.MATERIAL_ALPHATEST;
  leaves.alphaCutOff = 0.39;
  leaves.backFaceCulling = false;
  leaves.specularColor = B.Color3.Black();
  leaves.emissiveColor = new B.Color3(0.055, 0.03, 0.065);

  function merge(parts, parent, material, name) {
    const m = B.Mesh.MergeMeshes(parts, true, true);
    m.name = name;
    m.parent = parent;
    m.material = material;
    m.isPickable = false;
  }
  function limb(parts, points, radii, sides = 7) {
    const path = B.Curve3.CreateCatmullRomSpline(
      points.map((p) => V.FromArray(p)),
      3,
      false,
    ).getPoints();
    parts.push(
      B.MeshBuilder.CreateTube(
        "Bough",
        {
          path,
          tessellation: sides,
          cap: B.Mesh.CAP_ALL,
          radiusFunction(i) {
            const k = Math.min(radii.length - 2, Math.floor(i / 3));
            return radii[k] + (radii[k + 1] - radii[k]) * (i / 3 - k);
          },
        },
        scene,
      ),
    );
  }
  return function plant(parent, x, z, height, variant, flowering, ground = 0) {
    // Independent seeds keep scenery variation stable when other props change.
    let seed = (Math.round(x * 107 + z * 229) + variant * 991) >>> 0;
    const rand = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const tree = s.joint(parent, x, ground, z),
      base = [],
      fans = [];
    tree.scaling.set(0.93 + 0.11 * rand(), height / 6.4, 0.94);
    const bend = (rand() - 0.5) * 0.62;
    s.shadow(tree, 0, 0.002, 0, 2.2, 1.1);
    limb(
      base,
      [
        [0, -0.09, 0],
        [-0.06, 0.32, 0.04],
        [bend, 0.99, 0.08],
        [bend * 0.68, 1.68, 0.01],
        [0, 2.23, 0],
        [0.03, 2.37, 0],
      ],
      [0.5, 0.31, 0.235, 0.224, 0.25, 0.09],
      12,
    );
    for (let i = 0; i < 7; i++) {
      const a = (i * 2 * PI) / 7,
        r = 0.54 + rand() * 0.42,
        dx = r * cos(a),
        dz = r * sin(a);
      limb(
        base,
        [
          [-0.04, 0.53, 0.03],
          [dx * 0.31, 0.19, dz * 0.31],
          [dx * 0.66, 0.045, dz * 0.58],
          [dx, -0.055, dz],
        ],
        [0.155, 0.14, 0.064, 0.008],
      );
    }
    merge(base, tree, bark, "Root flare and trunk");
    for (const side of [-1, 1]) {
      const fan = s.joint(tree, 0, 2.18, 0),
        wood = [],
        sprays = [];
      fans.push(fan);
      const lift = rand() * 0.45 - 0.18,
        reach = 0.89 + 0.16 * rand();
      // Atlas quadrants contain two flowering and two green sprays.
      // Crop the transparent margins and keep the UVs inside each tile.
      function spray(x, y, z, width, tile, angle, light) {
        const p = B.MeshBuilder.CreatePlane(
          "Spray",
          { width, height: width * 0.71 },
          scene,
        );
        p.position.set(x, y, z);
        p.rotation.set(0.12 + rand() * 0.28, (rand() - 0.5) * 0.92, angle);
        const uv = p.getVerticesData(B.VertexBuffer.UVKind),
          flip = rand() < 0.38;
        for (let j = 0; j < uv.length; j += 2) {
          uv[j] =
            ((tile % 2) + 0.012 + 0.976 * (flip ? 1 - uv[j] : uv[j])) * 0.5;
          uv[j + 1] = ((tile < 2 ? 1 : 0) + 0.11 + 0.74 * uv[j + 1]) * 0.5;
        }
        p.setVerticesData(B.VertexBuffer.UVKind, uv);
        const colors = [];
        for (let i = 0; i < 4; i++)
          colors.push(light, light, Math.min(1, light + 0.07), 1);
        p.setVerticesData(B.VertexBuffer.ColorKind, colors);
        sprays.push(p);
      }
      const elbow = [side * 0.68, 0.91 + lift * 0.45, side * 0.13];
      limb(
        wood,
        [
          [0, -0.09, 0],
          [side * 0.32, 0.29, 0],
          elbow,
          [side * 1.38, 1.24 + lift, 0.02],
          [side * 1.94, 1.94 + lift, -0.07],
        ],
        [0.19, 0.158, 0.129, 0.081, 0.021],
        10,
      );
      for (let n = 0; n < 5; n++) {
        const u = n / 4,
          xx = side * (0.18 + 2.4 * u) * reach,
          yy = 3.27 + lift - 1.13 * u * u + rand() * 0.37,
          zz = (n % 2 ? -0.65 : 0.49) + rand() * 0.32,
          fork = [xx * 0.76 + side * 0.16, yy - 0.66, zz * 0.65],
          start =
            n < 2
              ? [side * 0.32, 0.29, 0]
              : n === 4
                ? [side * 1.38, 1.24 + lift, 0.02]
                : elbow;
        limb(
          wood,
          [
            start,
            [
              (fork[0] + start[0]) * 0.5 + side * 0.24 * sin(n * 2 + variant),
              (fork[1] + start[1]) * 0.5 - 0.12,
              zz * 0.18,
            ],
            fork,
            [xx, yy + 0.09, zz],
          ],
          [0.096, 0.073, 0.038, 0.012],
        );
        for (const d of [-1, 1]) {
          const end = xx + d * (0.42 + rand() * 0.3),
            ey = yy - 0.23 + rand() * 0.45;
          limb(
            wood,
            [fork, [xx + d * 0.25, yy - 0.36, zz], [end, ey, zz + 0.09 * d]],
            [0.042, 0.025, 0.005],
            5,
          );
          spray(
            end,
            ey + 0.07,
            zz - 0.06,
            1.26 + rand() * 0.42,
            flowering ? (n + d === 3 ? 3 : 1) : 3,
            d * 0.17,
            0.73 + rand() * 0.22,
          );
        }
        if (n === 1 || n === 3) {
          const tip = xx + side * 0.46;
          limb(
            wood,
            [
              fork,
              [tip, yy - 0.55, zz * 0.65 - 0.28],
              [tip + side * 0.38, yy - 0.32, zz - 0.46],
            ],
            [0.047, 0.026, 0.007],
            5,
          );
          spray(
            tip,
            yy - 0.37,
            zz - 0.46,
            1.38,
            flowering ? 1 : 3,
            side * 0.28,
            0.68,
          );
        }
        spray(
          xx,
          yy + 0.13,
          zz + 0.22,
          2.27,
          flowering ? 0 : 2,
          side * (0.16 - 0.32 * u),
          0.65,
        );
        spray(
          xx,
          yy + 0.39,
          zz - 0.16,
          1.76 + rand() * 0.6,
          flowering ? 0 : 2,
          (rand() - 0.5) * 0.44,
          1,
        );
        spray(
          xx + side * 0.19,
          yy - 0.05,
          zz - 0.34,
          1.33,
          flowering ? 1 : 3,
          -side * 0.23,
          0.86,
        );
      }
      // Lower lateral boughs break the skyline and cast darker sprays beneath the crown.
      const low = 1.72 + lift + rand() * 0.27;
      limb(
        wood,
        [
          [side * 0.32, 0.29, 0],
          [side * 0.93, 0.62, -0.24],
          [side * 1.62, 0.83, -0.44],
          [side * 2.1, low - 0.36, -0.56],
          [side * 2.61, low, -0.69],
        ],
        [0.115, 0.093, 0.064, 0.036, 0.008],
      );
      spray(
        side * 2.45,
        low + 0.23,
        -0.67,
        2.41,
        flowering ? 0 : 2,
        side * 0.17,
        0.87,
      );
      spray(
        side * 2.75,
        low,
        -0.75,
        1.78,
        flowering ? 1 : 3,
        -side * 0.17,
        0.81,
      );
      spray(
        side * 1.55,
        low + 0.04,
        -0.73,
        1.67,
        flowering ? 1 : 3,
        side * 0.26,
        0.76,
      );
      merge(wood, fan, bark, "Forked limbs");
      merge(sprays, fan, leaves, "Layered canopy");
    }
    const phase = rand() * 2 * PI;
    return (t) => {
      const wind =
        0.016 * sin(0.98 * t + phase) + 0.007 * sin(1.77 * t + phase * 0.5);
      fans.forEach((f, i) => {
        f.rotation.z = wind + 0.007 * sin(t * 2.1 + i * 2 + phase);
        f.rotation.x = 0.009 * sin(0.84 * t + i + phase);
      });
    };
  };
}
