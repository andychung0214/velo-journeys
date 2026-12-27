const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const ts = require('typescript');

// 道路座標與騎乘模型共用同一份路線，讓每個案例能控制瀏覽器的儲存空間。
const storage = { getItem: jest.fn(), setItem: jest.fn() };
function loadModule(path, dependencies = {}) {
  const filename = require.resolve(path);
  const compiled = ts.transpileModule(readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  runInNewContext(
    compiled.outputText,
    {
      exports,
      localStorage: storage,
      require: (id) => dependencies[id],
    },
    { filename },
  );
  return exports;
}
const model = loadModule('../src/game/ride.ts');

describe('地標的公尺比例', () => {
  // 提供已量測的模型邊界，校驗套用至 Three.js 物件的三軸倍率。
  class Box3 {
    setFromObject(model) {
      return model.bounds;
    }
  }
  const { scaleLandmark } = loadModule('../src/game/landmark-scale.ts', { three: { Box3 } });
  const landmark = () => ({
    bounds: { min: { x: -3, y: -2 }, max: { x: 5, y: 10 } },
    scale: { set: jest.fn() },
  });

  test('以地面到塔尖計算高度，排除地底基礎並維持原始比例', () => {
    const tower = landmark();
    expect(scaleLandmark(tower, 508)).toBe(tower);
    expect(tower.scale.set).toHaveBeenCalledWith(50.8, 50.8, 50.8);
  });

  test('獨立校正已知面寬時，保持底面的長寬比例', () => {
    const arch = landmark();
    scaleLandmark(arch, 49.54, 44.82);
    expect(arch.scale.set).toHaveBeenCalledWith(44.82 / 8, 49.54 / 10, 44.82 / 8);
  });
});

// 僅模擬道路取樣用的向量運算，曲線、坡度與橫向偏移皆取自遊戲的 road.ts。
class Vector3 {
  constructor(x = 0, y = 0, z = 0) {
    Object.assign(this, { x, y, z });
  }
  copy(v) {
    return Object.assign(this, v);
  }
  add(v) {
    this.x += v.x;
    this.y += v.y;
    this.z += v.z;
    return this;
  }
  lerpVectors(a, b, t) {
    this.x = a.x + (b.x - a.x) * t;
    this.y = a.y + (b.y - a.y) * t;
    this.z = a.z + (b.z - a.z) * t;
    return this;
  }
}
const { paths } = loadModule('../src/game/road.ts', { './ride': model, three: { Vector3 } });
const { Ride, slots, equip, newProfile, restore, save, clock, sights, distance, routes, profileKey } = model;
const neutral = { pedal: false, sprint: false, brake: false, steer: 0 };
const sprint = { ...neutral, sprint: true };
const dt = 1 / 60;

function emptyRoad(onEvent = () => {}, route = 'kyoto') {
  const ride = new Ride(newProfile(route), onEvent);
  ride.rivals = [];
  ride.items = [];
  return ride;
}

const journeys = [
  {
    id: 'kyoto',
    name: '京都',
    climb: 34,
    heights: [
      [0, 48],
      [1200, 58],
      [2400, 48],
    ],
    ascent: 216,
    descent: 600,
    best: 'best',
    stamps: 'stamps',
    count: 'kyotoRides',
    landmarks: ['八坂塔', '鴨川', '金閣寺', '伏見稻荷大社'],
  },
  {
    id: 'okinawa',
    name: '沖繩',
    climb: 42,
    heights: [
      [0, 17.292],
      [195, 30],
      [490, 12],
      [1100, 26],
      [1390, 7],
      [1800, 7],
      [2090, 13],
      [2370, 7],
    ],
    ascent: 55,
    descent: 342,
    best: 'okinawaBest',
    stamps: 'okinawaStamps',
    count: 'okinawaRides',
    landmarks: ['首里城', '殘波岬燈塔', '萬座毛', '古宇利大橋'],
  },
  {
    id: 'london',
    name: '倫敦',
    climb: 25,
    heights: [
      [0, 7],
      [430, 5],
      [1210, 16],
      [1395, 16],
      [1660, 6],
      [2000, 8],
      [2200, 8],
      [2400, 12],
    ],
    ascent: 1105,
    descent: 1520,
    best: 'londonBest',
    stamps: 'londonStamps',
    count: 'londonRides',
    landmarks: ['大笨鐘', '倫敦眼', '聖保羅大教堂', '倫敦塔橋'],
  },
  {
    id: 'iceland',
    name: '冰島',
    climb: 57,
    heights: [
      [0, 14],
      [190, 26],
      [592, 32],
      [813, 13],
      [1190, 5],
      [1470, 4],
      [1650, 14],
      [2400, 11.168],
    ],
    ascent: 460,
    descent: 690,
    best: 'icelandBest',
    stamps: 'icelandStamps',
    count: 'icelandRides',
    landmarks: ['哈爾格林姆教堂', '斯科加瀑布', '雷尼斯黑沙灘', '教堂山'],
  },
  {
    id: 'france',
    name: '法國',
    climb: 35,
    heights: [
      [0, 32],
      [225, 34],
      [412, 30],
      [612, 39],
      [855, 39],
      [1060, 32],
      [1290, 37],
      [1475, 37],
      [1635, 34],
      [2010, 53],
      [2200, 53],
      [2400, 49],
    ],
    ascent: 1810,
    descent: 957,
    best: 'franceBest',
    stamps: 'franceStamps',
    count: 'franceRides',
    landmarks: ['艾菲爾鐵塔', '羅浮宮', '協和廣場', '凱旋門'],
  },
  {
    id: 'taipei',
    name: '台北',
    climb: 33,
    heights: [
      [0, 8],
      [215, 11],
      [450, 8],
      [660, 17],
      [870, 17],
      [1070, 10],
      [1270, 15],
      [1510, 15],
      [1690, 11],
      [1920, 23],
      [2110, 16],
      [2260, 16],
      [2400, 20],
    ],
    ascent: 1805,
    descent: 2015,
    best: 'taipeiBest',
    stamps: 'taipeiStamps',
    count: 'taipeiRides',
    landmarks: ['北門', '中正紀念堂', '國父紀念館', '台北101'],
  },
];

describe.each(journeys)('$name 的海拔、坡度與抽車功率', ({ id, heights, climb, ascent, descent }) => {
  test('海拔符合沿線高度，坡度與路面高度變化一致，累積爬升只計上坡', () => {
    const r = emptyRoad(undefined, id);
    for (const [meters, altitude] of heights) {
      r.s = meters;
      expect(r.altitude).toBeCloseTo(altitude, 3);
      expect(paths[id].point(meters).y + r.route.datum).toBeCloseTo(r.altitude, 5);
    }
    r.s = 0;
    let last = r.altitude;
    let total = 0;
    let largestError = 0;
    for (let meter = 1; meter <= distance; meter++) {
      r.s = meter - 0.5;
      const slope = r.slope;
      r.s = meter;
      const rise = r.altitude - last;
      largestError = Math.max(largestError, Math.abs(slope - rise));
      total += Math.max(rise, 0);
      last = r.altitude;
    }
    expect(largestError).toBeLessThan(0.00001);
    expect(Math.round(total)).toBe(climb);
    expect(r.route.climb).toBe(climb);
    r.s = ascent;
    expect(r.slope).toBeGreaterThan(0.05);
    r.s = descent;
    expect(r.slope).toBeLessThan(-0.05);
  });

  test('相同初速爬坡 40 公尺，抽車比坐姿更快且實際多消耗體力', () => {
    function rideHill(stand) {
      const r = emptyRoad(undefined, id);
      r.s = ascent;
      r.speed = 6;
      const keys = { ...neutral, pedal: true, stand };
      for (let i = 0; i < 60 * 15 && r.s < ascent + 40; i++) r.advance(dt, keys);
      expect(r.s).toBeGreaterThanOrEqual(ascent + 40);
      expect(r.sprinting).toBe(false);
      return r;
    }
    const seated = rideHill(false);
    const standing = rideHill(true);
    expect(seated.power).toBe(310);
    expect(standing.power).toBeGreaterThan(seated.power);
    expect(standing.elapsed).toBeLessThan(seated.elapsed);
    expect(standing.speed).toBeGreaterThan(seated.speed);
    expect(standing.standingWatts).toBe(standing.power - 310);
    expect(standing.techniqueInfo).toBe('+' + standing.standingWatts + ' W');
    expect(standing.stamina).toBeLessThan(seated.stamina);
  });

  test('抽車的額外功率隨正坡度增加，低趴滑行與煞車不輸出功率', () => {
    const uphill = emptyRoad(undefined, id);
    const downhill = emptyRoad(undefined, id);
    uphill.s = ascent;
    downhill.s = descent;
    for (const r of [uphill, downhill]) {
      r.speed = 7;
      for (let i = 0; i < 30; i++) r.advance(dt, { ...neutral, stand: true });
      expect(r.technique).toBe('抽車');
      expect(r.power).toBeGreaterThan(310);
    }
    expect(uphill.power).toBeGreaterThan(downhill.power);
    uphill.advance(dt, { ...neutral, stand: true, brake: true });
    downhill.advance(dt, { ...neutral, tuck: true });
    expect(uphill.power).toBe(0);
    expect(downhill.power).toBe(0);
  });
});

test('凱旋門前後 2010 至 2200 公尺路段筆直且海拔維持 53 公尺', () => {
  const route = routes.france;
  const { point } = paths.france;
  const center = route.sights.find((s) => s.name === '凱旋門').at;
  const axis = route.heading(center);
  const origin = point(center);
  expect(center).toBe(2145);
  for (let s = 2010; s <= 2200; s++) {
    expect(route.heading(s)).toBeCloseTo(axis, 7);
    // 坡度由前後半公尺的高度差估算，兩端取樣可能落在引道上。
    expect(Math.abs(route.grade(s))).toBeLessThan(0.0002);
    const pos = point(s);
    expect(pos.y).toBe(53);
    expect(pos.x - origin.x).toBeCloseTo((s - center) * Math.sin(axis), 6);
    expect(pos.z - origin.z).toBeCloseTo((center - s) * Math.cos(axis), 6);
  }
});

describe('倫敦塔橋路面', () => {
  const { towerBridgeStart: start, towerBridgeEnd: end } = model;
  const { point } = paths.london;

  test('塔橋地標位於兩百公尺橋面內，車道中央及兩側皆為筆直平路', () => {
    expect(end - start).toBe(200);
    const bridge = routes.london.sights.find((s) => s.name === '倫敦塔橋');
    expect(bridge.at).toBeGreaterThan(start);
    expect(bridge.at).toBeLessThan(end);
    const r = emptyRoad(undefined, 'london');
    const origin = point(start);
    for (let s = start; s <= end; s += 2) {
      r.s = s;
      expect(r.section).toBe('塔橋');
      expect(r.altitude).toBe(8);
      expect(r.slope).toBe(0);
      expect(r.route.heading(s)).toBe(0);
      for (const lane of [-3.35, 0, 3.35]) {
        const p = point(s, lane);
        expect(p.y).toBe(8);
        expect(p.x - origin.x).toBeCloseTo(lane, 7);
        expect(origin.z - p.z).toBeCloseTo(s - start, 7);
      }
    }
  });

  test('橋頭與引道交界的標高及方向連續，路面座標不會跳動', () => {
    const { elevation, heading, grade } = routes.london;
    for (const join of [1930, 1970, start, end, 2230]) {
      const a = join - 0.001;
      const b = join + 0.001;
      expect(elevation(a)).toBeCloseTo(elevation(b), 3);
      expect(heading(a)).toBeCloseTo(heading(b), 5);
      expect(grade(a)).toBeCloseTo(grade(b), 4);
      const from = point(a);
      const to = point(b);
      expect(Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z)).toBeCloseTo(b - a, 6);
    }
  });
});

