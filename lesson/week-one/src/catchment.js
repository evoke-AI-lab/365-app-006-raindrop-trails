import { east, north, xy, id, LAKE } from '../../watershed/src/grid.js'
import { windowNine } from '../../watershed/src/slope.js'
import { trace, pair } from '../../watershed/src/water.js'
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x))
// Prefer an adjacent pair giving a different confluence result. Prefer equal elevation
// when possible. Do not imply that every cross-section crosses a drainage divide.
export function neighbours(m, s) {
  const { track, p } = s
  if (!track || track.ids.length < 2) return null
  const rows = track.ids.map((i, k) => {
    const q = windowNine(m, i),
      leg = trace(m, i)
    return { k, i, q, leg, meets: leg.end === p.legs[0].end, offset: k - track.zero }
  })
  let best = -Infinity,
    winners
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1],
      b = rows[i]
    const different = a.meets !== b.meets
    const flip = a.q.dir !== b.q.dir,
      same = a.q.z === b.q.z,
      raw = !a.q.routed && !b.q.routed
    const score =
      (raw ? 1700 : 0) +
      (different ? 840 : 0) +
      (a.leg.end !== b.leg.end ? 180 : 0) +
      (flip ? 145 : 0) +
      (same ? 98 : 0) -
      Math.abs(s.step - i + 0.5)
    if (score > best) {
      best = score
      winners = [a, b]
    }
  }
  return winners.sort((a, b) => Math.abs(a.offset) - Math.abs(b.offset) || a.k - b.k)
}
export function stepLabel(offset, axis) {
  const d = axis === 'ns' ? ['南', '北'] : ['西', '東']
  return !offset ? '原位' : '向' + d[+(offset > 0)] + ' ' + Math.abs(offset) * 15 + ' m'
}
// Local east, height, south. The frame contains both runs, so it stays still while a class switches.
export function regionOf(m, p, other) {
  let a = Infinity,
    b = -Infinity,
    c = Infinity,
    d = -Infinity
  for (const route of [...p.legs, ...(other ? [other] : [])])
    for (const v of route.cells) {
      const x = east(v),
        y = north(v)
      a = Math.min(a, x)
      b = Math.max(b, x)
      c = Math.min(c, y)
      d = Math.max(d, y)
    }
  const x = (a + b) * 0.5,
    y = (c + d) * 0.5,
    length = Math.max((b - a) * 1.39, (d - c) * 1.31, 410),
    depth = clamp(((d - c) * 1.39) / length, 0.74, 1.11)
  const sample = (u, v) => m.at(x + u * length, y - v * length)
  const water = (u, v) => {
    const idx = id(x + u * length, y - v * length)
    return idx >= 0 && (m.f[idx] & 63) >= LAKE
  }
  const geo = (u, v) => [x + u * length, y - v * length]
  const loc = (i) => [((east(i) - x) * 2) / length, m.z[i], ((y - north(i)) * 2) / length]
  return { x, y, depth, length, sample, water, geo, loc }
}
export function hereAt(leg, r) {
  const target = clamp(r, 0, 1) * leg.len
  let l = 0,
    u = leg.cells.length - 1
  while (u - l > 1) {
    const m = (l + u) >> 1
    if (leg.ds[m] > target) u = m
    else l = m
  }
  if (u === l) return { a: l, b: u, f: 0, idx: 0 }
  const f = (target - leg.ds[l]) / (leg.ds[u] - leg.ds[l])
  return { a: l, b: u, f, idx: f < 0.5 ? l : u }
}
export function pathAt(path, leg, r) {
  const { a, b, f } = hereAt(leg, r)
  return path[a].map((x, i) => x + (path[b][i] - x) * f)
}
export function worldLine(frame, leg, unit) {
  return leg.cells.map((v) => {
    const [x, h, z] = frame.loc(v)
    return [x, h * unit + 0.006, z]
  })
}
