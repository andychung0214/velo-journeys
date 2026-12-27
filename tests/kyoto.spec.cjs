const { test, expect } = require('@playwright/test');
const button = (page, name) => page.getByRole('button', { name, exact: true });
const profileKey = 'velo-journeys-v1';
const progress = (page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key)), profileKey);
const okinawa = {
  id: 'okinawa',
  name: '沖繩',
  country: 'JAPAN',
  section: '首里',
  altitude: 17,
  climb: 42,
  landmarks: ['首里城', '殘波岬燈塔', '萬座毛', '古宇利大橋'],
};
const kyoto = {
  id: 'kyoto',
  name: '京都',
  country: 'JAPAN',
  section: '東山',
  altitude: 48,
  climb: 34,
  landmarks: ['八坂塔', '鴨川', '金閣寺', '伏見稻荷大社'],
};
const london = {
  id: 'london',
  name: '倫敦',
  country: 'UK',
  section: '西敏',
  altitude: 7,
  climb: 25,
  landmarks: ['大笨鐘', '倫敦眼', '聖保羅大教堂', '倫敦塔橋'],
};
const iceland = {
  id: 'iceland',
  name: '冰島',
  country: 'ICELAND',
  section: '雷克雅維克',
  altitude: 14,
  climb: 57,
  landmarks: ['哈爾格林姆教堂', '斯科加瀑布', '雷尼斯黑沙灘', '教堂山'],
};
const france = {
  id: 'france',
  name: '法國',
  country: 'FRANCE',
  section: '塞納河岸',
  altitude: 32,
  climb: 35,
  landmarks: ['艾菲爾鐵塔', '羅浮宮', '協和廣場', '凱旋門'],
};
const taipei = {
  id: 'taipei',
  name: '台北',
  country: 'TAIWAN',
  section: '北門',
  altitude: 8,
  climb: 33,
  landmarks: ['北門', '中正紀念堂', '國父紀念館', '台北101'],
};
const destinations = [okinawa, kyoto, london, iceland, france, taipei];

async function seedProfile(page, profile, key = profileKey) {
  await page.addInitScript(
    ({ key, profile }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(profile));
    },
    { key, profile },
  );
}

async function checkDestination(page, { id, name, country, climb }) {
  await expect(page.getByRole('heading', { name: id.toUpperCase(), exact: true })).toBeVisible();
  await expect(page.locator('main')).toHaveAttribute('data-route', id);
  await expect(page.locator('.country .nation')).toHaveText(country);
  await expect(page.locator('.metrics [title="累積爬升"]')).toHaveText(climb + ' m');
  await expect(page.locator('.metrics [title="路線距離"]')).toHaveText(/^\s*2\.4\s*km\s*$/);
  await expect(page.locator('.metrics [title="途經地標"]')).toHaveText(/^\s*4\s*地標\s*$/);
  await expect(page.locator('.locations button[aria-pressed="true"]')).toHaveAttribute(
    'aria-label',
    '切換至' + name,
  );
}

async function decodeBackgrounds(locator) {
  return locator.evaluateAll((elements) =>
    Promise.all(
      elements.map(async (element) => {
        const url = getComputedStyle(element).backgroundImage.match(/url\("(.+?)"\)/)?.[1];
        if (!url) throw new Error('缺少背景圖片 ' + element.className);
        const image = new Image();
        image.src = url;
        await image.decode();
        return {
          file: new URL(url).pathname.split('/').pop(),
          width: image.naturalWidth,
          height: image.naturalHeight,
        };
      }),
    ),
  );
}

async function checkJournal(page, { id, name, landmarks }, stamps) {
  await button(page, '路線資訊').click();
  await expect(page.getByRole('dialog')).toHaveAccessibleName(name + '路線');
  await expect(page.locator('.journal h3')).toHaveText(landmarks);
  const cards = await decodeBackgrounds(page.locator('.journal .art'));
  if (id === 'kyoto') {
    expect(cards.map((card) => card.file)).toEqual([
      'journal.webp',
      'journal.webp',
      'kinkaku.webp',
      'journal.webp',
    ]);
    expect(cards[2].width).toBeGreaterThanOrEqual(600);
  } else {
    expect(cards.map((card) => card.file)).toEqual(landmarks.map((_, i) => id + '-' + i + '.webp'));
  }
  if (stamps) await expect(page.locator('.journal .art span')).toHaveText(stamps);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
}

