import { activityText } from '../../../lib/i18n.ts'
import { clip, screen, between, inside } from './elevation.js'
import { metres } from './lessons.js'
import { width as W, height as H } from './relief.js'
const family = '-apple-system, BlinkMacSystemFont, "PingFang HK", "Microsoft JhengHei", sans-serif'
const forest = '#006151',
  ink = '#163347',
  orange = '#c54416',
  prediction = '#6d4abe'
function line(g, points, color, width, pattern = []) {
  g.strokeStyle = color
  g.lineWidth = width
  g.lineJoin = 'round'
  g.lineCap = 'round'
  g.setLineDash(pattern)
  g.beginPath()
  points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
  g.stroke()
  g.setLineDash([])
}
function label(g, value, x, y, color = ink, size = 21, weight = 620, align = 'center', halo = null) {
  if (typeof value === 'string' && /[\u3400-\u9fff]/u.test(value)) {
    const locale = g.canvas?.closest?.('[lang]')?.lang || globalThis.document?.documentElement?.lang
    value = activityText(locale, value)
  }
  g.save()
  g.fillStyle = color
  g.textAlign = align
  g.textBaseline = 'middle'
  g.font = weight + ' ' + size + 'px ' + family
  if (halo) {
    g.strokeStyle = halo
    g.lineWidth = size * 0.25
    g.lineJoin = 'round'
    g.strokeText(value, x, y)
  }
  g.fillText(value, x, y)
  g.restore()
}
function card(g, x, y, w, h, color, r = 9) {
  g.fillStyle = color
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fill()
}
function dot(g, x, y, r, color, rim = '#fff', width = 3) {
  g.beginPath()
  g.arc(x, y, r, 0, Math.PI * 2)
  g.fillStyle = color
  g.fill()
  if (rim) {
    g.strokeStyle = rim
    g.lineWidth = width
    g.stroke()
  }
}
function pin(g, [x, y], tag, k) {
  const color = tag === 'A' ? forest : '#bd5018'
  const r = 21 * k,
    X = clip(x, r + 3, W - r - 3),
    Y = clip(y - 43 * k, r + 3, H - r - 3)
  line(
    g,
    [
      [x, y],
      [X, Y],
    ],
    '#fff',
    7 * k,
  )
  line(
    g,
    [
      [x, y],
      [X, Y],
    ],
    color,
    3 * k,
  )
  dot(g, x, y, 6 * k, color, 'white', 3 * k)
  dot(g, X, Y, r, color, 'white', 3 * k)
  label(g, tag, X, Y + 1, 'white', 23 * k, 750)
}
function north(g, s, k) {
  const x = W - 51 * k,
    y = 55 * k
  const b = ((s.relief ? s.bearing : 0) * Math.PI) / 180
  // Orthographic tilt foreshortens north along screen Y only.
  const a = s.relief ? Math.atan2(Math.sin(b), Math.cos(b) * Math.cos((s.tilt * Math.PI) / 180)) : 0
  dot(g, x, y, 32 * k, '#ffffffdd', null)
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.beginPath()
  g.moveTo(0, -23 * k)
  g.lineTo(11 * k, 6 * k)
  g.lineTo(0, 2 * k)
  g.lineTo(-11 * k, 6 * k)
  g.closePath()
  g.fillStyle = ink
  g.fill()
  g.restore()
  label(g, 'N', x + Math.sin(a) * -16 * k, y + Math.cos(a) * 16 * k, ink, 15 * k, 750)
}
function placeLabels(g, data, places, project, s, a, b, k) {
  if (!s.labels) return
  const busy = [a, b].map(([x, y]) => [x, y - 21 * k, 65 * k, 62 * k])
  const tooClose = (x, y, w, h) =>
    busy.some(([u, v, i, j]) => Math.abs(x - u) < i + w && Math.abs(y - v) < j + h)
  const list = places.filter(
    (p) =>
      p.cn &&
      inside(data.view, [p.x, p.y], 0.045) &&
      (!s.relief || ['Hill', 'Pass', 'Bay', 'Town', 'Island'].includes(p.type)),
  )
  const priority = (p) =>
    s.title.includes(p.cn) ? 0 : { Hill: 1, Pass: 2, Town: 3, Bay: 4, Area: 5 }[p.type] || 6
  list.sort((a, b) => priority(a) - priority(b))
  let count = 0
  for (const p of list) {
    const [u, v] = screen(data.view, [p.x, p.y])
    const index = Math.floor(v * H) * W + Math.floor(u * W)
    const [x, y] = project(p.x, p.y, data.z[index])
    const width = (p.cn.length * 13 + 16) * k,
      high = 22 * k
    if (x < width || x > W - width || y < 89 * k || y > H - 72 * k || tooClose(x, y, width, high)) continue
    if (p.type === 'Hill') {
      g.fillStyle = s.relief ? '#ffdf87' : '#674422'
      const dy = 12 * k
      g.beginPath()
      g.moveTo(x, y - dy)
      g.lineTo(x - 8 * k, y + 3 * k)
      g.lineTo(x + 8 * k, y + 3 * k)
      g.closePath()
      g.fill()
    }
    const relief = s.relief
    label(
      g,
      p.cn,
      x,
      p.type === 'Hill' ? y - 31 * k : y,
      relief ? '#fffdf1' : '#243c37',
      24 * k,
      690,
      'center',
      relief ? '#0b2d2ac9' : '#fffdf5df',
    )
    busy.push([x, y - 8 * k, width + 38 * k, high + 34 * k])
    if (++count >= (relief ? (k > 1.3 ? 2 : 4) : k > 1.3 ? 4 : 8)) break
  }
  if (s.relief) return
  for (const [x, y, h, major] of data.scales) {
    const size = (major ? 21 : 19) * k
    if (tooClose(x, y, 29 * k, 16 * k) || x < 60 * k || x > W - 70 * k || y < 58 * k || y > H - 66 * k)
      continue
    label(g, String(h), x, y, '#664322', size, 670, 'center', '#fcf8e8ea')
    busy.push([x, y, 34 * k, 23 * k])
  }
}
export function mapOverlay(
  g,
  s,
  data,
  project,
  places,
  pf,
  cursor = null,
  { small = false, paper = false, quick = false, insetZoom = false } = {},
) {
  const k = small ? 1.65 : 1
  const a = project(...pf.a, pf.start - pf.aboveA),
    b = project(...pf.b, pf.end - pf.aboveB)
  g.clearRect(0, 0, W, H)
  if (!quick) placeLabels(g, data, places, project, s, a, b, k)
  let trace = [a, b]
  if (s.relief) {
    const skip = Math.max(1, Math.floor(pf.path.length / 1000))
    trace = []
    for (let i = 0; i < pf.path.length; i += skip) {
      const t = pf.path[i]
      trace.push(project(...between(pf.a, pf.b, t.t), t.z))
    }
    trace.push(b)
  }
  const color = s.relief ? '#ffe57a' : '#fff'
  g.save()
  if (s.relief) {
    g.shadowColor = '#ffc121'
    g.shadowBlur = 10
  }
  line(g, trace, s.relief ? '#563600a2' : '#fff', 9 * k)
  line(g, trace, s.relief ? color : '#074d46', 4.2 * k)
  g.restore()
  if (s.reveal && s.relief) {
    const first = project(...pf.a, pf.start),
      last = project(...pf.b, pf.end)
    line(g, [a, first], '#fff8e6', 2 * k)
    line(g, [b, last], '#fff8e6', 2 * k)
    line(g, [first, last], '#ffffffde', 5 * k, [11 * k, 10 * k])
    line(g, [first, last], pf.blocked ? '#e4471b' : '#103d62', 3 * k, [11 * k, 10 * k])
  }
  pin(g, a, 'A', k)
  pin(g, b, 'B', k)
  if (cursor !== null) {
    const r = pf.read(cursor),
      p = project(r.x, r.y, r.z)
    const v = project(r.x, r.y, r.line)
    if (s.relief) line(g, [p, v], '#fffef1d0', 2.5 * k, [5 * k, 6 * k])
    dot(g, ...p, 10 * k, '#ffab26', ink, 3 * k)
    dot(g, ...p, 4 * k, '#fff', null)
  } else if (s.reveal && pf.first)
    dot(g, ...project(...between(s.a, s.b, pf.first.t), pf.first.z), 7 * k, '#e4582d', '#fff', 3 * k)
  north(g, s, k)
  if (!s.relief) {
    const meters = data.view.w,
      target = meters * 0.19
    let len = 100
    for (const n of [100, 200, 250, 500, 1000, 2000, 5000, 10000]) if (n <= target) len = n
    const span = (len / meters) * W,
      l = 31 * k,
      y = H - 34 * k
    card(g, l - 15 * k, y - 29 * k, span + 30 * k, 51 * k, '#ffffffdc', 8 * k)
    label(g, metres(len), l + span / 2, y - 11 * k, ink, 18 * k)
    line(
      g,
      [
        [l, y],
        [l, y + 8 * k],
        [l + span, y + 8 * k],
        [l + span, y],
      ],
      ink,
      3 * k,
    )
  }
  const foot = s.relief ? '立體高度 × ' + s.lift : '等高距 ' + s.contour + ' m'
  const textWidth = 188 * k
  const centre = insetZoom && !s.relief ? W / 2 : W - 18 * k - textWidth / 2
  card(g, centre - textWidth / 2, H - 61 * k, textWidth, 43 * k, s.relief ? '#0c3531db' : '#ffffffdf', 9 * k)
  label(g, foot, centre, H - 39 * k, s.relief ? '#fff' : ink, 20 * k)
  return { a, b }
}
export function graphScale(width, height, pf, data, small = false) {
  const left = small ? 40 : 54,
    right = width - (small ? 27 : 34),
    top = 29,
    bottom = height - 32
  const max = Math.max(50, data.high, pf.peak.z, pf.start, pf.end),
    step = [10, 20, 25, 50, 100, 150, 200, 250, 300, 400, 500].find((v) => v * 4 >= max) || 500
  const hi = step * Math.ceil(max / step),
    lo = pf.lowest.z < -0.5 ? -Math.ceil(-pf.lowest.z / step) * step : 0
  const x = (t) => left + t * (right - left),
    y = (h) => bottom - ((h - lo) / (hi - lo)) * (bottom - top)
  return {
    x,
    y,
    step,
    hi,
    lo,
    left,
    right,
    top,
    bottom,
    from: (xx, yy) => [
      clip((xx - left) / (right - left), 0, 1),
      clip(lo + ((hi - lo) * (bottom - yy)) / (bottom - top), lo, hi),
    ],
  }
}
export function graph(g, w, h, pf, s, data, cursor = null, { small = false, blank = false } = {}) {
  const { x, y, step, hi, lo, left, right, top, bottom, from } = graphScale(w, h, pf, data, small)
  const size = small ? 11 : 13
  g.clearRect(0, 0, w, h)
  for (let z = lo; z <= hi; z += step) {
    const yy = y(z)
    line(
      g,
      [
        [left, yy],
        [right, yy],
      ],
      z === 0 ? '#8eaaa4' : '#dbe4e3',
      z === 0 ? 1.8 : 1,
    )
    label(g, z, left - 10, yy, '#526872', size, 500, 'right')
  }
  label(g, '高度 (m)', 2, 10, '#526872', size, 600, 'left')
  const gaps = w < 390 ? 2 : small ? 3 : 4
  const km = pf.length >= 1000
  for (let j = 0; j <= gaps; j++) {
    const t = j / gaps,
      xx = x(t)
    line(
      g,
      [
        [xx, top],
        [xx, bottom],
      ],
      '#d4dfdc',
      1,
      [4, 5],
    )
    const dist = pf.length * t
    label(
      g,
      j === 0
        ? '0'
        : j === gaps
          ? '距 A ' + metres(dist)
          : km
            ? (dist / 1000).toFixed(2)
            : Math.round(dist),
      j === gaps ? w - 5 : xx,
      h - 14,
      '#526872',
      size,
      500,
      j === gaps ? 'right' : 'center',
    )
  }
  const show = s.reveal && !blank
  if (show) {
    const fill = g.createLinearGradient(0, top, 0, bottom)
    fill.addColorStop(0, '#38ac8b')
    fill.addColorStop(1, '#cdeede')
    const pts = pf.path.map((r) => [x(r.t), y(r.z)])
    g.beginPath()
    g.moveTo(left, bottom)
    for (const p of pts) g.lineTo(...p)
    g.lineTo(right, bottom)
    g.closePath()
    g.fillStyle = fill
    g.fill()
    line(g, pts, forest, 2.5)
  }
  if (!blank) {
    // Eye heights are given. Only reveal the measured terrain and intersections on check.
    const ray = [[left, y(pf.start)], [right, y(pf.end)]]
    for (const [xx, eye, above] of [[left, pf.start, pf.aboveA], [right, pf.end, pf.aboveB]]) {
      if (y(eye - above) - y(eye) < 6) continue
      line(g, [[xx, y(eye - above)], [xx, y(eye)]], '#526872', 1.5)
      dot(g, xx, y(eye), 4, '#163f66', '#fff', 1.5)
    }
    line(g, ray, '#fff', 4)
    line(g, ray, '#163f66', 2, [6, 5])
    if (show && pf.first) {
      // Trace only the stretches where the sightline runs through ground.
      for (const { entry, exit } of pf.blockedRuns) {
        line(g, [[x(entry.t), y(entry.line)], [x(exit.t), y(exit.line)]], orange, 3.5)
      }
    }
    let last = null
    for (const [i, value] of s.guess.entries()) {
      if (value === null) {
        last = null
        continue
      }
      const pt = [x(i / (s.guess.length - 1)), y(value)]
      if (last) line(g, [last, pt], prediction, show ? 2.5 : 3)
      else dot(g, ...pt, 2, prediction, null)
      last = pt
    }
  }
  for (const [tag, xx, v] of [
    ['A', left, pf.start - pf.aboveA],
    ['B', right, pf.end - pf.aboveB],
  ]) {
    const yy = y(v)
    const color = tag === 'A' ? forest : '#bd5018'
    dot(g, xx, yy, 5.5, color, '#fff', 2)
    const dir = tag === 'A' ? 1 : -1
    label(g, tag + ' ' + Math.round(v) + ' m', xx + dir * 5, Math.max(13, yy - 15), color, size, 730, dir > 0 ? 'left' : 'right', '#fff')
  }
  if (!blank && !show && !s.guess.some(v => v !== null)) {
    const hint = small ? '從 A 畫山形到 B' : '從 A 向右畫出你預想的山形'
    const cx = (left + right) / 2
    const cy = top + (bottom - top) * (y((pf.start + pf.end) / 2) > (top + bottom) / 2 ? 0.29 : 0.71)
    label(g, hint, cx, cy, prediction, size + 1, 610, 'center', '#fff')
  }
  if (!blank && !show && cursor !== null) {
    const estimate = s.guess[Math.round(cursor * (s.guess.length - 1))]
    if (estimate != null) dot(g, x(cursor), y(estimate), 5, prediction, '#fff', 2)
  }
  // At the visibility threshold an entire blocked run can fit under one pixel.
  // Keep its first point visible through both the prediction and the probe.
  const first = show && pf.first
  let probingFirst = false
  if (show && cursor !== null) {
    const r = pf.read(cursor),
      xx = x(cursor),
      yy = y(r.z)
    line(
      g,
      [
        [xx, top - 3],
        [xx, bottom],
      ],
      '#243d47',
      1.7,
      [4, 5],
    )
    const val = Math.round(r.z) + ' m',
      topPos = Math.max(1, yy - 42)
    let leftPos = clip(xx - 39, left, right - 78)
    if (first) {
      const fx = x(first.t), fy = y(first.z)
      probingFirst = Math.hypot(xx - fx, yy - fy) < 8
      if (fx > leftPos - 8 && fx < leftPos + 86 && fy > topPos - 8 && fy < topPos + 35) {
        // Slide the height label to the side with more room, away from the red point.
        leftPos = clip(fx < (left + right) / 2 ? fx + 10 : fx - 88, 1, w - 79)
      }
    }
    dot(g, xx, yy, probingFirst ? 9 : 6, '#ffbb32', ink, 2.3)
    card(g, leftPos, topPos, 78, 27, ink)
    label(g, val, leftPos + 39, topPos + 14, '#fff', 16, 650)
  }
  if (first) dot(g, x(first.t), y(first.z), 5, orange, '#fff', 2)
  return from
}
