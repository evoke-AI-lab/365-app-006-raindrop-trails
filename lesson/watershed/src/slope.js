import { land, lengths, delta, LAKE, FILL, EVEN } from './grid.js'
export const compass = ['東', '東南', '南', '西南', '西', '西北', '北', '東北']
const positions = [5, 6, 7, 4, -1, 0, 3, 2, 1]
// Values in the teaching window always come from the original DTM. When
// the priority flood changes the decision, avoid attributing it to a raw
// surface slope. A terminal cell is not treated as a measured river level.
export function windowNine(m, i) {
  const z = m.z[i],
    code = m.f[i],
    dir = code & 7
  const cells = positions.map((k) => {
    if (k < 0) return { i, value: z, source: true }
    const j = i + delta[k],
      value = m.z[j],
      t = m.f[j],
      slope = ((z - value) * 100) / lengths[k]
    return { k, j, value, water: !land(t), lake: t >= LAKE, chosen: k === dir, slope, fill: !!(t & FILL) }
  })
  const target = cells.find((v) => v.chosen)
  const order = cells.filter((c) => !c.source && !c.water).sort((a, b) => b.slope - a.slope)
  const routed =
    !!(code & (EVEN | FILL)) ||
    target.fill ||
    target.water ||
    target.slope <= 0 ||
    order[0].slope > target.slope + 1e-7
  const runner = order[1]
  const lower = order.filter((v) => v.value < target.value).sort((a, b) => a.value - b.value)[0]
  const rival = lower || runner
  const tie = rival && Math.abs(rival.slope - target.slope) < 1e-7
  return { i, z, cells, dir, heading: compass[dir], target, routed, rival, tie }
}
export function evidence(q) {
  if (q.target.water)
    return '已到最後一格，再下一步就到' + (q.target.lake ? '水塘邊。' : '資料或零高程邊緣。')
  if (q.routed) return '附近有平地或窪地。需按處理後的地形推算。單憑九格的原始高程未必能判斷流向。'
  const pct = (t) => t.slope.toFixed(1) + '%'
  if (q.tie) return '多個方向的坡度相同，模型按固定次序選擇其中一個。'
  const chosen = '向' + q.heading + '下降 ' + pct(q.target)
  return chosen + (q.rival?.slope > 0 ? '，向' + compass[q.rival.k] + '下降 ' + pct(q.rival) : '') + '。'
}
