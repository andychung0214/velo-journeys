export const distance = 2400;
// 集章使用固定的位元值，新增途經地標時保留原有紀錄。
export const sights = [
  {
    name: '八坂塔',
    section: '東山',
    start: 0,
    at: 128,
    stamp: 1,
    art: 0,
    caption: '穿過町家街道，46 公尺高的五重塔就在屋簷之上。',
  },
  {
    name: '鴨川',
    section: '鴨川河畔',
    start: 800,
    at: 1200,
    stamp: 2,
    art: 50,
    caption: '沿櫻花堤岸滑行，隔河尋找高 131 公尺的京都塔。',
  },
  {
    name: '金閣寺',
    section: '金閣寺',
    start: 1550,
    at: 1640,
    stamp: 8,
    art: null,
    caption: '沿著鏡湖池轉彎，金色樓閣與屋頂的鳳凰映入眼簾。',
  },
  {
    name: '伏見稻荷大社',
    section: '伏見稻荷',
    start: 1760,
    at: 2112,
    stamp: 4,
    art: 100,
    caption: '保留最後一段體力，在朱紅鳥居下全力衝線。',
  },
];
export type RouteId = keyof typeof routes;
export const bridgeStart = 1780,
  bridgeEnd = 2260;
export const islandSights: typeof sights = [
  {
    name: '首里城',
    section: '首里',
    start: 0,
    at: 145,
    stamp: 1,
    art: 0,
    caption: '從紅瓦街道爬上高地，沿著石牆看見朱紅正殿。',
  },
  {
    name: '殘波岬燈塔',
    section: '殘波岬',
    start: 490,
    at: 740,
    stamp: 2,
    art: 1,
    caption: '順著海岸轉彎，31 公尺高的白色燈塔從棕櫚間升起。',
  },
  {
    name: '萬座毛',
    section: '萬座毛',
    start: 1030,
    at: 1320,
    stamp: 4,
    art: 2,
    caption: '抬頭看向右方，海浪切出象鼻形的珊瑚礁岩。',
  },
  {
    name: '古宇利大橋',
    section: '古宇利',
    start: bridgeStart,
    at: 2040,
    stamp: 8,
    art: 3,
    caption: '騎上跨海大橋，在 480 公尺的橋面賽段加速。',
  },
];
export const towerBridgeStart = 2000,
  towerBridgeEnd = towerBridgeStart + 200;
const franceSights: typeof sights = [
  {
    name: '艾菲爾鐵塔',
    section: '塞納河岸',
    start: 0,
    at: 180,
    stamp: 1,
    art: 0,
    caption: '從塞納河畔起跑，左方的鐵塔高達 330 公尺。',
  },
  {
    name: '羅浮宮',
    section: '羅浮宮庭院',
    start: 440,
    at: 755,
    stamp: 2,
    art: 1,
    caption: '抽車爬上河岸，右方宮殿前的玻璃金字塔反射著天光。',
  },
  {
    name: '協和廣場',
    section: '協和廣場',
    start: 1060,
    at: 1370,
    stamp: 4,
    art: 2,
    caption: '看見雙噴泉間的金頂方尖碑時，留點體力給長坡。',
  },
  {
    name: '凱旋門',
    section: '香榭麗舍大道',
    start: 1570,
    at: 2145,
    stamp: 8,
    art: 3,
    caption: '沿香榭麗舍大道爬坡，穿過近 50 公尺高的石拱門。',
  },
];
const taipeiSights: typeof sights = [
  {
    name: '北門',
    section: '北門',
    start: 0,
    at: 165,
    stamp: 1,
    art: 0,
    caption: '從老城區出發，沿著紅磚城牆與重簷門樓轉彎。',
  },
  {
    name: '中正紀念堂',
    section: '中正紀念堂',
    start: 450,
    at: 735,
    stamp: 2,
    art: 1,
    caption: '從白石台階到八角藍瓦頂，紀念堂高 70 公尺。',
  },
  {
    name: '國父紀念館',
    section: '仁愛路',
    start: 1010,
    at: 1375,
    stamp: 4,
    art: 2,
    caption: '順著林蔭大道滑行，在左邊樹梢上尋找金黃的屋簷。',
  },
  {
    name: '台北101',
    section: '信義商圈',
    start: 1690,
    at: 2130,
    stamp: 8,
    art: 3,
    caption: '越過最後一段坡道，騎過 508 公尺高的台北 101。',
  },
];

