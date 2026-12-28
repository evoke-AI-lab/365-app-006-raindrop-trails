// Orthographic solid of the *same* rectangle as the task map. Scan the
// surface front to back, retaining the nearest texel for each visible pixel.
// The ground texture and markers can change without reprojecting the terrain.
import { W, H, canvas, relief, line, label, pin, ink, coral, gold } from './atlas.js'
import { D, clamp, dist } from './engine.js'
import { covers, paintTowerTags, towerTags } from './tower-labels.js'
import { id, LAKE, xy } from '../../../watershed/src/grid.js'
const cache = new WeakMap()
const TW = 1008,
  TH = 720
export const defaultOrbit = () => ({ yaw: -24, tilt: 53, lift: 1.5 })
export function releaseBlock(a) {
  cache.delete(a)
}
function ground(a) {
  const { v, m } = a
  const base = relief(m, v, TW, 'model')
  const bed = canvas(TW, TH),
    b = bed.getContext('2d', { willReadFrequently: true })
  const surface = new Float32Array(TW * TH)
  let low = Infinity
  for (let j = 0; j < TH; j++) {
    const y = v.y + v.h * (0.5 - (j + 0.5) / TH)
    for (let i = 0; i < TW; i++) {
      const x = v.x + v.w * ((i + 0.5) / TW - 0.5)
      const z = m.at(x, y)
      const f = m.f[id(x, y)] & 63
      const h = f >= LAKE ? m.lakes[f - LAKE].level : !Number.isFinite(z) ? 0 : z
      surface[j * TW + i] = h
      if (h < low) low = h
    }
  }
  const data = { base, b, surface, low }
  cache.set(a, data)
  return data
}
export function blockCamera(v, surface, low, orbit, quick) {
  const { yaw, tilt, lift } = orbit
  const w = quick ? 560 : 1260,
    h = quick ? 400 : 900
  const c = Math.cos(yaw * D),
    s = Math.sin(yaw * D)
  const down = Math.cos(tilt * D),
    rise = Math.sin(tilt * D) * lift
  const bottom = low - (v.w * 0.047) / rise
  const a = v.w / 2,
    b = v.h / 2
  const extent = Math.abs(c) * a + Math.abs(s) * b
  const near = Math.abs(s) * a + Math.abs(c) * b
  const front = near * down - bottom * rise
  let back = Infinity
  for (let i = 0; i < TH; i += 6) {
    const y = ((i + 0.5) / TH - 0.5) * v.h
    for (let j = 0; j < TW; j += 6) {
      const x = ((j + 0.5) / TW - 0.5) * v.w
      back = Math.min(back, (x * s + y * c) * down - surface[i * TW + j] * rise)
    }
  }
  const scale = Math.min((w * 0.935) / (extent * 2), (h * 0.76) / (front - back))
  const local = w / W / scale
  const y0 = h * 0.536 - (front + back) * 0.5 * scale
  const project = ([x, y], z) => {
    const u = x - v.x,
      t = v.y - y
    return [W * 0.5 + (u * c - t * s) / local, (y0 * H) / h + ((u * s + t * c) * down - z * rise) / local]
  }
  const floor = [
    [-a, -b],
    [a, -b],
    [a, b],
    [-a, b],
  ].map(([u, t]) => project([v.x + u, v.y - t], bottom))
  return { w, h, a, b, scale, c, s, down, rise, bottom, y0, project, floor }
}
function geometry(data, v, orbit, quick) {
  const { surface, low } = data
  const cam = blockCamera(v, surface, low, orbit, quick)
  const { w, h, a, b, scale, c, s, down, rise, bottom, y0 } = cam
  const hits = new Int32Array(w * h).fill(-1)
  // Negative values are the unselectable edges of the model base.
  const step = Math.min(v.w / TW, quick ? 1.1 / scale : 0.72 / scale)
  const span = TW / v.w
  const clip = (base, d, half) =>
    Math.abs(d) < 1e-8
      ? Math.abs(base) <= half
        ? [-Infinity, Infinity]
        : [Infinity, -Infinity]
      : d > 0
        ? [(-half - base) / d, (half - base) / d]
        : [(half - base) / d, (-half - base) / d]
  for (let i = 0; i < w; i++) {
    const along = (i + 0.5 - w * 0.5) / scale,
      x0 = along * c,
      y1 = -along * s
    const [left, right] = clip(x0, s, a),
      [top, last] = clip(y1, c, b)
    const far = Math.max(top, left),
      front = Math.min(last, right)
    if (front < far) continue
    const side = last < right ? 0 : 32
    let limit = h
    for (let d = front; d >= far; d -= step) {
      const x = Math.max(0, Math.min(TW - 1, ((x0 + d * s + a) * span) | 0))
      const y = Math.max(0, Math.min(TH - 1, ((y1 + d * c + b) * span) | 0))
      const j = y * TW + x,
        z = surface[j]
      const q = Math.max(0, Math.round(y0 + (d * down - z * rise) * scale))
      if (q >= limit) continue
      if (limit === h) {
        const base = Math.min(h, Math.round(y0 + (d * down - bottom * rise) * scale))
        for (let r = q; r < base; r++) {
          const shade = Math.round((20 * (base - r)) / (base - q))
          hits[r * w + i] = -2 - side - shade
        }
      }
      for (let k = q; k < (limit === h ? q + 1 : limit); k++) hits[k * w + i] = j
      limit = q
    }
  }
  const plate = canvas(w, h),
    ctx = plate.getContext('2d'),
    pixels = ctx.createImageData(w, h)
  return { cam, plate, ctx, pixels, hits }
}
function compass(g, orbit, small) {
  const { yaw, tilt, lift } = orbit
  g.save()
  g.translate(W - (small ? 66 : 50), small ? 63 : 48)
  g.scale(small ? 1.3 : 1, small ? 1.3 : 1)
  g.fillStyle = '#ffffffd9'
  g.strokeStyle = '#84a8b0'
  g.lineWidth = 1.3
  g.beginPath()
  g.arc(0, 0, 35, 0, Math.PI * 2)
  g.fill()
  g.stroke()
  const r = Math.atan2(Math.sin(yaw * D), Math.cos(yaw * D) * Math.cos(tilt * D))
  g.rotate(r)
  for (let i = 0; i < 2; i++) {
    g.fillStyle = i ? ink : coral
    g.beginPath()
    g.moveTo(0, -18)
    g.lineTo(6, 0)
    g.lineTo(-6, 0)
    g.closePath()
    g.fill()
    g.rotate(Math.PI)
  }
  g.translate(0, -25)
  g.rotate(-r)
  g.font = '750 14px system-ui'
  g.textBaseline = 'middle'
  g.textAlign = 'center'
  g.fillStyle = ink
  g.fillText('N', 0, 0)
  g.restore()
  g.save()
  g.font = '650 ' + (small ? 24 : 16) + 'px system-ui, "PingFang HK", sans-serif'
  g.fillStyle = '#345b61'
  g.textAlign = 'left'
  g.fillText(lift === 1 ? '垂直原比例' : '垂直 × ' + lift, small ? 21 : 25, H - (small ? 24 : 18))
  g.textAlign = 'right'
  g.fillText('拖動旋轉', W - (small ? 21 : 25), H - (small ? 24 : 18))
  g.restore()
}
function paintBase(g, floor) {
  const ctx = g.createLinearGradient(0, 0, 110, H)
  ctx.addColorStop(0, '#d7eced')
  ctx.addColorStop(0.55, '#ecf4ee')
  ctx.addColorStop(1, '#f1f5f2')
  g.fillStyle = ctx
  g.fillRect(0, 0, W, H)
  g.save()
  g.shadowColor = '#12394265'
  g.shadowBlur = 33
  g.shadowOffsetY = 14
  g.fillStyle = '#3f605a'
  g.beginPath()
  floor.forEach((p) => g.lineTo(...p))
  g.closePath()
  g.fill()
  g.restore()
}
function tower(g, base, apex) {
  const w = clamp((base[1] - apex[1]) * 0.31, 2.5, 10)
  const left = [base[0] - w, base[1]],
    right = [base[0] + w, base[1]]
  line(g, [left, apex, right], '#153938', 5)
  line(g, [left, apex, right], '#fff5d2', 2)
}
function annotations(g, tool, data, small, inspection, study) {
  const a = tool.a,
    { m, site } = a
  const { project } = data.scene.cam
  const proj = (p, h = 0) => project(p, (m.at(...p) || 0) + h)
  const size = small ? 23 : 17,
    r = small ? 24 : 18
  const marks = study?.q.pair
    ? study.q.pair.points.map((p, i) => [xy(p.start), 'AB'[i], i ? gold : ink])
    : tool.markers()
  const taken = (data.anchors = [])
  if (tool.testing) {
    const f = tool.evidence(),
      A = proj(f.from, f.height),
      B = proj(f.point, 1.6)
    if (f.preview) {
      marks.push([f.from, '塔', gold, f.height])
      label(g, '主峰試算', small ? 98 : 78, small ? 45 : 35, size)
    }
    line(g, [A, B], ink, 6)
    line(g, [A, B], gold, 3)
    const path = f.rows.map((row) => project(row.p, row.line))
    for (let i = 1; i < path.length; i++) if (f.rows[i].gap < 0) line(g, [path[i - 1], path[i]], '#e7442f', 5)
    if (!f.clear) {
      const k = f.target,
        p = proj(f.rows[k].p)
      line(g, [p, path[k]], '#ffffff', 3, [6, 5])
      pin(g, p, '', coral, 7)
    }
  }
  if (tool.hasPosts) {
    const entries = marks.map(([p, key, fill, dy], index) => {
      const point = proj(p, dy)
      if (dy) tower(g, proj(p), point)
      return { p, point, key, fill, index, elevation: dy ? Math.round(m.at(...p)) + ' m' : '' }
    })
    const tags = towerTags(entries, small, [
      { x: W - 65, y: 63, w: 134, h: 134 },
      { x: W / 2, y: H - 22, w: W, h: 60 },
    ])
    paintTowerTags(g, tags)
    for (const box of tags) taken.push({ tag: [box.x, box.y], p: box.p, box })
  } else {
    for (const [p, key, fill, dy] of marks) {
      const base = proj(p),
        top = proj(p, dy)
      if (dy) tower(g, base, top)
      let tag = [top[0], top[1] - r - 16]
      if (taken.some((t) => dist(t.tag, tag) < 2 * r + 6)) tag = [top[0], top[1] + r + 17]
      line(g, [top, tag], 'white', 3.8)
      line(g, [top, tag], ink, 1.8)
      pin(g, top, '', fill, 4.8)
      pin(g, tag, key, fill, r)
      taken.push({ tag, p })
    }
  }
  if (site.top) {
    const p = proj(site.top)
    if (!taken.some((t) => Math.abs(t.tag[0] - p[0]) < (t.box ? 185 : 108) && Math.abs(t.tag[1] - p[1]) < (t.box ? 120 : 88))) {
      const end = [p[0], Math.max(36, p[1] - 56)]
      line(g, [p, end], 'white', 2.8)
      pin(g, p, '', ink, 5)
      label(g, '▲ ' + site.name + '  ' + Math.round(m.at(...site.top)) + ' m', ...end, size)
    }
  }
  if (inspection) pin(g, proj(inspection), '', gold, 9)
}
export function paintBlock(g, tool, view, small, fast, inspection) {
  const a = tool.a
  const data = cache.get(a) || ground(a)
  const { base, b } = data,
    { orbit } = view
  const key = [orbit.yaw, orbit.tilt, orbit.lift, fast].join(',')
  if (data.key !== key) {
    data.scene = geometry(data, a.v, orbit, fast)
    data.key = key
  }
  const { plate, ctx, pixels, cam, hits } = data.scene
  const { w, h, floor } = cam
  b.save()
  b.drawImage(base, 0, 0)
  b.scale(TW / W, TH / H)
  tool.paint(b, fast, small, 'model', view.study)
  b.restore()
  const img = b.getImageData(0, 0, TW, TH).data
  const out = pixels.data
  for (let i = 0; i < hits.length; i++) {
    const j = hits[i],
      k = i * 4
    if (j === -1) continue
    if (j < 0) {
      const v = -2 - j
      out[k] = 38 + v
      out[k + 1] = 70 + v
      out[k + 2] = 70 + v
    } else {
      const haze = 0.16 * (1 - i / (w * h)) ** 2
      out[k] = img[j * 4] * (1 - haze) + 180 * haze
      out[k + 1] = img[j * 4 + 1] * (1 - haze) + 222 * haze
      out[k + 2] = img[j * 4 + 2] * (1 - haze) + 234 * haze
    }
    out[k + 3] = 255
  }
  ctx.putImageData(pixels, 0, 0)
  paintBase(g, floor)
  g.drawImage(plate, 0, 0, W, H)
  annotations(g, tool, data, small, inspection, view.study)
  compass(g, orbit, small)
}
export function towerIndexAt(a, q) {
  return cache.get(a)?.anchors?.find((t) => t.box && covers(t.box, q))?.box.index ?? -1
}
export function groundPoint(a, q) {
  const data = cache.get(a)
  if (!data) return null
  const pin = data.anchors.find((t) => t.box ? covers(t.box, q) : dist(t.tag, q) < 24)
  if (pin) return pin.p
  const { cam, hits } = data.scene
  const x = Math.floor((q[0] * cam.w) / W),
    y = Math.floor((q[1] * cam.h) / H)
  if (x < 0 || x >= cam.w || y < 0 || y >= cam.h) return null
  const j = hits[y * cam.w + x]
  if (j < 0) return null
  return a.v.at(((j % TW) + 0.5) / TW, (Math.floor(j / TW) + 0.5) / TH)
}
