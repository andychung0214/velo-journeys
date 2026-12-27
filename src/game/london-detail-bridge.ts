import { Architecture, type Point, sides } from './kyoto-geometry';
import { tile } from './london-detail-material';
import { hip, spire } from './london-detail-westminster';

const granite = 0xd6d3ca,
  limestone = 0xf4ede0,
  coping = 0xfffbf3;
const shadow = 0x808685,
  roof = 0x3c5360,
  iron = 0x314752;
const blue = 0x167bb3,
  paleBlue = 0x4fa7d2,
  white = 0xf6fcff,
  red = 0xbd263a,
  gold = 0xe9b74b;

/** A pair of pointed voussoir courses, with a continuous stone soffit between them. */
function arch(m: Architecture, z: number) {
  const outline = (x: number) => 7.869 + 4.318 * Math.sqrt(Math.max(0, 1 - ((Math.abs(x) + 1) / 6.087) ** 2));
  const p = (x: number, depth: number, rise = 0): Point => [x, outline(x) + rise, z + depth];
  const n = 26;
  for (let i = 0; i < n; i++) {
    const u = (i / n - 0.5) * 10.116,
      v = ((i + 1) / n - 0.5) * 10.116;
    m.face(p(v, 5.46), p(u, 5.46), p(u, -5.46), p(v, -5.46), shadow, tile.ashlar);
    for (const side of sides) {
      const a = side === 1 ? u : v,
        b = side === 1 ? v : u;
      const depth = side * 5.465;
      m.face(
        p(a, depth),
        p(b, depth),
        [b, 13.173, z + depth],
        [a, 13.173, z + depth],
        granite,
        tile.granite,
        0.94,
        (i % 7) / 7,
        ((i % 7) + 1) / 7,
      );
      const lip = depth + side * 0.17;
      m.face(p(a, lip), p(b, lip), p(b, lip, 0.681), p(a, lip, 0.681), i % 2 ? coping : granite, tile.stone);
      m.rod(p(a, lip, 0.693), p(b, lip, 0.693), 0.109, limestone, 5, 0.109, 0, false);
      m.rod(p(a, lip, 0.049), p(b, lip, 0.049), 0.108, limestone, 5, 0.108, 0, false);
    }
  }
  for (const side of sides) {
    m.box(0, 12.467, z + side * 5.659, 0.788, 1.028, 0.354, limestone);
    m.panel(0, 12.481, z + side * 5.849, 0.617, 0.777, white, tile.rose, side === 1 ? 0 : Math.PI);
  }
}

