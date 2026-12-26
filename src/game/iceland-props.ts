import * as T from 'three';
import { randomSource } from './kyoto-atlas';
import { Architecture, type Point, sides } from './kyoto-geometry';
import { icelandAtlas, tile } from './iceland-prop-atlas';

const white = 0xf9f6e9;
const iron = 0x373e42;
const tau = Math.PI * 2;

function cottage(m: Architecture, seed: number, reduced: boolean) {
  const palettes = [
    [0xe9eee4, 0xbd382c, 0x973629],
    [0x336984, 0x363e49, 0xb7432f],
    [0xa1362b, 0x415557, 0xe7b540],
    [0xe1ae44, 0x51766f, 0x2c5c57],
    [0x37423f, 0xc1463c, 0xf4eddf],
    [0xe2eddf, 0x316c62, 0x3f7890],
  ];
  const i = Math.floor(Math.abs(seed));
  const [paint, roof, door] = palettes[i % palettes.length];
  const twoFloors = i % 3 === 1;
  const h = twoFloors ? 5.56 : 3.29;
  const rise = [3.06, 2.19, 3.47][i % 3];
  const apex = h + rise;
  const half = 3.87;
  const front = 0.21,
    back = -10.21;
  m.box(0, 0.21, -5, 7.8, 0.42, 10.04, 0xb4b3aa, tile.concrete);
  m.box(0, (h + 0.39) / 2, -5, half * 2, h - 0.39, 10, paint, tile.metal);
  for (const side of sides) {
    const z = side === 1 ? 0 : -10;
    const w = half * side;
    const top: Point = [0, apex, z];
    m.face([-w, h, z], [0, h, z], top, top, paint, tile.metal, 0.96, 0, 0.5);
    m.face([0, h, z], [w, h, z], top, top, paint, tile.metal, 0.96, 0.5, 1);
    for (const dir of sides) {
      m.box(dir * 3.81, (h + 0.34) / 2, z, 0.17, h - 0.34, 0.12, white);
      const a: Point = [dir * 4.07, h - 0.16, z + side * 0.22];
      m.rod(a, [0, apex, z + side * 0.22], 0.115, white, 4);
    }
    const x = side * 4.07;
    const f = side === -1 ? front : back;
    const b = side === -1 ? back : front;
    m.face([x, h - 0.16, f], [0, apex, f], [0, apex, b], [x, h - 0.16, b], roof, tile.roof);
    m.box(x, h - 0.22, -5, 0.175, 0.156, 10.45, white);
    m.box(side * 3.96, h * 0.5, -0.42, 0.107, h - 0.36, 0.104, 0x596669);
  }
  m.box(0, apex, -5, 0.17, 0.127, 10.5, roof);
  const chimney = i % 2 ? 1.15 : -1.35;
  m.box(chimney, apex - 0.22, -6.5, 0.63, 2.44, 0.77, 0xb4a697, tile.concrete);
  m.box(chimney, apex + 0.98, -6.5, 0.76, 0.145, 0.89, iron);
  m.post(chimney, apex + 1, -6.5, 0.16, 0.32, iron, 8);

  function window(x: number, y: number, z: number, width: number, height: number, side = 0) {
    const depth = side ? 0.095 : width + 0.17;
    m.box(x, y, z, depth, height + 0.16, side ? width + 0.17 : 0.095, white);
    m.panel(
      x + side * 0.055,
      y,
      z + (side ? 0 : 0.055),
      width,
      height,
      0xffffff,
      tile.glass,
      (side * Math.PI) / 2,
    );
    if (!reduced) {
      m.box(x, y - height / 2 - 0.066, z, side ? 0.32 : width + 0.26, 0.114, side ? width + 0.26 : 0.32, white);
      m.box(
        x,
        y + height / 2 + 0.09,
        z,
        side ? 0.19 : width + 0.28,
        0.074,
        side ? width + 0.28 : 0.19,
        0xd5d5c9,
      );
    }
  }
  const entry = i % 3 === 2 ? -2.38 : 0;
  for (let floor = 0; floor <= Number(twoFloors); floor++) {
    const y = 1.76 + floor * 2.38;
    for (const x of [-2.38, 0, 2.38]) {
      if (floor || x !== entry) window(x, y, 0, 1.47, 1.47);
    }
    for (const side of sides) {
      for (const z of [-1.82, -5, -8.18]) window(side * half, y, z, 1.42, 1.42, side);
    }
  }
  if (twoFloors) window(0, h + 0.75, 0, 0.89, 0.86);
  else for (const side of sides) window(side * 0.81, h + 0.72, 0, 0.86, 1.17);
  m.box(entry, 1.52, 0.042, 1.37, 2.31, 0.122, white);
  m.box(entry, 1.46, 0.12, 1.103, 2.105, 0.065, door);
  m.panel(entry, 2.02, 0.156, 0.78, 0.66, 0xffffff, tile.glass);
  m.box(entry, 0.095, 0.49, 1.98, 0.19, 0.99, 0xa5a19a, tile.concrete);
  m.box(entry, 0.29, 0.328, 1.72, 0.2, 0.659, 0xc3c2bd, tile.concrete);
  if (reduced) return;
  m.box(entry, 2.85, 0.305, 1.96, 0.106, 0.93, roof, tile.roof, 0.31);
  m.box(entry, 2.688, 0.773, 2, 0.126, 0.075, white);
  m.box(entry + 0.345, 1.43, 0.196, 0.16, 0.039, 0.11, 0xe4c688);
  for (const side of sides) {
    m.rod([entry + side * 0.745, 2.23, 0], [entry + side * 0.745, 2.7, 0.67], 0.04, white, 4);
    m.box(entry + side * 0.216, 0.96, 0.163, 0.327, 0.69, 0.041, door, tile.metal);
  }
  m.box(entry + 0.88, 2.223, 0.095, 0.181, 0.303, 0.195, iron);
  m.box(entry + 0.88, 2.235, 0.164, 0.194, 0.191, 0.143, 0xffe4aa);
}

