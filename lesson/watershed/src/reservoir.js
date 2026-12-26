import { basin } from './water.js'
import { land, delta, id, gap, LAKE, cellArea } from './grid.js'
const registry = new WeakMap()
export function inlets(m) {
  if (registry.has(m)) return registry.get(m)
  const mouths = m.lakes.map(() => [])
  const f = m.f
  for (let i = 0; i < f.length; i++) {
    if (!land(f[i])) continue
    const outlet = f[i + delta[f[i] & 7]]
    if (outlet >= LAKE && outlet < LAKE + mouths.length) mouths[outlet - LAKE].push(i)
  }
  registry.set(m, mouths)
  return mouths
}
// Union of disjoint land-only subtrees that meet the same original WSD
// polygon. Exclude the water surface and stop at the first reservoir.
export function union(m, k) {
  const roots = inlets(m)[k]
  if (!roots?.length) throw Error('這個水塘缺少可用的入水位置')
  const tree = basin(m, roots[0], roots)
  const includes = (i) => tree.index(i) >= 0
  const { cells } = tree,
    size = cells.length
  const lake = m.lakes[k]
  const waters = roots.slice().sort((a, b) => tree.count[tree.index(b)] - tree.count[tree.index(a)] || a - b)
  return {
    tree,
    begin: 0,
    end: size,
    size,
    area: size * cellArea,
    includes,
    cells,
    roots: waters,
    k,
    lake,
    point: id(lake.x, lake.y),
  }
}
// Follow the upstream branch contributing the most cells. At ties prefer
// the higher branch, then a stable grid order. This is a teaching start,
// not a survey of the source of a named river.
export function headwater(m, tree, i) {
  for (let step = 0; step < 50000; step++) {
    let j = i,
      n = 0
    for (let dir = 0; dir < 8; dir++) {
      const v = i + delta[dir]
      if ((m.f[v] & 63) !== ((dir + 4) & 7)) continue
      const area = tree.count[tree.index(v)]
      if (area > n || (area === n && m.z[v] > m.z[j])) {
        j = v
        n = area
      }
    }
    if (i === j) return i
    i = j
  }
  throw Error('上游資料有誤')
}
export function sample(m, g) {
  const { tree, roots } = g
  const a = headwater(m, tree, roots[0])
  let b = null,
    largest = -Infinity
  for (const mouth of roots.slice(1, 42)) {
    const q = headwater(m, tree, mouth)
    const count = tree.count[tree.index(mouth)]
    const rank =
      Math.sqrt(count) *
      (0.21 + Math.min(gap(roots[0], mouth) / 500, 1)) *
      (0.25 + Math.min(gap(q, mouth) / 550, 1))
    if (rank > largest && q !== a) {
      largest = rank
      b = q
    }
  }
  if (!b) throw Error(g.lake.name)
  return { a, b }
}
