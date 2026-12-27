// A centre-sampled viewshed on the same bilinear DTM as the exact section.
// Each ray traverses the true 15 m grid, including the interior maximum of
// the quadratic height difference on each crossed patch. No fixed ray steps.
import { WEST, SOUTH, STEP, profile } from '../../first-five/src/elevation.js'
export const CLEAR = 255,
  HIDDEN = 110,
  NO_SAMPLE = 0
export const visibilityEpsilon = 1e-6
const eps = visibilityEpsilon
function nextEdge(position, origin, delta) {
  if (!delta) return Infinity
  const i = (position - origin) / STEP
  return (origin + (delta > 0 ? Math.floor(i) + 1 : Math.ceil(i) - 1) * STEP - position) / delta
}
export function traceCell(at, a, start, b, end) {
  const x = a[0],
    y = a[1],
    dx = b[0] - x,
    dy = b[1] - y,
    dz = end - start
  if (!Number.isFinite(dz)) return NO_SAMPLE
  let tx = nextEdge(x, WEST, dx),
    ty = nextEdge(y, SOUTH, dy)
  const sx = STEP / Math.abs(dx),
    sy = STEP / Math.abs(dy)
  let t = 0,
    f = at(x, y) - start
  if (!Number.isFinite(f)) return NO_SAMPLE
  while (t < 1) {
    const last = Math.min(1, tx, ty)
    const mid = 0.5 * (t + last)
    const g = at(x + dx * mid, y + dy * mid) - (start + dz * mid)
    const h = at(x + dx * last, y + dy * last) - (start + dz * last)
    if (!Number.isFinite(g + h)) return NO_SAMPLE
    if (g > eps || h > eps) return HIDDEN
    const A = 2 * (h + f - 2 * g),
      B = h - f - A
    if (A < -1e-9 && B > 0 && B < -2 * A && f - (B * B) / (4 * A) > eps) return HIDDEN
    f = h
    t = last
    if (tx <= last + 1e-12) tx += sx
    if (ty <= last + 1e-12) ty += sy
  }
  return CLEAR
}

export function startMask(frame, at, s) {
  // Cells describe the displayed footprint only. Bigger expanses use a
  // coarser output grid. This does not coarsen the underlying terrain.
  const nx = Math.min(192, Math.max(60, Math.ceil(frame.length / STEP)))
  const nz = Math.round(nx * frame.depth),
    area = nx * nz
  const array = new Uint8Array(area),
    elevation = new Float32Array(area)
  const start = at(...s.a) + s.eyeA
  let done = 0,
    valid = 0,
    visible = 0
  const point = (k) => [((k % nx) + 0.5) / nx - 0.5, ((Math.floor(k / nx) + 0.5) / nz - 0.5) * frame.depth]
  function run(n) {
    const hi = Math.min(area, done + n)
    while (done < hi) {
      const k = done++,
        p = point(k),
        c = frame.point(...p)
      const ground = at(...c)
      elevation[k] = ground
      if (!(ground > 0.1)) continue
      const v = traceCell(at, s.a, start, c, ground + s.eyeB)
      array[k] = v
      if (v) valid++
      if (v === CLEAR) visible++
    }
    return done === area
  }
  return {
    nx,
    nz,
    area,
    array,
    elevation,
    point,
    run,
    spacing: frame.length / nx,
    get done() {
      return done
    },
    get valid() {
      return valid
    },
    get visible() {
      return visible
    },
  }
}
export function inspectPoint(at, s, frame, u, v) {
  if (!Number.isFinite(u + v) || Math.abs(u) > 0.5 || Math.abs(v) > frame.depth * 0.5) return null
  const c = frame.point(u, v),
    z = at(...c)
  if (!(z > 0.1) || Math.hypot(c[0] - s.a[0], c[1] - s.a[1]) < 1) return null
  try {
    return { c, u, v, z, section: profile(at, s.a, c, s.eyeA, s.eyeB) }
  } catch {
    return null
  }
}
