import * as T from 'three';
import { Architecture, Point, sides } from './kyoto-geometry';
import { taipeiMaterial, TaipeiArchitecture, tile } from './taipei-detail-architecture';
import { memorialHall, northGate, sunYatSenHall } from './taipei-detail-halls';

const jade = 0x63a49b,
  steel = 0x82c2b4,
  dark = 0x1c494f;

/** Reflective curtain-wall bays, a chamfered corner and its projecting strakes. */
function tier(
  m: Architecture,
  lo: number,
  hi: number,
  base: number,
  top: number,
  sections: number,
  scroll = false,
) {
  for (let side = 0; side < 4; side++) {
    const a = (side * Math.PI) / 2,
      c = Math.cos(a),
      s = Math.sin(a);
    const p = (x: number, y: number, d: number): Point => [x * c + s * d, y, -19 + d * c - x * s];
    const width = (t: number) => base + (top - base) * t;
    const panelPoint = (u: number, t: number, relief = 0): Point => {
      const r = width(t),
        x = u * (r - 0.7);
      return p(x, lo + t * (hi - lo), r + relief);
    };
    for (let j = 0; j < sections; j++) {
      const t = j / sections,
        v = (j + 1) / sections;
      for (const x of [-1, 0]) {
        m.face(
          panelPoint(x, t),
          panelPoint(x + 1, t),
          panelPoint(x + 1, v),
          panelPoint(x, v),
          [0xe9fff6, 0xc8ece0, 0xd7f7fb, 0xc7e8e3][side],
          tile.glass,
          1,
          x === -1 ? 0 : 1,
          x === -1 ? 1 : 0,
        );
      }
    }
    m.face(
      p(base - 0.7, lo, base),
      p(base, lo, base - 0.7),
      p(top, hi, top - 0.7),
      p(top - 0.7, hi, top),
      jade,
    );
    m.face(p(-top + 0.7, hi, top), p(top - 0.7, hi, top), p(top, hi, top - 0.7), p(0, hi, 0), dark);
    for (const u of [-1, -0.65, 0, 0.65, 1]) {
      const w = Math.abs(u) === 1 ? 0.213 : 0.115;
      m.rod(panelPoint(u, 0, 0.048), panelPoint(u, 1, 0.048), w, steel, 4, w, 0, false);
    }
    for (const [y, offset, h, color] of [
      [lo, 0, 0.23, dark],
      [hi, -0.61, 0.14, jade],
      [hi, -0.38, 0.3, dark],
      [hi, -0.07, 0.17, steel],
    ]) {
      const r = y === lo ? base : top;
      m.rod(p(-r + 0.26, y + offset, r + 0.035), p(r - 0.26, y + offset, r + 0.035), h, color, 4, h, 0, false);
    }
    if (scroll) {
      // Cast metal ruyi motifs mounted on the four upper corners of each segment.
      const at = (u: number, h: number): Point =>
        p(top - 1.5 + u, hi + h, top + 0.266 + (h * (top - base)) / (hi - lo));
      const curve = [
        [-0.92, -1.5],
        [-0.65, -1.79],
        [-0.24, -1.66],
        [0.06, -1.18],
        [0.57, -1.06],
        [0.71, -1.38],
        [0.54, -1.72],
        [0.11, -2.05],
        [0.02, -2.45],
        [0.12, -3],
      ];
      for (let j = 1; j < curve.length; j++) {
        const [ax, ay] = curve[j - 1],
          [bx, by] = curve[j];
        m.rod(at(ax, ay), at(bx, by), 0.131, 0xb1d4bf, 5, 0.131, 0, false);
      }
    }
  }
}

