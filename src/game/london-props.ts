import * as T from 'three';
import { randomSource } from './kyoto-atlas';
import { Architecture, type Point, sides } from './kyoto-geometry';
import { londonAtlas, londonTile as t, shopColors } from './london-prop-atlas';
import { bus, cab } from './london-prop-vehicles';

const ivory = 0xf3e4ca,
  white = 0xffffff,
  iron = 0x242b2e,
  copper = 0xb99a60;
const red = 0xcf2324,
  shadow = 0x5e1518,
  sandstone = 0xc2ad90;
const turn = Math.PI / 2;

function shop(m: Architecture, id: number, reduced: boolean) {
  const color = shopColors[id % 8];
  m.box(0, 1.98, -0.778, 11.96, 3.96, 0.182, color);
  m.box(0, 0.133, -0.514, 11.98, 0.266, 0.39, 0x57524b, t.masonry);
  for (const side of sides) {
    for (const pos of [2.236, 4.45]) {
      const x = side * pos;
      m.panel(x, 1.754, -0.669, 2.11, 2.28, white, t.shop + ((id + (side > 0 ? 1 : 0)) % 4));
      if (!reduced) {
        m.box(x, 0.585, -0.555, 2.22, 0.113, 0.387, color);
        m.box(x, 0.424, -0.646, 1.937, 0.224, 0.113, color);
        m.box(x, 2.475, -0.594, 2.17, 0.094, 0.172, color);
      }
    }
    m.panel(side * 0.515, 1.537, -0.653, 1.011, 2.811, white, t.door);
    for (const pos of [1.092, 3.34, 5.724]) {
      const x = pos * side;
      const w = pos > 5 ? 0.485 : 0.157;
      m.box(x, 1.547, -0.571, w, 3.089, 0.305, color);
      if (!reduced) {
        m.box(x, 0.312, -0.515, w + 0.058, 0.61, 0.387, color);
        m.box(x, 2.937, -0.517, w + 0.058, 0.193, 0.384, color);
        m.box(x, 2.832, -0.469, w + 0.028, 0.039, 0.332, copper);
      }
    }
    if (id % 3 === 2) {
      m.box(3.345 * side, 2.772, -0.367, 4.26, 0.048, 0.661, white, t.awning, 0.34);
      m.panel(3.345 * side, 2.561, -0.046, 4.26, 0.244, white, t.awning);
    }
  }
  m.box(0, 3.403, -0.496, 11.655, 0.81, 0.403, color);
  m.panel(0, 3.411, -0.288, 8.73, 0.773, white, t.sign + (id % 8));
  for (const y of [3.045, 3.773]) m.box(0, y, -0.278, 11.62, 0.062, 0.108, copper);
  m.box(0, 3.928, -0.477, 12, 0.22, 0.871, ivory);
  if (reduced) return;
  for (const side of sides) {
    const x = 5.382 * side;
    m.box(x, 3.379, -0.391, 0.442, 0.773, 0.392, color);
    m.box(x, 3.378, -0.182, 0.33, 0.658, 0.081, copper);
    m.rod([x, 2.962, -0.555], [x, 2.881, -0.158], 0.026, iron, 6);
    m.post(x, 2.534, -0.158, 0.132, 0.275, white, 6, 0.15, t.lantern);
    m.post(x, 2.801, -0.158, 0.156, 0.107, iron, 6, 0.037);
    m.post(x, 2.488, -0.158, 0.132, 0.047, iron, 6);
    m.box(0.107 * side, 1.413, -0.612, 0.036, 0.32, 0.084, copper);
  }
}

