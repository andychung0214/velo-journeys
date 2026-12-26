import { randomSource } from './kyoto-atlas';
import { Architecture, type Point, sides } from './kyoto-geometry';
import { tile } from './okinawa-prop-atlas';

const tau = Math.PI * 2;

export function palm(m: Architecture, seed: number, reduced: boolean) {
  const random = randomSource(168912 + seed * 937);
  const h = 5.55 + random() * 3.62,
    angle = random() * tau;
  const sway = 0.42 + random() * 0.96;
  const trunk = (t: number): Point => [
    sway * (t * 0.63 + t * t * 0.37) * Math.cos(angle),
    h * t,
    sway * t * Math.sin(angle + t * 0.47),
  ];
  const steps = reduced ? 5 : 9;
  const base = (t: number) => 0.117 + 0.087 * (1 - t) + 0.087 * (1 - t) ** 9;
  for (let i = 0; i < steps; i++) {
    const t = i / steps,
      to = (i + 1) / steps;
    m.rod(
      trunk(i ? t - 0.007 : -0.019),
      trunk(to),
      base(t),
      0xfceede,
      reduced ? 6 : 10,
      base(to),
      tile.bark,
      false,
    );
  }
  const [cx, cy, cz] = trunk(1);
  m.post(cx, cy - 0.29, cz, 0.13, 0.66, 0x7b672f, 8, 0.24, tile.bark);
  const count = 22,
    cuts = reduced ? 4 : 7;
  for (let k = 0; k < count; k++) {
    const a = k * 2.4 + angle + random() * 0.41;
    const ux = Math.cos(a),
      uz = Math.sin(a);
    const tier = k / (count - 1),
      lift = 1.02 + tier * 3.26;
    const reach = (2.05 + random() * 1.21) * (1 - 0.65 * tier ** 4);
    const roll = random() - 0.5,
      bend = random() * 0.78 - 0.39;
    const drop = (2.58 + random() * 0.5) * (1 - tier * 0.22);
    const tint = [0xd1b379, 0xe2de94, 0xc3d97f, 0xe9f1b2, 0xf8f8d2, 0xd9f9b4, 0xb7d678, 0xecf995][
      Math.min(7, Math.floor(tier * 8))
    ];
    if (reduced && k % 3 === 1) continue;
    const blade = (t: number, side: number): Point => {
      const span = side * (0.48 + 0.19 * (1 - tier)) * (reduced ? 1.14 : 1);
      const radius = reach * t;
      const width = bend * t * t + span;
      return [
        cx + radius * ux - width * uz,
        cy + 0.13 + t * (lift - drop * t) + 0.17 * Math.sin(t * Math.PI) - Math.abs(span) * 0.5 + roll * span,
        cz + radius * uz + width * ux,
      ];
    };
    for (let i = 0; i < cuts; i++) {
      const t = i / cuts,
        to = (i + 1) / cuts;
      for (const side of sides) {
        const left = Math.min(side, 0),
          right = Math.max(0, side);
        m.face(
          blade(t, left),
          blade(t, right),
          blade(to, right),
          blade(to, left),
          tint,
          tile.frond,
          0.77 + t * 0.26,
          0.5 + left * 0.5,
          0.5 + right * 0.5,
          t,
          to,
        );
      }
    }
  }
  if (reduced) return;
  for (let j = 0; j < 8; j++) {
    const a = angle + (tau * j) / 8;
    const x = cx + 0.21 * Math.cos(a),
      z = cz + 0.21 * Math.sin(a);
    m.post(x, cy - 0.26 - random() * 0.17, z, 0.075, 0.22, j % 2 ? 0xa48235 : 0xb8ac44, 6, 0.133);
    m.rod([x, cy - 0.16, z], [cx, cy + 0.18, cz], 0.12, 0x826329, 5, 0.065, 0, false);
  }
}

