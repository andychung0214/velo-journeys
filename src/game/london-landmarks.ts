import * as THREE from 'three';
import { Architecture, type Point, sides } from './kyoto-geometry';
import { londonMaterial, tile } from './london-detail-material';
import { hip, westminster } from './london-detail-westminster';
import { towerBridge, towerStructure } from './london-detail-bridge';

const tau = 2 * Math.PI;
const white = 0xf7fcff,
  steel = 0xc3d0d5;
const portland = 0xfff0d3,
  trim = 0xe0d4bf,
  recess = 0x988f81;
const lead = 0x59696d,
  gold = 0xe8b44a;

/** Rounded observation pods ride outside the rim, with their long axis parallel to the spindle. */
function capsule(m: Architecture, x: number, y: number) {
  const p = (i: number, r: number, depth: number): Point => [
    x + Math.cos((i * tau) / 10) * r * 1.12,
    y + Math.sin((i * tau) / 10) * r,
    depth,
  ];
  const hoops = [
    [0.064, -2.076],
    [0.794, -1.72],
    [1, -1.186],
    [1, 1.186],
    [0.794, 1.72],
    [0.064, 2.076],
  ];
  for (let i = 0; i < 10; i++) {
    for (let j = 0; j < hoops.length - 1; j++) {
      const [r, z] = hoops[j],
        [r2, z2] = hoops[j + 1];
      const top = i === 2 || i === 7;
      m.face(
        p(i, r, z),
        p(i + 1, r, z),
        p(i + 1, r2, z2),
        p(i, r2, z2),
        top ? steel : white,
        top ? 0 : tile.glass,
      );
    }
    for (const j of sides) {
      const z = j * 1.186;
      m.face(
        p(i, 1.024, z - 0.058),
        p(i + 1, 1.024, z - 0.058),
        p(i + 1, 1.024, z + 0.058),
        p(i, 1.024, z + 0.058),
        white,
      );
    }
  }
  m.box(x, y - 0.875, 0, 0.968, 0.19, 3.018, steel);
  m.box(x, y, 0, 2.265, 0.085, 2.589, white);
  m.rod([x, y, -2.094], [x, y, 2.094], 0.228, 0xe6edf2, 8);
}

const center = 36.534;
const capsuleRadius = 32.526;
function eyeSupport(m: Architecture) {
  m.box(0, 0.354, -3.246, 31, 0.712, 16.168, 0xbeb9ad, tile.ashlar);
  m.box(0, 1.154, 0, 21.247, 0.979, 7.58, steel, tile.mullions);
  m.box(0, 1.737, 0, 21.963, 0.216, 8.299, white);
  for (const j of sides) {
    m.box(j * 11.02, 1.372, -8.371, 4.586, 2.121, 4.39, steel, tile.stone);
    m.rod([j * 11.02, 1.794, -8.371], [0, center, -4.325], 1.105, white, 14, 0.748);
    m.rod([j * 13.37, 1.097, -10.581], [0, center, -5.384], 0.094, steel);
    for (let i = 0; i < 4; i++) {
      m.rod([j * (5.06 + i * 0.539), 0.339, -16.08], [0, center, -5.444], 0.066, steel, 4);
    }
    m.box(j * 5.826, 0.659, -15.863, 3.97, 1.343, 1.87, trim, tile.stone);
    m.rod([0, center, j * 2.701], [0, center, j * 3.352], 2.243, steel, 24, 1.962);
  }
  m.rod([0, center, -5.897], [0, center, 3.45], 1.444, white, 24, 1.566);
  m.rod([0, center, 3.392], [0, center, 4.646], 1.561, white, 24, 0.826);
}
function eyeRim(m: Architecture) {
  const p = (step: number, radius: number, z: number): Point => [
    radius * Math.cos((step * tau) / 64),
    radius * Math.sin((step * tau) / 64),
    z,
  ];
  for (let i = 0; i < 64; i++) {
    m.rod(p(i, 30.13, 0), p(i + 1, 30.13, 0), 0.143, steel, 6, 0.143, 0, false);
    for (const k of sides) {
      m.rod(p(i, 31.236, k), p(i + 1, 31.236, k), 0.161, white, 6, 0.161, 0, false);
      m.rod(p(i, 31.236, k), p(i, 30.13, 0), 0.081, white, 4, 0.081, 0, false);
      m.rod(p(i, 30.13, 0), p(i + 1, 31.236, k), 0.075, white, 4, 0.075, 0, false);
    }
    m.rod(p(i, 31.236, -1), p(i, 31.236, 1), 0.094, white, 4, 0.094, 0, false);
    if (i % 2 === 0) {
      for (const j of sides) {
        m.rod(p(i, 31.223, j), p(i, 32.482, j * 1.161), 0.134, white, 6, 0.134, 0, false);
        m.rod(p(i + j * 3, 2.075, j * 2.982), p(i, 30.146, j * 0.031), 0.044, steel, 4, 0.042, 0, false);
      }
    }
  }
}

