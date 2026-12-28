// A line through a bilinear raster cell has quadratic elevation. Split at cell
// boundaries before locating extrema. Sampling the drawing alone misses crests.
import { WEST, SOUTH, STEP, between, dist } from '../../../first-five/src/elevation.js'
import { id } from '../../../watershed/src/grid.js'
import { dry } from '../../../watershed/src/water.js'

export const roundoff = 1e-7 // metres, for coincident grid intersections
export function ordered(values) {
  const result = []
  for (const n of values.sort((a, b) => a - b)) {
    if (!result.length || n - result.at(-1) > roundoff) result.push(n)
  }
  return result
}
// Half-grid boundaries also account for the nearest-neighbour land/water mask.
export function breaks(a, b, span, mask = false) {
  const values = [0, span],
    step = mask ? STEP / 2 : STEP
  for (const [i, origin] of [
    [0, WEST],
    [1, SOUTH],
  ]) {
    const lo = Math.min(a[i], b[i]),
      hi = Math.max(a[i], b[i])
    for (let v = origin + (Math.floor((lo - origin) / step) + 1) * step; v < hi; v += step)
      values.push((span * (v - a[i])) / (b[i] - a[i]))
  }
  return ordered(values)
}
// Find any internal extremum of a piecewise quadratic value. The caller
// supplies all points at which the polynomial changes.
export function extrema(edges, read) {
  const points = []
  let start = edges[0],
    z = read(start)
  for (let i = 1; i < edges.length; i++) {
    const end = edges[i],
      h = read(end),
      mid = read((start + end) / 2)
    const a = 2 * (z + h - 2 * mid),
      b = h - z - a
    if (Math.abs(a) > 1e-10) {
      const t = -b / (2 * a)
      if (t > 0 && t < 1) points.push(start + (end - start) * t)
    }
    start = end
    z = h
  }
  return points
}
export function landCrossing(m, edges, at) {
  for (let j = 1; j < edges.length; j++) {
    const p = at((edges[j - 1] + edges[j]) / 2)
    if (!dry(m, id(...p))) return false
  }
  return true
}
// Include sixths for student sketches, boundaries and extrema for the
// numerical evidence, and intermediate points for the plotted curve.
export function plotDistances(run, points) {
  const n = Math.max(6, 6 * Math.ceil(run / (6 * 7.5)))
  return ordered([...points, ...Array.from({ length: n + 1 }, (_, k) => (run * k) / n)])
}

export function routeStats(m, points) {
  let run = 0,
    rise = 0,
    drop = 0,
    steep = 0,
    worst = 0,
    land = true
  const edges = [0],
    legs = [],
    rows = []
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i],
      d = dist(a, b)
    if (d < 0.01) continue
    const stops = breaks(a, b, d, true)
    if (!landCrossing(m, stops, (t) => between(a, b, t / d))) land = false
    for (let j = 1; j < stops.length; j++) edges.push(run + stops[j])
    legs.push({ a, b, d, run })
    run += d
  }
  if (!run) return { rows, legs, run, rise, drop, steep, worst, land: false }
  function at(d) {
    let l = 0,
      h = legs.length
    while (l + 1 < h) {
      const mid = (l + h) >> 1
      if (legs[mid].run <= d) l = mid
      else h = mid
    }
    const leg = legs[l]
    return between(leg.a, leg.b, Math.max(0, Math.min(1, (d - leg.run) / leg.d)))
  }
  const height = (d) => m.at(...at(d))
  const samples = edges.concat(extrema(edges, height))
  let win = 0
  if (run >= 60) {
    // z(s) - z(s-60) changes polynomial whenever either window end
    // crosses a patch boundary or a bend.
    const cuts = ordered(
      edges.filter((d) => d >= 60).concat(edges.map((d) => d + 60).filter((d) => d <= run))
    )
    const change = (d) => height(d) - height(d - 60)
    for (const d of ordered(cuts.concat(extrema(cuts, change)))) {
      const grade = Math.abs(change(d)) / 0.6
      if (!win || grade > steep + 1e-9) {
        win = d
        steep = grade
      }
    }
    samples.push(win, win - 60)
  }
  for (const d of plotDistances(run, samples)) {
    const p = at(d),
      z = m.at(...p)
    if (!(z > 0) || !dry(m, id(...p))) land = false
    if (rows.length) {
      const dz = z - rows.at(-1).z
      rise += Math.max(0, dz)
      drop += Math.max(0, -dz)
    }
    if (Math.abs(d - win) < roundoff) worst = rows.length
    rows.push({ d, z, p })
  }
  return { rows, legs, run, rise, drop, steep, worst, land }
}

export function bore(m, a, b, depth = 6, radius = 3) {
  const run = dist(a, b)
  if (!(run > 0)) throw new RangeError('洞口不能重疊')
  const z0 = m.at(...a) - depth,
    z1 = m.at(...b) - depth
  const grade = (100 * (z1 - z0)) / run,
    length = Math.hypot(run, z1 - z0)
  const at = (d) => between(a, b, d / run)
  const centre = (d) => z0 + (z1 - z0) * (d / run)
  const cover = (d) => m.at(...at(d)) - centre(d) - radius
  const from = 0.15 * run,
    to = 0.85 * run
  const cuts = ordered([...breaks(a, b, run, true), from, to])
  let valid = landCrossing(m, cuts, at),
    low = Infinity,
    core = Infinity,
    high = -Infinity,
    coreIndex = -1,
    lowIndex = -1
  const rows = []
  for (const d of plotDistances(run, cuts.concat(extrema(cuts, cover)))) {
    const p = at(d),
      z = m.at(...p),
      line = centre(d)
    const c = z - line - radius
    const value = Math.abs(c) < roundoff ? 0 : Math.abs(c - 8) < roundoff ? 8 : c
    if (!(z > 0) || !dry(m, id(...p))) valid = false
    if (d >= from - roundoff && d <= to + roundoff && value < core) {
      core = value
      coreIndex = rows.length
    }
    if (value < low) {
      low = value
      lowIndex = rows.length
    }
    high = Math.max(high, value)
    rows.push({ p, z, line, cover: value, d })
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
    coreIndex,
    lowIndex,
    volume: Math.PI * radius ** 2 * length,
    ok: valid && low >= 0 && core >= 8 && Math.abs(grade) <= 4,
  }
}
