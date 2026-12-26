import * as T from 'three';
import { randomSource } from './kyoto-atlas';

export const tile = {
  metal: 1,
  roof: 2,
  glass: 3,
  concrete: 4,
  wool: 5,
  moss: 6,
  basalt: 7,
  grass: 8,
  lupine: 12,
  ridge: 16,
};

const size = 192;
const tau = 2 * Math.PI;
type Context = CanvasRenderingContext2D;

// Stratified volcanic cliffs, broken snowfields and vertical meltwater channels.
function ridge(c: Context, random: () => number) {
  const surface = c.createImageData(size, size);
  const field = Float32Array.from({ length: size * size }, () => random() - 0.5);
  function sample(x: number, y: number, sx: number, sy: number) {
    x /= sx;
    y /= sy;
    const i = Math.floor(x) + Math.floor(y) * size;
    const u = x % 1,
      v = y % 1;
    return (
      (field[i] * (1 - u) + field[i + 1] * u) * (1 - v) +
      (field[i + size] * (1 - u) + field[i + size + 1] * u) * v
    );
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const p = (y * size + x) * 4;
      const u = x + 9 + 4 * Math.sin(y * 0.105 + x * 0.18) + 2 * Math.cos(y * 0.069);
      const fluting = sample(u, y, 2, 14) + sample(x, y, 7, 40) + 0.44 * sample(x, y, 2, 6);
      const stratum = y + 2.7 * Math.sin(x * 0.078) + 0.09 * x;
      const grain = 42 * field[p >> 2] + 9 * Math.sin(stratum * 1.7) + 45 * fluting;
      const snow =
        48 +
        18 * Math.cos(x * 0.126) +
        13 * Math.sin(x * 0.25) +
        10 * Math.sin(x * 0.049) -
        67 * fluting +
        10 * (random() - 0.5);
      const base =
        y < snow
          ? [234, 242, 247]
          : y > 124 + 14 * Math.sin(x * 0.2) + 61 * fluting
            ? [124, 133, 74]
            : [90, 89, 86];
      for (let k = 0; k < 3; k++) surface.data[p + k] = base[k] + grain * (y < snow ? 0.33 : 1);
      surface.data[p + 3] = 255;
    }
  }
  c.putImageData(surface, 0, 0);
}

function meadow(c: Context, random: () => number, variant: number, flowers: boolean) {
  function petal(x: number, y: number, a: number, b: number, angle: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, a, b, angle, 0, tau);
    c.fill();
  }
  function blades(count: number, scale: number) {
    for (let i = 0; i < count; i++) {
      const x = 25 + random() * 136;
      const h = (25 + random() ** 2 * 133) * scale * (1 - Math.abs(x - 96) / 145);
      const lean = (x - 96) * 0.19 + (random() - 0.42) * 36;
      const color = ['#6e7834', '#bdba64', '#97a14b', '#787e36', '#455827', '#d6bb69'];
      c.fillStyle = color[Math.floor(random() * (variant === 3 ? 6 : 5))];
      c.beginPath();
      c.moveTo(x - 1.65, 192);
      c.quadraticCurveTo(x - 1, 192 - h * 0.64, x + lean, 192 - h);
      c.quadraticCurveTo(x + 1, 192 - h * 0.59, x + 1.5, 192);
      c.fill();
      if (h > 74 && random() < 0.32) petal(x + lean, 192 - h, 1.26, 6.5, lean / 54, '#d6c286');
    }
  }
  blades(200, flowers ? 0.5 : 1.18);
  if (flowers) {
    const palette = [
      ['#3c4280', '#6763b9', '#aea6fd', '#e5e1ff'],
      ['#3b3972', '#554b94', '#9386e5', '#d4d1ff'],
      ['#3c5283', '#567ac2', '#999bf2', '#e8e3ff'],
      ['#4f3985', '#7653aa', '#c2a4ee', '#f9ecff'],
    ];
    for (let i = 0; i < 8; i++) {
      const x = 24 + ((i * 49) % 151);
      const lean = 21 * (random() - 0.5);
      const y = i === 1 ? 14 : 23 + random() * 72;
      const colors = palette[(variant + (i % 3)) % 4];
      c.strokeStyle = '#4a652d';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x, 188);
      c.lineTo(x + lean, y);
      c.stroke();
      for (let j = 0; j < 4; j++) {
        const base = 182 - j * 11;
        for (let k = 0; k < 8; k++) {
          const a = (k * tau) / 8;
          petal(
            x + lean * 0.25 + Math.cos(a) * 9,
            base + Math.sin(a) * 4,
            10,
            2.25,
            a,
            k % 2 ? '#60833e' : '#446636',
          );
        }
      }
      const length = (182 - y) * 0.46;
      for (let j = 0; j < 21; j++) {
        const t = j / 21,
          radius = 0.65 + Math.sqrt(t) * 2.35;
        const height = y + t * length;
        const center = x + (lean * (188 - height)) / (188 - y);
        for (const side of [-1, 1]) {
          const dx = center + (side + Math.sin(j * 2.4) * 0.51) * radius;
          petal(dx, height, radius * 1.5, 2.86, side * -0.39, colors[0]);
          petal(dx, height - 1.7, radius * 1.29, 2.12, side * -0.3, colors[j % 3 ? 1 : 2]);
          petal(dx + side, height - 2.7, 1.47, 0.78, 0, colors[j % 4 ? 2 : 3]);
        }
      }
    }
  }
  blades(145, flowers ? 0.24 : 0.48);
}

