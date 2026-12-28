// Teaching map, derived from the bundled HK1980 surface. Grid references
// refer to this map's own kilometre lines, independent of printed map series.
import { id, xy, land } from '../../../watershed/src/grid.js'
import { STEP } from '../../../watershed/src/elevation.js'
import { gridRef } from './engine.js'
const W = 840,
  H = 600
const font = 'system-ui, "PingFang HK", sans-serif'
// Interpolate the intersections of one contour with a 15 m quadrilateral.
// Pair ambiguous saddle edges using the bilinear asymptotic decider.
export function crossings(z, h) {
  const p = []
  for (let j = 0; j < 4; j++) {
    const a = z[j],
      b = z[(j + 1) % 4]
    if (a > h === b > h) continue
    const t = (h - a) / (b - a)
    p.push(j === 0 ? [t, 0] : j === 1 ? [1, t] : j === 2 ? [1 - t, 1] : [0, 1 - t])
  }
  if (p.length === 4 && (z[0] - h) * (z[2] - h) < (z[1] - h) * (z[3] - h)) p.push(p.shift())
  return p
}
function paths(a) {
  const index = new Path2D(),
    fine = new Path2D(),
    marks = []
  const { m, v, pos } = a
  const [west, north] = v.at(0, 0),
    [east, south] = v.at(1, 1)
  const [x0, y0] = xy(id(west, north))
  const step = (W * STEP) / v.w
  const origin = pos([x0 - STEP, y0 + STEP])
  const cols = Math.ceil((east - x0) / STEP) + 3
  const column = new Float64Array(cols)
  for (let j = 0; j < cols; j++) column[j] = m.at(x0 + (j - 1) * STEP, y0 + STEP)
  let seq = 0
  for (let y = y0, i = 0; y >= south - STEP; y -= STEP, i++) {
    let prev = column[0]
    column[0] = m.at(x0 - STEP, y)
    for (let j = 1; j < cols; j++) {
      const x = x0 + (j - 1) * STEP,
        tr = column[j],
        br = m.at(x, y),
        bl = column[j - 1]
      const lo = Math.min(prev, tr, bl, br),
        hi = Math.max(prev, tr, bl, br)
      const start = Math.max(20, Math.ceil(lo / 20) * 20)
      if (start <= hi && land(m.f[id(x - STEP / 2, y + STEP / 2)])) {
        const z = [prev, tr, br, bl],
          px = origin[0] + (j - 1) * step,
          py = origin[1] + i * step
        for (let h = start; h < hi; h += 20) {
          const major = h % 100 === 0,
            path = major ? index : fine
          const c = crossings(z, h)
          for (let k = 0; k < c.length; k += 2) {
            const ax = px + step * c[k][0],
              ay = py + step * c[k][1],
              bx = px + step * c[k + 1][0],
              by = py + step * c[k + 1][1]
            path.moveTo(ax, ay)
            path.lineTo(bx, by)
            if (major && ++seq % 4 === 0 && Math.hypot(ax - bx, ay - by) > 0.3) {
              const cx = (ax + bx) / 2,
                cy = (ay + by) / 2
              let rot = Math.atan2(by - ay, bx - ax)
              if (rot > Math.PI / 2) rot -= Math.PI
              if (rot < -Math.PI / 2) rot += Math.PI
              // Distribute labels along fairly straight, gently tilted sections.
              marks.push({ x: cx, y: cy, h, rot, score: Math.abs(rot) * 0.48 + ((seq * 613) % 997) / 1000 })
            }
          }
        }
      }
      prev = tr
      column[j] = br
    }
  }
  marks.sort((a, b) => a.score - b.score)
  return { index, fine, marks }
}
const cache = new WeakMap()
function contours(a) {
  if (!cache.has(a)) cache.set(a, paths(a))
  return cache.get(a)
}
export function releaseContours(a) {
  cache.delete(a)
}
export function contourInk(g, a, view, compact, omit) {
  const { index, fine, marks } = contours(a),
    z = view.zoom
  const paper = view.lens === 'contours'
  g.save()
  g.lineCap = 'round'
  g.lineJoin = 'round'
  if (paper) {
    g.lineWidth = (compact ? 1.45 : 0.96) / z
    g.strokeStyle = '#a57145a8'
    g.stroke(fine)
    g.lineWidth = (compact ? 2.7 : 1.85) / z
    g.strokeStyle = '#935528f5'
    g.stroke(index)
  } else {
    g.lineWidth = 1.36 / z
    g.strokeStyle = 'rgba(54,70,38,0.36)'
    g.stroke(index)
  }
  const size = compact ? 23 : 15
  // Label the index contours nearest the exercise line first. Leave
  // room for leaders and numbered dots, with one label per elevation
  // before filling gaps in the rest of the sheet.
  const exercise = paper && view.study && omit.length
  const seen = exercise ? [] : omit.map((p) => [...p])
  let order = marks
  const blocked = new Set()
  if (exercise) {
    const nearby = new Map()
    const path = omit.filter((p, i) => i < 4 || i % Math.ceil(omit.length / 26) === 0)
    for (const m of marks) {
      const u = (m.x - view.x) * z,
        t = (m.y - view.y) * z
      if (u < 65 || u > W - 65 || t < 65 || t > H - 65) continue
      let d = 1e9
      for (const [x, y] of path) {
        const dx = (m.x - x) * z,
          dy = (m.y - y) * z
        d = Math.min(d, dx * dx + dy * dy)
      }
      if (d < (compact ? 78 : 55) ** 2) {
        blocked.add(m)
        continue
      }
      const rank = d + 2200 * m.score
      if (rank < (nearby.get(m.h)?.rank ?? Infinity)) nearby.set(m.h, { rank, m })
    }
    order = [...[...nearby.values()].sort((a, b) => a.rank - b.rank).map((m) => m.m), ...marks]
  }
  const count = compact ? 6 : 13
  let done = 0
  g.font = '650 ' + size / z + 'px ' + font
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (const mark of order) {
    if (blocked.has(mark)) continue
    const { x, y, h, rot } = mark
    if (done >= count) break
    const u = (x - view.x) * z,
      t = (y - view.y) * z
    if (u < 65 || u > W - 65 || t < 63 || t > H - 65 || (u > W - 120 && t < 125)) continue
    if (
      seen.some(
        ([a, b]) => Math.abs(a - x) * z < (compact ? 119 : 92) && Math.abs(b - y) * z < (compact ? 84 : 57),
      )
    )
      continue
    if (paper) {
      const [ex, ny] = a.v.at(x / W, y / H)
      const unit = (1000 * W * z) / a.v.w
      if (
        Math.abs(ex / 1000 - Math.round(ex / 1000)) * unit < size * 1.2 ||
        Math.abs(ny / 1000 - Math.round(ny / 1000)) * unit < size * 0.8
      )
        continue
    }
    g.save()
    g.translate(x, y)
    g.rotate(rot)
    g.strokeStyle = paper ? '#fdf9e9' : '#e6efd8e8'
    g.lineWidth = (compact ? 8 : 6) / z
    g.fillStyle = paper ? '#81441e' : '#354d37'
    g.strokeText(String(h), 0, 0)
    g.fillText(String(h), 0, 0)
    g.restore()
    seen.push([x, y])
    done++
  }
  g.restore()
}
export function gridInk(g, a, view, compact) {
  const s = view.zoom,
    v = a.v,
    [west, north] = v.at(view.x / W, view.y / H)
  const east = west + v.w / s,
    south = north - v.h / s
  const span = (1000 * W * s) / v.w,
    size = compact ? 24 : 16
  const tag = (n, x, y) => {
    g.fillStyle = '#effafb'
    g.strokeStyle = '#5482a1'
    g.lineWidth = 1
    g.beginPath()
    g.roundRect(x - size, y - size * 0.79, size * 2, size * 1.52, size * 0.24)
    g.fill()
    g.stroke()
    g.fillStyle = '#144c76'
    g.fillText(String(n % 100).padStart(2, '0'), x, y)
  }
  g.save()
  g.lineWidth = compact ? 1.9 : 1.34
  g.font = '750 ' + size + 'px ' + font
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  // A zoomed crop may fit entirely between two main lines. Keep the
  // 100 m subdivisions and the cell readout available in that case.
  if (span > 425 || view.study?.q.mode === 'grid') {
    g.beginPath()
    for (let i = Math.ceil(west / 100); i * 100 < east; i++) {
      const x = ((i * 100 - west) / 1000) * span
      g.moveTo(x, 0)
      g.lineTo(x, H)
    }
    for (let i = Math.ceil(south / 100); i * 100 < north; i++) {
      const y = ((north - i * 100) / 1000) * span
      g.moveTo(0, y)
      g.lineTo(W, y)
    }
    g.strokeStyle = span > 425 ? '#336da350' : '#336da346'
    g.lineWidth = span > 425 ? 1.2 : 0.95
    g.setLineDash([3, 6])
    g.stroke()
    g.setLineDash([])
  }
  g.lineWidth = compact ? 1.9 : 1.34
  const tags = []
  g.beginPath()
  for (let i = Math.ceil(west / 1000); i * 1000 < east; i++) {
    const x = (i - west / 1000) * span
    g.moveTo(x, 0)
    g.lineTo(x, H)
    if (x > size * 2.5 && x < W - 2 * size) tags.push([i, x, x > W - 110 ? H - size * 1.25 : size * 1.25])
  }
  for (let i = Math.ceil(south / 1000); i * 1000 < north; i++) {
    const y = (north / 1000 - i) * span
    g.moveTo(0, y)
    g.lineTo(W, y)
    if (y > size && y < H - size) tags.push([i, y > H - 85 ? W - size * 1.6 : size * 1.6, y])
  }
  g.strokeStyle = '#317599aa'
  g.stroke()
  for (const tagArgs of tags) tag(...tagArgs)
  g.restore()
  return tags.map(([, x, y]) => ({ x, y, w: 2 * size, h: 2 * size }))
}
export function cellInk(g, a, view, p) {
  const [x, y] = a.pos([Math.floor(p[0] / 100) * 100, Math.floor(p[1] / 100) * 100 + 100])
  const size = (100 * W) / a.v.w,
    z = view.zoom
  g.save()
  g.fillStyle = '#ffe2416e'
  g.strokeStyle = '#12567c'
  g.lineWidth = 2 / z
  g.fillRect(x, y, size, size)
  g.strokeRect(x, y, size, size)
  g.restore()
}
export function mapReading(m, p) {
  const ref = gridRef(p),
    z = m.at(...p)
  return (
    '東 ' +
    ref.slice(0, 3) +
    '  北 ' +
    ref.slice(3) +
    '   ·   ' +
    (!Number.isFinite(z) ? '無高程' : land(m.f[id(...p)]) ? z.toFixed(1) + ' m' : '水面或非陸地')
  )
}
