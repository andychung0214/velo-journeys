import * as T from 'three';
import { scaleLandmark, skylineLandmark } from './landmark-scale';
import { arcCenter } from './ride';
import { scenery } from './scenery';
import { paint } from './course';
import { boulevardModels } from './boulevard-models';
import { createRaceProps } from './race-props';
import { randomSource } from './kyoto-atlas';
import { createFranceLandmarks } from './france-landmarks';
import { createTaipeiLandmarks } from './taipei-landmarks';

type City = 'france' | 'taipei';
const turn = Math.PI / 2;

function streetSigns() {
  const labels = [
    ['延 平 南 路', 'Yanping S. Rd.'],
    ['中 山 南 路', 'Zhongshan S. Rd.'],
    ['仁 愛 路', 'Ren’ai Rd.'],
    ['信 義 路', 'Xinyi Rd.'],
  ];
  const map = paint(768, 768, (c) => {
    c.fillStyle = '#116049';
    c.fillRect(0, 0, 768, 768);
    c.strokeStyle = '#fff';
    c.lineWidth = 6;
    c.fillStyle = '#fff';
    c.textAlign = 'center';
    labels.forEach(([name, en], i) => {
      const y = i * 192;
      c.strokeRect(5, y + 4, 758, 184);
      c.font = 'bold 81px sans-serif';
      c.fillText(name, 390, y + 93);
      c.font = 'bold 54px Arial';
      c.fillText(en, 390, y + 158);
      c.font = 'bold 86px Arial';
      c.fillText('↑', 72, y + 121);
    });
  });
  const material = new T.MeshBasicMaterial({ map });
  return (index: number) => {
    const geometry = new T.BoxGeometry(3.7, 0.91, 0.12);
    const uv = geometry.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - (index + 1 - uv.getY(i)) * 0.25);
    geometry.translate(-1.63, 4.06, 0.18);
    return new T.Mesh(geometry, material);
  };
}

