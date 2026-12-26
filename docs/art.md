# 美術製作說明

騎乘及車庫中的模型均使用 Three.js 即時繪製。車手四肢以反向運動學配合曲柄、握把與座墊，京町家、燈籠、五重塔、京都塔及鳥居由程式產生幾何形狀。樹皮、葉叢與遠山天空使用自製材質。地形、地標位置和比例採藝術設計，未使用實地掃描。環境及提示音透過 Web Audio 即時合成。

封面與京都路線的部分卡片由 ImageGen 製作。沖繩的四張地標卡與京都的金閣寺卡直接取景於遊戲場景。圖片均以 WebP 格式提供。

## 沖繩海岸

`public/okinawa.webp` 為 ImageGen 製作的橫式封面。畫面右側是身著森林綠車衣的騎士，前方有白色燈塔，海岸公路旁可見棕櫚和朱槿。`public/okinawa-sky.webp` 是同樣以 ImageGen 製作的藍天與積雲材質，貼於天空球內側。

`src/game/okinawa-landmarks.ts` 與相關幾何檔案建構朱紅的首里城正殿、殘波岬燈塔、萬座毛海蝕拱門與古宇利大橋。首里城的建築特徵參考[沖繩官方旅遊指南](https://visitokinawajapan.com/discover/world-heritage-top/shurijo-castle-park/)。道路、地形和里程皆依遊戲節奏調整。海面以兩層波紋模擬水色變化與反光，橋面與車手位置使用相同的道路曲線。

`public/okinawa-0.webp` 至 `public/okinawa-3.webp` 是以遊戲的 Three.js 引擎直接繪製的 720 × 900 地標卡，依序從模擬里程 133、726、1,302、1,828 公尺附近取景。

## 京都美術

## 橫式封面 `public/kyoto.webp`

Use case: photorealistic-natural. Create a widescreen 16:9 high-resolution, cinematic AAA open world cycling game cover background artwork, 2048x1152. Pure edge to edge scene, NO graphics, NO UI, NO overlays, NO text. Extraordinary lifelike sports photography finish, realistic lush Kyoto, Japan in spring on a dry luminous late afternoon.
Precise composition: Dynamic low camera following BEHIND a single athletic adult Japanese road racing cyclist riding AWAY FROM camera on the RIGHT side of the image down a beautiful charcoal asphalt traditional Japanese paved street in Kyoto's atmospheric Higashiyama old town. A large powerful sharp subject in the right third, centered at 72% across frame, well inside the frame. FULL body AND BOTH WHEELS in view, from helmet about 21% down the frame to tires touching road about 88% down. Rear three-quarter view, visible drivetrain side, riding diagonally leftwards away toward the center vanishing point, hands on the drop bar hoods, realistic cycling posture, leaning forward in the saddle, showing his back. Fitted vivid red-orange short-sleeved aerodynamic cycling jersey with tiny minimalist reflective stripes and back jersey pockets, plain black bib shorts, white vented helmet, white cycling socks and white cleats, muscular toned bare calves. High-end matte black professional aero carbon road racing bicycle, drop bars, deep rim black wheels, thin tires. One cyclist only.
Spectacular authentic traditional Japanese Yasaka five story pagoda rising large in mid distance clearly silhouetted at 55 percent from left on the skyline, layers of hazy blue mountains behind, subtle wispy clouds and pale blue sky. Arching branches lush pale pink cherry blossom stretching into frame from UPPER RIGHT, framing the cyclist, a few floating petals glinting in the light. Both sides lined with close beautiful dark wood traditional Japanese machiya, wooden shutters, dark tiled eaves, a few glowing vermilion red paper lanterns, sunlit golden rooftops, subtle overhead wires. ALL LEFT third of image should be rich dark shaded old wooden shopfronts with depth in blue-black shadow, intentionally low contrast, free for game title to be overlaid later. Asphalt foreground streaks of shadows and sunlight leading toward vanishing point, delicate white road edge markings, subtle believable motion blur in near foreground. Dramatic luminous low angled golden hour sunlight from ahead around the pagoda creates warm flecks of light, luminous atmospheric haze, golden rim light and long deep indigo shadows towards camera, rich vibrant film color grade, deep blacks. Immersive, aspirational. NOT illustration or anime, not overprocessed, no typographic elements, no graphic design, no people other than cyclist, no cars.

## 直式封面 `public/kyoto-portrait.webp`

以橫式封面作為參考圖。

Adapt this same cycling game cover artwork into a native 9:19 VERTICAL PORTRAIT mobile phone wallpaper, with the same single athletic Japanese road cyclist, white helmet, vermilion jersey, bib shorts and black road bike from behind, traditional machiya, Yasaka pagoda, lanterns, sunlight, cherry blossoms, mountains and same authentic photorealistic cinematic camera and luminous moody color grade. Recompose vertically to show the ENTIRE rider, BOTH full wheels and road under him inside the frame. Make the cyclist occupy the upper right-middle of image, center at x 68%, y 40%, helmet around y 18% and tires around y 63% from top, riding away towards center. Keep pagoda fully inside frame centered at x 35%, y 24%. Widen street and extend the dark shaded asphalt foreground with long dynamic shadows and motion blur so the BOTTOM 40% of this tall image is low-contrast very dark open road in shade to allow later overlay. A few pale pink petals. The left edge is shaded traditional machiya with hanging glowing lanterns in depth. A beautiful sweeping cherry blossom branch overhang in upper-right corner. NO TEXT OR LETTERING or numbers, no overlays, NO UI.

## 地標卡片 `public/journal.webp`

Create a beautiful tourism photography triptych for a cycling game's route journal. Wide 3:2 landscape 1800x1200 image, laid out in THREE exactly equal width, perfectly flush edge-to-edge TALL VERTICAL photographs, each panel taking EXACTLY ONE THIRD of the full image width. No border, no gaps or overlaps, no words, no type, no graphics. Each photo is a different Kyoto landmark in spring in incredibly evocative warm late-afternoon sunlight, rich photorealistic travel editorial photography with clear detail. Unify all 3 images with a color palette of luminous gold, vermilion, pastel blue, cherry blossom pink and deep indigo shadows. No cyclists or people.
LEFT third: an iconic view of the Yasaka five-story wooden PAGODA framed between traditional Japanese machiya tiled houses, an old paved street leading the eye uphill, lanterns, beautiful afternoon sunlight.
CENTER third: view along Kyoto's Kamogawa river, the Kyoto Tower in distance, a low bridge, traditional riverside houses, overhead pale pink cherry blossoms, distant mountains, lovely reflections in rippling water, clear sky.
RIGHT third: Fushimi Inari shrine's iconic long tunnel of hundreds of parallel vermilion torii gates close together over a stone path, deep vermilion and orange and black alternating on either side of the trail, beautiful golden light shaft filtering in.
Make sure all three panels are precisely equally sized and aligned, balanced compositions.

## 森林綠版本

使用內建 ImageGen 更新兩張封面的車架與車衣，保留原本的季節、視角和構圖。

### 橫式封面 `public/kyoto.webp`

A precise photo color change only for the supplied image of our original video game. Change ALL of the red-orange short-sleeved cycling JERSEY of the cyclist to deep, vibrant FOREST GREEN (emerald pine green approx #146044), including both sleeves and the back pockets. Change the visible main tubes of the carbon bicycle FRAME to a rich matching forest green metallic paint. Keep all of the dark black tires and wheels, white helmet, black bib shorts, white shoes and socks exactly intact. The actual game cyclist should continue to have the same athletic build, pose, proportions, lighting and details. No numbers, no text. Preserve the EXACT wide composition, aspect ratio and photoreal cinematic Kyoto spring background, keeping all of the left third in deep shadow for the overlay, all other colors unchanged including red lanterns, warm sunlight on the right, the Yasaka five story pagoda and pink cherry blossoms. No other modifications.

### 直式封面 `public/kyoto-portrait.webp`

A precise color change only for this original game cover portrait. Preserve the precise tall vertical framing. Change ALL the red-orange short sleeved cycling jersey fabric including sleeves and pockets to deep, rich vibrant FOREST GREEN (pine green approx #146044), and the main tubes of the carbon bike frame to matching metallic forest green. Keep the black bib shorts, tires and wheel rims black, helmet white, socks and shoes white just as pictured. Keep every other color and lighting, atmospheric sunlight, lanterns, cherry blossoms, five story pagoda, pose, scale, all details of this lifelike Kyoto background composition including the dark open asphalt stretching across the bottom third of this tall image. No text or UI. Must preserve this same portrait aspect ratio and cinematic photorealism.

## 背景音樂

使用 Sound 製作原創器樂曲〈Higashiyama Tailwind〉，以電鋼琴、撥弦、弦樂和節奏組搭配騎乘。將 96 秒原始錄音的首尾以 8 秒等功率交叉淡化銜接，輸出 88 秒立體聲 MP3 循環音軌，檔案為 `public/kyoto-ride.mp3`。

## 字型與函式庫

Barlow 與 Barlow Condensed 採用 SIL Open Font License 1.1。Three.js 採用 MIT 授權。授權文字隨靜態資源一併提供。

## 金閣寺與鏡湖池

`src/game/pavilion.ts` 建構三層金閣、檜皮色屋頂、迴廊與鳳凰。建築與庭園特徵參考[金閣寺官方導覽](https://www.shokoku-ji.jp/en/kinkakuji/guide/)。遊戲將池畔移至虛構賽道旁，並為騎乘視角調整建築位置與尺寸。

`public/kinkaku.webp` 是在遊戲場景內拍攝的地標卡片。取景位置在賽道 1,622 公尺處，鏡頭朝向金閣，使用 35 度垂直視角與 800 × 960 像素的直式構圖。

## 倫敦與冰島

主選單的倫敦塔橋與冰島教堂山封面（`public/london.webp`、`public/iceland.webp`）及雲層全景貼圖（`public/northern-sky.webp`）使用 ImageGen 產生。兩地共八張地標卡片取景自遊戲中的 Three.js 場景，使用 720 × 900 像素的直式構圖，分別儲存為 `public/london-0.webp` 至 `london-3.webp` 及 `public/iceland-0.webp` 至 `iceland-3.webp`。

倫敦街道串聯西敏宮鐘樓、倫敦眼、聖保羅大教堂與倫敦塔橋。橋上雙塔、懸索與上層通道的造型參考[倫敦塔橋官方介紹](https://www.towerbridge.org.uk/stories/top-facts-of-tower-bridge)。車道與橋面採同一條中心線。倫敦眼的輪圈與座艙分開建模，輪圈旋轉時座艙維持水平。

冰島從彩色街屋、教堂廣場與高地延伸到斯科加瀑布、黑沙灘和峽灣。造型參考[雷克雅維克旅遊資訊](https://visitreykjavik.is/service/hallgrimskirkja-church)、[冰島南岸黑沙灘介紹](https://www.south.is/en/travel-info/travel-blog/black-beach-reynisfjara)及[冰島西部教堂山介紹](https://www.west.is/en/place/kirkjufell-mountain)。瀑布水幕與水霧、海面反光及浪花隨騎乘時間變化。兩地均為遊戲設計的濃縮路線，海拔、坡度、位置與比例經過調整。
