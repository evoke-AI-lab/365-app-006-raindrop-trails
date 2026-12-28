import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { unzlibSync } from 'fflate'
import { model, trace } from '../../watershed/src/water.js'
import { union } from '../../watershed/src/reservoir.js'
import { geo, sites as pins } from '../../week-three/src/harbour/model.js'
import * as E from '../src/terrain/engine.js'
import { rainstorm, sunshine } from '../src/terrain/weather.js'
import { crossings } from '../src/terrain/contours.js'
import { exercise, mark } from '../src/terrain/syllabus.js'
import { sketchModel, sketchError, sketchGraph } from '../src/terrain/sketch.js'
import { explore, sectionReadout } from '../src/terrain/slice.js'
import { comparison, instrument, readAt } from '../src/terrain/instruments.js'
import { paperScale } from '../src/terrain/worksheet.js'
import { hike, tunnel, towers } from '../src/terrain/builders.js'
import { cameraSet, puzzle, treasure, photo } from '../src/terrain/detectives.js'
import { resolveCode } from '../src/codes.js'
import { classLink } from '../src/school.js'
const file = (path) => readFileSync(new URL('../../' + path, import.meta.url))
const m = model(
  file('first-five/art/terrain.deflate'),
  file('first-five/art/places.deflate'),
  file('watershed/art/flow.deflate'),
  JSON.parse(file('watershed/art/water.json'))
)
const near = (x, y, tolerance = 1e-6) => assert(Math.abs(x - y) < tolerance, x + ' != ' + y)
test('Reproducible government inputs and derived classroom tiles', () => {
  const checksums = file('week-one/terrain-data.sha256').toString().trim().split('\n')
  assert.equal(checksums.length, 11)
  for (const row of checksums) {
    const [sum, path] = row.split('  ')
    assert.equal(createHash('sha256').update(file(path)).digest('hex'), sum, path)
  }
  assert.equal(m.z.length, 4251 * 3201)
  assert.equal(m.list.length - m.lakes.length, 2706)
  assert.equal(m.lakes.length, 17)
  assert.equal(E.sites.length, 6)
  for (const s of E.sites) {
    assert(E.dryAt(m, s.start) && E.dryAt(m, s.top))
    assert(m.at(...s.top) > m.at(...s.start))
    assert.deepEqual(E.field(s).uv(s.top), [0.5, 0.5])
  }
})
test('T01 routes stay on land, meet their targets, and preserve net rise', () => {
  for (const s of E.sites) {
    const lab = hike(m, s)
    assert.equal(lab.result().success, false, s.name)
    const ref = E.suggestRoute(m, s, 3)
    assert.deepEqual(ref[0], s.start)
    assert.deepEqual(ref.at(-1), s.top)
    const r = E.routeStats(m, ref)
    assert(r.land)
    near(r.rise - r.drop, m.at(...s.top) - m.at(...s.start))
    assert(r.run >= E.dist(s.start, s.top))
    lab.act('hint', 1)
    assert(lab.result().success, s.name)
    lab.act('undo')
    assert(!lab.result().success)
  }
  const [x, y] = E.sites[0].top
  const plane = { ...m, at: (a, b) => 500 + 0.2 * (a - x) }
  near(
    E.routeStats(plane, [
      [x, y],
      [x + 21, y],
      [x + 179, y],
    ]).steep,
    20
  )
})
test('T02 HKO transits, nighttime, and a shaded morning with sun in the afternoon on every map', () => {
  assert.equal(E.calendar.length, 365)
  for (const [j, day] of E.calendar.entries()) {
    assert.equal(day.date, new Date(Date.UTC(2027, 0, 1 + j)).toISOString().slice(0, 10))
    assert(day.rise < day.noon && day.noon < day.set)
    assert(E.sunWindow.start < day.rise && day.set < E.sunWindow.end, day.date)
    near(E.solar(j, day.noon).alt, 90 - Math.abs(22.3 - E.solar(j, day.noon).dec))
  }
  for (const [j, uv] of [
    [0.2, 0.3],
    [0.1, 0.4],
    [0.6, 0.4],
    [0.6, 0.4],
    [0.3, 0.4],
    [0.5, 0.3],
  ].entries()) {
    const p = E.field(E.sites[j]).at(...uv)
    assert(E.dryAt(m, p))
    const dawn = E.sunAt(m, p, 355, 480)
    assert(dawn.alt > 0 && !dawn.visible)
    assert(E.sunAt(m, p, 355, 780).visible)
    assert(!E.sunAt(m, p, 355, 0).visible)
    const d = E.sunDay(m, p, 355)
    assert.equal(d.slots.length, 144)
    assert.equal(d.sum, 10 * d.slots.filter((v) => v === 2).length)
  }
})
test('T02 interpolated hillshade tracks the independent 15 m horizon test, day and night', () => {
  const view = E.field(E.sites[0])
  const night = E.shadow(m, view, 355, 300)
  assert(night.night && night.result.every((k) => k === 2))
  const plain = E.shadow({ at: () => 100 }, view, 355, 480)
  assert(plain.result.every((k) => k === 0))
  const mask = E.shadow(m, view, 355, 480)
  assert(mask.shade.some((v) => v > 0 && v < 255))
  let correct = 0,
    total = 0
  for (const site of E.sites) {
    const v = E.field(site)
    for (const [day, t] of [
      [355, 480],
      [355, 590],
      [355, 780],
      [355, 1020],
      [171, 420],
      [171, 1030],
    ]) {
      const { result, w, h } = E.shadow(m, v, day, t)
      for (let i = 193; i < w * h; i += 247) {
        const p = v.at(((i % w) + 0.5) / w, (Math.floor(i / w) + 0.5) / h)
        if (E.sunAt(m, p, day, t).visible === (result[i] === 0)) correct++
        total++
      }
    }
  }
  assert(correct / total > 0.995, correct + ' / ' + total + ' agree')
})
test('T03 union counts cannot double count overlapping viewsheds. Each site can reach 65 percent.', () => {
  const samples = [
    [
      [0.1, 0.6],
      [0.9, 0.4],
    ],
    [
      [0.1, 0.1],
      [0.9, 0.2],
    ],
    [
      [0.3, 0.1],
      [0.9, 0.8],
    ],
    [
      [0.4, 0.2],
      [0.9, 0.8],
    ],
    [
      [0.1, 0.8],
      [0.6, 0.5],
    ],
    [
      [0.4, 0.5],
      [0.5, 0.8],
    ],
  ]
  for (const [j, s] of E.sites.entries()) {
    const v = E.field(s),
      land = E.sampleLand(m, v),
      posts = [s.top, ...samples[j].map((uv) => v.at(...uv))]
    assert(posts.every((p) => E.dryAt(m, p)))
    // Sunset Peak needs taller masts for this arrangement after the fine sightline check.
    const seen = E.signals(m, land, posts, s.name === '大東山' ? 35 : 30)
    assert(seen.percent >= 65 && seen.percent <= 100, s.name)
    assert.equal(seen.counts.filter((x) => x > 0).length, seen.reach)
    assert.equal(seen.counts.filter((x) => x >= 2).length, seen.overlap)
    assert.equal(
      seen.counts.reduce((a, b) => a + b, 0),
      seen.each.reduce((a, b) => a + b, 0)
    )
    assert(E.signals(m, land, posts, 100).reach >= seen.reach)
  }
})
test('T04 all 17 reservoirs conserve water. Travel distance agrees with actual D8 traces.', () => {
  for (let i = 0; i < m.lakes.length; i++) {
    const { tree, size, area } = union(m, i),
      t = E.travel(tree, m.f)
    if (!i) assert.equal(area, 1702800)
    assert.equal(
      t.hist.reduce((a, b) => a + b, 0),
      size
    )
    for (let j = 0; j < size; j += Math.max(1, Math.floor(size / 40)))
      near(t.metres[j], trace(m, tree.cells[j]).len)
    for (const duration of [15, 60, 120]) {
      const a = E.storm(t.hist, 158.1, duration, 0.7, 0),
        b = E.storm(t.hist, 158.1, duration, 0.7, 0.25)
      assert.equal(a.area, area)
      assert.equal(b.bins.at(-1), 0)
      near(
        b.bins.reduce((n, q) => n + 60 * q, 0),
        b.runoff
      )
      near(b.runoff + b.held, a.runoff)
      near(b.peak, a.peak * 0.75)
      near(a.rain, (area * 0.1581 * duration) / 60)
    }
  }
})
test('T05 all nine observation points are in each of the four georeferenced historical maps', () => {
  assert.equal(geo.length, 4)
  assert.equal(pins.length, 9)
  for (const sheet of geo)
    for (const pin of pins) {
      const [x, y] = pin.at
      assert(
        x >= sheet.west && x <= sheet.west + sheet.spanX && y <= sheet.north && y >= sheet.north - sheet.spanY
      )
    }
  assert.equal(JSON.parse(Buffer.from(unzlibSync(file('week-three/data/district.deflate')))).p.length, 5174)
})
test('T06 clues locate each treasure on land. Three finds complete the exercise.', () => {
  for (const s of E.sites) {
    const lab = treasure(m, s)
    for (let k = 1; k <= 12; k++) {
      const { anchors, target, d, az } = puzzle(m, s, k)
      for (const p of [...anchors, target]) assert(E.dryAt(m, p))
      near(E.dist(E.shift(anchors[0], d, az), target), 0)
      assert(anchors.every((a) => E.dist(a, target) > 500))
      if (k <= 3) {
        lab.move(target)
        lab.act('dig')
        assert.equal(lab.result().success, k === 3)
        if (k < 3) lab.act('next')
      }
    }
  }
})
test('T07 bore lengths, crown cover and earthwork volumes. Each offered area has a solution.', () => {
  const cases = [
    [7, 10],
    [16, 16],
    [5, 4],
    [11, 11],
    [13, 10],
    [9, 14],
  ]
  for (const [k, s] of E.sites.entries()) {
    const [i, j] = cases[k],
      a = E.portals(s, 0)[i],
      b = E.portals(s, 1)[j]
    const t = E.bore(m, a, b)
    assert(t.ok && t.core >= 8 && t.low >= 0 && Math.abs(t.grade) <= 4)
    near(t.length, Math.hypot(E.dist(a, b), m.at(...a) - m.at(...b)))
    near(t.volume, Math.PI * 9 * t.length)
    near(E.bore(m, a, b, 10).core, t.core + 4)
    const lab = tunnel(m, s)
    lab.act('portalA', i)
    lab.act('portalB', j)
    assert(lab.result().success)
  }
})
test('T08 24 camera locations can reproduce the target with the visible controls', () => {
  for (const s of E.sites)
    for (const p of cameraSet(s)) {
      assert(E.dryAt(m, p))
      const az = Math.round(E.bearing(p, s.top)) % 360
      const goal = E.skyline(m, p, az)
      assert.equal(goal.outline.length, 221)
      assert(goal.outline.every(Number.isFinite))
      near(E.mismatch(goal, E.skyline(m, p, az)), 0)
      assert(Math.max(...goal.outline) - Math.min(...goal.outline) > 2)
      for (let i = 0; i < goal.outline.length; i++)
        assert.equal(goal.outline[i], Math.max(...goal.layers.map((layer) => layer[i])))
    }
})
test('Public codes for the 15 activities, preserving earlier classroom links', () => {
  for (const [tag, n] of [
    ['T', 8],
    ['Q', 7],
    ['R', 8],
  ])
    for (let k = 1; k <= n; k++) {
      const code = tag + '0' + k
      assert.equal(resolveCode(' #' + code.toLowerCase()).href, 'ridge.html?week=1#' + code)
      assert.equal(
        classLink('https://school.test/ridge.html', 'ridge', code),
        'https://school.test/ridge.html#' + code
      )
    }
  for (const k of ['T00', 'T09', 'Q00', 'Q08', 'T01?name=test']) assert.equal(resolveCode(k), null)
})

