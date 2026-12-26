import * as T from 'three';
import { randomSource } from './kyoto-atlas';
import { Architecture, type Point, sides } from './kyoto-geometry';
import { islandAtlas, tile } from './okinawa-prop-atlas';
import { island, lamp, palm, shrub } from './okinawa-prop-nature';

const cream = 0xfff4de,
  charcoal = 0x303736,
  timber = 0x7e5140,
  coral = 0xc95930;

// A seated pair of protective ceramic lions. Their muzzles and curled tails face the lane.
function shisa(m: Architecture, x: number, y: number, z: number, side: number) {
  const clay = 0xcc653b;
  m.box(x, y + 0.042, z, 0.48, 0.092, 0.47, 0x9d412b);
  m.post(x, y + 0.081, z - 0.026, 0.172, 0.39, clay, 7, 0.121);
  m.post(x, y + 0.375, z + 0.052, 0.199, 0.294, clay, 8, 0.173);
  m.box(x, y + 0.456, z + 0.207, 0.251, 0.104, 0.165, side === 1 ? 0x66271f : 0xa64f31);
  m.box(x, y + 0.519, z + 0.236, 0.205, 0.078, 0.116, 0xe2804d);
  m.box(x, y + 0.557, z + 0.292, 0.086, 0.056, 0.054, 0x552e2b);
  for (const dir of sides) {
    const dx = x + dir * 0.106;
    m.post(dx, y + 0.084, z + 0.136, 0.068, 0.226, clay, 5, 0.053);
    m.post(dx, y + 0.635, z + 0.024, 0.082, 0.143, clay, 5, 0.015);
    m.box(dx, y + 0.582, z + 0.204, 0.07, 0.052, 0.056, 0xffefe3);
    m.box(dx, y + 0.585, z + 0.235, 0.034, 0.038, 0.018, 0x40231c);
  }
  m.rod([x, y + 0.138, z - 0.083], [x + 0.23 * side, y + 0.288, z - 0.14], 0.048, clay, 5, 0.063);
  m.rod([x + 0.23 * side, y + 0.288, z - 0.14], [x + 0.21 * side, y + 0.476, z - 0.176], 0.063, clay, 5, 0.029);
}

function hipRoof(m: Architecture, y: number, reduced: boolean) {
  const left: Point = [-4.08, y, 0.11],
    right: Point = [4.08, y, 0.11];
  const backLeft: Point = [-4.08, y, -7.98],
    backRight: Point = [4.08, y, -7.98];
  const a: Point = [-1.47, y + 1.48, -3.94],
    b: Point = [1.47, y + 1.48, -3.94];
  m.box(0, y - 0.146, -3.921, 8.02, 0.245, 7.97, timber, tile.cedar);
  m.face(left, right, b, a, 0xffede5, tile.tileRoof);
  m.face(right, backRight, b, b, 0xfad6c3, tile.tileRoof);
  m.face(backRight, backLeft, a, b, 0xffede5, tile.tileRoof);
  m.face(backLeft, left, a, a, 0xfad6c3, tile.tileRoof);
  for (const [from, to] of [
    [left, a],
    [right, b],
    [backLeft, a],
    [backRight, b],
    [a, b],
  ]) {
    m.rod(from, to, 0.16, cream, 6);
    m.rod([from[0], from[1] + 0.094, from[2]], [to[0], to[1] + 0.094, to[2]], 0.119, coral, 6);
  }
  m.box(0, y - 0.037, 0.124, 8.15, 0.14, 0.185, 0xf8e1c8);
  if (reduced) return;
  for (let i = -15; i <= 15; i++) {
    const x = i * 0.256;
    m.rod([x, y + 0.012, 0.193], [x * 0.36, y + 1.437, -3.91], 0.069, i % 3 ? 0xd36238 : 0xc35732, 5, 0.043);
    m.box(x, y - 0.276, 0.02, 0.104, 0.093, 0.315, 0x57382b);
  }
  for (const side of sides) shisa(m, side * 1.1, y + 1.59, -3.94, side);
}

function windows(m: Architecture, base: number, z: number, trim: number, classic: boolean, reduced: boolean) {
  for (let j = -1; j < 2; j++) {
    const x = j * 2.26;
    m.box(x, base + 1.36, z, 2.084, 2.165, 0.096, trim);
    m.panel(x, base + 1.37, z + 0.052, 1.944, 2.013, 0xffffff, classic ? tile.lattice : tile.glass);
    if (!reduced) {
      m.box(x, base + 1.371, z + 0.089, 0.061, 2.056, 0.057, trim);
      m.box(x, base + 0.307, z + 0.138, 2.148, 0.102, 0.273, trim);
      m.box(x, base + 2.407, z + 0.117, 2.156, 0.083, 0.214, trim);
    }
  }
}
function balcony(m: Architecture, y: number, trim: number, style: number, reduced: boolean) {
  m.box(0, y, -0.772, 7.83, 0.197, 1.545, cream, tile.stucco);
  if (style === 0) {
    m.box(0, y + 0.672, -0.113, 7.72, 1.01, 0.148, 0xfffaf1, tile.breezeBlock);
  } else {
    m.box(0, y + 0.326, -0.113, 7.72, 0.481, 0.126, trim, tile.stucco);
    const spacing = reduced ? 0.548 : 0.226;
    for (let x = -3.67; x < 3.69; x += spacing) m.box(x, y + 0.805, -0.112, 0.045, 0.585, 0.048, trim);
  }
  m.box(0, y + 1.125, -0.102, 7.77, 0.079, 0.124, trim);
  for (const side of sides) m.box(side * 3.79, y + 0.625, -0.702, 0.135, 1.17, 1.328, cream, tile.stucco);
  if (style === 2 && !reduced) m.panel(1.74, y + 0.689, -0.028, 2.38, 0.837, 0xf1efe9, tile.laundry);
}

