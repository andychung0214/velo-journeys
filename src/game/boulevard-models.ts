import * as T from 'three';
import { paint } from './course';

// 照片各樓層的相對高度和突出深度。遮棚、窗台、簷口和兩側牆都有實際深度。
type Facade = 'bistro' | 'boutique' | 'marais' | 'arcade' | 'market' | 'office';
type Row = [fraction: number, depth: number];
const paris: Row[] = [
  [0, 0],
  [0.149, 0],
  [0.152, 0.91],
  [0.161, 0.96],
  [0.204, 0.1],
  [0.21, 0.15],
  [0.257, 0.15],
  [0.258, 0],
  [0.291, 0],
  [0.3, 0.55],
  [0.317, 0.55],
  [0.32, 0.15],
  [0.382, 0.15],
  [0.386, 0],
  [0.485, 0],
  [0.488, 0.34],
  [0.504, 0.34],
  [0.505, 0],
  [0.665, 0],
  [0.668, 0.34],
  [0.684, 0.34],
  [0.685, 0],
  [0.815, 0],
  [0.831, 0.41],
  [0.84, 0.41],
  [0.843, 0],
  [1, -1.3],
];
const brick: Row[] = [
  [0, 0],
  [0.16, 0],
  [0.161, 0.85],
  [0.18, 0.85],
  [0.25, 0.12],
  [0.31, 0.12],
  [0.318, 0.59],
  [0.332, 0.59],
  [0.4, 0.59],
  [0.405, 0],
  [0.53, 0],
  [0.535, 0.64],
  [0.609, 0.64],
  [0.61, 0],
  [0.73, 0],
  [0.743, 0.48],
  [0.82, 0.48],
  [0.825, 0],
  [0.95, 0],
  [0.97, 0.41],
  [1, 0.41],
];
const taiwan: Row[] = [
  [0, -1.65],
  [0.2, -1.65],
  [0.205, 0.2],
  [0.259, 0.2],
  [0.26, 0],
];
for (let n = 0; n < 5; n++) {
  const v = 0.262 + n * 0.147;
  taiwan.push([v, 0.31], [v + 0.049, 0.31], [v + 0.05, 0], [v + 0.141, 0]);
}
taiwan.push([1, 0.18]);