// Four metres of hibiscus. Leaves are cutouts with a second, higher layer for each flower.
export function shrub(m: Architecture, seed: number, reduced: boolean) {
  const random = randomSource(62173 + seed * 915);
  for (let j = 0; j < 10; j++) {
    const x = -1.76 + j * 0.393,
      z = (random() - 0.5) * 0.31;
    const h = 0.53 + random() * 0.44;
    const rows = 7;
    if (!reduced) m.post(x, -0.04, z, 0.037, h * 0.73, 0x66513c, 4, 0.012);
    for (let k = 0; k < rows; k++) {
      const a = k * 2.4 + j * 0.84;
      const d = 0.29 + random() * 0.11;
      const cx = x + Math.cos(a) * 0.18,
        cz = z + Math.sin(a) * 0.18;
      const dx = Math.cos(a) * d,
        dz = Math.sin(a) * d;
      const high = h * (0.65 + random() * 0.52);
      if (reduced && k % 2 === 1) continue;
      const base = k % 2 === 0 ? -0.12 : high * 0.17;
      const topX = cx - 0.25 * Math.sin(a),
        topZ = cz + 0.25 * Math.cos(a);
      m.face(
        [cx - dx, base, cz - dz],
        [cx + dx, base, cz + dz],
        [topX + dx, high, topZ + dz],
        [topX - dx, high, topZ - dz],
        k % 2 ? 0xe1eab3 : 0xffffff,
        tile.leaves,
      );
    }
    const blooms = randomSource(3782 + 509 * j + seed * 4763);
    for (let k = 0; k < (reduced ? 2 : 5); k++) {
      const a = k * 2.4 + j * 0.87;
      const px = x + 0.31 * Math.cos(a),
        pz = z + 0.36 * Math.sin(a),
        py = h * (0.47 + blooms() * 0.42);
      const size = 0.139 + blooms() * 0.11;
      const color = [0xff422c, 0xff633e, 0xff5979, 0xffedb4, 0xff375a][Math.abs(Math.floor(seed + j)) % 5];
      m.panel(px, py, pz, size, size, color, tile.hibiscus, Math.PI * 0.5 - a);
    }
  }
}