function boulevard(scene: T.Group, manager: T.LoadingManager, id: City) {
  const france = id === 'france';
  const { road, build, show, batch, add, update, sign, white, stone, verge, path, sights } = scenery(
    scene,
    manager,
    id,
  );
  const { place } = path;
  const rng = randomSource(france ? 409 : 1086);
  const props = createRaceProps();
  const models = boulevardModels(manager, france);
  const blocks = [0, 1, 2].map(
    (i) =>
      [batch(models.building(i), true), batch(models.building(i, true))] as [T.InstancedMesh, T.InstancedMesh],
  );
  const trees: [T.InstancedMesh, T.InstancedMesh] = [batch(models.tree(), true), batch(models.tree(true))];
  const lamp = batch(france ? props.parisLamp() : props.taipeiLamp(), true);
  const planter = batch(props.planter(), true);
  const pathStone = new T.MeshLambertMaterial({ color: 0xb7afa1, side: T.DoubleSide });
  const masonry = france
    ? new T.MeshLambertMaterial({
        map: new T.TextureLoader(manager).load(new URL('cobblestone_floor_01.webp', document.baseURI).href),
        side: T.DoubleSide,
      })
    : null;
  if (masonry?.map) {
    masonry.map.wrapS = masonry.map.wrapT = T.RepeatWrapping;
    masonry.map.colorSpace = T.SRGBColorSpace;
    masonry.map.anisotropy = 4;
  }
  const red = new T.MeshLambertMaterial({ color: 0xb62726, side: T.DoubleSide });
  const gold = new T.MeshLambertMaterial({ color: 0xfac143 });

  const soft = paint(256, 256, (c) => {
    const grad = c.createRadialGradient(128, 128, 0, 128, 128, 127);
    grad.addColorStop(0, '#151621ab');
    grad.addColorStop(0.46, '#17182166');
    grad.addColorStop(1, '#15162100');
    c.fillStyle = grad;
    c.fillRect(0, 0, 256, 256);
  });
  const contact = batch(
    new T.Mesh(
      new T.PlaneGeometry(6.5, 5).rotateX(-turn),
      new T.MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false }),
    ),
  );
  // 在樹穴、街道物件下方保留接觸陰影，流暢模式也能看見。
  function tree(s: number, x: number, scale = 1, base = 0.165) {
    add(trees, s, x, base - 0.057, rng() * 0.89, scale, 272);
    add(contact, s, x, base + 0.016, 0, scale, 92, true);
  }
  const park = (s: number, side: number) =>
    france
      ? (side === 1 && s > 485 && s < 921) ||
        (side === -1 && s > 1135 && s < 1545) ||
        Math.abs(s - arcCenter) < 113
      : (side === -1 && s < 265) ||
        (side === 1 && s > 470 && s < 924) ||
        (side === -1 && s > 1075 && s < 1543) ||
        (side === 1 && s > 1750 && s < 2310);
  const banks = (s: number, side: number) => france && side === -1 && s < 500;
  const boardAt = france ? [120, 665, 1290, 2005] : [103, 646, 1295, 2030];
  const legends = france
    ? ['Tour Eiffel', 'Musée du Louvre', 'Place de la Concorde', 'Arc de Triomphe']
    : ['North Gate', 'C.K.S. Memorial Hall', 'Sun Yat-sen Memorial', 'Taipei 101'];
  const boardSide = [1, -1, 1, -1];
  for (const [i, s] of boardAt.entries()) sign(s, legends[i], sights[i].name, boardSide[i] * 6.1);
  function clear(s: number, side: number, bound = 4) {
    return boardAt.every((d, i) => boardSide[i] !== side || Math.abs(d - s) > bound);
  }

  build((g, a, b) => {
    const finishStraight = france && a >= 1600;
    for (const side of [-1, 1]) {
      const edge = side * 4.2;
      const bank = banks(a, side);
      const width = bank ? 9.5 : 14;
      road(g, france ? pathStone : red, a, b, edge, edge, 0, 0.165);
      road(g, stone, a, b, side < 0 ? -width : edge, side < 0 ? edge : width, 0.165, 0.165, 4, 2.3);
      if (!france) {
        road(g, red, a, b, side * 4.23 - 0.073, side * 4.23 + 0.073, 0.175);
        road(g, gold, a, b, side * 0.116 - 0.051, side * 0.116 + 0.051, 0.009);
      }
      if (!finishStraight) road(g, white, a, b, side * 3.86 - 0.064, side * 3.86 + 0.064, 0.009);
      if (bank && masonry) {
        road(g, masonry, a, b, -9.5, -9.5, -15, 0.166, 3, 5);
        road(g, pathStone, a, b, -9.45, -8.86, 0.98);
        road(g, masonry, a, b, -8.89, -8.89, 0.15, 0.98, 2.5, 0.33);
        road(g, pathStone, a, b, -9.42, -9.42, 0.15, 0.98);

        road(g, masonry, a, b, -51, -51, -12, 0.16, 3.5, 4);
        road(g, verge, a, b, -292, -51, 0.16, 0.16, 9, 24);
      } else {
        const lawn =
          park(a + 50, side) &&
          !(
            france &&
            (Math.abs(a + 50 - arcCenter) < 125 ||
              (side === 1 && a >= 600 && a <= 800) ||
              (side === -1 && a >= 1200 && a <= 1400))
          ) &&
          !(!france && side === 1 && a >= 2000);
        const extent = france ? 136 : 211;
        road(
          g,
          lawn ? verge : stone,
          a,
          b,
          side < 0 ? -extent : 14,
          side < 0 ? -14 : extent,
          0.14,
          0.14,
          lawn ? 9 : 5,
          lawn ? 18 : 31,
        );
      }
    }
    if (!france && [2, 5, 9, 12, 15, 17, 22].includes(a / 100)) {
      for (let k = 0; k < 10; k++) road(g, white, a + 57, a + 61, k * 0.84 - 4.03, k * 0.84 - 3.57, 0.017);
      road(g, white, a + 55.2, a + 55.56, 0.27, 4.12, 0.016);
      road(g, white, a + 62.6, a + 62.96, -4.12, -0.27, 0.016);
    }
  });

  // 沿曲線隨機錯落街屋。面向廣場的一排後退，避免遮住地標。
  for (let i = -5; i < 168; i++) {
    const s = i * 16;
    for (const side of [-1, 1]) {
      const bank = banks(s, side);
      const open = park(s, side) || bank;
      const downtown = !france && s > 1650;
      const which = france ? Math.floor(rng() * 3) : downtown || rng() > 0.83 ? 2 : Math.floor(rng() * 2);
      const highrise = !france && which === 2;
      const x =
        side *
        (bank
          ? 124
          : open
            ? !france && ((s > 500 && s < 950) || (s > 1090 && s < 1550))
              ? 158
              : 111
            : 12.5 + rng() * 1.4);
      const scale = france ? (open ? 1.52 : 1) : highrise ? 0.86 + rng() * 0.29 : 1;
      const towerSite = france ? bank && s > 225 : side === 1 && s > 2000 && s < 2390;
      if (!towerSite && (!open || i % 2 === 0 || bank)) {
        const m = add(blocks[which], s, x, -0.03, -side * turn, scale, open ? 375 : 302);
        const height =
          (highrise ? 0.68 + rng() * 0.69 : 0.91 + rng() * 0.19) *
          (side > 0 && !france && s > 1230 && s < 1550 ? 0.67 : 1);
        m.scale(new T.Vector3(open && !highrise ? 1.32 : 1, height, 1));
      }
      if (!france && i % 3 === 0 && !open && !towerSite && !(side > 0 && s > 1220 && s < 1540)) {
        add(blocks[2], s, side * (43 + rng() * 26), -2, -turn * side, 1 + rng() * 0.55, 331);
      }
      if (clear(s, side, 11) && Math.abs(s - (france ? arcCenter : -500)) > 25) {
        if (!open || (bank && s > 275) || s > 2280)
          tree(s, side * (france && s > 1600 ? 9 : 7.94), 0.82 + rng() * 0.37);
        if (i % 2 === 0 && !open) add(planter, s + 4, side * 7, 0.169, -side * turn, 1, 82, true);
      }
      const p = s + 7;
      if (
        (i % 2 === 0 || (france && s > 1660)) &&
        clear(p, side) &&
        (!open || (bank && i % 4 === 0)) &&
        Math.abs(p - (france ? arcCenter : -500)) > 24
      )
        add(lamp, p, side * 5.22, 0.168, -side * turn, 1, 163);
    }
  }

  if (france) {
    const [tower, louvre, obelisk, arc] = createFranceLandmarks(manager);
    scaleLandmark(tower, 330, 125);
    skylineLandmark(tower);
    show(place(tower, 411, -159, 0.23, 0.49), 0, 521);
    const foundation = new T.Mesh(new T.BoxGeometry(149, 8, 149), pathStone);
    foundation.position.copy(tower.position);
    foundation.rotation.copy(tower.rotation);
    foundation.position.y -= 4;
    show(foundation, 0, 525);
    // 配合玻璃金字塔實際基座邊長，讓庭院入口斜對來車方向。
    louvre.scale.setScalar(34 / 31.7);
    show(place(louvre, 793, 42, 0.18, -1.04), 696, 904);
    scaleLandmark(obelisk, 23);
    show(place(obelisk, 1410, -29, 0.22, 0.97), 1357, 1464);
    scaleLandmark(arc, 49.54, 44.82);
    show(place(arc, arcCenter), arcCenter - 10, arcCenter + 10);
    for (let s = 1250; s <= 1525; s += 18) add(blocks[s % 3], s, -79, 0.08, turn, 1.19, 267);
    const kiosk = batch(props.kiosk(), true);
    const barrier = batch(props.barrier());
    const flag = batch(models.tricolor());
    const flagstaff = batch(
      new T.Mesh(new T.CylinderGeometry(0.037, 0.059, 4.87, 8), new T.MeshLambertMaterial({ color: 0x374248 })),
    );
    const fans = batch(models.spectators());
    for (const s of [54, 209, 448, 587, 879, 1050, 1261, 1480]) {
      const side = park(s, 1) ? -1 : 1;
      add(kiosk, s, side * 9.5, 0.18, -side * turn, 1, 177);
      add(contact, s, side * 9.5, 0.184, 0, 1, 80, true);
    }
    for (const s of [178, 282, 340, 397]) tree(s, -59, 1.24);
    for (let s = 0; s < 490; s += 19) if (s < 120 || s > 254) tree(s, -59, 0.83 + rng() * 0.58);
    for (let s = 945; s < 1220; s += 17) tree(s, -19, 1.06);
    for (const side of [-1, 1]) {
      for (let s = 1550; s < 2510; s += 3) {
        if (Math.abs(s - arcCenter) < 17) continue;
        add(barrier, s, side * 4.75, 0.173, -side * turn, 1, 143, true);
      }
      for (let s = 1550; s < 2470; s += 8) {
        if (Math.abs(s - arcCenter) < 30 || !clear(s, side, 8)) continue;
        if (s % 16 === 14 && Math.abs(s - arcCenter) > 105) {
          add(flagstaff, s + 1, side * 5.12, 2.604, 0, 1, 209);
          add(flag, s + 1, side * 5.12, 0.17, side === 1 ? 0.39 : -0.39, 1, 209);
        }
        if (rng() < 0.26 || s < 1680) continue;
        add(
          fans,
          s + 1.8,
          side * (5.96 + rng() * 0.66),
          0.143,
          -side * (turn - 0.25),
          0.93 + rng() * 0.15,
          148,
          true,
        );
      }
    }
  } else {
    const [gate, memorial, hall, tower] = createTaipeiLandmarks(manager);
    scaleLandmark(gate, 14.6);
    scaleLandmark(memorial, 70);
    scaleLandmark(hall, 30.4, 100);
    scaleLandmark(tower, 508);
    skylineLandmark(tower);
    show(place(gate, 196, -18, 0.22, 0.8), 0, 245);
    show(place(memorial, 744, 39, 0.19, -1.06), 652, 896);
    show(place(hall, 1410, -37, 0.19, 1.15), 1280, 1540);
    show(place(tower, 2212, 71, 0.19, -1.18), 458, 2440);
    const plaza = new T.Mesh(new T.BoxGeometry(265, 24, 199), stone);
    plaza.rotation.copy(tower.rotation);
    plaza.position.copy(tower.position);
    plaza.translateX(66);
    plaza.translateZ(-92);
    plaza.translateY(-12.02);
    show(plaza, 1960, 2440);
    for (let s = 1810; s <= 2480; s += 34) add(blocks[2], s, 275, -6, -turn, 1.1 + rng() * 0.61, 394);
    const scooter = batch(props.scooter(), true);
    const stop = batch(props.busStop(), true);
    const signal = batch(props.signal(), true);
    const streets = streetSigns();
    const names = [0, 1, 2, 3].map((i) => batch(streets(i)));
    for (const s of [257, 557, 957, 1257, 1557, 1757, 2257]) {
      add(signal, s, -5.05, 0.17, 0.02, 1, 165);
      add(signal, s + 6, 5.05, 0.17, -0.24, 1, 171);
      add(names[s < 440 ? 0 : s < 1060 ? 1 : s < 1680 ? 2 : 3], s + 6, 5.05, 0.17, -0.24, 1, 145);
    }
    for (const s of [45, 375, 710, 1035, 1401, 1671, 1863, 2329]) {
      const side = park(s, 1) ? -1 : 1;
      add(stop, s, side * 9.94, 0.18, -side * turn, 1, 145);
      for (let i = 0; i < 5; i++) {
        const t = s + 6 + i * 1.2;
        if (!clear(t, side)) continue;
        add(scooter, t, side * (5.91 + rng() * 0.27), 0.17, side * (turn + 0.14 + rng() * 0.16), 1, 99, true);
        add(contact, t, side * 5.87, 0.182, 0, 0.38, 76, true);
      }
    }
    for (let s = 18; s < 2460; s += 14) {
      for (const side of [-1, 1]) {
        if (!park(s, side)) continue;
        if ((s < 250 && s > 105) || (s > 589 && s < 880) || (s > 1200 && s < 1490) || (s > 1980 && s < 2270))
          continue;
        tree(s, side * 16.5, 0.75 + rng() * 0.45);
      }
    }
  }
  return update;
}

export const franceCourse = (scene: T.Group, manager: T.LoadingManager) => boulevard(scene, manager, 'france');
export const taipeiCourse = (scene: T.Group, manager: T.LoadingManager) => boulevard(scene, manager, 'taipei');
