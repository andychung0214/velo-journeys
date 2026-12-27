import * as T from 'three';
import { Architecture, type Point, sides } from './kyoto-geometry';
import { parisMaterial, tau, textile as tile } from './france-detail-material';
import { triumph } from './france-detail-arc';
import { louvre } from './france-detail-louvre';

const iron = 0x62463a,
  shadow = 0x433535,
  copper = 0x986c4b,
  beam = 0x81583e;
const granite = 0xd9c4a5,
  stone = 0xf3dfc1,
  brass = 0xe5b354,
  green = 0x336858;
const dark = 0x234c46;

function eiffel(m: Architecture) {
  const girder = (a: Point, b: Point, r: number, color = iron) => m.rod(a, b, r, color, 5, r, 0, false);
  // Each table entry describes the rise, offset of a leg and half its width.
  const levels = [
    [1.24, 14.61, 2.65],
    [4.8, 13.51, 2.482],
    [8.66, 12.221, 2.376],
    [12.325, 10.924, 2.321],
    [15.712, 9.686, 2.274],
    [18.28, 8.965, 2.058],
    [21.524, 7.876, 1.971],
    [24.89, 6.811, 1.916],
    [28.611, 5.818, 1.829],
    [32.151, 4.878, 1.752],
    [35.313, 4.21, 1.611],
    [38.702, 3.537, 1.446],
    [42.121, 2.905, 1.377],
    [45.206, 2.328, 1.264],
    [48.084, 1.916, 1.129],
  ];
  for (const sx of sides)
    for (const sz of sides) {
      const p = (i: number, x: number, z: number): Point => [
        sx * (levels[i][1] + x * levels[i][2]),
        levels[i][0],
        sz * (levels[i][1] + z * levels[i][2]),
      ];
      m.box(sx * 14.736, 0.547, sz * 14.736, 6.67, 1.397, 6.67, granite, tile.limestone);
      m.box(sx * 14.736, 1.316, sz * 14.736, 6.208, 0.337, 6.208, iron);
      for (let i = 0; i < levels.length - 1; i++) {
        const r = i < 5 ? 0.314 : i < 10 ? 0.243 : 0.162;
        for (const a of sides) {
          for (const b of sides) girder(p(i, a, b), p(i + 1, a, b), r, a === b ? iron : beam);
          girder(p(i, -1, a), p(i, 1, a), r * 0.667, copper);
          girder(p(i, a, -1), p(i, a, 1), r * 0.667, copper);
          for (const b of sides) {
            girder(p(i, b, a), p(i + 1, -b, a), r * 0.47, beam);
            girder(p(i, a, b), p(i + 1, a, -b), r * 0.47, beam);
          }
          if (i < 9) {
            girder(p(i, a * 0.92, 1), p(i + 1, 0, 1), 0.073, copper);
            girder(p(i, 1, a * 0.92), p(i + 1, 1, 0), 0.073, copper);
          }
        }
        girder(p(i, 0.11, 0), p(i + 1, 0.11, 0), 0.171, shadow);
        girder(p(i, -0.11, 0), p(i + 1, -0.11, 0), 0.171, shadow);
      }
    }
  for (let face = 0; face < 4; face++) {
    const c = Math.round(Math.cos((face * Math.PI) / 2)),
      s = Math.round(Math.sin((face * Math.PI) / 2));
    const local = (x: number, y: number, z: number): Point => [x * c + z * s, y, z * c - x * s];
    const arc = (i: number, offset = 0) => {
      const t = (i / 28 - 0.5) * 2.173;
      const y = 1.988 + 12.261 * Math.cos(t) + offset;
      return local(12.435 * Math.sin(t), y, 14.688 - y * 0.174);
    };
    for (let j = 0; j < 28; j++) {
      girder(arc(j), arc(j + 1), 0.246, beam);
      girder(arc(j, 0.681), arc(j + 1, 0.681), 0.122, copper);
      girder(arc(j), arc(j + 1, 0.681), 0.083);
      const x = 12.435 * Math.sin((j / 28 - 0.5) * 2.173);
      girder(arc(j, 0.68), local(x * 0.946, 15.875, 11.893), 0.084, beam);
    }
    for (const j of sides) {
      girder(local(j * 7.1, 17.921, 10.227), local(-j * 3.947, 31.67, 6.48), 0.197);
      girder(local(j * 7.071, 18.764, 10.227), local(-j * 3.998, 32.543, 6.476), 0.082, copper);
      girder(local(j * 4.347, 34.051, 6.005), local(-j * 1.927, 47.944, 3.101), 0.151);
    }
    const point = (i: number, a: number): Point => {
      const t = i / 14,
        radius = 1.519 + 1.586 * (1 - t) ** 1.83;
      return local(a * radius, 48.014 + t * 28.555, radius);
    };
    for (let i = 0; i < 14; i++) {
      girder(point(i, -1), point(i, 1), 0.099, copper);
      girder(point(i, 1), point(i + 1, 1), 0.211);
      for (const j of sides) girder(point(i, j), point(i + 1, -j), 0.086, beam);
    }
    for (const i of [16.73, 33.63, 76.997]) {
      const w = i < 20 ? 23.24 : i < 40 ? 13.72 : 5.079;
      for (let k = 0; k < 24; k++) {
        const x = (k / 24 - 0.5) * w;
        girder(local(x, i + 0.829, w / 2), local(x, i + 1.446, w / 2), 0.046);
      }
      girder(local(-w / 2, i + 1.414, w / 2), local(w / 2, i + 1.414, w / 2), 0.075);
      m.panel(...local(0, i, w / 2 + 0.039), w * 0.977, 0.807, 0xffffff, tile.decks, (face * Math.PI) / 2);
    }
  }
  for (const [y, width] of [
    [16.73, 23.24],
    [33.63, 13.72],
    [76.997, 5.079],
  ]) {
    m.box(0, y - 0.014, 0, width, 1.581, width, beam, tile.bronze);
    m.box(0, y - 0.752, 0, width + 0.248, 0.191, width + 0.248, shadow);
    m.box(0, y + 0.728, 0, width + 0.208, 0.209, width + 0.208, copper);
    m.box(0, y - 1.305, 0, width * 0.943, 0.627, width * 0.943, iron, tile.grille);
  }
  m.post(0, 48, 0, 0.387, 28.293, shadow, 6);
  m.box(0, 78.637, 0, 3.144, 1.873, 3.144, iron, tile.decks);
  m.post(0, 79.513, 0, 1.731, 0.824, copper, 12, 1.106);
  for (const [y, r, h] of [
    [80.3, 0.813, 2.011],
    [82.3, 0.481, 2.972],
    [85.25, 0.258, 4.75],
  ]) {
    m.post(0, y, 0, r, h, iron, 7, r * 0.547);
  }
  for (const y of [81.7, 83.4, 84.828]) m.post(0, y, 0, 0.868, 0.18, copper, 8);
}

