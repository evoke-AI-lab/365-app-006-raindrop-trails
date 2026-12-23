import { STEP, COLS } from '../../watershed/src/elevation.js'
import { delta, LAKE, id, east, north, native } from '../../watershed/src/grid.js'
import { gate } from '../../watershed/src/water.js'
// Index cells against the original DTM centre coordinates. Pad by whole cells. Hence every
// texture pixel is exactly one 15 m cell, even if a shorter leg is mostly north-south.
export function basinFrame(m, tree) {
  const x0 = tree.l,
    y0 = tree.u,
    w = 1 + tree.r - x0,
    h = 1 + tree.v - y0
  const nx = Math.max(27, Math.ceil(w * 1.34), Math.ceil(h * 1.21))
  const nz = Math.max(Math.ceil(h * 1.35), Math.ceil(nx * 0.77))
  const left = x0 - Math.floor((nx - w) / 2),
    top = y0 - Math.floor((nz - h) / 2)
  const x = east(native(x0, y0)) + (left - x0 + (nx - 1) / 2) * STEP
  const y = north(native(x0, y0)) - (top - y0 + (nz - 1) / 2) * STEP
  const length = nx * STEP
  const geo = (u, v) => [x + u * length, y - v * length]
  const water = (u, v) => {
    const idx = id(...geo(u, v))
    return idx >= 0 && (m.f[idx] & 63) >= LAKE
  }
  const loc = (i) => [((east(i) - x) * 2) / length, m.z[i], ((y - north(i)) * 2) / length]
  const index = (i) => (((i / COLS) | 0) - top) * nx + (i % COLS) - left
  const texture = { array: new Uint8Array(nx * nz), nx, nz, mode: 2, done: 0 }
  function paint(reach) {
    if (texture.done === reach.current.point + 1) return
    texture.done = reach.current.point + 1
    texture.array.fill(0)
    // A single-colour starting gate, then a two-way partition at every subsequent gate.
    for (const v of reach.current.cells) texture.array[index(v)] = reach.prior ? 255 : 128
    if (reach.prior) for (const v of reach.prior.cells) texture.array[index(v)] = 128
  }
  const sample = (u, v) => m.at(...geo(u, v))
  return { x, y, length, depth: nz / nx, geo, sample, water, loc, index, texture, paint }
}
const mass = (tree, v) => tree.count[tree.index(v)]
// A downstream move adds P itself and all direct tributaries except the one we just followed.
// The thickest additional tributary is traced to its head along maximal upstream area.
export function inflow(m, leg, tree, j) {
  const current = gate(tree, leg.cells[j]),
    prior = j ? gate(tree, leg.cells[j - 1]) : null
  const change = prior ? current.size - prior.size : 0
  const branches = []
  let at = current.point
  while (prior && change > 1) {
    const candidates = []
    for (let k = 0; k < 8; k++) {
      const i = at + delta[k]
      if (i === prior.point || (m.f[i] & 63) !== ((k + 4) & 7) || !current.includes(i)) continue
      candidates.push(i)
    }
    candidates.sort((a, b) => mass(tree, b) - mass(tree, a))
    if (!branches.length)
      branches.push(...candidates.map((start) => ({ start, cells: mass(tree, start), course: [at, start] })))
    else if (candidates.length) branches[0].course.push(candidates[0])
    if (!candidates.length) break
    at = candidates[0]
  }
  return { current, prior, change, branches }
}
// Earliest step wins an exact tie. Never present a single extra pixel as a tributary.
export function biggest(leg, tree) {
  let j = -1,
    n = 1
  for (let i = 1; i < leg.cells.length; i++) {
    const now = mass(tree, leg.cells[i]) - mass(tree, leg.cells[i - 1])
    if (now > n) {
      j = i
      n = now
    }
  }
  return j
}