function sash(m: Architecture, x: number, y: number, id: number, style: number, reduced: boolean) {
  const w = style === 1 ? 1.63 : 1.396;
  const frame = style === 1 ? 0xf2e6cd : 0xd4bc9b;
  m.panel(x, y, -0.799, w + 0.2, 2.365, 0x4a3d36);
  m.panel(x, y, -0.784, w, 2.199, white, t.sash + (id % 3));
  if (reduced) {
    m.panel(x, y - 1.159, -0.599, w + 0.36, 0.143, frame);
    m.panel(x, y + 1.158, -0.599, w + 0.303, 0.19, frame);
    return;
  }
  m.box(x, y - 1.159, -0.685, w + 0.36, 0.143, 0.394, frame);
  const lintel = y + 1.158;
  m.box(x, lintel, -0.694, w + 0.303, 0.19, 0.34, frame);
  for (const side of sides) m.box(x + side * (w / 2 + 0.045), y, -0.733, 0.113, 2.225, 0.166, frame);
  m.box(x, y + 0.02, -0.723, w, 0.067, 0.082, style === 2 ? iron : ivory);
  if (style === 0) {
    // 磚拱與拱心石。
    const p = (i: number, r: number): Point => [x + r * Math.cos(i), lintel - 0.51 + r * Math.sin(i), -0.51];
    for (let k = 0; k < 9; k++) {
      const a = 0.61 + k * 0.214;
      const b = a + 0.208;
      m.face(p(a, 0.927), p(b, 0.927), p(b, 0.765), p(a, 0.765), k === 4 ? ivory : 0xc48c69);
    }
  } else {
    m.box(x, lintel + 0.12, -0.608, w + 0.532, 0.09, 0.518, frame);
    m.box(x, lintel, -0.5, 0.266, 0.273, 0.199, ivory);
  }
}

function house(m: Architecture, seed: number, reduced: boolean) {
  const id = Math.abs(Math.floor(seed));
  const style = id % 3;
  const wall = [t.brick, t.stone, t.buff][style];
  const tint = [0xfff2e3, 0xf5eddf, 0xe9e0d6][Math.floor(id / 3) % 3];
  const stories = 3 + (id % 2);
  const rise = 3.13 + 0.09 * (id % 5);
  const roof = 4 + stories * rise;
  const depth = 9.18;
  // 正面、側牆與後牆分開鋪面，讓各樓層的磚塊大小一致。
  for (let level = -1; level < stories; level++) {
    const h = level < 0 ? 4 : rise;
    const y = level < 0 ? 2 : 4 + h * (level + 0.5);
    if (level >= 0) {
      for (let bay = 0; bay < 4; bay++) {
        const x = bay * 3 - 4.5;
        m.panel(x, y, -0.82, 3, h, tint, wall);
        sash(m, x, y - 0.044, id + level * 7 + bay * 5, style, reduced);
      }
      if (style !== 2 || level === 0) m.box(0, y - h / 2 + 0.069, -0.669, 12, 0.148, 0.374, ivory);
    }
    for (const side of sides) {
      for (let i = 0; i < 3; i++) {
        const z = -0.82 - ((i + 0.5) * depth) / 3;
        m.panel(side * 5.951, y, z, depth / 3, h, tint, wall, side * turn);
        if (i !== 1 || level < 0) {
          m.panel(side * 5.957, y, z, 1.34, 2.04, white, t.sash + ((id + i) % 3), side * turn);
          if (!reduced) m.box(side * 5.944, y - 1.074, z, 0.112, 0.097, 1.62, sandstone);
        }
      }
    }
    m.panel(0, y, -10, 11.902, h, tint, wall, Math.PI);
  }
  shop(m, id, reduced);
  for (const side of sides) {
    m.box(5.697 * side, (4 + roof) / 2, -0.706, 0.502, roof - 4, 0.252, ivory, t.masonry);
    if (!reduced) m.post(5.347 * side, 4, -0.716, 0.058, roof - 4, 0x3b4142, 6);
    if (style !== 0) {
      m.box(3 * side, 4.384, -0.445, 5.41, 0.143, 0.815, ivory);
      m.panel(3 * side, 4.877, -0.036, 5.4, 0.934, white, t.ironwork);
      m.box(3 * side, 5.337, -0.044, 5.435, 0.067, 0.084, iron);
    }
  }
  m.box(0, roof - 0.137, -5.098, 12, 0.273, 9.801, sandstone);
  m.box(0, roof + 0.039, -5.118, 12, 0.166, 9.751, ivory);
  if (!reduced)
    for (let j = 0; j < 20; j++) m.box(j * 0.587 - 5.58, roof - 0.336, -0.569, 0.216, 0.174, 0.365, ivory);
  const ridge = roof + (style === 2 ? 1.79 : 2.24);
  const left: Point = [-5.943, roof + 0.12, -0.772],
    right: Point = [5.943, roof + 0.12, -0.772];
  const backLeft: Point = [-5.943, roof + 0.12, -9.916],
    backRight: Point = [5.943, roof + 0.12, -9.916];
  const a: Point = [-5.943, ridge, -4.887],
    b: Point = [5.943, ridge, -4.887];
  m.face(left, right, b, a, white, t.slate);
  m.face(backRight, backLeft, a, b, white, t.slate);
  m.face(right, backRight, b, b, tint, wall);
  m.face(backLeft, left, a, a, tint, wall);
  for (const side of sides) {
    const x = side * 4.325;
    m.box(x, roof + 1.523, -4.095, 1.021, 2.904, 0.739, 0xd6a088, t.brick);
    m.box(x, roof + 3.031, -4.095, 1.193, 0.167, 0.856, sandstone);
    for (const off of [-0.25, 0.25]) m.post(x + off, roof + 3.051, -4.095, 0.157, 0.474, 0x934934, 7, 0.116);
  }
  if (style === 1) m.box(0, roof + 0.43, -0.698, 11.86, 0.66, 0.334, ivory, t.masonry);
  if (style === 0 || reduced) return;
  for (let i = -1; i <= 1; i++) {
    m.box(i * 3.32, roof + 0.927, -2.001, 1.562, 1.531, 1.798, 0x605653, t.slate);
    m.panel(i * 3.32, roof + 1.004, -1.096, 1.176, 1.266, white, t.darkSash);
    m.box(i * 3.32, roof + 1.712, -2, 1.848, 0.134, 2.249, 0x4b5254);
  }
}

