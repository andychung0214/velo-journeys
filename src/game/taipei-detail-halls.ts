import { Architecture, Point, sides } from './kyoto-geometry';
import { footprint, roof, tile } from './taipei-detail-architecture';

const white = 0xffffff,
  ivory = 0xf6f5eb,
  shadow = 0xbcbcb7;

/** Cheng'en Gate. A continuous stone barrel vault leaves a real opening through the fort. */
export function northGate(m: Architecture) {
  const radius = 2.35,
    spring = 2.54,
    front = -1,
    back = -11;
  const voussoirs = 19;
  const arc = (index: number, r: number, z: number): Point => {
    const a = (index / voussoirs) * Math.PI;
    return [-r * Math.cos(a), spring + r * Math.sin(a), z];
  };
  for (const s of sides) {
    const z = s === 1 ? front : back;
    for (let i = 0; i < voussoirs; i++) {
      const a = arc(i, radius, z),
        b = arc(i + 1, radius, z);
      const c: Point = [b[0], 6.52, z],
        d: Point = [a[0], 6.52, z];
      if (s === 1)
        m.face(
          a,
          b,
          c,
          d,
          white,
          tile.ashlar,
          1,
          (a[0] + radius) / (radius * 2),
          (b[0] + radius) / (radius * 2),
        );
      else
        m.face(
          b,
          a,
          d,
          c,
          white,
          tile.ashlar,
          1,
          (a[0] + radius) / (radius * 2),
          (b[0] + radius) / (radius * 2),
        );
      const r = radius + (i === 9 ? 0.62 : 0.5);
      const shade = [0xbfb09b, 0xc7b298, 0xb19f85, 0xc8b99e][i % 4];
      const x = arc(i + 0.018, radius, z + 0.075 * s),
        y = arc(i + 0.982, radius, z + 0.075 * s);
      const p = arc(i + 0.018, r, z + 0.075 * s),
        q = arc(i + 0.982, r, z + 0.075 * s);
      if (s === 1) m.face(x, y, q, p, shade);
      else m.face(y, x, p, q, shade);
      if (s === 1) m.face(arc(i, radius, back), arc(i + 1, radius, back), b, a, 0x76695c, tile.ashlar);
    }
    m.box(0, 5.98, z + 0.054 * s, 3.08, 0.91, 0.16, 0x766655);
    m.panel(0, 5.98, z + 0.14 * s, 2.96, 0.81, white, tile.gate, s === 1 ? 0 : Math.PI);
    const width = 9 - radius;
    m.box(s * (radius + width / 2), 3.26, -6, width, 6.52, 10, white, tile.ashlar);
    m.box(s * (radius - 0.03), 1.35, -6, 0.16, 2.7, 9.2, 0x5e422e, tile.lattice);
    for (let j = 0; j < 5; j++) {
      for (const end of [front, back]) {
        m.box(s * (radius + 0.25), 0.253 + j * 0.508, end, 0.5, 0.494, 0.16, j % 2 ? 0xae9d85 : 0xc3af94);
      }
    }
  }

  m.box(0, 6.55, -6, 18.17, 0.22, 10.15, 0xac9c86);
  m.box(0, 6.73, -6, 18.34, 0.18, 10.28, 0xd2c3ac);
  m.box(0, 9.24, -6, 17.86, 4.86, 9.94, 0xffded3, tile.brick);
  m.box(0, 11.61, -6, 18.18, 0.28, 10.12, 0xa54930);
  for (const s of sides) {
    const z = -6 + 4.98 * s,
      turn = s === 1 ? 0 : Math.PI;
    for (let i = -3; i <= 3; i++) {
      m.panel(i * 2.55, 9.23, z, 2.55, 4.78, 0xffd8ca, tile.brick, turn);
    }
    for (const side of sides) {
      const x = side * 5.25;
      m.box(x, 9.1, z, 1.71, 1.89, 0.095, 0x745646);
      m.box(x, 9.12, z, 1.48, 1.64, 0.145, 0x281c1a);
      m.box(x, 8.19, z, 1.89, 0.17, 0.36, 0xccab8d);
      m.box(x, 10.04, z, 1.8, 0.13, 0.25, 0xc2a58c);
      for (let i = -2; i <= 2; i++) {
        m.box(x + i * 0.265, 9.11, z + 0.085 * s, 0.053, 1.65, 0.05, 0x513834);
      }
      m.box(8.93 * s, 9.1, -6 + side * 2.54, 0.14, 1.77, 1.32, 0x674634);
      m.box(8.95 * s, 9.1, -6 + side * 2.54, 0.15, 1.57, 1.15, 0x271d1c);
    }
    m.rod([0, 9.14, z], [0, 9.14, z + 0.09 * s], 1.07, 0xc9ab91, 36);
    m.rod([0, 9.14, z + 0.089 * s], [0, 9.14, z + 0.129 * s], 0.91, 0x2a1e19, 36);
    for (let i = -3; i <= 3; i++) {
      m.box(
        i * 0.24,
        9.14,
        z + 0.137 * s,
        0.05,
        1.8 * Math.sqrt(1 - ((i * 0.24) / 0.91) ** 2),
        0.035,
        0x503536,
      );
    }
    for (let i = -10; i <= 10; i++) {
      m.box(i * 0.848, 11.75, z, 0.21, 0.28, 1.32, 0x633920);
    }
  }
  roof(m, {
    z: -6,
    width: 19.36,
    depth: 11.62,
    topWidth: 13.46,
    topDepth: 5.74,
    base: 12.05,
    peak: 13.15,
    lift: 1.05,
    surface: tile.clay,
  });
  roof(m, {
    z: -6,
    width: 13.46,
    depth: 5.74,
    topWidth: 13.38,
    topDepth: 0.05,
    base: 13.15,
    peak: 15.34,
    lift: 0,
    surface: tile.clay,
  });
  for (const s of sides) {
    const x = s * 6.77;
    const triangle: Point[] = [
      [x, 13.12, -8.85],
      [x, 13.12, -3.15],
      [x, 15.32, -6],
    ];
    if (s === 1) triangle.reverse();
    m.face(triangle[0], triangle[1], triangle[2], triangle[2], 0xb44934);
    let prev: Point = [0, 15.36, -6];
    for (let j = 1; j <= 14; j++) {
      const t = j / 14;
      const point: Point = [7.43 * t * s, 15.36 + 1.45 * t ** 5, -6];
      m.rod(prev, point, 0.214, 0x575552, 8, 0.212, 0, false);
      m.rod([prev[0], prev[1] - 0.26, -6], [point[0], point[1] - 0.26, -6], 0.15, 0xbdb1a7, 6, 0.15, 0, false);
      prev = point;
    }
    for (const corner of sides) {
      m.rod([s * 6.73, 13.13, -6 + corner * 2.93], [s * 6.73, 15.44, -6], 0.16, 0xd7cdc2, 7);
    }
  }
}