function tower(m: Architecture, z: number) {
  // Tapered river pier and cutwaters are entirely below the separate, rideable deck.
  m.box(0, -5.25, z, 23.42, 9.872, 13.807, granite, tile.granite);
  m.box(0, -1.008, z, 24.16, 0.676, 14.11, limestone, tile.ashlar);
  m.box(0, -7.831, z, 24.051, 1.882, 14.109, shadow, tile.granite);
  for (const sign of sides) {
    m.post(sign * 11.52, -10.13, z, 6.922, 9.311, granite, 18, 6.081, tile.granite);
    m.post(sign * 11.52, -1.296, z, 6.216, 0.522, limestone, 18);
    m.post(sign * 11.52, -8.949, z, 6.898, 1.502, shadow, 18, 6.746, tile.granite);
    const x = sign * 7.833;
    m.box(x, 6.177, z, 5.748, 13.757, 10.907, granite, tile.granite);
    // Recessed panels and smaller stone arches flank the road opening.
    for (let i = -1; i <= 1; i++) {
      m.panel(sign * 4.944, 3.909, z + i * 2.73, 2.028, 4.387, 0x8e9795, tile.portal, (-sign * Math.PI) / 2);
      m.panel(sign * 10.72, 6.49, z + i * 2.73, 1.853, 4.739, limestone, tile.gothic, (sign * Math.PI) / 2);
    }
    for (const y of [0.551, 1.398, 7.807]) m.box(x, y, z, 6.008, 0.31, 11.38, limestone, tile.stone);
    for (const side of sides) {
      const angle = side === 1 ? 0 : Math.PI;
      m.panel(x, 4.642, z + side * 5.473, 2.461, 5.332, limestone, tile.portal, angle);
      m.panel(x, 9.633, z + side * 5.473, 1.718, 2.627, limestone, tile.gothic, angle);
      m.box(x, 7.666, z + side * 5.683, 3.563, 0.273, 0.768, limestone, tile.stone);
      m.box(sign * 5.213, 4.156, z + side * 5.547, 0.661, 8.346, 0.617, limestone, tile.ashlar);
    }
  }
  arch(m, z);
  m.box(0, 19.245, z, 20.881, 12.714, 10.926, granite, tile.granite);
  for (const y of [13.133, 14.058, 20.11, 24.887, 25.737]) {
    m.box(0, y, z, 21.234, 0.389, 11.258, limestone, tile.stone);
  }
  for (const side of sides) {
    const angle = side === 1 ? 0 : Math.PI;
    for (let i = -3; i <= 3; i++) {
      const x = i * 2.43;
      m.panel(x, 17.092, z + side * 5.48, 1.797, 4.558, limestone, tile.gothic, angle);
      m.box(x, 14.853, z + side * 5.588, 1.94, 0.258, 0.383, limestone);
      m.panel(x, 22.586, z + side * 5.484, 1.836, 3.116, limestone, tile.tracery, angle);
      m.box(x, 25.517, z + side * 5.524, 1.196, 1.277, 0.596, limestone, tile.ashlar);
    }
    for (let i = -1; i <= 1; i++) {
      m.panel(side * 10.462, 17.208, z + i * 2.23, 1.812, 4.378, limestone, tile.gothic, (side * Math.PI) / 2);
      m.panel(side * 10.462, 22.48, z + i * 2.23, 1.812, 3.071, limestone, tile.gothic, (side * Math.PI) / 2);
    }
    // A pair of projecting octagonal bartizans capped by steep blue-grey spires.
    for (const j of sides) {
      const x = side * 9.394,
        depth = z + j * 4.979;
      m.post(x, -0.397, depth, 1.444, 13.918, granite, 8, 1.292, tile.granite);
      m.post(x, 13.367, depth, 1.642, 13.63, limestone, 8, 1.614, tile.ashlar);
      for (const y of [1.317, 7.843, 13.165, 19.911, 25.524, 26.749]) {
        m.post(x, y, depth, 1.774, 0.409, limestone, 8, 1.779, tile.stone);
      }
      for (const y of [15.891, 22.281]) {
        m.panel(x, y, depth + j * 1.662, 0.799, 2.47, limestone, tile.arch, j === 1 ? 0 : Math.PI);
      }
      spire(m, x, 26.921, depth, 8.171, 1.447, limestone, roof, gold);
      m.post(x, 34.589, depth, 0.066, 1.152, gold, 6);
    }
    m.box(side * 5.838, 26.54, z, 2.304, 5.47, 6.471, limestone, tile.ashlar);
    hip(m, side * 5.838, 29.182, z, 2.484, 6.724, 2.677, 0.346, 2.437, roof, iron);
  }
  hip(m, 0, 25.835, z, 18.918, 10.472, 5.911, 12.394, 1.304, roof, iron);
  for (const side of sides) {
    for (let j = -1; j <= 1; j++) {
      const x = j * 3.621;
      m.box(x, 27.329, z + side * 3.725, 2.255, 2.625, 2.719, limestone, tile.stone);
      m.panel(x, 27.298, z + side * 5.108, 1.458, 2.092, limestone, tile.gothic, side === 1 ? 0 : Math.PI);
      hip(m, x, 28.63, z + side * 3.725, 2.525, 2.971, 1.918, 0.152, 0.531, roof, coping);
    }
  }
  m.post(0, 31.631, z, 0.077, 5.398, white, 6);
  m.panel(1.688, 35.719, z, 3.389, 1.926, white, tile.flag);
  m.panel(1.688, 35.719, z - 0.011, 3.389, 1.926, white, tile.flag, Math.PI);
}

