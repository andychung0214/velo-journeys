import * as T from 'three';
import { Architecture, type Point } from './kyoto-geometry';
import { randomSource } from './kyoto-atlas';
import { finish, boulder, tau, noise } from './iceland-detail-stone';

function cliffs(m: Architecture) {
  const rand = randomSource(96213);
  const rings: Point[][] = [];
  for (let j = 0; j <= 82; j++) {
    const x = -65 + j * (130 / 82);
    const bank = Math.min(1, Math.max(0, (Math.abs(x) - 10.8) * 0.34));
    const out = bank * (5.29 + 4.81 * Math.sin(x * 0.085) + rand() * 2.12);
    const ledge = 43.52 + bank * (2.7 * Math.sin(x * 0.134) + rand() * 1.42 - 4.32 * (Math.abs(x) / 65) ** 4);
    const z = -4.72 + out;
    const d = bank * (rand() - 0.5);
    rings.push([
      [x, -0.58, z + 1.58],
      [x + d * 0.6, 4.61 + rand() * 1.34, z - 0.04],
      [x + d, 12.63 + rand() * 1.61, z - 1.4],
      [x + d * 0.31, 25.03 + rand() * 2.38, z - 0.88],
      [x + d, ledge - 6.7, z - 0.14],
      [x, ledge - 2.49, z + 0.13],
      [x, ledge - 0.41, z + 0.25],
      [x, ledge, z - 0.22],
      [x, ledge + 0.46 * bank, -13.16],
      [x, ledge - 2.35, -29.5],
    ]);
    if (bank > 0.31) {
      const h = ledge * (0.39 + rand() * 0.53);
      const px = x - 1.1 + rand() * 1.78;
      m.rod(
        [px, -0.42, z - 0.75],
        [px + 0.73, h, z - 0.42],
        1.21,
        0.51 > rand() ? 0x626262 : 0x484640,
        6,
        0.934,
        finish.column,
      );
      m.post(px + 0.73, h - 0.38, z - 0.42, 0.968, 0.91, 0x78843c, 6, 0.79, finish.moss);
      for (let i = 0; i < 3; i++)
        boulder(m, x, -0.52, z + rand() * 4, 0.74 + rand() * 1.72, 1.54 + rand() * 3.43, 0x545151, 73 * j + i);
    }
  }
  for (let j = 0; j < rings.length - 1; j++) {
    const a = rings[j],
      b = rings[j + 1];
    const moss = rand() * 0.56 + 0.24;
    for (let i = 0; i < a.length - 1; i++) {
      const grass = i >= 5 || (i >= 2 && rand() < moss * 0.51 && Math.abs(a[0][0]) > 11.15);
      const col = grass
        ? [0x9fad47, 0xabb651, 0x9aa542, 0x818835][Math.floor(rand() * 4)]
        : [0x705d47, 0x49484b, 0x625e52, 0x746450][Math.floor(rand() * 4)];
      m.face(a[i], b[i], b[i + 1], a[i + 1], col, grass ? finish.moss : finish.rock, i === 0 ? 0.66 : 1);
    }
  }
  for (const end of [0, 82]) {
    const r = rings[end];
    for (let i = 0; i < 7; i++) {
      const p: Point = [r[i][0], r[i][1], -29.5],
        q: Point = [r[i + 1][0], r[i + 1][1], -29.5];
      m.face(r[i], p, q, r[i + 1], 0x665f54, finish.rock);
    }
  }
}

