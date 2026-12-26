import { randomSource } from './kyoto-atlas';
import { Architecture, type Point } from './kyoto-geometry';
import { finish } from './okinawa-detail-atlas';

// Sections across the headland, from the exposed bluff to the hanging tip.
// Each tuple gives x, underside, crown, half-depth and distance toward shore.
const profile = [
  [-29, 5, 11, 1.4, -2],
  [-27, -3, 18, 7.3, -1],
  [-22, -4, 19.4, 10.2, 0],
  [-14, -3, 20.3, 11.1, 0],
  [-8, -4, 20, 10.4, 0.6],
  [-4, -3, 19.9, 9.2, 0.4],
  [-0.5, -2, 19.7, 8.4, 0],
  [1, -1, 19.3, 8.2, 0.45],
  [2.5, 4.9, 19.1, 7.7, 1],
  [3.6, 8.1, 19.2, 7.1, 1.1],
  [5.7, 10.7, 18.9, 6.4, 1],
  [8.5, 11.6, 18.4, 5.6, 1],
  [11.1, 11.3, 18.1, 5.3, 1.5],
  [13.2, 9.8, 17.4, 5.2, 1.9],
  [14.7, 6.1, 16.7, 4.9, 2.1],
  [15.25, 1.3, 16.2, 4.1, 2.3],
  [16.3, -1.1, 15.9, 3.7, 2.35],
  [18.4, -1.8, 14.9, 3.4, 2.4],
  [20.1, 2.3, 13.6, 2.8, 2.5],
  [21.5, 6.8, 11.7, 2.1, 2.5],
  [22, 8.7, 10.7, 0.42, 2.6],
];

function sectionAt(t: number) {
  const i = Math.min(Math.floor(t), profile.length - 2);
  return profile[i].map((v, j) => v + (profile[i + 1][j] - v) * (t - i));
}

const signedPow = (x: number, exponent: number) => Math.sign(x) * Math.abs(x) ** exponent;
const rings = 36;

function crossSection(t: number, rand: () => number) {
  const [x, lower, top, depth, offset] = sectionAt(t);
  const row: Point[] = [];
  for (let i = 0; i < rings; i++) {
    const angle = (i / rings - 0.25) * 2 * Math.PI;
    const h = signedPow(Math.sin(angle), 0.72);
    const y = lower + (top - lower) * (0.5 + h * 0.5);
    const z = depth * signedPow(Math.cos(angle), 0.46);
    const scale = Math.min(1, depth / 2.3);
    const rough = h > 0.91 ? 0.22 : 1;
    const stratum = 0.57 * Math.sin(y * 1.61 + x * 0.11) + 0.19 * Math.sin(4.61 * y);
    const rift = 0.74 * Math.sin(x * 0.81 + y * 0.4) + Math.cos(x * 2.12 - y * 0.13) * 0.58;
    const erosion = scale * (rough * (stratum + rift + (rand() - 0.5) * 0.86) - (y < 4 ? 0.61 : 0));
    row.push([
      x + (0.43 * Math.sin(z * 0.72 + x * 0.36) + 0.29 * Math.cos(y)) * scale,
      y + scale * rough * (0.45 * Math.sin(x * 1.76 + z) + 0.52 * (rand() - 0.5)),
      offset + z + Math.sign(z) * erosion,
    ]);
  }
  return row;
}

function boulder(m: Architecture, x: number, y: number, z: number, r: number, seed: number) {
  const rand = randomSource(seed);
  const ring = (height: number, scale: number) =>
    Array.from({ length: 7 }, (_, i): Point => {
      const a = (i / 7) * 2 * Math.PI;
      const radius = (0.73 + rand() * 0.49) * r * scale;
      return [x + Math.sin(a) * radius, y + (height + rand() * 0.19) * r, z + Math.cos(a) * radius * 0.76];
    });
  const base = ring(-0.68, 1.24),
    brow = ring(0.25, 0.86),
    tip = ring(0.43, 0.49);
  for (let i = 0; i < 7; i++) {
    const j = (i + 1) % 7;
    m.face(base[i], base[j], brow[j], brow[i], 0x69645c, finish.wetRock);
    m.face(brow[i], brow[j], tip[j], tip[i], 0xaaa897, finish.reef);
    m.face(tip[i], tip[j], [x, y + 0.65 * r, z], [x, y + 0.65 * r, z], 0xa19b8e, finish.reef);
  }
}