// Irregular, layered bands of wave-cut limestone and tree-covered high ground.
export function island(m: Architecture, seed: number, reduced: boolean) {
  const rand = randomSource(59297 + seed * 8734);
  const phase = rand() * tau;
  const count = 48;
  const ridge: Point[][] = [];
  const height = 13.2 + rand() * 3.1;
  for (let i = 0; i < count; i++) {
    const angle = (tau * i) / count;
    const rock = 1 + 0.07 * Math.sin(5 * angle + phase) + 0.041 * Math.cos(9 * angle) + rand() * 0.08;
    const x = 47 * rock * Math.cos(angle),
      z = 27 * rock * Math.sin(angle);
    const y = height * (0.27 + 0.12 * Math.sin(angle * 2 + phase) + 0.08 * Math.sin(angle * 5) + rand() * 0.14);
    const ramp = 0.64 + rand() * 0.2;
    ridge.push([
      [x * 1.055, -1.4, z * 1.055],
      [x * 1.002, 0.25 + rand() * 0.66, z * 1.002],
      [x * 0.947, y * 0.48, z * 0.947],
      [x * 0.928, y, z * 0.928],
      [x * 0.9, y + 1.24, z * 0.9],
      [x * ramp, y * 0.82 + height * 0.37, z * ramp],
      [x * 0.39, y * 0.37 + height * 0.69, z * 0.39],
      [x * 0.09, height, z * 0.09],
      [0, height * 0.97, 0],
    ]);
  }
  for (let i = 0; i < count; i++) {
    const a = ridge[i],
      b = ridge[(i + 1) % count];
    for (let j = 0; j < a.length - 1; j++) {
      const tileId = j === 0 ? 0 : j < 3 ? tile.karst : tile.canopy;
      const tint = [0xffedd4, 0xcabdaa, 0xd4d0c3, 0x9ec48f, 0xd4dfa6, 0xd2e593, 0xe3e3b5, 0xbdd27d][j];
      m.face(b[j], a[j], a[j + 1], b[j + 1], tint, tileId, 0.81 + rand() * 0.28);
    }
    // Separate seeds keep rocks, treetops and trunks anchored when detail changes.
    const shape = randomSource(1453 + seed * 307 + i * 77);
    for (let j = 3; j < 7; j++) {
      if (reduced && j === 4) continue;
      const [x, y, z] = a[j];
      const w = 5.5 + shape() * 3.93,
        h = 3.23 + shape() * 3.78;
      m.panel(x, y + 0.4, z, w, h, j % 2 ? 0xb8d497 : 0xcef298, tile.leaves, shape() * tau);
      if (!reduced)
        m.panel(x + 0.3, y + 0.51, z + 0.26, w * 0.86, h, 0xd7e5b5, tile.leaves, shape() * tau + 1.57);
    }
    if (i % 5 === 1) {
      const [x, y, z] = a[5];
      const crown: Point = [x - 0.8 + shape() * 1.6, y + 3.61 + shape() * 2.38, z + shape()];
      m.rod([x, y - 1, z], crown, 0.196, 0x7d694a, 4, 0.099, 0, false);
      for (let j = 0; j < 10; j++) {
        const t = j * 2.4;
        const dx = Math.cos(t),
          dz = Math.sin(t);
        const h = shape() * 2 - 0.72;
        const end: Point = [crown[0] + dx * 2.66, crown[1] + h, crown[2] + dz * 2.66];
        m.face(
          [crown[0] + dz * 0.45, crown[1], crown[2] - dx * 0.45],
          [crown[0] - dz * 0.45, crown[1], crown[2] + dx * 0.45],
          [end[0] - 0.57 * dz, end[1], end[2] + 0.57 * dx],
          [end[0] + 0.57 * dz, end[1], end[2] - 0.57 * dx],
          0xb8d491,
          tile.frond,
        );
      }
    }
    if (i % 2 || i % 5 === 0) {
      const [x, , z] = a[0];
      const radius = 1.41 + shape() * 4.3;
      const high = 0.56 + shape() * 3.86;
      const top: Point = [x - radius * 0.2, high, z + radius * 0.17];
      const rim = (angle: number): Point => [x + radius * Math.sin(angle), -1, z + radius * Math.cos(angle)];
      for (let j = 0; j < 6; j++) {
        const v = rim((tau * j) / 6),
          w = rim((tau * (j + 1)) / 6);
        const u: Point = [v[0] * 0.55 + top[0] * 0.45, high * 0.61, v[2] * 0.55 + top[2] * 0.45];
        const t: Point = [w[0] * 0.55 + top[0] * 0.45, high * 0.61, w[2] * 0.55 + top[2] * 0.45];
        m.face(v, w, t, u, 0xc8beae, tile.karst);
        m.face(u, t, top, top, 0xcecabf, tile.karst);
      }
    }
  }
}

export function lamp(m: Architecture) {
  const pole = 0x9ea6a8;
  m.post(0, -0.06, 0, 0.246, 0.21, 0xaba897, 8, 0.212, tile.stucco);
  m.post(0, 0.12, 0, 0.148, 1.2, 0x858e8d, 8, 0.126);
  m.post(0, 1.27, 0, 0.104, 5.54, pole, 8, 0.077);
  for (let i = 0; i < 3; i++) m.post(0, 0.33 + 0.235 * i, 0, 0.152, 0.098, i % 2 ? 0x1e2a31 : 0xffb526, 8);
  const curve: Point[] = [
    [0, 6.76, 0],
    [0, 7.08, 0.08],
    [0, 7.28, 0.28],
    [0, 7.44, 0.53],
    [0, 7.56, 1.73],
  ];
  for (let i = 1; i < curve.length; i++) m.rod(curve[i - 1], curve[i], 0.077, pole, 6, 0.077, 0, false);
  m.rod([0, 6.48, 0], [0, 7.47, 1.07], 0.027, 0x818a92, 5, 0.028, 0, false);
  m.box(0, 7.56, 1.99, 0.35, 0.131, 0.82, 0x62767b);
  m.box(0, 7.477, 2.03, 0.308, 0.043, 0.64, 0xfff5da);
  m.box(0, 7.65, 1.91, 0.26, 0.076, 0.53, 0xa8b8b5);
}