async function checkAltitude(page) {
  const altitude = page.locator('.hud .altitude');
  await expect(altitude).toBeInViewport();
  await expect(altitude).toContainText(/海拔\s*[+-]?\d+(?:\.\d+)?\s*m/);
}

async function checkStandingPower(page) {
  await expect(page.locator('.floating')).toContainText(/(?=.*抽車)(?=.*[1-9]\d*\s*W)/s);
}

test('桌機、平板、手機與橫向窄螢幕預設顯示沖繩，能切換六條路線並載入各地地標圖片', async ({ page }) => {
  test.setTimeout(180000);
  await page.goto('./');
  for (const [width, height] of [
    [1440, 900],
    [768, 1024],
    [375, 812],
    [667, 375],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(page.locator('.locations button')).toHaveCount(destinations.length);
    for (const route of destinations) {
      await test.step(width + '×' + height + ' ' + route.name, async () => {
        const select = button(page, '切換至' + route.name);
        await expect(select).toBeInViewport({ ratio: 1 });
        if (route !== okinawa) await select.click();
        await checkDestination(page, route);
        const [cover] = await decodeBackgrounds(page.locator('main'));
        const portrait = route === kyoto && width / height <= 0.8;
        expect(cover.file).toBe(route.id + (portrait ? '-portrait.webp' : '.webp'));
        if (route === kyoto) expect(cover.width > cover.height).toBe(!portrait);
        const box = await button(page, '開始騎乘').boundingBox();
        expect(box.y).toBeGreaterThan(40);
        expect(box.y + box.height).toBeLessThan((await page.locator('nav').boundingBox()).y);
        expect(await page.locator('nav').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
        await checkJournal(page, route);
      });
    }
    await button(page, '切換至沖繩').click();
    await checkDestination(page, okinawa);
  }
  await button(page, '操作說明').click();
  await expect(page.getByRole('dialog')).toContainText('衝刺');
});

test('重新整理保留所選路線，六地的到訪印章、最佳成績與完騎次數互不影響', async ({ page }) => {
  const records = {
    rides: 21,
    okinawaStamps: 1,
    okinawaBest: 181,
    okinawaRides: 1,
    stamps: 7,
    best: 202,
    kyotoRides: 2,
    londonStamps: 6,
    londonBest: 223,
    londonRides: 3,
    icelandStamps: 9,
    icelandBest: 244,
    icelandRides: 4,
    franceStamps: 5,
    franceBest: 188,
    franceRides: 5,
    taipeiStamps: 10,
    taipeiBest: 237,
    taipeiRides: 6,
  };
  await seedProfile(page, { route: 'okinawa', ...records, music: false, sound: false });
  await page.goto('./');
  await checkJournal(page, okinawa, ['已到訪', '02', '03', '04']);
  for (const [route, stamps, best, rides] of [
    [kyoto, ['已到訪', '已到訪', '03', '已到訪'], '03:22', '2'],
    [london, ['01', '已到訪', '已到訪', '04'], '03:43', '3'],
    [iceland, ['已到訪', '02', '03', '已到訪'], '04:04', '4'],
    [france, ['已到訪', '02', '已到訪', '04'], '03:08', '5'],
    [taipei, ['01', '已到訪', '03', '已到訪'], '03:57', '6'],
    [okinawa, ['已到訪', '02', '03', '04'], '03:01', '1'],
  ]) {
    await button(page, '切換至' + route.name).click();
    await checkDestination(page, route);
    expect(await progress(page)).toMatchObject({ route: route.id, ...records });
    await page.reload();
    await checkDestination(page, route);
    await checkJournal(page, route, stamps);
    await button(page, '騎乘紀錄').click();
    const rows = page.getByRole('dialog').locator('.setting');
    await expect(rows.filter({ hasText: route.name + '最佳成績' }).locator('b')).toContainText(best);
    await expect(rows.filter({ hasText: route.name + '完騎次數' }).locator('b')).toHaveText(rides);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  }
});

test('四地版存檔升級後保留原路線、代幣和裝備，法國與台北從零開始', async ({ page }) => {
  const old = {
    route: 'iceland',
    coins: 217,
    owned: { bike: 4, wheels: 2 },
    kit: { bike: 3, wheels: 2 },
    rides: 10,
    kyotoRides: 1,
    best: 190,
    stamps: 3,
    okinawaRides: 2,
    okinawaBest: 210,
    okinawaStamps: 5,
    londonRides: 3,
    londonBest: 220,
    londonStamps: 11,
    icelandRides: 4,
    icelandBest: 230,
    icelandStamps: 15,
  };
  await seedProfile(page, old);
  await page.goto('./');
  await checkDestination(page, iceland);
  await expect(page.locator('.wallet')).toContainText('217');
  for (const route of [france, taipei]) {
    await button(page, '切換至' + route.name).click();
    await checkDestination(page, route);
    await checkJournal(page, route, ['01', '02', '03', '04']);
    await button(page, '騎乘紀錄').click();
    const rows = page.getByRole('dialog').locator('.setting');
    await expect(rows.filter({ hasText: route.name + '最佳成績' }).locator('b')).toContainText('—');
    await expect(rows.filter({ hasText: route.name + '完騎次數' }).locator('b')).toHaveText('0');
    await page.keyboard.press('Escape');
  }
  await button(page, '切換至冰島').click();
  await page.reload();
  await checkDestination(page, iceland);
  expect(await progress(page)).toMatchObject({
    ...old,
    franceStamps: 0,
    franceBest: 0,
    franceRides: 0,
    taipeiStamps: 0,
    taipeiBest: 0,
    taipeiRides: 0,
  });
});

test('首次沿用舊版京都進度，後續優先讀取新存檔且保留原始進度', async ({ page }) => {
  // 只有遷移案例會寫入舊版儲存鍵。
  const legacyKey = 'velo-kyoto-v1';
  const legacy = { coins: 213, stamps: 7, owned: { bike: 2 }, kit: { bike: 1 } };
  await seedProfile(page, legacy, legacyKey);
  await page.goto('./');
  await expect(page.locator('.wallet')).toContainText('213');
  await button(page, '全部靜音').click();
  expect(await progress(page)).toMatchObject({ ...legacy, sound: false, music: false, okinawaStamps: 0 });
  expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), legacyKey)).toEqual(legacy);
  await page.reload();
  await expect(button(page, '開啟聲音')).toBeVisible();
});