const londonSights: typeof sights = [
  {
    name: '大笨鐘',
    section: '西敏',
    start: 0,
    at: 166,
    stamp: 1,
    art: 0,
    caption: '沿著西敏宮騎過金色鐘面，留意紅色雙層巴士。',
  },
  {
    name: '倫敦眼',
    section: '泰晤士河',
    start: 420,
    at: 744,
    stamp: 2,
    art: 1,
    caption: '沿河堤轉彎，對岸的白色摩天輪高 135 公尺。',
  },
  {
    name: '聖保羅大教堂',
    section: '倫敦城',
    start: 1000,
    at: 1370,
    stamp: 4,
    art: 2,
    caption: '站起來抽車爬坡，教堂雙塔與圓頂就在前方。',
  },
  {
    name: '倫敦塔橋',
    section: '塔橋',
    start: 1790,
    at: 2150,
    stamp: 8,
    art: 3,
    caption: '穿越兩座石塔與藍色懸索，在泰晤士河上準備最後衝刺。',
  },
];
const icelandSights: typeof sights = [
  {
    name: '哈爾格林姆教堂',
    section: '雷克雅維克',
    start: 0,
    at: 158,
    stamp: 1,
    art: 0,
    caption: '穿過彩色小屋，望向如管風琴般層層升高的教堂。',
  },
  {
    name: '斯科加瀑布',
    section: '斯科加',
    start: 415,
    at: 775,
    stamp: 2,
    art: 1,
    caption: '順坡滑向谷地，看水幕從 60 公尺高的峭壁落下。',
  },
  {
    name: '雷尼斯黑沙灘',
    section: '南岸',
    start: 1100,
    at: 1395,
    stamp: 4,
    art: 2,
    caption: '從玄武岩壁旁騎過，遠望黑沙與浪花間的海蝕柱。',
  },
  {
    name: '教堂山',
    section: '斯奈山半島',
    start: 1720,
    at: 2120,
    stamp: 8,
    art: 3,
    caption: '沿著峽灣追逐山影，遠方的教堂山海拔 463 公尺。',
  },
];
export const slots = [
  {
    key: 'bike',
    name: '公路車',
    icon: 'bike',
    names: ['耐力碳纖', '破風碳纖', '競速碳纖', '峰頂輕量', '疾風整流'],
    cost: [0, 180, 450, 760, 1160],
    bonus: '踩踏功率',
    unit: '%',
    value: 6,
  },
  {
    key: 'wheels',
    name: '輪組',
    icon: 'wheel',
    names: ['輕量 35', '破風 55', '競速 78', '烈焰五刀', '極速碟輪'],
    cost: [0, 150, 360, 620, 980],
    bonus: '風阻降低',
    unit: '%',
    value: 6,
  },
  {
    key: 'helmet',
    name: '安全帽',
    icon: 'helmet',
    names: ['霧白', '深海藍', '曜黑金', '日曜短尾', '風鏡長尾'],
    cost: [0, 100, 250, 460, 750],
    bonus: '體力恢復',
    unit: '%',
    value: 15,
  },
  {
    key: 'jersey',
    name: '車衣',
    icon: 'shirt',
    names: ['經典剪裁', '透氣輕量', '競賽貼合', '斜紋競技', '山稜職業'],
    cost: [0, 120, 300, 520, 840],
    bonus: '衝刺續航',
    unit: '%',
    value: 12,
  },
  {
    key: 'shoes',
    name: '車鞋',
    icon: 'shoe',
    names: ['雪白', '靛藍', '黑金', '朱橙搭帶', '石墨高筒'],
    cost: [0, 90, 220, 400, 680],
    bonus: '衝刺功率',
    unit: '%',
    value: 10,
  },
] as const;
export type Slot = (typeof slots)[number];
export const paintColors = [
  { name: '森林綠', hex: '#146044' },
  { name: '酒紅色', hex: '#9b2341' },
  { name: '倫敦藍', hex: '#275782' },
  { name: '聰穎黃', hex: '#ffcf22' },
] as const;
export type Kit = Record<Slot['key'] | 'bikeColor' | 'jerseyColor', number>;
export const newKit = (): Kit => ({
  bike: 0,
  wheels: 0,
  helmet: 0,
  jersey: 0,
  shoes: 0,
  bikeColor: 0,
  jerseyColor: 0,
});
export type Profile = ReturnType<typeof newProfile>;
export const newProfile = (route: RouteId = 'okinawa') => ({
  route,
  okinawaBest: 0,
  okinawaStamps: 0,
  okinawaRides: 0,
  kyotoRides: 0,
  londonBest: 0,
  londonStamps: 0,
  londonRides: 0,
  icelandBest: 0,
  icelandStamps: 0,
  icelandRides: 0,
  franceBest: 0,
  franceStamps: 0,
  franceRides: 0,
  taipeiBest: 0,
  taipeiStamps: 0,
  taipeiRides: 0,
  coins: 0,
  kit: newKit(),
  owned: newKit(),
  best: 0,
  rides: 0,
  meters: 0,
  maxSpeed: 0,
  earned: 0,
  stamps: 0,
  sound: true,
  music: true,
  auto: true,
  camera: 0,
  color: 0,
  quality: 0,
});
export const profileKey = 'velo-journeys-v1';
export function restore(): Profile {
  const p = newProfile();
  try {
    // 同一個 Pages 網域首次開啟時沿用京都版紀錄，後續只寫入新鍵。
    const saved = JSON.parse(
      localStorage.getItem(profileKey) ?? localStorage.getItem('velo-kyoto-v1') ?? 'null',
    );
    if (typeof saved?.route === 'string' && Object.hasOwn(routes, saved.route)) p.route = saved.route;
    if (!saved) return p;
    for (const k of [
      'rides',
      ...Object.values(routes).flatMap((route) => [route.best, route.stamps, route.count]),
      'meters',
      'maxSpeed',
      'earned',
      'coins',
      'camera',
      'color',
      'quality',
    ] as const) {
      if (Number.isFinite(saved[k]) && saved[k] >= 0) p[k] = saved[k];
    }
    // 舊版僅記錄總完騎次數和沖繩次數。
    if (saved.kyotoRides === undefined) p.kyotoRides = Math.max(0, p.rides - p.okinawaRides);
    p.camera = Math.floor(p.camera % 3);
    p.color = Math.floor(p.color % 4);
    p.quality = Math.floor(p.quality % 3);
    for (const k of ['sound', 'music', 'auto'] as const) if (typeof saved[k] === 'boolean') p[k] = saved[k];
    if (saved.music === undefined && !p.sound) p.music = false;
    for (const k of ['bikeColor', 'jerseyColor'] as const) {
      const selected = saved.kit?.[k];
      if (Number.isInteger(selected) && selected >= 0 && selected < paintColors.length) p.kit[k] = selected;
    }
    for (const { key: k, cost } of slots) {
      const highest = saved.owned?.[k],
        equipped = saved.kit?.[k];
      if (Number.isInteger(highest) && highest >= 0 && highest < cost.length) p.owned[k] = highest;
      if (Number.isInteger(equipped) && equipped >= 0 && equipped <= p.owned[k]) p.kit[k] = equipped;
    }
  } catch {
    /* 無法讀取本機進度時仍可遊玩。 */
  }
  return p;
}
export function save(p: Profile) {
  try {
    localStorage.setItem(profileKey, JSON.stringify(p));
    return true;
  } catch {
    return false;
  }
}
export function equip(p: Profile, slot: Slot, level: number) {
  if (!Number.isInteger(level) || level < 0 || level >= slot.cost.length || level > p.owned[slot.key] + 1)
    return false;
  if (p.owned[slot.key] < level) {
    const price = slot.cost[level];
    if (p.coins < price) return false;
    p.coins -= price;
    p.owned[slot.key] = level;
  }
  p.kit[slot.key] = level;
  return true;
}
export const clock = (t: number) =>
  String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(Math.floor(t % 60)).padStart(2, '0');
