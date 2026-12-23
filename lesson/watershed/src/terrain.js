import { COLS, ROWS, WEST, NORTH, STEP, clip } from './elevation.js'
import { LAKE, EDGE, VOID, land, native } from './grid.js'
import { sceneBounds } from './camera.js'

const shade = (a) => (a < 0 ? 0 : a > 255 ? 255 : a | 0)
const rgb = (r, g, b) => 0xff000000 | (shade(b) << 16) | (shade(g) << 8) | shade(r)
const mix = (a, b, t) => a + (b - a) * t
// The light and approximate distance to shore are cached on the source grid,
// not in screen coordinates. Orbiting therefore preserves the light direction.
// A reduced lighting grid at regional scales never changes the routing data.
function lightField(m, cam) {
  const [x0, y0, x1, y1] = sceneBounds(cam)
  const stride = Math.max(1, Math.ceil(Math.sqrt(((x1 - x0) * (y1 - y0)) / 590000)))
  const pad = 10
  const x0p = x0 - pad * stride,
    y0p = y0 - pad * stride
  const nx = Math.ceil((x1 - x0) / stride) + 2 * pad + 2,
    ny = Math.ceil((y1 - y0) / stride) + 2 * pad + 2
  const size = nx * ny
  const z = new Int16Array(size),
    sun = new Float32Array(size),
    coast = new Uint8Array(size),
    slope = new Float32Array(size)
  let high = 0,
    low = 0
  const res = stride * STEP
  for (let y = 0, j = 0; y < ny; y++) {
    const gy = clip(y0p + y * stride, 0, ROWS - 1)
    for (let x = 0; x < nx; x++, j++) {
      const gx = clip(x0p + x * stride, 0, COLS - 1)
      const i = native(gx, gy)
      const t = m.f[i]
      const h = land(t) ? m.z[i] : t >= LAKE ? m.lakes[t - LAKE].level : 0
      z[j] = h
      if (h > high) high = h
      if (h < low) low = h
      if (!land(t))
        coast[j] = Math.min(
          252,
          x ? coast[j - 1] + 3 : 252,
          y ? coast[j - nx] + 3 : 252,
          x && y ? coast[j - 1 - nx] + 4 : 252,
          x < nx - 1 && y ? coast[j + 1 - nx] + 4 : 252,
        )
    }
  }
  for (let y = ny - 1, i = size - 1; y >= 0; y--)
    for (let x = nx - 1; x >= 0; x--, i--) {
      if (coast[i]) {
        coast[i] = Math.min(
          coast[i],
          x + 1 < nx ? coast[i + 1] + 3 : 252,
          y + 1 < ny ? coast[i + nx] + 3 : 252,
          x + 1 < nx && y + 1 < ny ? coast[i + nx + 1] + 4 : 252,
          x && y + 1 < ny ? coast[i + nx - 1] + 4 : 252,
        )
        sun[i] = 0.41
        continue
      }
      if (x < 3 || x >= nx - 3 || y < 3 || y >= ny - 3) continue
      const h = z[i]
      const dx = (z[i + 1] - z[i - 1]) / (2 * res)
      const dy = (z[i + nx] - z[i - nx]) / (2 * res)
      const d = dx * dx + dy * dy
      slope[i] = Math.sqrt(d)
      const l = (0.58 + 1.14 * dx + 0.8 * dy) / Math.sqrt(1 + 2.72 * d)
      const de = (z[i + 3] - z[i - 3]) / (6 * res),
        dn = (z[i + nx * 3] - z[i - nx * 3]) / (6 * res)
      const big = (0.52 + 1.08 * de + 0.69 * dn) / Math.sqrt(1 + 2.2 * (de * de + dn * dn))
      // Multi-scale ambient occlusion and a soft shadow from the north-west.
      let shade = 0,
        open = 0
      for (let r = 2; r <= 48; r *= 2) {
        if (x < r || y < r) break
        shade = Math.max(shade, (z[i - r - r * nx] - h) / (r * res * 1.414) - 0.45)
        if (x + r < nx && y + r < ny) {
          open += (4 * h - z[i - r] - z[i + r] - z[i - r * nx] - z[i + r * nx]) / (r * res)
        }
      }
      sun[i] = clip(0.73 * l + 0.27 * big - 0.77 * Math.min(shade, 0.6) + 0.055 * open, -0.75, 1.13)
    }
  return { x0p, y0p, stride, nx, sun, slope, coast, z, low, high }
}
const smooth = (a, i, w, x, y) =>
  (a[i] + (a[i + 1] - a[i]) * x) * (1 - y) + (a[i + w] + (a[i + w + 1] - a[i + w]) * x) * y
