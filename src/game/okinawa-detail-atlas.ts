import * as THREE from 'three';
import { randomSource } from './kyoto-atlas';

// Keep the same 8 × 5 UV layout as Architecture, with a compact island palette.
export const finish = {
  plaster: 1,
  blocks: 2,
  lattice: 3,
  tile: 4,
  lacquer: 5,
  glass: 6,
  frieze: 7,
  limestone: 8,
  grass: 9,
  wetRock: 10,
  panel: 11,
  reef: 12,
  crest: 13,
};

export function islandMaterial() {
  const size = 192;
  const canvas = document.createElement('canvas');
  canvas.width = size * 8;
  canvas.height = size * 5;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const random = randomSource(1268);
  const fill = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  fill(0, 0, canvas.width, canvas.height, '#fff');
  for (const tile of Object.values(finish)) {
    ctx.save();
    ctx.translate((tile % 8) * size, Math.floor(tile / 8) * size);
    ctx.beginPath();
    ctx.rect(0, 0, size, size);
    ctx.clip();
    if (tile === finish.blocks) {
      fill(0, 0, size, size, '#6a6159');
      for (let row = 0; row < 7; row++) {
        const y = row * 29 - 3;
        let x = -random() * 33;
        while (x < size) {
          const w = 25 + random() * 33;
          ctx.fillStyle = 'hsl(38,13%,' + (67 + random() * 25) + '%)';
          ctx.beginPath();
          ctx.roundRect(x, y, w - 1.5, 28, 1 + random() * 6);
          ctx.fill();
          fill(x + 4, y, w - 7, 2, '#fff5df86');
          fill(x + 4, y + 25, w - 8, 2, '#4d392b31');
          x += w;
        }
      }
    } else if (tile === finish.lattice || tile === finish.panel) {
      fill(0, 0, size, size, tile === finish.panel ? '#762017' : '#342023');
      for (let x = 0; x < size; x += 16) {
        fill(x, 0, 5, size, '#ba4328');
        fill(x + 2, 0, 1.5, size, '#e07f47');
      }
      for (let y = 0; y < size; y += 30) {
        fill(0, y, size, 4, '#9e3321');
        fill(0, y + 4, size, 2, '#461f1a');
      }
      if (tile === finish.panel) {
        for (let y = 12; y < size; y += 44) {
          for (let x = 13; x < size; x += 40) {
            ctx.beginPath();
            ctx.arc(x, y, 4.5, 0, Math.PI * 2);
            ctx.fillStyle = '#ffcd65';
            ctx.fill();
          }
        }
      }
    } else if (tile === finish.tile) {
      fill(0, 0, size, size, '#bc5935');
      for (let x = 0; x < size; x += 12) {
        fill(x, 0, 3, size, '#803f2a');
        fill(x + 4, 0, 6, size, '#f5dec2');
        fill(x + 7, 0, 3, size, '#d98051');
        for (let y = 0; y < size; y += 13) {
          fill(x + 1, y, 11, 1.7, '#46241488');
          fill(x + 2, y + 2, 8, 1.3, '#ffe2b084');
        }
      }
    } else if (tile === finish.glass) {
      const grad = ctx.createLinearGradient(0, 0, 0, size);
      for (const [i, color] of ['#22343e', '#71aeb5', '#3a676d', '#21353e'].entries()) {
        grad.addColorStop(i / 3, color);
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
      for (let i = 0; i < 60; i++) fill(0, i * 3, size, 1.2, '#d9f1ee3d');
    } else if (tile === finish.frieze || tile === finish.crest) {
      fill(0, 0, size, size, tile === finish.frieze ? '#712012' : '#3a2223');
      const n = tile === finish.frieze ? 5 : 1;
      for (let j = 0; j < n; j++) {
        ctx.save();
        ctx.translate(((j + 0.5) * size) / n, 96);
        ctx.scale(1 / n, 1);
        ctx.lineWidth = 8;
        ctx.strokeStyle = '#fcdb85';
        ctx.beginPath();
        ctx.arc(0, 0, 72, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 3; i++) {
          ctx.rotate((Math.PI * 2) / 3);
          ctx.beginPath();
          ctx.moveTo(0, -61);
          ctx.bezierCurveTo(66, -57, 60, 0, 29, -3);
          ctx.bezierCurveTo(9, -4, 13, -40, 0, -61);
          ctx.fillStyle = '#ffd273';
          ctx.fill();
        }
        ctx.restore();
      }
      for (const y of [8, 179]) fill(0, y, size, 5, '#ebaf55');
    } else if (tile === finish.plaster || tile === finish.lacquer) {
      for (let i = 0; i < 182; i++) {
        fill(
          random() * size,
          random() * -75,
          random() * 6,
          random() * 268,
          tile === finish.plaster ? '#413a2f08' : '#392b2115',
        );
      }
    } else {
      // The porous limestone and the meadow need variation at several scales.
      const grass = tile === finish.grass;
      fill(0, 0, size, size, grass ? '#c7d095' : '#cac4b8');
      for (const radius of [32, 13, 4, 1.45]) {
        for (let i = 0; i < 4320 / radius; i++) {
          const x = random() * size,
            y = random() * size;
          const r = (random() + 0.25) * radius;
          const light = random() < 0.57;
          ctx.fillStyle = light ? '#fffce139' : grass ? '#24471a43' : '#2e241e41';
          if (radius <= 4) {
            ctx.fillRect(x, y, r * 1.65, r * 0.98);
          } else {
            ctx.beginPath();
            ctx.ellipse(x, y, r, r * (0.32 + random() * 0.78), random() * 0.36, 0, Math.PI * 2);
            ctx.fill();
          }
          if (radius < 3 && !light) {
            fill(x, y, r * 0.86, r, '#312a2170');
            fill(x - 0.3, y + r, r * 1.26, 1, '#fffdec82');
          }
        }
      }
      if (tile === finish.wetRock) {
        for (let i = 0; i < 200; i++) fill(random() * size, 0, random() * 4, random() * size, '#1e242826');
      }
    }
    ctx.restore();
  }
  const pixels = ctx.getImageData(0, 0, canvas.width, size * 2);
  for (let i = 0; i < pixels.data.length; i += 4) {
    if ((i / 4) % canvas.width < size && i < size * canvas.width * 4) continue;
    const grain = (random() - 0.5) * 23;
    for (let k = 0; k < 3; k++) pixels.data[i + k] += grain;
  }
  ctx.putImageData(pixels, 0, 0);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.83, metalness: 0.015 });
}