export const medals = [
  { name: '金牌', seconds: 195 },
  { name: '銀牌', seconds: 220 },
  { name: '銅牌', seconds: 255 },
];
export const medal = (t: number) =>
  t > 0 ? (medals.find((m) => Math.floor(t) <= m.seconds)?.name ?? '完騎') : '';
export const zoneAt = (s: number) => (s < 800 ? 0 : s < 1600 ? 1 : 2);
export const elevation = (s: number) =>
  5 * (1 - Math.cos((s * Math.PI) / 400)) + 1.05 * Math.sin((s * Math.PI) / 120);
export const grade = (s: number) =>
  ((5 * Math.PI) / 400) * Math.sin((s * Math.PI) / 400) +
  ((1.05 * Math.PI) / 120) * Math.cos((s * Math.PI) / 120);
export const climb = Math.round(
  Array.from({ length: distance }, (_, i) => Math.max(0, elevation(i + 1) - elevation(i))).reduce(
    (a, b) => a + b,
    0,
  ),
);
export const clamp = (x: number, low: number, high: number) => Math.min(high, Math.max(low, x));
export type Input = {
  steer: number;
  pedal: boolean;
  brake: boolean;
  sprint: boolean;
  drift?: boolean;
  hop?: boolean;
  wheelie?: boolean;
  stand?: boolean;
  tuck?: boolean;
};
export const techniques = [
  {
    code: 'KeyJ',
    key: 'J',
    label: '甩尾',
    icon: 'drift',
    help: '時速達 12 公里後按住滑移減速。可搭配方向鍵，鬆開回正。',
  },
  {
    code: 'KeyK',
    key: 'K',
    label: '兔跳',
    icon: 'hop',
    help: '提前約半秒點按，消耗 14 點體力。跳過一排路錐可得 5 枚代幣。',
  },
  {
    code: 'KeyL',
    key: 'L',
    label: '翹孤輪',
    icon: 'wheelie',
    help: '時速達 4 公里後按住抬起前輪。持續消耗體力，放開或煞車落地。',
  },
  {
    code: 'KeyF',
    key: 'F',
    label: '抽車',
    icon: 'stand',
    help: '按住離座踩踏，坡度越陡加成越高。畫面顯示額外瓦數，每秒消耗 6 點體力。',
  },
  { code: 'KeyV', key: 'V', label: '低趴', icon: 'tuck', help: '按住收身滑行，降低風阻、恢復體力，適合下坡。' },
] as const;
export const roadHeading = (s: number) =>
  0.295 * Math.cos(s / 55) + 0.14 * Math.sin(s / 32) + 0.06 * Math.cos(s / 21);