function storefront(m: Architecture, id: number, classic: boolean, trim: number, reduced: boolean) {
  const z = -1.35;
  windows(m, 0, z, trim, classic, reduced);
  m.box(0, 2.675, -0.295, 3.778, 0.733, 0.182, timber, tile.cedar);
  m.panel(0, 2.679, -0.198, 3.637, 0.682, 0xffffff, tile.sign + (id % 8));
  if (classic) {
    m.box(0, 2.361, -0.664, 7.86, 0.115, 1.648, 0xfff4ea, tile.tileRoof, 0.193);
    m.box(0, 2.166, 0.139, 7.885, 0.165, 0.153, 0xb64b2a);
    m.panel(0, 1.703, -0.306, 2.268, 0.805, 0xfdf5de, id % 4 === 0 ? tile.curtain : tile.textile + (id % 3));
    for (const side of sides) m.panel(side * 2.296, 1.636, -0.991, 1.894, 0.911, cream, tile.blind);
  } else {
    m.box(0, 2.087, -0.504, 6.915, 0.106, 1.88, 0xffffff, tile.awning, 0.25);
    m.panel(0, 1.73, 0.42, 6.906, 0.275, 0xf3ebdb, tile.awning);
  }
  for (const side of sides) {
    m.box(side * 3.495, 1.512, -0.274, 0.193, 3.06, 0.224, trim, classic ? tile.cedar : tile.stucco);
    m.box(side * 1.33, 1.348, z + 0.029, 0.116, 2.667, 0.146, trim);
  }
  if (reduced) return;
  if (id % 4 !== 2) {
    const x = id % 2 ? 3.16 : -3.16;
    const color = classic ? 0x693822 : 0xf1ebd1;
    m.box(x, 3.52, 0.153, 0.113, 0.073, 0.693, color);
    m.box(x, 3.51, 0.611, 0.128, 1.667, 0.659, color);
    for (const side of sides)
      m.panel(
        x + side * 0.068,
        3.519,
        0.611,
        0.584,
        1.569,
        0xffffff,
        tile.banner + (id % 8),
        (side * Math.PI) / 2,
      );
  }
  const vendX = (id % 2 ? 1 : -1) * 2.695;
  m.box(vendX, 1.008, -0.52, 0.921, 1.831, 0.725, id % 3 ? 0x17818c : 0xc94736);
  m.panel(vendX, 1.474, -0.149, 0.861, 0.722, 0xffffff, tile.drinks);
  m.box(vendX + 0.254, 0.912, -0.146, 0.198, 0.171, 0.067, charcoal);
  m.box(vendX - 0.059, 0.443, -0.146, 0.667, 0.218, 0.072, 0x253234);
  const menuX = -vendX;
  m.box(menuX, 0.643, -0.219, 0.745, 1.134, 0.149, 0x895234, tile.cedar, -0.18);
  m.box(menuX, 0.664, -0.12, 0.67, 0.965, 0.037, 0x203d3c, 0, -0.18);
  for (let k = 0; k < 6; k++)
    m.box(menuX - 0.022, 0.955 - 0.126 * k, -0.036 - 0.023 * k, 0.46 - 0.056 * (k % 3), 0.021, 0.018, cream);
  for (const side of sides) {
    const x = side * 3.56;
    m.post(x, 0.094, 0.177, 0.191, 0.486, 0x9f5942, 8, 0.251);
    m.post(x, 0.488, 0.177, 0.28, 0.108, 0xd28b59, 8);
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4;
      m.rod(
        [x, 0.58, 0.177],
        [x + 0.27 * Math.sin(a), 0.93 + 0.217 * Math.cos(a * 0.8), 0.177 + 0.26 * Math.cos(a)],
        0.079,
        0x568236,
        4,
        0.002,
        0,
        false,
      );
    }
  }
}