function marbleRail(m: Architecture, start: Point, end: Point, count: number) {
  const at = (i: number, h: number): Point => [
    start[0] + ((end[0] - start[0]) * i) / count,
    start[1] + ((end[1] - start[1]) * i) / count + h,
    start[2] + ((end[2] - start[2]) * i) / count,
  ];
  for (let i = 0; i <= count; i++) {
    const [x, y, z] = at(i, 0);
    const main = i % 4 === 0 || i === count;
    const w = main ? 0.32 : 0.135;
    m.box(x, y + 0.55, z, w, 1.14, w, ivory);
    if (main) {
      m.box(x, y + 1.16, z, 0.42, 0.13, 0.42, white);
      m.post(x, y + 1.22, z, 0.19, 0.24, ivory, 6, 0.08);
    }
  }
  for (const h of [0.21, 0.95]) m.rod(at(0, h), at(count, h), 0.127, ivory, 6);
}

/** The 89 risers, split by a carved ramp, climb to a double octagonal roof. */
export function memorialHall(m: Architecture) {
  const z = -40,
    rise = 8.9,
    run = 19;
  m.box(0, 1.35, z, 51.85, 2.7, 42, 0xd9d7cf, tile.marble);
  m.box(0, 2.74, z, 52, 0.25, 42.18, ivory);
  m.box(0, 5.69, z, 47.5, 5.72, 40, 0xe8e5de, tile.marble);
  m.box(0, 8.65, z, 48, 0.49, 40.4, white);
  for (let i = 0; i < 89; i++) {
    const depth = run / 89;
    m.box(0, (i + 1) * 0.05, -(i + 0.5) * depth, 29.6, (i + 1) * 0.1, depth + 0.003, i % 2 ? ivory : 0xe8e7e0);
  }
  const slope = Math.atan2(rise, run),
    diagonal = Math.hypot(rise, run);
  m.box(0, rise / 2 + 0.17, -run / 2, 3.75, 0.36, diagonal, 0xdbd9d0, tile.marble, slope);
  for (const s of sides) {
    for (const x of [2.05, 14.72]) {
      m.box(x * s, rise / 2 + 0.21, -run / 2, 0.49, 0.65, diagonal, ivory, 0, slope);
      marbleRail(m, [x * s, 0.36, -0.2], [x * s, rise + 0.36, -run], 28);
    }
    m.box(s * 17.94, 4.41, -18.9, 6.7, 8.82, 2.45, white, tile.marble);
    m.box(s * 18, 8.82, -18.9, 7, 0.25, 2.74, ivory);
    marbleRail(m, [s * 15, 8.9, -17.57], [s * 21.12, 8.9, -17.57], 12);
    marbleRail(m, [s * 23.9, 8.9, -20], [s * 23.9, 8.9, -59], 44);
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const x = Math.sin(i * 1.9) * 0.57;
      m.rod(
        [x * 1.1, 1.37 + t * 7.33, -1.76 - t * 15.64],
        [x - 0.47 * s, 1.6 + t * 7.33, -2.63 - t * 15.64],
        0.27,
        shadow,
        6,
        0.18,
      );
    }
  }
  // Open landing between the stairs and the upper plinth.
  m.box(0, 8.75, -19.38, 43, 0.3, 1.47, ivory);
  const sides8 = footprint(34, 34, true);
  for (let i = 0; i < 8; i++) {
    const [ax, az] = sides8[i],
      [bx, bz] = sides8[(i + 1) % 8];
    const angle = (i * Math.PI) / 4,
      cs = Math.cos(angle),
      sn = Math.sin(angle);
    const p = (x: number, y: number, depth = 0): Point => [
      x * cs + sn * (17 + depth),
      y,
      z - x * sn + cs * (17 + depth),
    ];
    const wall = (u: number, v: number, lo: number, hi: number, depth: number, c: number, surface = 0) => {
      m.face(p(u, lo, depth), p(v, lo, depth), p(v, hi, depth), p(u, hi, depth), c, surface);
    };
    for (let b = 0; b < 3; b++) {
      const left = -7.042 + b * 4.695;
      wall(left, left + 4.695, 8.9, 22.36, 0, white, tile.marble);
    }
    if (i % 2 === 0) {
      wall(-4.08, 4.08, 8.92, 19.5, 0.08, 0x847868);
      wall(-3.78, 3.78, 8.94, 19.26, 0.11, 0x252126);
      for (let b = -2; b <= 2; b++) {
        const x = b * 1.43;
        wall(x - 0.67, x + 0.67, 9.04, 18.68, 0.15, 0x98875c, tile.grille);
        wall(x - 0.62, x + 0.62, 9.19, 11, 0.17, 0x55422f);
      }
      for (const s of sides) {
        m.rod(p(s * 4.3, 8.92, 0.24), p(s * 4.3, 20.26, 0.24), 0.31, ivory, 8);
        wall(s * 5.26 - 0.55, s * 5.26 + 0.55, 10.53, 18.76, 0.06, 0xada287, tile.lattice);
      }
      m.rod(p(-4.66, 19.95, 0.3), p(4.66, 19.95, 0.3), 0.33, white, 6);
    } else {
      for (let b = -1; b <= 1; b++) {
        wall(b * 2.68 - 1.05, b * 2.68 + 1.05, 11.7, 18.41, 0.07, 0xc8bba0, tile.grille);
      }
    }
    for (const h of [9.23, 20.7, 21.04, 22.33]) {
      m.rod([ax, h, z + az], [bx, h, z + bz], 0.226, h === 20.7 ? shadow : ivory, 6);
    }
    m.post(ax, 8.9, z + az, 0.64, 13.58, ivory, 8, 0.51, tile.marble);
    for (let k = -4; k <= 4; k++) {
      const x = k * 1.46;
      m.rod(p(x, 21.75, 0.09), p(x, 22.81, 2.16), 0.27, ivory, 4, 0.36);
    }
    for (let k = -1; k <= 1; k++) {
      wall(k * 4.694 - 2.346, k * 4.694 + 2.346, 21.27, 22.36, 0.08, white, tile.fret);
    }
  }
  m.post(0, 21.7, z, 18.4, 3.2, ivory, 16, 16.2);
  roof(m, {
    z,
    width: 40,
    depth: 40,
    topWidth: 26,
    topDepth: 26,
    base: 22.91,
    peak: 26.03,
    octagonal: true,
    lift: 1.79,
    surface: tile.cobalt,
  });
  m.post(0, 25.34, z, 14, 2.36, 0xeee7d5, 16, 14, tile.fret);
  m.post(0, 26.42, z, 14.17, 0.24, white, 16);
  roof(m, {
    z,
    width: 34,
    depth: 34,
    topWidth: 0.83,
    topDepth: 0.83,
    base: 27.21,
    peak: 37.1,
    octagonal: true,
    lift: 1.63,
    surface: tile.cobalt,
  });
  for (const [height, r, h, top] of [
    [36.94, 1.07, 0.42, 0.86],
    [37.31, 0.67, 0.34, 0.81],
    [37.65, 0.81, 0.53, 0.4],
    [38.16, 0.4, 0.84, 0.035],
  ]) {
    m.post(0, height, z, r, h, 0xf5b642, 14, top);
  }
}