function classicalColumn(m: Architecture, x: number, y: number, z: number, h: number, r: number) {
  m.box(x, y + 0.173, z, r * 2.81, 0.353, r * 2.81, trim);
  m.post(x, y + 0.331, z, r * 1.23, 0.326, portland, 9, r);
  m.post(x, y + 0.613, z, r, h - 1.349, portland, 10, r * 0.815, tile.stone);
  m.post(x, y + h - 0.788, z, r * 0.883, 0.516, trim, 8, r * 1.501, tile.carving);
  m.box(x, y + h - 0.179, z, r * 2.915, 0.369, r * 2.915, portland);
}

function bellTower(m: Architecture, x: number, z: number) {
  m.box(x, 9.751, z, 6.049, 19.501, 6.049, trim, tile.ashlar);
  for (const y of [2.41, 9.825, 17.245, 19.442, 22.904]) {
    m.box(x, y, z, 6.426, 0.391, 6.426, portland, tile.stone);
  }
  m.box(x, 20.85, z, 5.34, 3.826, 5.34, trim, tile.ashlar);
  for (const j of sides) {
    for (const y of [6.127, 13.724]) {
      m.panel(x, y, z + 3.04, 2.106, 4.436, portland, tile.arch);
      m.panel(x + j * 3.037, y, z, 2.106, 4.436, portland, tile.arch, (j * Math.PI) / 2);
      m.box(x + j * 2.043, y, z + 3.123, 0.467, 6.833, 0.366, portland);
    }
    m.panel(x + j * 2.686, 21.192, z, 2.791, 2.791, portland, tile.rose, (j * Math.PI) / 2);
    for (const k of sides) {
      m.post(x + j * 2.468, 19.426, z + k * 2.468, 0.333, 3.221, portland, 7);
    }
  }
  if (x > 0) m.panel(x, 21.186, z + 2.691, 2.852, 2.852, white, tile.smallClock);
  else m.rod([x, 21.186, z + 2.691], [x, 21.186, z + 2.857], 1.163, recess, 18);
  m.post(x, 23.017, z, 1.907, 3.785, recess, 12, 1.825, tile.louvre);
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8;
    m.post(x + 2.128 * Math.cos(a), 23.087, z + 2.128 * Math.sin(a), 0.242, 3.673, portland, 7);
  }
  for (const [y, r, h, e, tint] of [
    [26.661, 2.399, 0.432, 2.523, portland],
    [27.088, 2.084, 1.202, 1.308, lead],
    [28.288, 1.312, 0.827, 0.594, lead],
    [29.107, 0.789, 0.467, 0.693, trim],
    [29.563, 0.603, 1.118, 0.228, lead],
    [30.675, 0.181, 1.407, 0.061, gold],
  ])
    m.post(x, y, z, r, h, tint, 12, e);
}

