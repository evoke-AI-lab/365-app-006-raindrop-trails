import { inflateSync } from 'fflate'
import { COLS, STEP, decodePlaces, surface, unpack } from './elevation.js'
import {
  SIZE,
  EDGE,
  VOID,
  LAKE,
  FILL,
  EVEN,
  land,
  delta,
  lengths,
  within,
  east,
  north,
  id,
  gap,
  cellArea,
} from './grid.js'

const nearCoast = new Set(['Bay', 'Harbour', 'Strait', 'Channel', 'Cape'])
export function model(terrain, places, flow, lakes) {
  const z = terrain instanceof Int16Array ? terrain : unpack(terrain),
    f = inflateSync(flow)
  if (f.length !== SIZE) throw Error('水路資料有誤')
  const list = decodePlaces(places)
  for (const l of lakes)
    list.push({
      ...l,
      type: 'Reservoir',
      cn: l.name,
      key: l.name + l.en.toLowerCase().replace(/ /g, ''),
      id: list.length,
    })
  return { z, f, lakes, list, coast: list.filter((p) => nearCoast.has(p.type)), at: surface(z) }
}
export function dry(m, i) {
  return within(i) && land(m.f[i])
}
export function closestLand(m, p, radius = 750, except = -1) {
  const [x, y] = p
  let closest = -1,
    best = radius * radius + 1
  const r = Math.ceil(radius / STEP)
  for (let row = -r; row <= r; row++)
    for (let col = -r; col <= r; col++) {
      const j = id(x + col * STEP, y + row * STEP)
      if (!dry(m, j) || j === except) continue
      const dist = (east(j) - x) ** 2 + (north(j) - y) ** 2
      if (dist < best) {
        closest = j
        best = dist
      }
    }
  return closest
}
export function outlet(m, i, water) {
  const t = m.f[water]
  if (t >= LAKE) {
    const lake = m.lakes[t - LAKE]
    return { t, name: lake.name, feature: lake, kind: '水塘邊' }
  }
  if (t === EDGE) return { t, name: '北部資料邊緣', kind: '資料邊緣' }
  if (t === VOID) return { t, name: '內部零值區', kind: '零高程邊緣' }
  let distance = 1500,
    p
  const e = east(i),
    n = north(i)
  for (const v of m.coast) {
    const d = Math.hypot(e - v.x, n - v.y)
    if (d < distance) {
      p = v
      distance = d
    }
  }
  return {
    t,
    name: p ? '近' + p.name : '外圍零值區',
    kind: '零高程邊緣',
    feature: p,
    distance: p ? distance : null,
  }
}
export function trace(m, start) {
  if (!dry(m, start)) throw Error('請將雨滴放在陸地上')
  const cells = [],
    ds = []
  let i = start,
    d = 0,
    flats = 0,
    fills = 0
  while (land(m.f[i])) {
    cells.push(i)
    ds.push(d)
    const code = m.f[i],
      k = code & 7
    if (!within(i) || cells.length > 50000) throw Error('水路資料不完整')
    if (code & EVEN) flats++
    if (code & FILL) fills++
    i += delta[k]
    if (land(m.f[i])) d += lengths[k]
  }
  const end = cells.at(-1),
    fall = m.z[start] - m.z[end]
  return { start, end, cells, ds, len: d, fall, water: i, out: outlet(m, end, i), flats, fills }
}
export function pair(m, a, b) {
  if (a === b) throw Error('請將兩滴雨分開')
  const A = trace(m, a),
    B = trace(m, b)
  const meet = A.end === B.end
  let ca = A.cells.length,
    cb = B.cells.length
  if (meet)
    while (ca && cb && A.cells[ca - 1] === B.cells[cb - 1]) {
      ca--
      cb--
    }
  const junction = meet ? A.cells[ca] : -1
  const oneLake = A.out.t >= LAKE && A.out.t === B.out.t
  const shared = meet ? A.len - A.ds[ca] : 0
  return {
    a,
    b,
    legs: [A, B],
    meet,
    junction,
    shared,
    joins: [ca, cb],
    oneLake,
    startGap: gap(a, b),
    endGap: gap(A.end, B.end),
  }
}

function addUpstream(f, i, stack) {
  for (let j = 0; j < 8; j++) {
    const p = i + delta[j]
    if ((f[p] & 63) === ((j + 4) & 7)) stack.push(p)
  }
}

// Check a link without allocating a second full catchment or touching the
// live laboratory. Stop as soon as enough cells have been found.
export function hasUpstream(m, root, minimum) {
  if (!dry(m, root)) return false
  const stack = [root]
  while (stack.length) {
    if (--minimum <= 0) return true
    addUpstream(m.f, stack.pop(), stack)
  }
  return false
}

