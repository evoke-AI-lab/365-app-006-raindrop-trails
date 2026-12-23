import { clip } from './elevation.js'
import { east, north, id, delta, EVEN, FILL } from './grid.js'

export const colors = ['#48ecff', '#ffbd46', '#e4b6ff']
export const ink = ['#006883', '#934300', '#6939a0']
export const deep = ['#003a57', '#713408', '#52267a']
const type = '-apple-system, BlinkMacSystemFont,"PingFang HK","Noto Sans TC",sans-serif'
function font(ctx, size = 14, weight = 600) {
  ctx.font = weight + ' ' + size + 'px ' + type
  ctx.textBaseline = 'middle'
}
export function makeCanvas(w, h) {
  const can = document.createElement('canvas')
  can.width = Math.round(w)
  can.height = Math.round(h)
  return can
}
export function setup(canvas, w, h, scale) {
  const pw = Math.max(1, Math.round(w * scale)),
    ph = Math.max(1, Math.round(h * scale))
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw
    canvas.height = ph
  }
  const ctx = canvas.getContext('2d')
  ctx.setTransform(pw / w, 0, 0, ph / h, 0, 0)
  ctx.clearRect(0, 0, w, h)
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.textAlign = 'center'
  return ctx
}
export const box = (g, x, y, w, h, r, color) => {
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fillStyle = color
  g.fill()
}
export const dot = (ctx, x, y, r, color, outline = '', w = 1.6) => {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fillStyle = color
  ctx.fill()
  if (outline) {
    ctx.strokeStyle = outline
    ctx.lineWidth = w
    ctx.stroke()
  }
}
function line(ctx, a, b, col, w = 1.5) {
  ctx.beginPath()
  ctx.moveTo(...a)
  ctx.lineTo(...b)
  ctx.strokeStyle = col
  ctx.lineWidth = w
  ctx.stroke()
}
const outside = (cam, [x, y], d = 0) => x < d || y < d || x > cam.W - d || y > cam.H - d
const diff = ([x, y], [u, v]) => Math.hypot(x - u, y - v)
const tint = (p, r, g, b, t) => {
  const v = 1 - t
  return (
    0xff000000 |
    (((p & 255) * v + r * t) | 0) |
    ((((p >> 8) & 255) * v + g * t) << 8) |
    ((((p >> 16) & 255) * v + b * t) << 16)
  )
}
const soft = (p, f) => tint(p, 5, 33, 46, f)
const zones = [
  [0, 202, 255],
  [255, 164, 12],
  [187, 103, 255],
  [235, 87, 85],
  [21, 193, 149],
  [17, 186, 155],
]
// Tint the actual visible cell beneath each pixel. The covered, missed and
// overdrawn masks are sampled by the same grid-centre rule as assessment.
export function paintRaster(
  canvas,
  field,
  { gates = [], strong = false, answer = null, ghost = false, whole = null } = {},
) {
  const { pixels, hits, plan, cam } = field,
    { W, H } = cam
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W
    canvas.height = H
  }
  const g = canvas.getContext('2d')
  const out = new ImageData(W, H)
  const data = new Uint32Array(out.data.buffer)
  if (!gates.length || ghost) data.set(pixels)
  else {
    const mask = new Uint8Array(hits.length)
    const g0 = gates[0],
      g1 = gates[1]
    let last = -2,
      t = 0
    for (let i = 0; i < hits.length; i++) {
      const j = hits[i]
      if (j !== last) {
        last = j
        const a = g0?.includes(j),
          b = g1?.includes(j)
        t = a ? (b ? 3 : 1) : b ? 2 : whole?.includes(j) ? 6 : 0
        if (answer) {
          const sketched = answer.contains(j)
          t = a || b ? (sketched ? 5 : 2) : sketched ? 4 : 0
        }
      }
      mask[i] = t
    }
    const st = clip(Math.round(W / 850), 1, 4)
    for (let y = 0, i = 0; y < H; y++)
      for (let x = 0; x < W; x++, i++) {
        const t = mask[i],
          p = pixels[i]
        if (!t) {
          data[i] = strong ? (plan ? tint(p, 245, 246, 235, 0.13) : soft(p, 0.27)) : p
          continue
        }
        const edge =
          (x > st && t !== mask[i - st]) ||
          (x < W - st && t !== mask[i + st]) ||
          (y > st && t !== mask[i - st * W]) ||
          (y < H - st && t !== mask[i + st * W])
        let opacity = answer ? 0.53 : whole ? (t === 6 ? 0.44 : 0.72) : strong ? 0.41 : plan ? 0.2 : 0.17
        if (answer && ((t === 2 && (x + y) % 12 < 3) || (t === 4 && (x - y + H + W) % 12 < 3))) opacity = 0.72
        const [r, g, b] = zones[t - 1]
        let col = tint(p, r, g, b, opacity)
        if (edge) {
          if (plan) col = tint(p, r * 0.6, g * 0.59, b * 0.55, strong ? 0.98 : 0.65)
          else col = tint(p, 145 + 0.41 * r, 145 + 0.41 * g, 145 + 0.41 * b, strong ? 0.95 : 0.52)
        }
        data[i] = col
      }
  }
  g.putImageData(out, 0, 0)
  if (!plan) {
    const v = g.createRadialGradient(
      W * 0.5,
      H * 0.46,
      Math.min(W, H) * 0.29,
      W * 0.5,
      H * 0.5,
      Math.hypot(W, H) * 0.52,
    )
    v.addColorStop(0, 'rgba(8,24,41,0)')
    v.addColorStop(1, 'rgba(4,20,34,.23)')
    g.fillStyle = v
    g.fillRect(0, 0, W, H)
  }
}
function point(m, cam, i) {
  return cam.project(east(i), north(i), m.z[i])
}
export function hit(field, u, v) {
  if (u < 0 || v < 0 || u >= 1 || v >= 1) return -1
  const { W, H } = field.cam
  return field.hits[Math.floor(v * H) * W + Math.floor(u * W)]
}
export function projectRoutes(m, cam, p) {
  return p.legs.map((path, k) => {
    const points = path.cells.map((i) => point(m, cam, i))
    const handle = [points[0][0], points[0][1] - 40]
    return { path, points, k, handle, tail: points.at(-1) }
  })
}
function table(ctx, cam, m, field, p, options) {
  const { W, H } = cam,
    small = W < 520
  const paths = projectRoutes(m, cam, p)
  const map = { ctx, cam, m, field, p, options, paths, small, plan: field.plan, blocked: [] }
  const [a, b] = paths
  if (Math.abs(a.handle[0] - b.handle[0]) < 51 && Math.abs(a.handle[1] - b.handle[1]) < 62) {
    const direction = a.handle[0] <= b.handle[0] ? 1 : -1
    const mid = (b.handle[0] + a.handle[0]) / 2
    a.handle[0] = mid - 29 * direction
    b.handle[0] = mid + 29 * direction
  }
  const head = options.reserve || 0
  if (head) {
    map.blocked.push([0, 0, W, head])
    map.blocked.push([W - (small ? 47 : 69), H * 0.5 - 74, W, H * 0.5 + 74])
    if (!options.solo) map.blocked.push([W / 2 - 99, H - 63, W / 2 + 99, H])
  }
  const low = options.bottom || 0
  if (low) map.blocked.push([0, H - low, W, H])
  if (options.markers !== false)
    for (const item of paths) {
      let [x, y] = item.handle
      if (y < head + 16 && item.points[0][1] >= 0) y = item.points[0][1] + 38
      if (x > -20 && x < W + 20) x = clip(x, 20, W - 20)
      item.handle = [x, y]
      map.blocked.push([x - 25, y - 25, x + 25, y + 25])
      const [u, v] = item.points[0]
      map.blocked.push([u - 11, v - 11, u + 11, v + 11])
    }
  map.blocked.push([W - 62, H - low - 63, W, H - low])
  map.blocked.push([0, H - low - 49, field.plan ? 173 : 112, H - low])
  if (!options.hide)
    for (const { points } of paths) {
      for (let j = 0; j < points.length; j += Math.max(1, Math.floor(points.length / 75))) {
        const [x, y] = points[j]
        map.blocked.push([x - 6, y - 6, x + 6, y + 6])
      }
    }
  return map
}
function open(map, x, y, w, h, pad = 3) {
  if (x < w / 2 + pad || x > map.cam.W - w / 2 - pad || y < h / 2 + pad || y > map.cam.H - h / 2 - pad)
    return false
  return !map.blocked.some(
    ([l, t, r, b]) =>
      l < x + w / 2 + pad && x - w / 2 - pad < r && t < y + h / 2 + pad && b > y - h / 2 - pad,
  )
}
function occupy(map, x, y, w, h) {
  map.blocked.push([x - w / 2, y - h / 2, x + w / 2, y + h / 2])
}
function channelLines(map, gauge, k) {
  const { m, cam, ctx: g, plan } = map
  const { tree, begin, end, size } = gauge
  if (size < 9) return
  const threshold = Math.max(3, Math.floor(size / (map.small ? 36 : 95)))
  g.save()
  const color = plan ? '#035579' : ['#b0f7ff', '#ffe3a2', '#f1d8ff'][k]
  for (let r = 0; r < 3; r++) {
    g.beginPath()
    for (let j = begin + 1; j < end; j++) {
      const n = tree.count[j]
      if (n < threshold || r !== (n > size * 0.18 ? 2 : n > size * 0.055 ? 1 : 0)) continue
      const i = tree.cells[j],
        a = point(m, cam, i)
      if (outside(cam, a, -50)) continue
      const b = point(m, cam, i + delta[m.f[i] & 7])
      g.moveTo(...a)
      g.lineTo(...b)
    }
    g.globalAlpha = plan ? 0.87 : 0.82
    g.lineWidth = [0.95, 1.55, 2.4][r]
    g.strokeStyle = color
    g.stroke()
  }
  g.restore()
}
export function along(path, d) {
  const {
    points,
    path: { ds },
  } = path
  if (d <= 0 || points.length === 1) return points[0]
  if (d >= ds.at(-1)) return points.at(-1)
  let a = 0,
    b = points.length - 1
  while (b - a > 1) {
    const k = (a + b) >>> 1
    if (ds[k] < d) a = k
    else b = k
  }
  const t = (d - ds[a]) / (ds[b] - ds[a])
  return [points[a][0] + (points[b][0] - points[a][0]) * t, points[a][1] + (points[b][1] - points[a][1]) * t]
}
function segment(map, path, k, from, to, light = false) {
  if (to <= from) return
  const { ctx: g, plan, small, m } = map,
    {
      points,
      path: { cells, ds },
    } = path
  const main = plan ? ink[k] : colors[k]
  const scale = small ? 0.79 : 1
  const stroke = (col, w) => {
    g.lineWidth = w * scale
    g.strokeStyle = col
    g.stroke()
  }
  g.save()
  if (light) g.globalAlpha = 0.48
  g.beginPath()
  g.moveTo(...along(path, from))
  for (let j = 0; j < points.length; j++) if (ds[j] > from && ds[j] <= to) g.lineTo(...points[j])
  g.lineTo(...along(path, to))
  if (!plan && !light) {
    g.shadowColor = colors[k]
    g.shadowBlur = 12
    stroke(main, 4)
    g.shadowBlur = 0
  }
  stroke(plan ? 'rgba(255,255,247,.95)' : 'rgba(4,34,44,.69)', light ? 4 : 8.4)
  stroke(main, light ? 2.2 : 5.2)
  if (!light) stroke(plan ? 'rgba(255,255,255,.29)' : 'rgba(255,255,255,.63)', 1.45)
  if (!light) {
    // Mark the outgoing step from an ambiguous flat or filled cell.
    g.beginPath()
    let flagged = false
    for (let j = 0; j < cells.length - 1; j++)
      if (m.f[cells[j]] & (FILL | EVEN)) {
        if (ds[j] < from || ds[j] >= to) continue
        g.moveTo(...points[j])
        g.lineTo(...along(path, Math.min(to, ds[j + 1])))
        flagged = true
      }
    if (flagged) {
      g.setLineDash([2.1, 4.2])
      stroke(plan ? '#fffbe7' : deep[k], 2.8)
    }
  }
  g.restore()
}
function routes(map, progress) {
  const { paths, p, options } = map
  const current = options.active ?? 0,
    basin = options.basin
  const times = paths.map((q) => Math.min(q.path.len, progress * Math.max(...paths.map((v) => v.path.len))))
  for (const k of [1 - current, current]) {
    const bisect = p.meet ? paths[k].path.ds[p.joins[k]] : Infinity
    segment(map, paths[k], k, 0, Math.min(times[k], bisect), basin && k !== current)
  }
  if (p.meet) {
    const start = paths[0].path.ds[p.joins[0]]
    const length = Math.max(...paths.map((v, k) => times[k] - v.path.ds[p.joins[k]]))
    segment(map, paths[0], 2, start, start + length)
  }
  if (progress < 1) {
    for (const k of [1, 0]) {
      const q = paths[k],
        pt = along(q, times[k])
      dot(map.ctx, ...pt, 9, '#ffffff63')
      dot(map.ctx, ...pt, 5, colors[k], '#fff', 2)
    }
  }
}
function drop(map, item, k) {
  const { ctx: g, cam, plan, options } = map
  const [x, y] = item.handle,
    pt = item.points[0]
  if (outside(cam, pt, -8)) return
  const color = plan ? ink[k] : colors[k]
  const edge = plan ? 'white' : '#0d2732'
  const active = options.edit && options.active === k
  g.save()
  line(g, pt, [x, y], edge, 5.7)
  line(g, pt, [x, y], color, 3)
  dot(g, ...pt, 5, color, edge, 2)
  g.shadowColor = '#04182570'
  g.shadowBlur = 10
  g.shadowOffsetY = 3
  dot(g, x, y, 17.5, color, plan ? 'white' : '#fcfffa', 2)
  g.shadowBlur = 0
  g.shadowOffsetY = 0
  if (active) dot(g, x, y, 22, 'transparent', color, 2)
  g.fillStyle = plan ? 'white' : '#082733'
  font(g, 17, 790)
  g.fillText('AB'[k], x, y + 0.65)
  g.restore()
}