test('HK1980 teaching grid is truncated by cell. Contours interpolate slopes and split saddle cells.', () => {
  assert.equal(E.gridRef([836199.999, 823199.99]), '361231')
  assert.equal(E.gridRef([800000, 801005]), '000010')
  assert.equal(E.gridRef([837320, 823760]), '373237')
  assert.deepEqual(crossings([0, 20, 20, 0], 10), [
    [0.5, 0],
    [0.5, 1],
  ])
  assert.deepEqual(crossings([14, 14, 14, 14], 14), [])
  const high = crossings([24, 0, 24, 0], 10),
    low = crossings([16, 0, 16, 0], 10)
  assert.equal(high.length, 4)
  assert.equal(high[0][1], 0)
  assert.equal(low[0][0], 1)
  for (const [x, y] of [...high, ...low]) assert(x >= 0 && x <= 1 && y >= 0 && y <= 1)
  assert.deepEqual(paperScale(3780), { ratio: 20000, width: 189 })
  assert.deepEqual(paperScale(945), { ratio: 5000, width: 189 })
})
test('T03 plan, receiver and section agree at every site, including clear and screened points', () => {
  for (const [i, site] of E.sites.entries()) {
    const lab = towers(m, site)
    lab.act('testpoint', 1)
    const f = lab.evidence()
    assert.equal(f.preview, true)
    assert.equal(f.clear, false, site.name)
    assert.equal(f.res.reach, 0)
    if (i === 0) {
      const r = f.rows[f.target]
      assert.equal(E.gridRef(f.point), '385246')
      assert.equal(Math.round(f.rows.at(-1).d), 1544)
      assert.deepEqual(
        [r.d.toFixed(), r.z.toFixed(1), r.line.toFixed(1), r.gap.toFixed(1)],
        ['898', '428.9', '352.4', '-76.5']
      )
    }
    lab.act('peak')
    lab.act('height', 55)
    assert.deepEqual(lab.evidence().point, f.point)
    lab.act('height', 30)
    for (const clear of [0, 1]) {
      lab.act('example', clear)
      const s = lab.evidence(),
        row = s.rows[s.target],
        end = s.rows.at(-1)
      assert.equal(s.clear, !!clear)
      assert.equal(s.clear, E.sight(m, s.from, s.point, s.height))
      assert.equal(s.clear, row.gap >= 0)
      near(row.gap, Math.min(...s.rows.slice(1, -1).map((r) => r.gap)))
      near(s.rows[0].gap, 30)
      near(end.gap, 1.6)
      near(end.d, E.dist(s.from, s.point))
      assert.equal(s.target, explore(s, null))
      assert.equal(explore(s, row.d / end.d), s.target)
      assert.equal(sectionReadout(s, s.target).accent, !s.clear)
      assert.equal(exercise(2, lab).answer, clear ? 0 : 1)
      const sample = E.sampleLand(m, lab.a.v).land.findIndex((p) => E.dist(p.p, s.point) < 0.01)
      assert(sample >= 0)
      assert.equal(s.res.counts[sample], clear)
    }
  }
})
test('T04 each reservoir gives two different destinations separated by high ground', () => {
  for (const [j, lake] of m.lakes.entries()) {
    const lab = rainstorm(m, j),
      s = lab.evidence(),
      q = exercise(3, lab),
      { pair } = q
    assert(pair && pair.rise > 0, lake.name)
    assert.equal(pair.points[q.answer].out.name, lake.name)
    assert.notEqual(pair.points[1 - q.answer].out.name, lake.name)
    for (const p of pair.points) assert(m.z[p.start] < pair.ridge)
    near(s.rows.at(-1).d, s.path.len)
    assert(s.rows.every((r, i) => Number.isFinite(r.z) && (!i || r.d > s.rows[i - 1].d)))
    const scale = paperScale(lab.a.v.w)
    assert(scale.width > 0 && scale.width <= 189.0001)
    near((scale.width * scale.ratio) / 1000, lab.a.v.w)
    assert.equal(lab.divide, false)
    lab.act('divide')
    assert.equal(lab.divide, true)
  }
})
test('DSE exercises accept full-width input, protect leading zeroes and handle north wraparound', () => {
  const q = { mode: 'grid', answer: '003007' }
  assert.equal(mark(q, '００３ ００７'), true)
  assert.equal(mark(q, '3007'), false)
  assert.equal(mark(q, ''), null)
  assert.equal(mark({ mode: 'choice', answer: 0 }, ''), null)
  assert.equal(mark({ mode: 'choice', answer: 0 }, '0'), true)
  assert.equal(mark({ mode: 'bearing', answer: 2 }, '359'), true)
  assert.equal(mark({ mode: 'bearing', answer: 2 }, '360'), false)
  assert.equal(mark({ mode: 'bearing', answer: 2 }, '355'), false)
  const value = { mode: 'number', answer: -1.2, tolerance: 0.05 }
  assert.equal(mark(value, '－１．２'), true)
  assert.equal(mark(value, '−1.2'), true)
  assert.equal(mark(value, '-1.3'), false)
  assert.equal(mark(value, '1:2'), null)
})
test('Each exercise tracks its live site, observation time and camera, with consistent solution text', () => {
  for (const site of E.sites) {
    const sun = sunshine(m, site)
    for (const t of [300, 480, 780, 1200]) {
      sun.act('time', t)
      const s = sun.evidence(),
        q = exercise(1, sun)
      assert.equal(q.answer, s.s.alt <= 0 ? 2 : s.s.visible ? 0 : 1)
      assert(s.rows.every((r) => Number.isFinite(r.z)))
      assert(!sectionReadout(s, s.target).value.includes('NaN'))
    }
    for (const [i, make] of [
      [0, hike],
      [5, treasure],
      [6, tunnel],
      [7, photo],
    ]) {
      const lab = make(m, site),
        q = exercise(i, lab)
      assert(mark(q, String(q.answer)))
      assert(!/undefined|NaN|Infinity/.test(q.solution + q.intro))
      if (i === 5) assert.equal(q.answer, E.gridRef(lab.evidence().anchors[0]))
      if (i === 7) {
        const s = lab.evidence()
        assert.equal(q.answer, Math.round(E.bearing(s.cams[s.selected], site.top)) % 360)
      }
    }
  }
  const q = exercise(4, { evidence: () => ({ idx: 0, site: pins[0], left: '1947', right: '1963' }) })
  assert.match(q.solution, /Hung Hom Bay/)
  assert.equal(q.answer, 2)
})
test('Sketch comparison uses sixths of horizontal distance on straight and winding routes', () => {
  for (const site of E.sites) {
    const lab = hike(m, site)
    const scenarios = [lab.evidence(), tunnel(m, site).evidence(), towers(m, site).evidence()]
    lab.act('hint', 1)
    scenarios.push(lab.evidence())
    for (const s of scenarios) {
      const model = sketchModel(s)
      assert(model)
      assert.equal(model.points.length, 7)
      for (const [j, r] of model.points.entries()) {
        near(r.d, (model.run * j) / 6)
        assert(r.z >= model.lo && r.z <= model.hi)
        if (s.kind !== 'trail' || s.points.length === 2) near(E.dist(s.rows[0].p, r.p), r.d)
      }
      const values = model.points.slice(1, 6).map((r) => r.z)
      assert.equal(sketchError(model, values).mean, 0)
      values[2] += 35
      near(sketchError(model, values).mean, 7)
      assert.equal(sketchError(model, values).worst, 2)
      values[1] = null
      assert.equal(sketchError(model, values), null)
      assert(!sketchGraph(model).includes('polyline'))
      assert(!/NaN|undefined|Infinity/.test(sketchGraph(model)))
    }
  }
})