export function icelandAtlas() {
  const random = randomSource(84267);
  const atlas = document.createElement('canvas');
  atlas.width = size * 8;
  atlas.height = size * 5;
  const target = atlas.getContext('2d')!;
  const cell = document.createElement('canvas');
  cell.width = cell.height = size;
  const c = cell.getContext('2d')!;
  for (let id = 0; id <= tile.ridge; id++) {
    c.clearRect(0, 0, size, size);
    if (id === tile.ridge) ridge(c, random);
    else if (id >= tile.grass) meadow(c, random, id % 4, id >= tile.lupine);
    else if (id === tile.glass) {
      const sky = c.createLinearGradient(0, 0, 52, 160);
      sky.addColorStop(0, '#94b2bd');
      sky.addColorStop(0.58, '#557984');
      sky.addColorStop(0.61, '#35454e');
      sky.addColorStop(1, '#243239');
      c.fillStyle = sky;
      c.fillRect(0, 0, size, size);
      for (const x of [1, 181]) {
        c.fillStyle = '#e7e1cb62';
        c.fillRect(x, 0, 10, size);
      }
      c.fillStyle = '#1a28289c';
      c.fillRect(0, 0, size, 15);
      for (const x of [0, 91, 176]) c.fillRect(x, 0, 16, size);
      for (const y of [0, 57, 178]) c.fillRect(0, y, size, 13);
      c.fillStyle = '#eeeae0';
      for (const x of [0, 91, 179]) c.fillRect(x, 0, 10, size);
      for (const y of [0, 57, 179]) c.fillRect(0, y, size, 10);
    } else {
      const pixels = c.createImageData(size, size);
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = 4 * (x + y * size);
          const grit = random() + random() - 1;
          const veins = Math.sin(x * 0.128 + 1.2 * Math.cos(y * 0.12)) + Math.cos(y * 0.071 + x * 0.14);
          let v = 255;
          if (id === tile.metal || id === tile.roof) {
            v = 226 + grit * 10 + 25 * Math.sin((tau * x) / (id === tile.roof ? 5 : 4)) - 24 * (y / size) ** 5;
          } else if (id === tile.concrete) v = 222 + 27 * grit + 7 * veins;
          else if (id === tile.wool) v = 227 + 23 * grit + 9 * (Math.cos(0.6 * y) + Math.sin(0.47 * x + veins));
          else if (id >= tile.moss) {
            const crack = Math.abs(Math.sin(x * 0.063 + y * 0.015 + veins * 0.23)) < 0.07;
            v = 202 + 61 * grit + 23 * veins - (crack && id === tile.basalt ? 54 : 0);
          }
          pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = v;
          pixels.data[i + 3] = 255;
        }
      }
      c.putImageData(pixels, 0, 0);
    }
    target.drawImage(cell, (id % 8) * size, Math.floor(id / 8) * size);
  }
  const map = new T.CanvasTexture(atlas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
