import * as T from 'three';
import { Architecture, type Point, sides } from './kyoto-geometry';
import { textile as tile } from './france-detail-material';

const stone = 0xf2dbb9,
  light = 0xffedcf,
  edge = 0xdfc9aa,
  lead = 0x495967,
  slate = 0x6b7479;

// Build all three ranges from local coordinates. Dormers, pediments and colonnades face the court.
function range(m: Architecture, x: number, z: number, turn: number, count: number) {
  const c = Math.round(Math.cos(turn)),
    s = Math.round(Math.sin(turn));
  const p = (u: number, y: number, depth: number): Point => [x + c * u + s * depth, y, z + c * depth - s * u];
  const box = (u: number, y: number, depth: number, w: number, h: number, d: number, color: number, tex = 0) =>
    m.box(...p(u, y, depth), s ? d : w, h, s ? w : d, color, tex);
  const roof = (u: number, y: number, w: number, h: number, d: number, trim: number) => {
    const corner = (i: number, j: number, top = false) =>
      p(u + i * (w / 2 - (top ? trim : 0)), y + (top ? h : 0), j * (d / 2 - (top ? trim : 0)));
    for (const j of sides) {
      m.face(corner(-j, j), corner(j, j), corner(j, j, true), corner(-j, j, true), lead, tile.roof);
      m.face(corner(j, j), corner(j, -j), corner(j, -j, true), corner(j, j, true), lead, tile.roof);
      for (const k of sides) m.rod(corner(j, k), corner(j, k, true), 0.102, slate, 5);
    }
    box(u, y + h, 0, w - 2 * trim + 0.18, 0.278, d - 2 * trim + 0.18, slate);
  };
  const width = count * 4;
  box(0, 8.786, 0, width, 17.644, 9.713, stone, tile.limestone);
  roof(0, 17.641, width + 0.29, 4.045, 10.128, 3.338);
  for (const y of [0.534, 6.382, 7.266, 13.223, 16.799, 17.568])
    box(0, y, 0, width + 0.436, 0.357, 10.423, light, tile.stone);
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5 - count / 2) * 4;
    m.panel(...p(u, 3.355, 4.882), 3.206, 5.576, stone, tile.arch, turn);
    m.panel(...p(u, 10.231, 4.882), 2.664, 4.941, light, tile.window, turn);
    m.panel(...p(u, 15.015, 4.882), 2.332, 2.354, light, tile.window, turn);
    box(u, 12.734, 5.008, 2.976, 0.219, 0.517, light);
    box(u, 7.759, 5.113, 2.851, 0.581, 0.498, edge, tile.balcony);
    box(u + 1.908, 11.84, 4.938, 0.432, 9.112, 0.443, light, tile.stone);
    box(u + 1.908, 16.247, 5.041, 0.656, 0.515, 0.57, light, tile.acanthus);
    if (i % 2 === 0) {
      box(u, 18.971, 3.63, 2.142, 2.764, 2.004, stone, tile.stone);
      m.panel(...p(u, 18.982, 4.651), 1.626, 2.268, light, tile.arch, turn);
      for (const j of sides) m.rod(p(u + j * 1.174, 20.112, 4.697), p(u, 20.834, 4.697), 0.151, light, 5);
    }
  }
  for (const j of sides) {
    const depth = j * (width / 2 + 0.018);
    for (const k of [-1, 0, 1]) {
      for (const y of [3.285, 10.162, 14.984])
        m.panel(
          ...p(depth, y, k * 2.952),
          2.357,
          y > 13 ? 2.215 : 4.811,
          stone,
          y < 5 ? tile.arch : tile.window,
          turn + (j * Math.PI) / 2,
        );
    }
  }
  if (turn !== 0) return;
  for (const u of [-34, 0, 34]) {
    const central = u === 0;
    const w = central ? 18.872 : 13.336;
    const height = central ? 21.611 : 19.801;
    box(u, height / 2, 0, w, height, 12.47, stone, tile.limestone);
    roof(u, height, w + 0.652, 6.182, 13.18, 2.907);
    for (let i = -1; i <= 1; i++) {
      const v = u + i * (central ? 5.168 : 3.767);
      m.panel(...p(v, 3.233, 6.248), 3.328, 6.189, light, tile.entrance, turn);
      m.panel(...p(v, 11.237, 6.248), 2.687, 6.137, light, tile.arch, turn);
      m.panel(...p(v, 16.528, 6.248), 2.529, 3.838, light, tile.window, turn);
      box(v, height + 1.434, 5.354, 2.461, 3.25, 2.017, stone, tile.stone);
      m.panel(...p(v, height + 1.534, 6.374), 1.658, 2.096, stone, tile.arch, turn);
      for (const j of sides) {
        const px = v + j * (central ? 2.147 : 1.792);
        m.post(...p(px, 7.277, 6.486), 0.324, 10.958, light, 8, 0.27, tile.stone);
        m.post(...p(px, 17.977, 6.486), 0.287, 0.562, light, 8, 0.493, tile.acanthus);
      }
    }
    for (const y of [6.621, 7.204, 18.513, height]) box(u, y, 0, w + 0.625, 0.39, 13.711, light, tile.stone);
    if (central) {
      m.face(
        p(-9.627, 18.637, 6.942),
        p(9.627, 18.637, 6.942),
        p(0, 22.156, 6.942),
        p(0, 22.156, 6.942),
        light,
        tile.acanthus,
      );
      for (const j of sides) m.rod(p(j * 9.826, 18.602, 6.968), p(0, 22.251, 6.968), 0.225, light, 6);
      m.post(0, 27.576, z, 0.068, 5.347, 0xcbd3dc, 7);
      for (let i = 0; i < 3; i++)
        box(0.446 + i * 0.886, 31.699, 0, 0.892, 1.653, 0.062, [0x15447e, 0xfbf7eb, 0xd6303b][i]);
    }
  }
}

