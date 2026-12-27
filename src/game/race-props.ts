import * as T from 'three';
import { Architecture, type Point, sides } from './kyoto-geometry';
import { randomSource } from './kyoto-atlas';
import { raceAtlas, finish } from './race-prop-atlas';
import { scooter } from './race-prop-scooter';

const iron = 0x1f2c2d,
  metal = 0x9ca9a9,
  white = 0xfaf7eb,
  brass = 0xc29b57,
  black = 0x202630;
const tau = Math.PI * 2;
function parisLamp(m: Architecture) {
  const rim = (r: number, y: number, a: number): Point => [r * Math.sin(a), y, r * Math.cos(a)];
  // Cast iron plinth, fluted collar, tapered shaft and filigree lantern cap.
  const profile = [
    [0, 0.23],
    [0.08, 0.23],
    [0.132, 0.193],
    [0.214, 0.172],
    [0.293, 0.145],
    [0.75, 0.131],
    [0.811, 0.171],
    [0.863, 0.14],
    [0.952, 0.103],
    [1.022, 0.089],
    [3.417, 0.059],
    [3.474, 0.097],
    [3.576, 0.089],
    [3.727, 0.061],
    [3.791, 0.136],
    [3.851, 0.153],
  ];
  for (let i = 1; i < profile.length; i++) {
    const [y, r] = profile[i - 1],
      [t, w] = profile[i];
    m.rod([0, y, 0], [0, t, 0], r, iron, 10, w, 0, false);
  }
  for (let i = 0; i < 8; i++) {
    const a = (tau * i) / 8;
    m.rod(rim(0.139, 0.286, a), rim(0.128, 0.768, a), 0.013, 0x344043, 4, 0.011, 0, false);
  }
  for (const y of [0.811, 3.475]) m.post(0, y, 0, y < 2 ? 0.17 : 0.099, 0.021, brass, 10);
  for (let j = 0; j < 6; j++) {
    const a = (j * tau) / 6,
      b = ((j + 1) * tau) / 6;
    const low = rim(0.18, 3.895, a),
      high = rim(0.299, 4.579, a);
    m.face(low, rim(0.18, 3.895, b), rim(0.299, 4.579, b), high, 0xfff6d7, finish.lantern);
    m.rod(low, high, 0.016, iron, 4, 0.024, 0, false);
    m.rod(rim(0.172, 3.862, a), rim(0.19, 3.925, a), 0.035, brass, 5);
    m.rod(high, rim(0.319, 4.724, a), 0.029, iron, 5, 0.002);
  }
  m.post(0, 3.812, 0, 0.152, 0.08, iron, 6, 0.204);
  m.post(0, 4.568, 0, 0.353, 0.08, iron, 6, 0.362);
  m.post(0, 4.648, 0, 0.358, 0.227, 0x364743, 6, 0.081);
  m.post(0, 4.869, 0, 0.088, 0.056, iron, 8);
  m.post(0, 4.922, 0, 0.055, 0.151, brass, 6, 0.006);
}

function barrier(m: Architecture) {
  for (const side of sides) {
    m.box(1.426 * side, 0.58, 0, 0.049, 1.117, 0.049, metal);
    m.box(1.277 * side, 0.029, 0, 0.089, 0.058, 0.688, 0x393f46);
    m.box(1.277 * side, 0.058, 0, 0.063, 0.055, 0.571, metal);
    m.box(1.277 * side, 0.151, 0, 0.046, 0.221, 0.043, metal);
    m.panel(0, 0.72, 0.057 * side, 2.79, 0.693, 0xffffff, finish.banner, side > 0 ? 0 : Math.PI);
  }
  m.box(0, 1.118, 0, 2.978, 0.054, 0.043, 0xd6dbdb);
  m.box(0, 0.241, 0, 2.886, 0.041, 0.045, metal);
  m.box(0, 0.716, 0, 2.79, 0.698, 0.08, 0xffc319);
  for (let i = -5; i <= 5; i++) m.panel(i * 0.206, 0.308, 0.019, 0.026, 0.136, metal);
}