function lavaField(m: Architecture, seed: number, reduced: boolean) {
  const rand = randomSource(3331 + seed * 77539);
  const count = reduced ? 5 : 10;
  for (let k = 0; k < count; k++) {
    const large = k === 0;
    const x = large ? (rand() - 0.5) * 0.7 : Math.sin(k * 2.3) * (1.13 + 0.34 * rand());
    const z = large ? 0 : (rand() - 0.5) * 1.59;
    const r = large ? 1.053 : 0.34 + rand() * 0.46;
    const h = (0.62 + 0.44 * rand()) * r;
    const n = large ? 8 : 6;
    const rings: Point[][] = [[], [], [], []];
    const moss = rand() < 0.77;
    const phase = rand() * tau;
    const tilt = rand() * 0.25;
    for (let j = 0; j < n; j++) {
      const theta = phase + ((j + 0.32 * rand()) * tau) / n;
      const dx = Math.sin(theta) * r * (0.83 + 0.28 * rand());
      const dz = Math.cos(theta) * r * (0.71 + 0.39 * rand());
      const y = h * (0.78 + rand() * 0.2) + tilt * dx;
      rings[0].push([x + dx, 0, z + dz]);
      rings[1].push([x + dx * 0.89, y * (0.42 + 0.46 * rand()), z + dz * 0.93]);
      rings[2].push([x + dx * 0.68 + h * 0.09, y, z + dz * 0.69]);
      rings[3].push([x + h * 0.13, h * 1.04, z]);
    }
    for (let j = 0; j < n; j++) {
      const nx = (j + 1) % n;
      for (let t = reduced ? 1 : 0; t < 3; t++) {
        const low = rings[reduced && t === 1 ? 0 : t],
          high = rings[t + 1];
        const green = moss && (t === 2 || (t === 1 && rand() < 0.57));
        const color = green ? (large ? 0xb4be69 : 0x9ca452) : t === 0 ? 0x474540 : 0x62605c;
        m.face(low[j], low[nx], high[nx], high[j], color, green ? tile.moss : tile.basalt);
      }
    }
  }
}

