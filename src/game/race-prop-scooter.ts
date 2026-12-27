import { Architecture, type Point, sides } from './kyoto-geometry';
import { finish } from './race-prop-atlas';

const rubber = 0x242629,
  black = 0x272d33,
  trim = 0x59616b,
  body = 0x41697e,
  chrome = 0xc0c9cf;

// Cross sections run from the taillight toward the headlight. The scooters face +Z.
type Section = [z: number, bottom: number, top: number, width: number];
function shell(m: Architecture, color: number, sections: Section[], count = 10) {
  const curve = (v: number) => Math.sign(v) * Math.abs(v) ** 0.67;
  const p = ([z, b, t, w]: Section, i: number): Point => {
    const a = (2 * Math.PI * i) / count;
    return [curve(Math.cos(a)) * w * 0.5, (t + b) * 0.5 + curve(Math.sin(a)) * (t - b) * 0.5, z];
  };
  for (let n = 1; n < sections.length; n++)
    for (let i = 0; i < count; i++) {
      const a = sections[n - 1],
        b = sections[n];
      const span = sections.length - 1;
      m.face(
        p(a, i),
        p(a, i + 1),
        p(b, i + 1),
        p(b, i),
        color,
        finish.enamel,
        0.96,
        0,
        1,
        (n - 1) / span,
        n / span,
      );
    }
  for (let i = 1; i < count - 1; i++)
    for (const end of [sections[0], sections[sections.length - 1]]) {
      const a = p(end, 0),
        b = p(end, i),
        c = p(end, i + 1);
      if (end === sections[0]) m.face(a, c, b, b, color);
      else m.face(a, b, c, c, color);
    }
}

function wheel(m: Architecture, z: number) {
  const axle = (x: number): Point => [x, 0.25, z];
  // Rounded sidewalls, alloy hubs and five spokes.
  m.rod(axle(-0.043), axle(0.043), 0.251, rubber, 16, 0.251, 0, false);
  for (const side of sides) {
    const rim = (angle: number, r: number, x: number): Point => [
      x * side,
      0.25 + r * Math.cos(angle),
      z + r * Math.sin(angle),
    ];
    m.rod(axle(0.043 * side), axle(0.063 * side), 0.251, rubber, 16, 0.177, 0, false);
    m.rod(axle(0.063 * side), axle(0.071 * side), 0.177, chrome, 16, 0.154, 0, false);
    m.rod(axle(0.071 * side), axle(0.075 * side), 0.154, black, 12);
    for (let j = 0; j < 5; j++) {
      const angle = j * Math.PI * 0.4;
      m.rod(rim(angle, 0.032, 0.081), rim(angle + 0.17, 0.154, 0.081), 0.026, chrome, 4, 0.012, 0, false);
    }
    m.rod(axle(0.077 * side), axle(0.104 * side), 0.057, trim, 8);
  }
}