// Turbulent streaks are stretched by the parabolic UV parameterisation of the plunge.
function flowTexture(pool: boolean) {
  const size = 384;
  const bytes = new Uint8Array(size * size * 4);
  const rnd = randomSource(69300);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const u = x / size,
        v = y / size,
        t = v * tau;
      const dx = Math.sin(t),
        dy = Math.cos(t);
      const eddy = noise(17 * u + dx, 5 + dy);
      const streak = noise(u * 81 + eddy * 2, dy * 2 + dx * 4 + 91);
      const jet = noise(u * 186 + eddy * 3.1, dx * 4 + dy * 1.8 + 22);
      const f = pool
        ? noise(u * 9 + dx * 2, v * 27 + eddy * 2)
        : noise(u * 29 + eddy * 0.33, dy * 6 + dx * 1.8);
      const spray = 0.19 * eddy + 0.31 * streak + 0.26 * jet + 0.21 * f + 0.09 * rnd();
      const c = pool ? 0.76 + spray * 0.4 + 0.26 * Math.sin(eddy * 4 + v * tau * 5) : 0.57 + 0.76 * spray;
      const k = (y * size + x) * 4;
      bytes[k] = Math.min(255, 244 * c);
      bytes[k + 1] = Math.min(255, 249 * c + 7);
      bytes[k + 2] = Math.min(255, 253 * c + 11);
      const edge = Math.min(1, Math.min(u, 1 - u) * 28);
      bytes[k + 3] = pool ? 255 : Math.min(255, 190 + 119 * spray) * edge;
    }
  const map = new T.DataTexture(bytes, size, size);
  map.colorSpace = T.SRGBColorSpace;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.wrapT = T.RepeatWrapping;
  map.needsUpdate = true;
  return map;
}
function water(pool: boolean) {
  const points: number[] = [],
    uv: number[] = [],
    indices: number[] = [],
    colour: number[] = [];
  const columns = 68,
    rows = pool ? 9 : 22;
  const layers = pool ? 1 : 3;
  for (let n = 0; n < layers; n++) {
    const width = [20.55, 3.735, 1.13][n];
    const mid = [0, -9.16, 10.19][n];
    for (let row = 0; row <= rows; row++)
      for (let k = 0; k <= columns; k++) {
        const u = k / columns,
          t = row / rows;
        const index = points.length / 3;
        if (pool) {
          const a = tau * u,
            ripple = 1 + 0.089 * Math.sin(6 * a) + 0.025 * Math.cos(17 * a);
          points.push(
            24.7 * t * ripple * Math.cos(a),
            0.12 + 0.083 * t * Math.sin(a * 9 + t * 23),
            5.08 + 9.977 * t * ripple * Math.sin(a),
          );
          uv.push(u, t * 2.724);
          colour.push(0.05 + 0.89 * (1 - t) ** 2, 0.32 + 0.63 * (1 - t) ** 1.31, 0.36 + 0.621 * (1 - t));
        } else {
          const crest = noise(u * 18, 37.5 + n * 0.32),
            thread = noise(u * 64, t * 2.31);
          const start = 43.56 + 0.14 * crest;
          const spread = 1 + 0.073 * t * t;
          const x = mid + (u - 0.5) * width * spread + (thread - 0.5) * 0.37 * t;
          const y = start * (1 - t * t);
          const z = -5.82 + t * 11.73 + (crest - 0.42) * (0.42 + t * 0.95) + n * 0.57 + 0.45 * t * thread;
          points.push(x, y, z);
          uv.push(u, 1 - t * (n === 0 ? 2.74 : 2.31));
          const c = 0.776 + 0.204 * crest + 0.121 * thread;
          colour.push(c * 0.864, c * 0.99, c * 1.05);
        }
        if (row && k) {
          const p = index - columns - 1;
          indices.push(p - 1, p, index, index, index - 1, p - 1);
        }
      }
  }
  const geom = new T.BufferGeometry();
  geom.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  geom.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geom.setAttribute('color', new T.Float32BufferAttribute(colour, 3));
  geom.setIndex(indices);
  const map = flowTexture(pool);
  const material = new T.MeshBasicMaterial({
    map,
    vertexColors: true,
    side: T.DoubleSide,
    transparent: !pool,
    forceSinglePass: true,
  });
  return new T.Mesh(geom, material);
}

function mist() {
  const rng = randomSource(97431);
  const position: number[] = [],
    motion: number[] = [];
  for (let i = 0; i < 192; i++) {
    position.push((rng() - 0.5) * 23, 0.12, 5.76 + rng() * 2.61);
    motion.push(rng(), 0.55 + rng() * 0.71, rng() - 0.5, 0.23 + rng() * 0.86);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(position, 3));
  geometry.setAttribute('motion', new T.Float32BufferAttribute(motion, 4));
  const clock = { value: 0 };
  const material = new T.PointsMaterial({
    size: 9.55,
    transparent: true,
    opacity: 0.32,
    color: 0xe5faff,
    depthWrite: false,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms['mistTime'] = clock;
    shader.vertexShader =
      'attribute vec4 motion; uniform float mistTime; varying float strength;\n' +
      shader.vertexShader
        .replace(
          '#include <begin_vertex>',
          `
        float age=fract(motion.x+mistTime*motion.y*.49);
        vec3 transformed=position+vec3(motion.z*age*6.62,age*(1.0-age)*motion.w*20.88,age*4.81);
        strength=(1.0-age)*smoothstep(0.0,.08,age);
      `,
        )
        .replace('gl_PointSize = size;', 'gl_PointSize = size * (.48+age) * motion.w;');
    shader.fragmentShader =
      'varying float strength;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
        vec2 local=gl_PointCoord*2.0-1.0;
        float radius=dot(local,local);
        float soft=1.0-smoothstep(.03,.98,radius);
        diffuseColor.a*=strength*soft*soft;
      `,
      );
  };
  const spray = new T.Points(geometry, material);
  geometry.computeBoundingSphere();
  geometry.boundingSphere!.radius += 11;
  return { spray, clock };
}

export function skogafoss(material: T.Material) {
  const group = new T.Group();
  group.name = 'Skógafoss';
  const rock = new Architecture();
  cliffs(rock);
  const sheet = water(false),
    pool = water(true);
  const { spray, clock } = mist();
  spray.renderOrder = 3;
  group.add(rock.build(material, 'Skógar'), pool, sheet, spray);
  return {
    group,
    animate(time: number) {
      sheet.material.map!.offset.y = (time * 0.813) % 1;
      pool.material.map!.offset.y = -(time * 0.294) % 1;
      clock.value = time;
    },
  };
}
