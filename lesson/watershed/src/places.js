import { id, east, north, gap } from './grid.js'
import { dry, closestLand, trace } from './water.js'
import { COLS } from './elevation.js'
import streams from '../art/streams.json' with { type: 'json' }

// HK1980 grid centres. Each pair is a reproducible experiment. Names indicate
// the neighbourhood; the locations do not claim to be surveyed summit marks.
const examples = [
  [
    'saiwan',
    '西灣山',
    '西貢',
    'B 向西移動多少格，才會與 A 相遇？',
    [856820, 827735],
    [856940, 827735],
    22,
    48,
    1.72,
    '將 B 逐格向西移動。比較高度相近的兩個起點，找出水路轉向的位置。',
  ],
  [
    'lantau',
    '鳳凰山',
    '大嶼山',
    '兩條支流從哪一格開始匯合？',
    [809780, 812270],
    [809120, 812645],
    -35,
    47,
    1.45,
    '選擇「集水區」，將觀察點慢慢移過匯流處。留意面積在哪裏突然增加。',
  ],
  [
    'patsin',
    '八仙嶺',
    '大埔',
    '流入同一水塘，途中一定會相遇嗎？',
    [841805, 838850],
    [842195, 838190],
    -12,
    45,
    1.65,
    '比較終點位置和水塘名稱。分別顯示 A、B 的集水區，觀察兩條水路有沒有重疊。',
  ],
  [
    'sharp',
    '蚺蛇尖',
    '西貢',
    '同一座山的雨水會流向同一個海灣嗎？',
    [856775, 832355],
    [856835, 832250],
    35,
    47,
    1.7,
    '切換至等高線圖，沿兩條山谷從低處往高處讀圖。等高線彎成的 V 字尖端指向哪裏？',
  ],
  [
    'needles',
    '針山',
    '新界中部',
    '城門一帶的雨水怎樣流向兩個水塘？',
    [834215, 827180],
    [834155, 827075],
    -31,
    45,
    1.6,
    '將 B 放在 A 附近，再移到山脊另一側。比較兩條水路在水塘邊的終點高度。',
  ],
  [
    'peak',
    '大帽山',
    '新界中部',
    '雨落在高處，水路一定更長嗎？',
    [830915, 830075],
    [831305, 829415],
    -13,
    45,
    1.65,
    '比較落點高度和水路長度，再移動其中一點。試找一個起點較低、水路反而更長的例子。',
  ],
  [
    'tai-tam',
    '紫羅蘭山',
    '港島南',
    '兩條水路可以從不同位置流入同一個水塘嗎？',
    [838685, 812120],
    [839345, 812495],
    8,
    50,
    1.45,
    '一個水塘可以有多少個入水口？選擇兩個終點，分別圈出上游範圍。',
  ],
  [
    'twins',
    '孖崗山',
    '港島南',
    '兩滴雨相距很近，會流入不同的水塘嗎？',
    [839615, 810905],
    [839720, 810845],
    168,
    43,
    1.5,
    '比較兩滴雨的水平路程和落差。路程相近，沿途的坡度變化是否也相近？',
  ],
  [
    'pat-split',
    '仙姑峰一帶',
    '大埔',
    '山脊南北兩側的雨水流向哪裏？',
    [841625, 838490],
    [841730, 838550],
    72,
    45,
    1.6,
    '轉動立體圖觀察山脊，再切換至上方為北的等高線圖，分辨兩側的山坡。',
  ],
  [
    'south',
    '大東山',
    '大嶼山',
    '哪條支流令集水區擴大？',
    [813065, 812615],
    [812405, 812225],
    10,
    48,
    1.55,
    '在集水區模式將觀察點從下游移向上游。估計沿途最大的支流在哪裏匯入。',
  ],
  [
    'shek-pik',
    '石壁水塘',
    '大嶼山',
    '同一個水塘，兩側集水面積相差多少？',
    [809465, 812225],
    [809465, 811460],
    -18,
    47,
    1.52,
    '將兩側的觀察點分別移至終點。根據山脊位置，解釋兩側集水面積不同的原因。',
  ],
  [
    'dragon',
    '龍脊',
    '港島東',
    '起點高度相同，終點相距多遠？',
    [843065, 811010],
    [843065, 810890],
    -28,
    47,
    1.6,
    '試將 B 沿南北方向移動。單憑起點高度，能否判斷水路？',
    'ns',
  ],
]
export const sites = examples.map(
  ([key, name, region, question, a, b, angle, tilt, lift, task, axis = 'ew']) => ({
    key,
    name,
    region,
    question,
    a: id(...a),
    b: id(...b),
    angle,
    tilt,
    lift,
    task,
    axis,
  }),
)
export const reservoirs = streams.map((t, k) => ({
  ...t,
  a: id(...t.a),
  b: id(...t.b),
  region: '水塘',
  lake: k,
  question: '兩個入水口的上游面積各有多大？',
  angle: [4, -5, 18, -12, 14, -12, -7, 20, -15, 17, -25, -10, 27, -16, 28, -6, 7][k],
  tilt: 44,
  lift: 1.5,
  axis: 'ew',
  task: '在「集水區」選擇 A、B 的終點，比較兩個上游面積，再找出經其他位置流入水塘的雨水來自多大範圍。',
}))
export const catalogue = [...sites, ...reservoirs]
export const defaultSite = sites[0]
export const getSite = (key) => sites.find((s) => s.key === key)

export function newSite(m, place) {
  if (place.type === 'Reservoir') return reservoirs.find((t) => t.key === place.code)
  const p = [place.x, place.y]
  const a = closestLand(m, p, 2400)
  if (a < 0) return null
  // Anchor the first point at the nearest available land grid. Seek a
  // nearby contrasting second start without inventing a named catchment.
  const first = trace(m, a)
  let b = -1,
    best = -Infinity
  for (const radius of [105, 240, 405, 660, 990]) {
    for (let k = 0; k < 16; k++) {
      const theta = (k * Math.PI) / 8,
        i = id(east(a) + Math.cos(theta) * radius, north(a) + Math.sin(theta) * radius)
      if (!dry(m, i) || i === a) continue
      const other = trace(m, i)
      const rank =
        Math.min(1, other.len / 900) +
        Math.min(1, m.z[i] / 250) +
        Math.min(1, gap(other.end, first.end) / 1500) +
        Number(first.out.name !== other.out.name) -
        radius / 800 -
        (other.fills + other.flats) / other.cells.length
      if (rank > best) {
        best = rank
        b = i
      }
    }
  }
  if (b < 0) b = closestLand(m, p, 2400, a)
  if (b < 0) return null
  return {
    key: 'local',
    name: place.name,
    region: '自選地點',
    question: '落在這裏的雨水會在哪裏相遇？',
    a,
    b,
    angle: 0,
    tilt: 44,
    lift: 1.55,
    axis: 'ew',
    place: place.id ?? -1,
    task: '將兩滴雨移到附近山坡，找出兩條會匯合的水路，再試兩條不會匯合的水路。',
  }
}
export function steps(m, b, a, axis, r = 8) {
  const delta = axis === 'ns' ? -COLS : 1
  let lo = 0,
    hi = 0
  while (lo > -r && dry(m, b + delta * (lo - 1)) && b + delta * (lo - 1) !== a) lo--
  while (hi < r && dry(m, b + delta * (hi + 1)) && b + delta * (hi + 1) !== a) hi++
  return { ids: Array.from({ length: hi - lo + 1 }, (_, i) => b + delta * (i + lo)), zero: -lo, axis }
}
