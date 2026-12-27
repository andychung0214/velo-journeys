import * as T from 'three';
import { scaleLandmark, skylineLandmark } from './landmark-scale';
import { scenery } from './scenery';
import { paths } from './road';
import { clamp, routes } from './ride';
import { paint } from './course';
import { randomSource } from './kyoto-atlas';
import { Architecture } from './kyoto-geometry';
import { createIcelandProps } from './iceland-props';
import { basaltMaterial, noise } from './iceland-detail-stone';
import { hallgrimskirkja } from './iceland-detail-church';
import { kirkjufell, reynisdrangar, reynisfjara } from './iceland-detail-coast';
import { skogafoss } from './iceland-detail-falls';

const { place, point } = paths.iceland;
const { elevation } = routes.iceland;
const mix = T.MathUtils.lerp;
const smooth = T.MathUtils.smoothstep;

function groundMaterial() {
  const rnd = randomSource(4512);
  const tex = paint(512, 512, (c) => {
    const pixels = c.createImageData(512, 512),
      data = pixels.data;
    for (let y = 0; y < 512; y++)
      for (let x = 0; x < 512; x++) {
        const i = (y * 512 + x) * 4;
        const v = 126 + noise(x * 0.25, y * 0.25) * 58 + noise(x * 0.5, y * 0.5) * 34 + rnd() * 46;
        data[i] = data[i + 1] = data[i + 2] = v;
        data[i + 3] = 255;
      }
    c.putImageData(pixels, 0, 0);
  });
  return new T.MeshLambertMaterial({ map: tex, vertexColors: true, side: T.DoubleSide });
}

