import { Architecture, type Point, sides } from './kyoto-geometry';
import { londonTile as t } from './london-prop-atlas';

const rubber = 0x1c1e21,
  black = 0x181e24,
  chrome = 0xb1b7b7,
  white = 0xffffff;
const red = 0xd12027,
  sideTurn = Math.PI / 2;

// 水平截面由車頭左角沿順時針繞行。上下兩圈之間形成圓角車身與傾斜玻璃。
type Ring = [y: number, halfWidth: number, front: number, rear: number, corner: number];
function section([y, w, front, rear, c]: Ring): Point[] {
  const s = c * 0.29;
  return [
    [-w + c, y, front],
    [w - c, y, front],
    [w - s, y, front - s],
    [w, y, front - c],
    [w, y, rear + c],
    [w - s, y, rear + s],
    [w - c, y, rear],
    [-w + c, y, rear],
    [-w + s, y, rear + s],
    [-w, y, rear + c],
    [-w, y, front - c],
    [-w + s, y, front - s],
  ];
}

function body(m: Architecture, sections: Ring[], tint: number, tile = 0) {
  let lower = section(sections[0]);
  const base: Point = [0, sections[0][0], (sections[0][2] + sections[0][3]) / 2];
  for (let j = 0; j < lower.length; j++) {
    const next = (j + 1) % lower.length;
    m.face(base, lower[next], lower[j], lower[j], tint, 0, 0.4);
  }
  for (let i = 1; i < sections.length; i++) {
    const upper = section(sections[i]);
    for (let j = 0; j < lower.length; j++) {
      const next = (j + 1) % lower.length;
      m.face(lower[j], lower[next], upper[next], upper[j], tint, tile, j % 3 ? 0.89 : 1);
    }
    lower = upper;
  }
  const top = sections[sections.length - 1];
  const center: Point = [0, top[0], (top[2] + top[3]) / 2];
  for (let i = 0; i < lower.length; i++) {
    const next = (i + 1) % lower.length;
    m.face(center, lower[i], lower[next], lower[next], tint);
  }
}

function wheels(m: Architecture, z: number, outer: number, r: number, side: number, accent: number) {
  // 鑄造鋼圈、胎唇、輪拱與五個螺帽。
  const wheel = (x: number, width: number, radius: number, color: number, count = 16) => {
    m.rod([side * x, r, z], [side * (x + width), r, z], radius, color, count);
  };
  wheel(outer - 0.215, 0.255, r, rubber, 20);
  wheel(outer + 0.039, 0.01, r * 0.7, 0x0e1216);
  wheel(outer + 0.048, 0.016, r * 0.61, chrome);
  wheel(outer + 0.06, 0.015, r * 0.46, 0x434950);
  wheel(outer + 0.07, 0.023, r * 0.28, accent, 12);
  for (let i = 0; i < 5; i++) {
    const angle = (i * 2 * Math.PI) / 5;
    const h = r * (1 + 0.36 * Math.cos(angle)),
      d = z + r * 0.36 * Math.sin(angle);
    m.rod([side * (outer + 0.073), h, d], [side * (outer + 0.085), h, d], r * 0.043, 0xbec4c6, 5);
  }
  const point = (i: number, scale: number): Point => [
    side * (outer + 0.045),
    r + r * scale * Math.sin((i * Math.PI) / 12),
    z + r * scale * Math.cos((i * Math.PI) / 12),
  ];
  for (let i = 0; i < 12; i++) {
    const a = point(i, 1.015),
      b = point(i + 1, 1.015),
      c = point(i + 1, 1.17),
      d = point(i, 1.17);
    if (side === -1) m.face(a, d, c, b, black);
    else m.face(a, b, c, d, black);
  }
}

