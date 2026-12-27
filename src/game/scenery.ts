import * as T from 'three';
import { paths } from './road';
import { asphaltSurface, finishLine, mergeRoadSurfaces, paint, paving, roadPainter } from './course';
import { clamp, distance, routes } from './ride';
import { randomSource } from './kyoto-atlas';

type Region = 'london' | 'iceland' | 'france' | 'taipei';
type Model = T.InstancedMesh | [T.InstancedMesh, T.InstancedMesh];

// 天空和遠處水面的反光共用一份全景貼圖。動態波紋使用世界座標，鏡頭移動時不會跟著平移。
function atmosphere(scene: T.Group, manager: T.LoadingManager, id: Region) {
  const urban = id === 'london' || id === 'france';
  const daylight = id === 'france' || id === 'taipei';
  const file =
    id === 'france'
      ? 'ile-sky.webp'
      : id === 'taipei'
        ? 'basin-sky.webp'
        : id === 'iceland'
          ? 'iceland-range.webp'
          : 'northern-sky.webp';
  const panorama = new T.TextureLoader(manager).load(new URL(file, document.baseURI).href);
  panorama.colorSpace = T.SRGBColorSpace;
  panorama.wrapS = T.MirroredRepeatWrapping;
  const dome = new T.SphereGeometry(594, 96, 48);
  const uv = dome.getAttribute('uv');
  for (let i = 0; i < uv.count; i++)
    uv.setXY(
      i,
      uv.getX(i) * 2 + (daylight ? -1 : urban ? 0.15 : -1.09),
      clamp(
        (uv.getY(i) - 0.5) * (daylight ? 3.85 : urban ? 3.5 : 4.16) +
          (id === 'france' ? 0.094 : id === 'iceland' ? 0.11 : 0.03),
        0,
        1,
      ),
    );
  const sky = new T.Mesh(
    dome,
    new T.MeshBasicMaterial({
      map: panorama,
      color: daylight ? 0xffffff : urban ? 0xffe8db : 0xf5faff,
      depthWrite: false,
      side: T.BackSide,
      fog: false,
    }),
  );
  // 先繪製路面與街景，讓深度測試略過被遮住的水面與天空。
  if (daylight || id === 'iceland') sky.scale.setScalar(3.6);
  sky.renderOrder = 3;
  const seed = randomSource(228);
  const data = Uint8Array.from({ length: 65536 }, () => seed() * 255);
  const noise = new T.DataTexture(data, 256, 256, T.RedFormat);
  noise.wrapS = noise.wrapT = T.RepeatWrapping;
  noise.magFilter = T.LinearFilter;
  noise.minFilter = T.LinearMipMapLinearFilter;
  noise.generateMipmaps = true;
  noise.needsUpdate = true;
  const time = { value: 0 };
  const mat = new T.ShaderMaterial({
    uniforms: {
      time,
      sky: { value: panorama },
      ripples: { value: noise },
      tint: { value: new T.Color(urban ? 0x4b6b70 : 0x244b5e) },
      haze: { value: new T.Color(urban ? 0xece0d7 : 0xc3d0d3) },
    },
    vertexShader: `varying vec3 world;
     void main(){ world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.); }`,
    fragmentShader: `varying vec3 world;
    uniform float time; uniform sampler2D sky,ripples; uniform vec3 tint,haze;
    void main(){
      vec2 uv=world.xz;
      float a=texture2D(ripples,uv*vec2(.008,.054)+time*vec2(-.006,.019)).r;
      float b=texture2D(ripples,uv*vec2(.017,.025)-time*vec2(-.003,.008)).r;
      float rough=a+b-1.;
      vec3 incident=world-cameraPosition;
      vec3 dir=normalize(incident);
      float d=length(incident);
      vec3 clouds=texture2D(sky,vec2(.5+.43*dir.x+.01*rough,clamp(-dir.y+.11*rough,.02,.87))).rgb;
      vec3 wave=mix(tint*(1.+.23*rough),clouds,.24+.18*rough);
      wave+=smoothstep(.56,.94,rough)*.52;
      gl_FragColor=vec4(mix(wave,haze,smoothstep(85.,500.,d)),1.);
      #include <colorspace_fragment>
    }`,
  });
  const sea = new T.Mesh(new T.PlaneGeometry(3600, 3600), mat);
  sea.rotation.x = -Math.PI / 2;
  sea.renderOrder = 2;
  scene.add(sky, sea);
  sea.visible = id !== 'taipei';
  return (camera: T.Camera, elapsed: number) => {
    time.value = elapsed;
    sky.position.copy(camera.position);
    sea.position.set(camera.position.x, id === 'france' ? 26 : 0, camera.position.z);
  };
}