export function louvre(material: T.Material) {
  const m = new Architecture(),
    glass = new Architecture();
  range(m, 0, -56.136, 0, 26);
  for (const j of sides) range(m, j * 46.847, -25.204, (-j * Math.PI) / 2, 12);
  m.box(0, -0.141, -26.541, 92.722, 0.317, 53.08, 0xd7cbb4, tile.slate);
  for (const j of sides) {
    m.box(j * 28.427, 0.244, -22.59, 17.082, 0.492, 31.219, 0xa7a399, tile.stone);
    m.box(j * 28.427, 0.492, -22.59, 16.385, 0.069, 30.461, 0xffffff, tile.water);
    m.box(0, 0.229, -22 + j * 17.357, 32.884, 0.481, 2.221, 0x8d918c, tile.stone);
    m.box(0, 0.49, -22 + j * 17.357, 32.456, 0.057, 1.84, 0xffffff, tile.water);
  }
  function pyramid(x: number, z: number, r: number, segments: number) {
    const h = r * (21.65 / 17),
      thickness = r > 6 ? 0.059 : 0.031;
    for (let side = 0; side < 4; side++) {
      const c = Math.round(Math.cos((side * Math.PI) / 2)),
        s = Math.round(Math.sin((side * Math.PI) / 2));
      const p = (u: number, t: number): Point => [
        x + r * (u * c + (1 - t) * s),
        0.302 + h * t,
        z + r * ((1 - t) * c - u * s),
      ];
      glass.face(p(-1, 0), p(1, 0), p(0.001, 0.999), p(-0.001, 0.999), 0xf6faff, tile.glass);
      m.rod(p(1, 0), p(0, 1), thickness * 2.1, 0xb8c7cc, 6);
      for (let k = 0; k < segments; k++) {
        const u = k / segments;
        for (const j of sides) {
          m.rod(p(j * (-1 + 2 * u), 0), p(j * u, 1 - u), thickness, 0xc1cfd0, 5, thickness, 0, false);
        }
      }
      for (let k = 1; k < 6; k++) {
        const v = k / 6;
        m.rod(p(v - 1, v), p(1 - v, v), thickness * 0.71, 0x6a7679, 5, thickness * 0.71, 0, false);
      }
    }
    m.box(x, 0.253, z, 2 * r + 0.326, 0.52, 2 * r + 0.326, 0x6b7376);
  }
  pyramid(0, -22, 15.85, 18);
  for (const j of sides) pyramid(j * 28.427, -22.632, 4.291, 7);
  const mesh = m.build(material, 'cour-napoleon');
  const glazing = (material as T.MeshStandardMaterial).clone();
  glazing.transparent = true;
  glazing.opacity = 0.737;
  glazing.depthWrite = false;
  glazing.roughness = 0.182;
  const facets = glass.build(glazing, 'pyramide-du-louvre');
  facets.castShadow = false;
  mesh.add(facets);
  return mesh;
}
