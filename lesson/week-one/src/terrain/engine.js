// HK1980, metres. Scenarios are authored tasks. Summits are nearby high DTM samples.
import { dist, between } from '../../../first-five/src/elevation.js'
import { id, xy, delta, cellArea, lengths } from '../../../watershed/src/grid.js'
import { dry } from '../../../watershed/src/water.js'
import { calendar, solar } from '../../../week-two/src/engines/solar.js'
export { calendar, solar, dist, between, xy }
export const D = Math.PI / 180,
  clamp = (v, a, b) => Math.max(a, Math.min(v, b))
export const bearing = (a, b) => (Math.atan2(b[0] - a[0], b[1] - a[1]) / D + 360) % 360
export const shift = (a, d, b) => [a[0] + Math.sin(b * D) * d, a[1] + Math.cos(b * D) * d]
export const dryAt = (m, p) => dry(m, id(...p)) && m.at(...p) > 0
export const sites = [
  ['獅子山', 837320, 823760, -1020, -900],
  ['大帽山', 830870, 830090, 1140, -900],
  ['鳳凰山', 809795, 812300, -1200, -660],
  ['馬鞍山', 844040, 829970, 1200, 780],
  ['柏架山', 840845, 814340, -1260, -480],
  ['大東山', 813170, 813170, -1200, 900],
].map(([name, x, y, dx, dy]) => ({ name, x, y, top: [x, y], start: [x + dx, y + dy], span: 3780 }))
export const ratio = 1.4
export function field({ x, y, span }) {
  const w = span,
    h = w / ratio
  return {
    x,
    y,
    w,
    h,
    at: (u, v) => [x + (u - 0.5) * w, y + (0.5 - v) * h],
    uv: ([a, b]) => [0.5 + (a - x) / w, 0.5 - (b - y) / h],
  }
}
export function routeStats(m, points) {
  let run = 0,
    rise = 0,
    drop = 0,
    steep = 0,
    worst = 0,
    land = true
  const rows = [],
    legs = []
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i],
      d = dist(a, b)
    if (d < 0.01) continue
    const n = Math.ceil(d / 12)
    for (let j = rows.length ? 1 : 0; j <= n; j++) {
      const p = between(a, b, j / n),
        z = m.at(...p)
      if (!dryAt(m, p)) land = false
      const dz = rows.length ? z - rows.at(-1).z : 0
      rise += Math.max(0, dz)
      drop += Math.max(0, -dz)
      rows.push({ p, z, d: run + (d * j) / n })
    }
    legs.push({ a, b, run, d })
    run += d
  }
  // Compare like lengths even on routes with many vertices. Include the final 60 m interval.
  if (rows.length) {
    let l = 0
    for (let r = 1; r < rows.length; r++) {
      const end = rows[r]
      if (end.d < 60) continue
      while (l + 1 < r && rows[l + 1].d <= end.d - 60) l++
      const first = rows[l],
        next = rows[l + 1]
      const z = first.z + ((next.z - first.z) * (end.d - 60 - first.d)) / (next.d - first.d)
      const grade = (Math.abs(end.z - z) / 60) * 100
      if (grade > steep) {
        steep = grade
        worst = r
      }
    }
  }
  return { rows, legs, run, rise, drop, steep, worst, land }
}
// Least-cost path over a local 60 m eight-neighbour graph. It is a suggestion,
// not a claim to be the global minimax solution or an actual public path.
export function suggestRoute(m, site, effort = 3) {
  const W = 57,
    H = 39,
    o = site.top,
    points = [],
    z = [],
    link = new Int32Array(W * H).fill(-1)
  const cost = new Float64Array(W * H).fill(Infinity),
    done = new Uint8Array(W * H)
  const index = (p) => Math.round((p[0] - o[0]) / 60) + 28 + W * (19 - Math.round((p[1] - o[1]) / 60))
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const p = [o[0] + (x - 28) * 60, o[1] + (19 - y) * 60]
      points.push(p)
      z.push(dryAt(m, p) ? m.at(...p) : NaN)
    }
  const from = index(site.start),
    to = index(o)
  cost[from] = 0
  for (let k = 0; k < cost.length; k++) {
    let a = -1,
      best = Infinity
    for (let j = 0; j < cost.length; j++)
      if (!done[j] && cost[j] < best) {
        best = cost[j]
        a = j
      }
    if (a === -1 || a === to) break
    done[a] = 1
    for (const offset of [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1]) {
      const b = a + offset
      if (b < 0 || b >= cost.length || done[b] || !Number.isFinite(z[b]) || Math.abs((a % W) - (b % W)) > 1)
        continue
      const step = dist(points[a], points[b])
      let grade = 0,
        prev = z[a],
        legal = true
      for (let t = 1; t <= 4; t++) {
        const p = between(points[a], points[b], t / 4),
          e = m.at(...p)
        if (!dryAt(m, p)) {
          legal = false
          break
        }
        grade = Math.max(grade, (Math.abs(e - prev) * 4) / step)
        prev = e
      }
      if (!legal) continue
      const v = best + step * (1 + effort * grade ** 2 + effort ** 2 * grade ** 4) + Math.max(0, z[a] - z[b])
      if (v < cost[b]) {
        cost[b] = v
        link[b] = a
      }
    }
  }
  if (!isFinite(cost[to])) return [site.start, o]
  // Remove collinear vertices without changing the geometry.
  const ids = []
  for (let i = to; i !== -1; i = link[i]) ids.push(i)
  return ids
    .reverse()
    .filter((v, i, t) => !i || i === t.length - 1 || 2 * v !== t[i - 1] + t[i + 1])
    .map((i) => points[i])
}
export function bore(m, a, b, depth = 6, radius = 3) {
  const run = dist(a, b),
    z0 = m.at(...a) - depth,
    z1 = m.at(...b) - depth
  const grade = (100 * (z1 - z0)) / run,
    length = Math.hypot(run, z1 - z0)
  let low = Infinity,
    core = Infinity,
    high = -Infinity,
    valid = true
  const rows = [],
    n = Math.ceil(run / 7.5)
  for (let j = 0; j <= n; j++) {
    const f = j / n,
      p = between(a, b, f),
      z = m.at(...p),
      line = z0 + (z1 - z0) * f,
      cover = z - line - radius
    if (!dryAt(m, p)) valid = false
    if (f >= 0.15 && f <= 0.85) core = Math.min(cover, core)
    low = Math.min(cover, low)
    high = Math.max(cover, high)
    rows.push({ p, z, line, cover, d: run * f })
  }
  return {
    a,
    b,
    run,
    grade,
    length,
    low,
    core,
    high,
    valid,
    rows,
    volume: Math.PI * radius ** 2 * length,
    ok: valid && low >= 0 && core >= 8 && Math.abs(grade) <= 4,
  }
}
export function portals(site, side) {
  // Keep the proposed portals on opposite flanks. A longer bore at Parker
  // or Sunset Peak would put one or both ends beyond an intervening ravine.
  const offset = ['柏架山', '大東山'].includes(site.name) ? 1020 : 1380
  const x = site.x + (side ? 1 : -1) * offset
  return Array.from({ length: 17 }, (_, k) => [x, site.y + 120 * (8 - k)])
}
export function sight(m, a, b, eye = 30, receiver = 1.6) {
  const n = Math.ceil(dist(a, b) / 15),
    z = m.at(...a) + eye,
    h = m.at(...b) + receiver
  for (let j = 1; j < n; j++) {
    const t = j / n
    if (m.at(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) > z + (h - z) * t) return false
  }
  return true
}
export function sampleLand(m, view, w = 84, h = 60) {
  const land = []
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const p = view.at((x + 0.5) / w, (y + 0.5) / h)
      if (dryAt(m, p)) land.push({ p, x, y })
    }
  return { w, h, land }
}
export function signals(m, sample, posts, height, cache = new Map()) {
  const counts = new Uint8Array(sample.land.length),
    each = []
  for (const a of posts) {
    const k = a.join(',') + '/' + height
    if (!cache.has(k)) {
      if (cache.size > 64) cache.clear()
      cache.set(
        k,
        Uint8Array.from(sample.land, ({ p }) => Number(sight(m, a, p, height))),
      )
    }
    const bits = cache.get(k)
    let size = 0
    for (let j = 0; j < bits.length; j++) {
      counts[j] += bits[j]
      size += bits[j]
    }
    each.push(size)
  }
  let reach = 0,
    overlap = 0
  for (const v of counts) {
    if (v) reach++
    if (v >= 2) overlap++
  }
  return { counts, each, reach, overlap, total: counts.length, percent: (100 * reach) / counts.length }
}
export function horizon(m, p, az, limit = 6000, step = 15, eye = 1.6) {
  const start = m.at(...p) + eye,
    dx = Math.sin(az * D),
    dy = Math.cos(az * D)
  let slope = -Infinity,
    distance = 0
  for (let d = step; d <= limit; d += step) {
    const v = (m.at(p[0] + d * dx, p[1] + d * dy) - start) / d
    if (v > slope) {
      slope = v
      distance = d
    }
  }
  return { angle: Math.atan(slope) / D, distance }
}
export function sunAt(m, p, day, t) {
  const pos = solar(day, t),
    edge = horizon(m, p, pos.az)
  return { ...pos, edge, visible: pos.alt > 0 && pos.alt > edge.angle }
}
export function sunDay(m, p, day) {
  let sum = 0,
    first,
    last
  const slots = []
  for (let t = 0; t < 1440; t += 10) {
    const { alt, visible } = sunAt(m, p, day, t + 5)
    if (visible) {
      sum += 10
      first ??= t
      last = t + 10
    }
    slots.push(alt <= 0 ? 0 : visible ? 2 : 1)
  }
  return { sum, first, last, slots }
}
export function shadow(m, view, day, t, w = 140, h = 100) {
  const { alt, az } = solar(day, t),
    tan = Math.tan(alt * D)
  const result = new Uint8Array(w * h),
    dx = Math.sin(az * D),
    dy = Math.cos(az * D)
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const [x, y] = view.at((i + 0.5) / w, (j + 0.5) / h),
        z = m.at(x, y) + 1.6
      let value = alt <= 0 ? 2 : 0
      if (alt > 0)
        for (let d = 30; d <= 6000 && z + d * tan < 1000; d += 30) {
          if (m.at(x + dx * d, y + dy * d) > z + d * tan) {
            value = 1
            break
          }
        }
      result[i + j * w] = value
    }
  return { result, w, h }
}
// The D8 tree is ordered downstream first. Assign a travel time to each
// overland cell, then superpose equal-length rectangular rain pulses.
export function travel(tree, flow, speed = 1) {
  const metres = new Float64Array(tree.cells.length)
  let max = 0
  for (const [j, i] of tree.cells.entries()) {
    const to = tree.index(i + delta[flow[i] & 7])
    if (to >= 0) metres[j] = metres[to] + lengths[flow[i] & 7]
    max = Math.max(max, metres[j])
  }
  const hist = new Uint32Array(1 + Math.floor(max / (speed * 60)))
  for (const d of metres) hist[Math.floor(d / (speed * 60))]++
  return { hist, metres, max }
}
export function storm(hist, rate, minutes, coefficient, retained) {
  const area = hist.reduce((a, b) => a + b, 0) * cellArea,
    depth = (rate * minutes) / 60
  const rain = (area * depth) / 1000,
    gross = rain * coefficient,
    volume = gross * (1 - retained)
  const unit = (((cellArea * rate) / 1000) * coefficient * (1 - retained)) / 3600
  const bins = []
  let inFlight = 0,
    peak = 0,
    index = 0
  for (let t = 0; t < hist.length + minutes; t++) {
    inFlight += (hist[t] || 0) - (hist[t - minutes] || 0)
    const q = inFlight * unit
    if (q > peak) {
      index = t
      peak = q
    }
    bins.push(q)
  }
  return { bins, area, rain, gross, depth, runoff: volume, peak, index, held: gross - volume }
}
export function skyline(m, p, az, fov = 68, n = 220) {
  const layers = [[], [], []],
    outline = []
  for (let i = 0; i <= n; i++) {
    const a = (az + (i / n - 0.5) * fov) * D,
      dx = Math.sin(a),
      dy = Math.cos(a)
    const base = m.at(...p) + 1.6
    let highest = -60
    for (let k = 0; k < 3; k++) {
      const lo = [60, 540, 1650][k],
        hi = [540, 1650, 11500][k]
      let max = -60
      for (let d = lo; d < hi; d += d < 1800 ? 15 : d < 5000 ? 30 : 60) {
        const v = m.at(p[0] + d * dx, p[1] + d * dy)
        if (Number.isFinite(v)) max = Math.max(max, (v - base) / d)
      }
      const angle = Math.atan(max) / D
      layers[k].push(angle)
      highest = Math.max(highest, angle)
    }
    outline.push(highest)
  }
  return { layers, outline }
}
export function mismatch(one, two) {
  return Math.sqrt(one.outline.reduce((a, z, k) => a + (z - two.outline[k]) ** 2, 0) / one.outline.length)
}
