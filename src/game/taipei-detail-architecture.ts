import * as T from 'three';
import { Architecture, Point } from './kyoto-geometry';

export const tile = {
  brick: 1,
  ashlar: 2,
  marble: 3,
  glass: 4,
  cobalt: 5,
  gold: 6,
  clay: 7,
  lattice: 8,
  gate: 9,
  hall: 10,
  tower: 11,
  grille: 12,
  treasury: 13,
  fret: 14,
};

/** Two photographic texture sheets and small inscriptions share one draw per landmark. */
export function taipeiMaterial(manager: T.LoadingManager) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size * 4;
  const g = canvas.getContext('2d')!;
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  g.fillStyle = '#fff';
  g.fillRect(0, 0, canvas.width, canvas.height);
  const cell = (id: number, paint: () => void) => {
    g.save();
    g.translate((id % 4) * size, Math.floor(id / 4) * size);
    g.beginPath();
    g.rect(0, 0, size, size);
    g.clip();
    paint();
    g.restore();
  };
  const images = new T.ImageLoader(manager);
  for (const [sheet, first] of [
    ['walls', tile.brick],
    ['roofs', tile.cobalt],
  ] as const) {
    images.load('tw-detail-' + sheet + '.webp', (image) => {
      const w = image.width / 2,
        h = image.height / 2;
      for (let i = 0; i < 4; i++) {
        cell(first + i, () => g.drawImage(image, (i % 2) * w, Math.floor(i / 2) * h, w, h, 0, 0, size, size));
      }
      map.needsUpdate = true;
    });
  }
  const inscription = (id: number, text: string, bg: string, ink: string) =>
    cell(id, () => {
      g.fillStyle = bg;
      g.fillRect(0, 0, size, size);
      g.strokeStyle = ink;
      g.lineWidth = 4;
      g.strokeRect(28, 43, 456, 426);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = 'bold 280px "DFKai-SB", KaiTi, "Noto Serif TC", serif';
      g.fillStyle = ink;
      g.fillText(text, 256, 274, 410);
    });
  inscription(tile.gate, '門恩承', '#d1baa0', '#46362e');
  inscription(tile.hall, '館念紀父國', '#4a211a', '#ffdc80');
  inscription(tile.tower, 'TAIPEI 101', '#204349', '#f6faf7');

  cell(tile.grille, () => {
    g.fillStyle = '#331f13';
    g.fillRect(0, 0, size, size);
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 8; i++) {
        const x = 18 + 59.5 * i,
          y = 18 + 59.5 * j;
        g.lineWidth = 7;
        g.strokeStyle = '#cfab70';
        g.strokeRect(x, y, 59.5, 59.5);
        g.strokeStyle = '#a67b42';
        g.strokeRect(x + 15, y + 15, 29, 29);
        g.beginPath();
        g.arc(x + 29.75, y + 29.75, 25, 0, 2 * Math.PI);
        g.stroke();
      }
  });
  cell(tile.treasury, () => {
    g.fillStyle = '#24616b';
    g.fillRect(0, 0, size, size);
    g.translate(256, 256);
    for (const r of [213, 192, 100]) {
      g.beginPath();
      g.arc(0, 0, r, 0, Math.PI * 2);
      g.lineWidth = 11;
      g.strokeStyle = '#b7e0ca';
      g.stroke();
    }
    g.strokeRect(-60, -60, 120, 120);
    for (let j = 0; j < 8; j++) {
      g.rotate(Math.PI / 4);
      g.strokeRect(-21, 119, 42, 52);
      g.fillStyle = '#a1cec4';
      g.fillRect(-6, 98, 12, 94);
    }
  });
  cell(tile.fret, () => {
    g.fillStyle = '#193d61';
    g.fillRect(0, 0, size, size);
    g.lineWidth = 12;
    g.strokeStyle = '#e3cb91';
    for (const j of [0, 1, 2, 3]) {
      g.strokeRect(j * 119 + 20, 28, 116, 456);
      g.strokeRect(j * 119 + 44, 98, 66, 316);
      g.fillStyle = '#53a8ae';
      g.fillRect(j * 119 + 58, 141, 36, 232);
    }
  });
  return new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.66, metalness: 0.02 });
}

export class TaipeiArchitecture extends Architecture {
  override build(material: T.Material, name: string) {
    const mesh = super.build(material, name);
    // Repack Architecture's 8×5 layout into 4×4 while retaining its mip-safe UV insets.
    const uv = mesh.geometry.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) {
      const u = 8 * uv.getX(i),
        v = 5 * (1 - uv.getY(i));
      const id = Math.floor(u) + 8 * Math.floor(v);
      uv.setXY(i, ((id % 4) + (u % 1)) / 4, 1 - (Math.floor(id / 4) + (v % 1)) / 4);
    }
    return mesh;
  }
}

