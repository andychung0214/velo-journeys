import { Architecture, type Point } from './kyoto-geometry';
import { randomSource } from './kyoto-atlas';
import { finish, boulder, noise, tau } from './iceland-detail-stone';

// Lava and tephra benches of varying hardness, cut by long glacial gullies.
export function kirkjufell(m: Architecture) {
  const profile: [number, number, number][] = [
    [-0.42, 87, 0x657848],
    [3.8, 81, 0x829344],
    [8.6, 72.6, 0x95a34c],
    [14, 63.6, 0x8c9d41],
    [18.4, 59, 0x68753b],
    [20.9, 58, 0x6c6656],
    [22.4, 57.7, 0x474644],
    [24.3, 54.7, 0x8f874c],
    [29.5, 51.6, 0x9ba43e],
    [31.6, 49.8, 0x747940],
    [32.8, 49.7, 0x59524d],
    [35.3, 46.9, 0x766e5f],
    [37, 46.3, 0x54534b],
    [40.2, 42.4, 0x7b803e],
    [45.8, 39.8, 0x91a448],
    [47.3, 39.2, 0x5e6042],
    [50.4, 38.5, 0x59504a],
    [51.9, 36.7, 0x73723b],
    [56, 34.9, 0x8e9b46],
    [57.6, 34.8, 0x4d493e],
    [58.9, 33.3, 0x786f57],
    [61.8, 32.5, 0x626055],
    [62.6, 31.2, 0x747f39],
    [66.3, 30, 0x8b9a3c],
    [68.5, 29.1, 0x635d52],
    [72.8, 27.6, 0x655f52],
    [74.5, 27.2, 0x46433e],
    [77.8, 24.55, 0x899643],
    [80.2, 23.8, 0x727639],
    [82.9, 23.4, 0x574e43],
    [85.7, 21.6, 0x5b5549],
    [87.1, 19.6, 0x74783b],
    [89.9, 18.45, 0x869145],
    [91.7, 16.82, 0x535144],
    [92.7, 15.8, 0x70673e],
    [94.4, 12.8, 0x7e893f],
    [95.78, 8.23, 0x889149],
    [96.04, 1.7, 0x839443],
    [95.89, 0, 0x7f8d45],
  ];
  const segments = 94;
  const ridge = profile.map(([y, radius], layer) => {
    const ring: Point[] = [];
    const t = Math.max(0, y / 96);
    for (let j = 0; j < segments; j++) {
      const a = (j * tau) / segments;
      const main = Math.sin(a * 5 + t * 0.69 + 0.21),
        gully = Math.max(0, Math.sin(a * 11 + t * 1.48 + 0.83)) ** 9;
      const ridge = Math.sin(a * 19 - t * 1.91) + 0.55 * Math.sin(a * 33 + t * 3.23);
      const rough = noise(j * 0.54, layer * 0.31) - 0.5;
      const r = radius * (1 + 0.034 * main + 0.027 * ridge - 0.149 * gully + 0.044 * rough);
      const bend = Math.sin(a * 2 - 0.59) * 1.4 + Math.cos(a * 4 + 0.31) * 0.73;
      const z = -43 + Math.sin(a) * r * 0.439;
      const x = Math.cos(a) * r + 6.47 * t + Math.sin(t * 6.9) * 2.34;
      const yWarp = (bend + ridge * 0.21 + rough * 0.54 - 3.19 * gully) * Math.sin(t * Math.PI);
      ring.push([x, y + yWarp, z]);
    }
    return ring;
  });
  for (let i = 0; i < profile.length - 1; i++) {
    const colour = profile[i][2];
    const moss = ((colour >> 8) & 255) > ((colour >> 16) & 255);
    for (let j = 0; j < segments; j++) {
      const k = (j + 1) % segments;
      const shadow = 0.8 + 0.28 * noise(j * 0.13, i * 0.15);
      m.face(
        ridge[i][k],
        ridge[i][j],
        ridge[i + 1][j],
        ridge[i + 1][k],
        colour,
        moss ? finish.moss : finish.ash,
        shadow,
      );
    }
  }
  const rng = randomSource(7076);
  for (let n = 0; n < 47; n++) {
    const a = rng() * tau;
    boulder(m, 82 * Math.cos(a), -0.5, -43 + 37 * Math.sin(a), 1 + rng() * 3, 0.61 + rng() * 3, 0x716e60, n);
  }
}

// Hexagonal basalt with broken, sloping ends. The same shape can grow downward under the arch.
function prism(
  m: Architecture,
  x: number,
  z: number,
  low: number,
  high: number,
  dx: number,
  dz: number,
  r: number,
  c: number,
) {
  const p = (j: number, top: boolean): Point => {
    const a = ((j % 6) * tau) / 6 + Math.PI / 6;
    return [
      x + Math.sin(a) * r + (top ? dx : 0),
      (top ? high : low) + Math.cos(a + x) * 0.106,
      z + Math.cos(a) * r + (top ? dz : 0),
    ];
  };
  for (let j = 0; j < 6; j++) {
    m.face(p(j, false), p(j + 1, false), p(j + 1, true), p(j, true), c, finish.column);
  }
  for (let n = 0; n <= 1; n++) {
    const end = n === 1;
    m.face(p(5, end), p(4, end), p(3, end), p(2, end), end ? 0x878891 : 0x342f35, finish.rock);
    m.face(p(5, end), p(2, end), p(1, end), p(0, end), end ? 0x939299 : 0x3f3f43, finish.rock);
  }
}