export function bus(m: Architecture) {
  body(
    m,
    [
      [0.23, 1.12, 5.2, -5.17, 0.26],
      [0.39, 1.224, 5.29, -5.26, 0.26],
      [0.94, 1.224, 5.29, -5.26, 0.26],
    ],
    red,
  );
  body(
    m,
    [
      [0.939, 1.215, 5.27, -5.235, 0.26],
      [2.09, 1.215, 5.18, -5.235, 0.26],
    ],
    white,
    t.window,
  );
  body(
    m,
    [
      [2.07, 1.226, 5.21, -5.25, 0.26],
      [2.91, 1.226, 5.21, -5.25, 0.26],
    ],
    red,
  );
  body(
    m,
    [
      [2.9, 1.215, 5.196, -5.235, 0.26],
      [4.015, 1.215, 5.15, -5.235, 0.26],
    ],
    white,
    t.window,
  );
  body(
    m,
    [
      [4.01, 1.225, 5.17, -5.246, 0.26],
      [4.16, 1.22, 5.155, -5.241, 0.26],
      [4.31, 1.14, 5.1, -5.17, 0.3],
      [4.4, 0.97, 4.98, -5.045, 0.29],
    ],
    red,
  );
  m.box(0, 4.416, -2.86, 1.45, 0.084, 2.54, 0xb0aeac);
  for (const side of sides) {
    wheels(m, 3.15, 1.22, 0.485, side, red);
    wheels(m, -3.25, 1.22, 0.485, side, red);
    for (const y of [1.51, 3.46]) {
      for (let i = 0; i < 7; i++) {
        const z = -4.23 + 1.41 * i;
        if (side === -1 && y < 2 && (i === 3 || i === 6)) continue;
        m.panel(
          side * 1.22,
          y,
          z,
          1.39,
          1.077,
          white,
          (i + (y < 2 ? 1 : 0)) % 3 ? t.passenger : t.window,
          side * sideTurn,
        );
        m.box(side * 1.222, y, z - 0.687, 0.025, 1.13, 0.069, black);
      }
      m.box(side * 1.225, y + 0.345, 0, 0.024, 0.037, 9.93, black);
    }
    for (const y of [0.92, 2.115, 2.865, 4.042]) m.box(side * 1.225, y, 0, 0.02, 0.051, 9.91, black);
    m.box(side * 1.229, 2.193, 0, 0.024, 0.038, 9.94, 0xf1e4ce);
    m.box(side * 1.232, 2.54, -0.77, 0.035, 0.55, 6.6, 0xf5ddb1);
    m.panel(side * 1.254, 2.54, -0.77, 6.51, 0.48, white, t.sign + 2, side * sideTurn);
    m.panel(side * 1.236, 2.532, 3.739, 1.883, 0.492, white, t.route, side * sideTurn);
    for (const z of [-4.53, -2.24, -0.73, 1.72, 4.64]) {
      m.box(side * 1.23, 0.48, z, 0.03, 0.084, 0.174, 0xffb546);
    }
    // 前後燈組、雨刷和延伸至車頭兩側的後照鏡
    m.box(side * 0.91, 0.637, 5.291, 0.324, 0.28, 0.045, 0x2a2328);
    for (const dx of [-0.065, 0.065])
      m.rod([side * 0.9 + dx, 0.643, 5.31], [side * 0.9 + dx, 0.643, 5.34], 0.054, 0xfff8d4, 10);
    m.box(side * 0.9, 0.674, -5.27, 0.125, 0.436, 0.04, 0x68161e);
    for (const [j, color] of [0xe9351e, 0xff8b27, 0xf1e3d4].entries())
      m.box(side * 0.9, 0.54 + 0.12 * j, -5.294, 0.102, 0.091, 0.022, color);
    m.rod([side * 0.31, 0.989, 5.289], [side * 0.767, 1.32, 5.268], 0.013, black, 5);
    m.rod([side * 1.104, 2.079, 5.127], [side * 1.38, 1.921, 5.263], 0.023, black, 6);
    m.box(side * 1.38, 1.802, 5.25, 0.163, 0.287, 0.099, black);
  }
  for (const z of [0, 4.23]) {
    m.box(-1.236, 1.182, z, 0.037, 1.794, 1.35, black);
    for (const side of sides) {
      m.panel(-1.26, 1.172, z + side * 0.312, 0.561, 1.584, white, t.window, -sideTurn);
      m.box(-1.266, 1.104, z + side * 0.288, 0.016, 0.051, 0.592, 0xa89362);
    }
  }
  m.box(0, 1.518, 5.226, 0.068, 1.159, 0.045, black, 0, -0.08);
  m.box(0, 3.466, 5.176, 0.076, 1.143, 0.054, black, 0, -0.047);
  m.panel(0, 2.49, 5.219, 1.93, 0.556, white, t.route);
  m.panel(0, 2.485, -5.259, 0.689, 0.521, white, t.number, Math.PI);
  m.panel(0, 0.492, 5.3, 0.573, 0.153, white, t.plate);
  m.panel(0, 0.483, -5.269, 0.576, 0.15, white, t.plate, Math.PI);
  for (let i = 0; i < 7; i++) m.box(0, 0.761 + 0.142 * i, -5.278, 1.39, 0.078, 0.059, 0x382831);
}

