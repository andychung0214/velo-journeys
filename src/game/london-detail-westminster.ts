import { Architecture, type Point, sides } from './kyoto-geometry';
import { tile } from './london-detail-material';

const cream = 0xffe0a2,
  stone = 0xd9ad76,
  ochre = 0xbb8250;
const slate = 0x445464,
  brass = 0xeeb549,
  chalk = 0xfff7ea;
const tau = Math.PI * 2;

/** A four-sided hipped roof, with continuous hips and a rectangular ridge. */
export function hip(
  m: Architecture,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  topW: number,
  topD: number,
  color: number,
  edge: number,
) {
  const corner = (sx: number, sz: number, top: boolean): Point => [
    x + (sx * (top ? topW : w)) / 2,
    y + (top ? h : 0),
    z + (sz * (top ? topD : d)) / 2,
  ];
  for (const j of sides) {
    m.face(
      corner(-j, j, false),
      corner(j, j, false),
      corner(j, j, true),
      corner(-j, j, true),
      color,
      tile.roof,
    );
    m.face(
      corner(j, j, false),
      corner(j, -j, false),
      corner(j, -j, true),
      corner(j, j, true),
      color,
      tile.roof,
    );
    for (const k of sides) m.rod(corner(j, k, false), corner(j, k, true), 0.073, edge, 5, 0.046, 0, false);
  }
  m.face(corner(-1, 1, true), corner(1, 1, true), corner(1, -1, true), corner(-1, -1, true), edge);
}

/** Cast stone pinnacles shared between the palace and the neo-Gothic towers. */
export function spire(
  m: Architecture,
  x: number,
  y: number,
  z: number,
  h: number,
  r: number,
  tint: number,
  roof: number,
  gilt: number,
) {
  m.post(x, y, z, r, h * 0.326, tint, 6);
  m.post(x, y + h * 0.312, z, r * 1.232, h * 0.074, tint, 6);
  m.post(x, y + h * 0.382, z, r * 1.136, h * 0.551, roof, 6, r * 0.098);
  m.post(x, y + h * 0.912, z, r * 0.251, h * 0.088, gilt, 5, r * 0.069);
}

function palace(m: Architecture) {
  m.box(31.74, 8.521, -13.1, 68.62, 17.042, 17.76, stone, tile.ashlar);
  hip(m, 31.74, 16.926, -13.1, 68.76, 18.16, 5.449, 56.42, 3.921, slate, 0x768687);
  for (const y of [0.853, 4.78, 10.86, 16.738, 17.362]) {
    m.box(31.74, y, -13.1, 69.02, 0.327, 18.329, cream, tile.stone);
  }
  for (let i = 0; i < 24; i++) {
    const x = -1.13 + 2.834 * i;
    m.box(x, 9.236, -4.006, 2.71, 14.88, 0.688, ochre, tile.stone);
    for (const [y, h] of [
      [2.806, 2.526],
      [7.884, 5.095],
      [13.905, 4.48],
    ]) {
      m.panel(x, y, -3.638, 2.442, h, cream, tile.tracery);
      m.panel(x, y, -22.02, 2.442, h, cream, tile.tracery, Math.PI);
      m.box(x, y - h / 2, -3.635, 2.559, 0.157, 0.203, cream);
    }
    m.box(x - 1.36, 9.27, -3.63, 0.366, 15.697, 0.872, cream, tile.stone);
    m.box(x, 17.115, -3.664, 2.776, 0.739, 0.435, cream, tile.balustrade);
    spire(m, x - 1.36, 16.859, -3.674, 2.987, 0.267, stone, cream, cream);
    if (i % 2 === 0) {
      m.box(x, 18.68, -7.272, 1.661, 2.388, 1.936, stone, tile.stone);
      m.panel(x, 18.699, -6.286, 1.298, 1.797, cream, tile.gothic);
      hip(m, x, 19.861, -7.272, 1.889, 2.323, 1.944, 0.187, 0.735, slate, ochre);
    }
  }
  for (const x of [15.7, 39.48, 64.421]) {
    m.box(x, 10.506, -9.61, 7.33, 21.08, 16.18, stone, tile.ashlar);
    hip(m, x, 20.961, -9.61, 7.52, 16.24, 4.219, 3.26, 9.274, slate, 0x758087);
    for (const y of [3.3, 9.382, 16.768]) {
      m.panel(x, y, -1.491, 5.993, 5.957, cream, tile.tracery);
      m.box(x, y + 3.001, -1.608, 7.767, 0.313, 0.777, cream);
    }
    for (const j of sides) {
      m.post(x + j * 3.559, 0, -1.924, 0.773, 21.826, stone, 8, 0.677, tile.stone);
      spire(m, x + j * 3.559, 21.54, -1.924, 5.138, 0.68, cream, stone, cream);
      for (let i = 0; i < 5; i++) {
        for (const y of [8.807, 16.327]) {
          m.panel(x + j * 3.695, y, -4.248 - i * 2.952, 2.38, 6.039, cream, tile.gothic, (j * Math.PI) / 2);
        }
      }
    }
  }
}