function kiosk(m: Architecture) {
  const pine = 0x19453e,
    edge = 0x11362e;
  // Eight street-facing facets with a copper roof overhang.
  const plan: [number, number][] = [
    [-1.179, 1.089],
    [1.179, 1.089],
    [1.567, 0.702],
    [1.567, -0.702],
    [1.179, -1.089],
    [-1.179, -1.089],
    [-1.567, -0.702],
    [-1.567, 0.702],
  ];
  const corner = (i: number, y: number, scale = 1): Point => [
    plan[i % 8][0] * scale,
    y,
    plan[i % 8][1] * scale,
  ];
  const panel = (i: number, low: number, high: number, a: number, b: number, color: number, tile = 0) => {
    m.face(corner(i, low, a), corner(i + 1, low, a), corner(i + 1, high, b), corner(i, high, b), color, tile);
  };
  for (let i = 0; i < 8; i++) {
    panel(i, 0, 0.129, 1.07, 1.061, edge);
    panel(i, 0.129, 0.736, 1, 1, pine, finish.canopy);
    panel(i, 0.735, 0.787, 1.041, 1.041, brass);
    panel(
      i,
      0.787,
      2.216,
      1,
      1,
      i % 2 ? pine : white,
      i % 2 ? finish.canopy : i % 4 === 0 ? finish.magazines : finish.newspaper,
    );
    panel(
      i,
      2.216,
      2.667,
      1.028,
      1.028,
      i % 2 ? edge : white,
      i % 2 ? 0 : i % 4 === 0 ? finish.news : finish.press,
    );
    panel(i, 2.668, 2.713, 1.173, 1.174, brass);
    panel(i, 2.712, 2.874, 1.177, 1.17, edge);
    panel(i, 2.873, 3.063, 1.177, 0.825, 0x498270, finish.canopy);
    panel(i, 3.062, 3.575, 0.825, 0.404, 0x3c7467, finish.canopy);
    panel(i, 3.575, 3.714, 0.407, 0.006, pine);
    const [x, , z] = corner(i, 0, 1.018);
    m.post(x, 0.109, z, 0.047, 2.591, edge, 6);
    m.post(x, 0.729, z, 0.059, 0.103, brass, 6);
    m.post(x, 2.15, z, 0.071, 0.12, brass, 6);
    m.rod(corner(i, 2.879, 1.181), corner(i, 3.586, 0.402), 0.027, edge, 4, 0.027, 0, false);
  }
  m.post(0, 3.681, 0, 0.11, 0.279, edge, 8, 0.043);
  m.post(0, 3.946, 0, 0.06, 0.083, brass, 6, 0.01);
  for (const side of sides) {
    m.box(0, 0.79, side * 1.222, 2.51, 0.125, 0.391, pine);
    m.box(0, 1.143, side * 1.272, 2.368, 0.717, 0.159, pine, 0, side * -0.257);
    for (let j = 0; j < 3; j++) {
      const y = 0.919 + j * 0.257,
        z = side * (1.428 - 0.062 * j);
      m.panel(0, y, z, 2.254, 0.233, white, finish.shelf, side > 0 ? 0 : Math.PI);
      m.box(0, y - 0.116, z, 2.391, 0.034, 0.082, edge);
    }
    m.box(side * 1.571, 1.43, 0, 0.027, 1.273, 0.835, edge);
    m.panel(side * 1.599, 1.44, 0, 0.773, 1.207, white, finish.parisPoster, (side * Math.PI) / 2);
    m.panel(side * 1.591, 0.453, 0, 1.171, 0.431, white, finish.Paris, (side * Math.PI) / 2);
  }
}