describe('操控與騎乘物理', () => {
  test('手動模式放開踏板後滑行，煞車優先於踩踏與衝刺', () => {
    const r = emptyRoad();
    r.p.auto = false;
    r.speed = 9;
    r.advance(dt, neutral);
    expect(r.speed).toBeLessThan(9);
    expect(r.wheel).toBeGreaterThan(0);
    expect(r.crank).toBe(0);
    for (let i = 0; i < 120; i++) r.advance(dt, { ...sprint, brake: true, pedal: true });
    expect(r.speed).toBe(0);
    expect(r.sprinting).toBe(false);
    expect(r.pedaling).toBe(false);
  });

  test('耗盡體力後必須放開衝刺才能再加速，恢復上限是 100', () => {
    const r = emptyRoad();
    r.stamina = 0.1;
    r.advance(dt, sprint);
    expect(r.stamina).toBe(0);
    expect(r.exhausted).toBe(true);
    for (let i = 0; i < 240; i++) r.advance(dt, sprint);
    expect(r.stamina).toBeGreaterThan(12);
    expect(r.sprinting).toBe(false);
    r.advance(dt, neutral);
    r.advance(dt, sprint);
    expect(r.sprinting).toBe(true);
    r.stamina = 99.99;
    r.advance(dt, neutral);
    expect(r.stamina).toBe(100);
  });

  test('極端速度會修正到上限，持續轉向不會離開道路', () => {
    const r = emptyRoad();
    r.speed = 26;
    r.advance(dt, sprint);
    expect(r.speed).toBe(23);
    expect(r.kph).toBeCloseTo(82.8);
    for (const direction of [1, -1]) {
      for (let i = 0; i < 150; i++) r.advance(dt, { ...neutral, steer: direction });
      expect(r.x).toBeCloseTo(direction * 3.35);
      expect(r.vx).toBe(0);
    }
  });

  test('跟在前車後方可降低風阻，並排、太遠與偏離車道都無效', () => {
    function behind(gap, x) {
      const r = emptyRoad();
      r.speed = 12;
      r.rivals = [{ s: gap, x, speed: 8 }];
      r.advance(dt, neutral);
      return r;
    }
    const drafting = behind(6, 0);
    expect(drafting.draft).toBe(true);
    for (const r of [behind(0, 0), behind(14, 0), behind(6, 1.8)]) {
      expect(r.draft).toBe(false);
      expect(r.speed).toBeLessThan(drafting.speed);
    }
  });

  test('一次撞到相鄰路錐只扣速一次，擦身而過不中斷連擊', () => {
    const events = jest.fn();
    const clearEvents = jest.fn();
    const r = emptyRoad(events);
    const clear = emptyRoad(clearEvents);
    r.speed = clear.speed = 10;
    r.chain = clear.chain = 4;
    r.items = [-0.29, 0.29, 0.87].map((x) => ({ type: 'cone', x, s: 0.1, taken: false }));
    clear.items = r.items;
    clear.x = -2;
    r.advance(dt, neutral);
    clear.advance(dt, neutral);
    expect(r.speed).toBeCloseTo(clear.speed * 0.52);
    expect(events.mock.calls).toEqual([['hit']]);
    expect(r.chain).toBe(0);
    expect(clear.chain).toBe(4);
    expect(clearEvents).not.toHaveBeenCalled();
  });
});