test('切換音效和配色不會被舊分頁覆寫', async ({ page, context }) => {
  await page.goto('./');
  const tab = await context.newPage();
  await tab.goto('./');
  await button(tab, '全部靜音').waitFor();
  await button(page, '全部靜音').click();
  await expect(button(tab, '開啟聲音')).toBeVisible();
  await tab.goto('about:blank');
  await button(page, '設定').click();
  await button(page, '倫敦藍').click();
  await page.reload();
  await expect(button(page, '開啟聲音')).toBeVisible();
  expect((await progress(page)).color).toBe(3);
});

test('旋轉車手、預覽、解鎖、換回原裝及重新載入', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  // 專用測試存檔，驗證消費、裝備和重新載入。
  await seedProfile(page, { coins: 300, earned: 300 });
  await page.goto('./');
  await button(page, '裝備車庫').click();
  await button(page, '旋轉車手').click();
  await expect(button(page, '森林綠')).toHaveAttribute('aria-pressed', 'true');
  await button(page, '倫敦藍').click();
  await page.locator('.slots button').filter({ hasText: '車衣' }).click();
  await expect(button(page, '森林綠')).toHaveAttribute('aria-pressed', 'true');
  await button(page, '酒紅色').click();
  await button(page, '聰穎黃').click();
  await expect(page.locator('.wallet')).toContainText('300');
  await page.locator('.slots button').filter({ hasText: '公路車' }).click();
  await expect(button(page, '倫敦藍')).toHaveAttribute('aria-pressed', 'true');
  const levels = page.locator('.levels button');
  await expect(levels).toHaveCount(5);
  await levels.nth(2).click();
  await expect(page.locator('.primary')).toBeDisabled();
  await levels.nth(1).click();
  await page.locator('.primary').click();
  await expect(page.locator('.wallet')).toContainText('120');
  expect((await progress(page)).kit.bike).toBe(1);
  await page.reload();
  await button(page, '裝備車庫').click();
  await expect(levels.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await levels.nth(2).click();
  await expect(page.locator('.primary')).toBeDisabled();
  await expect(page.locator('.primary')).toContainText('330');
  await levels.nth(0).click();
  await button(page, '套用裝備').click();
  expect((await progress(page)).coins).toBe(120);
  expect((await progress(page)).kit).toMatchObject({ bike: 0, bikeColor: 2, jerseyColor: 3 });
});