function badge(map, pt, text, k, { label = true, prefer = 1, ring = false } = {}) {
  const { cam, ctx: g, plan, small } = map
  if (outside(cam, pt, 2)) return
  const col = plan ? ink[k] : colors[k],
    fg = plan ? '#143343' : '#fffef6',
    bg = plan ? '#fffef6f5' : '#062530e8'
  const [a, b] = pt
  font(g, small ? 12 : 14, 650)
  const bw = g.measureText(text).width + 25,
    bh = small ? 25 : 29
  let x = a,
    y = b + prefer * 31,
    placed = false
  if (label)
    for (const dy of [prefer * 34, -prefer * 34, prefer * 56, -prefer * 56, 0, prefer * 69, -prefer * 69]) {
      for (const dx of [0, bw / 2 + 18, -bw / 2 - 18, bw / 2, -bw / 2, bw + 14, -bw - 14]) {
        const ox = clip(a + dx, 8 + bw / 2, cam.W - bw / 2 - 8),
          oy = b + dy
        if ((dy || Math.abs(ox - a) > bw / 2 + 7) && open(map, ox, oy, bw, bh, 3)) {
          x = ox
          y = oy
          placed = true
          break
        }
      }
      if (placed) break
    }
  if (placed) {
    line(g, [x, y], pt, plan ? '#fefcf4' : '#073240', 3.5)
    line(g, [x, y], pt, col, 1.55)
    g.save()
    g.shadowColor = '#0a252e38'
    g.shadowBlur = 4
    g.shadowOffsetY = 2
    box(g, x - bw / 2, y - bh / 2, bw, bh, 8, bg)
    g.restore()
    g.fillStyle = fg
    g.fillText(text, x + 3, y + 0.45)
    box(g, x - bw / 2 + 6, y - 6, 3.5, 12, 2, col)
    occupy(map, x, y, bw, bh)
  }
  if (ring) dot(g, a, b, 12, '#ffffff35', col, 1.7)
  dot(g, a, b, 6.8, plan ? 'white' : '#0d2634', col, 2.6)
  dot(g, a, b, 2.55, col)
  occupy(map, a, b, 18, 18)
}
function places(map) {
  const { m, cam, plan, ctx: g, options, small } = map
  const { W, H, v } = cam
  const candidates = [],
    limit = small ? 4 : 8
  const used = new Set()
  for (let p of m.list) {
    if (!['Hill', 'Bay', 'Pass', 'Reservoir', 'Harbour', 'Village', 'Island', 'Cape'].includes(p.type))
      continue
    if (!p.cn || p.name.length > 7) continue
    if (Math.abs(p.x - v.x) > v.width * 2 || Math.abs(p.y - v.y) > v.width * (1 + H / W) * 1.6) continue
    const h = m.at(p.x, p.y)
    if (!Number.isFinite(h)) continue
    const [x, y] = cam.project(p.x, p.y, h)
    if (outside(cam, [x, y], 12)) continue
    const primary = p.name === options.title
    let rank = primary
      ? 10
      : p.type === 'Hill'
        ? 5 + h / 500
        : p.type === 'Reservoir'
          ? 5
          : p.type === 'Bay'
            ? 4
            : p.type === 'Village'
              ? 1
              : 2
    if (!primary && options.gates?.some((q) => q?.includes(id(p.x, p.y)))) rank -= 1
    candidates.push({ x, y, p, rank, primary })
  }
  let seen = []
  for (const q of candidates.sort((u, v) => v.rank - u.rank)) {
    const { p, x, y, primary } = q
    if (used.has(p.name) || seen.some((o) => diff([x, y], o) < (small ? 95 : 135))) continue
    if (!options.hide && map.p.legs.some((t) => t.out.feature?.name === p.name)) continue
    const hill = p.type === 'Hill'
    font(g, primary ? (small ? 14 : 16) : small ? 11 : 13, primary ? 720 : 560)
    const w = g.measureText(p.name).width + 8
    if (!open(map, x, y, w, 36, 5)) continue
    g.save()
    g.strokeStyle = plan ? '#fffff9ef' : '#113744de'
    g.lineWidth = 3.7
    g.fillStyle = plan ? '#2b4547' : primary ? '#fff9e0' : '#fefff9'
    const ty = hill ? y + 10 : y
    g.strokeText(p.name, x, ty)
    g.fillText(p.name, x, ty)
    if (hill) {
      g.beginPath()
      g.moveTo(x, y - 10)
      g.lineTo(x + 5, y - 2)
      g.lineTo(x - 5, y - 2)
      g.closePath()
      g.lineWidth = 2
      g.stroke()
      g.fill()
    }
    g.restore()
    occupy(map, x, y, w, 37)
    used.add(p.name)
    seen.push([x, y])
    if (seen.length >= limit) break
  }
  if (plan) {
    const labels = []
    for (let primary of [true, false]) {
      for (let [px, py, value, major] of map.field.labels) {
        if (primary !== major) continue
        const x = (px * W) / map.field.cam.W,
          y = (py * H) / map.field.cam.H
        if (
          !open(map, x, y, 32, 18, 6) ||
          labels.some(([u, v]) => (u - x) ** 2 + (v - y) ** 2 < (small ? 90 : 121) ** 2)
        )
          continue
        font(g, small ? 10.5 : 12, 680)
        g.lineWidth = 3.7
        g.strokeStyle = '#fffdeee8'
        g.fillStyle = '#733c22'
        g.strokeText(value, x, y)
        g.fillText(value, x, y)
        occupy(map, x, y, 32, 18)
        labels.push([x, y])
        if (labels.length > 23) return
      }
    }
  }
}
function furniture(map) {
  const { ctx: g, cam, small, plan, options, field } = map
  const { W, H, v, step } = cam
  const bottom = H - (options.bottom || 0)
  g.save()
  const x = W - 31,
    y = bottom - 31
  dot(g, x, y, 20.5, plan ? '#fffef5e8' : '#092932b8')
  g.translate(x, y)
  g.rotate((v.angle * Math.PI) / 180)
  g.fillStyle = plan ? '#113d49' : '#fff'
  g.beginPath()
  g.moveTo(0, -5)
  g.lineTo(-6, 12)
  g.lineTo(0, 8)
  g.lineTo(6, 12)
  g.closePath()
  g.fill()
  font(g, 10, 800)
  g.fillText('N', 0, -10.3)
  g.restore()
  const length =
    [20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000, 20000]
      .filter((i) => i / step <= (small ? 73 : 91))
      .at(-1) || 10
  const bar = length / step,
    px = 18,
    py = bottom - 19
  const fg = plan ? '#243d43' : '#fbffff',
    bg = plan ? '#fffef4f2' : '#062630d9'
  const compact = small && options.reserve && plan
  const detail = plan ? '等高距 ' + field.gap + ' m' : '高度 ×' + Number(v.lift.toFixed(2))
  g.save()
  font(g, 11, 650)
  g.textAlign = 'left'
  if (plan) {
    const txt = length >= 1000 ? length / 1000 + ' km' : length + ' m'
    const bw = Math.max(bar, g.measureText(txt).width + 2)
    if (compact) {
      box(g, px - 9, py - 38, Math.max(bw, 72) + 13, 49, 8, bg)
      g.fillStyle = fg
      g.fillText(txt, px - 1, py - 12)
      g.fillText(detail, px - 1, py - 27)
    } else {
      box(g, px - 9, py - 22, bw + g.measureText(detail).width + 35, 37, 8, bg)
      g.fillStyle = fg
      g.fillText(txt, px, py - 11)
      g.font = '600 11px ' + type
      g.fillText(detail, px + bw + 15, py - 3)
    }
    line(g, [px, py + 3], [px + bar, py + 3], fg, 1.8)
    for (let i of [0, bar / 2, bar]) line(g, [px + i, py + 3], [px + i, py - 1], fg, 1.7)
  } else {
    box(g, px - 8, py - 14, g.measureText(detail).width + 18, 25, 7, bg)
    g.fillStyle = fg
    g.fillText(detail, px + 1, py - 1)
  }
  g.restore()
}
export function compose(ctx, m, cam, field, p, options = {}) {
  const map = table(ctx, cam, m, field, p, options)
  const { paths } = map
  const {
    hide = false,
    markers = true,
    gates = [],
    progress = 1,
    basin = false,
    active = 0,
    probe = null,
    sketch = null,
    answer = null,
  } = options
  if (!hide && options.whole) channelLines(map, options.whole, 0)
  if (!hide && basin && gates[active]) channelLines(map, gates[active], active)
  if (!hide && !options.solo) {
    if (options.whole) {
      const whole = options.whole
      segment(map, paths[active], active, 0, paths[active].path.len)
      badge(map, point(m, cam, whole.point), whole.lake.name, 0)
    } else routes(map, progress)
  }
  if (!hide && options.solo && answer?.demo) {
    const path = answer.demo
    const q = { path, points: path.cells.map((i) => point(m, cam, i)) }
    segment(map, q, 1, 0, path.len)
    badge(map, q.points[0], answer.caption, 1, { prefer: -1 })
  }
  if (sketch) drawSketch(map, sketch, !!answer)
  if (probe !== null)
    badge(map, point(m, cam, probe), options.solo ? '觀察點 P' : 'P', active, { ring: true, prefer: 1 })
  if (!hide && progress >= 1 && !options.solo && !basin) {
    if (p.meet) {
      badge(map, paths[0].tail, p.legs[0].out.name, 2)
      if (p.junction !== p.legs[0].end && p.junction !== p.a && p.junction !== p.b)
        badge(map, point(m, cam, p.junction), '匯合', 2, { prefer: -1 })
    } else {
      for (const k of [0, 1]) badge(map, paths[k].tail, p.legs[k].out.name, k)
    }
  }
  if (markers) {
    for (const k of options.whole ? [active] : [1 - active, active]) drop(map, paths[k], k)
  }
  if (!options.clean) places(map)
  if (!options.clean) furniture(map)
  return map
}
export function drawSketch(map, points, closed) {
  if (!points.length) return
  const { ctx, cam } = map
  const arr = points.map((p) => cam.project(p[0], p[1]))
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(...arr[0])
  for (const p of arr.slice(1)) ctx.lineTo(...p)
  if (closed) ctx.closePath()
  ctx.strokeStyle = 'white'
  ctx.lineWidth = 5
  ctx.stroke()
  ctx.strokeStyle = '#6737b5'
  ctx.lineWidth = 2.7
  ctx.stroke()
  if (!closed) {
    ctx.fillStyle = '#7840b517'
    ctx.fill('evenodd')
    line(ctx, arr.at(-1), arr[0], '#7245a5aa', 1.4)
    dot(ctx, ...arr[0], 6, 'white', '#723cb3', 2)
    dot(ctx, ...arr.at(-1), 3.5, '#723cb3')
  }
  ctx.restore()
}
// Animated glints show direction only. They are spaced by screen path
// length rather than hydrological travel time.
export function glints(ctx, map, time) {
  const { paths, p, plan } = map
  if (!paths || map.options.hide || map.options.solo) return
  ctx.save()
  const wide = map.cam.W > 550
  for (const k of [0, 1]) {
    if (map.options.basin && k !== map.options.active) continue
    const path = paths[k]
    const end = p.meet && k === 1 && !map.options.basin ? path.path.ds[p.joins[k]] : path.path.len
    const every = (wide ? 91 : 56) * map.cam.step
    for (let d = ((time / 2200 + 0.25 + k * 0.13) % 1) * every; d < end; d += every) {
      const o = along(path, d)
      if (outside(map.cam, o, 2)) continue
      dot(ctx, ...o, wide ? 3.4 : 2.8, plan ? '#ffffffdd' : '#ffffffda', plan ? ink[k] : deep[k], 0.78)
    }
  }
  ctx.restore()
}