test('Storm chart matches actual bins, practice retention and the first peak', () => {
  const t = rainstorm(m, 0)
  const d = instrument(t, { study: {} })
  assert.equal(d.t, 30)
  assert.equal(d.max, 90)
  assert.match(d.read, /52.3.*39.3/)
  assert.equal(readAt(d, [102, 0]), 0)
  assert.equal(readAt(d, [788, 0]), 90)
  assert.equal(t.evidence().retain, 0)
  for (const [j] of m.lakes.entries()) {
    const lab = rainstorm(m, j)
    lab.act('retain', 25)
    const s = lab.evidence()
    const f = comparison(s, false)
    near(f.peak, s.after.peak)
    assert.equal(f.peakAt, s.after.index)
    assert.equal(f.peakAt, s.before.index)
    for (let i = 0; i < s.after.bins.length; i++) near(s.after.bins[i], s.before.bins[i] * f.scale)
    assert(paperScale(lab.a.v.w, 143).width <= 143.0001)
  }
})
test('Azimuth sweep wraps at north and leaves live camera settings unchanged during practice', () => {
  const cam = photo(m, E.sites[0])
  const h = instrument(cam, { study: {}, scrub: 0 })
  assert.equal(h.t, 0)
  assert.equal(h.home, 121)
  assert.equal(readAt(h, [420, 490], { q: [64, 490], value: 0 }), 180)
  assert.equal(readAt(h, [0, 490], { q: [0, 490], value: 0 }), 0)
  assert.equal(readAt(h, [840, 490], { q: [0, 490], value: 0 }), 359)
  assert.equal(instrument(cam, {}).t, 121)
  const sky = E.skyline(m, h.s.cams[h.s.selected], 180, 360, 720)
  near(sky.outline[0], sky.outline.at(-1))
})