export function cab(m: Architecture) {
  const paint = 0x202327;
  body(
    m,
    [
      [0.155, 0.821, 2.23, -2.205, 0.22],
      [0.342, 0.908, 2.27, -2.26, 0.203],
      [0.784, 0.925, 2.21, -2.224, 0.237],
      [0.966, 0.875, 2.118, -2.2, 0.216],
    ],
    paint,
  );
  body(
    m,
    [
      [0.962, 0.87, 1.242, -2.12, 0.151],
      [1.617, 0.76, 0.706, -1.945, 0.169],
    ],
    white,
    t.window,
  );
  body(
    m,
    [
      [1.602, 0.782, 0.726, -1.962, 0.184],
      [1.724, 0.756, 0.587, -1.9, 0.212],
      [1.804, 0.554, 0.37, -1.713, 0.214],
    ],
    0x24292e,
  );
  body(
    m,
    [
      [0.965, 0.87, 2.11, -2.178, 0.22],
      [1.001, 0.816, 1.932, -2.141, 0.22],
    ],
    0x303237,
  );
  m.box(0, 0.62, 2.255, 0.871, 0.585, 0.121, chrome);
  m.panel(0, 0.614, 2.318, 0.793, 0.529, white, t.grille);
  m.box(0, 0.31, 2.252, 1.678, 0.118, 0.16, 0x3b4247);
  m.box(0, 0.31, -2.251, 1.646, 0.118, 0.149, 0x3b4247);
  m.panel(0, 0.325, 2.338, 0.515, 0.128, white, t.plate);
  m.panel(0, 0.667, -2.279, 0.516, 0.125, white, t.plate, Math.PI);
  m.box(0, 1.819, 0.428, 0.552, 0.165, 0.208, black);
  m.panel(0, 1.824, 0.535, 0.493, 0.126, white, t.taxi);
  for (const side of sides) {
    wheels(m, 1.51, 0.914, 0.341, side, chrome);
    wheels(m, -1.46, 0.914, 0.341, side, chrome);
    m.rod([side * 0.642, 0.71, 2.102], [side * 0.642, 0.71, 2.245], 0.157, chrome, 14);
    m.rod([side * 0.642, 0.71, 2.23], [side * 0.642, 0.71, 2.258], 0.124, 0xfff3d0, 14);
    m.box(side * 0.687, 0.723, -2.215, 0.127, 0.344, 0.07, 0xa4241f);
    m.box(side * 0.687, 0.75, -2.254, 0.124, 0.049, 0.023, 0xffae40);
    m.box(side * 0.899, 0.923, -0.286, 0.034, 0.026, 3.19, chrome);
    for (const [a, b] of [
      [1.123, 0.591],
      [0.15, 0.068],
      [-1.079, -1.079],
      [-1.98, -1.801],
    ]) {
      m.rod([side * 0.865, 0.973, a], [side * 0.761, 1.643, b], 0.065, paint, 7);
    }
    for (const z of [0.286, -0.84]) {
      m.box(side * 0.922, 0.824, z, 0.051, 0.047, 0.211, chrome);
      m.box(side * 0.93, 0.567, z - 0.123, 0.016, 0.535, 0.015, 0x111417);
    }
    m.box(side * 0.986, 1.084, 0.89, 0.246, 0.116, 0.146, paint);
    m.box(side * 0.981, 1.083, 0.811, 0.197, 0.08, 0.016, chrome);
  }
}
