import * as T from 'three';
import { Architecture, type Point, sides } from './kyoto-geometry';
import { textile as tile } from './france-detail-material';

const limestone = 0xf4e3cb,
  trim = 0xffebce,
  grey = 0xe5d4be;

// Both vaults are open. The smaller transverse vault intersects the main opening below its spring line.
function vault(m: Architecture, sidePier = 0) {
  const small = !!sidePier;
  const r = small ? 3.47 : 5.98;
  const spring = small ? 11.46 : 17.36;
  const outer = small ? 14.97 : 23.468;
  const count = small ? 13 : 21;
  const depth = small ? 5.91 : 8.486;
  const local = (x: number, y: number, z: number): Point => (small ? [sidePier * 11.89 + z, y, -x] : [x, y, z]);
  const arc = (angle: number, z: number, outset = 0) =>
    local((r + outset) * Math.sin(angle), spring + (r + outset) * Math.cos(angle), z);
  for (let i = 0; i < count; i++) {
    const a = (i / count - 0.5) * Math.PI;
    const b = a + Math.PI / count;
    const rows = small ? 7 : 11;
    for (let k = 0; k < rows; k++) {
      const near = depth * (1 - (k * 2) / rows);
      const far = near - (depth * 2) / rows;
      m.face(arc(b, near), arc(a, near), arc(a, far), arc(b, far), limestone, tile.coffers);
      m.rod(arc(a, near), arc(b, near), small ? 0.049 : 0.067, trim, 4, 0.057, 0, false);
    }
    for (const j of sides) {
      const start = j === 1 ? a : b,
        end = j === 1 ? b : a;
      const plane = depth * j,
        edge = (depth + 0.137) * j;
      m.face(
        arc(start, plane),
        arc(end, plane),
        local(r * Math.sin(end), outer, plane),
        local(r * Math.sin(start), outer, plane),
        limestone,
        tile.limestone,
        1,
        (i % 6) / 6,
        ((i % 6) + 1) / 6,
      );
      m.face(
        arc(start, edge),
        arc(end, edge),
        arc(end, edge, 0.804),
        arc(start, edge, 0.804),
        i % 2 ? trim : grey,
        tile.stone,
      );
      for (const offset of [0.077, 0.314, 0.824]) {
        m.rod(arc(start, edge, offset), arc(end, edge, offset), 0.102, trim, 6, 0.102, 0, false);
      }
    }
  }
}

function structure(m: Architecture) {
  vault(m);
  for (const j of sides) {
    const x = j * 11.89;
    vault(m, j);
    m.box(x, 19.193, 0, 11.819, 8.519, 16.972, limestone, tile.limestone);
    for (const k of sides) {
      const z = k * 5.978;
      m.box(x, 7.378, z, 11.82, 15.132, 5.016, limestone, tile.limestone);
      for (const [y, h, extra, color] of [
        [0.295, 0.77, 0.571, grey],
        [0.914, 0.49, 0.429, trim],
        [1.482, 0.689, 0.18, grey],
        [1.953, 0.237, 0.386, trim],
        [10.847, 0.355, 0.194, grey],
        [11.311, 0.43, 0.37, trim],
      ])
        m.box(x, y, z, 11.82 + extra, h, 5.018 + extra, color, tile.stone);
      m.panel(j * 5.953, 6.472, z, 3.894, 7.844, limestone, tile.names, (-j * Math.PI) / 2);
      m.panel(j * 17.81, 6.427, z, 4.224, 7.744, trim, tile.limestone, (j * Math.PI) / 2);
      m.panel(x, 6.412, k * 3.452, 8.772, 7.729, limestone, tile.names, k === 1 ? Math.PI : 0);
      for (const dx of sides) {
        m.box(x + dx * 5.16, 12.451, k * 8.481, 0.699, 20.927, 0.236, trim, tile.limestone);
      }
      m.box(x, 2.191, k * 9.022, 9.447, 0.437, 1.626, grey, tile.stone);
      m.box(x, 2.511, k * 8.992, 9.707, 0.242, 1.962, trim, tile.stone);
      m.box(x, 23.233, k * 8.694, 10.209, 0.426, 0.571, trim, tile.stone);
    }
    m.box(x, 17.146, 0, 12.157, 0.627, 17.181, trim, tile.acanthus);
    m.box(x, 17.651, 0, 12.359, 0.431, 17.249, trim);
    for (const k of sides) {
      const px = j * 17.92;
      m.box(px, 17.623, k * 6.488, 0.307, 10.542, 0.981, grey, tile.limestone);
      m.panel(j * 17.821, 20.79, k * 3.765, 3.713, 3.84, limestone, tile.shield, (j * Math.PI) / 2);
    }
    m.panel(j * 17.824, 16.164, 0, 7.428, 1.411, limestone, tile.acanthus, (j * Math.PI) / 2);
  }
  m.box(0, 26.118, 0, 35.612, 5.356, 16.984, limestone, tile.limestone);
  m.box(0, 30.178, 0, 35.874, 3.384, 17.186, grey, tile.limestone);
  m.box(0, 35.472, 0, 35.948, 6.49, 17.282, limestone, tile.limestone);
  for (const [y, w, h, d, tint, material] of [
    [28.478, 36.34, 0.55, 17.528, trim, tile.stone],
    [31.416, 36.474, 0.41, 17.735, trim, tile.stone],
    [31.894, 36.711, 0.582, 18.002, grey, tile.acanthus],
    [32.374, 37.13, 0.438, 18.224, trim, tile.stone],
    [32.792, 36.537, 0.475, 17.84, limestone, tile.stone],
    [37.944, 36.26, 0.362, 17.537, trim, tile.stone],
    [38.321, 36.613, 0.394, 17.815, grey, tile.stone],
    [38.752, 36.934, 0.517, 18.043, trim, tile.stone],
    [39.346, 35.992, 0.765, 17.145, limestone, tile.limestone],
    [39.82, 36.262, 0.329, 17.35, trim, tile.stone],
  ])
    m.box(0, y, 0, w, h, d, tint, material);
  for (const s of sides) {
    const turn = s === 1 ? 0 : Math.PI;
    for (let i = -7; i <= 7; i++) {
      m.panel(i * 2.3, 35.502, s * 8.665, 2.111, 3.427, limestone, tile.shield, turn);
      m.box(i * 2.3, 33.446, s * 8.725, 2.141, 0.483, 0.272, trim);
      m.box(i * 2.3, 37.361, s * 8.726, 2.143, 0.372, 0.312, trim);
    }
    for (let i = -3; i <= 3; i++)
      m.panel(s * 17.986, 35.444, i * 2.27, 2.001, 3.406, trim, tile.shield, (s * Math.PI) / 2);
    for (let i = -22; i <= 22; i++) m.box(i * 0.805, 31.94, s * 8.99, 0.424, 0.592, 0.428, trim);
    m.box(0, 23.625, s * 8.57, 1.899, 1.944, 0.625, limestone, tile.acanthus);
  }
}