test('Classroom links identify the guide or one exercise without exposing private observations', () => {
  for (const key of ['DSE', ...Array.from({ length: 8 }, (_, i) => 'DSE-T0' + (i + 1))]) {
    const base = 'https://school.test/ridge.html'
    assert.equal(classLink(base + '?room=1#private', 'ridge', key), '')
    assert.equal(classLink(base + '?week=1#private', 'ridge', key), base + '#' + key)
    assert.equal(resolveCode('#' + key.toLowerCase()).href, 'ridge.html?week=1#' + key)
  }
  for (const malformed of ['DSE-T09', 'DSE-T00', 'DSE-T04-ABC', 'DSE-T02?score=5'])
    assert.equal(resolveCode(malformed), null)
})

// Regression cases from the two December checks, plus nearby counterexamples.
// These exercise model coordinates and authored controls, without browser state.
test('T01 exact steepest 60 m on a bent route is independent of vertex splitting', () => {
  const s = E.sites[0],
    route = E.suggestRoute(m, s, 3)
  const r = E.routeStats(m, route)
  const split = route.flatMap((p, i) => (i ? [E.between(route[i - 1], p, 0.2267), p] : [p]))
  const r2 = E.routeStats(m, split)
  near(r.run, 1773.3809511662428)
  near(r.steep, 59.62, 0.04)
  for (const k of ['run', 'rise', 'drop', 'steep']) near(r[k], r2[k])
  const end = r.rows[r.worst],
    start = r.rows.find((row) => Math.abs(row.d - end.d + 60) < 1e-6)
  assert(start)
  near(Math.abs(end.z - start.z) / 0.6, r.steep)
})
test('T03 Sunset Peak three towers agree with the detailed viewshed including narrow ridges', async () => {
  const { traceCell, CLEAR } = await import('../src/viewshed.js')
  const s = E.sites[5],
    v = E.field(s),
    all = E.sampleLand(m, v)
  const posts = [s.top, v.at(0.4, 0.5), v.at(0.5, 0.8)]
  const r = E.signals(m, all, posts, 30)
  for (const [i, { p }] of all.land.entries()) {
    const expected = posts.filter(
      (a) => traceCell(m.at, a, m.at(...a) + 30, p, m.at(...p) + 1.6) === CLEAR
    ).length
    assert.equal(r.counts[i], expected, p.toString())
  }
  assert.equal(r.reach, 3220)
  const lab = towers(m, s)
  for (const p of posts) lab.move(p)
  assert(!lab.result().success)
})
test('T07 checks the crown between samples and exactly at the two middle-zone boundaries', () => {
  for (const [site, i, j, d, low, core, ok] of [
    [3, 14, 7, 12, -1.7173913043, 13.2826086957, false],
    [3, 9, 14, 11, 4.0506642512, 7.2, false],
    [0, 4, 8, 22, -0.6413043478, 60.73, false],
    [0, 1, 16, 24, 21, 56.89673913043, true],
  ]) {
    const s = E.sites[site],
      r = E.bore(m, E.portals(s, 0)[i], E.portals(s, 1)[j], d)
    assert.equal(r.ok, ok)
    near(r.low, low)
    near(r.core, core)
    near(r.rows[r.coreIndex].cover, core)
    for (const t of [0.15, 0.85]) assert(r.rows.some((x) => Math.abs(x.d - t * r.run) < 1e-7))
  }
})
test('T08 requires station, wrapped bearing, field of view and skyline alignment together', () => {
  for (const [site, level, station, az, fov, pass] of [
    [0, 1, 2, 243, 68, true],
    [0, 1, 2, 242, 68, true],
    [0, 1, 3, 242, 68, false],
    [0, 2, 3, 116, 68, false],
    [0, 2, 3, 112, 84, true],
    [1, 1, 0, 26, 46, false],
    [1, 1, 0, 74, 68, true],
    [5, 1, 1, 289, 68, false],
  ]) {
    const lab = photo(m, E.sites[site])
    for (let j = 1; j < level; j++) lab.act('next')
    lab.act('cam', station)
    lab.act('angle', az)
    lab.act('fov', fov)
    lab.act('check')
    assert.equal(lab.result().success, pass, [site, level, station, az, fov].join('/'))
  }
})
test('T06 and T07 precision distinguishes a close miss from an inclusive boundary', () => {
  const s = E.sites[0],
    p = puzzle(m, s, 1).target
  const lab = treasure(m, s)
  lab.move([p[0] + 100.1, p[1]])
  lab.act('dig')
  assert.match(lab.result().html, /100\.1|>\s*100 米以上/)
  lab.move([p[0] + 100, p[1]])
  lab.act('dig')
  assert.match(lab.result().html, /找到了/)
  const t = tunnel(m, E.sites[5])
  for (const [k, v] of [
    ['portalA', 15],
    ['portalB', 16],
    ['depth', 18],
  ])
    t.act(k, v)
  assert.equal(t.result().success, false)
  assert.match(t.result().html, /-4\.01/)
})

