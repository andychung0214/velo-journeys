import * as T from 'three';
import { bridgeStart, bridgeEnd, clamp, islandSights } from './ride';
import { paths } from './road';
import { scaleLandmark } from './landmark-scale';
import { asphaltSurface, finishLine, mergeRoadSurfaces, paint, paving, roadPainter } from './course';
import { createIslandProps } from './okinawa-props';
import { createOkinawaLandmarks } from './okinawa-landmarks';

const path = paths.okinawa;
const { point, place } = path;
const ribbon = roadPainter(path);

function coast(scene: T.Group, manager: T.LoadingManager) {
  const skyTexture = new T.TextureLoader(manager).load(new URL('okinawa-sky.webp', document.baseURI).href);
  skyTexture.colorSpace = T.SRGBColorSpace;
  skyTexture.wrapS = T.MirroredRepeatWrapping;
  const skyGeometry = new T.SphereGeometry(510, 96, 40);
  const uv = skyGeometry.getAttribute('uv');
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, uv.getX(i) * 2.0 + 0.37, clamp((uv.getY(i) - 0.5) * 3.9 + 0.026, 0, 1));
  const sky = new T.Mesh(
    skyGeometry,
    new T.MeshBasicMaterial({ map: skyTexture, side: T.BackSide, fog: false, depthWrite: false }),
  );
  sky.renderOrder = -10;
  // 低成本雙層波紋。近岸淺灘、海溝與遠方水平線的色彩依世界座標混合。
  const ripples = paint(256, 256, (c) => {
    let seed = 294;
    for (let i = 0; i < 65536; i++) {
      seed = (1664525 * seed + 1013904223) >>> 0;
      c.fillStyle = 'hsl(0,0%,' + seed / 42949673 + '%)';
      c.fillRect(i % 256, i >> 8, 1, 1);
    }
  });
  ripples.colorSpace = T.NoColorSpace;
  const water = new T.Mesh(
    new T.PlaneGeometry(1400, 1400),
    new T.ShaderMaterial({
      uniforms: { time: { value: 0 }, noiseMap: { value: ripples } },
      vertexShader: `varying vec3 world;
     void main(){
       world=(modelMatrix*vec4(position,1.)).xyz;
       gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
     }`,
      fragmentShader: `varying vec3 world;
     uniform float time;
     uniform sampler2D noiseMap;
     void main(){
       vec2 p=world.xz;
       float d=length(cameraPosition-world);
       float sand=texture2D(noiseMap,p*.00013).r;
       float reef=texture2D(noiseMap,p*.00073).r;
       float a=texture2D(noiseMap,p*vec2(.004,.019)+time*vec2(.002,-.009)).r;
       float b=texture2D(noiseMap,p*vec2(.011,.047)-time*vec2(.002,-.005)).r;
       float glint=smoothstep(1.28,1.68,a+b);
       vec3 water=mix(vec3(.005,.16,.38),vec3(.003,.53,.53),smoothstep(.15,.65,sand+.18*reef));
       water=mix(water,vec3(.24,.83,.73),smoothstep(.59,.98,sand+.18*reef));
       water*=.82+.18*(a+b);
       water+=glint*vec3(.61,.74,.79);
       water=mix(water,vec3(.025,.22,.48),smoothstep(55.,235.,d));
       gl_FragColor=vec4(mix(water,vec3(.54,.78,.94),smoothstep(155.,440.,d)),1.);
       #include <colorspace_fragment>
     }`,
    }),
  );
  water.rotation.x = -Math.PI / 2;
  scene.add(sky, water);
  return (camera: T.Camera, time: number) => {
    sky.position.copy(camera.position);
    water.position.set(camera.position.x, 0, camera.position.z);
    water.material.uniforms['time'].value = time;
  };
}