describe('騎乘技巧與動作切換', () => {
  function rolling(speed = 9, onEvent) {
    const r = emptyRoad(onEvent);
    r.speed = speed;
    return r;
  }

  function hold(r, frames, input = {}) {
    const keys = { ...neutral, ...input };
    for (let i = 0; i < frames; i++) r.advance(dt, keys);
  }

  test.each([-1, 1])('甩尾方向跟隨轉向 %i，消耗車速，鬆開後恢復抓地力', (steer) => {
    const r = rolling();
    const turning = rolling();
    hold(r, 24, { drift: true, steer });
    hold(turning, 24, { steer });
    expect(r.slide * steer).toBeGreaterThan(0);
    expect(r.x * steer).toBeGreaterThan(0);
    expect(r.speed).toBeLessThan(turning.speed);
    expect(r.rearWheel).toBeLessThan(r.wheel);
    expect(turning.rearWheel).toBe(turning.wheel);
    const peak = Math.abs(r.slide);
    hold(r, 21);
    expect(Math.abs(r.slide)).toBeLessThan(peak * 0.25);
  });

  test('低於時速 12 公里不能甩尾，單按甩尾向路中央滑移，普通轉向左右傾車', () => {
    const slow = rolling(11.9 / 3.6);
    const straight = rolling();
    hold(slow, 1, { drift: true, steer: 1 });
    straight.x = 1;
    hold(straight, 12, { drift: true });
    expect(slow.slide).toBe(0);
    expect(straight.slide).toBeLessThan(0);
    expect(straight.x).toBeLessThan(1);
    const left = rolling();
    const right = rolling();
    hold(left, 12, { steer: -1 });
    hold(right, 12, { steer: 1 });
    expect(left.lean * right.lean).toBeLessThan(0);
  });

  test('起跳需要 14 點體力，低於門檻時不扣點也不離地', () => {
    const low = rolling();
    const enough = rolling();
    low.stamina = 13;
    enough.stamina = 14;
    for (const r of [low, enough]) hold(r, 1, { hop: true });
    expect(low.stamina).toBeGreaterThanOrEqual(13);
    expect(enough.stamina).toBeLessThan(0.2);
    for (const r of [low, enough]) hold(r, 30);
    expect(low.airHeight).toBe(0);
    expect(enough.airHeight).toBeGreaterThan(0.67);
  });

  test.each([60, 90])('每秒更新 %i 次時都會先壓車、騰空、落地，長按只跳一次', (hz) => {
    const r = rolling();
    const keys = { ...neutral, hop: true };
    let airborne = 0;
    let peak = 0;
    let impact = 0;
    let takeoff = 0;
    for (let i = 0; i < hz * 3; i++) {
      r.advance(1 / hz, keys);
      if (r.airHeight > 0) {
        if (!airborne) takeoff = r.elapsed;
        airborne++;
        peak = Math.max(peak, r.airHeight);
      }
      impact = Math.max(impact, r.landing);
    }
    expect(takeoff).toBeCloseTo(0.12, 1);
    expect(peak).toBeCloseTo(0.82, 1);
    expect(airborne / hz).toBeCloseTo(0.82, 1);
    expect(impact).toBeGreaterThan(0);
    expect(impact).toBeLessThanOrEqual(1);
    expect(r.landing).toBeLessThan(0.01);
    expect(r.airHeight).toBe(0);
    hold(r, 1);
    hold(r, 30, { hop: true });
    expect(r.airHeight).toBeGreaterThan(0.67);
  });

  test('落地後的冷卻時間內再按跳躍不會重複起跳或扣體力', () => {
    const r = rolling();
    hold(r, 1, { hop: true });
    hold(r, 30);
    expect(r.airHeight).toBeGreaterThan(0);
    for (let i = 0; i < 45 && r.airHeight > 0; i++) hold(r, 1);
    expect(r.airHeight).toBe(0);
    const stamina = r.stamina;
    hold(r, 1, { hop: true });
    hold(r, 30);
    expect(r.airHeight).toBe(0);
    expect(r.stamina).toBeGreaterThanOrEqual(stamina);
  });

  test('越障提示跟隨騎乘路線，同排兩個路錐的碰撞區重疊也只會發一次獎勵', () => {
    const events = jest.fn();
    const r = rolling(10, events);
    r.items = [-0.29, 0.29].map((x) => ({ type: 'cone', s: 10, x, taken: false }));
    r.x = 1.9;
    expect(r.hopCue).toBe('');
    r.x = 0;
    expect(r.hopCue).toBe('準備兔跳');
    hold(r, 28);
    expect(r.hopCue).toBe('現在起跳');
    hold(r, 1, { hop: true });
    expect(r.hopCue).toBe('');
    hold(r, 38);
    expect(r.clears).toBe(1);
    expect(r.earned).toBe(5);
    expect(r.p.coins).toBe(5);
    expect(events).toHaveBeenCalledTimes(1);
    expect(events).toHaveBeenCalledWith('coin');
  });

  test('手動踩踏時從靜止直接按住翹孤輪不會代替起步', () => {
    const r = rolling(0);
    r.p.auto = false;
    hold(r, 100, { wheelie: true });
    expect(r.pedaling).toBe(false);
    expect(r.wheelie).toBe(0);
  });

  test('翹孤輪耗盡體力後會回正，鬆開並恢復足夠體力後能再次抬輪', () => {
    const r = rolling();
    r.stamina = 2;
    hold(r, 120, { wheelie: true });
    expect(r.wheelie).toBe(0);
    expect(r.exhausted).toBe(true);
    hold(r, 180);
    expect(r.stamina).toBeGreaterThan(12);
    hold(r, 45, { wheelie: true });
    expect(r.wheelie).toBe(1);
  });

  test('適時跳躍能越過路錐，起跳太晚仍會碰撞', () => {
    function approach(at) {
      const events = jest.fn();
      const r = rolling(9, events);
      r.items = [{ type: 'cone', s: at, x: 0, taken: false }];
      r.chain = 4;
      hold(r, 1, { hop: true });
      hold(r, 35);
      expect(r.s).toBeGreaterThan(at);
      return { r, events };
    }
    const clear = approach(4.5);
    const late = approach(1.4);
    expect(clear.events).not.toHaveBeenCalledWith('hit');
    expect(clear.r.chain).toBe(4);
    expect(late.events).toHaveBeenCalledWith('hit');
    expect(late.r.chain).toBe(0);
    expect(clear.r.speed).toBeGreaterThan(late.r.speed);
  });

  test('抬前輪消耗體力並降低轉向幅度，維持抬輪時無法起跳', () => {
    const r = rolling();
    const normal = rolling();
    hold(r, 30, { wheelie: true });
    hold(normal, 30);
    expect(r.wheelie).toBeGreaterThan(0.5);
    expect(r.wheelie).toBeLessThanOrEqual(1);
    expect(r.stamina).toBeLessThan(100);
    hold(r, 25, { wheelie: true, hop: true, steer: 1 });
    hold(normal, 25, { steer: 1 });
    expect(r.airHeight).toBe(0);
    expect(r.x).toBeLessThan(normal.x);
  });

  test.each([
    ['鬆開', {}],
    ['煞車', { wheelie: true, brake: true }],
  ])('抬前輪後%s會讓前輪落地', (_, release) => {
    const r = rolling();
    hold(r, 30, { wheelie: true });
    expect(r.wheelie).toBeGreaterThan(0.5);
    hold(r, 40, release);
    expect(r.wheelie).toBeLessThan(0.05);
  });

  test('低趴時暫停自動踩踏，滑行速度比普通滑行高，鬆開後恢復踩踏', () => {
    const tucked = rolling(14);
    const coast = rolling(14);
    coast.p.auto = false;
    hold(tucked, 60, { tuck: true });
    hold(coast, 60);
    expect(tucked.tuck).toBeGreaterThan(0.8);
    expect(tucked.pedaling).toBe(false);
    expect(tucked.crank).toBe(0);
    expect(tucked.speed).toBeGreaterThan(coast.speed);
    hold(tucked, 45);
    expect(tucked.pedaling).toBe(true);
    expect(tucked.tuck).toBeLessThan(0.05);
  });

  test('站姿抽車可獨立於衝刺提高加速度並消耗體力，鬆開後回到坐姿', () => {
    const standing = rolling();
    const seated = rolling();
    hold(standing, 60, { stand: true });
    hold(seated, 60);
    expect(standing.stand).toBeGreaterThan(0.8);
    expect(standing.sprinting).toBe(false);
    expect(standing.speed).toBeGreaterThan(seated.speed);
    expect(standing.standingWatts).toBe(standing.power - 310);
    expect(standing.techniqueInfo).toBe('+' + standing.standingWatts + ' W');
    expect(standing.stamina).toBeLessThan(seated.stamina);
    hold(standing, 45);
    expect(standing.stand).toBeLessThan(0.05);
  });
});