function exterior(style: Facade, map: T.Texture, far: boolean) {
  const european = style === 'bistro' || style === 'boutique' || style === 'marais';
  const office = style === 'office';
  const w = office ? 23.5 : 16.85;
  const h = office ? 48 : style === 'marais' ? 16.7 : european ? 20.5 : 19.7;
  const right = style === 'boutique' || style === 'market';
  const u1 = right ? 0.502 : 0.002;
  const u2 = office || right || style === 'marais' ? 0.998 : 0.498;
  const position: number[] = [],
    uv: number[] = [],
    color: number[] = [];
  const corners = [0, 1, 2, 0, 2, 3];
  function quad(
    a: number[],
    b: number[],
    c: number[],
    d: number[],
    u: number,
    v: number,
    U: number,
    V: number,
    shade = 1,
  ) {
    const pts = [a, b, c, d];
    for (const i of corners) {
      position.push(...pts[i]);
      uv.push(i === 1 || i === 2 ? U : u, i < 2 ? v : V);
      color.push(shade, shade, shade);
    }
  }
  function slab(x: number, y: number, z: number, dx: number, dy: number, dz: number) {
    const l = x - dx / 2,
      r = x + dx / 2,
      b = y - dy / 2,
      t = y + dy / 2,
      f = z + dz / 2,
      k = z - dz / 2;
    const sample = office ? [0.123, 0.25] : european ? [0.012, 0.69] : [0.37, 0.719];
    const [u, v] = sample;
    quad([l, b, f], [r, b, f], [r, t, f], [l, t, f], u, v, u + 0.003, v + 0.005);
    quad([r, b, f], [r, b, k], [r, t, k], [r, t, f], u, v, u + 0.003, v + 0.005, 0.83);
    quad([l, b, k], [l, b, f], [l, t, f], [l, t, k], u, v, u + 0.003, v + 0.005, 0.83);
    quad([l, b, k], [r, b, k], [r, b, f], [l, b, f], u, v, u + 0.003, v + 0.005, 0.52);
    quad([l, t, f], [r, t, f], [r, t, k], [l, t, k], u, v, u + 0.003, v + 0.005);
  }
  const rows: Row[] =
    far || office
      ? [
          [0, 0],
          [1, 0],
        ]
      : style === 'marais'
        ? brick
        : european
          ? paris
          : taiwan;
  const l = -w / 2,
    r = w / 2;
  // 將近景與遠景的輪廓固定在同一個地面座標。
  for (let j = 1; j < rows.length; j++) {
    const [v, z] = rows[j - 1],
      [v2, z2] = rows[j];
    quad([l, v * h, z], [r, v * h, z], [r, v2 * h, z2], [l, v2 * h, z2], u1, v, u2, v2);
  }
  quad([l, -1, 0], [r, -1, 0], [r, 0.012, 0], [l, 0.012, 0], u1, 0, u2, 0.01, 0.65);
  const back = office ? -19 : -12;
  quad([l, -1, back], [l, -1, 0], [l, h, 0], [l, h, back], u1, 0, u2, 1, 0.77);
  quad([r, -1, 0], [r, -1, back], [r, h, back], [r, h, 0], u1, 0, u2, 1, 0.77);
  quad([r, -1, back], [l, -1, back], [l, h, back], [r, h, back], u1, 0, u2, 1, 0.85);
  quad([l, h, 0], [r, h, 0], [r, h, back], [l, h, back], u1, 0.92, u2, 0.98, 0.81);
  if (!far) {
    if (office) {
      for (let i = 0; i <= 9; i++) slab(l + (i * w) / 9, h / 2, 0.02, 0.22, h, 0.28);
      slab(0, 4.3, 0.55, w, 0.24, 1.5);
    } else if (european) {
      const count = style === 'marais' ? 5 : 4;
      for (let i = 0; i <= count; i++) slab(l + (i * w) / count, h * 0.126, 0.01, 0.21, h * 0.252, 0.41);
      for (const side of [-1, 1]) slab(side * w * 0.32, h + 0.46, -4, 1.3, 1.2, 1);
    } else {
      for (let i = 0; i <= 5; i++) slab(l + (i * w) / 5, h * 0.5, 0.06, 0.28, h, 0.46);
      slab(0, 4.03, 0.31, w, 0.18, 0.83);
      for (let i = 0; i < 10; i++) slab(-7 + ((i * 3) % 5) * 3.3, 6.4 + (i % 4) * 2.9, 0.26, 0.81, 0.54, 0.4);
      slab(-3, h + 0.62, -3, 7, 1.4, 4);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(position, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setAttribute('color', new T.Float32BufferAttribute(color, 3));
  geometry.computeVertexNormals();
  const material = new T.MeshLambertMaterial({ map, vertexColors: true });
  const mesh = new T.Mesh(geometry, material);
  mesh.name = style;
  return mesh;
}

export function boulevardModels(manager: T.LoadingManager, france: boolean) {
  const loader = new T.TextureLoader(manager);
  function photograph(file: string, anisotropy = 4) {
    const map = loader.load(new URL(file + '.webp', document.baseURI).href);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = anisotropy;
    return map;
  }
  const street = photograph(france ? 'fr-street' : 'tw-street', 8);
  const district = photograph(france ? 'marais' : 'xinyi', 8);
  const leaves = photograph('boulevard-tree');
  const styles: Facade[] = france ? ['bistro', 'boutique', 'marais'] : ['arcade', 'market', 'office'];
  function building(index: number, far = false) {
    return exterior(styles[index], index === 2 ? district : street, far);
  }
  // 三組微彎樹冠沿樹幹錯開，壓低手機遠景的透明像素負擔。
  function tree(far = false) {
    const geo = new T.BufferGeometry();
    const pos: number[] = [],
      uv: number[] = [],
      colors: number[] = [],
      idx: number[] = [];
    const surfaces = far ? 2 : 3;
    for (let i = 0; i < surfaces; i++) {
      const theta = (i * Math.PI) / surfaces;
      const cols = far ? 2 : 6;
      for (let j = 0; j <= cols; j++) {
        const x = j / cols - 0.5;
        for (const f of [0, 0.27, 0.59, 1]) {
          const y = 10.9 * f;
          const z = (f < 0.28 ? 0 : Math.sin(x * Math.PI * 2) * 0.84) + i * 0.017;
          const w = x * (10.3 - i * 0.31);
          pos.push(
            w * Math.cos(theta) + z * Math.sin(theta),
            y * (1 - i * 0.036),
            z * Math.cos(theta) - w * Math.sin(theta),
          );
          uv.push(j / cols, f);
          const light = 0.71 + f * 0.29;
          colors.push(light, light, light);
          const a = pos.length / 3 - 1;
          if (j && f) idx.push(a - 5, a - 1, a, a - 5, a, a - 4);
        }
      }
    }
    geo.setIndex(idx);
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const mesh = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({
        map: leaves,
        color: france ? 0xf7efdc : 0xd7e8dc,
        vertexColors: true,
        alphaTest: 0.55,
        side: T.DoubleSide,
      }),
    );
    mesh.name = 'avenue-tree';
    return mesh;
  }
  function spectators() {
    const map = photograph('fans', 4);
    const geo = new T.PlaneGeometry(7.15, 2.21, 16, 1);
    const p = geo.getAttribute('position');
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.12 * Math.sin(3.2 * p.getX(i)));
    geo.translate(0, 1.105, 0);
    return new T.Mesh(geo, new T.MeshBasicMaterial({ map, side: T.DoubleSide, alphaTest: 0.58 }));
  }
  function tricolor() {
    const map = paint(96, 128, (c) => {
      for (const [i, tone] of ['#142e63', '#f5f0e7', '#e02234'].entries()) {
        c.fillStyle = tone;
        c.fillRect(i * 32, 0, 32, 128);
      }
    });
    const geo = new T.PlaneGeometry(1.2, 2.5, 9, 6);
    const p = geo.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i);
      p.setZ(i, (1.3 - y) * 0.11 * Math.sin(x * 7 + y * 0.81));
    }
    geo.computeVertexNormals();
    geo.translate(0.64, 3.4, 0);
    return new T.Mesh(geo, new T.MeshLambertMaterial({ map, side: T.DoubleSide }));
  }
  return { building, tree, spectators, tricolor };
}