function fountain(m: Architecture, x: number) {
  const bowl = (y: number, r: number, top: number, h: number, color: number, texture = 0) =>
    m.post(x, y, 0, r, h, color, 32, top, texture);
  bowl(-0.18, 5.976, 5.941, 0.422, granite, tile.limestone);
  bowl(0.229, 5.751, 5.722, 0.415, stone, tile.stone);
  bowl(0.631, 5.846, 5.921, 0.211, granite, tile.stone);
  bowl(0.835, 5.516, 5.529, 0.05, 0xffffff, tile.water);
  for (const [y, r, top, h, tint] of [
    [0.88, 2.672, 2.418, 0.394, green],
    [1.257, 2.444, 2.448, 0.138, brass],
    [1.389, 2.156, 1.333, 0.425, green],
    [1.806, 1.23, 1.178, 1.623, dark],
    [3.388, 1.422, 3.278, 0.727, green],
    [4.094, 3.349, 3.412, 0.177, brass],
    [4.253, 3.262, 3.274, 0.075, 0xb2ecee],
    [4.291, 0.781, 0.423, 1.631, dark],
    [5.909, 0.582, 1.592, 0.539, green],
    [6.436, 1.617, 1.624, 0.143, brass],
    [6.566, 0.417, 0.243, 0.824, green],
    [7.379, 0.368, 0.436, 0.248, brass],
  ])
    bowl(y, r, top, h, tint);
  for (let i = 0; i < 12; i++) {
    const point = (r: number, h: number, side = 0): Point => {
      const a = (i * tau) / 12;
      return [x + r * Math.sin(a) + side * Math.cos(a), h, r * Math.cos(a) - side * Math.sin(a)];
    };
    m.rod(point(1.31, 3.49), point(3.227, 4.076), 0.105, brass, 5);
    m.rod(point(1.249, 1.54), point(1.676, 3.115), 0.43, green, 7, 0.213);
    m.rod(point(1.668, 3.034), point(1.692, 3.392), 0.208, brass, 7, 0.159);
    for (const j of sides) m.rod(point(1.642, 2.914), point(2.253, 3.634, j * 0.437), 0.112, green, 5);
    // Water follows a ballistic arc from each dolphin into the lowest basin.
    const water = (t: number) => point(4.822 - t * 2.464, 1.646 + 7.034 * t - 4.402 * t * t);
    if (i % 2 === 0) {
      m.rod(point(4.248, 0.865), point(4.787, 1.622), 0.39, green, 7, 0.121);
      m.rod(point(4.543, 1.258), point(4.862, 1.515), 0.214, brass, 7, 0.11);
      for (let k = 0; k < 9; k++) m.rod(water(k / 9), water((k + 1) / 9), 0.043, 0xd6f8ff, 4, 0.045, 0, false);
    }
    for (let k = 0; k < 4; k++) {
      const jet = (t: number) => point(0.24 + t * 0.861, 7.616 + t * 2.322 - t * t * 3.38);
      m.rod(jet(k / 4), jet((k + 1) / 4), 0.045, 0xbce5eb, 4, 0.046, 0, false);
    }
  }
}

