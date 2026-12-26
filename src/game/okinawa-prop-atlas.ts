import * as T from 'three';
import { randomSource } from './kyoto-atlas';

export const tile = {
  stucco: 1,
  cedar: 2,
  glass: 3,
  tileRoof: 4,
  stone: 5,
  lattice: 6,
  grille: 7,
  frond: 8,
  bark: 9,
  leaves: 10,
  hibiscus: 11,
  karst: 12,
  canopy: 13,
  awning: 14,
  screen: 15,
  sign: 16,
  curtain: 24,
  drinks: 25,
  blind: 26,
  breezeBlock: 27,
  laundry: 28,
  textile: 29,
  banner: 32,
};

// Keep the same 8 by 5 UV grid as Architecture. Each plant and building shares this atlas.
export function islandAtlas() {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1280;
  const ctx = canvas.getContext('2d')!;
  const rand = randomSource(77393);
  const tau = Math.PI * 2;
  function rect(x: number, y: number, w: number, h: number, fill: string) {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
  }
  function stroke(x: number, y: number, dx: number, dy: number, color: string, w: number) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + dx, y + dy);
    ctx.stroke();
  }
  function grade(a: string, b: string, c: string, d: string) {
    const ramp = ctx.createLinearGradient(0, 8, 0, 248);
    ramp.addColorStop(0, a);
    ramp.addColorStop(0.41, b);
    ramp.addColorStop(0.52, c);
    ramp.addColorStop(1, d);
    ctx.fillStyle = ramp;
    ctx.fillRect(0, 0, 256, 256);
  }
  function speckle(n: number, size: number) {
    for (let j = 0; j < n; j++) {
      const r = rand() * size;
      rect(rand() * 256, rand() * 256, r, r * (0.35 + rand()), rand() < 0.52 ? '#24170d23' : '#fffaea23');
    }
  }
  function face(index: number, draw: () => void) {
    ctx.save();
    ctx.translate((index % 8) * 256, Math.floor(index / 8) * 256);
    ctx.beginPath();
    ctx.rect(0, 0, 256, 256);
    ctx.clip();
    draw();
    ctx.restore();
  }
  function label(text: string, x: number, y: number, width: number, height: number, color: string) {
    ctx.save();
    ctx.font = 'bold 90px "Yu Mincho","Microsoft JhengHei",serif';
    ctx.translate(x, y);
    ctx.scale(width / Math.max(1, ctx.measureText(text).width), height / 90);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }
  function petals(x: number, y: number, scale: number, angle: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    for (let k = 0; k < 5; k++) {
      ctx.rotate(tau / 5);
      const bloom = ctx.createLinearGradient(0, -111, 0, 0);
      bloom.addColorStop(0, '#fff3d9');
      bloom.addColorStop(0.54, '#ffb5a3');
      bloom.addColorStop(1, '#870f28');
      ctx.fillStyle = bloom;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-89, -65, -59, -120, -12, -106);
      ctx.bezierCurveTo(23, -134, 89, -45, 0, 0);
      ctx.fill();
      for (let i = -2; i < 3; i++) stroke(0, 0, i * 16, -81, '#cd344734', 2);
    }
    stroke(0, 0, 54, -53, '#ffcd52', 5);
    for (let j = 0; j < 13; j++) rect(40 + rand() * 25, -64 + rand() * 20, 5, 5, '#ffffc8');
    ctx.restore();
  }
  rect(0, 0, 2048, 1280, 'white');
  face(tile.stucco, () => {
    grade('#aba89f', '#fffdf8', '#fffefc', '#e2dfd9');
    speckle(2800, 2.5);
    for (let i = 0; i < 82; i++) rect(rand() * 256, 0, rand() * 6, rand() ** 3 * 149, '#635c4520');
  });
  face(tile.cedar, () => {
    grade('#927662', '#f1ddc3', '#f7e6d7', '#ae947d');
    for (let j = 0; j < 240; j++) rect(rand() * 256, 0, rand() * 2.8, 256, '#38261822');
    for (let j = 0; j < 256; j += 32) rect(j, 0, 1.8, 256, '#24120f7f');
  });
  face(tile.glass, () => {
    grade('#29556a', '#a7e5ee', '#a6c3bf', '#253035');
    for (let i = 0; i < 5; i++) rect(i * 53, 0, 50, 256, 'rgba(5,26,35,' + rand() * 0.42 + ')');
    for (let i = 0; i < 33; i++) rect(rand() * 256, 120 + rand() * 40, 5 + rand() * 21, 120, '#132c353c');
    for (let x = 0; x < 256; x += 64) {
      rect(x - 3, 0, 6, 256, '#1f3238');
      rect(x, 0, 1.5, 256, '#e9eddf');
      stroke(x + 5, 0, -110, 256, '#e6f9ff24', 14);
    }
    rect(0, 43, 256, 4, '#333e41');
    rect(0, 47, 256, 1.3, '#fafffda3');
  });
  face(tile.tileRoof, () => {
    rect(0, 0, 256, 256, '#743922');
    for (let y = 0; y < 256; y += 24)
      for (let x = 0; x < 256; x += 16) {
        rect(x, y, 15, 22, 'hsl(' + (10 + rand() * 7) + ',58%,' + (42 + rand() * 15) + '%)');
        rect(x, y + 2, 4, 19, '#ffab67');
        rect(x + 4, y, 5, 21, '#94351c');
        rect(x, y + 19, 15, 3, '#75321c');
        rect(x, y, 15, 1.8, '#ffebd5');
        rect(x + 13, y, 2, 22, '#ffdfbc');
      }
    speckle(850, 2.7);
  });
  face(tile.stone, () => {
    rect(0, 0, 256, 256, '#483b2c');
    for (let z = 0; z < 256; z += 48) {
      let x = -rand() * 48;
      while (x < 256) {
        const w = 35 + rand() * 59;
        ctx.beginPath();
        ctx.roundRect(x, z, w - 2, 45, 3 + rand() * 11);
        ctx.fillStyle = 'hsl(40,12%,' + (42 + rand() * 39) + '%)';
        ctx.fill();
        x += w;
      }
    }
    speckle(1600, 4.7);
  });
  face(tile.lattice, () => {
    grade('#3f2918', '#c6ad82', '#e0c49a', '#7d6844');
    for (let x = 0; x < 256; x += 16) rect(x, 0, 4, 256, '#4d3022');
    for (let y = 0; y < 256; y += 48) rect(0, y, 256, 5, '#3d261b');
  });
  face(tile.grille, () => {
    rect(0, 0, 256, 256, '#e3e3da');
    ctx.beginPath();
    ctx.arc(113, 127, 95, 0, tau);
    ctx.fillStyle = '#2f3940';
    ctx.fill();
    for (let x = 19; x < 208; x += 8) rect(x, 26, 3.2, 203, '#d4d2c7db');
    for (let y = 30; y < 229; y += 12) rect(19, y, 186, 2, '#ffffff87');
    rect(218, 26, 21, 17, '#70abbc');
    rect(210, 53, 31, 2, '#7a817b');
  });
  face(tile.frond, () => {
    ctx.clearRect(0, 0, 256, 256);
    for (let n = 0; n < 84; n++) {
      const t = n / 84,
        y = 242 - 226 * t;
      for (const side of [-1, 1]) {
        const endX = 128 + side * (16 + 93 * Math.sin(t * Math.PI) ** 0.45) * (0.76 + rand() * 0.3);
        const endY = Math.max(10, y - 12 - rand() * 21);
        ctx.fillStyle = 'hsl(' + (69 + rand() * 24) + ',59%,' + (31 + rand() * 27) + '%)';
        ctx.beginPath();
        ctx.moveTo(128, y);
        ctx.quadraticCurveTo(128 + side * 52, y - 16, endX, endY);
        ctx.quadraticCurveTo(128 + side * 49, y - 8, 128, y + 5);
        ctx.fill();
        stroke(128, y, endX - 128, endY - y, '#eafa8c36', 0.9);
      }
    }
    stroke(128, 247, 0, -238, '#c3c86c', 4.5);
    stroke(124, 247, 0, -238, '#54772e', 2.4);
  });
  face(tile.bark, () => {
    grade('#695444', '#c2ab91', '#b99870', '#96755c');
    for (let j = 0; j < 256; j += 18) {
      stroke(0, j, 256, rand() * 2.4, '#634a39', 5);
      stroke(0, j - 3, 256, 1, '#e3c795', 2.1);
    }
    speckle(1800, 5);
  });
  face(tile.leaves, () => {
    ctx.clearRect(0, 0, 256, 256);
    for (let i = 0; i < 95; i++) {
      const d = tau * rand(),
        r = Math.sqrt(rand()) * 85;
      ctx.save();
      ctx.translate(128 + r * Math.cos(d), 128 + r * Math.sin(d));
      ctx.rotate(d + rand() * 2.3);
      const width = 11 + rand() * 13;
      ctx.fillStyle = 'hsl(' + (79 + rand() * 52) + ',55%,' + (15 + i * 0.31 + rand() * 10) + '%)';
      ctx.beginPath();
      ctx.moveTo(0, -35);
      ctx.quadraticCurveTo(width * 1.26, -2, 0, 31);
      ctx.quadraticCurveTo(-width * 1.32, -1, 0, -35);
      ctx.fill();
      stroke(0, 27, 0, -55, '#feffb951', 1.8);
      ctx.restore();
    }
  });
  face(tile.hibiscus, () => {
    ctx.clearRect(0, 0, 256, 256);
    petals(128, 128, 0.97, 0.25);
  });
  face(tile.karst, () => {
    grade('#d7d4bf', '#a29d88', '#8d8879', '#413f34');
    for (let i = 0; i < 510; i++) {
      const x = rand() * 256;
      stroke(x, rand() * 256, rand() * 31 - 14, rand() * 85, '#372b1f26', rand() * 13);
    }
    speckle(1500, 7);
  });
  face(tile.canopy, () => {
    rect(0, 0, 256, 256, '#254e37');
    for (let i = 0; i < 1200; i++) {
      ctx.beginPath();
      ctx.arc(256 * rand(), 256 * rand(), 2 + rand() * 11, 0, tau);
      ctx.fillStyle = 'hsl(' + (82 + rand() * 60) + ',42%,' + (23 + rand() * 21) + '%)';
      ctx.fill();
    }
    speckle(1800, 5);
  });
  face(tile.awning, () => {
    for (let i = 0; i < 256; i += 32) {
      rect(i, 0, 16, 256, '#fff6d5');
      rect(i + 16, 0, 16, 256, '#288b91');
      rect(i + 29, 0, 3, 256, '#196166');
    }
  });
  face(tile.screen, () => {
    rect(0, 0, 256, 256, '#e6ead9');
    for (let i = 0; i < 256; i += 9) rect(0, i, 256, 3, '#566669');
  });
  const signs = ['沖縄そば', '珊瑚食堂', '島の宿', '海風珈琲', 'やちむん', '海の家', '美ら海', '島商店'];
  const palettes = ['#a03629', '#167886', '#075673', '#317970', '#9d4f27', '#25476c', '#0f7877', '#cb4a2c'];
  for (let n = 0; n < signs.length; n++)
    face(tile.sign + n, () => {
      rect(0, 0, 256, 256, palettes[n]);
      rect(10, 12, 236, 232, '#fffbef');
      rect(12, 19, 232, 218, palettes[n]);
      label(signs[n], 126, 123, 198, 142, '#fff9e9');
      speckle(500, 1.6);
    });
  face(tile.curtain, () => {
    grade('#082541', '#154777', '#0a5780', '#0d2d4e');
    label('島料理', 128, 124, 188, 109, '#fffae4');
    for (let j = 0; j < 2; j++) rect(88 + j * 80, 20, 4, 236, '#1c1817');
  });
  face(tile.drinks, () => {
    rect(0, 0, 256, 256, '#fbede2');
    for (let row = 0; row < 3; row++)
      for (let j = 0; j < 8; j++) {
        const x = 15 + j * 29,
          y = 16 + row * 74;
        rect(x, y + 7, 22, 48, palettes[Math.floor(rand() * 8)]);
        rect(x + 3, y, 15, 8, '#fafffd');
        rect(x + 2, y + 24, 18, 15, '#ffeebb');
        rect(x - 3, y + 57, 29, 9, '#283c46');
        rect(x + 8, y + 58, 7, 4, '#9cd8e9');
      }
  });
  face(tile.blind, () => {
    for (let x = 0; x < 256; x += 7) rect(x, 0, 5, 256, '#f2d9a2');
    for (let i = 0; i < 256; i += 8) rect(0, i, 256, 1.4, '#635844');
    rect(0, 4, 256, 11, '#70543e');
  });
  face(tile.breezeBlock, () => {
    rect(0, 0, 256, 256, '#f8f1e1');
    for (let i = 0; i < 256; i += 12)
      for (let j = 0; j < 256; j += 84) {
        rect(i + 1, j + 3, 10, 78, '#bcb5a6');
        for (let k = 0; k < 4; k++) {
          ctx.save();
          ctx.translate(i + 6, j + 42);
          ctx.scale(0.37, 2.67);
          ctx.rotate((k * Math.PI) / 2);
          ctx.beginPath();
          ctx.ellipse(6, 0, 5, 6, 0, 0, tau);
          ctx.fillStyle = '#565952';
          ctx.fill();
          ctx.restore();
        }
      }
  });
  face(tile.laundry, () => {
    for (let i = 0; i < 4; i++) {
      rect(64 * i, 0, 60, 256, ['#c5e3de', '#ffe0b9', '#f5efde', '#79afcb'][i]);
      rect(64 * i, 180, 60, 17, '#fff4eb');
    }
  });
  for (let n = 0; n < 3; n++)
    face(tile.textile + n, () => {
      rect(0, 0, 256, 256, ['#92351e', '#087365', '#ba7635'][n]);
      label(['南の風', '琉球', 'めんそーれ'][n], 128, 126, 184, 104, '#fffae4');
      for (let j = 0; j < 2; j++) rect(88 + j * 80, 20, 4, 236, '#291d18');
    });
  for (let n = 0; n < 8; n++)
    face(tile.banner + n, () => {
      rect(0, 0, 256, 256, palettes[n]);
      for (let j = 0; j < signs[n].length; j++) {
        label(
          signs[n][j],
          128,
          26 + (j + 0.5) * (216 / signs[n].length),
          157,
          183 / signs[n].length,
          '#fff9e4',
        );
      }
      rect(0, 10, 256, 5, '#ffe9b9');
      rect(0, 240, 256, 5, '#ffe9b9');
    });
  const atlas = new T.CanvasTexture(canvas);
  atlas.colorSpace = T.SRGBColorSpace;
  atlas.anisotropy = 4;
  return atlas;
}
