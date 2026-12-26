import * as T from 'three';
import { randomSource } from './kyoto-atlas';
import { Architecture, type Point } from './kyoto-geometry';

export const finish = { wall: 1, glass: 2, zinc: 3, rock: 4, moss: 5, column: 6, talus: 7, ash: 8 };
export const tau = Math.PI * 2;

const hash = randomSource(331812);
const field = Float32Array.from({ length: 128 * 128 }, hash);
export function noise(x: number, y: number) {
  const tx = Math.floor(x),
    ty = Math.floor(y);
  const u = x - tx,
    v = y - ty;
  const a = (ty & 127) * 128,
    b = ((ty + 1) & 127) * 128,
    i = tx & 127,
    j = (tx + 1) & 127;
  const wx = u * u * (3 - 2 * u),
    wy = v * v * (3 - 2 * v);
  return (
    (field[a + i] * (1 - wx) + field[a + j] * wx) * (1 - wy) +
    (field[b + i] * (1 - wx) + field[b + j] * wx) * wy
  );
}

// Monochrome mineral grain and weathered edges. The mesh supplies the local geology and colour.
export function basaltMaterial() {
  const canvas = document.createElement('canvas');
  const size = 192;
  canvas.width = size * 8;
  canvas.height = size * 5;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const rnd = randomSource(58322);
  for (let id = 1; id <= 8; id++) {
    const pixels = ctx.createImageData(size, size);
    for (let j = 0; j < size; j++)
      for (let i = 0; i < size; i++) {
        const u = i / size,
          v = j / size;
        const large = noise(u * 4 + id * 23, v * 4),
          mid = noise(u * 13, v * 11 + id * 17),
          fine = noise(u * 41, v * 31);
        const grain = large * 0.33 + mid * 0.38 + fine * 0.16 + rnd() * 0.13;
        const fissure = noise(u * 7 + grain * 1.3, v * 1.06 + id);
        let grey = 196 + grain * 55;
        switch (id) {
          case finish.wall:
            grey = 235 + grain * 23 - 9 * noise(u * 70, v * 0.87) - 16 * Math.exp(-v * 19);
            break;
          case finish.glass:
            grey = 210 - v * 126 + grain * 36 - (i % 26 < 3 ? 99 : 0);
            break;
          case finish.zinc:
            grey = 193 + grain * 62 - (i % 19 < 2 ? 61 : 0);
            break;
          case finish.rock:
            grey = 93 + grain * 177 + (fissure - 0.4) * 78 - (fissure < 0.18 ? 55 : 0);
            break;
          case finish.moss:
            grey = 125 + grain * 145 + (fine - 0.48) * 36 + (rnd() - 0.5) * 42;
            break;
          case finish.column:
            grey =
              172 +
              grain * 83 +
              8 * Math.cos(u * 63) -
              (u < 0.074 || u > 0.924 ? 35 : 0) -
              41 * Math.pow(v, 8) -
              (Math.sin(v * 23 + u * 0.8 + fine * 0.39) > 0.991 ? 55 : 0);
            break;
          case finish.talus:
            grey = 126 + grain * 141 + (mid - 0.5) * 31 + Math.sin(v * 124 + grain * 5) * 10;
            break;
          case finish.ash:
            grey =
              125 + grain * 134 + Math.sin(v * 53 + large * 11 + fine * 3) * 19 - (fissure < 0.23 ? 52 : 0);
            break;
        }
        const index = (j * size + i) * 4;
        pixels.data[index] = pixels.data[index + 1] = pixels.data[index + 2] = grey;
        pixels.data[index + 3] = 255;
      }
    ctx.putImageData(pixels, (id % 8) * size, Math.floor(id / 8) * size);
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.96, side: T.DoubleSide });
}

export function boulder(
  m: Architecture,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  colour: number,
  seed: number,
) {
  const pt = (j: number, top: boolean): Point => {
    const t = j % 6,
      a = seed + (t * tau) / 6;
    const radius = r * (0.75 + 0.31 * noise(seed + t * 17, 24)) * (top ? 0.55 : 1);
    return [
      x + radius * Math.cos(a) + (top ? 0.17 * r : 0),
      y + (top ? h * (0.51 + 0.41 * noise(seed, t * 9)) : 0),
      z + radius * Math.sin(a),
    ];
  };
  for (let i = 0; i < 6; i++) {
    const a = pt(i, true),
      b = pt(i + 1, true);
    m.face(pt(i + 1, false), pt(i, false), a, b, colour, finish.rock);
    m.face(b, a, [x, y + h, z], [x, y + h, z], colour, finish.talus);
  }
}