export function scenery(scene: T.Group, manager: T.LoadingManager, id: Region) {
  const path = paths[id],
    urban = id !== 'iceland';
  const { place } = path;
  const sky = atmosphere(scene, manager, id);
  const road = roadPainter(path);
  const white = new T.MeshLambertMaterial({ color: 0xf3efe2 });
  const city = id === 'france' || id === 'taipei';
  function scanned(name: string, color: number) {
    const map = new T.TextureLoader(manager).load(new URL(name + '.webp', document.baseURI).href);
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    return new T.MeshLambertMaterial({ map, color, side: T.DoubleSide });
  }
  const asphalt = asphaltSurface(manager, city ? 0x9699a2 : urban ? 0x9c9ba4 : 0x8b8d94);
  const stone = city ? scanned('pavement_05', 0xebe6e1) : paving('stone');
  const verge = city ? scanned('grass_path_2', 0x8eb449) : paving('soil');
  const cobbles = id === 'france' ? scanned('pavement_05', 0x6d7080) : null;
  const concrete = new T.MeshLambertMaterial({ color: 0xb7b3a9, side: T.DoubleSide });
  const parts: { mesh: T.Object3D; start: number; end: number; range: number }[] = [];
  const instances: { s: number; m: T.Matrix4; near: T.InstancedMesh; far: T.InstancedMesh; range: number }[] =
    [];
  const draws: T.InstancedMesh[] = [];
  function show(mesh: T.Object3D, start: number, end = start, range = 600) {
    scene.add(mesh);
    parts.push({ mesh, start, end, range });
  }
  const finish = new T.Group();
  finishLine(finish, white, path);
  show(finish, distance);
  function batch(mesh: T.Mesh, shadow = false) {
    const draw = new T.InstancedMesh(mesh.geometry, mesh.material, 256);
    draw.name = mesh.name;
    draw.count = 0;
    draw.castShadow = shadow;
    draw.receiveShadow = true;
    draw.frustumCulled = false;
    draw.instanceMatrix.setUsage(T.DynamicDrawUsage);
    draws.push(draw);
    scene.add(draw);
    return draw;
  }
  function variants(fn: (seed: number, reduced?: boolean) => T.Mesh, n = 3, shadow = true): Model[] {
    return Array.from({ length: n }, (_, i) => [batch(fn(i + 4, false), shadow), batch(fn(i + 4, true))]);
  }
  function add(model: Model, s: number, x: number, y = 0, rotation = 0, scale = 1, range = 215, tilt = false) {
    const mesh = place(new T.Object3D(), s, x, y, rotation, tilt);
    mesh.scale.setScalar(scale);
    mesh.updateMatrix();
    const [near, far] = Array.isArray(model) ? model : [model, model];
    instances.push({ s, m: mesh.matrix, near, far, range });
    return mesh.matrix;
  }
  function sign(s: number, english: string, local: string, x = -5.84) {
    const map = paint(768, 212, (c) => {
      c.fillStyle = urban ? '#173e32' : '#075091';
      c.fillRect(0, 0, 768, 212);
      c.strokeStyle = '#fff';
      c.lineWidth = 6;
      c.strokeRect(9, 9, 750, 194);
      c.textAlign = 'center';
      c.fillStyle = '#fff';
      c.font = 'bold 66px Arial';
      c.fillText(english, 384, 94, 705);
      c.font = '600 49px sans-serif';
      c.fillStyle = urban ? '#ffda72' : '#fff0a3';
      c.fillText(local, 384, 168, 695);
    });
    const group = new T.Group();
    const board = new T.Mesh(new T.BoxGeometry(4.5, 1.24, 0.08), new T.MeshBasicMaterial({ map }));
    board.position.y = 3.55;
    group.add(board);
    for (const dx of [-1.55, 1.55]) {
      const pole = new T.Mesh(new T.CylinderGeometry(0.05, 0.063, 3.12, 7), concrete);
      pole.position.set(dx, 1.55, 0);
      group.add(pole);
    }
    show(place(group, s, x, 0, x < 0 ? 0.23 : -0.23), s, s, 156);
  }
  // 共用道路的標線和曲面，配件依距離分批繪製並切換遠景模型。
  function build(segment: (group: T.Group, start: number, end: number) => void) {
    for (let s = -100; s < 2700; s += 100) {
      const g = new T.Group();
      if (cobbles && s >= 1600) road(g, cobbles, s, s + 100, -4.2, 4.2, 0, 0, 3.5, 2);
      else road(g, asphalt, s, s + 100, -4.2, 4.2, 0, 0, city ? 11 : 8);
      if (id !== 'taipei')
        for (let t = s; t < s + 100; t += 10) road(g, white, t, t + (urban ? 2.3 : 4), -0.069, 0.069, 0.009);
      segment(g, s, s + 100);
      mergeRoadSurfaces(g);
      show(g, s, s + 100);
    }
  }
  let last = -1000,
    wasLow = false;
  function update(s: number, camera: T.Camera, time: number, low: boolean) {
    sky(camera, time);
    if (last === Math.floor(s) && wasLow === low) return;
    last = Math.floor(s);
    wasLow = low;
    const ahead = city ? (low ? 400 : 510) : urban ? (low ? 270 : 360) : low ? 420 : 530;
    for (const item of parts)
      item.mesh.visible = item.end > s - 18 && item.start < s + Math.min(item.range, ahead);
    for (const draw of draws) draw.count = 0;
    for (const item of instances) {
      const gap = item.s - s;
      if (gap < -16 || gap > Math.min(item.range, ahead)) continue;
      const draw = gap < (low ? 24 : 39) ? item.near : item.far;
      draw.setMatrixAt(draw.count++, item.m);
    }
    for (const draw of draws) {
      draw.visible = draw.count !== 0;
      if (!draw.visible) continue;
      draw.instanceMatrix.clearUpdateRanges();
      draw.instanceMatrix.addUpdateRange(0, draw.count * 16);
      draw.instanceMatrix.needsUpdate = true;
    }
  }
  return {
    path,
    road,
    build,
    add,
    batch,
    variants,
    show,
    sign,
    update,
    white,
    stone,
    concrete,
    verge,
    sights: routes[id].sights,
  };
}