test('T04 minimises interception at the original event, not just any reduction', () => {
  const lab = rainstorm(m, 0)
  for (const p of [20, 25, 30, 60]) {
    lab.act('retain', p)
    assert.equal(lab.result().success, p === 25)
  }
  lab.act('retain', 25)
  lab.act('rate', 50)
  assert(!lab.result().success)
})
test('T05 requires evidence at both assigned dates at every site', async () => {
  const { shoreTasks, shoreScore } = await import('../src/terrain/shore.js')
  assert.equal(shoreTasks.length, pins.length)
  for (const [i, task] of shoreTasks.entries()) {
    const [l, r] = task.indices
    assert.notEqual(l, r)
    assert(!shoreScore(i, {}).ok)
    assert(!shoreScore(i, { [l]: 0 }).ok)
    const pairs = []
    for (let a = 0; a < 4; a++)
      for (let b = 0; b < 4; b++) {
        const book = { [l]: a, [r]: b }
        if (shoreScore(i, book).ok) pairs.push([a, b])
      }
    assert(pairs.length > 0 && pairs.length <= 4, task.label)
    assert(!pairs.some(([a, b]) => a === 3 && b === 3))
  }
  assert(shoreScore(0, { 1: 0, 2: 1 }).ok)
  assert(!shoreScore(0, { 1: 2, 2: 2 }).ok)
  assert(!shoreScore(6, { 0: 0, 2: 2 }).ok)
})