export function reynisfjara(m: Architecture) {
  const rnd = randomSource(713753);
  // A recessed half ellipsoid keeps the opening dark even under a bright hemispheric sky.
  for (let j = 0; j < 30; j++) {
    const profile = (a: number, v: number): Point => [
      7.45 * Math.cos(a) * (1 - 0.37 * v),
      9.07 * Math.sin(a) * (1 - 0.47 * v),
      -6.77 - 9.4 * v + Math.sin(7 * a + v) * 0.29,
    ];
    const a = (Math.PI * j) / 30,
      b = (Math.PI * (j + 1)) / 30;
    for (let i = 0; i < 4; i++)
      m.face(
        profile(a, i / 4),
        profile(b, i / 4),
        profile(b, (i + 1) / 4),
        profile(a, (i + 1) / 4),
        0x22212a,
        finish.column,
        1 - i * 0.19,
      );
  }
  m.box(0, 5.12, -18.85, 53.9, 10.64, 5.85, 0x161519, finish.rock);
  m.box(0, 14.08, -13.82, 53.38, 10.27, 10.19, 0x393638, finish.column);
  for (let row = 0; row < 6; row++) {
    const radius = 0.75;
    for (let i = -24; i <= 24; i++) {
      const x = i * radius * 1.49;
      const z = 0.21 - row * 1.226 - (i % 2 === 0 ? 0.614 : 0) - 0.006 * x * x - 0.38 * Math.cos(x * 0.73);
      const d = Math.abs(x),
        entrance = d < 7.8;
      const back = 17.5 + row * 0.75 + 1.8 * Math.cos(x * 0.24) + rnd() * 1.44;
      const y0 = entrance ? Math.sqrt(1 - (x / 7.8) ** 2) * (8.91 + Math.cos(x * 0.64) * 0.47) : -0.4;
      const height = Math.min(
        back,
        (row + 1) ** 1.72 * 0.76 + 0.28 * (d - 4) + 1.64 * Math.sin(0.47 * x) + rnd() * 2.22,
      );
      const col = [0x676774, 0x63616a, 0x514f55, 0x777682, 0x47484e][Math.floor(rnd() * 5)];
      if (!entrance) {
        prism(m, x, z, -0.32, Math.max(0.68, height), -0.03 * x, 0, radius, col);
      } else if (row > 0) {
        prism(m, x, z - 1.65, y0 + row * 0.114, back, 0.19 * x, -1.1, radius, col);
      }
      if (row === 5) {
        const bottom = entrance ? back - 0.9 : Math.max(0.5, height - 0.72);
        const edge = 24.7 + 0.84 * Math.sin(x * 0.411) + rnd() * 0.59 - 4.11 * (d / 27) ** 3;
        if (edge > bottom + 0.42) prism(m, x, z - 1.12, bottom, edge, -x * 0.047, -0.56, radius * 1.11, col);
        m.box(x, edge - 0.14, z - 7.26, 1.39, 0.58, 12.14, 0x728044, finish.moss);
      }
    }
  }
  for (let i = 0; i < 56; i++) {
    const x = (rnd() - 0.5) * 54;
    boulder(
      m,
      x,
      -0.28,
      Math.abs(x) < 6 ? -6.9 + rnd() * 5 : -0.62 + rnd() * 1.82,
      0.17 + rnd() * 0.69,
      0.41 + rnd() * 0.62,
      0x4d4a4d,
      i,
    );
  }
}

function needle(m: Architecture, x: number, z: number, r: number, h: number, lean: number, seed: number) {
  const rand = randomSource(seed);
  const outline = [1, 0.89, 0.85, 0.67, 0.58, 0.498, 0.445, 0.38, 0.28, 0.24, 0.21, 0.14, 0.018];
  const count = 13;
  const rings = outline.map((ratio, i) => {
    const t = i / (outline.length - 1);
    const row: Point[] = [];
    for (let j = 0; j < count; j++) {
      const a = (j * tau) / count;
      const radius = r * ratio * (0.76 + 0.36 * rand() + 0.145 * Math.sin(a * 4));
      row.push([
        x + lean * t + radius * Math.cos(a) + 0.51 * Math.sin(t * 8),
        t * h + (t === 0 ? -1 : rand() * 0.83),
        z + radius * Math.sin(a) * 0.76,
      ]);
    }
    return row;
  });
  for (let i = 0; i < rings.length - 1; i++)
    for (let j = 0; j < count; j++) {
      const k = (j + 1) % count;
      const colour = i === 0 ? 0x28272b : [0x544d48, 0x493e3d, 0x403b3d, 0x5b554e][Math.floor(rand() * 4)];
      m.face(rings[i][k], rings[i][j], rings[i + 1][j], rings[i + 1][k], colour, finish.ash);
    }
}
export function reynisdrangar(m: Architecture) {
  needle(m, -20, 1, 7.78, 21.2, 1.73, 47);
  needle(m, -16, 0, 4.4, 15.34, -0.82, 51);
  needle(m, -2, -1, 7.68, 30.41, -2.9, 61);
  needle(m, 3, 1, 3.24, 18.42, -2.91, 924);
  needle(m, 14, 0, 6.3, 14.68, 2.82, 125);
  needle(m, 22, 2, 3.8, 9.23, -1.42, 738);
  for (let i = 0; i < 13; i++)
    boulder(m, -25 + i * 4, -1, 3.64 * Math.sin(i), 2.51, 2.4 + 1.74 * Math.cos(i), 0x4d4947, i);
}
