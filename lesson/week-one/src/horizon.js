// Perspective terrain view by stratified radial sampling, no bitmap panoramas.
// Horizontal bearings are a tangent projection, measured from the chosen sightline.
import { pill, lines, drawPin } from './graphics.js'
import { clamp } from './dom.js'
import { metres } from '../../first-five/src/lessons.js'
let buffer, texture, sky
function paint(w, h, q, at, yaw, zoom) {
  const W = Math.round(Math.min(1650, w * 1.75)),
    H = Math.round((h * W) / w)
  if (!buffer) buffer = document.createElement('canvas')
  buffer.width = W
  buffer.height = H
  const g = buffer.getContext('2d', { willReadFrequently: true })
  const cx = W / 2,
    yangle = (yaw * Math.PI) / 180,
    cs = Math.cos(yangle),
    sn = Math.sin(yangle)
  const dx = q.x * cs + q.y * sn,
    dy = q.y * cs - q.x * sn
  const k = W / (1.6 / zoom),
    angle = Math.atan(q.slope)
  const focus = clamp(Math.tan(angle), -0.85, 0.85)
  const mid = H * 0.505 + clamp(k * focus, -H * 0.25, H * 0.25)
  const horizon = clamp(mid / H, 0.05, 0.93)
  const bg = g.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#468fc1')
  bg.addColorStop(0.62 * horizon, '#96d8e9')
  bg.addColorStop(horizon, '#ffe7bc')
  bg.addColorStop(1, '#5aa4b9')
  g.fillStyle = bg
  g.fillRect(0, 0, W, H)
  const sunX = W * (0.72 - yaw / 112),
    sunY = H * horizon * 0.47
  const sun = g.createRadialGradient(sunX, sunY, 0, sunX, sunY, W * 0.48)
  sun.addColorStop(0, '#fffae7')
  sun.addColorStop(0.049, '#fff4db')
  sun.addColorStop(0.054, '#ffe9b882')
  sun.addColorStop(0.32, '#ffe7c837')
  sun.addColorStop(1, '#fff7df00')
  g.fillStyle = sun
  g.fillRect(0, 0, W, H)
  const pic = g.getImageData(0, 0, W, H),
    dst = pic.data
  const top = new Int32Array(W).fill(H)
  const max = Math.min(30000, Math.max(q.span * 1.38, 11000))
  const screen = (o, k, v) => Math.max(0, Math.min(255, o * k + v))
  // Near-to-far columns. Small steps near the observer and around the selected point.
  for (let d = 1; d <= max; d += d < 90 ? 2.8 : d < 1450 ? 9 : Math.max(10, d * 0.0058)) {
    const scale = k / d
    const haze = 1 - Math.exp(-d / 4600),
      bright = 1 - haze,
      near = clamp(d / 3000, 0, 1)
    const sx = q.e + dx * d,
      sy = q.n + dy * d
    for (let x = 0; x < W; x++) {
      const r = ((x - cx) * d) / k,
        ex = sx + dy * r,
        ny = sy - dx * r
      const z = at(ex, ny)
      if (!Number.isFinite(z)) continue
      const y = Math.max(0, Math.min(H, Math.floor(mid - scale * (z - q.eye))))
      const end = top[x]
      if (y >= end) continue
      const water = z < 0.11
      const e = water ? 0 : at(ex - 12, ny + 10) - z || 0
      const b = water ? 0 : at(ex + 7, ny + 13) - z || 0
      const mix = clamp(0.52 + e * 0.046 - b * 0.083, 0.12, 1)
      const grey = clamp(z / 600, 0.05, 0.95)
      const tint = water
        ? 0
        : 14 * Math.sin(ex * 0.039 + ny * 0.01) * Math.cos(ny * 0.052) + 5 * Math.sin(ny * 0.171)
      let R = water ? 17 : 24 + mix * (54 + 87 * grey) + tint,
        G = water ? 124 : 64 + mix * (70 + 41 * grey) + tint,
        B = water ? 156 : 66 + mix * (15 + 4 * grey) + tint * 0.56
      R = R * bright + 187 * haze
      G = G * bright + 208 * haze
      B = B * bright + 221 * haze
      let off = (y * W + x) * 4
      for (let j = y; j < end; j++, off += W * 4) {
        let grain =
          (((x * 91573 + j * 63831 + ((x * j * 3307) >>> 7)) & 1023) / 1024 - 0.5) * (water ? 7 : 13) * (1 - near)
        if (water) {
          const glint = Math.sin(j * 0.8 + Math.sin(x / 20) + Math.sin(x * 0.03 + j * 0.05))
          grain +=
            glint * 4 + Math.max(0, glint - 0.54) ** 2 * 347 * clamp(1 - (Math.abs(x - sunX) / W) * 4, 0, 1)
        } else grain += 7 * Math.sin(0.1 * x + j * 0.37) * Math.cos(0.176 * x - j * 0.118) * (1 - near)
        dst[off] = R + grain
        dst[off + 1] = G + grain
        dst[off + 2] = B + grain * 0.88
      }
      top[x] = y
    }
  }
  g.putImageData(pic, 0, 0)
  return { x: ((cx - k * Math.tan(yangle)) * w) / W, y: ((mid - (k * q.slope) / cs) * h) / H }
}
export function horizon(c, w, h, p, at, pf, yaw, zoom) {
  const aim = paint(w, h, p, at, yaw, zoom)
  c.drawImage(buffer, 0, 0, w, h)
  const small = w < 520,
    s = small ? 11 : 14
  const x = clamp(aim.x, 22, w - 22),
    y = clamp(aim.y, 32, h - 68)
  const off = aim.x < 0 || aim.x > w || aim.y < 0 || aim.y > h
  c.save()
  const tag = pf.blocked ? '#ad4122' : '#007769'
  if (!off) {
    if (!pf.blocked) drawPin(c, [x, y], w, h, p.label, tag)
    else {
      c.strokeStyle = 'white'
      c.lineWidth = 2
      c.setLineDash([3, 4])
      c.beginPath()
      c.arc(x, y, small ? 11 : 16, 0, Math.PI * 2)
      c.stroke()
      c.setLineDash([])
      lines(
        c,
        [
          [x - 5, y - 5],
          [x + 5, y + 5],
        ],
        '#ff7851',
        2.7,
        '#6f252d',
      )
      lines(
        c,
        [
          [x - 5, y + 5],
          [x + 5, y - 5],
        ],
        '#ff7851',
        2.7,
        '#6f252d',
      )
      pill(c, clamp(x, 72, w - 72), y > 89 ? y - 38 : y + 32, p.label + ' 在山的後方', tag, s)
    }
  }
  const grad = c.createLinearGradient(0, h - 91, 0, h)
  grad.addColorStop(0, '#02172700')
  grad.addColorStop(1, '#051c2adb')
  c.fillStyle = grad
  c.fillRect(0, h - 91, w, 91)
  const report = off
    ? '目標在畫面外 · 雙擊回正'
    : pf.blocked
      ? '第一個遮擋　' + metres(pf.first.dist)
      : '模型視線暢通'
  c.textBaseline = 'bottom'
  c.font = '650 ' + (s + 1) + 'px -apple-system,"PingFang HK",sans-serif'
  c.fillStyle = 'white'
  c.fillText(report, 14, h - 14)
  c.textAlign = 'right'
  c.fillStyle = '#d0e3e4'
  c.font = '530 ' + s + 'px -apple-system,"PingFang HK",sans-serif'
  c.fillText('地形模擬 · ' + (Math.round((p.bearing + yaw + 360) % 360) % 360) + '°', w - 14, h - 14)
  c.restore()
}
