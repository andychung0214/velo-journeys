import * as THREE from 'three';
import { paths } from './road';
import { bridgeStart, bridgeEnd } from './ride';
import { Architecture, type Point, sides } from './kyoto-geometry';
import { finish, islandMaterial } from './okinawa-detail-atlas';
import { manzamo } from './okinawa-detail-cape';
import { shuriCastle } from './okinawa-detail-palace';

const chalk = 0xfffcf4,
  salt = 0xe8ebe6,
  iron = 0x526368;
const tau = Math.PI * 2;

function zanpa(m: Architecture) {
  const p = (a: number, y: number, r: number): Point => [Math.sin(a) * r, y, Math.cos(a) * r];
  const disk = (y: number, r: number, top: number, height: number, color = chalk) =>
    m.post(0, y, 0, r, height, color, 36, top, finish.plaster);
  const gallery = (y: number, r: number, count: number, height: number) => {
    for (let i = 0; i < count; i++) {
      const a = (i * tau) / count,
        b = ((i + 1) * tau) / count;
      m.rod(p(a, y, r), p(a, y + height, r), 0.049, salt, 6, 0.049, 0, false);
      for (const t of [0.28, 0.59, 1]) {
        const h = y + height * t,
          width = t === 1 ? 0.065 : 0.032;
        m.rod(p(a, h, r), p(b, h, r), width, chalk, 5, width, 0, false);
      }
    }
  };

  disk(-0.42, 4.68, 4.68, 0.64, 0xb9b5a8);
  disk(0.21, 3.96, 3.91, 0.36, 0xd7d5ca);
  disk(0.56, 3.56, 3.56, 0.38);
  disk(0.93, 3.55, 3.146, 1.18);
  disk(2.1, 3.146, 2.288, 20.51);
  for (const [y, lo, hi, h] of [
    [22.6, 2.289, 2.63, 0.34],
    [22.93, 2.63, 2.95, 0.19],
    [23.11, 2.96, 3.42, 0.32],
    [23.42, 3.62, 3.62, 0.14],
    [23.53, 3.63, 3.68, 0.37],
    [23.89, 3.72, 3.73, 0.096],
    [23.96, 2.058, 2.085, 1.9],
    [25.84, 2.203, 2.235, 0.186],
  ])
    disk(y, lo, hi, h);
  gallery(23.98, 3.54, 25, 1.112);

  // Staggered inspection windows follow the spiral stair inside the tower.
  for (let i = 0; i < 9; i++) {
    const a = (i * tau) / 3 + 0.185,
      h = 3.86 + i * 2.128;
    const r = 3.146 - (h - 2.1) * 0.04184;
    m.panel(...p(a, h, r + 0.039), 0.76, 1.187, salt, 0, a);
    m.panel(...p(a, h, r + 0.055), 0.55, 0.968, iron, 0, a);
    m.panel(...p(a, h, r + 0.067), 0.41, 0.826, 0xaaa8a9, finish.glass, a);
    m.rod(p(a - 0.153, h - 0.57, r + 0.118), p(a + 0.153, h - 0.57, r + 0.118), 0.069, salt, 5);
  }
  // Prism glazing, metal mullions, lantern roof and lightning conductor.
  for (let i = 0; i < 16; i++) {
    const a = (i * tau) / 16,
      b = ((i + 1) * tau) / 16;
    m.face(
      p(a, 26, 1.773),
      p(b, 26, 1.773),
      p(b, 28.103, 1.773),
      p(a, 28.103, 1.773),
      i % 5 === 0 ? 0xffe0be : 0xfff7ec,
      finish.glass,
    );
    m.rod(p(a, 26, 1.792), p(a, 28.13, 1.792), 0.057, chalk, 5);
    m.rod(p(a, 26.13, 1.801), p(b, 28, 1.801), 0.027, salt, 4);
  }
  disk(26.015, 1.89, 1.9, 0.13);
  disk(28.032, 1.889, 1.941, 0.157);
  disk(28.164, 2.196, 2.149, 0.196, 0xd4dad8);
  disk(28.33, 2.127, 1.722, 0.511);
  disk(28.832, 1.733, 1.195, 0.364);
  disk(29.174, 1.201, 0.402, 0.223);
  disk(29.383, 0.427, 0.247, 0.348);
  m.post(0, 29.66, 0, 0.079, 1.611, iron, 7, 0.032);
  m.post(0, 30.56, 0, 0.146, 0.266, 0xcf3924);
  for (const j of sides) {
    m.post(j * 2.23, 23.942, -1.526, 0.058, 4.153, iron);
    m.post(j * 2.23, 27.32, -1.526, 0.124, 0.837, chalk);
  }

  m.box(0, 1.783, 3.392, 2.92, 3.31, 1.695, chalk, finish.plaster);
  m.box(0, 3.424, 3.497, 3.243, 0.232, 2.103, chalk);
  m.box(0, 1.608, 4.284, 1.766, 2.571, 0.119, iron);
  m.panel(0, 1.651, 4.354, 1.609, 2.47, 0xd8e8e9, finish.glass);
  for (const y of [1.001, 2.18]) m.box(0, y, 4.367, 1.632, 0.045, 0.049, salt);
  m.box(0, 1.637, 4.382, 0.047, 2.48, 0.069, salt);
  for (let i = 0; i < 3; i++)
    m.box(0, 0.074 + i * 0.136, 4.675 - i * 0.189, 2.806, 0.147, 1.15 - i * 0.323, 0xc4c8bf, finish.plaster);
}