function phone(m: Architecture) {
  m.box(0, 0.068, 0, 0.968, 0.136, 0.968, iron);
  m.box(0, 1.161, 0, 0.871, 2.083, 0.871, red);
  for (let i = 0; i < 4; i++) {
    const angle = i * turn;
    const panel = (height: number, w: number, h: number, tile: number) =>
      m.panel(0.441 * Math.sin(angle), height, 0.441 * Math.cos(angle), w, h, white, tile, angle);
    panel(1.16, 0.689, 1.491, t.booth);
    panel(2.045, 0.749, 0.168, t.telephone);
    const x = Math.sin(angle) * 0.392,
      z = Math.cos(angle) * 0.392;
    m.box(x + z, 1.148, z - x, 0.119, 2.041, 0.119, red);
    m.box(x + z, 0.264, z - x, 0.127, 0.256, 0.127, 0xaa1e1d);
  }
  m.box(0, 1.949, 0, 0.936, 0.057, 0.936, shadow);
  m.box(0.362, 1.094, 0.48, 0.048, 0.256, 0.079, copper);
  m.box(0, 2.178, 0, 0.956, 0.098, 0.956, red);
  for (let i = 0; i < 6; i++) {
    const width = 0.943 * Math.sqrt(1 - (i / 6) ** 2);
    m.box(0, 2.224 + 0.042 * i, 0, width, 0.045, width, red);
  }
  for (const s of sides) m.panel(0, 2.287, s * 0.471, 0.176, 0.144, white, t.crest, s < 0 ? Math.PI : 0);
}

function postbox(m: Architecture) {
  m.post(0, 0, 0, 0.298, 0.225, iron, 16, 0.265);
  m.post(0, 0.218, 0, 0.265, 1.092, red, 16);
  m.post(0, 1.286, 0, 0.313, 0.105, red, 16);
  m.post(0, 1.39, 0, 0.311, 0.084, red, 16, 0.138);
  m.box(0, 1.135, 0.251, 0.315, 0.074, 0.044, 0x1b1315);
  m.box(0, 1.193, 0.273, 0.339, 0.045, 0.11, shadow);
  m.panel(0, 0.905, 0.269, 0.223, 0.278, white, t.mail);
  m.panel(0, 0.504, 0.268, 0.163, 0.176, white, t.crest);
}

