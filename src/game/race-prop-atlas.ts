import * as T from 'three';
import { randomSource } from './kyoto-atlas';

export const finish = {
  banner: 1,
  lantern: 2,
  shelter: 3,
  newspaper: 4,
  magazines: 5,
  news: 6,
  press: 7,
  Paris: 8,
  light: 9,
  crossing: 10,
  enamel: 11,
  plate: 12,
  lamp: 13,
  hazard: 14,
  soil: 15,
  flowers: 16,
  route: 17,
  board: 18,
  stop: 19,
  poster: 20,
  street: 21,
  bus: 22,
  grille: 23,
  canopy: 24,
  shelf: 25,
  parisPoster: 26,
};

// A single local atlas covers the typographic signs, glazed panels and cutouts.
export function raceAtlas() {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1280;
  const g = canvas.getContext('2d')!,
    rand = randomSource(88091);
  const tricolor = ['#174199', '#fcf8e8', '#ed3043'];
  const navy = '#183046',
    green = '#00554c',
    paper = '#fffbef';
  function tile(i: number, draw: () => void) {
    g.save();
    g.translate((i % 8) * 256, Math.floor(i / 8) * 256);
    g.beginPath();
    g.rect(0, 0, 256, 256);
    g.clip();
    draw();
    g.restore();
  }
  function rect(x: number, y: number, w: number, h: number, c: string) {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  }
  function disk(x: number, y: number, r: number, c: string) {
    g.beginPath();
    g.arc(x, y, r, 0, 2 * Math.PI);
    g.fillStyle = c;
    g.fill();
  }
  function line(x: number, y: number, u: number, v: number, w: number, c: string) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(u, v);
    g.stroke();
  }
  function words(
    text: string,
    x: number,
    y: number,
    w: number,
    h: number,
    c: string,
    style = 'bold 90px "Microsoft JhengHei", sans-serif',
  ) {
    g.save();
    g.translate(x, y);
    g.font = style;
    g.scale(w / Math.max(g.measureText(text).width, 1), h / 90);
    g.fillStyle = c;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, 0, 0);
    g.restore();
  }
  function sheen(colors: string[]) {
    const ramp = g.createLinearGradient(0, 0, 0, 256);
    colors.forEach((c, i) => ramp.addColorStop(i / (colors.length - 1), c));
    g.fillStyle = ramp;
    g.fillRect(0, 0, 256, 256);
  }
  function halftone(count: number) {
    for (let i = 0; i < count; i++)
      rect(rand() * 256, rand() * 256, rand() * 2.5, rand() * 5, rand() > 0.5 ? '#fff2' : '#1112');
  }
  rect(0, 0, 2048, 1280, 'white');
  tile(finish.banner, () => {
    sheen(['#ffe330', '#ffe311', '#ffcf00']);
    for (let i = 0; i < 3; i++) {
      g.save();
      g.translate(29 + i * 9, 0);
      g.transform(1, 0, -0.055, 1, 0, 0);
      rect(0, 0, 9, 256, tricolor[i]);
      g.restore();
    }
    for (let i = 0; i < 3; i++) line(194 + i * 8, 252, 222 + i * 8, -5, 3, '#d2a800');
    words('VÉLO', 126, 142, 102, 148, '#161b24', 'italic 1000 90px Arial,sans-serif');
    words('PARIS', 194, 148, 28, 59, '#222932');
    rect(0, 8, 256, 9, '#fff790');
    rect(0, 238, 256, 8, '#ebad06');
  });
  tile(finish.lantern, () => {
    sheen(['#454849', '#c8b182', '#fff5d0', '#fff9d6', '#ffd582', '#bb966b']);
    for (let i = 0; i < 18; i++) rect(rand() * 256, 0, 1 + rand() * 8, 256, '#fff2');
    halftone(400);
  });
  tile(finish.shelter, () => {
    sheen(['#364d58', '#89b8c3', '#b2d2d0', '#7b9794', '#384d4f', '#45565a']);
    for (let x = -70; x < 350; x += 42) line(x, 0, x - 138, 256, rand() * 21, '#ecfcff2e');
    for (let j = 0; j < 52; j++) rect(rand() * 256, 137 + rand() * 53, rand() * 18, 90, '#283a450e');
    rect(0, 96, 256, 8, '#e2f4f69e');
    rect(0, 107, 256, 3, '#e2f4f6aa');
  });
  const palette = ['#a03f2c', '#c49332', '#123f58', '#466769', '#e05c39', '#688450'];
  for (const id of [finish.newspaper, finish.magazines])
    tile(id, () => {
      const mag = id === finish.magazines;
      rect(0, 0, 256, 256, '#2b2b29');
      const count = mag ? 5 : 3;
      const w = 234 / count;
      for (let row = 0; row < 3; row++)
        for (let i = 0; i < count; i++) {
          const x = 11 + i * w,
            y = 10 + 79 * row;
          const c = palette[Math.floor(rand() * palette.length)];
          rect(x, y, w - 1.4, 77, mag ? c : '#f1e6cc');
          words(
            ['Paris', 'VÉLO', 'La Voix', 'MATIN', 'ARTS'][(i + row) % 5],
            x + w * 0.49,
            y + 9,
            w - 6,
            12,
            mag ? paper : navy,
            'bold 90px Georgia,serif',
          );
          rect(x + 3, y + 16, w - 8, 26, mag ? '#f6db92' : c);
          disk(x + w * 0.66, y + 24, 6, mag ? c : '#ffcd79');
          for (let n = 0; n < 4; n++)
            rect(x + 3, y + 32 + n * 2, (w - 8) * rand(), 10 - n * 2, mag ? c : '#44534c');
          for (let n = 0; n < 7; n++)
            rect(x + 4, y + 47 + 4 * n, (0.62 + 0.35 * rand()) * (w - 9), 1.6, mag ? '#fff8' : '#55473ba8');
        }
    });
  ['JOURNAUX', 'PRESSE', 'PARIS'].forEach((name, i) =>
    tile(finish.news + i, () => {
      rect(0, 0, 256, 256, '#10372d');
      rect(0, 13, 256, 4, '#d3bb79');
      rect(0, 240, 256, 4, '#d3bb79');
      words(name, 128, 136, 213, 138, '#f5dfa0', 'bold 90px Georgia,serif');
    }),
  );
  tile(finish.light, () => {
    for (let x = 0; x < 256; x += 12) for (let y = 0; y < 256; y += 12) disk(x, y, 4.1, '#dde7df');
    rect(0, 0, 256, 55, '#182f3d22');
  });
  tile(finish.crossing, () => {
    rect(0, 0, 256, 256, '#11191b');
    words('26', 128, 59, 145, 83, '#ffae32', 'bold 90px Consolas,monospace');
    const c = '#50ff85';
    disk(133, 125, 13, c);
    line(123, 181, 129, 146, 17, c);
    line(128, 148, 98, 159, 10, c);
    line(98, 159, 94, 177, 10, c);
    line(128, 149, 153, 168, 10, c);
    line(153, 168, 174, 159, 10, c);
    line(125, 178, 147, 201, 13, c);
    line(147, 199, 159, 226, 13, c);
    line(122, 180, 104, 210, 13, c);
    line(104, 208, 76, 216, 13, c);
    for (let k = 0; k < 256; k += 6) {
      rect(k, 0, 1, 256, '#0009');
      rect(0, k, 256, 1, '#0009');
    }
  });
  tile(finish.enamel, () => sheen(['#ddd9d7', '#ffffff', '#b6d4de', '#7d8c9c', '#d7e4e7']));
  tile(finish.plate, () => {
    rect(0, 0, 256, 256, '#fffaf2');
    words('VLO-208', 128, 151, 213, 106, '#142125', 'bold 90px monospace');
    for (const x of [53, 201]) disk(x, 40, 7, '#3e4242');
  });
  tile(finish.lamp, () => {
    sheen(['#7f8991', '#ebf6fa', '#f8efe2', '#a3afbd']);
    for (let x = 0; x < 256; x += 16) rect(x, 0, 4, 256, '#fff6');
  });
  tile(finish.hazard, () => {
    rect(0, 0, 256, 256, '#ffd625');
    for (let x = -120; x < 334; x += 54) line(x, 0, x + 102, 256, 24, '#151921');
  });
  tile(finish.soil, () => {
    sheen(['#dcd6ca', '#f4f2e4', '#e9ded1', '#b3ada8']);
    halftone(3400);
  });
  tile(finish.flowers, () => {
    g.clearRect(0, 0, 256, 256);
    for (let i = 0; i < 215; i++) {
      const a = rand() * Math.PI * 2,
        d = Math.sqrt(rand()) * 97;
      g.save();
      g.translate(128 + d * Math.cos(a), 129 + d * Math.sin(a));
      g.fillStyle = 'hsl(' + (80 + rand() * 55) + ',44%,' + (19 + rand() * 30) + '%)';
      g.beginPath();
      g.ellipse(0, 0, 7 + rand() * 9, 16 + rand() * 9, a, 0, 2 * Math.PI);
      g.fill();
      g.restore();
    }
    for (let i = 0; i < 44; i++) {
      const a = rand() * Math.PI * 2,
        d = Math.sqrt(rand()) * 96;
      const x = 128 + d * Math.cos(a),
        y = 128 + d * Math.sin(a),
        r = 2.3 + rand() * 4.8;
      const c = ['#ff426b', '#fdf0e4', '#ff7552', '#ff9fbc'][i % 4];
      for (let k = 0; k < 5; k++) disk(x + r * Math.cos(k * 1.26), y + r * Math.sin(k * 1.26), r * 0.81, c);
      disk(x, y, r * 0.5, '#ffcf59');
    }
  });
  tile(finish.route, () => {
    rect(0, 0, 256, 256, green);
    words('市政府', 128, 87, 185, 90, paper);
    words('Taipei City Hall', 128, 175, 203, 49, paper);
    rect(0, 226, 256, 9, '#97da59');
  });
  tile(finish.board, () => {
    rect(0, 0, 256, 256, '#e8f2f6');
    for (let j = 0; j < 5; j++) {
      const y = 19 + 44 * j;
      rect(17, y, 221, 13, j % 2 === 0 ? green : navy);
      words(['20', '270', '藍 5', '信義幹線', '市民小巴'][j], 58, y + 7, 67, 12, paper);
      line(24, y + 22, 227, y + 22, 2, green);
      for (let n = 0; n < 10; n++) {
        disk(26 + n * 22, y + 22, 3.3, j === 1 && n === 5 ? '#fa632a' : green);
        for (let k = 0; k < 3; k++) rect(21 + n * 22, y + 28 + k * 3, 13 * rand() + 3, 1.5, '#3e5265');
      }
    }
  });
  tile(finish.stop, () => {
    rect(0, 0, 256, 256, '#1a2126');
    rect(12, 8, 70, 239, green);
    words('270', 46, 126, 55, 131, paper, 'bold 90px Arial');
    words('臺北車站', 157, 87, 125, 87, '#ffb34e');
    words('Taipei Main Station', 158, 179, 145, 58, '#ffb34e');
  });
  tile(finish.poster, () => {
    sheen(['#2f9096', '#b4dfce', '#fee2bd']);
    disk(160, 83, 38, '#e96644');
    for (let i = 0; i < 6; i++)
      for (let x = 0; x < 256; x++) {
        const y = 101 + 9 * i + 12 * Math.sin(x * 0.029 + i * 1.28) + 4 * Math.cos(x * 0.055 + i * 0.47);
        rect(x, y, 1, 176, 'hsl(' + (168 + 6 * i) + ',48%,' + (52 - 7 * i) + '%)');
      }
    words('台北散步', 123, 192, 170, 33, paper);
    words('TAIPEI', 124, 221, 107, 14, paper);
  });
  tile(finish.street, () => {
    rect(0, 0, 256, 256, '#05795b');
    words('仁愛路四段', 128, 79, 200, 112, paper);
    words('Sec. 4, Ren’ai Rd.', 128, 184, 191, 55, paper);
  });
  tile(finish.bus, () => {
    rect(0, 0, 256, 256, green);
    rect(52, 42, 152, 144, paper);
    rect(62, 56, 132, 53, navy);
    for (const x of [76, 178]) {
      disk(x, 154, 11, navy);
      rect(x - 11, 181, 22, 30, paper);
    }
  });
  tile(finish.grille, () => {
    rect(0, 0, 256, 256, '#23252b');
    for (let j = 0; j < 256; j += 18) rect(0, j, 256, 4, '#658393');
  });
  tile(finish.canopy, () => {
    sheen(['#556b58', '#eef2de', '#8caa92']);
    for (let j = 0; j < 256; j += 32) {
      rect(j, 0, 3, 256, '#273932');
      rect(j + 4, 0, 3, 256, '#b4d7bd');
    }
  });
  tile(finish.shelf, () => {
    rect(0, 0, 256, 256, '#322f27');
    for (let i = 0; i < 12; i++) {
      const x = 10 + 19.7 * i;
      rect(x, 12, 18.4, 231, '#fff6df');
      rect(x + 1, 20, 16.4, 29, navy);
      rect(x + 1, 58, 16.4, 77, palette[i % palette.length]);
      for (let j = 0; j < 8; j++) rect(x + 1, 142 + j * 11, 11 + rand() * 5, 5, '#655749');
    }
  });
  tile(finish.parisPoster, () => {
    sheen(['#527e9c', '#eed5b0', '#f3c778']);
    disk(151, 102, 58, '#e56745');
    for (let i = 0; i < 18; i++) rect(i * 15, 136 + rand() * 16, 16, 40, '#527580');
    for (const side of [-1, 1]) {
      line(112, 37, 112 + side * 17, 119, 9, navy);
      line(112 + side * 17, 117, 112 + side * 53, 165, 14, navy);
    }
    rect(86, 110, 52, 6, navy);
    rect(70, 132, 84, 6, navy);
    rect(0, 165, 256, 94, navy);
    words('PARIS', 128, 200, 194, 44, paper, 'bold 90px Georgia,serif');
    words('FÊTE DU VÉLO', 128, 230, 156, 14, paper);
  });
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
