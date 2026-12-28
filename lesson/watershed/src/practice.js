import { COLS, ROWS, NORTH, WEST, STEP, clip } from './elevation.js'
import { SIZE, land, native, gap } from './grid.js'
import { dry, hasUpstream, pair, trace } from './water.js'
import { catalogue as sites } from './places.js'

// Keep exploration available for old, very small gauges. Drawing practice
// and paper exports use the same eligibility rule.
const minimumCells = 8
export const canDraw = (gauge) => gauge?.size >= minimumCells
export function assignableCode(m, data) {
  if (!data) return ''
  const { p, type, gauge } = data
  if ((type === 'A' || type === 'B') && !hasUpstream(m, gauge, minimumCells)) return ''
  return questionCode(p, type, gauge)
}
export const hasAttempt = (s) => Boolean(s.task && (s.answer || s.reason.trim() || s.guess || s.poly.length))
export const reasonLimit = 150
export function assignmentCode(s, draw) {
  // Without an explicit challenge choice, keep the exercise the pupil sees.
  // An exploration (D) has visible paths. A prediction (M) hides them.
  if (draw === undefined) {
    if (s.tab === 'flow' && s.task !== 'meet') return questionCode(s.p, 'D')
    draw = s.tab === 'basin'
  }
  if (draw && !canDraw(s.gauge)) return ''
  return questionCode(s.p, draw ? 'AB'[s.active] : 'M', draw ? s.gauge.point : null)
}

// Crockford's alphabet is suitable for reading a code from a classroom
// projector. This small check digit catches common typing errors only.
const alphabet = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
function check(str) {
  let v = 7
  for (const c of str) v = (v * 13 + alphabet.indexOf(c)) & 31
  return alphabet[v]
}
function digits(n, k) {
  let out = ''
  for (let i = 0; i < k; i++) {
    out = alphabet[n % 32] + out
    n = Math.floor(n / 32)
  }
  if (n) throw Error('題號超出範圍')
  return out
}
function number(s) {
  return [...s].reduce((n, x) => n * 32 + alphabet.indexOf(x), 0)
}
export function questionCode(p, type = 'M', station = null) {
  const topic = sites.findIndex((s) => s.a === p.a && s.b === p.b)
  const route = type === 'M' || type === 'D' ? null : p.legs[type === 'A' ? 0 : 1]
  const idx = route && station !== null && station !== route.end ? route.cells.indexOf(station) : -1
  if (route && station !== null && idx < 0 && station !== route.end) throw Error('觀察點不符')
  let base =
    type +
    (topic >= 0 ? digits(topic + 1, 2) : digits(p.a * SIZE + p.b, 10)) +
    (idx >= 0 ? digits(idx, 3) : '')
  return (base + check(base)).match(/.{1,4}/g).join('-')
}
// Validate a typed code before loading the terrain rasters in the target page.
// The model still has to check land, path membership and station availability.
export function questionHeader(raw) {
  const code = String(raw).toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1')
  const type = code[0],
    length = code.length
  if (
    !['D', 'M', 'A', 'B'].includes(type) ||
    ![4, 7, 12, 15].includes(length) ||
    [...code].some((c) => !alphabet.includes(c)) ||
    check(code.slice(0, -1)) !== code.at(-1)
  )
    return null
  const short = length < 10,
    station = length === 7 || length === 15
  if (station && type !== 'A' && type !== 'B') return null
  const n = number(code.slice(1, short ? 3 : 11))
  const site = short ? sites[n - 1] : null
  if (short && !site) return null
  const a = site ? site.a : Math.floor(n / SIZE),
    b = site ? site.b : n % SIZE
  if (a === b || a < 0 || b < 0 || a >= SIZE || b >= SIZE) return null
  return { code, type, site, a, b, station }
}
export function readCode(m, raw) {
  const header = questionHeader(raw)
  if (!header) return null
  const { code, type, site, a, b, station } = header
  if (!dry(m, a) || !dry(m, b)) return null
  const p = pair(m, a, b),
    leg = type === 'B' ? 1 : 0
  const gauge = station ? p.legs[leg].cells[number(code.slice(-4, -1))] : p.legs[leg].end
  if (!dry(m, gauge)) return null
  return { p, site, type, gauge, leg }
}

