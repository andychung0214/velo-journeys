import * as T from 'three';
import { randomSource } from './kyoto-atlas';

export const textile = {
  limestone: 1,
  bronze: 2,
  slate: 3,
  roof: 4,
  window: 5,
  entrance: 6,
  grille: 7,
  coffers: 8,
  shield: 9,
  names: 10,
  acanthus: 11,
  stone: 12,
  balcony: 13,
  brick: 14,
  hieroglyph: 15,
  gilded: 16,
  water: 17,
  glass: 18,
  wing: 19,
  arch: 20,
  decks: 21,
};
export const tau = 2 * Math.PI;

export function parisMaterial() {
  const canvas = document.createElement('canvas');
  const size = 224;
  canvas.width = 8 * size;
  canvas.height = 5 * size;
  const g = canvas.getContext('2d', { willReadFrequently: true })!;
  const rand = randomSource(1889);
  const rect = (x: number, y: number, w: number, h: number, fill: string) => {
    g.fillStyle = fill;
    g.fillRect(x, y, w, h);
  };
  const ellipse = (x: number, y: number, rx: number, ry: number, angle: number, fill: string) => {
    g.beginPath();
    g.ellipse(x, y, rx, ry, angle, 0, tau);
    g.fillStyle = fill;
    g.fill();
  };
  const frame = (x: number, y: number, w: number, h: number, c: string, stroke: number) => {
    g.strokeStyle = c;
    g.lineWidth = stroke;
    g.strokeRect(x, y, w, h);
  };
  const t = textile;
  rect(0, 0, canvas.width, canvas.height, '#fff');
  for (const k of Object.values(t)) {
    g.save();
    g.translate((k % 8) * size, Math.floor(k / 8) * size);
    g.beginPath();
    g.rect(0, 0, size, size);
    g.clip();
    if (k === t.limestone || k === t.slate || k === t.brick || k === t.roof) {
      const rows = k === t.brick ? 11 : k === t.roof ? 15 : k === t.slate ? 9 : 7;
      const h = size / rows;
      rect(0, 0, size, size, k === t.roof ? '#494b51' : '#9e9991');
      for (let i = 0; i < rows; i++) {
        let x = i % 2 ? -h : -4;
        while (x < size) {
          const w = h * (k === t.roof ? 1 : 1.45 + rand() * 0.95);
          rect(x, h * i, w - 1, h - 1.24, 'hsl(37,10%,' + (81 + 16 * rand()) + '%)');
          rect(x, h * i, w - 1, 1.59, '#fffcec91');
          rect(x, h * (i + 1) - 2.17, w, 1.6, '#2a221943');
          x += w;
        }
      }
    } else if (k === t.window || k === t.arch || k === t.entrance || k === t.decks) {
      const deck = k === t.decks,
        door = k === t.entrance;
      rect(0, 0, size, size, '#b0a48f');
      g.save();
      if (k === t.arch || door) {
        g.beginPath();
        g.moveTo(16, 224);
        g.lineTo(16, 95);
        g.bezierCurveTo(16, -19, 208, -19, 208, 95);
        g.lineTo(208, 224);
        g.closePath();
        g.lineWidth = 12;
        g.strokeStyle = '#f2e5ce';
        g.stroke();
        g.clip();
      }
      const glass = g.createLinearGradient(0, 0, 0, size);
      glass.addColorStop(0, '#1e2326');
      glass.addColorStop(0.43, door ? '#39332e' : '#5e7482');
      glass.addColorStop(0.62, '#323f4b');
      glass.addColorStop(1, '#1f2228');
      g.fillStyle = glass;
      g.fillRect(12, 10, 200, 211);
      for (let i = 0; i < (deck ? 9 : 4); i++) {
        rect(16 + i * (deck ? 24 : 62), 0, 5, 224, deck ? '#302822' : '#aa9d85');
      }
      for (let i = 0; i < 5; i++) rect(0, 17 + i * 46, 224, 4, '#7c7c75');
      if (!deck) {
        rect(106, 0, 12, 224, '#d4c4a8');
        rect(0, 88, 224, 8, '#cbbda9');
        rect(0, 95, 224, 3, '#6f6558');
      }
      g.restore();
    } else if (k === t.coffers) {
      rect(0, 0, size, size, '#574e44');
      for (const [i, c] of ['#f3e7d9', '#c4b7a2', '#f9f3e8', '#9e9382', '#d6c9bb'].entries()) {
        frame(10 + i * 7, 10 + i * 7, 204 - i * 14, 204 - i * 14, c, 8);
      }
      for (let i = 0; i < 16; i++) {
        const a = (i * tau) / 16;
        ellipse(112 + 36 * Math.cos(a), 112 + 36 * Math.sin(a), 32, 8, a, i % 2 ? '#dbcdbb' : '#9b8c7d');
      }
      ellipse(112, 112, 22, 22, 0, '#d4c5b0');
      ellipse(112, 112, 16, 16, 0, '#9b8f7e');
    } else if (k === t.shield || k === t.wing) {
      rect(0, 0, size, size, '#d2c5ae');
      frame(11, 10, 202, 204, '#8d7968', 5);
      frame(16, 15, 193, 194, '#f8e8d2', 6);
      for (let i = 0; i < 30; i++) {
        const a = (i * tau) / 30;
        ellipse(112 + 61 * Math.cos(a), 111 + 70 * Math.sin(a), 8, 18, a - 0.64, '#8d7d69');
        ellipse(111 + 61 * Math.cos(a), 108 + 70 * Math.sin(a), 7, 16, a - 0.64, '#eee3d1');
      }
      ellipse(112, 112, 42, 51, 0, '#b0a391');
      ellipse(112, 108, 37, 46, 0, '#e4d6bf');
      g.fillStyle = '#87735e';
      g.font = 'bold 22px serif';
      g.textAlign = 'center';
      g.fillText('PARIS', 112, 116, 62);
    } else if (k === t.acanthus || k === t.balcony || k === t.grille) {
      rect(0, 0, size, size, '#766e64');
      for (let i = 0; i < 10; i++) {
        const x = (i + 0.5) * 22.4;
        rect(x - 5, 18, 10, 190, '#d6c7b1');
        ellipse(x, 129, 9, 59, 0, '#f0dcc4');
        rect(x - 8, 53, 16, 21, '#f4e3c2');
        rect(x - 7, 173, 14, 19, '#b99777');
      }
      for (const y of [14, 29, 196, 207]) rect(0, y, size, 8, '#f4eee1');
    } else if (k === t.names) {
      const names = ['MARCEAU', 'KELLERMANN', 'DUMAS', 'LEFEBVRE', 'JOURDAN', 'MASSÉNA', 'MURAT', 'NEY'];
      rect(0, 0, size, size, '#ddd1bc');
      g.font = 'bold 9px serif';
      g.fillStyle = '#645c51';
      g.textAlign = 'center';
      for (let i = 0; i < 3; i++) {
        rect(7 + i * 70, 13, 1.7, 199, '#867563');
        for (let j = 0; j < 16; j++)
          g.fillText(names[(i * 3 + j) % names.length], 42 + 70 * i, j * 12 + 23, 59);
      }
    } else if (k === t.hieroglyph) {
      rect(0, 0, size, size, '#ddc6ab');
      for (let i = 0; i < 3; i++) {
        const x = 42 + 70 * i;
        rect(x - 34, 0, 3, 224, '#89674c');
        rect(x + 30, 0, 2, 224, '#f2ddc2');
        for (let j = 0; j < 9; j++) {
          const y = 15 + j * 23;
          if (rand() > 0.6) ellipse(x, y, 13, 7, 0, '#845d3f');
          else {
            rect(x - 17, y - 5, 34, 2.3, '#765b3c');
            ellipse(x + 7, y + 2, 6, 4, 0, '#93694a');
            rect(x - 12, y - 8, 3, 15, '#77533c');
            rect(x + 4, y + 5, 17, 3, '#715036');
          }
        }
      }
    } else if (k === t.glass || k === t.gilded || k === t.water) {
      const gradient = g.createLinearGradient(4, 0, k === t.glass ? 18 : 220, 215);
      const colors =
        k === t.glass
          ? ['#b5dfef', '#91b5cc', '#6497b0', '#8eafae', '#456775']
          : k === t.water
            ? ['#579da6', '#92c5c0', '#57969d', '#76aaa8', '#498387']
            : ['#c68c32', '#ffdd8a', '#fff2b2', '#b68637', '#ffcf6c'];
      colors.forEach((color, i) => gradient.addColorStop(i * 0.25, color));
      g.fillStyle = gradient;
      g.fillRect(0, 0, size, size);
      if (k === t.water) {
        for (let i = 0; i < 650; i++) rect(rand() * size, rand() * size, rand() * 29, 1.63, '#edfff949');
      }
    }
    for (let i = 0; i < 85; i++) {
      rect(rand() * size, -8, 0.6 + rand() * 3.2, rand() * 218, 'rgba(44,37,25,' + rand() * 0.07 + ')');
    }
    const shade = g.createLinearGradient(0, 0, 0, size);
    shade.addColorStop(0, '#23191242');
    shade.addColorStop(0.17, '#1f151210');
    shade.addColorStop(0.8, '#231d1400');
    shade.addColorStop(1, '#211b1224');
    g.fillStyle = shade;
    g.fillRect(0, 0, size, size);
    g.restore();
  }
  const raw = g.getImageData(0, 0, canvas.width, 3 * size);
  for (let i = 0; i < raw.data.length; i += 4) {
    if (i < size * canvas.width * 4 && (i / 4) % canvas.width < size) continue;
    const grain = 20 * (rand() - 0.5);
    for (let c = 0; c < 3; c++) raw.data[i + c] += grain;
  }
  g.putImageData(raw, 0, 0);
  const map = new T.CanvasTexture(canvas);
  map.anisotropy = 4;
  map.colorSpace = T.SRGBColorSpace;
  return new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.795, metalness: 0.055 });
}