function kouri(m: Architecture) {
  // Sample one shared curved centerline. Both edges use its local normal,
  // keeping the rails and the concrete box girder parallel on the ascent.
  const samples = Array.from({ length: 97 }, (_, i) => {
    const s = bridgeStart + ((bridgeEnd - bridgeStart) * i) / 96;
    return (w: number, dy = 0): Point => paths.okinawa.point(s, w, dy - 0.035).toArray();
  });
  const concrete = 0xd5d4cb,
    grey = 0x979c99;
  for (let i = 0; i < samples.length - 1; i++) {
    const here = samples[i],
      next = samples[i + 1];
    const strip = (a: number, h: number, b: number, k: number, color: number, tile = 0, ao = 1) =>
      m.face(here(a, h), here(b, k), next(b, k), next(a, h), color, tile, ao);
    const girder = (i: number) => -1.147 - 0.717 * Math.cos((i * Math.PI) / 12) ** 4;
    strip(-5.56, 0, 5.56, 0, 0x636567, finish.plaster);
    strip(-0.087, 0.012, 0.087, 0.012, 0xebac45);
    strip(-4.37, -0.436, -5.568, -0.436, grey);
    strip(5.568, -0.436, 4.37, -0.436, grey);
    for (const side of sides) {
      strip(side * 3.9 - 0.084, 0.017, side * 3.9 + 0.084, 0.017, salt);
      const curb = (a: number, h: number, b: number, k: number, color: number) => {
        if (side === 1) strip(a, h, b, k, color, finish.plaster);
        else strip(-b, k, -a, h, color, finish.plaster);
      };
      curb(4.147, 0, 4.147, 0.185, grey);
      curb(4.147, 0.185, 5.565, 0.185, concrete);
      curb(5.565, 0.185, 5.565, -0.437, salt);
      const outside = (fn: typeof here, t: number) => [fn(4.37 * side, -0.431), fn(3.307 * side, girder(t))];
      const [a, b] = outside(here, i),
        [c, d] = outside(next, i + 1);
      if (side === 1) m.face(a, b, d, c, 0xb8bbb3, finish.plaster);
      else m.face(b, a, c, d, 0xb8bbb3, finish.plaster);
      const x = side * 5.338;
      m.rod(here(x, 0.18), here(x, 1.195), 0.091, salt, 5, 0.071, 0, false);
      for (const h of [0.59, 1.189]) {
        const r = h > 1 ? 0.093 : 0.057;
        m.rod(here(x, h), next(x, h), r, h > 1 ? chalk : grey, 5, r, 0, false);
      }
      if (i % 8 === 0) {
        m.rod(here(x, 1.18), here(x, 1.625), 0.046, salt, 5);
        m.rod(here(x, 1.571), here(x, 1.68), 0.103, side === 1 ? 0xee803f : salt, 5);
      }
    }
    m.face(
      here(3.307, girder(i)),
      here(-3.307, girder(i)),
      next(-3.307, girder(i + 1)),
      next(3.307, girder(i + 1)),
      grey,
      0,
      0.58,
    );
  }
  for (const end of [0, 96]) {
    const p = samples[end],
      side = end === 0 ? 1 : -1;
    m.face(
      p(-3.306 * side, -1.86),
      p(3.306 * side, -1.86),
      p(4.37 * side, -0.421),
      p(-4.37 * side, -0.421),
      grey,
    );
    m.face(
      p(-5.565 * side, -0.433),
      p(5.565 * side, -0.433),
      p(5.565 * side, 0),
      p(-5.565 * side, 0),
      concrete,
    );
  }
  for (let i = 0; i <= 96; i += 12) {
    const p = samples[i];
    const [x, y, z] = p(0);
    m.box(x, y - 2.126, z, 7.312, 0.628, 2.34, concrete, finish.plaster);
    for (const j of sides) {
      const [px, , pz] = p(j * 1.561);
      m.post(px, -1.87, pz, 0.904, y - 1.317, concrete, 10, 0.724, finish.plaster);
      m.post(px, -0.924, pz, 0.977, 1.686, grey, 10, 0.931, finish.wetRock);
      m.post(px, y - 3.256, pz, 0.728, 0.911, concrete, 10, 1.159, finish.plaster);
    }
  }
}

export function createOkinawaLandmarks(): THREE.Object3D[] {
  const material = islandMaterial();
  const model = (name: string, draw: (mesh: Architecture) => void) => {
    const mesh = new Architecture();
    draw(mesh);
    return mesh.build(material, name);
  };
  return [
    model('shuri-seiden', shuriCastle),
    model('zanpa-lighthouse', zanpa),
    model('cape-manzamo', manzamo),
    model('kouri-bridge', kouri),
  ];
}