export function scooter(m: Architecture) {
  wheel(m, -0.623);
  wheel(m, 0.651);
  m.box(0, 0.213, -0.011, 0.405, 0.136, 0.923, black);
  m.box(0, 0.299, 0.119, 0.424, 0.042, 0.574, trim, finish.grille);
  shell(m, body, [
    [-0.911, 0.591, 0.684, 0.276],
    [-0.743, 0.416, 0.694, 0.495],
    [-0.348, 0.342, 0.701, 0.554],
    [-0.152, 0.316, 0.648, 0.469],
    [-0.074, 0.309, 0.557, 0.391],
    [-0.051, 0.311, 0.359, 0.337],
  ]);
  shell(m, rubber, [
    [-0.849, 0.695, 0.744, 0.329],
    [-0.67, 0.669, 0.802, 0.497],
    [-0.341, 0.652, 0.767, 0.448],
    [-0.105, 0.609, 0.699, 0.301],
    [-0.081, 0.591, 0.638, 0.166],
  ]);
  shell(m, body, [
    [0.283, 0.36, 0.751, 0.216],
    [0.345, 0.216, 0.871, 0.405],
    [0.422, 0.228, 0.916, 0.492],
    [0.53, 0.417, 0.887, 0.513],
    [0.597, 0.542, 0.826, 0.432],
    [0.653, 0.578, 0.752, 0.245],
  ]);
  shell(
    m,
    body,
    [
      [0.43, 0.432, 0.478, 0.14],
      [0.596, 0.514, 0.569, 0.224],
      [0.731, 0.521, 0.575, 0.231],
      [0.905, 0.457, 0.492, 0.151],
    ],
    8,
  );
  shell(
    m,
    body,
    [
      [0.312, 0.868, 1.001, 0.251],
      [0.406, 0.838, 1.064, 0.457],
      [0.554, 0.876, 1.036, 0.416],
      [0.641, 0.901, 1.011, 0.287],
    ],
    8,
  );
  m.box(0, 0.961, 0.654, 0.284, 0.112, 0.04, 0xf9ffff, finish.lamp, -0.16);
  m.box(0, 0.652, 0.653, 0.128, 0.071, 0.034, black, finish.grille);
  m.box(0, 0.623, -0.925, 0.217, 0.089, 0.049, 0xff3723);
  m.box(0, 0.482, -0.871, 0.223, 0.219, 0.077, black, 0, -0.41);
  m.box(0, 0.49, -0.917, 0.215, 0.117, 0.015, 0xf6f8ed, finish.plate, 0);
  m.panel(0, 0.49, -0.926, 0.215, 0.117, 0xffffff, finish.plate, Math.PI);
  m.rod([-0.34, 0.963, 0.369], [0.34, 0.963, 0.369], 0.023, chrome, 5);
  for (const side of sides) {
    const x = side * 0.101;
    m.rod([x, 0.25, 0.651], [x, 0.616, 0.537], 0.036, chrome, 6, 0.026);
    m.rod([x, 0.256, 0.651], [x, 0.383, 0.609], 0.041, trim, 6);
    m.rod([side * 0.259, 0.963, 0.369], [side * 0.371, 0.963, 0.369], 0.034, rubber, 6);
    m.rod([side * 0.204, 0.995, 0.437], [side * 0.308, 1.164, 0.393], 0.009, chrome, 4);
    m.box(side * 0.314, 1.183, 0.384, 0.126, 0.083, 0.043, black);
    m.box(side * 0.314, 1.183, 0.362, 0.114, 0.071, 0.009, 0xb4d0d6);
    m.box(side * 0.176, 0.728, 0.612, 0.043, 0.081, 0.029, 0xffad49);
    m.box(side * 0.148, 0.611, -0.91, 0.064, 0.056, 0.039, 0xff9847);
    const panel = side * 0.268;
    m.rod([panel, 0.473, -0.693], [panel, 0.51, -0.351], 0.022, chrome, 4, 0.007, 0, false);
    m.rod([panel, 0.582, -0.68], [panel, 0.54, -0.372], 0.011, 0x172834, 4, 0.018, 0, false);
    m.rod([side * 0.184, 0.698, -0.672], [side * 0.182, 0.803, -0.897], 0.016, chrome, 5);
    m.rod([side * 0.149, 0.191, -0.304], [side * 0.21, 0.01, -0.443], 0.014, trim, 4);
  }
  m.rod([-0.181, 0.803, -0.897], [0.181, 0.803, -0.897], 0.022, chrome, 6);
  m.rod([0.187, 0.224, -0.336], [0.187, 0.31, -0.847], 0.071, black, 8, 0.079);
  m.rod([0.215, 0.228, -0.457], [0.215, 0.299, -0.794], 0.069, chrome, 6, 0.078);
  m.box(-0.151, 0.251, -0.54, 0.127, 0.137, 0.459, trim, 0, 0.13);
}