function ocean(s, t, x, y, plan, scale) {
  const shore = clip((s * scale) / 15, 0, 1),
    k = (1 - shore) * (1 - shore)
  if (t === EDGE) return plan ? rgb(229, 228, 217) : rgb(86, 104, 105)
  if (plan) {
    if (s <= 1.6) return rgb(58, 144, 164)
    return t === VOID
      ? rgb(189, 208, 212)
      : t >= LAKE
        ? rgb(156 + k * 33, 209 + k * 16, 221 + k * 13)
        : rgb(179 + 29 * k, 218 + 12 * k, 229 + 5 * k)
  }
  const wave =
    2.6 * Math.sin(y * 1.4 + 0.8 * Math.sin(0.05 * x + 0.03 * y)) + 0.9 * Math.sin(0.64 * y + 0.04 * x)
  const skim = clip((2.6 - s) * 0.91, 0, 1)
  const lake = t >= LAKE ? 1 : 0
  const unk = t === VOID ? 1 : 0
  const color = clip((6 - s) / 5, 0, 1)
  return rgb(
    13 + 5 * k + skim * 161 + wave + 20 * unk,
    61 + 23 * lake + 88 * k + 29 * color + skim * 40 + wave + 10 * unk,
    86 + 17 * lake + 68 * k + 15 * color + skim * 24 + wave,
  )
}
function earth(z, light, slope, gap, mpp, x, y, plan, high, grain, depth) {
  const n = Math.round(z / gap),
    d = Math.abs(z - n * gap)
  const delta = Math.max(0.025, slope * mpp)
  const major = n % 5 === 0
  const size = plan ? (major ? 1.21 : 0.65) : major ? 0.87 : 0.46
  const line =
    n > 0 && slope > 0.005
      ? clip(size + 0.55 - d / delta, 0, 1) * Math.min(1, gap / delta / (major ? 2 : 4))
      : 0
  const t = clip(z / high, 0, 1)
  if (plan) {
    const rock = clip((t - 0.36) * 1.75, 0, 1)
    const sh = (light - 0.47) * 26
    const b = line * (major ? 0.92 : 0.73)
    return rgb(
      mix(204 + rock * 38 + sh, 139, b),
      mix(225 - rock * 12 + sh, 83, b),
      mix(194 - rock * 43 + sh, 47, b),
    )
  }
  const v = clip(0.365 + light * 0.52, 0, 1)
  const yellow = clip((t - 0.26) * 1.3, 0, 1) * (0.14 + 0.86 * v)
  const crest = Math.max(0, v - 0.68) * 2.55
  const ridge = Math.max(0, v - 0.78) * 3.5 * t
  const rock = clip((slope - 0.79) * 1.2, 0, 1)
  const cloud = depth * depth
  const l = line * (major ? 0.43 : 0.235)
  let r = 10 + 32 * v + 68 * yellow + 47 * crest + 61 * ridge + rock * 37 + grain
  let g = 43 + 98 * v + 37 * yellow + 18 * crest + 24 * ridge + rock * 6 + grain
  let b = 43 + 38 * v - 19 * yellow - 12 * crest + 35 * ridge + rock * 49 + grain
  r = mix(r, 240, l)
  g = mix(g, 230, l)
  b = mix(b, 155, l)
  return rgb(mix(r, 158, 0.087 * cloud), mix(g, 214, 0.097 * cloud), mix(b, 224, 0.139 * cloud))
}