export function manzamo(m: Architecture) {
  const rand = randomSource(255023);
  const sections: Point[][] = [];
  for (let j = 0; j < profile.length - 1; j++) {
    const n = Math.max(3, Math.ceil((profile[j + 1][0] - profile[j][0]) * 2.3));
    for (let i = 0; i < n; i++) sections.push(crossSection(j + i / n, rand));
  }
  sections.push(crossSection(profile.length - 1, rand));
  for (let i = 0; i < sections.length - 1; i++) {
    for (let j = 0; j < rings; j++) {
      const next = (j + 1) % rings;
      const a = sections[i][j],
        b = sections[i + 1][j];
      const d = sections[i][next],
        c = sections[i + 1][next];
      const x = (a[0] + b[0]) * 0.5,
        y = (a[1] + d[1]) * 0.5;
      const edge = 3.5 + 1.3 * Math.cos(x * 0.6) + 0.83 * Math.sin(x * 2.4);
      const green = Math.abs(j + 0.5 - rings / 2) < edge && x < 12.6 && x > -27;
      const wet = y < 2.1 + Math.sin(x) * 0.6;
      const shade = y < 6 || (x > 1 && x < 15 && y < 13.2);
      const tile = green ? finish.grass : wet ? finish.wetRock : shade ? finish.reef : finish.limestone;
      const tint = green ? 0xa8c846 : wet ? 0x736f61 : shade ? 0x9c8e7b : 0xd3bfa7;
      const light = (shade ? 0.77 : 0.97) + 0.089 * Math.sin(y * 2.37 + x * 0.15) + rand() * 0.085;
      const u = (i % 8) / 8,
        v = (j % 6) / 6;
      m.face(a, b, c, d, tint, tile, light, u, u + 1 / 8, v, v + 1 / 6);
      if (green && j !== 18 && rand() < 0.61) {
        for (let k = 0; k < 3; k++) {
          const p = rand();
          const pos = a.map((value, h) => value + (b[h] - value) * p);
          const [px, py, pz] = pos;
          const top: Point = [px + 0.17, py + rand() * 0.26 + 0.18, pz + 0.073];
          m.face(
            [px - 0.18, py - 0.12, pz],
            [px + 0.158, py - 0.11, pz],
            top,
            top,
            k === 1 ? 0x799235 : 0x8da337,
          );
        }
      }
    }
  }
  for (const end of [0, sections.length - 1]) {
    const row = sections[end];
    const center = row[0].map((p, i) => (p + row[rings / 2][i]) * 0.5) as Point;
    for (let j = 0; j < rings; j++) {
      const a = row[j],
        b = row[(j + 1) % rings];
      m.face(end ? b : a, end ? a : b, center, center, 0xaaa08f, finish.reef);
    }
  }
  for (let i = 0; i < 29; i++) {
    const x = i < 21 ? rand() * 28 - 26 : 16.2 + rand() * 5.8;
    const z = x < 3 ? 7.5 + rand() * 4.6 : 3.1 + rand() * 3.7;
    boulder(m, x, -0.155, z, 0.48 + rand() * 2.416, i * 371 + 8);
  }
  for (let i = 0; i < 10; i++) {
    const x = -25 + i * 2.85;
    m.post(x, 17.55, -2.6, 0.074, 3.774, 0x736249, 5);
    if (i) m.rod([x - 2.85, 21.135, -2.6], [x, 21.135, -2.6], 0.042, 0x77634b, 4);
  }
}
