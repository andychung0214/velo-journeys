import { Architecture, type Point, sides } from './kyoto-geometry';
import { finish } from './okinawa-detail-atlas';

const vermilion = 0xee421e,
  cinnabar = 0xb22516,
  shadow = 0x721f13;
const gold = 0xffbf45,
  ochre = 0xd88332,
  white = 0xffedcf,
  stone = 0xe1d5bf;
const clay = 0xc76237,
  dark = 0x392127;

function terrace(m: Architecture) {
  m.box(0, 1.4, -0.144, 37.91, 3.273, 20.83, 0xbfb7a1, finish.blocks);
  m.box(0, 3.13, -0.145, 38.43, 0.275, 21.45, stone, finish.plaster);
  // Bowed stone revetments on both sides of the central stair.
  for (const j of sides) {
    const p = (i: number, h: number, dz = 0): Point => {
      const t = i / 12;
      return [j * (5.36 + 13.74 * t), h, 10.29 + 1.5 * (1 - t) ** 3 + (3.1 - h) * 0.34 + dz];
    };
    for (let i = 0; i < 12; i++) {
      const a = j === 1 ? i : i + 1,
        b = j === 1 ? i + 1 : i;
      m.face(
        p(a, -0.4),
        p(b, -0.4),
        p(b, 3.11),
        p(a, 3.11),
        0xcfc5ab,
        finish.blocks,
        0.98,
        (a % 4) * 0.24,
        ((a % 4) + 1) * 0.24,
      );
      m.face(p(a, 3.1, 0.14), p(b, 3.1, 0.14), p(b, 3.31, 0.14), p(a, 3.31, 0.14), stone);
      m.face(p(a, 3.31, 0.14), p(b, 3.31, 0.14), p(b, 3.31, -2.6), p(a, 3.31, -2.6), stone);
    }
    for (let i = 0; i <= 10; i++) {
      const x = j * (5.62 + i * 1.26);
      m.box(x, 3.927, 10.068, 0.151, 1.274, 0.181, vermilion);
      m.post(x, 4.568, 10.068, 0.104, 0.237, gold, 6, 0.016);
    }
    for (const y of [3.596, 4.25, 4.426]) {
      m.box(j * 11.886, y, 10.068, 12.847, 0.108, 0.123, cinnabar);
    }
    m.box(j * 18.18, 3.516, 0, 0.189, 0.477, 20.317, vermilion);
    m.box(j * 18.18, 4.406, 0, 0.203, 0.146, 20.317, cinnabar);
    for (let k = -7; k <= 7; k++) m.post(j * 18.18, 3.267, k * 1.367, 0.103, 1.33, vermilion, 5);
    for (const offset of [1.835, 5.184]) {
      const x = j * offset;
      m.rod([x, 0.515, 16.344], [x, 3.845, 10.686], 0.203, stone, 8);
      for (const z of [0, 1, 2, 3, 4]) {
        m.post(x, 0.648 * z, 16.248 - z * 1.36, 0.184, 0.86, stone, 7);
      }
    }
  }
  m.box(0, 3.136, 10.729, 10.926, 0.295, 0.937, stone);
  for (let i = 0; i < 14; i++) {
    const y = ((i + 1) * 3.28) / 14;
    const z = 16.687 - i * 0.416;
    m.box(0, y * 0.5 - 0.044, z, 10.853, y + 0.09, 0.43, stone, finish.plaster);
  }
  m.box(0, 1.845, 13.838, 3.14, 0.215, 6.948, 0xe9d2a6, finish.blocks, 0.508);
}