// 高地往海岸過渡。瀑布前保留平坦水潭，黑沙灘向海平面漸降。
function groundHeight(s: number, x: number) {
  const u = Math.abs(x),
    road = elevation(s);
  const coast = x > 0 ? smooth(s, 1010, 1170) : 0;
  const uneven =
    (noise(s * 0.038, u * 0.065) - 0.44) * Math.min(11, u * 0.25) + noise(s * 0.18, x * 0.24) * 0.86;
  let h = road - 0.04 + smooth(u, 7, 55) * (uneven + Math.sin(s * 0.017 + u * 0.08) * 3.8 + 4.6);
  if (x < 0) h += smooth(u, 36, 102) * (6 + 12 * noise(s * 0.017, x * 0.02));
  if (x > 0) {
    if (s < 300) h = mix(road - 0.06, h, smooth(u, 47, 86));
    h = mix(h, 13.13, (1 - smooth(Math.abs(s - 813), 65, 129)) * smooth(u, 9, 32));
    h = mix(
      h,
      road - 0.06 - smooth(u, 5, 44) * (road + 1.4) + 0.21 * Math.sin(s * 0.15) * smooth(u, 8, 20),
      coast,
    );
  }
  return h;
}
function terrain(group: T.Group, start: number, end: number, side: number, mat: T.Material) {
  const vertices: number[] = [],
    indices: number[] = [],
    colors: number[] = [],
    uv: number[] = [];
  const moss = new T.Color(0x758539),
    light = new T.Color(0xbabc60),
    soil = new T.Color(0x5f5e4d);
  const sand = new T.Color(0x47454c),
    basalt = new T.Color(0x25262c);
  const sections = [4.2, 5, 6, 8, 11, 14, 17, 21, 25, 30, 34, 38, 43, 48, 56, 66, 78, 92, 108, 126, 147];
  const stride = sections.length;
  const v = new T.Vector3(),
    tint = new T.Color();
  for (let s = start; s <= end; s += 2) {
    const beach = smooth(s, 1050, 1190) * (1 - smooth(s, 1490, 1590));
    for (let j = 0; j < stride; j++) {
      const u = sections[j],
        x = u * side;
      point(s, x, 0, v);
      v.y = groundHeight(s, x);
      vertices.push(v.x, v.y, v.z);
      uv.push(x / 11, s / 11);
      const n = noise(s * 0.058, x * 0.07),
        grain = noise(s * 0.36, x * 0.66);
      tint
        .copy(moss)
        .lerp(light, n)
        .lerp(soil, smooth(grain, 0.42, 0.94))
        .lerp(sand, beach);
      if (side === 1) tint.lerp(basalt, smooth(u, 28, 40) * beach);
      tint.lerp(soil, 1 - smooth(u, 4.4, 6));
      tint.multiplyScalar(0.7 + grain * 0.35 + n * 0.24);
      colors.push(tint.r, tint.g, tint.b);
      if (j && s > start) {
        const k = vertices.length / 3 - 1;
        if (side > 0) indices.push(k - stride - 1, k - stride, k - 1, k - 1, k - stride, k);
        else indices.push(k - stride - 1, k - 1, k - stride, k - stride, k - 1, k);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const land = new T.Mesh(geo, mat);
  land.receiveShadow = true;
  group.add(land);
}

export function icelandCourse(scene: T.Group, manager: T.LoadingManager) {
  const { road, build, add, batch, variants, show, sign, update, white, stone, concrete, sights } = scenery(
    scene,
    manager,
    'iceland',
  );
  const { grass, house, marker, rock, sheep, mountain } = createIcelandProps();
  const grassland = groundMaterial();
  const basalt = basaltMaterial();
  const model = (name: string, draw: (m: Architecture) => void) => {
    const mesh = new Architecture();
    draw(mesh);
    return mesh.build(basalt, name);
  };
  const church = model('Hallgrímskirkja', hallgrimskirkja);
  scaleLandmark(church, 73);
  show(place(church, 193, 36, 0.16, -0.87), 0, 245);
  const falls = skogafoss(basalt);
  falls.group.scale.setScalar(60 / 43.56);
  place(falls.group, 810, 96, 0, -0.96).position.y = 13.22;
  show(falls.group, 755, 911);
  const cave = model('Reynisfjara', reynisfjara);
  show(place(cave, 1426, -23, -0.03, 0.99), 1370, 1480);
  const needles = model('Reynisdrangar', reynisdrangar);
  scaleLandmark(needles, 66);
  place(needles, 1494, 116, 0, -0.45).position.y = 0;
  show(needles, 1400, 1580);
  const peak = model('Kirkjufell', kirkjufell);
  scaleLandmark(peak, 463);
  skylineLandmark(peak, 0.163);
  place(peak, 2600, 527, 0, -0.88).position.y = 0;
  peak.position.z -= 708;
  show(peak, 1370, 2600);
  const rocks = variants(rock, 4),
    blooms = variants(grass, 3, false),
    cottages = variants(house, 6);
  const sheepModels = [batch(sheep(0), true), batch(sheep(1), true), batch(sheep(2), true)];
  const delineator = batch(marker(), true);
  const rand = randomSource(717);
  const pick = <O>(all: O[]) => all[Math.floor(rand() * all.length)];
  const surfMap = paint(512, 96, (c) => {
    const b = c.createImageData(512, 96);
    for (let x = 0; x < 512; x++)
      for (let y = 0; y < 96; y++) {
        const n = noise(x * 0.045, y * 0.12) * 0.55 + rand() * 0.32;
        const u = y / 96;
        const swell = 0.62 + 0.12 * Math.sin((x * Math.PI) / 128) + 0.17 * n;
        const a = Math.max(0, 1 - Math.abs(swell - u) * 6) + 0.34 * Math.sin(u * Math.PI);
        const i = (y * 512 + x) * 4;
        b.data[i] = 222;
        b.data[i + 1] = 238;
        b.data[i + 2] = 245;
        b.data[i + 3] = Math.min(211, a * n * 275);
      }
    c.putImageData(b, 0, 0);
  });
  const foam = new T.MeshBasicMaterial({
    map: surfMap,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
  });
  build((g, start, end) => {
    for (const side of [-1, 1]) {
      const line = side * 3.83;
      road(g, white, start, end, line - 0.072, line + 0.072, 0.008);
      terrain(g, start, end, side, grassland);
      if (start < 300) {
        road(g, concrete, start, end, side * 4.2, side * 4.2, 0, 0.16);
        road(g, stone, start, end, side > 0 ? 4.2 : -7.6, side > 0 ? 7.6 : -4.2, 0.16, 0.16, 5);
      }
    }
    if (start >= 1100) {
      road(g, foam, start, end, 27, 50, 0, 0, 36, 2, 0.055);
    }
  });
  // 山脈各自放置於彎道外，保留連續的天際線。
  for (let s = -40; s < 2730; s += 154) {
    for (const side of [-1, 1]) {
      if (side === 1 && s > 1040) continue;
      const ridge = mountain(Math.round(rand() * 103));
      place(ridge, s, side * (169 + rand() * 47), 0, -side * Math.PI * 0.5);
      ridge.position.y = -2;
      ridge.scale.set(1.11, 0.42 + rand() * 0.19, 1.71);
      show(ridge, s - 132, s + 137);
    }
  }
  for (const s of [452, 1035]) {
    const ridge = mountain(s);
    place(ridge, s, 261, 0, -1.05);
    ridge.position.y = -4;
    ridge.scale.set(1.8, 0.64, 1.8);
    show(ridge, s - 143, s + 178);
  }
  for (let s = -36; s < 2695; s += 3) {
    for (const side of [-1, 1]) {
      const beach = s > 1090 && s < 1540;
      if (s < 300) {
        if (s % 12 === 0 && (side < 0 || s < 30 || s > 230))
          add(pick(cottages), s, side * 9.1, -0.14, -side * Math.PI * 0.5, 1, 239);
        if (s % 6 === 0) add(pick(blooms), s, side * 8.12, -0.06, rand() * 3, 0.76 + rand() * 0.28, 108);
        continue;
      }
      if (s % 12 === 0) add(delineator, s, side * 4.62, -0.06, side > 0 ? 0 : Math.PI, 1, 258);
      if (!beach && rand() < 0.76)
        add(pick(blooms), s, side * (5.35 + rand() * 1.33), -0.095, rand() * 2.8, 0.86 + rand() * 0.42, 112);
      if (rand() < 0.43) {
        const x = side * (7.2 + rand() * 5);
        add(
          pick(rocks),
          s,
          x,
          groundHeight(s, x) - elevation(s) - 0.12,
          rand() * 6,
          (beach ? 0.34 : 0.6) + rand() * (beach ? 0.47 : 1.1),
          148,
        );
      }
      if (s % 9 === 0) {
        const x = side * (14 + rand() * 22);
        if (side > 0 && ((s > 696 && s < 880) || beach)) continue;
        if (side < 0 && beach) continue;
        add(pick(rocks), s, x, groundHeight(s, x) - elevation(s) - 0.2, rand() * 6, 1.35 + rand() * 2.55, 218);
      }
    }
  }
  for (const s of [340, 370, 484, 692, 810, 891, 970, 1620, 1760, 2015, 2194, 2382]) {
    for (let i = 0; i < 3; i++) {
      const x = -(7 + rand() * 6),
        t = s + rand() * 10;
      add(pick(sheepModels), t, x, groundHeight(t, x) - elevation(t), rand() * 5, 1.08, 78);
    }
  }
  for (const [i, label] of ['Hallgrímskirkja', 'Skógafoss', 'Reynisfjara', 'Kirkjufell'].entries()) {
    sign([108, 709, 1330, 2050][i], label, sights[i].name, i === 2 ? 6.24 : -6.24);
  }
  return (s: number, camera: T.Camera, time: number, low: boolean) => {
    update(s, camera, time, low);
    if (falls.group.visible) falls.animate(time);
    surfMap.offset.x = time * 0.035;
    surfMap.offset.y = 0.14 * Math.sin(time * 1.65);
  };
}
