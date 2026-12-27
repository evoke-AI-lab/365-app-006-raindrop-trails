import { clamp, field, ratio, D } from './engine.js'
import { id, LAKE } from '../../../watershed/src/grid.js'

export const W = 840,
  H = 600,
  ink = '#103f45',
  gold = '#ffcf52',
  sea = '#007c7c',
  coral = '#c64324'
const font = 'system-ui, "PingFang HK", sans-serif'
export function canvas(w = W, h = H) {
  const node = document.createElement('canvas')
  node.width = w
  node.height = h
  return node
}
export function line(g, points, col, width = 4, dash = []) {
  if (!points.length) return
  g.save()
  g.beginPath()
  g.strokeStyle = col
  g.lineWidth = width
  g.lineCap = 'round'
  g.lineJoin = 'round'
  g.setLineDash(dash)
  points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
  g.stroke()
  g.restore()
}
export function label(g, text, x, y, size = 20, bg = ink, fg = 'white') {
  g.save()
  g.font = '680 ' + size + 'px ' + font
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const w = g.measureText(text).width + size * 1.2,
    h = size * 1.72
  x = clamp(x, w / 2 + 4, W - 4 - w / 2)
  y = clamp(y, h / 2 + 4, H - 4 - h / 2)
  g.fillStyle = bg
  g.beginPath()
  g.roundRect(x - w / 2, y - h / 2, w, h, size * 0.44)
  g.fill()
  g.fillStyle = fg
  g.fillText(text, x, y + 1)
  g.restore()
}
export function pin(g, [x, y], text, col = ink, r = 19) {
  g.save()
  g.beginPath()
  g.arc(x, y, r, 0, Math.PI * 2)
  g.shadowColor = '#0c303f66'
  g.shadowBlur = 6
  g.shadowOffsetY = 3
  g.fillStyle = col
  g.fill()
  g.shadowColor = 'transparent'
  g.strokeStyle = 'white'
  g.lineWidth = 3.5
  g.stroke()
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = col === gold ? '#243f40' : 'white'
  g.font = '750 ' + r * 1.1 + 'px ' + font
  g.fillText(text, x, y + 1)
  g.restore()
}
export function ring(g, p, r, color = gold, fill = false) {
  g.save()
  g.beginPath()
  g.arc(...p, r, 0, Math.PI * 2)
  g.lineWidth = 3
  g.strokeStyle = color
  if (fill) {
    g.fillStyle = color + '26'
    g.fill()
  } else g.setLineDash([8, 7])
  g.stroke()
  g.restore()
}
export function traceLine(g, pts, color, width = 6, dash = []) {
  line(g, pts, '#0d2c3cca', width + 4, dash)
  line(g, pts, color, width, dash)
}
export function arrow(g, start, az, len, color = gold) {
  const vector = (l, a) => [start[0] + l * Math.sin(a * D), start[1] - l * Math.cos(a * D)]
  const end = vector(len, az)
  traceLine(g, [start, end], color, 4)
  const p = (a) => [end[0] + 16 * Math.sin(a * D), end[1] - 16 * Math.cos(a * D)]
  traceLine(g, [p(az + 145), end, p(az - 145)], color, 4)
}
const ramp = [
  [0, 205, 222, 179],
  [100, 158, 202, 147],
  [240, 106, 179, 137],
  [380, 69, 145, 120],
  [500, 108, 150, 109],
  [670, 193, 183, 123],
  [850, 221, 188, 136],
  [1000, 241, 219, 186],
]
function palette(z) {
  const t = ramp.findIndex((s) => s[0] > z)
  const [za, ...a] = ramp[Math.max(0, t - 1)],
    [zb, ...b] = ramp[Math.max(1, t)]
  return a.map((v, k) => v + ((b[k] - v) * (z - za)) / (zb - za))
}
const colors = Array.from({ length: 1001 }, (_, i) => palette(i))
export function relief(m, v, width = W) {
  const h = Math.round(width / ratio),
    out = canvas(width, h),
    g = out.getContext('2d')
  const image = g.createImageData(width, h),
    data = image.data
  const step = v.w / width
  const z = new Float32Array((width + 2) * (h + 2)),
    stride = width + 2
  for (let j = -1; j <= h; j++)
    for (let i = -1; i <= width; i++)
      z[(j + 1) * stride + i + 1] = m.at(v.x - v.w / 2 + (i + 0.5) * step, v.y + v.h / 2 - (j + 0.5) * step)
  for (let j = 0; j < h; j++)
    for (let i = 0; i < width; i++) {
      const k = (j + 1) * stride + i + 1,
        e = z[k],
        p = (j * width + i) * 4
      const x = v.x - v.w / 2 + (i + 0.5) * step,
        y = v.y + v.h / 2 - (j + 0.5) * step
      const f = m.f[id(x, y)] & 63
      if (!(e > 0) || f >= LAKE) {
        const light = 7 * Math.sin(i * 0.026 + j * 0.052) + Math.cos(j * 0.1) * 2
        data[p] = 40 + light
        data[p + 1] = 115 + light + (f >= LAKE ? 20 : 0)
        data[p + 2] = 135 + light
      } else {
        const dx = (z[k + 1] - z[k - 1]) / (step * 2),
          dy = (z[k + stride] - z[k - stride]) / (step * 2)
        const l = (0.7 * dx + 0.56 * dy + 0.68) / Math.hypot(dx, dy, 1)
        let s = clamp(0.63 + 0.5 * l, 0.4, 1.3)
        const contour = Math.floor(e / 20)
        if (contour !== Math.floor(z[k - 1] / 20) || contour !== Math.floor(z[k - stride] / 20))
          s *= Math.round(e / 20) % 5 === 0 ? 0.7 : 0.87
        const color = colors[clamp(Math.round(e), 0, 999)]
        for (let t = 0; t < 3; t++) data[p + t] = color[t] * s
      }
      data[p + 3] = 255
    }
  g.putImageData(image, 0, 0)
  return out
}
export function decorate(g, v, level, compact) {
  const size = compact ? 25 : 17
  const span = [2000, 1000, 500, 250, 100, 50].find((x) => x < v.w * 0.23) || 25
  const w = (span / v.w) * W
  g.save()
  g.font = 'bold ' + size + 'px ' + font
  g.fillStyle = '#113e48dc'
  g.beginPath()
  g.roundRect(17, H - 20 - 42 * (compact ? 1.28 : 1), w + 30, compact ? 56 : 44, 9)
  g.fill()
  line(
    g,
    [
      [32, H - 35],
      [32, H - 29],
      [32 + w, H - 29],
      [32 + w, H - 35],
    ],
    'white',
    3,
  )
  g.fillStyle = 'white'
  g.textAlign = 'center'
  g.fillText(span + ' m', 32 + w / 2, H - 39)
  if (level) label(g, '等高距 20 m', W - 106, H - 44, size, '#123c45dc')
  g.translate(W - 50, 55)
  g.beginPath()
  g.arc(0, 0, 35, 0, 2 * Math.PI)
  g.fillStyle = '#113e48db'
  g.fill()
  g.font = 'bold 19px ' + font
  g.fillStyle = 'white'
  g.fillText('N', 0, -7)
  g.beginPath()
  g.moveTo(0, -4)
  g.lineTo(12, 22)
  g.lineTo(0, 16)
  g.lineTo(-12, 22)
  g.closePath()
  g.fillStyle = gold
  g.fill()
  g.restore()
}
export function atlas(m, site) {
  const v = field(site),
    pos = (p) => {
      const [u, w] = v.uv(p)
      return [W * u, H * w]
    }
  let base
  const peaks = m.list
    .filter((p) => p.type === 'Hill' && p.cn)
    .filter((p) => {
      const [x, y] = pos([p.x, p.y])
      return x > 40 && x < W - 40 && y > 40 && y < H - 40
    })
    .sort((a, b) => m.at(b.x, b.y) - m.at(a.x, a.y))
  return {
    v,
    pos,
    m,
    site,
    peaks,
    base(g) {
      base ??= relief(m, v)
      g.drawImage(base, 0, 0, W, H)
    },
    names(g, omit = [], max = 4) {
      const seen = omit.map(pos)
      for (const p of peaks) {
        const at = pos([p.x, p.y])
        if (seen.some((q) => Math.abs(q[0] - at[0]) < 132 && Math.abs(q[1] - at[1]) < 70)) continue
        if (seen.length >= max + omit.length) break
        label(g, '▲ ' + p.cn, at[0], at[1], 19, '#163f3fbd')
        seen.push(at)
      }
    },
  }
}
export function tint(g, w, h, get) {
  const c = canvas(w, h),
    k = c.getContext('2d'),
    pic = k.createImageData(w, h)
  for (let i = 0; i < w * h; i++) {
    const color = get(i)
    if (color) pic.data.set(color, 4 * i)
  }
  k.putImageData(pic, 0, 0)
  g.save()
  g.imageSmoothingEnabled = false
  g.drawImage(c, 0, 0, W, H)
  g.restore()
}
export function frame(g, atlas, put, show = true, compact = false) {
  g.save()
  g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0)
  g.clearRect(0, 0, W, H)
  atlas.base(g)
  put(g)
  decorate(g, atlas.v, show, compact)
  g.restore()
}
export function profileChart(rows, tunnel = false) {
  const d = rows.at(-1).d,
    h = Math.max(...rows.map((v) => v.z), 1)
  const low = Math.min(...rows.map((v) => v.line ?? v.z), 0)
  const x = (r) => (8 + (324 * r.d) / d).toFixed(1),
    y = (z) => (105 - (94 * (z - low)) / (h - low)).toFixed(1)
  const line = (key) => rows.map((r) => x(r) + ',' + y(r[key])).join(' ')
  return (
    '<svg role="img" aria-label="高程剖面，左端至右端" viewBox="0 0 340 132"><path fill="#c6e0c9" d="M8,105 L' +
    line('z') +
    ' L332,105Z"/><polyline fill="none" stroke="#187663" stroke-width="2" points="' +
    line('z') +
    '"/>' +
    (tunnel
      ? '<polyline fill="none" stroke="#b94122" stroke-width="3" points="' + line('line') + '"/>'
      : '') +
    '<g fill="#214e4c" font-size="13"><text x="8" y="16">' +
    Math.round(h) +
    ' m</text><text x="8" y="124">A</text><text x="332" text-anchor="end" y="124">' +
    Math.round(d) +
    ' m · B</text></g></svg>'
  )
}
export function panorama(g, view, x, y, w, h, ghost = null, reference = view) {
  g.save()
  g.beginPath()
  g.rect(x, y, w, h)
  g.clip()
  const bg = g.createLinearGradient(0, y, 0, y + h)
  bg.addColorStop(0, '#85c3d4')
  bg.addColorStop(0.56, '#ffedc3')
  bg.addColorStop(1, '#ffd58e')
  g.fillStyle = bg
  g.fillRect(x, y, w, h)
  // Both strips share the angular scale of the question. Keep faint returns
  // outside the target range visible, even at a very different camera angle.
  const lo = Math.min(...reference.outline),
    hi = Math.max(...reference.outline)
  const mid = (lo + hi) / 2,
    scale = Math.max(3, (hi - lo) * 0.66)
  const py = (v) => y + h * (0.51 - 0.274 * Math.atan((v - mid) / scale))
  const point = (v, k, arr) => [x + (k * w) / (arr.length - 1), py(v)]
  for (let k = 2; k >= 0; k--) {
    g.beginPath()
    g.moveTo(x, y + h)
    for (const p of view.layers[k].map(point)) g.lineTo(...p)
    g.lineTo(x + w, y + h)
    g.closePath()
    const fill = g.createLinearGradient(0, y, 0, y + h)
    fill.addColorStop(0, ['#23685e', '#61a197', '#b4c8bb'][k])
    fill.addColorStop(1, ['#073d3f', '#237170', '#548688'][k])
    g.fillStyle = fill
    g.fill()
    line(g, view.layers[k].map(point), '#d5edc480', 1.6)
  }
  line(
    g,
    [
      [x + w / 2, y],
      [x + w / 2, y + h],
    ],
    '#ffffff91',
    1.5,
    [6, 6],
  )
  if (ghost) traceLine(g, ghost.outline.map(point), gold, 2.6, [7, 5])
  g.restore()
}