function hippedRoof(m: Architecture, upper: boolean) {
  const rx = upper ? 15.794 : 18.151;
  const rz = upper ? 7.085 : 9.25;
  const y = upper ? 13.37 : 8.51;
  const rise = upper ? 3.812 : 1.621;
  const inset = upper ? rz - 0.125 : 4.422;
  for (let side = 0; side < 4; side++) {
    const c = Math.round(Math.cos((side * Math.PI) / 2)),
      s = Math.round(Math.sin((side * Math.PI) / 2));
    const uRadius = side % 2 ? rz : rx,
      vRadius = side % 2 ? rx : rz;
    const p = (u: number, t: number, dy = 0): Point => {
      const x = u * (uRadius - inset * t),
        z = vRadius - inset * t;
      const lift = (upper ? 0.736 : 0.456) * u ** 6 * (1 - t) + rise * t * (0.634 + 0.366 * t);
      return [c * x + s * z, y + lift + dy, c * z - s * x];
    };
    const count = side % 2 ? 12 : 24;
    for (let i = 0; i < count; i++) {
      const a = (i * 2) / count - 1,
        b = a + 2 / count;
      for (let j = 0; j < 3; j++) {
        const t = j / 3,
          v = (j + 1) / 3,
          u = (i % 4) / 4;
        m.face(p(a, t), p(b, t), p(b, v), p(a, v), 0xffffff, finish.tile, 1, u, u + 0.25, t, v);
      }
      m.face(p(b, 0, -0.42), p(a, 0, -0.42), p(a, 1, -0.42), p(b, 1, -0.42), shadow);
      m.face(p(a, 0, -0.42), p(b, 0, -0.42), p(b, 0, -0.128), p(a, 0, -0.128), cinnabar);
      m.face(p(a, 0, -0.13), p(b, 0, -0.13), p(b, 0), p(a, 0), white);
      m.rod(p(a, 0, 0.022), p(b, 0, 0.022), 0.09, clay, 6, 0.09, 0, false);
      m.rod(p(a, 0.011, -0.39), p(a, 0.584, -0.515), 0.121, vermilion, 5);
      m.rod(p(a, 0.008, -0.377), p(a, 0.062, -0.383), 0.122, white, 5);
    }
    for (let i = 0; i < 5; i++) {
      m.rod(p(1, i / 5, 0.156), p(1, (i + 1) / 5, 0.156), 0.189, white, 6);
    }
    m.rod(p(1, 0, -0.141), p(1, -0.05, 0.555), 0.232, clay, 7, 0.094);
  }
  if (upper) {
    m.box(0, 17.295, 0, 18.221, 0.428, 0.601, white);
    m.rod([-9.1, 17.545, 0], [9.1, 17.545, 0], 0.202, clay);
    for (const j of sides) {
      const q = (x: number, h: number, z = 0): Point => [j * x, 17.432 + h, z];
      // Distinctive paired ridge dragons, including an open jaw and swept horns.
      m.rod(q(6.539, 0.021), q(8.714, 0.87), 0.071, clay, 8, 0.361);
      m.rod(q(8.621, 0.726), q(8.737, 1.345), 0.369, clay, 8, 0.342);
      for (const k of sides) {
        m.rod(q(8.544, 1.381, k * 0.151), q(7.892, 1.837, k * 0.334), 0.117, ochre, 6, 0.018);
        m.rod(q(8.645, 1.34, k * 0.311), q(8.688, 1.37, k * 0.391), 0.081, gold, 6);
      }
      m.rod(q(8.611, 1.326), q(9.485, 1.461), 0.296, clay, 7, 0.161);
      m.rod(q(8.68, 1.024), q(9.332, 0.92), 0.137, clay, 6, 0.079);
    }
  }
}

function facade(m: Architecture, upper: boolean) {
  const y = upper ? 9.51 : 3.291,
    h = upper ? 4.38 : 5.561;
  const front = upper ? 5.491 : 7.031,
    width = upper ? 27.08 : 31.93;
  const bays = upper ? 9 : 11;
  const step = width / bays;
  m.box(0, y + h / 2, 0, width, h, front * 2, cinnabar, finish.panel);
  for (let i = 0; i < bays; i++) {
    const x = (i - (bays - 1) / 2) * step;
    m.panel(x, y + h * 0.46, front + 0.041, step - 0.237, h * 0.696, 0xfffaf5, finish.lattice);
    m.box(x, y + 0.625, front + 0.042, step - 0.223, 1.069, 0.055, 0xfce2cd, finish.panel);
    if (!upper && Math.abs(x) < 3.1) {
      m.panel(x, y + 1.923, front + 0.114, 2.44, 3.798, dark);
      for (const j of sides)
        m.box(x + j * 1.028, y + 1.937, front + 0.149, 0.381, 3.864, 0.104, 0xfffaf5, finish.panel);
    }
    for (const j of sides) {
      m.box(x + j * step * 0.246, y + h * 0.446, front + 0.086, 0.088, h * 0.678, 0.155, vermilion);
    }
    m.panel(x, y + h - 1.105, front + 0.186, step - 0.129, 0.547, 0xfffaee, finish.frieze);
  }
  for (let i = 0; i <= bays; i++) {
    const x = step * (i - bays / 2);
    m.post(x, y, front + 0.351, 0.193, h - 0.547, vermilion, 8, 0.195, finish.lacquer);
    m.post(x, y, front + 0.351, 0.242, 0.263, stone, 7);
    m.post(x, y + h - 1.632, front + 0.351, 0.221, 0.114, gold, 8);
    m.box(x, y + h - 1.107, front + 0.437, 0.648, 0.272, 0.77, cinnabar);
    m.box(x, y + h - 0.916, front + 0.483, 0.435, 0.191, 1.25, vermilion);
  }
  for (const offset of [0.287, 1.224, h - 1.431, h - 0.736]) {
    if (upper || offset > 1.3) {
      m.box(0, y + offset, front + 0.218, width + 0.48, 0.184, 0.245, vermilion);
    } else {
      for (const j of sides) m.box(j * 10.216, y + offset, front + 0.218, 11.944, 0.184, 0.245, vermilion);
    }
  }
  for (const j of sides) {
    for (let i = -2; i <= 2; i++) {
      const z = i * front * 0.39;
      m.panel(
        j * (width / 2 + 0.026),
        y + h * 0.428,
        z,
        front * 0.293,
        h * 0.543,
        0xffece2,
        finish.lattice,
        (j * Math.PI) / 2,
      );
      m.post(j * (width / 2 + 0.144), y, z + front * 0.18, 0.164, h - 0.377, vermilion, 6);
    }
    m.box(j * (width / 2 + 0.226), y + h - 1.26, 0, 0.16, 0.213, front * 2.109, vermilion);
  }
}