test('五個裝備欄位各有五級，逐級購買最高等級後換路線仍可使用', async ({ page }) => {
  const coins = 20000;
  await seedProfile(page, { coins, earned: coins, route: 'okinawa', music: false, sound: false });
  await page.goto('./');
  await button(page, '裝備車庫').click();
  const slots = page.locator('.slots button');
  const levels = page.locator('.levels button');
  const purchase = page.locator('.locker .primary');
  await expect(slots).toHaveCount(5);
  for (const slot of await slots.all()) {
    await slot.click();
    await expect(levels).toHaveCount(5);
    await expect(levels.locator('b')).toHaveText(['LV.1', 'LV.2', 'LV.3', 'LV.4', 'LV.5']);
    const prices = await levels.locator('small').allTextContents();
    expect(prices).toHaveLength(5);
    let previous = 0;
    for (const text of prices.slice(1)) {
      const price = Number(text.replace(/\D/g, ''));
      expect(price).toBeGreaterThan(previous);
      previous = price;
    }
  }
  await slots.filter({ hasText: '公路車' }).click();
  await levels.nth(4).click();
  await expect(purchase).toBeDisabled();
  await expect(page.locator('.wallet')).toContainText(String(coins));
  let balance = coins;
  for (let level = 1; level <= 4; level++) {
    const choice = levels.nth(level);
    const price = Number((await choice.locator('small').textContent()).replace(/\D/g, ''));
    expect(price).toBeGreaterThan(0);
    await choice.click();
    await expect(purchase).toBeEnabled();
    await purchase.click();
    balance -= price;
    await expect(choice).toContainText('使用中');
    expect(await progress(page)).toMatchObject({
      coins: balance,
      owned: { bike: level },
      kit: { bike: level },
    });
  }
  await button(page, '主選單').click();
  await button(page, '切換至京都').click();
  await page.reload();
  await button(page, '裝備車庫').click();
  await expect(levels.nth(4)).toContainText('使用中');
  await levels.first().click();
  await button(page, '套用裝備').click();
  await levels.nth(4).click();
  await button(page, '套用裝備').click();
  expect(await progress(page)).toMatchObject({
    route: 'kyoto',
    coins: balance,
    owned: { bike: 4 },
    kit: { bike: 4 },
  });
});

test('配樂在操作後循環播放，音效與音樂能獨立控制', async ({ page }) => {
  await page.addInitScript(() => {
    const AudioElement = window.Audio;
    window.Audio = class extends AudioElement {
      constructor(...args) {
        super(...args);
        window.player = this;
      }
    };
  });
  await page.goto('./');
  expect(await page.evaluate(() => !!window.player)).toBe(false);
  await button(page, '設定').click();
  await page.waitForFunction(() => window.player?.currentTime > 0.1);
  expect(await page.evaluate(() => window.player.loop)).toBe(true);
  await page.getByRole('switch', { name: '背景音樂' }).click();
  await page.waitForFunction(() => window.player.paused);
  expect(await progress(page)).toMatchObject({ music: false, sound: true });
  await page.getByRole('switch', { name: '音效', exact: true }).click();
  await page.getByRole('switch', { name: '背景音樂' }).click();
  await page.waitForFunction(() => !window.player.paused);
  expect(await progress(page)).toMatchObject({ music: true, sound: false });
  await page.reload();
  await button(page, '設定').click();
  await expect(page.getByRole('switch', { name: '背景音樂' })).toBeChecked();
  await expect(page.getByRole('switch', { name: '音效', exact: true })).not.toBeChecked();
});

