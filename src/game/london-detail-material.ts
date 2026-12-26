import * as THREE from 'three';
import { randomSource } from './kyoto-atlas';

export const tile = {
  ashlar: 1,
  granite: 2,
  tracery: 3,
  gothic: 4,
  portal: 5,
  louvre: 6,
  roof: 7,
  dial: 8,
  smallClock: 9,
  arch: 10,
  carving: 11,
  relief: 12,
  glass: 13,
  brick: 14,
  medallion: 15,
  stone: 16,
  flag: 17,
  balustrade: 18,
  mullions: 19,
  rose: 20,
};

// The dials use a radial glass lattice underneath the restored blue numerals.
// 10:09 keeps both hands visible from below, including at a grazing angle.
function clock(g: CanvasRenderingContext2D, dark: boolean) {
  const blue = dark ? '#f6c867' : '#153658';
  const paper = dark ? '#17222d' : '#fffdf1';
  const circle = (r: number, width: number, color: string, fill?: string) => {
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    g.lineWidth = width;
    g.strokeStyle = color;
    g.stroke();
  };
  g.fillStyle = dark ? '#aa9a85' : '#75482c';
  g.fillRect(0, 0, 256, 256);
  g.translate(128, 128);
  for (const x of [-98, 98])
    for (const y of [-98, 98]) {
      g.save();
      g.translate(x, y);
      circle(19, 4, '#e8af49');
      for (let i = 0; i < 4; i++) {
        g.rotate(Math.PI / 2);
        circle(8, 2, '#f7d879');
        g.fillStyle = '#eeb451';
        g.fillRect(-2, 8, 4, 18);
      }
      g.restore();
    }
  circle(114, 9, '#302e2a', paper);
  circle(114, 5, '#efb543');
  circle(107, 2.7, blue);
  circle(79, 3, blue);
  circle(74, 1.7, blue);
  circle(55, 1.5, blue);
  circle(32, 1.6, blue);
  g.fillStyle = blue;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = 'bold 25px "Times New Roman",serif';
  const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let i = 0; i < 60; i++) {
    g.fillRect(-1.2, -110, 2.4, 5);
    if (i % 5 === 0) {
      g.fillText(numerals[i / 5], 0, -91, 35);
      g.fillRect(-0.86, -73, 1.72, 63);
    }
    if (i % 2 === 0) g.fillRect(-0.58, -74, 1.16, 42);
    g.rotate(Math.PI / 30);
  }
  for (const [angle, length, width] of [
    [10.15 / 12, 63, 7],
    [9 / 60, 96, 5],
  ]) {
    g.save();
    g.rotate(angle * 2 * Math.PI);
    g.fillRect(-width / 2, -length, width, length + 16);
    g.beginPath();
    g.moveTo(0, -length - 3);
    g.lineTo(width, 12 - length);
    g.lineTo(0, 31 - length);
    g.lineTo(-width, 12 - length);
    g.fill();
    g.restore();
  }
  circle(7.3, 4, blue, '#e3aa42');
}

