// X increases east; Y increases north. The first DTM cell is centred at
// (800000, 848000), not at the lower-left corner of the ArcInfo file.
import { inflateSync } from 'fflate'
export const WEST = 800000,
  EAST = 863750,
  NORTH = 848000,
  SOUTH = 800000,
  STEP = 15
export const COLS = (EAST - WEST) / STEP + 1,
  ROWS = (NORTH - SOUTH) / STEP + 1,
  NODATA = -9999
export const credit =
  '資料源自香港特區政府地政總署及水務署（DATA.GOV.HK、空間數據共享平台）。知識產權屬政府及有關機構。'
export const caution = '2014–15 航攝地形，每格 15 米。模擬水路只供教學，不代表實際河道、排水或水浸風險。'
export const clip = (v, a, b) => (v < a ? a : v > b ? b : v)
export function unpack(data) {
  const raw = inflateSync(data),
    v = new DataView(raw.buffer, raw.byteOffset, raw.byteLength)
  const h = new Int16Array(COLS * ROWS)
  let p = 0
  for (let i = 0; i < h.length; i++) {
    let d = v.getInt8(p++)
    if (d === -128) {
      d = v.getInt16(p, true)
      p += 2
    }
    h[i] =
      d +
      (i % COLS ? h[i - 1] : 0) +
      (i >= COLS ? h[i - COLS] : 0) -
      (i >= COLS && i % COLS ? h[i - COLS - 1] : 0)
  }
  if (p !== raw.length) throw Error('Unexpected DTM length')
  return h
}
export function surface(heights) {
  function at(e, n) {
    if (e < WEST - 1e-5 || e > EAST + 1e-5 || n < SOUTH - 1e-5 || n > NORTH + 1e-5) return NaN
    const col = clip((e - WEST) / STEP, 0, COLS - 1),
      row = clip((NORTH - n) / STEP, 0, ROWS - 1)
    const x = Math.min(col | 0, COLS - 2),
      y = Math.min(row | 0, ROWS - 2),
      i = y * COLS + x
    const a = heights[i],
      b = heights[i + 1],
      c = heights[i + COLS],
      d = heights[i + COLS + 1]
    if (a === NODATA || b === NODATA || c === NODATA || d === NODATA) return NaN
    const f = col - x,
      g = row - y
    return (a + (b - a) * f) * (1 - g) + (c + (d - c) * f) * g
  }
  return at
}
export function decodePlaces(data) {
  const records = JSON.parse(new TextDecoder().decode(inflateSync(data)))
  return records.map(([cn, en, x, y, type, district, aliases], i) => ({
    id: i,
    cn,
    en,
    x,
    y,
    type,
    district,
    name: cn || en,
    key: keyFor(cn + ' ' + en + ' ' + aliases),
  }))
}
const keyFor = (s) =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[’' \-.,]/g, '')
export function findPlaces(list, query) {
  const needle = keyFor(query)
  if (!needle) return []
  const matches = []
  for (const p of list) {
    const n = p.key.indexOf(needle)
    if (n >= 0) matches.push({ p, n: p.cn === query || keyFor(p.en) === needle ? -1 : n })
  }
  return matches.sort((a, b) => a.n - b.n || a.p.name.length - b.p.name.length).map((x) => x.p)
}
export const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1])