test('T03, T06, T07 and T08 distinguish each side of an inclusive threshold', async () => {
  const { reading, hitCount, withinTreasure, compareCamera } = await import('../src/terrain/criteria.js')
  assert.equal(hitCount(5040), 3276)
  for (const c of [3274, 3275, 3276, 3277, 3278]) {
    const p = (100 * c) / 5040
    assert.equal(+reading(p, 65) >= 65, c >= 3276)
  }
  for (const x of [99.9, 100, 100.1]) assert.equal(withinTreasure(x), x <= 100)
  for (const x of [-4.01267, -4, 0, 4, 4.01267, 7.99, 8, 8.001]) {
    const s = +reading(x, [-4, 0, 4, 8])
    assert.equal(Math.sign(s - 8), Math.sign(x - 8))
    assert.equal(Math.abs(s) <= 4, Math.abs(x) <= 4)
  }
  assert(!reading(-0.0000003, 0).includes('-0'))
  const answer = { index: 0, az: 359, fov: 68 }
  for (const [index, az, fov, delta, ok] of [
    [0, 4, 73, 1.5, true],
    [0, 354, 63, 1.49999, true],
    [0, 353, 68, 0, false],
    [0, 5, 68, 0, false],
    [1, 359, 68, 0, false],
    [0, 0, 74, 1, false],
    [0, 359, 62, 1, false],
    [0, 359, 68, 1.50001, false],
  ])
    assert.equal(compareCamera(answer, { index, az, fov }, delta).ok, ok)
  assert.equal(reading(1.5015, 1.5, 2), '1.502')
  assert.notEqual(reading(1.4981, 1.5, 2), reading(1.5015, 1.5, 2))
})
test('T08 successful checks are repeatable and control edits require a fresh check', () => {
  const lab = photo(m, E.sites[0])
  lab.act('cam', 2)
  lab.act('angle', 242)
  lab.act('check')
  assert(lab.result().success)
  lab.act('check')
  assert.match(lab.result().html, /1 題/)
  lab.act('angle', 243)
  assert(!lab.result().success)
  lab.act('check')
  assert(lab.result().success)
  assert.match(lab.result().html, /1 題/)
  lab.act('next')
  assert(!lab.result().success)
})