function concorde(m: Architecture) {
  for (const side of sides) fountain(m, side * 14);
  for (const [y, w, h, tint] of [
    [0.049, 6.207, 0.373, granite],
    [0.371, 5.621, 0.292, stone],
    [0.677, 4.977, 0.333, granite],
    [0.995, 4.329, 0.326, stone],
    [1.329, 3.888, 0.445, 0x957466],
    [2.72, 3.568, 2.441, 0x947365],
    [4.053, 3.909, 0.253, 0xc69b74],
    [4.418, 3.327, 0.531, 0x896754],
  ])
    m.box(0, y, 0, w, h, w, tint, tile.stone);
  for (let i = 0; i < 4; i++) {
    const a = (i * tau) / 4,
      sn = Math.round(Math.sin(a)),
      cs = Math.round(Math.cos(a));
    const p = (x: number, h: number, r: number): Point => [x * cs + r * sn, h, r * cs - x * sn];
    m.panel(...p(0, 2.691, 1.795), 2.489, 1.87, 0xffd886, tile.names, a);
    for (let j = 0; j < 5; j++) {
      const point = (sign: number, step: number): Point => {
        const r = 1.09 - step * 0.068;
        return p(sign * r, 4.649 + 3.201 * step, r);
      };
      m.face(point(-1, j), point(1, j), point(1, j + 1), point(-1, j + 1), 0xe3c1ac, tile.hieroglyph);
    }
    m.face(
      p(-0.755, 20.649, 0.755),
      p(0.755, 20.649, 0.755),
      [0, 22.05, 0],
      [0, 22.05, 0],
      0xffffff,
      tile.gilded,
    );
  }
}

export function createFranceLandmarks(manager: T.LoadingManager): T.Object3D[] {
  const material = parisMaterial();
  const build = (name: string, draw: (m: Architecture) => void) => {
    const m = new Architecture();
    draw(m);
    return m.build(material, name);
  };
  return [
    build('tour-eiffel', eiffel),
    louvre(material),
    build('concorde', concorde),
    triumph(material, manager),
  ];
}