// 以平滑曲線連接海拔和路線切線，讓鏡頭、碰撞與踩踏使用同一條道路。
function interpolate(stops: readonly number[][], s: number) {
  for (let i = 1; i < stops.length; i++) {
    const [end, b] = stops[i];
    if (s > end) continue;
    const [start, a] = stops[i - 1];
    const t = clamp((s - start) / (end - start), 0, 1);
    return a + (b - a) * t * t * (3 - 2 * t);
  }
  return stops[stops.length - 1][1];
}
const islandAltitudes = [
  [-45, 16],
  [195, 30],
  [490, 12],
  [735, 19],
  [880, 10],
  [1100, 26],
  [1390, 7],
  [1800, 7],
  [2090, 13],
  [2370, 7],
  [2620, 10],
];
const islandTurns = [
  [-45, 0.02],
  [74, 0.31],
  [185, -0.38],
  [335, 0.22],
  [485, -0.14],
  [645, 0.28],
  [775, -0.43],
  [951, 0.29],
  [1080, -0.04],
  [1210, 0.23],
  [1368, -0.32],
  [1530, 0.27],
  [1645, -0.09],
  [1820, 0.28],
  [2130, -0.08],
  [2500, 0.07],
];
function terrain(heights: number[][], turns: number[][]) {
  const elevation = (s: number) => interpolate(heights, s);
  const grade = (s: number) => elevation(s + 0.5) - elevation(s - 0.5);
  const heading = (s: number) => interpolate(turns, s);
  let gain = 0;
  for (let i = 0; i < distance; i++) gain += Math.max(0, elevation(i + 1) - elevation(i));
  return { heading, elevation, grade, climb: Math.round(gain), datum: 0 };
}
const londonTerrain = terrain(
  [
    [0, 7],
    [200, 11],
    [430, 5],
    [775, 8],
    [1000, 6],
    [1210, 16],
    [1395, 16],
    [1660, 6],
    [1810, 10],
    [1970, 8],
    [2230, 8],
    [2400, 12],
    [2700, 9],
  ],
  [
    [-80, 0.01],
    [96, 0.18],
    [245, -0.24],
    [420, 0.02],
    [544, 0.33],
    [815, -0.29],
    [975, 0.09],
    [1080, -0.18],
    [1240, 0.28],
    [1450, -0.32],
    [1615, 0.25],
    [1780, -0.24],
    [1930, 0],
    [2230, 0],
    [2430, 0.16],
    [2700, -0.03],
  ],
);
const icelandTerrain = terrain(
  [
    [0, 14],
    [190, 26],
    [360, 16],
    [592, 32],
    [813, 13],
    [958, 22],
    [1190, 5],
    [1470, 4],
    [1650, 14],
    [1880, 5],
    [2140, 8],
    [2280, 4],
    [2430, 12],
    [2700, 7],
  ],
  [
    [-70, 0],
    [70, 0.27],
    [213, -0.31],
    [377, 0.26],
    [480, -0.15],
    [635, 0.35],
    [848, -0.28],
    [1060, 0.26],
    [1205, -0.07],
    [1290, -0.27],
    [1465, 0.34],
    [1620, -0.26],
    [1815, 0.41],
    [2085, -0.23],
    [2210, -0.32],
    [2380, 0.13],
    [2700, -0.18],
  ],
);
// 巴黎終點賽段與台北市區為濃縮路線，廣場和拱門處保留平面。
export const arcCenter = 2145;
const franceTerrain = terrain(
  [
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
    [2700, 48],
  ],
  [
    [-75, -0.04],
    [90, -0.18],
    [283, 0.27],
    [470, -0.17],
    [610, 0.19],
    [767, -0.08],
    [866, -0.08],
    [1045, 0.28],
    [1190, -0.23],
    [1410, 0.19],
    [1510, 0.2],
    [1685, 0],
    [2700, 0],
  ],
);
const taipeiTerrain = terrain(
  [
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
    [2700, 20],
  ],
  [
    [-90, 0.04],
    [87, -0.17],
    [263, 0.23],
    [430, -0.1],
    [598, 0.26],
    [798, -0.12],
    [882, -0.12],
    [1010, 0.21],
    [1195, -0.23],
    [1350, 0.1],
    [1500, 0.1],
    [1688, -0.22],
    [1870, 0.19],
    [2110, -0.17],
    [2260, -0.17],
    [2430, 0.13],
    [2700, 0],
  ],
);
export const routes = {
  kyoto: {
    id: 'kyoto',
    name: '京都',
    title: 'KYOTO',
    country: 'JAPAN',
    count: 'kyotoRides',
    sights,
    climb,
    heading: roadHeading,
    elevation,
    grade,
    datum: 48,
    stamps: 'stamps',
    best: 'best',
  },
  okinawa: {
    id: 'okinawa',
    name: '沖繩',
    title: 'OKINAWA',
    country: 'JAPAN',
    count: 'okinawaRides',
    sights: islandSights,
    ...terrain(islandAltitudes, islandTurns),
    stamps: 'okinawaStamps',
    best: 'okinawaBest',
  },
  london: {
    id: 'london',
    name: '倫敦',
    country: 'UK',
    title: 'LONDON',
    sights: londonSights,
    ...londonTerrain,
    stamps: 'londonStamps',
    best: 'londonBest',
    count: 'londonRides',
  },
  iceland: {
    id: 'iceland',
    name: '冰島',
    country: 'ICELAND',
    title: 'ICELAND',
    sights: icelandSights,
    ...icelandTerrain,
    stamps: 'icelandStamps',
    best: 'icelandBest',
    count: 'icelandRides',
  },
  france: {
    id: 'france',
    name: '法國',
    title: 'FRANCE',
    country: 'FRANCE',
    sights: franceSights,
    ...franceTerrain,
    stamps: 'franceStamps',
    best: 'franceBest',
    count: 'franceRides',
  },
  taipei: {
    id: 'taipei',
    name: '台北',
    title: 'TAIPEI',
    country: 'TAIWAN',
    sights: taipeiSights,
    ...taipeiTerrain,
    stamps: 'taipeiStamps',
    best: 'taipeiBest',
    count: 'taipeiRides',
  },
} as const;