test('從沖繩路線資訊出發，輪流進入六條 3D 賽道檢查海拔、收幣、視角、暫停與保留進度', async ({ page }) => {
  test.setTimeout(480000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await page.setViewportSize({ width: 640, height: 380 });
  await page.goto('./');
  await button(page, '路線資訊').click();
  await expect(page.locator('.journal h3')).toHaveText(okinawa.landmarks);
  await button(page.getByRole('dialog'), '開始騎乘').click();
  await expect(page.locator('.hud')).toBeVisible({ timeout: 60000 });
  await checkAltitude(page);
  await expect(page.locator('.progress b')).toHaveCount(4);
  await page.keyboard.down('Space');
  await expect(page.locator('.hud .wallet')).toContainText(/[1-9]\d*/, { timeout: 80000 });
  await page.keyboard.up('Space');
  await page.keyboard.press('c');
  await page.keyboard.press('p');
  await expect(button(page, '繼續騎乘')).toBeVisible();
  const saved = await progress(page);
  expect(saved.route).toBe('okinawa');
  expect(saved.coins).toBeGreaterThan(0);
  expect(saved.camera).toBe(1);
  await button(page, '繼續騎乘').click();
  await checkAltitude(page);
  await button(page, '暫停').click();
  await button(page, '結束騎乘，保留代幣').click();
  for (const route of [...destinations.slice(1), okinawa]) {
    await button(page, '切換至' + route.name).click();
    await checkDestination(page, route);
    await button(page, '開始騎乘').click();
    await expect(page.locator('.track strong')).toHaveText(route.section, { timeout: 60000 });
    await expect(page.locator('canvas.scene')).toHaveAttribute('aria-label', route.name + ' 3D 賽道與車手');
    await expect(page.locator('.altitude')).toHaveText('海拔 ' + route.altitude + ' m');
    await expect(page.locator('.progress b')).toHaveCount(4);
    await button(page, '暫停').click();
    await button(page, '結束騎乘，保留代幣').click();
    await checkDestination(page, route);
  }
  await page.reload();
  await checkDestination(page, okinawa);
  expect((await progress(page)).route).toBe('okinawa');
  await expect(page.locator('.wallet')).toContainText(/[1-9]\d*/);
  expect((await progress(page)).coins).toBeGreaterThanOrEqual(saved.coins);
  await button(page, '騎乘紀錄').click();
  await expect(page.getByRole('dialog')).toContainText('累積里程');
  expect(errors).toEqual([]);
});

test('京都賽道首幀與高畫質使用原生 1920×1080，縮小視窗後符合 1280×720', async ({ page }) => {
  test.setTimeout(180000);
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('./');
  await button(page, '切換至京都').click();
  await expect(page.getByRole('heading', { name: 'KYOTO' })).toBeVisible();
  // 騎乘資訊首次出現時，第 1 幀已繪製完畢。立即記錄實際像素，避免輪詢時自動降階。
  const capture = await page.locator('canvas.scene').evaluateHandle((canvas) => {
    const read = () => {
      const gl = canvas.getContext('webgl2');
      return {
        canvas: [canvas.width, canvas.height],
        buffer: [gl.drawingBufferWidth, gl.drawingBufferHeight],
      };
    };
    const state = { first: null, read };
    const observer = new MutationObserver(() => {
      if (!document.querySelector('.hud')) return;
      observer.disconnect();
      state.first = read();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return state;
  });
  const fullHD = { canvas: [1920, 1080], buffer: [1920, 1080] };
  const currentSize = () => capture.evaluate((state) => state.read());
  await button(page, '開始騎乘').click();
  await expect(page.locator('.hud')).toBeVisible({ timeout: 90000 });
  await expect(page.locator('.track strong')).toContainText('東山');
  await checkAltitude(page);
  await page.keyboard.press('p');
  expect(await capture.evaluate((state) => state.first)).toEqual(fullHD);
  await button(page, '設定').click();
  await expect(button(page, '自動')).toHaveClass(/\bchosen\b/);
  await button(page, '流暢').click();
  await expect(page.locator('.quality-info')).toContainText('1280 × 720');
  await button(page, '高畫質').click();
  await expect(button(page, '高畫質')).toHaveClass(/\bchosen\b/);
  await expect(page.locator('.quality-info')).toContainText('1920 × 1080');
  await page.keyboard.press('Escape');
  await button(page, '繼續騎乘').click();
  await expect(page.locator('.hud')).toBeVisible();
  // 先等高畫質生效，再暫停以減少軟體繪圖負擔。暫停期間視窗縮放仍會觸發重繪。
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => resolve())));
  await page.keyboard.press('p');
  await expect(button(page, '繼續騎乘')).toBeVisible();
  expect(await currentSize()).toEqual(fullHD);
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect.poll(currentSize).toEqual({ canvas: [1280, 720], buffer: [1280, 720] });
  await capture.dispose();
});

const technique = (page, key) => page.locator(`.techniques button[data-key="Key${key}"]`);
const pressed = (page, key, active) =>
  expect(technique(page, key)).toHaveAttribute('aria-pressed', String(active));
