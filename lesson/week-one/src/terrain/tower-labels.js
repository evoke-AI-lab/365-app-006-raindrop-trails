import { clamp, dist } from './engine.js'
import { W, H, line, ink, pin, gold } from './atlas.js'

// Coordinates are in the fixed 840 × 600 display, after zoom and pan.
// A dot marks the measured point. The adjoining number and ground elevation
// move together and never change the point used by the visibility model.
export function covers({ x, y, w, h }, p, margin = 0) {
  return Math.abs(x - p[0]) <= w / 2 + margin && Math.abs(y - p[1]) <= h / 2 + margin
}

function touches(box, a, b) {
  // Clip the leader against the box, allowing a few pixels for its stroke.
  let lo = 0, hi = 1
  for (const [i, c, radius] of [[0, box.x, box.w / 2 + 3], [1, box.y, box.h / 2 + 3]]) {
    const d = b[i] - a[i]
    if (!d) {
      if (Math.abs(a[i] - c) > radius) return false
      continue
    }
    const mid = (c - a[i]) / d
    const half = radius / Math.abs(d)
    lo = Math.max(lo, mid - half)
    hi = Math.min(hi, mid + half)
    if (lo > hi) return false
  }
  return true
}

const directions = Array.from({ length: 16 }, (_, i) => {
  const a = (i * Math.PI) / 8
  return [Math.sin(a), -Math.cos(a)]
})

export function towerTags(entries, small, reserved = []) {
  const points = entries.filter(({ point: [x, y] }) => x >= 0 && x <= W && y >= 0 && y <= H)
  const tags = []
  const edge = ({ point: [x, y] }) => Math.min(x, y, W - x, H - y)
  // Corners have the fewest choices, so place those labels first.
  for (const item of points.slice().sort((a, b) => edge(a) - edge(b))) {
    const p = item.point
    const h = small ? 50 : 42
    const w = item.elevation ? (small ? 142 : 116) : h
    let best = Infinity, tag
    for (const gap of [24, 45, 74, 115, 176, 260, 365, 490]) {
      if (best < gap - 20) break
      for (const [u, v] of directions) {
        const x = clamp(p[0] + (w / 2 + gap) * u, w / 2 + 7, W - w / 2 - 7)
        const y = clamp(p[1] + (h / 2 + gap) * v, h / 2 + 7, H - h / 2 - 7)
        const box = { x, y, w, h }
        if (points.some(e => covers(box, e.point, 12))) continue
        if (tags.some(b => Math.abs(b.x - x) < (b.w + w) / 2 + 8 && Math.abs(b.y - y) < (b.h + h) / 2 + 8)) continue
        const end = [clamp(p[0], x - w / 2 + 13, x + w / 2 - 13), clamp(p[1], y - h / 2 + 12, y + h / 2 - 12)]
        const cost = dist(p, end) + Math.abs(u) * 6 + v * 3 +
          (reserved.some(b => Math.abs(b.x - x) < (b.w + w) / 2 + 4 && Math.abs(b.y - y) < (b.h + h) / 2 + 4) ? 2000 : 0) +
          (tags.some(b => touches(b, p, end) || touches(box, b.point, b.end)) ? 200 : 0) +
          (points.some(e => e !== item && touches({ x: e.point[0], y: e.point[1], w: 15, h: 15 }, p, end)) ? 120 : 0)
        if (cost < best) {
          best = cost
          tag = { ...item, ...box, end }
        }
      }
    }
    if (tag) tags.push(tag)
  }
  return tags
}

export function paintTowerTags(g, tags) {
  g.save()
  for (const { point, end } of tags) {
    line(g, [point, end], 'white', 6)
    line(g, [point, end], ink, 2.5)
  }
  for (const { point, fill } of tags) pin(g, point, '', fill, fill === gold ? 8 : 6)
  for (const { x, y, w, h, key, elevation, fill } of tags) {
    if (!elevation) {
      pin(g, [x, y], key, fill, h / 2 - 2)
      continue
    }
    g.beginPath()
    g.roundRect(x - w / 2, y - h / 2, w, h, h / 2)
    g.fillStyle = ink
    g.fill()
    g.strokeStyle = 'white'
    g.lineWidth = 3
    g.stroke()
    const number = x - (w - h) / 2
    g.beginPath()
    g.arc(number, y, h / 2 - 5, 0, Math.PI * 2)
    g.fillStyle = fill === gold ? gold : 'white'
    g.fill()
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = '750 ' + (h === 50 ? 27 : 22) + 'px system-ui, sans-serif'
    g.fillStyle = ink
    g.fillText(key, number, y + 1)
    g.font = '650 ' + (h === 50 ? 24 : 20) + 'px system-ui, sans-serif'
    g.fillStyle = 'white'
    g.fillText(elevation, x + h / 2 - 4, y + 1, w - h - 8)
  }
  g.restore()
}
