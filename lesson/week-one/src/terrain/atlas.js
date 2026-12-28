import { contourInk, gridInk, releaseContours } from './contours.js'
import { clamp, field, ratio, D } from './engine.js'
import { reading } from './criteria.js'
import { id, LAKE } from '../../../watershed/src/grid.js'

export const W = 840,
  H = 600,
  ink = '#103a40',
  gold = '#ffca48',
  sea = '#007c7c',
  coral = '#c8462e'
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
// Hypsometric tints. The relief and the contour ink are resolved separately
// so that a fine contour stays visible on a steep north-facing slope.
const ramp = [
  [0, 202, 221, 183],
  [75, 164, 207, 164],
  [185, 106, 180, 145],
  [305, 57, 145, 125],
  [400, 88, 151, 110],
  [515, 169, 175, 103],
  [655, 212, 180, 115],
  [830, 222, 174, 122],
  [1001, 247, 223, 190],
]
const colors = Array.from({ length: 1001 }, (_, i) => {
  const stop = ramp.findIndex((v) => v[0] > i),
    a = ramp[stop - 1],
    b = ramp[stop]
  return a.slice(1).map((v, j) => v + ((b[j + 1] - v) * (i - a[0])) / (b[0] - a[0]))
})
export function relief(m, v, width = W, style = 'relief') {
  const h = Math.round(width / ratio),
    out = canvas(width, h),
    g = out.getContext('2d')
  const image = g.createImageData(width, h),
    data = image.data,
    step = v.w / width
  const margin = 5,
    stride = width + 2 * margin,
    z = new Float32Array(stride * (h + 2 * margin))
  const x0 = v.x - v.w / 2 + step / 2,
    y0 = v.y + v.h / 2 - step / 2
  for (let j = -margin; j < h + margin; j++)
    for (let i = -margin; i < width + margin; i++) {
      const e = m.at(x0 + i * step, y0 - j * step)
      z[(j + margin) * stride + i + margin] = Number.isFinite(e) ? e : 0
    }
  const paper = style === 'paper',
    sheet = style === 'contours',
    model = style === 'model',
    plain = style === 'plain' || sheet,
    storm = style === 'storm'
  let rng = 5871
  for (let j = 0; j < h; j++)
    for (let i = 0; i < width; i++) {
      const k = (j + margin) * stride + i + margin,
        e = z[k],
        p = (j * width + i) * 4
      const f = m.f[id(x0 + i * step, y0 - j * step)] & 63
      rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0
      const grain = (rng / 4294967296 - 0.5) * (paper ? 15 : 5)
      let r, b, green
      if (e <= 0 || f >= LAKE) {
        const l = grain * 0.72 + 6 * (j / h - i / width) + 1.8 * Math.sin(j * 0.7 + i * 0.02)
        ;[r, green, b] = sheet
          ? [166 + l, 216 + l, 231 + l]
          : storm
            ? [55 + l, 172 + l, 191 + l]
            : f >= LAKE
              ? [42 + l, 154 + l, 169 + l]
              : [39 + l, 128 + l, 160 + l]
      } else {
        const dx = (z[k + 1] - z[k - 1]) * 0.5,
          dy = (z[k + stride] - z[k - stride]) * 0.5
        const slope = Math.sqrt(dx * dx + dy * dy)
        const u = (z[k + 5] - z[k - 5]) * 0.1,
          w = (z[k + 5 * stride] - z[k - 5 * stride]) * 0.1
        // Low-angle light from the northwest. A second, wider baseline makes
        // local folds legible without accentuating each 15 m interpolation seam.
        const light = (0.77 * dx + 0.57 * dy + 0.58 * step) / Math.sqrt(step * step + slope * slope)
        const broad = (0.78 * u + 0.58 * w + 0.48 * step) / Math.sqrt(step * step + u * u + w * w)
        const shade = clamp(0.57 * light + 0.43 * broad - 0.4, -0.92, 0.76)
        const crest = clamp(
          (4 * e - z[k - 5] - z[k + 5] - z[k - 5 * stride] - z[k + 5 * stride]) / (5 * step),
          -1,
          1,
        )
        const tone = 1 + 0.49 * shade + 0.11 * crest,
          bright = clamp(shade, 0, 1)
        const contour = Math.round(e / 20),
          major = contour % 5 === 0
        const d = Math.abs(e - contour * 20) / Math.max(0.01, slope)
        const opacity = plain || !contour ? 0 : clamp((major ? 1.31 : 0.9) - d, 0, 1) * (major ? 0.41 : 0.235)
        const color = colors[clamp(Math.round(e), 0, 1000)]
        const s = tone * (1 - opacity)
        r = color[0] * s + 32 * bright + grain + 12 * opacity
        green = color[1] * s + 14 * bright + grain + 41 * opacity
        b = color[2] * s - 14 * shade + grain + 30 * opacity
        if (sheet) {
          const shadow = shade * 21 + grain * 0.4
          r = 248 + shadow
          green = 246 + shadow
          b = 226 + shadow
        } else if (model) {
          const u = clamp(0.57 + shade * 0.55, 0.1, 1)
          const ridge = clamp((e - 165) / 365, 0, 1),
            sunlit = clamp(shade * 1.4, 0, 1)
          const moss = Math.max(0, u - 0.37) * ridge
          r = 12 + 64 * u + 121 * moss + 34 * sunlit + grain
          green = 47 + 112 * u + 35 * moss + 13 * sunlit + grain
          b = 53 + 56 * u - 61 * moss + grain
          if (opacity > 0) {
            r += opacity * 85
            green += opacity * 67
            b += opacity * 38
          }
        } else if (paper) {
          r = 233 + shade * 42 + grain - opacity * 102
          green = 216 + shade * 58 + grain - opacity * 137
          b = 166 + shade * 65 + grain - opacity * 128
        } else if (storm) {
          r = 7 + r * 0.22
          green = 17 + green * 0.61
          b = 43 + b * 0.69
        } else {
          // Keep the terrain distinct from the cyan coverage and rainfall layers.
          const sand = clamp((e - 200) / 350, 0, 1)
          r = 14 + r * 0.9 + 9 * sand
          green = 10 + green * 0.913
          b = 20 + b * 0.8 - 6 * sand
        }
      }
      data[p] = r
      data[p + 1] = green
      data[p + 2] = b
      data[p + 3] = 255
    }
  g.putImageData(image, 0, 0)
  return out
}
export function decorate(g, v, level, compact, zoom = 1) {
  const size = compact ? 23 : 15
  const span = [5000, 2000, 1000, 500, 250, 100, 50, 25, 10].find((x) => x < (v.w * 0.205) / zoom) || 5
  const w = (span / v.w) * W * zoom,
    sy = H - (compact ? 29 : 24),
    sx = compact ? 30 : 23
  g.save()
  g.font = '650 ' + size + 'px ' + font
  g.textAlign = 'left'
  g.lineJoin = 'round'
  g.strokeStyle = 'rgba(12,36,48,.8)'
  g.fillStyle = 'white'
  g.lineWidth = 4
  g.shadowBlur = 3
  g.shadowColor = '#0e313a99'
  const text = span >= 1000 ? span / 1000 + ' km' : span + ' m'
  const mark = (t, x, y) => {
    g.strokeText(t, x, y)
    g.fillText(t, x, y)
  }
  mark(text, sx, sy - 12)
  const bar = [
    [sx, sy - 6],
    [sx, sy],
    [sx + w, sy],
    [sx + w, sy - 6],
  ]
  line(g, bar, '#143847df', 7)
  line(g, bar, 'white', 3)
  if (level) mark('等高距 20 m', sx + w + 18, sy)
  g.translate(W - (compact ? 49 : 38), compact ? 51 : 42)
  g.scale(compact ? 1.32 : 1, compact ? 1.32 : 1)
  g.shadowBlur = 5
  g.shadowOffsetY = 1
  g.beginPath()
  g.arc(0, 0, 24, 0, Math.PI * 2)
  g.fillStyle = '#fafdf9f2'
  g.fill()
  g.shadowColor = 'transparent'
  g.font = '800 12px ' + font
  g.fillStyle = ink
  g.textAlign = 'center'
  g.fillText('N', 0, -7)
  g.beginPath()
  g.moveTo(0, -4)
  g.lineTo(-9, 16)
  g.lineTo(0, 11)
  g.lineTo(9, 16)
  g.closePath()
  g.fill()
  g.beginPath()
  g.moveTo(0, -4)
  g.lineTo(-9, 16)
  g.lineTo(0, 11)
  g.fillStyle = '#d65432'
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
    release() {
      base = null
      releaseContours(this)
    },
    base(g, style = 'relief') {
      if (base?.dataset.style !== style) {
        base = relief(m, v, 1050, style)
        base.dataset.style = style
      }
      g.drawImage(base, 0, 0, W, H)
    },
    names(g, omit = [], max = 4) {
      const seen = omit.map(pos)
      for (const p of peaks) {
        const at = pos([p.x, p.y])
        if (seen.some((q) => Math.abs(q[0] - at[0]) < 132 && Math.abs(q[1] - at[1]) < 70)) continue
        if (seen.length >= max + omit.length) break
        g.save()
        g.textAlign = 'center'
        g.font = '680 ' + (g.canvas.getBoundingClientRect().width < 520 ? 25 : 18) + 'px ' + font
        g.fillStyle = '#fffef8'
        g.lineJoin = 'round'
        g.shadowColor = '#0b2c3c'
        g.shadowBlur = 4
        g.lineWidth = 3.7
        g.strokeStyle = '#113838c9'
        const name = '▲ ' + p.cn
        const x = clamp(at[0], g.measureText(name).width / 2 + 6, W - g.measureText(name).width / 2 - 6)
        g.strokeText(name, x, at[1] + 5)
        g.fillText(name, x, at[1] + 5)
        g.restore()
        seen.push(at)
      }
    },
  }
}
export function tint(g, w, h, get, smooth = false) {
  const c = canvas(w, h),
    k = c.getContext('2d'),
    pic = k.createImageData(w, h)
  for (let i = 0; i < w * h; i++) {
    const color = get(i)
    if (color) pic.data.set(color, 4 * i)
  }
  k.putImageData(pic, 0, 0)
  g.save()
  g.imageSmoothingEnabled = smooth
  g.drawImage(c, 0, 0, W, H)
  g.restore()
}
export function frame(g, atlas, put, show = true, compact = false, view = {}) {
  g.save()
  g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0)
  g.clearRect(0, 0, W, H)
  const { zoom = 1, x = 0, y = 0, style = 'relief' } = view
  g.save()
  g.scale(zoom, zoom)
  g.translate(-x, -y)
  const chart = view.lens === 'contours'
  let gridLabels = []
  atlas.base(g, chart ? 'contours' : style)
  if (show && (chart || (style !== 'plain' && view.labels))) {
    contourInk(g, atlas, view, compact, view.omit || [])
    if (chart && view.grid !== false) {
      g.save()
      g.translate(x, y)
      g.scale(1 / zoom, 1 / zoom)
      gridLabels = gridInk(g, atlas, view, compact)
      g.restore()
    }
  }
  put(g, gridLabels)
  g.restore()
  if (!view.paired) decorate(g, atlas.v, show && (chart || style !== 'plain'), compact, zoom)
  g.restore()
}
// The horizontal coordinate is true horizontal distance. Both the ground and
// tunnel use the same vertical axis, including any below-datum section.
export function profileChart(rows, tunnel = false, worst = -1) {
  const d = rows.at(-1)?.d
  if (!d) return ''
  const hi = Math.ceil(Math.max(...rows.map((r) => r.z), 1) / 10) * 10
  const low = Math.floor(Math.min(...rows.map((r) => Math.min(r.line ?? r.z, r.z)), 0) / 10) * 10
  const x = (r) => (38 + (291 * r.d) / d).toFixed(2)
  const y = (z) => (88 - (78 * (z - low)) / (hi - low)).toFixed(2)
  const points = (data, key) => data.map((r) => x(r) + ',' + y(r[key])).join(' ')
  const ground = points(rows, 'z')
  const danger = tunnel ? [] : rows.slice(0, worst + 1).filter((r) => r.d >= rows[worst].d - 60 - 1e-7)
  const roof = tunnel && rows[worst]?.cover < 0 ? rows[worst] : null
  const side = roof && +y(roof.z) < 24 ? 1 : -1
  const kind = tunnel ? '隧道剖面' : '高程剖面'
  const line = tunnel ? points(rows, 'line') : points(danger, 'z')
  return `<figure class="profile">
  <figcaption><b>${kind}</b><span>拖動剖面查看位置</span></figcaption>
  <div class="plot" role="slider" tabindex="0" aria-label="${kind}，沿線位置（米）" aria-valuemin="0" aria-valuemax="${Math.round(d)}" aria-valuenow="0">
    <svg viewBox="0 0 340 112" aria-hidden="true">
      <defs><linearGradient id="altitude" x1="0" x2="0" y1="0" y2="1">
        <stop stop-color="#5fb295" stop-opacity=".6"/><stop offset="1" stop-color="#a5dfbc" stop-opacity=".27"/>
      </linearGradient></defs>
      <g stroke="#bfd3ca" stroke-dasharray="3 3"><path d="M38 10H329 M38 49H329"/></g>
      <path d="M38 88H329" stroke="#9cb6ad"/>
      <polygon fill="url(#altitude)" points="38,88 ${ground} 329,88"/>
      <polyline fill="none" stroke="#09755e" stroke-width="2.1" stroke-linejoin="round" points="${ground}"/>
      <polyline fill="none" stroke="${tunnel ? '#ba5622' : '#d83d28'}" stroke-width="${tunnel ? 2.7 : 4}" stroke-linecap="round" stroke-linejoin="round" points="${line}"/>
      ${roof
        ? `<g transform="translate(${x(roof)} ${y(roof.z)})" class="exposedRoof">
        <path d="M0 0V${side * 10}" stroke="white" stroke-width="3"/><path d="M0 0V${side * 10}" stroke="#922d1d" stroke-width="1.6"/>
        <circle cy="${side * 14}" r="7" fill="#922d1d" stroke="white" stroke-width="1.4"/>
        <text y="${side * 14 + 3.4}" text-anchor="middle" fill="white" font-size="10" font-weight="800">!</text>
      </g>`
        : ''}
      <g fill="#44645f" font-size="11" text-anchor="end">
        <text x="32" y="14">${hi}</text><text x="32" y="53">${(hi + low) / 2}</text><text x="32" y="91">${low}</text>
        <text x="32" y="107">m</text><text x="38" y="107" text-anchor="start">A</text><text x="329" y="107">${Math.round(d).toLocaleString('en-US')} m　B</text>
      </g>
      <g class="inspectMark" visibility="hidden" stroke="#0c423c">
        <path d="M0 4V92" stroke-width="1.3"/>
        <circle cx="0" cy="0" r="4.5" fill="#ffcf54" stroke-width="2"/>
      </g>
    </svg>
  </div></figure>`
}
export function linkProfile(node, rows, highlight) {
  const plot = node.querySelector('.plot'),
    msg = node.querySelector('figcaption span'),
    mark = node.querySelector('.inspectMark')
  const pts = node.querySelector('polyline').points
  const max = rows.at(-1).d
  let index = 0
  const show = (k) => {
    index = clamp(k, 0, rows.length - 1)
    const { d, z, cover, p } = rows[index],
      point = pts.getItem(index)
    const caption =
      Math.round(d) + ' m · ' + (cover == null ? '高程 ' + Math.round(z) : '覆土 ' + reading(cover, [0, 8])) + ' m'
    plot.setAttribute('aria-valuenow', String(Math.round(d)))
    plot.setAttribute('aria-valuetext', caption)
    mark.setAttribute('transform', 'translate(' + point.x + ' 0)')
    mark.querySelector('circle').setAttribute('cy', point.y)
    mark.setAttribute('visibility', 'visible')
    msg.textContent = caption
    highlight(p)
  }
  const off = () => {
    mark.setAttribute('visibility', 'hidden')
    msg.textContent = '拖動剖面查看位置'
    highlight(null)
  }
  const move = (e) => {
    const rect = plot.getBoundingClientRect(),
      metres = (max * (((e.clientX - rect.left) * 340) / rect.width - 38)) / 291
    let n = 0
    while (n + 1 < rows.length && metres > (rows[n].d + rows[n + 1].d) / 2) n++
    show(n)
  }
  plot.onfocus = () => show(index)
  plot.onpointerdown = (e) => {
    plot.setPointerCapture(e.pointerId)
    move(e)
  }
  plot.onpointermove = move
  plot.onpointerleave = (e) => {
    if (e.pointerType === 'mouse' && !plot.matches(':focus')) off()
  }
  plot.onblur = off
  plot.onkeydown = (e) => {
    const keys = {
      ArrowLeft: index - 1,
      ArrowDown: index - 1,
      ArrowRight: index + 1,
      ArrowUp: index + 1,
      Home: 0,
      End: rows.length - 1,
      PageUp: index + 10,
      PageDown: index - 10,
    }
    if (Object.hasOwn(keys, e.key)) {
      e.preventDefault()
      show(keys[e.key])
    }
    if (e.key === 'Escape') {
      e.preventDefault()
      plot.blur()
    }
  }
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