test('T02 follows the steepest sightline inside a raster cell and along a grid boundary', () => {
  const origin = [800000, 800000]
  const hill = {
    at: (x, y) => 100 + (0.8 * (x - 800000 + (y - 800000))) / Math.SQRT2 - 0.02 * (x - 800000) * (y - 800000),
  }
  const peak = E.horizon(hill, origin, 45, 21)
  near(peak.distance, Math.sqrt(160))
  near(peak.angle, Math.atan(0.8 - 0.02 * Math.sqrt(160)) / E.D)
  const edge = E.horizon({ at: (x) => 100 - Math.abs(x - 800015) }, [800008, 800000], 90, 29)
  near(edge.distance, 7)
  near(edge.angle, Math.atan((7 - 1.6) / 7) / E.D)
  for (const site of E.sites) {
    const tool = sunshine(m, site)
    for (const t of [480, 780, 1020]) {
      tool.act('time', t)
      const { s, rows, target, from } = tool.evidence()
      near(rows[target].d, s.edge.distance)
      near(Math.atan((rows[target].z - m.at(...from) - 1.6) / rows[target].d) / E.D, s.edge.angle)
      assert(rows.slice(1).every((row, k) => row.d > rows[k].d))
    }
  }
})

test('A separate 22-cell catchment gives 4,950 m², 10 matches, 12 misses and 15 extras', async () => {
  const { basin, gate } = await import('../../watershed/src/water.js')
  const { assess } = await import('../../watershed/src/practice.js')
  const { id, xy } = await import('../../watershed/src/grid.js')
  const point = id(836570, 823265)
  const g = gate(basin(m, point), point)
  assert.equal(g.size, 22)
  assert.equal(g.area, 4950)
  const outline = [
    [836532.5, 823242.5],
    [836607.5, 823242.5],
    [836607.5, 823317.5],
    [836532.5, 823317.5],
  ]
  const score = assess(m, g, outline)
  assert.deepEqual([score.correct, score.missed, score.extra], [10, 12, 15])
  assert.equal(score.precision, 10 / 25)
  assert.equal(score.coverage, 10 / 22)
  assert.equal(Math.round(score.coverage * 100), 45)
  assert.equal(Math.round(score.precision * 100), 40)
  assert.equal(score.score, 10 / 37)
  const reverse = assess(m, g, [...outline].reverse())
  assert.equal(reverse.score, score.score)
  const [x, y] = xy(point)
  const square = (x, y) => [
    [x - 5, y - 5],
    [x + 5, y - 5],
    [x + 5, y + 5],
    [x - 5, y + 5],
  ]
  const single = assess(m, g, square(x, y)),
    outside = assess(m, g, square(...xy(score.extraPt)))
  assert.equal(single.precision, 1)
  assert.equal(single.coverage, 1 / 22)
  assert.equal(outside.precision, 0)
  assert.equal(outside.coverage, 0)
  assert.equal(assess(m, g, []), null)
})