describe('代幣、裝備與進度', () => {
  test('六連擊獲得額外代幣，漏掉一枚後重算，已領取的代幣不會重複計入', () => {
    const events = jest.fn();
    const r = emptyRoad(events);
    r.speed = 10;
    r.items = Array.from({ length: 7 }, (_, i) => ({
      type: 'coin',
      x: i === 6 ? 2 : 0,
      s: i + 1,
      taken: false,
    }));
    while (r.s < 6 && r.elapsed < 2) r.advance(dt, neutral);
    expect(r.chain).toBe(6);
    expect(r.earned).toBe(5 * 3 + 10);
    r.s = 6;
    for (let i = 0; i < 15; i++) r.advance(dt, neutral);
    expect(r.chain).toBe(0);
    expect(r.p.earned).toBe(25);
    expect(r.p.coins).toBe(25);
    expect(events).toHaveBeenCalledTimes(6);
  });

  test('五個欄位都有五款裝備，保留前三級價格，後續逐級提高', () => {
    const original = {
      bike: [0, 180, 450],
      wheels: [0, 150, 360],
      helmet: [0, 100, 250],
      jersey: [0, 120, 300],
      shoes: [0, 90, 220],
    };
    expect(slots.map((slot) => slot.key)).toEqual(Object.keys(original));
    for (const { key, names, cost } of slots) {
      expect(new Set(names).size).toBe(5);
      expect(cost).toHaveLength(5);
      expect(cost.slice(0, 3)).toEqual(original[key]);
      for (let i = 1; i < cost.length; i++) {
        expect(Number.isInteger(cost[i])).toBe(true);
        expect(cost[i]).toBeGreaterThan(cost[i - 1]);
      }
    }
  });

  test.each(slots)('$name 每一級都不能跳級或透支，已擁有的裝備可免費換回', (slot) => {
    const p = newProfile();
    const budget = slot.cost.reduce((sum, cost) => sum + cost, 0);
    p.coins = budget;
    for (const level of [-1, 1.5, 2, 3, 4, 5, NaN]) expect(equip(p, slot, level)).toBe(false);
    expect(p.coins).toBe(budget);
    for (let level = 1; level <= 4; level++) {
      const price = slot.cost[level];
      p.coins = price - 1;
      expect(equip(p, slot, level)).toBe(false);
      expect(p.coins).toBe(price - 1);
      expect(p.owned[slot.key]).toBe(level - 1);
      expect(p.kit[slot.key]).toBe(level - 1);
      p.coins++;
      expect(equip(p, slot, level)).toBe(true);
      expect(p.coins).toBe(0);
      expect(p.owned[slot.key]).toBe(level);
      expect(p.kit[slot.key]).toBe(level);
    }
    storage.getItem.mockReturnValueOnce(JSON.stringify(p));
    expect(restore()).toEqual(p);
    for (const level of [0, 1, 2, 3, 4]) {
      expect(equip(p, slot, level)).toBe(true);
      expect(p.kit[slot.key]).toBe(level);
      expect(p.owned[slot.key]).toBe(4);
      expect(p.coins).toBe(0);
    }
    expect(equip(p, slot, 5)).toBe(false);
  });

  test.each(slots)('$name 每次升級都會實際改善速度或體力', (slot) => {
    const stat = ['helmet', 'jersey'].includes(slot.key) ? 'stamina' : 'speed';
    let previous = 0;
    for (let level = 0; level <= 4; level++) {
      const r = emptyRoad();
      r.p.kit[slot.key] = r.p.owned[slot.key] = level;
      r.speed = 10;
      r.stamina = 50;
      r.advance(dt, slot.key === 'helmet' ? neutral : sprint);
      expect(r[stat]).toBeGreaterThan(previous);
      previous = r[stat];
    }
  });

  test('首次從京都版遷移進度，只寫入新版儲存鍵，之後優先讀取新版', () => {
    const oldKey = 'velo-kyoto-v1';
    const oldSave = JSON.stringify({
      sound: false,
      coins: 128,
      stamps: 7,
      best: 218,
      rides: 2,
      kit: { bike: 1, jersey: 1 },
      owned: { bike: 1, jersey: 2 },
    });
    const data = new Map([[oldKey, oldSave]]);
    storage.getItem.mockImplementation((key) => data.get(key) ?? null);
    storage.setItem.mockImplementation((key, value) => data.set(key, value));
    expect(profileKey).toBe('velo-journeys-v1');
    const p = restore();
    expect(storage.getItem.mock.calls).toEqual([[profileKey], [oldKey]]);
    expect(p).toMatchObject({
      route: 'okinawa',
      sound: false,
      music: false,
      coins: 128,
      stamps: 7,
      best: 218,
      rides: 2,
      kyotoRides: 2,
      okinawaStamps: 0,
      okinawaBest: 0,
      okinawaRides: 0,
      londonRides: 0,
      icelandRides: 0,
      kit: { bikeColor: 0, jerseyColor: 0, bike: 1, jersey: 1 },
      owned: { bike: 1, jersey: 2 },
    });
    p.route = 'kyoto';
    p.coins = 52;
    expect(save(p)).toBe(true);
    expect(data.get(oldKey)).toBe(oldSave);
    expect(JSON.parse(data.get(profileKey))).toEqual(p);
    storage.getItem.mockClear();
    expect(restore()).toEqual(p);
    expect(storage.getItem.mock.calls).toEqual([[profileKey]]);
  });

  test('兩地版存檔從總完騎次數扣除沖繩，保留京都紀錄並初始化倫敦與冰島', () => {
    const prior = {
      route: 'kyoto',
      rides: 11,
      best: 204,
      stamps: 13,
      okinawaRides: 4,
      okinawaStamps: 3,
      okinawaBest: 231,
      coins: 17,
      owned: { wheels: 4 },
      kit: { wheels: 3 },
    };
    storage.getItem.mockReturnValueOnce(JSON.stringify(prior));
    const profile = restore();
    expect(profile).toMatchObject({
      ...prior,
      kyotoRides: 7,
      londonRides: 0,
      londonBest: 0,
      londonStamps: 0,
      icelandRides: 0,
      icelandBest: 0,
      icelandStamps: 0,
    });
    storage.getItem.mockReturnValueOnce(JSON.stringify({ rides: 2, okinawaRides: 3 }));
    expect(restore().kyotoRides).toBe(0);
  });

  test.each(['london', 'iceland'])('四地版切換至 %s 後重新載入，京都次數不再從總數推算', (route) => {
    const p = Object.assign(newProfile(route), {
      rides: 10,
      kyotoRides: 1,
      best: 187,
      stamps: 9,
      okinawaRides: 2,
      okinawaBest: 199,
      okinawaStamps: 3,
      londonRides: 3,
      londonBest: 221,
      londonStamps: 5,
      icelandRides: 4,
      icelandBest: 234,
      icelandStamps: 14,
    });
    expect(save(p)).toBe(true);
    storage.getItem.mockReturnValueOnce(storage.setItem.mock.calls[0][1]);
    expect(restore()).toEqual(p);
  });

  test('四地版存檔保留原有成績、代幣和裝備，新增地區的印章、時間及次數都從零開始', () => {
    // 使用四地時期的欄位，避免 newProfile 自動帶入新版預設值。
    const old = {
      route: 'iceland',
      coins: 624,
      earned: 2124,
      rides: 10,
      best: 188,
      stamps: 13,
      kyotoRides: 1,
      okinawaRides: 2,
      okinawaBest: 204,
      okinawaStamps: 3,
      londonRides: 3,
      londonBest: 214,
      londonStamps: 5,
      icelandRides: 4,
      icelandBest: 244,
      icelandStamps: 11,
      kit: { bike: 2, wheels: 3, bikeColor: 1 },
      owned: { bike: 4, wheels: 3 },
    };
    storage.getItem.mockReturnValueOnce(JSON.stringify(old));
    const restored = restore();
    expect(restored).toMatchObject({
      ...old,
      franceRides: 0,
      franceBest: 0,
      franceStamps: 0,
      taipeiRides: 0,
      taipeiBest: 0,
      taipeiStamps: 0,
    });
    expect(storage.getItem.mock.calls).toEqual([[profileKey]]);
    expect(save(restored)).toBe(true);
    storage.getItem.mockReturnValueOnce(storage.setItem.mock.calls[0][1]);
    expect(restore()).toEqual(restored);
  });

  test.each(['france', 'taipei'])('儲存與載入 %s 時保留兩條新路線的不同進度', (route) => {
    const p = Object.assign(newProfile(route), {
      rides: 7,
      franceRides: 3,
      franceBest: 198,
      franceStamps: 12,
      taipeiRides: 4,
      taipeiBest: 233,
      taipeiStamps: 5,
    });
    expect(save(p)).toBe(true);
    storage.getItem.mockReturnValueOnce(storage.setItem.mock.calls[0][1]);
    expect(restore()).toEqual(p);
  });

  test('車架和車衣可分色且不隨等級改變，無效顏色會還原', () => {
    const p = newProfile();
    p.coins = 900;
    p.kit.bikeColor = 1;
    p.kit.jerseyColor = 3;
    p.music = false;
    equip(p, slots[0], 1);
    equip(p, slots[3], 1);
    storage.getItem.mockReturnValueOnce(JSON.stringify(p));
    expect(restore()).toEqual(p);
    storage.getItem.mockReturnValueOnce(JSON.stringify({ kit: { bikeColor: -1, jerseyColor: 4.1 } }));
    expect(restore().kit).toMatchObject({ bikeColor: 0, jerseyColor: 0 });
  });

  test('存檔可復原已購裝備、剩餘代幣與個人設定', () => {
    const p = newProfile();
    p.coins = 223;
    p.sound = false;
    p.auto = false;
    equip(p, slots[0], 1);
    expect(save(p)).toBe(true);
    const [key, value] = storage.setItem.mock.calls[0];
    storage.getItem.mockReturnValue(value);
    expect(restore()).toEqual(p);
    expect(storage.getItem).toHaveBeenCalledWith(key);
  });

  test('格式錯誤、讀取受阻與空間不足都不會使遊戲中斷', () => {
    storage.getItem.mockReturnValueOnce('{');
    expect(restore()).toEqual(newProfile());
    const unavailable = () => {
      throw new Error('無法存取');
    };
    storage.getItem.mockImplementation(unavailable);
    storage.setItem.mockImplementation(unavailable);
    expect(restore()).toEqual(newProfile());
    expect(save(newProfile())).toBe(false);
  });

  test('只還原有效欄位，拒絕負數、錯誤型別與尚未解鎖的裝備', () => {
    storage.getItem.mockReturnValue(
      JSON.stringify({
        route: 'unknown',
        okinawaBest: -40,
        okinawaStamps: '15',
        okinawaRides: -2,
        londonBest: -1,
        londonStamps: '7',
        londonRides: -3,
        icelandBest: '95',
        icelandStamps: -1,
        icelandRides: false,
        franceBest: -1,
        franceStamps: '15',
        franceRides: -2,
        taipeiBest: '88',
        taipeiStamps: false,
        taipeiRides: -3,
        coins: -8,
        sound: 'off',
        auto: false,
        best: '80',
        earned: 64,
        owned: { bike: 1, helmet: -1, wheels: 5, jersey: 2.2 },
        kit: { bike: 2, helmet: 9, shoes: 1, wheels: 5, jersey: 2 },
      }),
    );
    const expected = newProfile();
    expected.owned.bike = 1;
    expected.auto = false;
    expected.earned = 64;
    expect(restore()).toEqual(expected);
  });
});

