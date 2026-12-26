import { Architecture, type Point, sides } from './kyoto-geometry';
import { finish, tau } from './iceland-detail-stone';

const warm = 0xe4e1d9,
  chalk = 0xf7f5ed,
  slate = 0x484f55,
  steel = 0x849096,
  bronze = 0x6b4633;
function clock(m: Architecture, dir: number) {
  const pt = (u: number, v: number, d: number): Point => [
    u * Math.cos(dir) + d * Math.sin(dir),
    36.74 + v,
    -5.36 + d * Math.cos(dir) - u * Math.sin(dir),
  ];
  m.rod(pt(0, 0, 3.67), pt(0, 0, 3.82), 1.49, slate, 32);
  m.rod(pt(0, 0, 3.82), pt(0, 0, 3.85), 1.386, chalk, 32);
  for (let k = 0; k < 12; k++) {
    const a = (tau * k) / 12;
    m.rod(
      pt(Math.cos(a) * 1.12, Math.sin(a) * 1.12, 3.88),
      pt(Math.cos(a) * 1.32, Math.sin(a) * 1.32, 3.88),
      0.044,
      slate,
      4,
    );
  }
  m.rod(pt(0, 0, 3.9), pt(0.218, 1.124, 3.9), 0.059, slate, 5);
  m.rod(pt(0, 0, 3.92), pt(-0.71, 0.333, 3.92), 0.071, slate, 5);
}
function lancet(m: Architecture, x: number, base: number, z: number, w: number, h: number) {
  const half = w * 0.5;
  const shoulder = base + h - w * 0.87;
  m.panel(x, (base + shoulder) * 0.5, z, w, shoulder - base, 0x253c48, finish.glass);
  for (const side of sides) {
    let prev: Point = [x + side * half, shoulder, z];
    m.rod([x + side * half, base, z], prev, 0.059, steel, 5);
    for (let n = 1; n <= 6; n++) {
      const t = n / 6;
      const top: Point = [x + side * half * (1 - t * t), shoulder + t * w * 0.87, z];
      const center: Point = [x, shoulder - 0.008, z];
      m.face(prev, top, center, center, 0x1d343d);
      m.rod(prev, top, 0.063, steel, 4, 0.066, 0, false);
      prev = top;
    }
  }
}
export function hallgrimskirkja(m: Architecture) {
  // Long narrow nave with steep zinc roofing, terminating in the tall west front.
  m.box(0, 6.72, -21.48, 13.41, 13.45, 34.65, warm, finish.wall);
  for (const side of sides) {
    const near: Point = [side * 7.14, 13.35, -5.24],
      far: Point = [side * 7.14, 13.35, -39.04];
    m.face(near, far, [0, 20.13, -39.04], [0, 20.13, -5.24], steel, finish.zinc);
    m.face(
      [side * 6.72, 13.34, -38.82],
      [0, 13.34, -38.82],
      [0, 20.13, -38.82],
      [0, 20.13, -38.82],
      warm,
      finish.wall,
    );
    for (let j = 0; j < 10; j++) {
      const z = -12.7 - 2.675 * j;
      m.box(side * 6.77, 6.84, z, 0.37, 13.8, 0.53, chalk, finish.wall);
      m.panel(side * 6.728, 8.59, z + 1.267, 1.31, 8.42, 0x688593, finish.glass, (side * Math.PI) / 2);
      m.box(side * 7.16, 3.29, z, 0.57, 6.58, 0.52, 0xc7c8c6, finish.wall);
    }
    // Fluted facade: each column follows the sweep of the wing, with its own cap and reveal.
    for (let j = 0; j < 26; j++) {
      const t = j / 25;
      const x = side * (3.71 + t * 14.84),
        z = -2.6 - 5.18 * t ** 1.45;
      const h = 6.48 + 26.84 * (1 - t) ** 3.12 + 1.73 * (1 - t);
      m.box(x, h * 0.5 - 0.06, z - 2.68, 0.646, h, 5.46, 0xb2b7b7, finish.wall);
      m.post(x, -0.08, z, 0.374, h, j % 3 ? 0xe6e5e2 : 0xdddcd6, 6, 0.374, finish.wall);
      m.post(x, h - 0.12, z, 0.377, 0.103, 0xb2b9bc, 6, 0.344);
      m.box(x, 1.669, z + 0.084, 0.32, 2.844, 0.591, 0xe6e1da, finish.wall);
      if (j > 16) m.panel(x, 1.76, z + 0.386, 0.18, 1.913, slate, finish.glass);
    }
    m.box(side * 10.52, 3.014, -11.39, 15.35, 6.11, 6.816, 0xe0dfd8, finish.wall);
    for (let j = 0; j < 7; j++)
      m.panel(side * 18.212, 3.36, -8.76 - j * 0.83, 0.45, 3.18, slate, finish.glass, (side * Math.PI) / 2);
  }
  m.box(0, 20.63, -5.36, 7.45, 41.31, 7.45, warm, finish.wall);
  for (const side of sides) {
    for (let j = 0; j < 3; j++) {
      m.box(
        side * (3.654 - 0.151 * j),
        18.16 - j * 0.49,
        -1.674,
        0.138,
        36.34 - j * 0.98,
        0.215 + j * 0.192,
        chalk,
        finish.wall,
      );
    }
    m.box(side * 3.655, 19.04, -8.999, 0.279, 38.08, 0.273, chalk);
    m.panel(side * 3.745, 24.46, -5.42, 1.08, 15.12, 0x525e64, finish.glass, (side * Math.PI) / 2);
  }
  for (let i = 0; i < 6; i++)
    m.box(0, 0.051 + i * 0.079, -1.5 - i * 0.115, 6.58 - i * 0.18, 0.111, 2.97 - i * 0.23, 0x979c9b);
  lancet(m, 0, 0.494, -1.603, 4.006, 13.81);
  for (const side of sides) {
    m.box(side * 0.842, 2.73, -1.493, 1.652, 4.548, 0.194, bronze, finish.zinc);
    m.box(side * 0.264, 2.492, -1.36, 0.061, 1.12, 0.14, 0xc0924c);
    m.box(side * 1.622, 6.414, -1.51, 0.173, 12.15, 0.27, chalk);
    m.box(side * 0.984, 8.999, -1.507, 0.092, 8.472, 0.186, warm);
    m.box(side * 2.32, 8.72, -1.551, 0.084, 16.744, 0.352, chalk);
  }
  m.box(0, 5.076, -1.445, 3.73, 0.207, 0.342, 0x9c8d74);
  m.box(0, 9.82, -1.455, 0.134, 9.175, 0.188, steel);
  for (let i = 0; i < 6; i++) m.box(0, 6.2 + i * 1.021, -1.51, 3.37, 0.043, 0.173, 0xa2a9a7);
  for (let j = -1; j <= 1; j++) lancet(m, j * 1.536, 17.51, -1.599, 1.105, 16.452 - Math.abs(j) * 0.75);
  for (let i = 0; i < 4; i++) clock(m, (i * Math.PI) / 2);
  for (let j = -2; j <= 2; j++) {
    const h = 4.48 - Math.abs(j) * 0.27;
    m.box(j * 1.316, 38.23 + h * 0.5, -5.36, 1.34, h, 6.98, warm, finish.wall);
    lancet(m, j * 1.316, 38.674, -1.497, 0.867, h - 0.72);
  }
  for (const side of sides)
    for (let j = -1; j <= 1; j++)
      m.panel(side * 3.753, 40.116, -5.36 + j * 1.485, 0.958, 2.017, slate, finish.glass, (side * Math.PI) / 2);
  const tip: Point = [0, 47.885, -5.36];
  for (let j = 0; j < 4; j++) {
    const p = (i: number): Point => [
      3.601 * (i === 0 || i === 3 ? 1 : -1),
      42.334,
      -5.36 + 3.581 * (i < 2 ? 1 : -1),
    ];
    m.face(p(j), p((j + 1) % 4), tip, tip, 0x6f8188, finish.zinc);
    m.rod(p(j), tip, 0.056, 0xc6cecd, 5);
  }
  m.post(0, 47.695, -5.36, 0.072, 2.305, slate, 6);
  m.box(0, 49.3, -5.36, 1.144, 0.112, 0.126, slate);
}