// 海岸線在城下町與燈塔處拓寬，萬座毛一帶收窄以保留海蝕拱門的視野。
function coastWidth(s: number) {
  const cape = clamp((69 - Math.abs(s - 755)) / 48, 0, 1);
  return 8.8 + clamp((411 - s) / 95, 0, 1) * 67 + cape * 36 + Math.sin(s * 0.11) + Math.sin(s * 0.047);
}
function bank(group: T.Group, start: number, end: number, grass: T.Material, rock: T.Material) {
  const rows = Math.ceil((end - start) / 2);
  for (const land of [true, false]) {
    const positions: number[] = [],
      uv: number[] = [],
      indices: number[] = [];
    for (let i = 0; i <= rows; i++) {
      const s = start + (i * (end - start)) / rows,
        w = coastWidth(s);
      const p = point(s, w, 0.125),
        q = point(s, w + 4 + Math.sin(0.17 * s));
      q.y = -1;
      positions.push(...(land ? point(s, 5.8, 0.125) : p).toArray(), ...(land ? p : q).toArray());
      uv.push(0, s / 6, land ? (w - 5.8) / 6 : 3, s / 6);
      const j = i * 2;
      if (i) indices.push(j - 2, j - 1, j, j - 1, j + 1, j);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const mesh = new T.Mesh(geo, land ? grass : rock);
    mesh.receiveShadow = true;
    group.add(mesh);
  }
}

export function okinawaCourse(scene: T.Group, manager: T.LoadingManager) {
  const sea = coast(scene, manager);
  const props = createIslandProps();
  const [castle, beacon, cape, bridge] = createOkinawaLandmarks();
  // 正殿建築自約 3.3 公尺高的基壇起算。
  scaleLandmark(castle, 18.3);
  scaleLandmark(beacon, 31);
  place(castle, 168, 32, 1.35, -0.83);
  place(beacon, 761, 25, 0.18, -0.31);
  place(cape, 1350, 49, 0, -0.72).position.y = 0;
  // 岬頂的地形剖面本身即為約 20 公尺高。
  cape.scale.setScalar(1);
  scene.add(castle, beacon, cape, bridge);
  const stone = paving('stone'),
    asphalt = asphaltSurface(manager, 0x9f9ea4),
    grass = paving('soil');
  grass.color.set(0xb7ef9a);
  const cliff = paving('stone');
  cliff.color.set(0x999581);
  cliff.side = T.DoubleSide;
  const rail = new T.MeshLambertMaterial({ color: 0xe3e8e6, side: T.DoubleSide });
  const concrete = new T.MeshLambertMaterial({ color: 0xb7b6ad, side: T.DoubleSide });
  const white = new T.MeshLambertMaterial({ color: 0xfff7e2 });
  const ochre = new T.MeshLambertMaterial({ color: 0xffb239 });
  const terrace = new T.Mesh(new T.BoxGeometry(44, 6.2, 36), cliff);
  terrace.position.copy(castle.position);
  terrace.position.y -= 3.11;
  terrace.rotation.copy(castle.rotation);
  terrace.receiveShadow = true;
  scene.add(terrace);
  const arch = new T.Group();
  finishLine(arch, white, path);
  scene.add(arch);

  // 每個重複物件只保留一份幾何，依車手距離選用近、遠兩種模型。
  const batches: T.InstancedMesh[] = [];
  function batch(mesh: T.Mesh, shadow = false) {
    const draw = new T.InstancedMesh(mesh.geometry, mesh.material, 240);
    draw.count = 0;
    draw.instanceMatrix.setUsage(T.DynamicDrawUsage);
    draw.castShadow = shadow;
    draw.receiveShadow = true;
    draw.frustumCulled = false;
    batches.push(draw);
    scene.add(draw);
    return draw;
  }
  const post = batch(new T.Mesh(new T.BoxGeometry(0.115, 0.89, 0.13), concrete), true);
  const reflector = batch(new T.Mesh(new T.BoxGeometry(0.14, 0.115, 0.14), ochre));
  const lamp = batch(props.lamp(), true);
  const build = (fn: (seed: number, reduced: boolean) => T.Mesh) =>
    Array.from({ length: 3 }, (_, i) => [batch(fn(13 + i * 9, false), true), batch(fn(13 + i * 9, true))]);
  const palms = build(props.palm),
    houses = build(props.house),
    bushes = build(props.shrub);
  const islands = [batch(props.island(7, true)), batch(props.island(29, true))];
  const models: { s: number; matrix: T.Matrix4; near: T.InstancedMesh; far: T.InstancedMesh; range: number }[] =
    [];
  let seed = 112;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const pick = (array: T.InstancedMesh[][]) => array[Math.floor(random() * array.length)];
  function add(
    mesh: T.InstancedMesh | T.InstancedMesh[],
    s: number,
    x: number,
    y = 0,
    angle = 0,
    scale = 1,
    range = 220,
    atSea = false,
  ) {
    const obj = place(new T.Object3D(), s, x, y, angle);
    if (atSea) {
      obj.position.y = y;
      // 島嶼外緣與整段彎道都須保持距離。
      const center = new T.Vector3();
      for (let d = s - 172; d < s + 172; d += 5) {
        point(d, 0, 0, center);
        scale = Math.min(scale, (Math.hypot(center.x - obj.position.x, center.z - obj.position.z) - 16) / 60);
      }
    }
    obj.scale.setScalar(scale);
    obj.updateMatrix();
    const [near, far] = Array.isArray(mesh) ? mesh : [mesh, mesh];
    models.push({ s, near, far, matrix: obj.matrix, range });
  }
  const chunks: { start: number; end: number; group: T.Group }[] = [];
  // 首里城周圍的石垣和庭園。
  for (let s = -18; s < 240; s += 8) {
    const x = 41 + 6 * Math.sin(s * 0.05);
    if (s > 120 && s < 208) continue;
    add(pick(bushes), s, x - 4, 0.1, random() * 6, 2.6, 235);
    if (s % 16 === 6) add(pick(palms), s, x, 0.08, random() * 6, 1.22);
    if (s % 16 === 6) add(pick(houses), s, 56, 0.03, -Math.PI / 2);
    if (s < 93) {
      add(pick(bushes), s, 14, 0.13, random() * 6, 1.45, 182);
      if (s % 24 === 6) add(pick(palms), s, 18, 0.12, random() * 6, 1.18);
    }
  }
  for (let s = 695; s < 815; s += 6) {
    if (Math.abs(s - 756) < 27) continue;
    add(pick(bushes), s, Math.max(7, coastWidth(s) - 3), 0.1, random() * 6, 1.12);
  }
  const edgePoints = [
    -40,
    60,
    160,
    260,
    360,
    460,
    560,
    660,
    760,
    860,
    960,
    1060,
    1160,
    1260,
    1360,
    1460,
    1560,
    1660,
    bridgeStart,
    1900,
    2020,
    2140,
    bridgeEnd,
    2360,
    2460,
    2560,
    2660,
    2740,
  ];
  for (let i = 0; i < edgePoints.length - 1; i++) {
    const start = edgePoints[i],
      end = edgePoints[i + 1],
      group = new T.Group();
    const ocean = start >= bridgeStart && start < bridgeEnd;
    ribbon(group, asphalt, start, end, -4.2, 4.2, 0);
    for (const side of [-1, 1]) {
      ribbon(group, white, start, end, side * 3.83 - 0.067, side * 3.83 + 0.067, 0.009);
      if (ocean) continue;
      ribbon(group, concrete, start, end, side * 4.2, side * 4.2, 0, 0.16);
      ribbon(group, stone, start, end, side === 1 ? 4.2 : -5.8, side === 1 ? 5.8 : -4.2, 0.16, 0.16, 6);
      if (side === 1 && end < 360) {
        ribbon(group, cliff, start, end, 8.6, 8.65, 0.15, 0.87, 6, 0.4);
        ribbon(group, concrete, start, end, 8.53, 8.96, 0.87);
        continue;
      }
      const x = side * 4.7;
      for (const [y, offset] of [
        [0.55, 0],
        [0.65, 0.04],
        [0.75, 0],
      ]) {
        ribbon(group, rail, start, end, x + offset, x + 0.04 - offset, y, y + 0.107);
      }
      ribbon(group, rail, start, end, x - 0.04, x + 0.055, 0.857);
      for (let s = start; s < end; s += 4) {
        add(post, s, x, 0.56);
        if ((s - start) % 12 === 0) add(reflector, s, x, 0.97);
      }
    }
    if (ocean) ribbon(group, ochre, start, end, -0.083, 0.083, 0.009);
    else {
      for (let s = start; s < end; s += 10) ribbon(group, white, s, s + 3.6, -0.068, 0.068, 0.009);
      bank(group, start, end, grass, cliff);
      ribbon(group, grass, start, end, -68, -5.8, 0.12, 0.12, 7, 9);
      if (end < bridgeStart) ribbon(group, grass, start, end, -90, -43, 16, -2, 9, 6);
      ribbon(group, cliff, start, end, -69, -69, 0.12, -32);
      for (const edge of [bridgeStart, bridgeEnd]) {
        if (start === edge || end === edge) {
          const wall = new T.Mesh(new T.BoxGeometry(78, 13, 0.7), cliff);
          group.add(place(wall, edge, -30, -6.4));
        }
      }
    }
    mergeRoadSurfaces(group);
    chunks.push({ start, end, group });
    scene.add(group);
  }
  for (let s = -24; s < 2600; s += 4) {
    const ocean = s >= bridgeStart && s < bridgeEnd;
    if (ocean) continue;
    const village = s < 435 || s > 2260 || (s > 845 && s < 1130);
    if (s % 36 === 0) add(lamp, s, -5.5, 0.14, Math.PI / 2);
    if (village && s % 12 === 0)
      add(pick(houses), s, -10 - random() * 2, 0.05, Math.PI / 2, 0.98 + random() * 0.13);
    if (s % 12 === 0) {
      add(pick(palms), s + random() * 3, -6.85 - random(), 0.03, random() * 6, 0.86 + random() * 0.43);
      if (!village) add(pick(palms), s, -14 - random() * 6, 0.03, random() * 6, 1.18 + random() * 0.6);
    }
    if (s % 8 === 0 || !village) add(pick(bushes), s, -7.5, 0.1, random() * 6, 0.99 + random() * 0.36, 128);
    if (s % 8 === 0 && !village) add(pick(bushes), s, -14, 0.02, random() * 6, 1.8 + random(), 160);
    const open = (s > 27 && s < 206) || (s > 580 && s < 785) || (s > 1130 && s < 1400);
    if (s % 16 === 0 && !open) add(pick(palms), s, 6.65, 0.06, random() * 6, 0.8 + random() * 0.4);
    if (s % 8 === 0 && (!open || s % 24 === 0))
      add(pick(bushes), s, 6.55, 0.04, random() * 6, 0.71 + random() * 0.35, 115);
    if (s > 210 && s < 332 && s % 12 === 0) add(pick(houses), s, 12, 0.03, -Math.PI / 2);
  }
  for (let s = -30; s < 2700; s += 50) {
    if (s > bridgeStart - 30 && s < bridgeEnd + 32) continue;
    add(islands[0], s, -53, -2.5, Math.PI * 0.5, 1.08, 290);
  }
  for (let s = 270; s < 2670; s += 132) {
    add(
      islands[s % 8 === 2 ? 0 : 1],
      s,
      123 + random() * 50,
      -0.3,
      random() * 6,
      0.86 + random() * 0.74,
      360,
      true,
    );
    add(islands[0], s, -132 - random() * 40, -0.2, random() * 6, 1.35 + random() * 0.45, 360, true);
  }
  for (const s of [590, 615, 825, 856, 1070, 1435, 1540, 1680, 1830, 2125, 2230, 2320]) {
    add(islands[1], s, 58 + random() * 18, -0.6, random() * 6, 0.28 + random() * 0.37, 285, true);
  }
  // 橋台附近的岩岸與灌木遮住混凝土邊緣，保持橋面淨空。
  add(islands[1], bridgeEnd - 6, -43, -0.5, 0.12, 0.64, 290, true);
  add(islands[0], bridgeEnd - 3, -23, -0.3, 0, 0.32, 290, true);
  for (let x = -62; x < -9; x += 6) {
    add(pick(bushes), bridgeEnd + 2, x, 0.03, random() * 6, 1.78, 240);
    if (x % 12 === -2) add(pick(palms), bridgeEnd + 4, x, 0.03, random() * 6, 1.16);
  }
  for (const [i, site] of islandSights.entries()) {
    const marker = paint(512, 144, (c) => {
      c.fillStyle = '#095593';
      c.fillRect(0, 0, 512, 144);
      c.strokeStyle = '#f8fafb';
      c.lineWidth = 4;
      c.strokeRect(6, 6, 500, 132);
      c.fillStyle = '#fff';
      c.textAlign = 'center';
      c.font = '700 62px sans-serif';
      c.fillText(site.name, 256, 78);
      c.font = '600 30px Arial';
      c.fillText(['SHURI CASTLE', 'CAPE ZANPA', 'CAPE MANZAMO', 'KOURI BRIDGE'][i], 256, 121);
    });
    const sign = new T.Group();
    const board = new T.Mesh(new T.PlaneGeometry(4.8, 1.35), new T.MeshBasicMaterial({ map: marker }));
    board.position.y = 3.61;
    const pole = new T.Mesh(new T.CylinderGeometry(0.075, 0.09, 3.3, 8), rail);
    pole.position.y = 1.65;
    sign.add(board, pole);
    const at = i === 3 ? bridgeStart - 12 : site.at - 28;
    scene.add(place(sign, at, -5.7, 0.08, 0.24));
    chunks.push({ start: at, end: at, group: sign });
  }
  let last = -999,
    reduced = false;
  return (s: number, camera: T.Camera, time: number, low: boolean) => {
    sea(camera, time);
    if (last === Math.floor(s) && reduced === low) return;
    last = Math.floor(s);
    reduced = low;
    const forward = low ? 235 : 320;
    for (const { start, end, group } of chunks) group.visible = start <= s + forward && end >= s - 15;
    castle.visible = terrace.visible = s < 225;
    beacon.visible = s + forward >= 755 && s < 815;
    cape.visible = s + forward >= 1310 && s < 1420;
    bridge.visible = s + forward >= bridgeStart && s < bridgeEnd + 22;
    arch.visible = s + forward >= 2400;
    for (const draw of batches) draw.count = 0;
    for (const model of models) {
      const gap = model.s - s;
      if (gap < -26 || gap > Math.min(forward, model.range)) continue;
      const batch = gap < (low ? 27 : 42) ? model.near : model.far;
      batch.setMatrixAt(batch.count++, model.matrix);
    }
    for (const draw of batches) {
      draw.visible = draw.count > 0;
      if (!draw.visible) continue;
      draw.instanceMatrix.clearUpdateRanges();
      draw.instanceMatrix.addUpdateRange(0, draw.count * 16);
      draw.instanceMatrix.needsUpdate = true;
    }
  };
}