function house(m: Architecture, seed: number, reduced: boolean) {
  const id = Math.abs(Math.floor(seed));
  const random = randomSource(1558 + id * 57347);
  const classic = id % 3 === 0 || id % 8 === 7;
  const floors = classic || id % 2 ? 2 : 3;
  const shop = classic || id % 5 !== 4;
  const height = floors * 3.011;
  const trim = classic ? 0x78503a : [0x155965, 0x346a92, 0xefe6cf, 0x557466, 0x6c8c90][id % 5];
  const wall = classic ? 0xf6ddae : [0xe9f1ea, 0xeff1ed, 0xffdbad, 0xc2e4dd, 0xfaf5dc][id % 5];
  m.box(0, 0.083, -3.92, 7.952, 0.193, 8.113, 0xb8a88e, tile.stone);
  m.box(0, height * 0.5, -4.6, 7.51, height, 6.43, wall, tile.stucco);
  for (const side of sides) {
    m.box(side * 3.694, height * 0.5, -1.207, 0.26, height, 1.84, wall, tile.stucco);
    if (!reduced) m.post(side * 3.85, 0, -1.41, 0.065, height, 0x696963, 6);
    for (let floor = 0; floor < floors; floor++) {
      const y = floor * 3.011;
      for (const depth of [-3.01, -5.63]) {
        m.panel(
          side * 3.762,
          y + 1.662,
          depth,
          1.84,
          1.43,
          0xd8d9ce,
          classic ? tile.lattice : tile.glass,
          (side * Math.PI) / 2,
        );
        m.box(side * 3.78, y + 0.924, depth, 0.17, 0.092, 1.911, trim);
        m.box(side * 3.772, y + 2.54, depth, 0.309, 0.118, 2.129, trim);
      }
    }
  }
  if (shop) storefront(m, id, classic, trim, reduced);
  else {
    windows(m, 0, -1.35, trim, false, reduced);
    m.box(0, 0.43, -0.174, 7.84, 0.84, 0.35, 0xeee8d1, tile.stone);
    m.box(0, 1.033, -0.174, 7.74, 0.432, 0.236, cream, tile.breezeBlock);
  }
  for (let i = 1; i < floors; i++) {
    const y = 3.011 * i;
    windows(m, y, -1.342, trim, classic, reduced);
    balcony(m, y, trim, classic ? 1 : (id + i) % 3, reduced);
    if (!classic && !reduced) {
      m.box(-2.89, y + 1.738, -1.134, 0.832, 0.62, 0.436, cream);
      m.panel(-2.89, y + 1.738, -0.909, 0.779, 0.548, 0xffffff, tile.grille);
    }
  }
  if (classic) {
    hipRoof(m, height, reduced);
    m.box(0, height - 0.19, -0.47, 7.986, 0.16, 0.785, timber, tile.cedar);
    if (!reduced) for (const side of sides) shisa(m, side * 3.412, 2.985, -0.093, side);
  } else {
    m.box(0, height, -3.91, 7.94, 0.244, 7.994, 0xf5efe2, tile.stucco);
    m.box(0, height + 0.325, -0.119, 7.87, 0.552, 0.16, wall, tile.stucco);
    m.box(0, height + 0.612, -0.119, 7.952, 0.094, 0.211, trim);
    for (const side of sides)
      m.box(side * 3.821, height + 0.304, -3.91, 0.168, 0.531, 7.834, wall, tile.stucco);
    const x = random() * 3.613 - 1.895;
    m.box(x, height + 0.728, -4.708, 3.185, 1.636, 2.628, wall, tile.stucco);
    m.box(x, height + 1.581, -4.708, 3.291, 0.138, 2.872, trim);
    m.panel(x, height + 0.8, -3.382, 1.096, 1.418, cream, tile.screen);
    const tank = x < 0 ? 2.417 : -2.417;
    m.post(tank, height + 0.128, -1.816, 0.646, 1.845, 0x9ea69f, 12, 0.649);
    for (const y of [0.17, 0.908, 1.91]) m.post(tank, height + y, -1.816, 0.678, 0.099, cream, 12);
    if (!reduced) {
      m.post(tank, height + 1.98, -1.816, 0.273, 0.14, charcoal, 8);
      m.post(x, height + 1.6, -4.667, 0.034, 1.913, charcoal, 5);
      for (let i = 0; i < 3; i++) m.box(x, height + 3.094 + i * 0.176, -4.667, 1.762, 0.028, 0.037, charcoal);
    }
  }
}

export function createIslandProps() {
  const map = islandAtlas();
  const solid = new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.83 });
  const green = new T.MeshLambertMaterial({
    map,
    vertexColors: true,
    side: T.DoubleSide,
    alphaTest: 0.36,
    emissiveMap: map,
    emissive: 0xffffff,
    emissiveIntensity: 0.083,
  });
  function build(name: string, organic: boolean, draw: (m: Architecture) => void) {
    const m = new Architecture();
    draw(m);
    return m.build(organic ? green : solid, name);
  }
  return {
    palm: (seed: number, reduced = false) => build('palm-' + seed, true, (m) => palm(m, seed, reduced)),
    shrub: (seed: number, reduced = false) => build('hibiscus-' + seed, true, (m) => shrub(m, seed, reduced)),
    island: (seed: number, reduced = false) => build('islet-' + seed, true, (m) => island(m, seed, reduced)),
    house: (seed: number, reduced = false) => build('ryukyu-' + seed, false, (m) => house(m, seed, reduced)),
    lamp: () => build('coastal-lamp', false, lamp),
  };
}