function centralGable(m: Architecture) {
  const crown = (x: number) => 8.731 + 2.723 * Math.exp(-0.107 * x * x) + 0.377 * (x / 6.14) ** 6;
  const p = (x: number, inset: number, dy: number): Point => [x, crown(x) + dy - inset * 0.217, 11.226 - inset];
  for (let i = 0; i < 36; i++) {
    const x = (i - 18) * 0.344,
      b = x + 0.344;
    m.face(
      p(x, 0, 0),
      p(b, 0, 0),
      p(b, 4.27, 0),
      p(x, 4.27, 0),
      0xfff3e8,
      finish.tile,
      1,
      (i % 8) / 8,
      ((i % 8) + 1) / 8,
    );
    m.face([x, 7.945, 11.11], [b, 7.945, 11.11], p(b, 0.11, -0.127), p(x, 0.11, -0.127), cinnabar);
    m.face(p(x, 0, -0.47), p(b, 0, -0.47), p(b, 0, -0.038), p(x, 0, -0.038), dark);
    for (const dy of [-0.45, -0.056]) {
      m.rod(p(x, -0.019, dy), p(b, -0.019, dy), 0.078, dy < -0.2 ? gold : white, 5, 0.078, 0, false);
    }
    m.rod(p(x, 0, 0.003), p(x, 4.3, 0.003), 0.073, clay, 5);
  }
  m.box(0, 7.948, 9.452, 11.877, 0.392, 3.552, vermilion);
  m.panel(0, 7.958, 11.241, 10.56, 0.361, 0xfff4ec, finish.frieze);
  m.panel(0, 9.277, 11.145, 1.667, 1.707, 0xfff9ef, finish.crest);
  for (const j of sides) {
    const vine = (t: number, dy = 0): Point => [
      j * (1.011 + t * 2.115),
      9.051 - 0.744 * t + Math.sin(t * 13.6) * 0.126 + dy,
      11.19,
    ];
    for (let k = 0; k < 18; k++) {
      m.rod(vine(k / 18), vine((k + 1) / 18), 0.071, gold, 5, 0.066, 0, false);
      if (k % 3 === 0) m.rod(vine(k / 18), vine(k / 18, 0.224), 0.088, ochre, 5, 0.017);
    }
    for (const offset of [2.19, 4.921]) {
      const x = j * offset;
      m.post(x, 3.257, 10.219, 0.378, 0.728, stone);
      m.post(x, 3.963, 10.219, 0.239, 3.896, vermilion, 12, 0.234, finish.lacquer);
      for (const y of [4.032, 7.342, 7.685]) m.post(x, y, 10.219, 0.304, 0.144, gold, 8);
      m.box(x, 7.538, 10.165, 1.046, 0.189, 1.446, shadow);
      m.box(x, 7.667, 10.257, 0.806, 0.185, 1.704, vermilion);
    }
    const x = j * 3.641;
    m.post(x, 3.248, 11.61, 0.58, 0.446, stone, 8);
    m.post(x, 3.656, 11.61, 0.34, 3.679, stone, 10, 0.311, finish.plaster);
    const coil = (t: number): Point => [
      x + j * 0.369 * Math.cos(t * 11),
      3.918 + t * 3.201,
      11.61 + 0.36 * Math.sin(t * 11),
    ];
    for (let k = 0; k < 24; k++) m.rod(coil(k / 24), coil((k + 1) / 24), 0.136, 0xbcb6a2, 6, 0.141, 0, false);
    m.rod([x, 7.198, 11.61], [x - j * 0.207, 7.067, 12.46], 0.345, stone, 8, 0.187);
    m.rod([x, 6.869, 11.61], [x - j * 0.204, 6.718, 12.33], 0.188, stone, 7, 0.101);
  }
}

export function shuriCastle(m: Architecture) {
  terrace(m);
  for (const upper of [false, true]) {
    facade(m, upper);
    hippedRoof(m, upper);
  }
  centralGable(m);
}