function shoppingCentre(m: Architecture) {
  m.box(14.7, 0.185, -16.8, 56, 0.37, 33.6, 0xbfc2b7, tile.marble);
  m.box(24.8, 4.4, -17.9, 34.9, 8.18, 27.3, 0xb9d6d7, tile.glass);
  m.box(25.1, 6.5, -17.9, 32.8, 5.3, 25.6, 0x8faeb8, tile.glass);
  for (const h of [0.8, 3.36, 5.99, 8.61]) {
    m.box(24.9, h, -17.91, 35.38, 0.37, 27.88, 0xd5d8c9);
    m.box(24.93, h - 0.19, -17.9, 35.42, 0.14, 27.94, 0x526769);
  }
  for (let i = 0; i < 11; i++) {
    const x = 10 + i * 3.1;
    for (const z of [-3.93, -31.84]) {
      m.box(x, 4.65, z, 0.31, 8.31, 0.57, 0xc3c9bf);
      const front = z > -5;
      m.panel(
        x + 1.55,
        4.67,
        z + (front ? -0.16 : 0.16),
        2.82,
        7.36,
        0x89a9af,
        tile.glass,
        front ? 0 : Math.PI,
      );
    }
  }
  for (let i = 0; i < 9; i++) {
    m.box(42.43, 4.6, -5.11 - 3.19 * i, 0.59, 8.44, 0.37, 0xd7dace);
  }
  // Covered entrance and the stepped barrel skylight over the shopping arcade.
  m.box(21.1, 2.58, -2.85, 15.4, 0.28, 4.84, 0x93c5c3, tile.glass);
  m.box(21.1, 2.52, -0.39, 15.6, 0.36, 0.24, 0xdce1d2);
  m.box(21.1, 4.79, -3.56, 14.23, 8.76, 1.63, 0x789faa, tile.glass);
  for (const s of sides) {
    for (let i = 0; i < 3; i++) m.post(21.1 + s * (1.33 + 2.83 * i), 0.35, -0.68, 0.146, 2.11, 0xcbd6ca, 7);
    m.box(21.1 + 7.19 * s, 4.93, -3.1, 0.43, 9.12, 1.26, 0xb2b9ab);
    m.box(21.1 + 3.81 * s, 10.38, -15.9, 8.14, 0.22, 26.12, 0x7eadb0, tile.glass);
  }
  m.panel(21.1, 6.49, -2.713, 10.72, 1.39, 0xffffff, tile.tower);
  const arch = (i: number, z: number): Point => {
    const a = (i / 14) * Math.PI;
    return [21.1 - 7.08 * Math.cos(a), 9.1 + 3.49 * Math.sin(a), z];
  };
  for (let i = 0; i < 14; i++) {
    m.face(arch(i, -2.76), arch(i + 1, -2.76), arch(i + 1, -29.17), arch(i, -29.17), 0xd0deda, tile.glass);
    m.face(arch(i + 1, -2.76), arch(i, -2.76), [21.1, 9.07, -2.76], [21.1, 9.07, -2.76], jade);
    for (let k = 0; k <= 6; k++) {
      const z = -2.72 - k * 4.41;
      m.rod(arch(i, z), arch(i + 1, z), 0.097, 0xb8c5ba, 5, 0.097, 0, false);
    }
  }
  for (const x of [31, 35, 39]) {
    m.box(x, 9.68, -19.6, 3.25, 1.81, 17.88, 0x7d9091);
    for (let i = 0; i < 5; i++) {
      m.post(x, 10.6, -12.6 - i * 3.5, 1.27, 0.26, 0x445960, 10);
    }
  }
}

/** The eight flared office modules rise from a tapering pedestal above the mall. */
function taipei101(m: Architecture) {
  shoppingCentre(m);
  tier(m, 0.34, 26.3, 11.83, 7.48, 3);
  m.box(0, 2.09, -19, 24.2, 3.59, 24.2, 0x9bbeba, tile.glass);
  m.box(0, 3.96, -19, 24.35, 0.24, 24.35, jade);
  m.box(0, 4.14, -19, 24.08, 0.12, 24.08, steel);
  m.box(0, 2.85, -6.97, 11.25, 0.25, 6.93, 0xb2d0c8);
  for (const s of sides) {
    for (let j = 0; j < 4; j++) m.post(s * (1 + j * 1.39), 0.27, -3.79, 0.128, 2.54, 0xbccac9, 7);
  }
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2,
      s = Math.sin(a),
      c = Math.cos(a);
    m.rod([7.01 * s, 23.21, -19 + 7.01 * c], [9.12 * s, 23.21, -19 + 9.12 * c], 2.89, steel, 30);
    m.panel(9.137 * s, 23.21, -19 + 9.137 * c, 4.287, 4.287, 0xffffff, tile.treasury, a);
  }
  for (let i = 0; i < 8; i++) tier(m, 26.3 + 8.8 * i, 35.1 + 8.8 * i, 7.19, 8.33, 1, true);
  tier(m, 96.7, 101.3, 6.38, 6.38, 1);
  tier(m, 101.3, 105.19, 4.71, 4.89, 1);
  m.box(0, 105.4, -19, 9.37, 0.48, 9.37, dark);
  for (const [y, r, height, end] of [
    [105.58, 3.72, 1.69, 3.73],
    [107.27, 2.47, 2.65, 1.94],
    [109.92, 1.19, 3.41, 0.83],
    [113.33, 0.62, 2.88, 0.49],
    [116.21, 0.32, 3.79, 0.073],
  ]) {
    m.post(0, y, -19, r, height, steel, 12, end);
    m.post(0, y, -19, r * 1.09, 0.36, dark, 12);
  }
  for (let j = 0; j < 8; j++) {
    const a = (j * Math.PI) / 4;
    m.rod(
      [4.52 * Math.sin(a), 104.94, -19 + 4.52 * Math.cos(a)],
      [1.17 * Math.sin(a), 110.76, -19 + 1.17 * Math.cos(a)],
      0.135,
      0xb2c7c7,
      5,
    );
  }
}

/** +Z faces the approach. The front edge of each site meets the ground at z=0. */
export function createTaipeiLandmarks(manager: T.LoadingManager): T.Object3D[] {
  const material = taipeiMaterial(manager);
  const model = (name: string, draw: (mesh: Architecture) => void) => {
    const mesh = new TaipeiArchitecture();
    draw(mesh);
    return mesh.build(material, name);
  };
  return [
    model('chengen-gate', northGate),
    model('chiang-kai-shek-memorial', memorialHall),
    model('sun-yat-sen-memorial', sunYatSenHall),
    model('taipei-101', taipei101),
  ];
}