const speed = (page) =>
  expect.poll(async () => parseInt(await page.locator('.hud .speed').textContent(), 10), { timeout: 60000 });

// 先開始觀察短暫的兔跳狀態，以免軟體繪圖時兩次輪詢之間已經落地。
async function expectHop(page, trigger) {
  const hop = technique(page, 'K');
  await hop.evaluate((element) => {
    const observer = new MutationObserver(() => {
      if (element.getAttribute('aria-pressed') === 'true') {
        element.dataset.observedHop = 'true';
        observer.disconnect();
      }
    });
    observer.observe(element, { attributes: true, attributeFilter: ['aria-pressed'] });
  });
  await trigger();
  await expect(hop).toHaveAttribute('data-observed-hop', 'true');
  await pressed(page, 'K', false);
}

async function startTechniques(page, auto) {
  // 降低軟體繪圖負擔，仍透過實際騎乘達到各技巧的速度門檻。
  await seedProfile(page, { auto, route: 'okinawa', sound: false, music: false, quality: 1 });
  await page.goto('./');
  await button(page, '開始騎乘').click();
  await expect(page.locator('.hud')).toBeVisible({ timeout: 60000 });
  await checkAltitude(page);
  for (const key of ['J', 'K', 'L', 'F', 'V']) {
    await expect(technique(page, key)).toBeInViewport({ ratio: 0.99 });
    await pressed(page, key, false);
  }
}

test('鍵盤技巧需符合速度門檻，點按兔跳及按住其他技巧後能回正', async ({ page }) => {
  test.setTimeout(180000);
  await page.setViewportSize({ width: 1024, height: 576 });
  await startTechniques(page, false);
  for (const [key, hint] of [
    ['J', '甩尾需達 12 km/h'],
    ['L', '翹孤輪需達 4 km/h'],
  ]) {
    await page.keyboard.down('Key' + key);
    await expect(page.locator('.hud')).toContainText(hint);
    await pressed(page, key, false);
    await page.keyboard.up('Key' + key);
  }
  await expectHop(page, () => page.keyboard.press('KeyK'));
  await page.keyboard.down('KeyF');
  await pressed(page, 'F', true);
  await checkStandingPower(page);
  await speed(page).toBeGreaterThanOrEqual(18);
  await page.keyboard.up('KeyF');
  await pressed(page, 'F', false);
  await expect(page.locator('.move-label')).toHaveCount(0);
  for (const key of ['J', 'L', 'V']) {
    await page.keyboard.down('Key' + key);
    await pressed(page, key, true);
    await page.keyboard.up('Key' + key);
    await pressed(page, key, false);
  }
});

test.describe('手機技巧操作', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test('單指兔跳、長按技巧、雙指煞車與觸控取消', async ({ page, context }) => {
    test.setTimeout(180000);
    await startTechniques(page, true);
    const cdp = await context.newCDPSession(page);
    // 透過瀏覽器派送多點觸控，讓瀏覽器判斷落點、分配 pointerId 並處理指標捕捉。
    const finger = async (target, id = 1) => {
      const { x, y, width, height } = await target.boundingBox();
      return { id, x: x + width / 2, y: y + height / 2 };
    };
    const touch = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    await expectHop(page, () => technique(page, 'K').tap());
    const stand = await finger(technique(page, 'F'));
    await touch('touchStart', stand);
    await pressed(page, 'F', true);
    await checkStandingPower(page);
    await speed(page).toBeGreaterThanOrEqual(18);
    await touch('touchEnd');
    await pressed(page, 'F', false);
    await expect(page.locator('.move-label')).toHaveCount(0);
    const wheelie = await finger(technique(page, 'L'));
    await touch('touchStart', wheelie);
    await pressed(page, 'L', true);
    await touch('touchStart', wheelie, await finger(button(page, '煞車'), 2));
    await pressed(page, 'L', false);
    await speed(page).toBe(0);
    await touch('touchEnd');
    await speed(page).toBeGreaterThanOrEqual(16);
    await pressed(page, 'L', false);
    for (const key of ['J', 'V']) {
      await touch('touchStart', await finger(technique(page, key)));
      await pressed(page, key, true);
      await touch('touchCancel');
      await pressed(page, key, false);
    }
    await cdp.detach();
  });
});