const approach = (value: number, target: number, step: number) => value + clamp(target - value, -step, step);
const preload = 0.12;
const flight = 0.82;
const hopCost = 14;
export type EventName = 'coin' | 'gate' | 'finish' | 'hit';
export interface Marker {
  s: number;
  x: number;
  type: 'coin' | 'cone';
  taken: boolean;
}
export function markers(route: RouteId = 'kyoto') {
  const items: Marker[] = [];
  const lanes = [0, -1.9, 1.9, 0, 1.9, -1.9, -1.9, 0, 1.9, 0, -1.9, 1.9, 1.9, -1.9, 0, 0, -1.9, 1.9];
  if (route === 'london')
    lanes.splice(1, 17, 1.9, 0, -1.9, 0, 1.9, 1.9, 0, -1.9, -1.9, 1.9, 0, 1.9, 0, -1.9, -1.9, 0, 1.9);
  if (route === 'iceland')
    lanes.splice(1, 17, -1.9, -1.9, 1.9, 0, 0, 1.9, -1.9, 0, 1.9, 0, -1.9, 0, 1.9, 1.9, -1.9, 0, -1.9);
  if (route === 'france')
    lanes.splice(1, 17, -1.9, 0, 1.9, 1.9, 0, -1.9, 0, 0, 1.9, -1.9, 1.9, 0, -1.9, 0, -1.9, 1.9, 0);
  if (route === 'taipei')
    lanes.splice(1, 17, 1.9, -1.9, 1.9, 0, 0, -1.9, 1.9, 0, 1.9, 1.9, -1.9, 0, 1.9, -1.9, 0, -1.9, 1.9);
  for (let i = 0; i < 46; i++) {
    const s = 18 + i * 52;
    const x = lanes[i % lanes.length];
    for (let j = 0; j < 3; j++) items.push({ s: s + j * 7, x, type: 'coin', taken: false });
    if (i > 1 && i % 3 !== 0) {
      const lane = lanes[(i + 1) % lanes.length];
      const side = lane === 0 ? (i % 2 ? -1 : 1) : -Math.sign(lane);
      const offset = i % 4 === 0 ? 0 : 2.3 * side;
      for (let j = -1; j <= 1; j++) items.push({ s: s + 34, x: offset + j * 0.58, type: 'cone', taken: false });
    }
  }
  return items;
}
export class Ride {
  s = 0;
  speed = 0;
  elapsed = 0;
  x = 0;
  vx = 0;
  stamina = 100;
  sprinting = false;
  pedaling = false;
  exhausted = false;
  draft = false;
  top = 0;
  earned = 0;
  chain = 0;
  gates = 0;
  finished = false;
  record = false;
  notice = '';
  until = 0;
  hurt = 0;
  wheel = 0;
  rearWheel = 0;
  crank = 0;
  slide = 0;
  lean = 0;
  wheelie = 0;
  stand = 0;
  tuck = 0;
  crouch = 0;
  air = 0;
  airHeight = 0;
  jumpPitch = 0;
  landing = 0;
  hopCooldown = 0;
  clears = 0;
  private jumpTime = -1;
  private lastClear = -1;
  private hopHeld = false;
  private driftHeld = false;
  private wheelieHeld = false;
  private skidDirection = 0;
  private skidTime = 0;
  private balanceTime = 0;
  private spent = false;
  get jumping() {
    return this.jumpTime >= 0;
  }
  get hopCue() {
    if (this.speed < 3 || this.hopCooldown || this.stamina < hopCost || this.wheelie || this.slide || this.hurt)
      return '';
    for (const item of this.items) {
      const time = (item.s - this.s) / this.speed;
      if (time > 1.35) break;
      if (item.type === 'cone' && time >= 0.41 && Math.abs(item.x - this.x) < 0.5) {
        return time > 0.645 ? '準備兔跳' : '現在起跳';
      }
    }
    return '';
  }
  get wheelieAngle() {
    const lift = this.wheelie * this.wheelie * (3 - 2 * this.wheelie);
    return lift * (0.665 + 0.023 * Math.sin(this.elapsed * 5.2));
  }
  get guidance() {
    if (this.stand || this.jumping || this.slide || this.wheelie || this.tuck || this.hurt || this.spent)
      return '';
    if (this.slope > 0.03 && this.stamina > 15) return 'KeyF';
    return this.slope < -0.03 && this.speed > 5 && !this.sprinting ? 'KeyV' : '';
  }
  get techniqueInfo() {
    switch (this.technique) {
      case '抽車':
        return '+' + this.standingWatts + ' W';
      case '低趴':
        return '風阻 −' + Math.round(this.tuck * 54) + '%';
      case '翹孤輪':
        return Math.round((this.wheelieAngle * 180) / Math.PI) + '°';
      case '兔跳':
        return this.airHeight.toFixed(2) + ' m';
      case '甩尾':
        return '滑移減速';
      default:
        return '';
    }
  }
  get technique() {
    if (this.jumping) return '兔跳';
    if (Math.abs(this.slide) > 0.06) return '甩尾';
    if (this.wheelie > 0.06) return '翹孤輪';
    if (this.stand > 0.1) return '抽車';
    if (this.tuck > 0.1) return '低趴';
    if (Math.abs(this.lean) > 0.39) return '壓車過彎';
    return '';
  }
  items: Marker[];
  rivals = Array.from({ length: 10 }, (_, i) => ({
    s: 34 + i * 131,
    x: i % 2 ? -1.65 : 1.65,
    speed: 6.3 + (i % 3) * 0.81,
  }));
  readonly route: (typeof routes)[RouteId];
  power = 0;
  standingWatts = 0;
  get altitude() {
    return this.route.datum + this.route.elevation(this.s);
  }
  get section() {
    const sights = this.route.sights;
    for (let i = sights.length - 1; i > 0; i--) if (this.s >= sights[i].start) return sights[i].section;
    return sights[0].section;
  }
  get passingLandmark() {
    return this.gates > 0 && this.s - this.route.sights[this.gates - 1].at < 27;
  }
  get zone() {
    switch (this.route.id) {
      case 'okinawa':
        return this.s < 450 ? 0 : 1;
      case 'london':
        return (this.s >= 420 && this.s < 1000) || (this.s >= 1950 && this.s < 2250) ? 1 : 0;
      case 'france':
        return this.s < 480 ? 1 : 0;
      case 'taipei':
        return 0;
      case 'iceland':
        return (this.s >= 660 && this.s <= 825) || this.s >= 1100 ? 1 : 0;
      default:
        return zoneAt(this.s);
    }
  }
  get slope() {
    return this.route.grade(this.s);
  }
  get kph() {
    return this.speed * 3.6;
  }
  get message() {
    return this.elapsed < this.until ? this.notice : '';
  }
  constructor(
    public p: Profile,
    private event: (type: EventName) => void,
  ) {
    this.route = routes[p.route];
    this.items = markers(p.route);
  }
  notify(text: string, t = 1.65) {
    this.notice = text;
    this.until = this.elapsed + t;
  }
  reward(n: number) {
    this.earned += n;
    this.p.coins += n;
    this.p.earned += n;
  }
  private move(dt: number, keys: Input) {
    const ready = !this.hurt && !keys.brake;
    const wantHop = keys.hop && !this.hopHeld;
    const wantDrift = keys.drift && !this.driftHeld;
    const wantLift = keys.wheelie && !this.wheelieHeld;
    this.hopHeld = !!keys.hop;
    this.driftHeld = !!keys.drift;
    this.wheelieHeld = !!keys.wheelie;
    this.hopCooldown = Math.max(0, this.hopCooldown - dt);
    this.landing = Math.max(0, this.landing - dt * 5);
    if (!keys.stand && !keys.drift && !keys.wheelie && this.stamina > 12) this.spent = false;
    if (wantHop && !this.jumping && !this.hopCooldown) {
      if (!ready || this.wheelie > 0 || this.slide !== 0) this.notify('雙輪回正後再兔跳', 1);
      else if (this.stamina < hopCost) this.notify('兔跳需要 14 點體力', 1);
      else {
        this.jumpTime = 0;
        this.hopCooldown = preload + flight + 0.48;
        this.stamina -= hopCost;
      }
    }
    // 先預壓，再以拋物線離地。前輪先抬，接著提起後輪，落地時屈膝。
    if (this.jumping) {
      this.jumpTime += dt;
      const t = clamp((this.jumpTime - preload) / flight, 0, 1);
      this.air = Math.sin(t * Math.PI);
      this.airHeight = 4.905 * flight * flight * t * (1 - t);
      this.jumpPitch = 0.2 * Math.sin(t * 2 * Math.PI) + 0.055 * this.air;
      if (t >= 1) {
        this.jumpTime = -1;
        this.air = this.airHeight = this.jumpPitch = 0;
        this.landing = 1;
      }
    }
    this.crouch = this.jumping
      ? clamp(1 - Math.abs(this.jumpTime - preload) / preload, 0, 1)
      : 0.72 * Math.sin(this.landing * Math.PI);
    const free = ready && !this.jumping && this.landing < 0.45;
    const canWork = free && !this.spent && this.stamina > 0;
    if (wantDrift && this.kph < 12) this.notify('甩尾需達 12 km/h', 1.1);
    if (wantLift && this.kph < 4) this.notify('翹孤輪需達 4 km/h', 1.1);
    if ((wantLift || wantDrift) && this.spent) this.notify('鬆開技巧鍵，恢復體力', 1.1);
    const sliding = canWork && keys.drift && !this.wheelie && this.kph >= (this.skidTime ? 6 : 12);
    if (sliding) {
      if (!this.skidTime) this.skidDirection = keys.steer || (this.x > 0 ? -1 : 1);
      if (keys.steer) this.skidDirection = keys.steer;
      this.skidTime += dt;
    } else this.skidTime = 0;
    this.slide = approach(this.slide, sliding ? this.skidDirection : 0, dt * (sliding ? 4.7 : 4));
    const lifting = canWork && keys.wheelie && !this.slide && this.kph >= 4;
    this.balanceTime = lifting ? this.balanceTime + dt : 0;
    this.wheelie = approach(this.wheelie, lifting ? 1 : 0, dt * (lifting ? 2.55 : keys.brake ? 5.6 : 3.12));
    const normal = free && !this.slide && !this.wheelie;
    const rising = canWork && normal && keys.stand;
    const coasting = normal && !rising && keys.tuck && !keys.sprint;
    this.stand = approach(this.stand, rising ? 1 : 0, dt * 4.5);
    this.tuck = approach(this.tuck, coasting ? 1 : 0, dt * 4);
    this.pedaling =
      !keys.brake &&
      !this.jumping &&
      !this.slide &&
      !coasting &&
      !!(keys.pedal || keys.sprint || keys.stand || lifting || this.p.auto);
    if (!keys.sprint && this.stamina > 12) this.exhausted = false;
    this.sprinting = this.pedaling && !!normal && keys.sprint && !this.exhausted;
    const effort =
      (this.sprinting ? 13 / (1 + 0.12 * this.p.kit.jersey) : 0) +
      (rising ? 6 : 0) +
      (lifting ? 10 + Math.min(12, this.balanceTime * 2) : 0) +
      (sliding ? 5 : 0);
    const recovery = (this.pedaling ? 4.2 : 7) * (1 + 0.15 * this.p.kit.helmet);
    this.stamina = clamp(this.stamina + dt * (effort ? -effort : this.jumping ? 0 : recovery), 0, 100);
    if (!this.stamina && effort > 0) {
      this.spent = true;
      this.exhausted = true;
      this.notify('鬆開按鍵，恢復體力', 1.4);
    }
    // 根據路線曲率與側向移動調整傾角，離地時沿用起跳方向。
    const bend = (this.route.heading(this.s + 1) - this.route.heading(this.s - 1)) * 0.5;
    const leanTarget = clamp(
      (Math.atan((bend * this.speed * this.speed) / 9.81) / 0.55 + this.vx * 0.15 + this.slide * 0.43) *
        (1 - this.wheelie * 0.85),
      -1,
      1,
    );
    this.lean = approach(this.lean, leanTarget, dt * (this.jumping ? 0.45 : 3.9));
  }
  advance(dt: number, keys: Input) {
    if (this.finished) return;
    const kit = this.p.kit;
    const previous = this.s;
    this.elapsed += dt;
    this.hurt = Math.max(0, this.hurt - dt);
    this.move(dt, keys);
    this.draft = false;
    for (const rider of this.rivals) {
      rider.s += rider.speed * dt;
      const gap = rider.s - this.s;
      if (gap > 1.8 && gap < 12 && Math.abs(rider.x - this.x) < 1.05) this.draft = true;
      if (Math.abs(gap) < 4.8 && Math.abs(rider.x - this.x) < 1) {
        rider.x += ((rider.x > this.x ? 1 : -1) * 1.07 + this.x - rider.x) * Math.min(1, dt * 6);
        rider.x = clamp(rider.x, -3.5, 3.5);
      }
    }
    // 以瓦特換算驅動力，計入坡度、滾阻、風阻與跟車效益。
    const climbing = this.stand * (185 + 5100 * clamp(this.slope, 0, 0.09));
    const power = this.pedaling
      ? (310 + climbing) * (1 + 0.06 * kit.bike) + (this.sprinting ? 670 * (1 + 0.1 * kit.shoes) : 0)
      : 0;
    this.power = Math.round(power);
    this.standingWatts = this.pedaling ? Math.round(climbing * (1 + 0.06 * kit.bike)) : 0;
    const drag = 1 - 0.54 * this.tuck + 0.12 * this.stand + 0.52 * this.wheelie + 0.54 * Math.abs(this.slide);
    const aero = 0.196 * drag * (1 - 0.06 * kit.wheels) * (this.draft ? 0.58 : 1) * this.speed * this.speed;
    const resistance = this.airHeight > 0 ? 0 : 3.4 / 78 + (keys.brake ? 6.5 : 2.85 * Math.abs(this.slide));
    const acceleration = (power / Math.max(this.speed, 2.3) - aero) / 78 - 9.81 * this.slope - resistance;
    this.speed = clamp(this.speed + dt * acceleration, 0, 23);
    const steer = keys.steer * (1 - 0.72 * this.wheelie) + this.slide * (keys.steer ? 0.39 : 0.54);
    const response = this.airHeight > 0 ? 0 : this.slide ? 5 : 9;
    this.vx += (steer * Math.min(3.85, this.speed * 0.54) - this.vx) * (1 - Math.exp(-dt * response));
    this.x = clamp(this.x + this.vx * dt, -3.35, 3.35);
    if (Math.abs(this.x) >= 3.35) this.vx = 0;
    this.s = Math.min(distance, this.s + this.speed * dt);
    this.p.meters += this.s - previous;
    this.top = Math.max(this.top, this.kph);
    this.p.maxSpeed = Math.max(this.top, this.p.maxSpeed);
    const roll = (this.s - previous) / 0.337;
    this.wheel += roll;
    this.rearWheel += roll * (1 - Math.abs(this.slide));
    if (this.pedaling) this.crank += dt * Math.min(this.sprinting ? 11.8 : 9.2, 3 + this.speed * 0.64);
    for (const item of this.items) {
      if (item.taken || item.s < previous || item.s > this.s) continue;
      if (item.type === 'cone') {
        if (Math.abs(item.x - this.x) >= 0.5) continue;
        if (this.airHeight - 0.5 * Math.abs(Math.sin(this.jumpPitch)) >= 0.67) {
          if (this.lastClear !== item.s) {
            this.lastClear = item.s;
            this.clears++;
            this.reward(5);
            this.notify('兔跳越障  ＋5', 1.4);
            this.event('coin');
          }
        } else if (!this.hurt) {
          this.hurt = 1.1;
          this.speed *= 0.52;
          this.chain = 0;
          this.notify('碰到路錐，速度下降', 1.1);
          this.event('hit');
        }
      } else if (Math.abs(item.x - this.x) < 0.91) {
        item.taken = true;
        this.chain++;
        const bonus = this.chain % 6 === 0;
        this.reward(bonus ? 10 : 3);
        if (bonus) this.notify(this.chain + ' 連擊  ＋10', 1.1);
        this.event('coin');
      } else this.chain = 0;
    }
    const sights = this.route.sights;
    if (this.gates < sights.length && this.s >= sights[this.gates].at) {
      this.reward(30);
      this.notify(sights[this.gates].name + '  ＋30', 2.8);
      this.p[this.route.stamps] |= sights[this.gates++].stamp;
      this.event('gate');
    }
    if (this.s >= distance) {
      this.finished = true;
      this.p.rides++;
      this.p[this.route.count]++;
      const best = this.route.best;
      this.record = !this.p[best] || this.elapsed < this.p[best];
      if (this.record) this.p[best] = this.elapsed;
      this.reward(80);
      this.event('finish');
    }
  }
}
