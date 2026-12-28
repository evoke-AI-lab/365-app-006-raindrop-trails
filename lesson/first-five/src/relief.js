// Orthographic terrain renderer. Every height and contour comes from the
// same bilinear field as the cross section. No bitmap tiles or WebGL needed.
import { clip, screen, STEP } from './elevation.js'
export const width = 1260,
  height = 750
const W = width,
  H = height,
  count = W * H
const mix = (a, b, t) => a + (b - a) * t
const int = (v) => clip(v | 0, 0, 255)
const rgb = (r, g, b) => 0xff000000 | (int(b) << 16) | (int(g) << 8) | int(r)
export function terrain(at, view, interval, light = false) {
  const z = new Float32Array(count),
    paper = new Uint32Array(count),
    land = new Uint32Array(count)
  const step = view.w / W,
    lo = view.x - view.w / 2,
    top = view.y + view.h / 2
  let low = 1e5,
    high = -1e5
  for (let y = 0, i = 0; y < H; y++) {
    const north = top - (y + 0.5) * step
    for (let x = 0; x < W; x++, i++) {
      const v = at(lo + (x + 0.5) * step, north)
      z[i] = v
      if (v > high) high = v
      if (v < low) low = v
    }
  }
  const max = Math.max(high, 80)
  const scales = [],
    candidates = []
  // A map symbol for zero-height areas. It is not a coastline polygon.
  const water = new Uint8Array(count)
  for (let i = 0; i < count; i++) if (z[i] === 0) water[i] = 1
  // Distance transform for the shallow-water tint and a readable shoreline.
  const surf = new Uint16Array(count)
  for (let y = 0, i = 0; y < H; y++)
    for (let x = 0; x < W; x++, i++) {
      if (!water[i]) continue
      surf[i] = Math.min(
        200,
        x ? surf[i - 1] + 3 : 200,
        y ? surf[i - W] + 3 : 200,
        x && y ? surf[i - W - 1] + 4 : 200,
      )
    }
  for (let y = H - 1, i = count - 1; y >= 0; y--)
    for (let x = W - 1; x >= 0; x--, i--) {
      if (water[i])
        surf[i] = Math.min(
          surf[i],
          x < W - 1 ? surf[i + 1] + 3 : 200,
          y < H - 1 ? surf[i + W] + 3 : 200,
          x < W - 1 && y < H - 1 ? surf[i + W + 1] + 4 : 200,
        )
    }
  // Angle the light towards the north-west. Sample both a local normal and
  // a broader one, so coarse relief remains readable at the island scale.
  const gradStep = clip(Math.round((STEP * 0.85) / step), 1, 9)
  for (let y = 0, i = 0; y < H; y++)
    for (let x = 0; x < W; x++, i++) {
      const h = z[i]
      if (water[i]) {
        const shore = Math.min(surf[i] / 150, 1),
          edge = surf[i] < 4 ? 1 : 0
        const t = 1 - (1 - shore) * (1 - shore),
          glint = 3 * Math.sin(y * 0.65 + Math.sin(x * 0.06 + y * 0.05) * 1.3)
        land[i] = edge
          ? rgb(239, 230, 186)
          : rgb(54 - 38 * t + glint, 174 - 70 * t + glint, 175 - 45 * t + glint)
        paper[i] = edge ? rgb(114, 174, 178) : rgb(201 - 28 * t, 232 - 14 * t, 230 - 4 * t)
        continue
      }
      const left = Math.min(gradStep, x),
        right = Math.min(gradStep, W - 1 - x),
        up = Math.min(gradStep, y),
        down = Math.min(gradStep, H - 1 - y)
      const east = (z[i + right] - z[i - left]) / ((left + right) * step),
        south = (z[i + W * down] - z[i - W * up]) / ((up + down) * step)
      const slope = east * east + south * south
      const slopeLength = Math.sqrt(slope)
      let exposure = (0.54 + 0.92 * east + 0.78 * south) / Math.sqrt(1 + 1.95 * slope)
      let shade = 0
      for (let j = 7; j <= 128; j *= 2) {
        if (x < j || y < j) break
        const elevation = z[i - j - W * j] - h
        shade = Math.max(shade, elevation / (step * j * 1.414) - 0.23)
      }
      exposure = clip(exposure - 0.8 * Math.min(shade, 0.6), -0.72, 1)
      const t = clip(h / max, 0, 1)
      const gray = clip((exposure + 0.52) / 1.36, 0, 1)
      const ridge = Math.max((gray - 0.5) * 1.9, 0)
      const warm = clip((t - 0.42) * 2, 0, 1)
      // Allow contour separation to shrink on steep slopes. Use index lines
      // for the densest areas rather than filling an entire slope with ink.
      const delta = Math.max(0.02, slopeLength * step)
      const nearLevel = Math.round(h / interval)
      const distance = Math.abs(h - nearLevel * interval)
      const major = nearLevel % 5 === 0
      const thick = major ? 1.26 : 0.77
      const coverage =
        nearLevel > 0 && slopeLength > 0.001
          ? clip((thick + 0.52 - distance / delta) / 1.04, 0, 1) *
            Math.min(1, interval / delta / (major ? 2.8 : 4.6))
          : 0
      const line = coverage * (major ? 0.92 : 0.7)
      if (
        distance < delta * 0.54 &&
        nearLevel > 0 &&
        x > 86 &&
        x < W - 86 &&
        y > 65 &&
        y < H - 76 &&
        (x + y * 3) % 19 === 0 &&
        (!light || major)
      ) {
        candidates.push([x, y, nearLevel * interval, major, delta])
      }
      const glow = Math.max(0, ridge - 0.32) * t * 1.55
      const rock = Math.max(0, Math.min(1, (slopeLength - 0.85) * 0.8))
      const grain = 1.4 * Math.sin(x * 15.79 + y * 48.5)
      const red = 15 + 16 * gray + ridge * 53 + glow * 109 + rock * 50 + grain
      const green = 61 + 66 * gray + ridge * 30 + glow * 30 + rock * 12 + grain
      const blue = 56 + 24 * gray - 19 * ridge + rock * 46 + grain
      const glowLine = line * 0.8
      land[i] = rgb(mix(red, 245, glowLine), mix(green, 203, glowLine), mix(blue, 85, glowLine))
      const shadow = light ? 0 : (exposure - 0.55) * 49
      const r = light ? 253 : 195 + 44 * warm + shadow
      const g = light ? 252 : 221 - 18 * warm + shadow
      const b = light ? 247 : 181 - 41 * warm + shadow
      paper[i] = rgb(mix(r, 122, line), mix(g, 78, line), mix(b, 33, line))
    }
  // Keep only a limited number of well-separated labels. Each label centre
  // is located on the corresponding isoline, within half a map pixel.
  const seen = new Map()
  for (const preference of [true, false])
    for (const p of candidates) {
      if (scales.length >= 16) break
      if (preference !== p[3] || p[4] > interval * 0.18) continue
      if ((seen.get(p[2]) || 0) >= (preference ? 4 : 2)) continue
      if (scales.some((b) => Math.hypot(p[0] - b[0], p[1] - b[1]) < 187)) continue
      scales.push(p)
      seen.set(p[2], (seen.get(p[2]) || 0) + 1)
    }
  return { z, paper, land, low, high, view, scales, step }
}
export function plan(data) {
  const project = (e, n) => {
    const [x, y] = screen(data.view, [e, n])
    return [x * W, y * H]
  }
  return { project, pixels: data.paper }
}
export function relief(data, bearing, tilt, lift, fast = false) {
  const { z, step, land, view, low, high } = data
  const az = (bearing * Math.PI) / 180,
    c = Math.cos(az),
    s = Math.sin(az)
  const inc = (tilt * Math.PI) / 180,
    ct = Math.cos(inc),
    st = Math.sin(inc)
  const u = W * Math.abs(c) + H * Math.abs(s),
    v = W * Math.abs(s) + H * Math.abs(c)
  const vertical = (lift * st) / step
  const k = Math.min((W - 66) / u, (H - 103) / (ct * v + (high - low) * vertical))
  const bottom = (H + 15) / 2 + k * (high + low) * vertical * 0.5
  const project = (e, n, h) => {
    const x = (e - view.x) / step,
      y = (view.y - n) / step
    return [W * 0.5 + k * (c * x - s * y), bottom + k * ((s * x + c * y) * ct - h * vertical)]
  }
  const pixels = new Uint32Array(count)
  // For each output column, walk from the near edge to the far edge.
  // An upper envelope clips hidden terrain and closes gaps on steep faces.
  const stride = fast ? 3 : 1,
    stepV = fast ? 2 : 0.82
  const invC = c ? 1 / c : 1e16,
    invS = s ? 1 / s : 1e16
  const baseY = H * 0.5
  for (let i = 0; i < W; i += stride) {
    const projected = (i + 0.5 - W * 0.5) / k
    const vx = c * projected,
      vy = -s * projected
    let near = v * 0.5,
      far = -v * 0.5
    if (Math.abs(s) > 1e-8) {
      const a = (-W / 2 - vx) * invS,
        b = (W / 2 - vx) * invS
      far = Math.max(far, Math.min(a, b))
      near = Math.min(near, Math.max(a, b))
    } else if (Math.abs(vx) >= W / 2) continue
    if (Math.abs(c) > 1e-8) {
      const a = (-H / 2 - vy) * invC,
        b = (H / 2 - vy) * invC
      far = Math.max(far, Math.min(a, b))
      near = Math.min(near, Math.max(a, b))
    } else if (Math.abs(vy) >= H / 2) continue
    if (far >= near) continue
    let limit = H,
      first = true
    for (let r = near - 0.001; r >= far; r -= stepV) {
      const x = clip((W / 2 + vx + s * r) | 0, 0, W - 1),
        y = clip((baseY + vy + c * r) | 0, 0, H - 1)
      const idx = y * W + x
      const py = clip(Math.round(bottom + k * (r * ct - z[idx] * vertical)), 0, H - 1)
      if (first) {
        const surfaceEnd = clip(Math.round(bottom + k * (r * ct - low * vertical) + 13), 0, H)
        const edge = z[idx] === 0 ? rgb(20, 77, 88) : rgb(69, 82, 56)
        for (let j = py; j < surfaceEnd; j++) {
          const to = j * W + i
          if (stride === 1) pixels[to] = edge
          else pixels.fill(edge, to, to + stride)
        }
        limit = py + 1
        first = false
      }
      if (py >= limit) continue
      const col = land[idx]
      for (let j = py; j < limit; j++) {
        const to = j * W + i
        if (stride === 1) pixels[to] = col
        else pixels.fill(col, to, to + stride)
      }
      limit = py
    }
  }
  return { pixels, project }
}
