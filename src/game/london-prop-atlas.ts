import * as T from 'three';
import { randomSource } from './kyoto-atlas';

export const londonTile = {
  brick: 1,
  buff: 2,
  stone: 3,
  slate: 4,
  sash: 5,
  curtains: 6,
  darkSash: 7,
  shop: 8,
  door: 12,
  ironwork: 13,
  awning: 14,
  masonry: 15,
  sign: 16,
  window: 24,
  passenger: 25,
  route: 26,
  plate: 27,
  taxi: 28,
  booth: 29,
  telephone: 30,
  mail: 31,
  bark: 32,
  leaves: 33,
  lantern: 36,
  number: 37,
  grille: 38,
  crest: 39,
};
export const shopColors = [0x174138, 0x692637, 0x233950, 0x354f5c, 0x392f28, 0x35625b, 0x723b2c, 0x23372f];

// 與 Architecture 共用 8 × 5 格的 UV 排列，窗框、金箔字、磚縫與反光均一次繪製。
export function londonAtlas() {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1280;
  const g = canvas.getContext('2d')!;
  const rand = randomSource(643532);
  const tau = Math.PI * 2;
  function tile(id: number, paint: () => void) {
    g.save();
    g.translate((id % 8) * 256, Math.floor(id / 8) * 256);
    g.beginPath();
    g.rect(0, 0, 256, 256);
    g.clip();
    paint();
    g.restore();
  }
  function rect(x: number, y: number, w: number, h: number, color: string | CanvasGradient) {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  }
  function line(x: number, y: number, x1: number, y1: number, width: number, color: string) {
    g.lineWidth = width;
    g.strokeStyle = color;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x1, y1);
    g.stroke();
  }
  function sky(...colors: string[]) {
    const fill = g.createLinearGradient(0, 0, 0, 256);
    colors.forEach((c, i) => fill.addColorStop(i / (colors.length - 1), c));
    rect(0, 0, 256, 256, fill);
  }
  function text(value: string, x: number, y: number, w: number, h: number, color: string, serif = false) {
    g.save();
    g.translate(x, y);
    g.font = serif ? 'bold 72px Georgia, serif' : 'bold 72px Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = color;
    g.scale(w / Math.max(1, g.measureText(value).width), h / 72);
    g.fillText(value, 0, 0);
    g.restore();
  }
  function speckle(count: number, width = 2) {
    for (let k = 0; k < count; k++) {
      rect(
        256 * rand(),
        256 * rand(),
        width * rand() + 0.5,
        rand() * 1.8 + 0.5,
        rand() < 0.54 ? '#241a1534' : '#fff6e525',
      );
    }
  }
  function reflection() {
    g.fillStyle = '#b2dbf321';
    for (const x of [45, 79, 209]) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + 21, 0);
      g.lineTo(x - 89, 256);
      g.lineTo(x - 110, 256);
      g.fill();
    }
    rect(0, 0, 256, 20, '#0f16213f');
  }

  tile(0, () => rect(0, 0, 256, 256, '#fff'));
  for (let id = 1; id <= 4; id++)
    tile(id, () => {
      const slate = id === 4;
      const width = id === 3 ? 59.5 : slate ? 29.75 : 19.8333;
      const height = id === 3 ? 29.75 : slate ? 17 : 6.61;
      rect(0, 0, 256, 256, slate ? '#252830' : id === 3 ? '#ad9f88' : '#aa9380');
      for (let row = -2; row < 39; row++) {
        const y = 9 + row * height;
        if (y >= 256) break;
        for (let x = 9 - width * (1 + (row & 1) * 0.5); x < 256; x += width) {
          const light = (rand() - 0.5) * (id === 3 ? 7 : 17);
          const hue = [0, 13, 32, 37, 211][id] + rand() * 5;
          const sat = [0, 44, 27, 21, 11][id];
          const lum = [0, 42, 54, 77, 29][id] + light;
          rect(x, y + 0.6, width - 0.8, height - 0.75, 'hsl(' + hue + ' ' + sat + '% ' + lum + '%)');
          rect(x, y, width, 0.7, '#34211958');
          rect(x, y + 0.85, width - 1, 0.62, '#fff7e444');
        }
      }
      speckle(3700, 3);
      const shade = g.createLinearGradient(0, 0, 0, 256);
      shade.addColorStop(0, '#251b176b');
      shade.addColorStop(0.24, '#2f292000');
      shade.addColorStop(1, '#30272518');
      rect(0, 0, 256, 256, shade);
    });
  for (let id = 5; id <= 7; id++)
    tile(id, () => {
      sky('#465867', '#85939b', '#364653', '#223137', '#404947');
      // 玻璃內的窗簾和對街屋頂倒影。
      for (let x = 0; x < 256; x += 34) {
        const y = 72 + rand() * 52;
        rect(x, y, 35, 197, '#16181f58');
        rect(x + 7, y - 19, 9, 22, '#1f283448');
      }
      if (id === 6) {
        for (let j = 0; j < 9; j++) {
          const x = j * 8;
          const color = j % 2 ? '#ceb694c7' : '#ebddc5af';
          line(14 + x, 0, 8 + x * 0.46, 256, 8, color);
          line(242 - x, 0, 248 - x * 0.46, 256, 8, color);
        }
      }
      reflection();
      const frame = id === 7 ? '#243038' : '#e0dccd';
      for (const x of [13, 90, 166, 243]) {
        rect(x - 4, 0, 10, 256, '#1217197a');
        rect(x - 4, 0, 6, 256, frame);
      }
      for (const y of [12, 68, 124, 184, 244]) {
        rect(0, y, 256, 7, '#1516198a');
        rect(0, y - 2, 256, y === 124 ? 7 : 4, frame);
      }
      rect(0, 0, 256, 26, '#1a1c2475');
    });
  for (let k = 0; k < 4; k++)
    tile(8 + k, () => {
      sky('#1b2329', '#574137', '#273036', '#18242a');
      for (let j = 0; j < 3; j++) {
        const x = 38 + j * 88;
        rect(x, 0, 2, 36, '#262128');
        const light = g.createRadialGradient(x, 42, 1, x, 42, 64);
        light.addColorStop(0, '#ffe5a3cf');
        light.addColorStop(1, '#ffbc4900');
        rect(x - 64, 0, 128, 120, light);
        rect(x - 9, 34, 18, 12, '#fff5d7');
      }
      const stock = ['#af6c39', '#a13d2b', '#d7ba79', '#b7bb9f', '#476456', '#e6d6a6'];
      for (let y = 113; y < 236; y += 39) {
        for (let x = 0; x < 255; x += 7 + k * 4) {
          const h = 11 + 21 * rand();
          const color = stock[Math.floor(rand() * stock.length)];
          rect(x, y - h, 6 + k, h, color);
          rect(x, y - h + 5, 6 + k, 2, '#fee1b387');
        }
        rect(0, y, 256, 5, '#372c27');
      }
      rect(0, 0, 256, 256, '#16334d5c');
      reflection();
      for (let x = 8; x < 256; x += 60) rect(x, 45, 5, 211, '#1b262d');
      rect(0, 43, 256, 7, '#1b262d');
    });
  tile(12, () => {
    sky('#344145', '#273534', '#1d2420');
    rect(20, 16, 216, 139, '#132228');
    rect(25, 20, 206, 132, '#46525a');
    reflection();
    rect(24, 88, 210, 4, '#242a29');
    rect(124, 14, 7, 145, '#242a29');
    for (const x of [20, 136]) {
      rect(x, 171, 99, 66, '#64645a');
      rect(x + 4, 173, 91, 60, '#283939');
    }
    rect(48, 145, 32, 7, '#e8be79');
  });
  tile(13, () => {
    for (let i = 0; i <= 12; i++) {
      const x = i * 21;
      rect(x, 0, 3, 256, '#1a2021');
      g.strokeStyle = '#202526';
      g.lineWidth = 3;
      g.beginPath();
      g.ellipse(x + 12, 76, 9, 39, 0, 0, tau);
      g.stroke();
    }
    for (const y of [17, 36, 112, 232]) rect(0, y, 256, 6, '#1a2021');
  });
  tile(14, () => {
    rect(0, 0, 256, 256, '#fcf3d7');
    for (let i = 0; i < 12; i++) rect(i * 21, 0, 10, 256, '#36443e');
  });
  tile(15, () => {
    sky('#aca69a', '#fbfaf5', '#d9d7cb');
    speckle(2400);
    for (let i = 0; i <= 6; i++) rect(0, i * 39.66 + 9, 256, 3, '#4f443c66');
  });
  const shops = [
    'THE FOX & FIR',
    'CRANE  BOOKS',
    'STRAND  COFFEE',
    'NORTHBANK',
    'DRURY & CO.',
    'THE GREEN ROOM',
    'BAKER  STREET',
    'OLD MEWS',
  ];
  shops.forEach((name, i) =>
    tile(16 + i, () => {
      rect(0, 0, 256, 256, '#' + shopColors[i].toString(16));
      for (const y of [23, 228]) rect(4, y, 248, 4, '#d7b173');
      text(name, 128, 134, 216, 130, '#131817', true);
      text(name, 128, 128, 216, 130, '#f3d39a', true);
    }),
  );
  for (const id of [24, 25])
    tile(id, () => {
      sky('#17232c', '#526375', '#60727f', '#34414b', '#15212b');
      if (id === 25) {
        for (let i = 0; i < 3; i++) {
          const x = 40 + i * 87,
            y = 100 + rand() * 41;
          rect(x - 32, y + 28, 65, 96, '#233342');
          g.fillStyle = '#21252c';
          g.beginPath();
          g.ellipse(x, y, 17, 22, -0.17, 0, tau);
          g.fill();
        }
      }
      reflection();
      rect(0, 236, 256, 13, '#101318');
    });
  tile(26, () => {
    rect(0, 0, 256, 256, '#12191c');
    text('15', 54, 132, 74, 204, '#fff1cf');
    text('Tower Hill', 169, 134, 130, 115, '#fff1cf');
  });
  tile(27, () => {
    rect(0, 0, 256, 256, '#f6c740');
    text('VL 26 LDN', 128, 136, 215, 189, '#191921');
  });
  tile(28, () => {
    rect(0, 0, 256, 256, '#ffb327');
    text('TAXI', 128, 134, 212, 198, '#1a1e23');
  });
  tile(29, () => {
    sky('#9fb3bd', '#3a5360', '#203239', '#132127');
    reflection();
    for (let i = 0; i <= 8; i++) rect(0, 9 + i * 29 - 1, 256, 4, '#b01b15');
    for (const x of [11, 87, 163, 240]) rect(x, 0, 7, 256, '#c52a23');
  });
  tile(30, () => {
    rect(0, 0, 256, 256, '#fff5d9');
    text('TELEPHONE', 128, 128, 218, 170, '#242322', true);
  });
  tile(31, () => {
    rect(0, 0, 256, 256, '#e8e4d8');
    text('POST OFFICE', 128, 47, 188, 33, '#151819');
    for (let i = 0; i < 11; i++) rect(27, 88 + i * 12, 132 + 63 * rand(), 5, '#515559');
  });
  tile(32, () => {
    rect(0, 0, 256, 256, '#938470');
    for (let i = 0; i < 500; i++) {
      const x = rand() * 256,
        y = rand() * 256;
      line(x, y, x - 3 + rand() * 6, y + rand() * 73, rand() * 7, rand() > 0.49 ? '#4839306c' : '#ece4c95e');
    }
    speckle(1300);
  });
  for (let k = 0; k < 3; k++)
    tile(33 + k, () => {
      // 葉叢邊緣留出透明空隙，讓樹冠透光。
      for (let i = 0; i < 430; i++) {
        const a = rand() * tau,
          r = 102 * Math.sqrt(rand()) * (0.83 + 0.21 * Math.sin(7 * a + k));
        const x = 128 + Math.cos(a) * r,
          y = 128 + Math.sin(a) * r;
        const h = 7 + 7 * rand();
        g.fillStyle = ['#737936', '#718339', '#99a350', '#577837', '#adb961', '#445e2d'][
          Math.floor(rand() * 6)
        ];
        g.beginPath();
        g.ellipse(x, y, h, h * 0.58, a + rand() * 2, 0, tau);
        g.fill();
      }
    });
  tile(36, () => sky('#bd9965', '#fff3ca', '#ffffee', '#edca91'));
  tile(37, () => {
    rect(0, 0, 256, 256, '#12181e');
    text('15', 128, 137, 191, 208, '#fff0c8');
  });
  tile(38, () => {
    rect(0, 0, 256, 256, '#101519');
    for (let x = 0; x < 256; x += 10) rect(x, 0, 4, 256, '#899699');
  });
  tile(39, () => {
    rect(0, 0, 256, 256, '#ba1f1b');
    text('E  R', 128, 162, 192, 128, '#ebc571', true);
    for (let x = 89; x <= 167; x += 19) line(x, 42, 128 + (x - 128) * 0.75, 82, 8, '#ecc467');
    rect(94, 76, 68, 9, '#ecc467');
  });
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