export function westminster(m: Architecture) {
  palace(m);
  m.box(0, 18.92, 0, 7.527, 37.841, 7.527, 0xc8965c, tile.ashlar);
  for (const [y, width, height, tint] of [
    [0.522, 8.814, 1.044, ochre],
    [3.091, 8.212, 0.44, cream],
    [9.155, 8.079, 0.931, stone],
    [29.476, 8.221, 0.466, cream],
    [30.491, 8.382, 0.556, ochre],
    [31.115, 8.639, 0.646, brass],
    [35.098, 8.03, 7.439, ochre],
    [38.789, 8.571, 0.581, cream],
    [39.414, 8.903, 0.409, brass],
    [42.113, 7.69, 5.061, stone],
    [44.411, 8.444, 0.554, cream],
    [44.725, 8.673, 0.223, brass],
  ])
    m.box(0, y, 0, width, height, width, tint, tile.stone);
  for (let side = 0; side < 4; side++) {
    const angle = (side * tau) / 4;
    const c = Math.round(Math.cos(angle)),
      s = Math.round(Math.sin(angle));
    const local = (x: number, y: number, z: number): Point => [x * c + z * s, y, z * c - x * s];
    const box = (x: number, y: number, z: number, w: number, h: number, d: number, tint: number) =>
      m.box(...local(x, y, z), side % 2 ? d : w, h, side % 2 ? w : d, tint);
    m.panel(...local(0, 6.094, 3.786), 6.173, 4.545, cream, tile.tracery, angle);
    m.panel(...local(0, 19.442, 3.786), 6.324, 19.731, cream, tile.tracery, angle);
    m.panel(...local(0, 30.117, 4.136), 6.332, 0.864, cream, tile.carving, angle);
    m.panel(...local(0, 35.018, 4.044), 6.95, 6.95, chalk, tile.dial, angle);
    m.panel(...local(0, 41.94, 3.87), 6.989, 3.883, cream, tile.louvre, angle);
    for (let i = -3; i <= 3; i++) {
      const x = i * 1.074;
      box(x, 19.451, 3.899, 0.166, 19.454, 0.253, cream);
      box(x, 41.954, 3.971, 0.165, 4.28, 0.369, cream);
      box(x, 43.87, 4.061, 0.34, 0.575, 0.413, brass);
    }
    for (const y of [12.85, 16.71, 20.358, 24.221, 27.997]) box(0, y, 3.84, 6.682, 0.133, 0.158, stone);
    for (const j of sides) {
      box(j * 3.396, 20.301, 4.009, 0.314, 35.342, 0.344, stone);
      box(j * 3.514, 35.011, 4.168, 0.198, 6.926, 0.207, brass);
    }
    // Projecting gilded bezel and matching blue hands sit in front of the dial.
    const dial = (t: number, r: number, z = 4.088) =>
      local(Math.sin(t * tau) * r, 35.018 + Math.cos(t * tau) * r, z);
    for (let i = 0; i < 40; i++) {
      m.rod(dial(i / 40, 3.312), dial((i + 1) / 40, 3.312), 0.085, brass, 5, 0.084, 0, false);
    }
    for (const [angle, r, radius] of [
      [10.15 / 12, 1.82, 0.139],
      [9 / 60, 2.65, 0.089],
    ]) {
      m.rod(dial(angle, -0.427, 4.121), dial(angle, r, 4.121), radius, 0x14345d, 6, 0.062);
    }
    m.rod(local(0, 35.018, 4.09), local(0, 35.018, 4.294), 0.162, brass, 10);
  }
  for (const j of sides)
    for (const k of sides) {
      const x = j * 3.737,
        z = k * 3.737;
      m.post(x, 0.851, z, 0.437, 43.986, stone, 8, 0.382, tile.stone);
      for (const y of [9.107, 29.49, 38.858, 44.497]) m.post(x, y, z, 0.553, 0.411, cream, 8);
      spire(m, x, 44.648, z, 4.376, 0.484, brass, slate, brass);
    }
  hip(m, 0, 44.806, 0, 8.607, 8.607, 4.715, 4.158, 4.158, slate, brass);
  m.box(0, 49.653, 0, 4.5, 0.367, 4.5, brass);
  m.box(0, 50.965, 0, 3.924, 2.29, 3.924, cream, tile.tracery);
  m.box(0, 52.141, 0, 4.316, 0.234, 4.316, brass);
  hip(m, 0, 52.243, 0, 4.27, 4.27, 5.741, 0.93, 0.93, slate, brass);
  m.post(0, 57.916, 0, 0.617, 0.718, brass, 8, 0.405);
  m.post(0, 58.58, 0, 0.306, 2.051, slate, 7, 0.112);
  m.post(0, 60.496, 0, 0.211, 1.504, brass, 6, 0.027);
}
