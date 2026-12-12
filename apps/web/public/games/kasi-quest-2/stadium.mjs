import { jacarandas } from "./street.mjs";
export function stadium(s, root, block, sign, ticks, treePositions = [-5, 14, 29, 47, 59, 76, 88, 113, 123]) {
  const { box: b, ball: B, tube: T, panel } = s,
    tree = jacarandas(s, root, ticks),
    navy = 0x142641,
    teal = 0x008776,
    gold = 0xffbc26,
    white = 0xfff2cf;
  // Continuous turf bank and retaining wall below the raised touchline.
  b(root, 0x314535, 60, -12, 15, 178, 22.86, 24);
  for (let j = -5; j < 35; j++) {
    panel(root, "garden.webp", 4 * j, -1.22, 2.96, 4, 1.8);
    panel(root, "brick.webp", 4 * j, -3.4, 2.98, 4, 5.6);
  }
  for (let i = -6; i < 47; i++) {
    b(root, i % 2 ? 0x489446 : 0x57a948, i * 3, -0.57, 16, 3, 0.5, 26);
  }
  for (const z of [4, 26]) b(root, white, 60, -0.307, z, 150, 0.018, 0.11);
  for (const x of [0, 30, 60, 90, 120])
    b(root, white, x, -0.306, 15, 0.1, 0.018, 22);
  for (let x = -9; x < 139; x += 12) {
    const o = block(x, 21);
    for (let j = 0; j < 4; j++) {
      b(o, j % 2 ? 0xef8c23 : gold, 0, j * 0.34 - 0.43, j, 11.95, 0.96, 1);
      b(o, teal, 0, j * 0.34 + 0.08, j, 11.95, 0.09, 0.96);
    }
    b(o, navy, 0, 0.13, -0.56, 12, 0.62, 0.12);
    sign(o, "M A M E L O D I", 0, 0.15, -0.64, 4, 0.49);
    if (x % 24 === 3) {
      T(o, navy, 4, 4, 3, 0.18, 9, 0.18);
      b(o, navy, 4, 8.6, 3, 2.55, 1, 0.18);
      for (let j = 0; j < 12; j++)
        B(
          o,
          white,
          3 + (j % 6) * 0.4,
          8.4 + Math.floor(j / 6) * 0.42,
          2.87,
          0.31,
          0.31,
          0.15,
        );
    }
  }
  for (const x of treePositions) tree(x, 5.4, 8, 1);
}