/** Sun Yat-sen Memorial Hall. Four open colonnades surround the recessed brick core. */
export function sunYatSenHall(m: Architecture) {
  const z = -30;
  m.box(0, 0.7, z, 58, 1.4, 49, 0xc5beb1, tile.marble);
  m.box(0, 1.42, z, 58.4, 0.22, 49.3, 0xd9d4c7);
  for (let i = 0; i < 13; i++) {
    const h = ((i + 1) * 1.53) / 13;
    m.box(0, h / 2, -(i + 0.5) * 0.42, 41, h, 0.424, i % 2 ? 0xc8bfb6 : 0xd3cac0);
  }
  for (const s of sides) {
    for (const x of [6, 19.75]) {
      m.box(s * x, 0.9, -2.8, 0.57, 0.43, 5.76, 0xb6b0a8, 0, 0.273);
    }
  }
  m.box(0, 7.66, z, 42.3, 12.3, 35.7, 0x9a6b4d, tile.brick);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2,
      c = Math.cos(a),
      s = Math.sin(a);
    const width = i % 2 === 0 ? 50 : 41.6,
      depth = i % 2 === 0 ? 20.8 : 25;
    const bays = i % 2 === 0 ? 10 : 8,
      bay = width / bays;
    const p = (x: number, h: number, d: number): Point => [c * x + s * d, h, z + c * d - s * x];
    const box = (
      x: number,
      h: number,
      d: number,
      w: number,
      height: number,
      len: number,
      color: number,
      texture = 0,
    ) => {
      const pos = p(x, h, d);
      m.box(...pos, i % 2 === 0 ? w : len, height, i % 2 === 0 ? len : w, color, texture);
    };
    for (let j = 0; j <= bays; j++) {
      const x = (j - bays / 2) * bay;
      if (j < bays) {
        const middle = x + bay / 2,
          face = depth - (i % 2 === 0 ? 2.85 : 3.8);
        const entry = Math.abs(middle) < 10;
        m.panel(
          ...p(middle, 7.65, face),
          bay,
          12.25,
          entry ? 0x917762 : 0xdeae93,
          entry ? tile.lattice : tile.brick,
          a,
        );
        m.panel(...p(middle, 4.17, face + 0.08), bay - 0.68, 5.11, 0x77553c, tile.glass, a);
        m.panel(...p(middle, 9.64, face + 0.08), bay - 0.69, 4.49, 0xe7c389, tile.grille, a);
        for (const edge of [-0.34, 0, 0.34]) {
          box(middle + bay * edge, 4.16, face + 0.14, 0.096, 5.1, 0.23, 0x583b28);
          box(middle + bay * edge, 5.35, depth - 0.62, 0.065, 0.16, 0.074, 0x967048);
        }
        box(middle, 7.03, face + 0.08, bay, 0.38, 0.32, 0xe1b464);
      }
      if (j === bays) continue;
      box(x, 7.62, depth, 1.05, 12.25, 1.08, 0xa55337);
      box(x, 7.62, depth + 0.51, 0.72, 12.25, 0.09, 0xb16746);
      box(x, 1.82, depth, 1.35, 0.59, 1.37, 0xb1a296);
      box(x, 12.92, depth, 1.22, 1.04, 1.23, 0x83422b);
      m.rod(p(x, 12.41, depth + 0.02), p(x, 13.94, depth + 2.73), 0.36, 0x793f2e, 4, 0.53);
      if (Math.abs(x) > 8) {
        box(x + bay / 2, 6.95, depth, bay, 0.43, 1.25, 0xb98964);
        box(x + bay / 2, 7.98, depth + 0.46, bay, 0.17, 0.19, 0xaf6a38);
        for (let k = 1; k < 9; k++) box(x + (k * bay) / 9, 7.55, depth + 0.46, 0.079, 0.84, 0.1, 0x9c6638);
      }
    }
    box(0, 13.57, depth, width + 1.5, 0.97, 2.32, 0x804329);
    box(0, 14.14, depth, width + 1.76, 0.3, 2.67, 0xdd9850);
    box(0, 11.72, depth - 0.79, 10.88, 1.56, 0.45, 0x502b24);
    m.panel(...p(0, 11.72, depth - 0.55), 10.46, 1.49, white, tile.hall, a);
  }
  m.box(0, 14.08, z, 51.73, 1.4, 43.03, 0x6f4025);
  roof(m, {
    z,
    width: 62.7,
    depth: 54.8,
    topWidth: 30,
    topDepth: 0.54,
    base: 14.64,
    peak: 23.2,
    lift: 3.35,
    rise: 2.45,
    surface: tile.gold,
  });
  m.box(0, 23.25, z, 30.3, 0.53, 0.83, 0xe9aa38);
  for (const s of sides) {
    m.rod([s * 14.8, 23.29, z], [s * 15.8, 23.86, z], 0.29, 0xdda337, 8, 0.106);
  }
}
