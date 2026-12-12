import {streetGardens} from "./umlazi-street.mjs";
import {avenue} from "./trees.mjs";
const {PI,sin}=Math;
const gold=0xffba1c,ink=0x142442,ivory=0xfff5cb,red=0xff502b,cyan=0x23dcd4,blue=0x1659ac,plum=0x7025ac,pink=0xe7296f;
export function hillside(D,scene,root,s,motion,count=32){
  const plant=avenue(s,scene);
  const gardens=streetGardens(D,scene,root);
  // The view opens as the route climbs above the roofs.
  for (let i = 0; i < count; i++) {
    const x = i * 4.7 - 15,
      y = -4.5 + 0.054 * x + 1.4 * sin(i * 0.57),
      z = 10.8 + 1.2 * sin(i);
    gardens.house(x,y,z,i,4.7,true);
    if (i % 2 === 0) {
      const sway = plant(root, x + 2, z - 2, 6.3 + sin(i), i, i % 4 === 0, y);
      motion.push((g, t) => sway(t));
    }
  }
  const swayGrass=gardens.finish();
  motion.push((g,t)=>swayGrass(t,g.gliding?.82:.38));
}
// Paired, articulated fabric panels. The taper, camber and stitched colour bands
// are in the geometry so the cloth stays legible when the fins turn edge-on.
export function sail(D, scene, J, parent, side, span, depth, player) {
  let pivot = parent;
  const joints = [],
    n = 12;
  const material = new D.StandardMaterial("Woven sail", scene);
  material.backFaceCulling = false;
  material.twoSidedLighting = true;
  material.specularColor = new D.Color3(0.16, 0.18, 0.23);
  material.emissiveColor = new D.Color3(0.065, 0.05, 0.08);
  for (let k = 0; k < n; k++) {
    const o = J(pivot, k ? (side * span) / n : 0, 0, 0);
    joints.push(o);
    pivot = o;
    const pos = [],
      idx = [],
      colors = [],
      normals = [];
    function vertex(u, v, c) {
      const t = (k + u) / n,
        cut = Math.pow(1 - t, 0.59);
      pos.push(
        (side * u * span) / n,
        depth * (0.14 * sin(v * PI) * cut + 0.07 * t),
        depth * ((v - 0.39) * cut + 0.32 * t * t),
      );
      colors.push((c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255, 1);
    }
    for (let r = 0; r < 18; r++) {
      const zig = Math.abs((k % 6) - 3),
        c =
          r === 0 || r === 17
            ? gold
            : r === 1 || r === 16
              ? ink
              : r === 4 + zig
                ? ivory
                : r === 5 + zig
                  ? ink
                  : r < 5 + zig
                    ? player
                      ? red
                      : cyan
                    : r === 12 - zig
                      ? gold
                      : r < 14
                        ? player
                          ? blue
                          : plum
                        : pink;
      const j = pos.length / 3;
      vertex(0, r / 18, c);
      vertex(1, r / 18, c);
      vertex(1, (r + 1) / 18, c);
      vertex(0, (r + 1) / 18, c);
      idx.push(j, j + 2, j + 1, j, j + 3, j + 2);
    }
    D.VertexData.ComputeNormals(pos, idx, normals);
    const mesh = new D.Mesh("Stitched panel", scene),
      v = new D.VertexData();
    v.positions = pos;
    v.indices = idx;
    v.normals = normals;
    v.colors = colors;
    v.applyToMesh(mesh);
    mesh.material = material;
    mesh.parent = o;
    mesh.isPickable = false;
  }
  return (t, up) =>
    joints.forEach((o, k) => {
      o.rotation.z =
        side *
        ((k === 0 ? (player ? 0.16 : up ? 0.25 : -0.31) : 0) +
          (player ? 0.009 : 0.029) * sin(t * 3 - k * 0.37) +
          (player ? -0.019 : up ? 0.024 : -0.014));
    });
}

export function wovenTrim(s,cloth){
  const edge=s.joint(cloth);
  for(const side of [-1,1]){
    for(let i=0;i<7;i++){
      const u=i/7;
      s.gem(edge,i%2?ivory:gold,side*(.19+1.6*u),.1,-.63+.68*u,.23,.09,.24);
      s.box(edge,i%2?plum:ink,side*(.19+1.6*u),.11,-.63+.68*u,.09,.1,.12,.28*side);
    }
    for(let n=0;n<3;n++)s.tube(edge,n===1?gold:ivory,side*(1.66+n*.055),-.1,.34+n*.05,.038,.49,.038,side*.31);
  }
  return edge;
}