type Roof = {
  z: number;
  width: number;
  depth: number;
  topWidth: number;
  topDepth: number;
  base: number;
  peak: number;
  lift: number;
  surface: number;
  octagonal?: boolean;
  rise?: number;
};

export function footprint(width: number, depth: number, octagonal = false) {
  const w = width / 2,
    d = depth / 2;
  const f = Math.SQRT2 - 1;
  return octagonal
    ? [
        [-w * f, d],
        [w * f, d],
        [w, d * f],
        [w, -d * f],
        [w * f, -d],
        [-w * f, -d],
        [-w, -d * f],
        [-w, d * f],
      ]
    : [
        [-w, d],
        [w, d],
        [w, -d],
        [-w, -d],
      ];
}

/** A swept roof has concave slopes, lifted corners, a separate fascia, soffit and ridge caps. */
export function roof(m: Architecture, r: Roof) {
  const rim = footprint(r.width, r.depth, r.octagonal);
  const top = footprint(r.topWidth, r.topDepth, r.octagonal);
  const blue = r.surface === tile.cobalt,
    gold = r.surface === tile.gold;
  const ridge = blue ? 0x344f91 : gold ? 0xeeb344 : 0x62615d;
  const edge = blue ? 0x1e4c83 : gold ? 0xefb741 : 0x6c6560;
  const below = blue ? 0x495972 : gold ? 0x704a33 : 0x482c22;
  const thickness = blue ? 0.4 : gold ? 0.55 : 0.23;
  const radius = blue ? 0.18 : gold ? 0.175 : 0.106;
  for (let side = 0; side < rim.length; side++) {
    const next = (side + 1) % rim.length;
    const length = Math.hypot(rim[side][0] - rim[next][0], rim[side][1] - rim[next][1]);
    const groups = Math.max(1, Math.round(length / (gold ? 8 : 5.5)));
    const steps = groups * 4,
      courses = 8;
    const point = (u: number, t: number, dy = 0): Point => {
      const xz = (axis: number) => {
        const a = rim[side][axis] * (1 - u) + rim[next][axis] * u;
        const b = top[side][axis] * (1 - u) + top[next][axis] * u;
        return a * (1 - t) + b * t;
      };
      const corner = r.lift * Math.pow(Math.abs(2 * u - 1), 3.8);
      const middle = (r.rise ?? 0) * Math.pow(Math.sin(Math.PI * u), 6);
      const y = r.base + (r.peak - r.base) * (0.27 * t + 0.73 * t * t) + (corner + middle) * (1 - t) ** 2;
      return [xz(0), y + dy, r.z + xz(1)];
    };
    for (let i = 0; i < steps; i++) {
      const u = i / steps,
        v = (i + 1) / steps,
        start = (i % 4) / 4;
      for (let j = 0; j < courses; j++) {
        const t = j / courses,
          end = (j + 1) / courses;
        const tex = (j % 4) / 4;
        m.face(
          point(u, t),
          point(v, t),
          point(v, end),
          point(u, end),
          0xffffff,
          r.surface,
          1,
          start,
          start + 0.25,
          tex,
          tex + 0.25,
        );
      }
      const fascia = (y0: number, y1: number, color: number) => {
        m.face(point(u, 0, y0), point(v, 0, y0), point(v, 0, y1), point(u, 0, y1), color);
      };
      fascia(-thickness, -thickness * 0.8, below);
      fascia(-thickness * 0.8, -thickness * 0.6, gold ? 0xf6d890 : 0xd1c7ac);
      fascia(-thickness * 0.6, 0, edge);
      for (let j = 0; j < 3; j++) {
        const a = j * 0.19,
          b = (j + 1) * 0.19;
        m.face(
          point(v, a, -thickness),
          point(u, a, -thickness),
          point(u, b, -thickness),
          point(v, b, -thickness),
          below,
          0,
          0.75,
        );
      }
      const detail = i % 2 === 0 ? edge : below;
      m.rod(
        point(u, 0, -thickness),
        point(u, 0.26, -thickness),
        radius * 0.47,
        detail,
        4,
        radius * 0.55,
        0,
        false,
      );
    }
    for (let j = 0; j < courses; j++) {
      const a = j / courses,
        b = (j + 1) / courses;
      m.rod(point(0, a, 0.055), point(0, b, 0.055), radius, ridge, 7, radius, 0, j === 0);
    }
    if (r.lift > 0.6) {
      const end = point(0, 0, 0.08);
      m.rod(
        end,
        [end[0] * 1.014, end[1] + radius * 3, r.z + (end[2] - r.z) * 1.014],
        radius * 1.2,
        ridge,
        6,
        0.03,
      );
    }
  }
}