export function londonMaterial() {
  const canvas = document.createElement('canvas');
  const size = 224;
  canvas.width = size * 8;
  canvas.height = size * 5;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const rand = randomSource(1834);
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  const ring = (x: number, y: number, r: number, line: number, color: string) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.strokeStyle = color;
    ctx.lineWidth = line;
    ctx.stroke();
  };
  rect(0, 0, canvas.width, canvas.height, '#fff');
  for (const k of Object.values(tile)) {
    ctx.save();
    ctx.translate((k % 8) * size, Math.floor(k / 8) * size);
    ctx.scale(size / 256, size / 256);
    ctx.beginPath();
    ctx.rect(0, 0, 256, 256);
    ctx.clip();
    if (k === tile.dial || k === tile.smallClock) {
      clock(ctx, k === tile.smallClock);
    } else if (k === tile.ashlar || k === tile.granite || k === tile.brick || k === tile.roof) {
      const rough = k === tile.granite;
      const slate = k === tile.roof;
      const rows = rough ? 9 : k === tile.ashlar ? 6 : 14;
      rect(0, 0, 256, 256, slate ? '#55585b' : '#847f76');
      for (let i = 0; i < rows; i++) {
        const h = 256 / rows;
        const base = slate ? 21 : k === tile.brick ? 42 : rough ? 56 : 75;
        let x = -base * (i % 2 ? 0.56 : 0.11);
        while (x < 256) {
          const w = base * (rough ? 0.47 + rand() * 0.82 : 1);
          const value = (rough ? 62 : 75) + rand() * 24;
          rect(x, h * i, w - 1.36, h - 1.7, 'hsl(36,6%,' + value + '%)');
          rect(x, h * i, w - 1.36, 1.74, '#fffce6a4');
          rect(x, h * i + h - 2.8, w, 2.8, '#100b0735');
          x += w;
        }
      }
    } else if ([tile.gothic, tile.tracery, tile.arch, tile.portal, tile.mullions].includes(k)) {
      const count = k === tile.tracery ? 4 : k === tile.mullions ? 3 : k === tile.gothic ? 2 : 1;
      const w = 240 / count;
      rect(0, 0, 256, 256, '#b7ad98');
      for (let j = 0; j < count; j++) {
        const x = 8 + j * w,
          y = count > 1 ? 68 : 103;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x + 4, 249);
        ctx.lineTo(x + 4, y);
        if (k === tile.arch) {
          ctx.bezierCurveTo(x + 4, -20, x + w - 4, -20, x + w - 4, y);
        } else if (k === tile.mullions) {
          ctx.lineTo(x + 4, 12);
          ctx.lineTo(x + w - 4, 12);
          ctx.lineTo(x + w - 4, y);
        } else {
          ctx.quadraticCurveTo(x + 4, y / 2, x + w / 2, 11);
          ctx.quadraticCurveTo(x + w - 4, y / 2, x + w - 4, y);
        }
        ctx.lineTo(x + w - 4, 249);
        ctx.closePath();
        ctx.lineWidth = 9;
        ctx.strokeStyle = '#f8e8cf';
        ctx.stroke();
        ctx.clip();
        const grad = ctx.createLinearGradient(0, 0, 0, 256);
        grad.addColorStop(0, '#1d2127');
        grad.addColorStop(0.5, k === tile.portal ? '#382925' : '#455664');
        grad.addColorStop(1, '#162030');
        ctx.fillStyle = grad;
        ctx.fillRect(x, 0, w, 256);
        rect(x + w / 2 - 2, 14, 4, 236, k === tile.portal ? '#674e38' : '#cebc97');
        for (let i = 1; i <= 5; i++) rect(x + 3, i * 47, w - 6, 3.5, '#e3d7bc9d');
        if (k === tile.tracery || k === tile.gothic) {
          ring(x + w / 2, 43, 14, 4, '#ecdbb9');
          for (const j of [-1, 1]) ring(x + w / 2 + j * w * 0.173, 67, w * 0.131, 3, '#dcc9ae');
        }
        ctx.restore();
      }
    } else if (k === tile.glass || k === tile.louvre) {
      const grad = ctx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, '#1c384e');
      grad.addColorStop(0.32, '#71949d');
      grad.addColorStop(0.51, '#c5e5ed');
      grad.addColorStop(0.58, '#476b80');
      grad.addColorStop(1, '#1c3743');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
      if (k === tile.louvre) {
        for (let y = 0; y < 256; y += 11) {
          rect(0, y, 256, 11, '#312a25');
          rect(0, y + 2, 256, 3, '#c4a276');
        }
      }
    } else if (k === tile.medallion || k === tile.rose) {
      rect(0, 0, 256, 256, k === tile.medallion ? '#1686c2' : '#c9c5bd');
      ring(128, 128, 89, 38, '#fffef3');
      ring(128, 128, 74, 6, '#ac9449');
      rect(102, 74, 52, 106, '#cb202c');
      rect(67, 110, 122, 38, '#cb202c');
      ring(128, 128, 45, 17, '#f5c9ad');
      ring(128, 128, 32, 13, '#9b1127');
      ring(128, 128, 18, 28, '#f0bc54');
    } else if (k === tile.flag) {
      rect(0, 0, 256, 256, '#132d61');
      for (const color of ['#fffaf1', '#c92339']) {
        const red = color === '#c92339';
        ctx.lineWidth = red ? 13 : 46;
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(256, 256);
        ctx.moveTo(256, 0);
        ctx.lineTo(0, 256);
        ctx.stroke();
        const w = red ? 41 : 69;
        rect(128 - w / 2, 0, w, 256, color);
        rect(0, 128 - w / 2, 256, w, color);
      }
    } else if (k === tile.balustrade || k === tile.carving || k === tile.relief) {
      rect(0, 0, 256, 256, k === tile.balustrade ? '#726c61' : '#afa594');
      const n = k === tile.relief ? 6 : 9;
      for (let i = 0; i < n; i++) {
        const x = ((i + 0.5) * 256) / n;
        rect(x - 6, 28, 12, 194, '#ecdfc8');
        rect(x - 9, 47, 18, 19, '#fffbeb');
        for (let j = 0; j < 4; j++) ring(x, 91 + j * 28, 6 + j * 0.93, 6, '#e1cfaa');
      }
      for (const y of [13, 214, 237]) rect(0, y, 256, 11, '#f4efe7');
    }
    if (k !== tile.dial && k !== tile.smallClock && k !== tile.flag) {
      for (let i = 0; i < 75; i++) {
        rect(rand() * 256, 0, rand() * 5, rand() * 248, 'rgba(49,40,21,' + rand() * 0.089 + ')');
      }
      const occlusion = ctx.createLinearGradient(0, 0, 0, 256);
      occlusion.addColorStop(0, '#15120e47');
      occlusion.addColorStop(0.25, '#211c1506');
      occlusion.addColorStop(0.84, '#181a1903');
      occlusion.addColorStop(1, '#2c1c1422');
      ctx.fillStyle = occlusion;
      ctx.fillRect(0, 0, 256, 256);
    }
    ctx.restore();
  }
  const pixels = ctx.getImageData(0, 0, canvas.width, size * 3);
  for (let i = 0; i < pixels.data.length; i += 4) {
    if (i < size * canvas.width * 4 && (i / 4) % canvas.width < size) continue;
    const grain = 18 * (rand() - 0.5);
    for (let k = 0; k < 3; k++) pixels.data[i + k] += grain;
  }
  ctx.putImageData(pixels, 0, 0);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.79, metalness: 0.05 });
}