function taipeiLamp(m: Architecture) {
  m.post(0, 0, 0, 0.233, 0.167, 0x8d918e, 8, 0.191);
  m.post(0, 0.166, 0, 0.167, 1.76, metal, 8, 0.143);
  m.post(0, 0.31, 0, 0.169, 1.146, white, 8, 0.158, finish.hazard);
  m.post(0, 1.897, 0, 0.117, 5.053, 0xb4b8ba, 8, 0.074);
  const path: Point[] = [
    [0, 6.942, 0],
    [0, 7.299, 0.136],
    [0, 7.593, 0.45],
    [0, 7.731, 0.854],
    [0, 7.851, 1.838],
  ];
  for (let k = 1; k < path.length; k++) m.rod(path[k - 1], path[k], 0.076, metal, 6, 0.076, 0, false);
  m.rod([0, 6.555, 0], [0, 7.801, 1.423], 0.025, metal, 5, 0.023, 0, false);
  m.box(0, 7.872, 2.115, 0.382, 0.121, 0.922, 0x6a7b86, 0, -0.081);
  m.box(0, 7.814, 2.125, 0.354, 0.055, 0.815, 0xfff9db, finish.lamp, -0.081);
  m.box(0, 7.958, 2.072, 0.281, 0.078, 0.623, metal);
  for (const y of [1.874, 4.511, 6.56]) m.post(0, y, 0, y < 2 ? 0.171 : 0.121, 0.081, 0x79827f, 7);
}

function signal(m: Architecture) {
  m.post(0, 0, 0, 0.226, 0.183, 0x797876, 8);
  m.post(0, 0.147, 0, 0.126, 5.467, 0x65746d, 8, 0.078);
  m.post(0, 0.239, 0, 0.137, 1.237, white, 10, 0.129, finish.hazard);
  for (const y of [2.016, 2.82, 4.81]) m.post(0, y, 0, 0.142, 0.102, 0x394344, 6);
  m.box(0, 5.177, 0.188, 1.373, 0.536, 0.327, black);
  m.box(0, 5.174, 0.353, 1.298, 0.475, 0.048, 0x121c20);
  for (let j = 0; j < 3; j++) {
    const x = (j - 1) * 0.424;
    m.rod([x, 5.173, 0.385], [x, 5.173, 0.423], 0.194, 0x384442, 14);
    m.rod([x, 5.173, 0.426], [x, 5.173, 0.444], 0.167, [0x58161c, 0x513813, 0x54ff85][j], 16);
    // A sheet-metal visor curves over each lens.
    const shield = (i: number, d: number): Point => [
      x + 0.193 * Math.cos((i * Math.PI) / 8),
      5.173 + 0.2 * Math.sin((i * Math.PI) / 8),
      d,
    ];
    for (let i = 0; i < 8; i++)
      m.face(shield(i, 0.396), shield(i, 0.654), shield(i + 1, 0.654), shield(i + 1, 0.396), 0x1e2c30);
  }
  m.box(0, 2.467, 0.177, 0.495, 0.946, 0.324, black);
  m.panel(0, 2.463, 0.348, 0.449, 0.901, 0xffffff, finish.crossing);
  m.box(0, 2.938, 0.346, 0.518, 0.051, 0.195, black);
}