// A depth-first traversal of the reverse D8 tree. Subtrees occupy contiguous
// ranges in 'cells', so dragging the gauge changes an interval, not a flood
// fill. No territory-wide array per catchment. One-based ordinals reserve
// zero for cells outside this tree.
export function basin(m, root, roots = [root]) {
  if (!dry(m, root)) throw Error('集水點須位於陸地上')
  const { f } = m
  const stack = roots.slice().reverse(),
    cells = []
  let l = COLS,
    r = 0,
    u = Infinity,
    v = 0
  while (stack.length) {
    const i = stack.pop(),
      x = i % COLS,
      y = (i / COLS) | 0
    if (x < l) l = x
    if (x > r) r = x
    if (y < u) u = y
    if (y > v) v = y
    cells.push(i)
    if (cells.length > SIZE) throw Error('水路資料不完整')
    addUpstream(f, i, stack)
  }
  const width = r - l + 1
  const grid = new Uint32Array(width * (v - u + 1))
  const index = (i) => {
    const x = (i % COLS) - l,
      y = ((i / COLS) | 0) - u
    return x < 0 || y < 0 || x > r - l || y > v - u ? -1 : grid[y * width + x] - 1
  }
  const count = new Uint32Array(cells.length).fill(1)
  for (let j = 0; j < cells.length; j++) {
    const i = cells[j]
    grid[(((i / COLS) | 0) - u) * width + (i % COLS) - l] = j + 1
  }
  for (let j = cells.length - 1; j > 0; j--) {
    const i = cells[j]
    const to = index(i + delta[f[i] & 7])
    if (to >= 0) count[to] += count[j]
  }
  if (roots.reduce((n, i) => n + count[index(i)], 0) !== cells.length) throw Error('集水區資料錯誤')
  return { root, cells: Uint32Array.from(cells), count, index, grid, l, r, u, v, width }
}
export function gate(tree, point) {
  const begin = tree.index(point)
  if (begin < 0) throw Error('集水點不屬於這個流域')
  const size = tree.count[begin],
    end = begin + size
  const includes = (i) => {
    const k = tree.index(i)
    return k >= begin && k < end
  }
  return {
    tree,
    begin,
    end,
    includes,
    size,
    area: size * cellArea,
    point,
    cells: tree.cells.subarray(begin, end),
  }
}
export function treesFor(m, limit = 4) {
  const cache = new Map()
  return (i) => {
    const t = cache.get(i) || basin(m, i)
    cache.delete(i)
    cache.set(i, t)
    if (cache.size > limit) cache.delete(cache.keys().next().value)
    return t
  }
}
export function nearestSample(path, d) {
  let lo = 0,
    hi = path.ds.length - 1
  while (lo < hi) {
    const mid = (lo + hi) >>> 1
    if ((path.ds[mid] + path.ds[mid + 1]) * 0.5 < d) lo = mid + 1
    else hi = mid
  }
  return lo
}
// Round nonnegative measurements in the original units. In particular, 138
// grid cells occupy 31,050 m². Division first would send 3.105 ha just below
// the rounding threshold in binary floating point and display 3.10 instead of 3.11.
const hundredths = (value, unit) => (Math.round(value / (unit / 100)) / 100).toFixed(2)
export const distanceText = (d) => (d < 1000 ? Math.round(d) + ' 米' : hundredths(d, 1000) + ' 公里')
export const shortDistance = (d) => '約 ' + distanceText(d)
export const metric = (d) => (d < 1000 ? Math.round(d) + ' m' : hundredths(d, 1000) + ' km')
export const areaText = (a) =>
  a < 10000
    ? a.toLocaleString('en-US') + ' m²'
    : a < 1000000
      ? hundredths(a, 10000) + ' 公頃'
      : hundredths(a, 1e6) + ' km²'
export function relation(p) {
  if (p.meet)
    return p.shared < 0.001
      ? '只在終點相遇'
      : p.junction === p.a || p.junction === p.b
        ? '一滴落在另一條水路上'
        : '兩條水路匯合'
  if (p.oneLake) return '流入同一水塘，途中未匯合'
  return '兩條水路分開流動'
}
export function describe(p) {
  if (p.meet)
    return p.shared < 0.001
      ? '兩條水路到最後一格才相遇，此前各自流動。'
      : p.junction === p.a || p.junction === p.b
        ? '其中一個起點位於另一滴雨的下游，兩滴雨其後沿同一條水路流動。'
        : '兩條水路在同一個陸地方格匯合，其後共同流經' + shortDistance(p.shared) + '。'
  if (p.oneLake) return '兩條水路都到達' + p.legs[0].out.name + '邊，但在陸地上沒有經過同一格。'
  if (p.legs[0].out.name === p.legs[1].out.name)
    return '兩個終點的地名提示相同，但水路沒有交會。要判斷是否匯合，須查看兩條水路是否經過同一格。'
  return '兩條水路沒有經過同一個陸地方格。試沿山脊移動 B，找出流向在哪一步改變。'
}