test('T07 flags a gap near the portal and clears the marker after the exit is matched', () => {
  const lab = tunnel(m, E.sites[0])
  lab.act('portalA', 1)
  lab.act('portalB', 1)
  lab.act('depth', 24)
  let report = lab.result()
  assert(!report.success)
  assert.match(report.html, /露頂/)
  assert.match(report.html, /class="exposedRoof"/)
  assert.match(report.html, /8\.4%/)
  lab.act('match')
  report = lab.result()
  assert(report.success)
  assert.doesNotMatch(report.html, /class="exposedRoof"/)
  assert.match(report.html, /56\.9 m/)
})

test('T03 a near-tangent shot must state the sign even when heights round to the same millimetre', () => {
  const site = E.sites[0]
  const lab = towers(m, site)
  lab.act('peak')
  lab.act('height', 45)
  lab.act('testpoint', 1)
  lab.move([838962.5, 825042.5])
  const shot = lab.evidence()
  const r = shot.rows[shot.target]
  assert.equal(r.z.toFixed(3), r.line.toFixed(3))
  assert(r.gap < 0 && r.gap > -0.001)
  const q = exercise(2, lab)
  assert.equal(q.answer, 1)
  assert.match(q.intro, /淨空為負/)
  assert.match(q.solution, /不足 0\.001 m/)
  assert.doesNotMatch(q.solution, /相差約 0\.000 m/)
  const smallGap = (gap) =>
    exercise(2, {
      evidence: () => ({
        ...shot,
        clear: true,
        target: 0,
        rows: [{ ...r, line: r.z + gap, gap }, shot.rows.at(-1)],
      }),
    })
  assert.match(smallGap(0.00001).intro, /淨空為正/)
  assert.match(smallGap(0).solution, /相切/)
})

test('One decimal classroom responses allow half a unit in the last place on either side', () => {
  for (const [i, lab] of [
    [0, hike(m, E.sites[0])],
    [6, tunnel(m, E.sites[0])],
  ]) {
    const q = exercise(i, lab)
    assert.equal(q.tolerance, 0.05)
    for (const side of [-1, 1]) {
      assert.equal(mark(q, (q.answer + side * 0.05).toFixed(2)), true)
      assert.equal(mark(q, (q.answer + side * 0.0501).toFixed(4)), false)
      assert.equal(mark(q, (q.answer + side * 0.1).toFixed(1)), false)
    }
  }
})