function lupines(m: Architecture, seed: number, reduced: boolean) {
  const rand = randomSource(39053 + seed * 11989);
  for (let i = 0; i < (reduced ? 7 : 14); i++) {
    const flower = (i + seed) % 3 === 0 || i === 1;
    const x = ((i % 5) - 2) * 0.53 + rand() * 0.22 - 0.11;
    const z = (rand() - 0.5) * 1.1;
    const h = flower ? 0.62 + rand() * 0.24 : 0.32 + rand() * 0.21;
    const width = (flower ? 0.74 : 0.9) + rand() * 0.22;
    const turn = rand() * Math.PI;
    const index = (flower ? tile.lupine : tile.grass) + Math.floor(rand() * 4);
    for (let j = 0; j < 2; j++) {
      m.panel(x, h * 0.5, z, width, h, 0xffffff, index, turn + j * Math.PI * 0.5);
    }
  }
}

// A warped ridge runs between two sloping skirts. Atlas V follows elevation
// rather than grid depth, letting snow run into the gullies on both faces.
function mountain(material: T.Material, seed: number, reduced: boolean) {
  const cols = reduced ? 40 : 80,
    rows = reduced ? 8 : 16;
  const pos: number[] = [],
    uvs: number[] = [],
    colors: number[] = [],
    index: number[] = [];
  const phase = seed * 1.836;
  const { sin, cos, abs, pow } = Math;
  for (let j = 0; j <= rows; j++) {
    const v = (j * 2) / rows - 1;
    for (let i = 0; i <= cols; i++) {
      const u = i / cols;
      const x = (u - 0.5) * 260;
      const a = x + 3 * sin(x * 0.14 + phase) * abs(v);
      const ridge = 63 + 9 * sin(a * 0.055 + phase) + 4.8 * cos(a * 0.13 - phase) + 2 * sin(a * 0.413);
      const edge = Math.min(1, 5.2 * Math.min(u, 1 - u));
      const taper = 1 - abs(v);
      const spine = sin(a * 0.23 + v + phase) + 0.53 * cos(a * 0.51 - v * 2);
      const height = edge * pow(taper, 0.81) * (ridge + 10 * spine * abs(v) + 2 * sin(a * 0.85 + 4 * v));
      const z = -45 * v + taper * (10 * sin(x * 0.073 + phase) + 6 * cos(a * 0.128));
      pos.push(x, height, z);
      const snow = T.MathUtils.clamp(height / 78 + 0.038 * spine, 0, 1);
      uvs.push((0.035 + u * 0.93) / 8, 1 - (2.965 - snow * 0.93) / 5);
      const shade = 0.91 + spine * 0.15;
      colors.push(shade, shade, shade);
      if (i > 0 && j > 0) {
        const k = j * (cols + 1) + i;
        index.push(k - cols - 2, k - cols - 1, k - 1, k - cols - 1, k, k - 1);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  g.computeBoundingSphere();
  const mesh = new T.Mesh(g, material);
  mesh.name = 'Icelandic mountain ' + seed;
  return mesh;
}

function sheep(m: Architecture, seed: number) {
  const fleece = [0xfaf3da, 0xe2ddcd, 0xfff9e0, 0xbbada0][Math.abs(seed) % 4];
  const skin = seed % 3 ? 0x47392d : 0xd8cbb2;
  const headY = seed % 2 ? 0.71 : 0.418;
  const noseY = headY - (seed % 2 ? 0.079 : 0.206);

  function oval(center: Point, size: Point, color: number, count = 8, wool = true) {
    const stacks = count / 2;
    function point(i: number, j: number): Point {
      const a = (tau * i) / count,
        t = Math.PI * (j / stacks - 0.5);
      return [
        center[0] + size[0] * Math.sin(a) * Math.cos(t),
        center[1] + size[1] * Math.sin(t),
        center[2] + size[2] * Math.cos(a) * Math.cos(t),
      ];
    }
    for (let j = 0; j < stacks; j++) {
      for (let i = 0; i < count; i++) {
        const a = point(i, j),
          b = point(i + 1, j);
        const c = point(i + 1, j + 1),
          d = point(i, j + 1);
        const ao = 0.72 + (0.28 * j) / (stacks - 1);
        if (j === 0) m.face(b, c, d, d, color, wool ? tile.wool : 0, ao);
        else m.face(a, b, c, d, color, wool ? tile.wool : 0, ao);
      }
    }
  }
  oval([0, 0.562, -0.073], [0.292, 0.327, 0.553], fleece, 12);
  oval([0, 0.611, 0.304], [0.249, 0.292, 0.254], fleece);
  oval([0, 0.542, -0.569], [0.103, 0.196, 0.098], fleece, 6);
  m.rod([0, 0.628, 0.299], [0, headY, 0.562], 0.197, fleece, 8, 0.131, tile.wool, false);
  oval([0, headY, 0.574], [0.132, 0.144, 0.155], skin, 8, false);
  m.rod([0, headY, 0.624], [0, noseY, 0.763], 0.103, skin, 7, 0.073);
  oval([0, noseY, 0.774], [0.063, 0.044, 0.048], 0x251f1c, 6, false);
  oval([0, headY + 0.09, 0.55], [0.144, 0.092, 0.132], fleece);
  for (const side of sides) {
    for (const z of [-0.393, 0.268]) {
      const x = side * 0.136;
      const hoof = z + side * 0.039;
      m.rod([x, 0.419, z], [x, 0.046, hoof], 0.074, skin, 6, 0.031, 0, false);
      m.box(x, 0.034, hoof + 0.017, 0.078, 0.068, 0.114, 0x292723);
    }
    m.rod([side * 0.074, headY + 0.045, 0.559], [side * 0.268, headY + 0.023, 0.503], 0.056, skin, 5, 0.02);
    m.rod([side * 0.093, headY + 0.021, 0.649], [side * 0.117, headY + 0.021, 0.67], 0.021, 0x19130e, 6, 0.017);
    if (seed % 3 === 0) continue;
    let prev: Point = [side * 0.073, headY + 0.14, 0.568];
    for (let i = 1; i <= 7; i++) {
      const t = i * 0.806;
      const next: Point = [
        side * (0.125 + 0.011 * i),
        headY + (0.16 - 0.008 * i) * Math.cos(t),
        0.555 - 0.125 * Math.sin(t),
      ];
      m.rod(prev, next, 0.045 - 0.005 * i, 0xb79c77, 5, 0.04 - 0.005 * i, 0, false);
      prev = next;
    }
  }
}

function marker(m: Architecture) {
  const yellow = 0xffbd12;
  m.box(0, 0.492, 0, 0.135, 0.984, 0.075, yellow);
  m.box(0, 1.079, 0, 0.135, 0.19, 0.075, 0x222523);
  m.box(0, 1.198, 0, 0.135, 0.048, 0.075, yellow);
  for (const side of sides) {
    m.panel(
      0,
      1.077,
      side * 0.039,
      0.071,
      0.133,
      side === 1 ? 0xfff8ba : 0xffc94e,
      0,
      side === 1 ? 0 : Math.PI,
    );
  }
}

export function createIcelandProps() {
  const map = icelandAtlas();
  const solid = new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.88 });
  const meadow = new T.MeshLambertMaterial({
    map,
    vertexColors: true,
    side: T.DoubleSide,
    alphaTest: 0.32,
    emissiveMap: map,
    emissive: 0xffffff,
    emissiveIntensity: 0.12,
  });
  const cliffs = new T.MeshLambertMaterial({ map, vertexColors: true });
  function build(name: string, draw: (m: Architecture) => void, material: T.Material = solid) {
    const m = new Architecture();
    draw(m);
    return m.build(material, name);
  }
  return {
    house: (seed: number, reduced = false) => build('cottage-' + seed, (m) => cottage(m, seed, reduced)),
    rock: (seed: number, reduced = false) => build('basalt-' + seed, (m) => lavaField(m, seed, reduced)),
    grass: (seed: number, reduced = false) =>
      build('lupines-' + seed, (m) => lupines(m, seed, reduced), meadow),
    mountain: (seed: number, reduced = false) => mountain(cliffs, seed, reduced),
    sheep: (seed: number) => build('sheep-' + seed, (m) => sheep(m, Math.floor(Math.abs(seed)))),
    marker: () => build('road-marker', marker),
  };
}