// Sculpt broad masses (heads, shoulders, shields, drapery) into the four piers.
// The limestone photograph supplies the fine carved strokes via the bump map.
function reliefs(manager: T.LoadingManager) {
  const texture = new T.TextureLoader(manager).load(new URL('arc-reliefs.webp', document.baseURI).href);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 8;
  const positions: number[] = [],
    coords: number[] = [],
    triangles: number[] = [];
  function patch(
    center: Point,
    angle: number,
    width: number,
    height: number,
    half: number,
    v0: number,
    v1: number,
    sculpt: boolean,
  ) {
    const sn = Math.sin(angle),
      cs = Math.cos(angle);
    const cols = sculpt ? 22 : 6,
      rows = sculpt ? 40 : 3;
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const x = i / cols,
          y = j / rows;
        const bump = (cx: number, cy: number, sx: number, sy: number) =>
          Math.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2));
        const central = half ? 0.48 : 0.56;
        const edge = Math.min(1, 10 * x, 10 * (1 - x), 18 * y, 18 * (1 - y));
        const volume = sculpt
          ? edge *
            (0.69 * bump(central, 0.438, 0.257, 0.363) +
              0.54 * bump(central, 0.694, 0.115, 0.112) +
              0.447 * bump(0.238, 0.302, 0.17, 0.144) +
              0.51 * bump(0.84, 0.307, 0.124, 0.188) +
              0.341 * bump(0.53, 0.09, 0.419, 0.085) +
              0.209 * bump(0.273, 0.689, 0.171, 0.104))
          : 0.125 * edge;
        const w = width * (x - 0.5);
        const k = positions.length / 3;
        positions.push(
          center[0] + w * cs + volume * sn,
          center[1] + (y - 0.5) * height,
          center[2] - w * sn + volume * cs,
        );
        coords.push(half * 0.5 + 0.004 + x * 0.492, v0 + y * (v1 - v0));
        if (i && j) triangles.push(k - cols - 2, k - cols - 1, k, k - cols - 2, k, k - 1);
      }
  }
  for (const s of sides) {
    const a = s > 0 ? 0 : Math.PI;
    for (const j of sides) {
      patch([j * 11.89, 12.816, 8.706 * s], a, 9.588, 20.403, j * s < 0 ? 0 : 1, 0.003, 0.997, true);
      patch([j * 9.197, 25.94, 8.517 * s], a, 14.574, 3.822, j * s > 0 ? 0 : 1, 0.852, 0.986, false);
    }
    for (let i = 0; i < 4; i++)
      patch([(i - 1.5) * 8.916, 30.011, 8.619 * s], a, 8.917, 2.385, i % 2, 0.855, 0.989, false);
    patch([17.833 * s, 25.842, 0], (s * Math.PI) / 2, 15.074, 3.716, 1, 0.85, 0.985, false);
    for (const j of sides)
      patch(
        [17.955 * s, 30.008, j * 4.267],
        (s * Math.PI) / 2,
        8.541,
        2.336,
        j === 1 ? 0 : 1,
        0.851,
        0.993,
        false,
      );
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(coords, 2));
  geometry.setIndex(triangles);
  geometry.computeVertexNormals();
  const mesh = new T.Mesh(
    geometry,
    new T.MeshStandardMaterial({
      map: texture,
      bumpMap: texture,
      bumpScale: 0.086,
      roughness: 0.921,
    }),
  );
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

export function triumph(material: T.Material, manager: T.LoadingManager) {
  const m = new Architecture();
  structure(m);
  const arch = m.build(material, 'arc-de-triomphe');
  arch.add(reliefs(manager));
  return arch;
}