function stPauls(m: Architecture) {
  const z = -27.84;
  m.box(0, 8.293, -26.621, 19.532, 16.586, 45.887, trim, tile.ashlar);
  hip(m, 0, 16.6, -26.621, 19.7, 45.93, 3.507, 5.92, 39.871, lead, 0x838889);
  m.box(0, 8.531, z, 39.417, 17.062, 13.87, trim, tile.ashlar);
  hip(m, 0, 17.065, z, 39.7, 14.1, 3.71, 34.22, 3.131, lead, 0x839093);
  for (let i = 0; i < 10; i++) {
    m.box(
      0,
      0.097 + i * 0.196,
      -2.837 - i * 0.192,
      24.819 - i * 0.313,
      0.197,
      5.674 - i * 0.384,
      portland,
      tile.stone,
    );
  }
  for (const side of sides) {
    bellTower(m, side * 13.469, -5.626);
    for (const center of [-7.149, -11.689, -16.229, -20.769, -36.017, -40.557, -45.097]) {
      for (const y of [5.466, 12.724]) {
        m.panel(side * 9.808, y, center, 2.674, 4.932, portland, tile.arch, (side * Math.PI) / 2);
        m.box(side * 9.856, y, center + 1.763, 0.339, 6.508, 0.423, portland);
      }
    }
    for (let i = -2; i <= 2; i++) {
      m.panel(side * 19.731, 10.752, z + i * 2.344, 1.862, 7.74, portland, tile.arch, (side * Math.PI) / 2);
      m.panel(side * 14.923 + i * 1.868, 11.921, z + 6.982, 1.467, 5.119, portland, tile.arch);
    }
    for (const y of [2.125, 9.291, 16.703]) {
      m.box(side * 9.691, y, -26.216, 0.842, 0.477, 46.553, portland);
      m.box(side * 19.625, y, z, 0.727, 0.477, 14.379, portland);
    }
  }
  for (const x of [-7.743, -3.892, 0, 3.892, 7.743]) {
    m.panel(x, 5.317, -3.65, 2.994, 6.482, portland, tile.portal);
    m.panel(x, 13.134, -3.65, 2.481, 4.924, portland, tile.arch);
  }
  for (const j of sides) {
    for (const x of [1.863, 5.687, 9.511]) {
      for (const k of sides) {
        classicalColumn(m, j * x + k * 0.551, 1.938, -1.199, 7.211, 0.359);
        if (x > 2) classicalColumn(m, j * x + k * 0.509, 10.137, -1.226, 6.287, 0.301);
      }
    }
  }
  for (const k of sides) classicalColumn(m, k * 0.51, 10.137, -1.226, 6.287, 0.304);
  for (const y of [9.232, 10.024, 16.519, 17.583]) m.box(0, y, -2.305, 22.341, 0.32, 4.561, portland);
  for (const y of [9.569, 17.073]) m.box(0, y, -2.392, 22.052, 0.817, 4.576, trim, tile.carving);
  m.face(
    [-11.09, 17.572, -0.261],
    [11.09, 17.572, -0.261],
    [0, 22.241, -0.261],
    [0, 22.241, -0.261],
    portland,
    tile.relief,
  );
  for (const j of sides) {
    m.rod([j * 11.171, 17.642, -0.257], [0, 22.346, -0.257], 0.243, portland, 6);
    for (let i = 0; i < 5; i++) {
      const x = j * (i * 1.307 + 0.602),
        h = 2.812 - i * 0.429;
      m.post(x, 17.751, -0.373, 0.421, h * 0.811, trim, 6, 0.212);
      m.post(x, 17.751 + h * 0.784, -0.373, 0.117, 0.353, portland, 6, 0.192);
    }
  }

  // Drum, open peristyle, stepped galleries, curved lead ribs, lantern and cross.
  for (const [y, r, h, top, tint, texture] of [
    [16.614, 10.41, 4.07, 10.41, trim, tile.ashlar],
    [20.645, 10.82, 0.558, 10.84, portland, 0],
    [21.187, 8.658, 6.954, 8.664, recess, tile.stone],
    [27.869, 10.276, 0.841, 10.535, portland, tile.stone],
    [28.682, 10.626, 0.91, 10.626, portland, tile.balustrade],
    [29.571, 9.127, 2.843, 9.014, trim, tile.ashlar],
    [32.364, 9.278, 0.443, 9.392, portland, 0],
  ])
    m.post(0, y, z, r, h, tint, 40, top, texture);
  for (let i = 0; i < 32; i++) {
    const a = (i * tau) / 32;
    const [sn, cs] = [Math.sin(a), Math.cos(a)];
    m.post(9.664 * sn, 21.078, z + 9.664 * cs, 0.374, 6.534, portland, 8, 0.324, tile.stone);
    m.post(9.664 * sn, 27.476, z + 9.664 * cs, 0.374, 0.507, portland, 7, 0.55);
    m.panel(8.724 * sn, 24.478, z + 8.724 * cs, 1.246, 4.697, trim, tile.arch, a);
    m.panel(9.105 * sn, 30.981, z + 9.105 * cs, 0.811, 1.623, lead, tile.mullions, a);
  }
  const dome = (i: number, t: number): Point => {
    const r = 8.881 * Math.cos(t * 1.371);
    return [
      r * Math.sin((tau * i) / 32),
      32.698 + 9.024 * Math.sin(t * 1.371),
      z + r * Math.cos((tau * i) / 32),
    ];
  };
  for (let i = 0; i < 32; i++)
    for (let j = 0; j < 9; j++) {
      const u = j / 9,
        v = (j + 1) / 9;
      m.face(dome(i, u), dome(i + 1, u), dome(i + 1, v), dome(i, v), lead, tile.stone);
      if (i % 2 === 0) m.rod(dome(i, u), dome(i, v), 0.113, 0x859399, 5, 0.106, 0, false);
    }
  m.post(0, 41.431, z, 2.164, 0.368, trim, 24);
  m.post(0, 41.764, z, 1.227, 2.684, lead, 12);
  for (let i = 0; i < 8; i++)
    m.post(
      1.458 * Math.sin((i * tau) / 8),
      41.796,
      z + 1.458 * Math.cos((i * tau) / 8),
      0.145,
      2.617,
      portland,
      6,
    );
  m.post(0, 44.392, z, 1.827, 0.31, portland, 16);
  m.post(0, 44.69, z, 1.614, 1.033, lead, 16, 0.385);
  m.post(0, 45.698, z, 0.376, 0.503, gold, 10, 0.267);
  m.box(0, 47.087, z, 0.155, 1.989, 0.161, gold);
  m.box(0, 47.477, z, 1.371, 0.147, 0.157, gold);
}