describe('完整路線與完騎紀錄', () => {
  test('六條路線皆為 2.4 公里，各有對應的道路取樣與四處地標', () => {
    expect(distance).toBe(2400);
    expect(journeys).toHaveLength(6);
    const ids = journeys.map((r) => r.id).sort();
    expect(Object.keys(routes).sort()).toEqual(ids);
    expect(Object.keys(paths).sort()).toEqual(ids);
    for (const { id, name, best, stamps, count, landmarks } of journeys) {
      const route = routes[id];
      expect(route).toMatchObject({ id, title: id.toUpperCase(), name, best, stamps, count });
      expect(route.sights).toHaveLength(4);
      expect(route.sights.map((s) => s.name)).toEqual(landmarks);
      for (let i = 0; i < route.sights.length; i++) {
        const point = route.sights[i];
        expect(point.at).toBeGreaterThan(point.start);
        expect(point.at).toBeLessThan(route.sights[i + 1]?.start ?? distance);
      }
    }
  });

  test.each([
    ['france', 'FRANCE', '塞納河岸', [180, 755, 1370, 2145]],
    ['taipei', 'TAIWAN', '北門', [165, 735, 1375, 2130]],
  ])('%s 各地標在指定里程才發放印章與獎勵', (id, country, section, at) => {
    const events = jest.fn();
    const r = emptyRoad(events, id);
    expect(r.section).toBe(section);
    expect(r.route.country).toBe(country);
    expect(r.route.sights.map((s) => s.at)).toEqual(at);
    for (const [i, meters] of at.entries()) {
      r.s = meters - 0.25;
      r.speed = 10;
      r.advance(dt, neutral);
      expect(r.s).toBeLessThan(meters);
      expect(r.gates).toBe(i);
      r.advance(dt, neutral);
      expect(r.s).toBeGreaterThan(meters);
      expect(r.message).toContain(r.route.sights[i].name);
      expect(r.gates).toBe(i + 1);
      expect(r.p[r.route.stamps]).toBe((1 << (i + 1)) - 1);
      expect(r.earned).toBe(30 * (i + 1));
    }
    expect(events.mock.calls).toEqual([['gate'], ['gate'], ['gate'], ['gate']]);
  });

  test('連續完騎六地後代幣累計，各地集章和最佳時間分開記錄', () => {
    const p = newProfile();
    const completed = {};
    for (const route of journeys) {
      const count = p.coins;
      p.route = route.id;
      const gates = [];
      const r = new Ride(p, (event) => {
        if (event === 'gate') gates.push(p[route.stamps]);
      });
      expect(r.route.sights.map((s) => s.name)).toEqual(route.landmarks);
      expect(p[route.stamps]).toBe(0);
      expect(p[route.best]).toBe(0);
      expect(p[route.count]).toBe(0);
      for (let i = 0; i < 60 * 480 && !r.finished; i++) r.advance(dt, neutral);
      expect(r.finished).toBe(true);
      expect(gates).toEqual(route.id === 'kyoto' ? [1, 3, 11, 15] : [1, 3, 7, 15]);
      completed[route.best] = r.elapsed;
      completed[route.stamps] = 15;
      completed[route.count] = 1;
      expect(p).toMatchObject(completed);
      expect(p.coins).toBe(count + r.earned);
    }
    expect(p.rides).toBe(journeys.length);
    expect(p.meters).toBeCloseTo(distance * journeys.length);
    expect(save(p)).toBe(true);
    storage.getItem.mockReturnValueOnce(storage.setItem.mock.calls[0][1]);
    expect(restore()).toEqual(p);
  });

  test.each(journeys)('$name 再次完騎僅更新該地最佳時間與次數，重複結算不會再發獎勵', (route) => {
    const p = newProfile(route.id);
    for (const site of journeys) {
      p[site.count] = 1;
      p[site.best] = 224;
      p[site.stamps] = 15;
    }
    p.rides = journeys.length;
    for (const elapsed of [245, 217, 230]) {
      const prior = p[route.best];
      const r = new Ride(p, () => {});
      r.s = distance - 0.01;
      r.gates = 4;
      r.speed = 10;
      r.elapsed = elapsed - dt;
      r.advance(dt, neutral);
      r.advance(dt, neutral);
      expect(r.finished).toBe(true);
      expect(r.record).toBe(elapsed < prior);
      expect(r.earned).toBe(80);
      expect(p[route.best]).toBeCloseTo(Math.min(prior, elapsed));
    }
    expect(p.rides).toBe(journeys.length + 3);
    expect(p.coins).toBe(240);
    for (const site of journeys) {
      expect(p[site.count]).toBe(site === route ? 4 : 1);
      expect(p[site.best]).toBeCloseTo(site === route ? 217 : 224);
    }
  });

  test('舊進度保留伏見稻荷印章，首次通過金閣寺時只加一次 30 枚代幣', () => {
    storage.getItem.mockReturnValueOnce(JSON.stringify({ stamps: 7, coins: 94 }));
    const p = restore();
    expect(sights.filter((site) => p.stamps & site.stamp).map((site) => site.name)).toEqual([
      '八坂塔',
      '鴨川',
      '伏見稻荷大社',
    ]);
    p.route = 'kyoto';
    const r = new Ride(p, jest.fn());
    r.items = [];
    r.s = 1639.99;
    r.speed = 10;
    r.gates = 2;
    expect(r.section).toBe('金閣寺');
    r.advance(dt, neutral);
    r.advance(dt, neutral);
    expect(r.message).toContain('金閣寺');
    expect(r.gates).toBe(3);
    expect(r.earned).toBe(30);
    expect(p.coins).toBe(124);
    expect(p.stamps).toBe(15);
    r.s = 1770;
    expect(r.section).toBe('伏見稻荷');
  });

  test('一路自動踩踏可通過所有地標，獎勵、總里程與完騎時間只結算一次', () => {
    const events = [];
    const p = newProfile('kyoto');
    const r = new Ride(p, (type) => events.push(type));
    for (let i = 0; i < 60 * 480 && !r.finished; i++) r.advance(dt, neutral);
    expect(r.finished).toBe(true);
    expect(r.elapsed).toBeGreaterThan(distance / 23);
    expect(r.elapsed).toBeLessThan(480);
    expect(p.meters).toBeCloseTo(distance);
    expect(r.gates).toBe(sights.length);
    expect(p.stamps).toBe((1 << sights.length) - 1);
    expect(events.filter((e) => e === 'gate')).toHaveLength(sights.length);
    expect(r.earned).toBeGreaterThan(30 * sights.length + 80);
    expect(r.record).toBe(true);
    expect(p.best).toBe(r.elapsed);
    const finished = JSON.stringify(p);
    r.advance(dt, sprint);
    expect(JSON.stringify(p)).toBe(finished);
    expect(events.filter((e) => e === 'finish')).toHaveLength(1);
    expect(p.rides).toBe(1);
  });

  test.each([
    [185, true],
    [162, false],
  ])('歷史最佳為 %i 秒時正確比較新成績', (prior, record) => {
    const r = emptyRoad();
    r.s = distance - 0.01;
    r.gates = sights.length;
    r.speed = 10;
    r.elapsed = 179.99;
    r.p.best = prior;
    r.advance(dt, neutral);
    expect(r.record).toBe(record);
    expect(r.p.best).toBe(Math.min(prior, r.elapsed));
    expect(clock(r.elapsed)).toBe('03:00');
    expect(r.earned).toBe(80);
  });
});
