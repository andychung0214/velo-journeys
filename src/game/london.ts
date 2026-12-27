import * as T from 'three';
import { scaleLandmark } from './landmark-scale';
import { scenery } from './scenery';
import { towerBridgeStart, towerBridgeEnd } from './ride';
import { createLondonLandmarks } from './london-landmarks';
import { createLondonProps } from './london-props';
import { paint } from './course';
import { randomSource } from './kyoto-atlas';

function skyline() {
  const rng = randomSource(728);
  const map = paint(256, 512, (c) => {
    c.fillStyle = '#505965';
    c.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 16; j++) {
        c.fillStyle = rng() > 0.92 ? '#fbdab0' : rng() > 0.4 ? '#8096a5' : '#9ca9af';
        c.fillRect(i * 32 + 1, j * 32, 30, 26);
        c.fillStyle = '#c8d1d2';
        c.fillRect(i * 32, j * 32 + 1, 1, 31);
      }
  });
  const geo = new T.BoxGeometry(20, 52, 18);
  geo.translate(0, 26, 0);
  return new T.Mesh(geo, new T.MeshLambertMaterial({ map }));
}

export function londonCourse(scene: T.Group, manager: T.LoadingManager) {
  const { path, road, build, add, batch, variants, show, sign, update, white, stone, concrete, verge, sights } =
    scenery(scene, manager, 'london');
  const { place } = path;
  const { tree, house, phone, postbox, lamp, bus, cab } = createLondonProps();
  const trees = variants(tree),
    terraces = variants(house, 5),
    lampPost = batch(lamp(), true);
  const booth = batch(phone(), true),
    mail = batch(postbox(), true),
    doubleDecker = batch(bus(), true),
    blackCab = batch(cab(), true);
  const glass = batch(skyline());
  const rng = randomSource(125);
  const { westminster, wheel, spin, dome, bridge } = createLondonLandmarks();
  scaleLandmark(westminster, 96.3);
  // 輪圈半徑、座艙和轉軸同步等比放大，保留原有的轉速。
  wheel.scale.setScalar(135 / (36.534 + 32.526 + 1));
  scaleLandmark(dome, 111);
  show(place(westminster, 204, 32, 0.26, -0.66), 0, 280);
  show(place(wheel, 834, 99, 0, -0.94), 728, 953);
  wheel.position.y = 3.4;
  show(place(dome, 1370, 55, 0.17, -1.12), 1280, 1520);
  show(place(bridge, towerBridgeStart), towerBridgeStart, towerBridgeEnd);
  const iron = new T.MeshLambertMaterial({ color: 0x243737, side: T.DoubleSide });
  const ochre = new T.MeshLambertMaterial({ color: 0xf2cb60 });
  const post = batch(new T.Mesh(new T.CylinderGeometry(0.045, 0.068, 1.05, 6), iron));
  const bollard = batch(new T.Mesh(new T.CylinderGeometry(0.081, 0.111, 0.91, 8), iron), true);
  const apron = new T.Mesh(new T.BoxGeometry(132, 7, 61), stone);
  apron.position.copy(westminster.position);
  apron.rotation.copy(westminster.rotation);
  apron.translateX(52);
  apron.translateZ(-22);
  apron.translateY(-3.51);
  show(apron, 0, 257);
  const quay = new T.Mesh(new T.BoxGeometry(128, 6, 48), concrete);
  quay.position.copy(wheel.position);
  quay.rotation.copy(wheel.rotation);
  quay.translateY(-3.01);
  quay.translateZ(-14);
  show(quay, 755, 888);
  const opposite = new T.Mesh(new T.BoxGeometry(104, 7, 740), stone);
  opposite.rotation.y = 0.06;
  opposite.position.copy(path.point(714, 169));
  opposite.position.y = -0.57;
  show(opposite, 354, 1050);

  build((g, start, end) => {
    const crossing = start >= towerBridgeStart && end <= towerBridgeEnd;
    const riverbank = start >= 400 && end <= 1000;
    const plaza = start < 300 || (start >= 1200 && start < 1500);
    for (const side of [-1, 1]) {
      for (const x of [3.83, 4.01]) road(g, ochre, start, end, side * x - 0.04, side * x + 0.04, 0.009);
      if (crossing) continue;
      const bank = side === 1 && riverbank;
      const park = side === 1 && plaza;
      const kerb = 4.2 * side;
      road(g, concrete, start, end, kerb, kerb, 0, 0.175);
      road(g, stone, start, end, side < 0 ? -12 : 4.2, side < 0 ? -4.2 : bank ? 8.2 : 12, 0.175, 0.175, 5, 1.6);
      if (bank) {
        road(g, concrete, start, end, 8.2, 8.2, -12, 0.174);
        for (const h of [0.35, 0.8, 1.14]) {
          road(g, iron, start, end, 7.72, 7.72, h, h + 0.055);
          road(g, iron, start, end, 7.67, 7.76, h + 0.055);
        }
        for (let s = start; s < end; s += 2) add(post, s, 7.72, 0.68);
      } else {
        const outer = side === 1 ? 106 : -106;
        road(
          g,
          park && start < 300 ? verge : stone,
          start,
          end,
          Math.min(outer, 12 * side),
          Math.max(outer, 12 * side),
          0.148,
          0.148,
          8,
          12,
        );
        if (park) for (let s = start; s < end; s += 4) add(bollard, s, 6.25, 0.62);
      }
    }
    if (!crossing) {
      for (const edge of [towerBridgeStart, towerBridgeEnd]) {
        if (start !== edge && end !== edge) continue;
        const wall = new T.Mesh(new T.BoxGeometry(230, 12, 0.55), stone);
        g.add(place(wall, edge, 0, -5.86));
      }
    }
    if ([0, 300, 1000, 1500, 1900, 2300].includes(start)) {
      for (let i = 0; i < 11; i++)
        road(g, white, start + 42, start + 46, -3.96 + i * 0.73, -3.61 + i * 0.73, 0.013);
      road(g, white, start + 39, start + 39.22, -4.1, 0, 0.012);
    }
  });

  // 住宅、路燈和車輛設在路肩以外，讓賽道兩側維持相同的可操作範圍。
  const busStops = [30, 108, 265, 366, 485, 633, 790, 951, 1090, 1278, 1476, 1613, 1776, 1890, 2284, 2380];
  const directions = [128, 694, 1320, 1960];
  for (let block = -6; block < 224; block++) {
    const s = block * 12 + 6;
    if (s > 1998 && s < 2204) continue;
    const river = s >= 400 && s < 1000;
    const open = (s > 32 && s < 270) || (s > 1180 && s < 1505) || river;
    const clearLeft =
      busStops.every((stop) => Math.abs(stop - s) > 9) && directions.every((board) => Math.abs(board - s) > 4);
    const cabStop = block % 9 === 4 && !open && s < 1990;
    const idx = Math.floor(rng() * terraces.length);
    add(terraces[idx], s, -9.9, 0.05, Math.PI / 2, 1.012);
    if (!open) add(terraces[(idx + 1) % 5], s, 9.8, 0.05, -Math.PI / 2, 1.01);
    if (s > 1160 && s < 1510) add(terraces[idx], s, 202, -6, -Math.PI / 2, 1.5, 290);
    if (s > 30 && s < 160) add(terraces[idx], s, 152, -5, -Math.PI / 2, 1.48, 280);
    if (s === 1986 || s === 2214) {
      for (const side of [-1, 1]) {
        for (let x = 30; x < 106; x += 18) {
          const facade = terraces[Math.floor(rng() * terraces.length)];
          add(facade, s + side * rng() * 2, side * x, 0, s < 2000 ? Math.PI : 0, 1.52, 305);
        }
      }
    }
    if (block % 2 === 0) {
      if (clearLeft) add(lampPost, s, -5.05, 0.18);
      if (!cabStop && (!open || block % 4 === 0)) add(lampPost, s + 3, 5.1, 0.18, Math.PI);
    } else {
      if (clearLeft && block % 5 !== 1)
        add(trees[Math.abs(block) % 3], s, -6.8, 0.17, 0, 0.84 + rng() * 0.24, 188);
      if (!open && !cabStop) add(trees[Math.abs(block) % 3], s + 3, 6.6, 0.17, 0.72, 0.89 + rng() * 0.28, 188);
    }
    if (clearLeft && block % 10 === 0) add(booth, s + 3, -7.2, 0.175, 1.06);
    if (clearLeft && block % 6 === 2) add(mail, s - 2, -5.4, 0.175);
    if (cabStop) add(blackCab, s, 6.19, 0.19, 0.015, 1, 149, true);
    if (block % 3 === 0 && river) {
      const building = place(new T.Object3D(), s, 183, 0, -1.57);
      building.position.y = 2.9;
      add(terraces[idx], s, 183, 0, -1.57, 2.9, 314).setPosition(building.position);
    }
  }
  for (const [i, s] of busStops.entries())
    add(doubleDecker, s, -6.73, 0.18, i % 3 === 0 ? Math.PI : 0, 1, 188, true);
  for (let s = 65; s < 2700; s += 29) {
    if (s > 1960 && s < 2250) continue;
    if (s < 380 || s > 970) add(glass, s, -65, -10, 0, 0.46 + rng() * 0.69, 315);
    if (s > 430 && s < 980) add(glass, s, 190, -15, -0.5, 0.62 + rng() * 0.66, 352);
    if ((s > 1580 && s < 1970) || s > 2250) add(glass, s, 63, -8, 0, 0.71 + rng() * 0.87, 310);
  }
  for (let s = 43; s < 260; s += 16) {
    if (s < 85 || s > 210) add(trees[s % 3], s, 11, 0.15, rng() * 3, 0.68 + rng() * 0.35, 194);
  }
  for (let s = 1215; s < 1480; s += 18) {
    if (s < 1240 || s > 1460) add(trees[Math.floor(rng() * 3)], s, 14, 0.15, rng() * 3, 0.88, 202);
  }
  for (const [i, english] of ['Big Ben', 'London Eye', 'St Paul’s Cathedral', 'Tower Bridge'].entries()) {
    sign(directions[i], english, sights[i].name);
  }
  return (s: number, camera: T.Camera, time: number, low: boolean) => {
    update(s, camera, time, low);
    if (wheel.visible) spin(time);
  };
}