function lamp(m: Architecture) {
  m.post(0, 0, 0, 0.208, 0.113, iron, 10);
  m.post(0, 0.104, 0, 0.158, 0.863, iron, 10, 0.133);
  m.post(0, 0.963, 0, 0.147, 0.218, iron, 10, 0.087);
  m.post(0, 1.168, 0, 0.092, 3.169, iron, 10, 0.056);
  for (const [y, r] of [
    [0.153, 0.177],
    [0.885, 0.154],
    [1.188, 0.107],
    [3.946, 0.083],
    [4.308, 0.128],
  ]) {
    m.post(0, y, 0, r, 0.056, iron, 10);
    m.post(0, y + 0.051, 0, r * 0.94, 0.023, copper, 10);
  }
  m.rod([-0.377, 4.051, 0], [0.377, 4.051, 0], 0.031, iron, 6);
  for (const side of sides) {
    m.post(side * 0.369, 4.013, 0, 0.047, 0.074, copper, 6);
    m.rod([0, 3.766, 0], [0.264 * side, 4.051, 0], 0.019, iron, 5);
  }
  m.post(0, 4.341, 0, 0.179, 0.094, iron, 6, 0.238);
  m.post(0, 4.427, 0, 0.227, 0.692, white, 6, 0.358, t.lantern);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    m.rod(
      [0.231 * Math.sin(a), 4.424, 0.231 * Math.cos(a)],
      [0.363 * Math.sin(a), 5.133, 0.363 * Math.cos(a)],
      0.019,
      iron,
      5,
    );
  }
  m.post(0, 5.113, 0, 0.415, 0.077, iron, 6);
  m.post(0, 5.188, 0, 0.407, 0.218, iron, 6, 0.086);
  m.post(0, 5.403, 0, 0.091, 0.167, copper, 8, 0.009);
}

function tree(m: Architecture, seed: number, reduced: boolean) {
  const rand = randomSource(51489 + seed * 6931);
  const x = (rand() - 0.5) * 0.73,
    z = (rand() - 0.5) * 0.73;
  const branch: Point = [x, 3.17 + rand() * 0.61, z];
  const brown = 0xcbb99e;
  m.rod([0, 0, 0], [x * 0.16, 0.672, z * 0.19], 0.373, brown, 9, 0.254, t.bark);
  m.rod([x * 0.16, 0.66, z * 0.19], branch, 0.263, brown, 9, 0.186, t.bark);
  const crowns = reduced ? 8 : 13;
  const spin = rand() * Math.PI;
  for (let i = 0; i < crowns; i++) {
    const a = i * 2.4 + spin;
    const fraction = i / (crowns - 1);
    const reach = (1 - fraction ** 2) * (1.63 + rand() * 0.947);
    const cx = x + Math.cos(a) * reach,
      cz = z + Math.sin(a) * reach;
    const y = branch[1] + 1.85 + fraction * 3.157 + rand() * 0.54;
    const fork: Point = [x + reach * Math.cos(a) * 0.611, y * 0.69, z + reach * Math.sin(a) * 0.611];
    m.rod(branch, fork, 0.088, brown, 5, 0.046, t.bark, false);
    m.rod(fork, [cx, y, cz], 0.053, brown, 4, 0.013, t.bark, false);
    const diameter = (reduced ? 4.891 : 4.186) - fraction * 0.564;
    const tint = i < 4 ? 0xc8c594 : i < 9 ? 0xe4edba : 0xfff4bf;
    for (let j = 0; j < (reduced ? 2 : 3); j++) {
      m.panel(
        cx,
        y,
        cz,
        diameter,
        diameter * 0.933,
        tint,
        t.leaves + ((i + j) % 3),
        a + (j * Math.PI) / (reduced ? 2 : 3),
      );
    }
    if (!reduced) {
      const r = diameter * 0.465;
      m.face(
        [cx - r, y - 0.98, cz + r],
        [cx + r, y - 0.42, cz + r],
        [cx + r, y + 0.8, cz - r],
        [cx - r, y + 0.24, cz - r],
        tint,
        t.leaves + (i % 3),
      );
    }
  }
}

export function createLondonProps() {
  const map = londonAtlas();
  const shell = new T.MeshLambertMaterial({ map, vertexColors: true, alphaTest: 0.36 });
  const vehicle = new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.36, metalness: 0.12 });
  const foliage = new T.MeshLambertMaterial({ map, vertexColors: true, side: T.DoubleSide, alphaTest: 0.4 });
  function build(name: string, draw: (m: Architecture) => void, material: T.Material = shell) {
    const m = new Architecture();
    draw(m);
    return m.build(material, name);
  }
  return {
    house: (seed: number, reduced = false) => build('london-terrace-' + seed, (m) => house(m, seed, reduced)),
    bus: () => build('london-double-decker', bus, vehicle),
    cab: () => build('london-black-cab', cab, vehicle),
    postbox: () => build('london-pillar-box', postbox),
    phone: () => build('london-phone-box', phone),
    lamp: () => build('london-cast-iron-lamp', lamp),
    tree: (seed: number, reduced = false) =>
      build('london-plane-' + seed, (m) => tree(m, seed, reduced), foliage),
  };
}