export function createLondonLandmarks() {
  const material = londonMaterial();
  const model = (name: string, draw: (mesh: Architecture) => void) => {
    const mesh = new Architecture();
    draw(mesh);
    return mesh.build(material, name);
  };
  const wheel = model('london-eye', eyeSupport);
  const rim = model('rim', eyeRim);
  rim.position.y = center;
  const pod = model('capsule', (m) => capsule(m, 0, 0));
  const cabins = new THREE.InstancedMesh(pod.geometry, material, 32);
  cabins.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  wheel.add(rim, cabins);
  const position = new THREE.Matrix4();
  // 以同一相位更新輪圈與 32 個座艙，座艙在運轉中始終維持水平。
  function spin(time: number) {
    rim.rotation.z = (-time * tau) / 300;
    for (let i = 0; i < cabins.count; i++) {
      const a = rim.rotation.z + (i * tau) / cabins.count;
      cabins.setMatrixAt(
        i,
        position.makeTranslation(capsuleRadius * Math.cos(a), center + capsuleRadius * Math.sin(a), 0),
      );
    }
    cabins.instanceMatrix.needsUpdate = true;
  }
  spin(0);
  // 橋面距水面 8 公尺。調整上層通道至 61 公尺，兩座塔與懸索對稱靠攏。
  const bridge = model('tower-bridge', towerBridge);
  const upper = model('tower-structure', towerStructure);
  const pos = upper.geometry.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i),
      z = pos.getZ(i);
    const along = Math.abs(z + 100);
    const dist =
      along <= 55 ? along * (30.5 / 55) : along <= 66 ? along - 24.5 : 41.5 + ((along - 66) * 58.5) / 34;
    pos.setZ(i, -100 + Math.sign(z + 100) * dist);
    if (y > 0) pos.setY(i, (y * 57) / 37.029);
  }
  upper.geometry.computeBoundingSphere();
  bridge.add(upper);
  return {
    westminster: model('westminster', westminster),
    wheel,
    spin,
    dome: model('st-pauls', stPauls),
    bridge,
  };
}