function busStop(m: Architecture) {
  const frame = 0x46545d;
  m.box(0, 0.048, 0, 4.822, 0.096, 1.596, 0xa7a9a2, finish.soil);
  for (const x of [-2.211, -0.877, 0.621, 2.211]) {
    m.box(x, 1.398, -0.661, 0.098, 2.729, 0.111, frame);
    m.box(x, 0.143, -0.661, 0.178, 0.128, 0.202, metal);
    m.rod([x, 2.322, -0.667], [x, 2.69, 0.658], 0.048, frame, 5);
  }
  for (const y of [0.271, 2.257, 2.631]) m.box(0, y, -0.679, 4.491, 0.089, 0.086, frame);
  for (const side of sides) {
    m.panel(0, 1.236, -0.667 + side * 0.009, 4.366, 1.93, 0xcee2de, finish.shelter, side > 0 ? 0 : Math.PI);
    m.box(2.211, 1.285, side * 0.552, 0.076, 2.442, 0.083, frame);
    m.panel(2.211 + side * 0.048, 1.284, 0, 1.022, 2.091, white, finish.poster, (side * Math.PI) / 2);
  }
  m.box(0, 2.743, 0, 4.996, 0.148, 1.962, 0x4f7173, 0, -0.043);
  m.box(0, 2.721, 0.998, 4.99, 0.239, 0.087, 0x176550);
  m.box(0, 2.846, 1.001, 4.994, 0.034, 0.093, 0xd1da48);
  m.box(0, 2.63, 0.451, 3.71, 0.043, 0.13, 0xfffbeb);
  m.box(-1.537, 1.343, -0.591, 1.09, 1.854, 0.094, frame);
  m.panel(-1.537, 1.34, -0.538, 1.023, 1.774, white, finish.board);
  m.box(-1.339, 2.381, 0.688, 1.757, 0.493, 0.122, 0x253734);
  m.panel(-1.339, 2.381, 0.753, 1.707, 0.465, white, finish.route);
  m.box(0.502, 2.392, 0.688, 1.765, 0.434, 0.091, black);
  m.panel(0.502, 2.395, 0.738, 1.713, 0.394, white, finish.stop);
  m.box(1.843, 2.367, 0.687, 0.474, 0.498, 0.123, greenSteel);
  m.panel(1.843, 2.368, 0.756, 0.436, 0.464, white, finish.bus);
  for (let j = 0; j < 4; j++) {
    const x = -0.425 + j * 0.591;
    m.box(x, 0.552, -0.212, 0.544, 0.068, 0.44, j === 0 ? 0xeab34c : 0x5d7f89);
    m.box(x, 0.788, -0.455, 0.544, 0.394, 0.064, j === 0 ? 0xeab34c : 0x5d7f89, 0, -0.113);
    m.box(x, 0.323, -0.275, 0.097, 0.428, 0.099, frame);
  }
  m.box(0.455, 0.488, -0.211, 2.367, 0.084, 0.094, frame);
}

function planter(m: Architecture) {
  const rand = randomSource(23941);
  m.box(0, 0.108, 0, 1.113, 0.216, 0.548, 0x6b635a, finish.soil);
  m.box(0, 0.334, 0, 1.321, 0.351, 0.712, 0xb29074, finish.soil);
  m.box(0, 0.511, 0, 1.366, 0.107, 0.762, 0xc7b198, finish.soil);
  m.box(0, 0.566, 0, 1.253, 0.034, 0.643, 0x59442d);
  for (let i = 0; i < 5; i++) {
    const x = -0.529 + i * 0.264,
      z = (rand() - 0.5) * 0.151;
    for (let j = 0; j < 7; j++) {
      const angle = j * 2.4 + i * 1.142;
      const w = 0.151 + rand() * 0.087,
        dx = w * Math.sin(angle),
        dz = w * Math.cos(angle);
      const y = 0.774 + rand() * 0.32;
      const ax = x + Math.cos(angle) * 0.21,
        az = z - Math.sin(angle) * 0.21;
      m.face(
        [x - dx, 0.444, z - dz],
        [x + dx, 0.444, z + dz],
        [ax + dx, y, az + dz],
        [ax - dx, y, az - dz],
        0xfff9f5,
        finish.flowers,
      );
    }
  }
}

const greenSteel = 0x185f4f;
export function createRaceProps() {
  const map = raceAtlas();
  const opaque = new T.MeshStandardMaterial({
    map,
    vertexColors: true,
    roughness: 0.72,
    metalness: 0.087,
    side: T.DoubleSide,
  });
  const foliage = new T.MeshLambertMaterial({ map, vertexColors: true, side: T.DoubleSide, alphaTest: 0.36 });
  function build(name: string, make: (m: Architecture) => void) {
    const m = new Architecture();
    make(m);
    return m.build(make === planter ? foliage : opaque, name);
  }
  return {
    parisLamp: () => build('paris-lamp', parisLamp),
    barrier: () => build('velo-barrier', barrier),
    kiosk: () => build('paris-kiosk', kiosk),
    scooter: () => build('taipei-scooter', scooter),
    taipeiLamp: () => build('taipei-lamp', taipeiLamp),
    signal: () => build('traffic-signal', signal),
    busStop: () => build('bus-stop', busStop),
    planter: () => build('flower-planter', planter),
  };
}