// The student's polygon is evaluated on cell centres. Clip at the map
// edges, ignore non-land cells, and retain the selected grid for an exact
// overlay. Scan along each row with the even/odd rule.
export function assess(m, gauge, poly) {
  if (poly.length < 3 || poly.length > 2048) return null
  let minx = COLS,
    miny = ROWS,
    maxx = 0,
    maxy = 0
  const verts = poly.map(([e, n]) => {
    const x = clip((e - WEST) / STEP, -1, COLS),
      y = clip((NORTH - n) / STEP, -1, ROWS)
    minx = Math.min(minx, Math.floor(x))
    maxx = Math.max(maxx, Math.ceil(x))
    miny = Math.min(miny, Math.floor(y))
    maxy = Math.max(maxy, Math.ceil(y))
    return [x, y]
  })
  if (!Number.isFinite(minx + maxx + miny + maxy)) return null
  minx = clip(minx, 0, COLS - 1)
  maxx = clip(maxx, 0, COLS - 1)
  miny = clip(miny, 0, ROWS - 1)
  maxy = clip(maxy, 0, ROWS - 1)
  const width = maxx - minx + 1,
    count = width * (maxy - miny + 1),
    mask = new Uint8Array(count)
  let correct = 0,
    extra = 0,
    extraPt = -1,
    far = -1
  function contains(i) {
    const y = (i / COLS) | 0,
      x = i % COLS
    return y >= miny && y <= maxy && x >= minx && x <= maxx && mask[(y - miny) * width + x - minx] !== 0
  }
  for (let y = miny; y <= maxy; y++) {
    const crossings = []
    let [x0, y0] = verts.at(-1)
    for (const pt of verts) {
      const [x1, y1] = pt
      if (y0 > y !== y1 > y) crossings.push(x0 + (x1 - x0) * ((y - y0) / (y1 - y0)))
      x0 = x1
      y0 = y1
    }
    crossings.sort((a, b) => a - b)
    for (let k = 0; k < crossings.length; k += 2) {
      const l = clip(Math.ceil(crossings[k]), minx, maxx)
      const r = Math.min(maxx + 1, Math.ceil(crossings[k + 1]))
      for (let x = l; x < r; x++) {
        const i = native(x, y)
        if (!land(m.f[i])) continue
        mask[(y - miny) * width + x - minx] = 1
        if (gauge.includes(i)) correct++
        else {
          extra++
          const score = (m.z[i] - m.z[gauge.point]) * 1.8 - 0.09 * gap(i, gauge.point)
          if (score > far || extraPt < 0) {
            far = score
            extraPt = i
          }
        }
      }
    }
  }
  if (!correct && !extra) return null
  const missed = gauge.size - correct
  let missPt = -1,
    dist = -1
  if (missed)
    for (const i of gauge.cells)
      if (!contains(i)) {
        const d = gap(gauge.point, i)
        if (d > dist) {
          dist = d
          missPt = i
        }
      }
  return {
    correct,
    extra,
    missed,
    contains,
    extraPt,
    missPt,
    precision: correct / (correct + extra),
    coverage: correct / gauge.size,
    score: correct / (gauge.size + extra),
  }
}
export function trial(m, answer, which, gauge, cell) {
  const i = cell ?? (which === 'miss' ? answer.missPt : answer.extraPt)
  if (!dry(m, i)) return answer
  // Buttons use the representative cell. A map click probes that exact grid cell.
  if (cell != null) {
    const upstream = gauge.includes(i)
    if (upstream === answer.contains(i)) return answer
    which = upstream ? 'miss' : 'extra'
  }
  const path = trace(m, i)
  const k = path.cells.indexOf(gauge.point)
  if (k >= 0) {
    path.cells = path.cells.slice(0, k + 1)
    path.ds = path.ds.slice(0, k + 1)
    path.len = path.ds.at(-1)
  }
  return { ...answer, demo: path, which, caption: k >= 0 ? '漏圈 · 經過 P' : '多圈 · 繞過 P' }
}