function walkway(m: Architecture, x: number) {
  m.box(x, 22.624, -100, 2.357, 2.83, 109.817, white, tile.glass);
  m.box(x, 24.206, -100, 2.988, 0.32, 110.12, blue);
  m.box(x, 20.947, -100, 3.082, 0.541, 110.136, blue);
  m.box(x, 20.596, -100, 3.124, 0.173, 110.14, white);
  for (const side of sides) {
    const edge = x + side * 1.287;
    for (let i = 0; i < 26; i++) {
      const a = -45 - (i * 110) / 26,
        b = a - 110 / 26;
      m.box(edge, 22.63, a, 0.158, 2.866, 0.199, blue);
      m.rod([edge, 21.093, a], [edge, 24.101, b], 0.129, white, 5, 0.129, 0, false);
      m.rod([edge, 24.101, a], [edge, 21.093, b], 0.129, white, 5, 0.129, 0, false);
    }
  }
  for (const z of [-47.241, -100, -152.759]) {
    m.box(x, 22.511, z, 3.039, 3.497, 2.581, paleBlue);
    for (const side of sides) {
      m.panel(x + side * 1.544, 22.593, z, 2.136, 2.136, white, tile.medallion, (side * Math.PI) / 2);
    }
  }
}

function suspension(m: Architecture, side: number, origin: number, direction: number) {
  const x = side * 6.488;
  const p = (i: number, upper = 0): Point => {
    const t = i / 18;
    return [x, 1.78 + t * (3.09 + 15.486 * t) + upper, origin + direction * 35.769 * t];
  };
  for (let i = 0; i < 18; i++) {
    m.rod(p(i), p(i + 1), 0.413, blue, 8, 0.413, 0, false);
    m.rod(p(i, 1.09), p(i + 1, 1.09), 0.327, paleBlue, 8, 0.327, 0, false);
    m.rod(p(i, 0.148), p(i + 1, 1.034), 0.198, blue, 5, 0.198, 0, false);
    if (i % 2 === 0) {
      const [, , z] = p(i);
      m.rod([x, 0.208, z], p(i, 0.305), 0.14, white, 7);
      m.post(x, 0.134, z, 0.283, 0.91, blue, 7, 0.21);
      m.rod(p(i, -0.19), p(i, 1.242), 0.269, blue, 6);
    }
  }
  m.box(x, 1.512, origin + direction * 0.541, 1.146, 2.715, 1.449, blue);
}

function deck(m: Architecture) {
  // Top of the substrate is below zero. Nothing protrudes into the 8.4 m lane.
  m.box(0, -0.437, -100, 15.242, 0.765, 200, iron);
  for (const side of sides) {
    const rail = side * 7.367;
    m.box(side * 5.877, -0.143, -100, 3.354, 0.556, 200, 0xa7a499, tile.stone);
    m.box(side * 4.319, 0.067, -100, 0.238, 0.158, 200, 0xd7d8cf);
    m.box(rail, -0.575, -100, 0.703, 1.187, 200, blue);
    m.box(rail, -1.188, -100, 0.857, 0.129, 200, white);
    for (const y of [0.219, 0.862, 1.084]) {
      m.box(rail, y, -100, 0.164, 0.117, 200, y === 1.084 ? red : blue);
    }
    for (let i = 0; i < 80; i++) {
      const z = -2.5 * i;
      m.box(rail, 0.563, z, 0.147, 1.203, 0.157, blue);
      m.rod([rail, 0.233, z], [rail, 0.884, z - 2.493], 0.049, white, 4, 0.049, 0, false);
      m.rod([rail, 0.884, z], [rail, 0.233, z - 2.493], 0.049, white, 4, 0.049, 0, false);
      if (i % 8 !== 4 || (i >= 22 && i <= 30) || (i >= 50 && i <= 58)) continue;
      const x = side * 5.463;
      m.post(x, 0.124, z, 0.23, 0.839, blue, 8, 0.126);
      m.post(x, 0.932, z, 0.096, 3.696, blue, 7, 0.058);
      m.post(x, 4.603, z, 0.122, 0.195, gold, 6);
      m.post(x, 4.795, z, 0.181, 0.763, 0xffefd3, 6, 0.328);
      m.post(x, 5.538, z, 0.394, 0.286, iron, 6, 0.077);
      m.post(x, 5.814, z, 0.049, 0.254, gold, 5);
    }
  }
}

export function towerStructure(m: Architecture) {
  for (const side of sides) {
    suspension(m, side, 0, -1);
    suspension(m, side, -200, 1);
    walkway(m, side * 5.481);
    tower(m, -100 + side * 60);
  }
  for (let i = 0; i <= 12; i++) {
    const z = -46 - 9 * i;
    m.box(0, 20.92, z, 11.793, 0.352, 0.596, paleBlue);
    m.box(0, 24.114, z, 11.04, 0.24, 0.29, blue);
  }
}

export function towerBridge(m: Architecture) {
  deck(m);
}
