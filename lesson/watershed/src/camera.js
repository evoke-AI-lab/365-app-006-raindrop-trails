import { clip, COLS, ROWS, WEST, NORTH, EAST, SOUTH } from './elevation.js'
import { east, north, gridX, gridY } from './grid.js'

const rad = Math.PI / 180
export const norm = (a) => (((a % 360) + 540) % 360) - 180
export function axes(angle, tilt, lift) {
  const c = Math.cos(angle * rad),
    s = Math.sin(angle * rad),
    ct = Math.cos(tilt * rad),
    st = Math.sin(tilt * rad)
  return { c, s, ct, st, relief: lift * st }
}
// North-up plan, or an orthographic projection with rotation in the ground
// plane, tilt away from vertical, and independent vertical exaggeration.
export function camera(W, H, v) {
  const { c, s, ct, st, relief } = axes(v.angle, v.tilt, v.lift),
    step = v.width / W
  const project = (x, y, h = 0) => {
    const dx = x - v.x,
      dy = y - v.y
    return [
      W * 0.5 + (dx * c + dy * s) / step,
      H * 0.5 + ((dx * s - dy * c) * ct - (h - v.z) * relief) / step,
    ]
  }
  const unproject = (px, py, h = 0) => {
    const u = (px - W * 0.5) * step,
      w = ((py - H * 0.5) * step + (h - v.z) * relief) / ct
    return [v.x + c * u + s * w, v.y + s * u - c * w]
  }
  const pan = (dx, dy) => ({
    ...v,
    x: clip(v.x - step * (dx * c + (dy * s) / ct), WEST, EAST),
    y: clip(v.y - step * (dx * s - (dy * c) / ct), SOUTH, NORTH),
  })
  return { W, H, v, step, c, s, ct, st, relief, project, unproject, pan }
}
export function focus(
  m,
  scene,
  ratio,
  { plan = false, gauge = null, angle = 0, tilt = 46, lift = 1.6, extra = [], edge = 1.38 } = {},
) {
  if (plan) {
    angle = 0
    tilt = 0
    lift = 1
  }
  const { c, s, ct, relief } = axes(angle, tilt, lift)
  let left = 1e12,
    right = -1e12,
    top = 1e12,
    bottom = -1e12,
    hi = -1e5,
    low = 1e5
  function visit(i) {
    const e = east(i),
      n = north(i),
      z = m.z[i]
    const a = e * c + n * s,
      b = (e * s - n * c) * ct - z * relief
    if (a < left) left = a
    if (a > right) right = a
    if (b < top) top = b
    if (b > bottom) bottom = b
    if (z > hi) hi = z
    if (z < low) low = z
  }
  if (gauge) {
    for (let i = 0; i < gauge.cells.length; i++) visit(gauge.cells[i])
  } else {
    for (const p of scene.legs) for (const i of p.cells) visit(i)
  }
  for (const i of extra) visit(i)
  const u = (left + right) / 2,
    z = (hi + low) / 2
  const width = Math.max(
    gauge ? 330 : 550,
    (right - left) * edge,
    (bottom - top) * ratio * (plan ? edge : Math.max(edge, 1.6)),
  )
  // Leave a little more sky for the two drop handles.
  const w = ((top + bottom) / 2 + z * relief - (plan ? 0 : (0.05 * width) / ratio)) / ct
  return { x: c * u + s * w, y: s * u - c * w, z, width, angle, tilt, lift }
}
export function zoom(v, amount, key) {
  const width = clip(v.width * amount, 250, 88000),
    k = width / v.width
  if (!key) return { ...v, width }
  return {
    ...v,
    width,
    x: clip(key[0] + (v.x - key[0]) * k, WEST, EAST),
    y: clip(key[1] + (v.y - key[1]) * k, SOUTH, NORTH),
    z: key[2] + (v.z - key[2]) * k,
  }
}
export function visible(cam, m, i, pad = 0) {
  const [x, y] = cam.project(east(i), north(i), m.z[i])
  return x >= pad && y >= pad && x < cam.W - pad && y < cam.H - pad
}
export function intervalFor(mpp) {
  return mpp < 1.75 ? 10 : mpp < 4.7 ? 20 : mpp < 12 ? 50 : 100
}
export function sceneBounds(cam) {
  const { W, H, unproject } = cam
  let west = COLS,
    east = -1,
    north = ROWS,
    south = -1
  for (const h of cam.relief ? [-26, 960] : [0])
    for (const x of [0, W])
      for (const y of [0, H]) {
        const p = unproject(x, y, h)
        const i = gridX(p[0]),
          j = gridY(p[1])
        west = Math.min(west, i)
        east = Math.max(east, i)
        north = Math.min(north, j)
        south = Math.max(south, j)
      }
  return [
    clip(west - 6, 0, COLS - 2),
    clip(north - 6, 0, ROWS - 2),
    clip(east + 6, 1, COLS - 1),
    clip(south + 6, 1, ROWS - 1),
  ]
}