// Scan along each column from the near side towards the far side. Only
// successively higher projected terrain is visible. Each pixel retains the
// grid ID under the cursor, so changing camera angle never uses a flat
// approximation for a drop address. No WebGL, remote tile or GPU required.
export function raster(m, cam, gap, quick = false) {
  const { W, H, v, c, s, ct, relief, step } = cam
  const { x0p, y0p, stride, nx, sun, slope, coast, z, low, high } = lightField(m, cam)
  const pixels = new Uint32Array(W * H),
    hits = new Int32Array(W * H).fill(-1)
  const plan = relief === 0,
    labels = []
  const first = plan ? H / 2 - 0.5 : (H / 2 + 0.5 + ((high - v.z + 5) * relief) / step) / ct
  const last = plan ? -H / 2 : (-H / 2 - 1 + ((low - v.z - 5) * relief) / step) / ct
  const dec = plan ? 1 : quick ? 1.18 : Math.min(0.88, 12 / step)
  const cx = (v.x - WEST) / STEP,
    cy = (NORTH - v.y) / STEP,
    sp = step / STEP
  const ceiling = Math.max(high * 0.9, 220)
  const gx = s * sp,
    gy = c * sp
  let seed = 90122
  const mask = m.f
  for (let x = 0; x < W; x++) {
    const ax = cx + (x + 0.5 - W * 0.5) * sp * c,
      ay = cy - (x + 0.5 - W * 0.5) * sp * s
    let limit = H
    for (let w = first; w >= last && limit > 0; w -= dec) {
      const e = ax + w * gx,
        n = ay + w * gy
      const outside = e < 0 || e >= COLS - 1 || n < 0 || n >= ROWS - 1
      const u = (e - x0p) / stride,
        t = (n - y0p) / stride
      const left = u | 0,
        up = t | 0,
        i = up * nx + left,
        fx = u - left,
        fy = t - up
      const h = outside ? 0 : smooth(z, i, nx, fx, fy)
      const sy = plan
        ? Math.round(H * 0.5 + w - 0.5)
        : Math.round(H * 0.5 + w * ct - ((h - v.z) * relief) / step)
      if (sy >= limit) continue
      const yy = sy < 0 ? 0 : sy
      const pos = outside ? -1 : ((n + 0.5) | 0) * COLS + ((e + 0.5) | 0)
      const code = pos === -1 ? EDGE : mask[pos]
      let col
      if (!land(code)) {
        const d = outside ? 100 : smooth(coast, i, nx, fx, fy)
        col = ocean(d, code, x, yy, plan, stride)
      } else {
        const bright = smooth(sun, i, nx, fx, fy)
        const gradient = smooth(slope, i, nx, fx, fy)
        seed = (seed * 1664525 + 1013904223) >>> 0
        const grain = (seed / 4294967296 - 0.5) * 5.7
        col = earth(h, bright, gradient, gap, step, x, yy, plan, ceiling, grain, 1 - yy / H)
        if (
          plan &&
          !quick &&
          gradient > 0.02 &&
          (x + yy * 7) % 53 === 0 &&
          x > 35 &&
          x < W - 35 &&
          yy > 42 &&
          yy < H - 42
        ) {
          const level = Math.round(h / gap)
          if (
            level > 0 &&
            Math.abs(level * gap - h) < step * gradient * 0.65 &&
            gradient * step < gap * 0.31
          ) {
            labels.push([x, yy, level * gap, level % 5 === 0])
          }
        }
      }
      for (let y = yy; y < limit; y++) {
        pixels[y * W + x] = col
        hits[y * W + x] = pos
      }
      limit = yy
    }
  }
  return { pixels, hits, cam, gap, plan, labels }
}
