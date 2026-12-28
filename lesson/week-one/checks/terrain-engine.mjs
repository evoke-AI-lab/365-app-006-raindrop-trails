import { test } from 'node:test'
import { profile as sightProfile, surface, unpack } from '../../first-five/src/elevation.js'
import { lesson as ridgeLesson } from '../../first-five/src/lessons.js'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { unzlibSync } from 'fflate'
import { model, trace } from '../../watershed/src/water.js'
import { laboratory } from '../../watershed/src/lab.js'
import { catalogue as rainSites } from '../../watershed/src/places.js'
import * as rainTasks from '../../watershed/src/practice.js'
import { union } from '../../watershed/src/reservoir.js'
import { geo, sites as pins } from '../../week-three/src/harbour/model.js'
import * as E from '../src/terrain/engine.js'
import { rainstorm, sunshine } from '../src/terrain/weather.js'
import { crossings } from '../src/terrain/contours.js'
import { exercise, mark, topics } from '../src/terrain/syllabus.js'
import { sketchModel, sketchError, sketchGraph } from '../src/terrain/sketch.js'
import { explore, sectionReadout } from '../src/terrain/slice.js'
import { comparison, instrument, readAt } from '../src/terrain/instruments.js'
import { paperScale } from '../src/terrain/worksheet.js'
import { hike, tunnel, towers } from '../src/terrain/builders.js'
import { cameraSet, puzzle, treasure, photo } from '../src/terrain/detectives.js'
import { resolveCode } from '../src/codes.js'
import { dd365Lessons } from '../../../lib/i18n.ts'
import { mappedCode } from '../src/preset.js'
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
      const task = sectionReadout(s, s.target, true)
      assert(!/受阻|通視|淨空|最大遮擋/.test(JSON.stringify(task)))
      assert(task.value.includes(row.line.toFixed(1)))
      assert(task.hint.includes(row.z.toFixed(1)))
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
test('T04 keeps the catchment off the plan and 3D surface until the explanation is shown', () => {
  const lab = rainstorm(m, 0)
  const q = exercise(3, lab)
  // Terrain and the A/B markers are drawn separately. Before the reveal the
  // answer layer must not ask for a canvas or touch either drawing context.
  for (const layer of ['relief', 'model']) {
    for (const checked of [false, true]) {
      const state = { answer: '2', checked, shown: false }
      assert.doesNotThrow(() => lab.paint(null, false, false, layer, { q, state }), layer)
    }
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
      const task = sectionReadout(s, s.target, true)
      assert(!/夜間|山影內|有陽光|地平線下/.test(JSON.stringify(task)))
      assert.equal(task.value, sectionReadout(s, s.target).value)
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

test('T03 keeps a valid design, coverage and conclusion separate from rejected moves', () => {
  const site = E.sites[0]
  const lab = towers(m, site)
  const posts = [site.top, [838134, 824613], [835731, 823518]]
  for (const p of posts) lab.move(p)
  const before = lab.result()
  assert.equal(lab.evidence().res.reach, 3630)
  assert(before.success)
  lab.move(posts[0], 1)
  const rejected = lab.result()
  assert.deepEqual(lab.points(), posts)
  assert.equal(rejected.html, before.html)
  assert.match(rejected.warning, /100 米/)
  lab.startDrag(1)
  lab.move(posts[1], 1)
  assert(!lab.result().success, 'a drag preview must not award a pass before release')
  lab.move([837320, 824240], 1)
  assert.notDeepEqual(lab.points(), posts)
  lab.cancelDrag()
  assert.deepEqual(lab.points(), posts)
  assert.equal(lab.result().html, before.html)
  lab.startDrag(1)
  lab.move([837320, 824240], 1)
  lab.endDrag(posts[0], 1)
  assert.deepEqual(lab.points(), posts)
  assert.match(lab.result().warning, /100 米/)
  for (const height of [5, 15, 20, 25, 10, 20]) {
    lab.act('height', height)
    const r = lab.result()
    assert(!r.warning)
    assert(!r.html.includes('兩座塔'))
    assert.equal(r.success, height >= 20)
  }
  assert.equal(lab.evidence().res.reach, 3375)
  lab.act('post', 2)
  lab.act('example', 1)
  const section = lab.evidence()
  const x = section.rows[section.target]
  assert.equal(E.gridRef(section.point), '370241')
  near(x.gap, 5.22245556, 0.0001)
  near(section.rows.at(-1).gap, 1.6)
  assert.match(exercise(2, lab).ask, /不計.*端點/)
  assert.match(lab.result().html, /不計.*端點/)
  lab.act('testpoint', 0)
  lab.startDrag(1)
  lab.endDrag([837320, 824240], 1)
  assert.deepEqual(lab.points()[1], [837320, 824240])
})

test('T03 tags stay separate at 100 m and at clipped map corners', async () => {
  const { towerTags, covers } = await import('../src/terrain/tower-labels.js')
  const reserved = [{ x: 155, y: 570, w: 340, h: 75 }]
  const corner = [[2.61, 577], [31.71, 565], [33.79, 547]].map((point) => ({ point, elevation: '494 m' }))
  const pinned = towerTags(corner, false, reserved)
  assert.equal(pinned.length, 3)
  assert(pinned.every(({ x, y, w, h }) => x - w / 2 > 325 || y + h / 2 < 532.5), 'keep scale bar clear')
  for (const small of [true, false]) {
    for (const [x, y] of [[420, 300], [2, 2], [838, 598], [2, 598], [838, 2]]) {
      for (const scale of [1, 1.5, 2, 2.5, 3]) {
        const dx = (x < 200 ? 1 : -1) * scale
        const dy = (y < 200 ? 1 : -1) * scale
        const entries = [[x, y], [x + dx * 20, y + dy * 10], [x, y + dy * 24]]
          .map((point, i) => ({ point, key: String(i + 1), elevation: '494 m' }))
        const tags = towerTags(entries, small)
        assert.equal(tags.length, 3)
        for (const [j, tag] of tags.entries()) {
          const { x, y, w, h } = tag
          assert(x - w / 2 >= 0 && x + w / 2 <= 840 && y - h / 2 >= 0 && y + h / 2 <= 600)
          assert(covers(tag, [x, y]))
          assert(!entries.some(e => covers(tag, e.point, 8)))
          for (const prev of tags.slice(0, j)) {
            assert(Math.abs(x - prev.x) >= (w + prev.w) / 2 + 3 || Math.abs(y - prev.y) >= (h + prev.h) / 2 + 3)
          }
        }
      }
    }
  }
})

test('T03 tower spacing uses the exact inclusive 100 metre limit', () => {
  const { x, y } = E.sites[0]
  for (const [dx, dy] of [[90, 0], [90, 30], [99.9999, 0], [100, 0], [60, 80], [90, 45]]) {
    const lab = towers(m, E.sites[0])
    lab.act('peak')
    lab.move([x - dx, y + dy])
    const allowed = Math.hypot(dx, dy) >= 100
    assert.equal(lab.points().length, allowed ? 2 : 1)
    assert.equal(Boolean(lab.result().warning), !allowed)
  }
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

test('Thin obstacles remain visible in the plotted and exported sightline at the last blocked step', () => {
  const terrain = surface(unpack(file('first-five/art/terrain.deflate')))
  for (const [i, height] of [[0, 327.2], [1, 926.2], [3, 653.1], [6, 900.7]]) {
    const { a, b } = ridgeLesson(i)
    const section = sightProfile(terrain, a, b, 1.6, height)
    assert(section.blocked)
    assert(section.path.some(v => v.t === section.first.t))
    assert.equal(Math.max(...section.path.map(v => v.diff)), section.worst.diff)
    assert(section.path.every((v, j, path) => j === 0 || path[j - 1].t < v.t))
    assert(!sightProfile(terrain, a, b, 1.6, height + 0.1).blocked)
  }
})

test('The T03 lesson points at the view on the map and long written answers disclose the native limit', async () => {
  const { writingCount } = await import('../src/terrain/study-drafts.js')
  assert(topics[2][2].includes('通視剖面'))
  for (const n of [180, 240]) {
    assert.match(writingCount('', n), new RegExp('0 / ' + n))
    assert.match(writingCount('字'.repeat(n - 1), n), new RegExp((n - 1) + ' / ' + n))
    assert.match(writingCount('字'.repeat(n), n), new RegExp(n + ' 字上限'))
    assert.match(writingCount('字'.repeat(n - 2) + '🧭', n), new RegExp(n + ' 字上限'))
  }
})

test('Check a classroom fragment before replacing a live map, at every published gauge', () => {
  const lab = laboratory(m)
  const sizes = new Set()
  for (const site of rainSites) {
    lab.open(site)
    for (const type of ['M', 'D', 'A', 'B']) {
      const code = rainTasks.questionCode(lab.s.p, type)
      const data = rainTasks.readCode(m, code)
      if (type === 'M' || type === 'D') {
        assert.equal(rainTasks.assignableCode(m, data), code)
        continue
      }
      lab.select(data.leg)
      for (const [i, gauge] of data.p.legs[data.leg].cells.entries()) {
        lab.gauge(i)
        const size = lab.s.gauge.size
        sizes.add(size)
        const expected = size < 8 ? '' : rainTasks.questionCode(data.p, type, gauge)
        assert.equal(rainTasks.assignableCode(m, { ...data, gauge }), expected, code + '/' + i)
      }
    }
  }
  for (const size of [1, 4, 5, 7, 8, 9, 22]) assert(sizes.has(size), 'missing size ' + size)
  for (const code of ['B42G-70NT-7TJ0-01T', 'B020-00R', 'M019']) {
    assert.equal(rainTasks.assignableCode(m, rainTasks.readCode(m, code)), '')
  }
  for (const code of ['A42G-70NT-3NQ0-01X', 'A020-2C1', 'B42G-70NT-7TJN']) {
    const data = rainTasks.readCode(m, code.replaceAll('-', ''))
    assert.equal(rainTasks.assignableCode(m, data), code)
  }
})

test('A saved short reach opens at the same P for inspection, never for grading', () => {
  const lab = laboratory(m)
  lab.code(rainTasks.readCode(m, 'B42G-70NT-7TJ0-01T'))
  assert.equal(lab.s.gauge.size, 5)
  assert.equal(lab.s.index, 1)
  assert.equal(lab.s.active, 1)
  assert.equal(lab.s.tab, 'basin')
  assert.equal(lab.s.task, '')
  assert.equal(lab.ask('draw'), false)
  assert.equal(lab.grade(), false)
  assert.equal(rainTasks.assignmentCode(lab.s), '')
  lab.gauge(2)
  assert.equal(lab.s.gauge.size, 22)
  assert.equal(rainTasks.assignmentCode(lab.s), 'B42G-70NT-7TJN')
  assert.equal(lab.ask('draw'), true)
  assert.equal(lab.s.task, 'draw')
})

test('Catchment jump controls only offer a different reachable position on this route', async () => {
  const { gaugeTargets } = await import('../../watershed/src/advice.js')
  const p = { legs: [{ cells: [8, 9, 10] }, { cells: [9, 10] }], meet: true, joins: [1, 0] }
  const at = (active, index) => gaugeTargets({ p, active, index })
  assert.deepEqual(at(0, 0), { junction: 1, end: 2 })
  assert.deepEqual(at(0, 1), { junction: null, end: 2 })
  assert.deepEqual(at(0, 2), { junction: 1, end: null })
  assert.deepEqual(at(1, 0), { junction: null, end: 1 })
  assert.deepEqual(at(1, 1), { junction: 0, end: null })
  p.legs[1].cells = [4]
  p.meet = false
  assert.deepEqual(at(1, 0), { junction: null, end: null })
  assert.deepEqual(at(0, 0), { junction: null, end: 2 })
})

test('The live exploration, meeting and catchment codes stay distinct at one site', () => {
  const lab = laboratory(m)
  for (const code of ['D019', 'D02A', 'M018', 'M42G-70NT-3NQ6', 'A42G-70NT-3NQ0-01X', 'B42G-70NT-7TJN']) {
    lab.code(rainTasks.readCode(m, code))
    assert.equal(rainTasks.assignmentCode(lab.s), code)
  }
  lab.code(rainTasks.readCode(m, 'D019'))
  assert.equal(rainTasks.assignmentCode(lab.s, false), 'M018')
  assert.equal(rainTasks.assignmentCode(lab.s), 'D019')
  assert(lab.ask('meet'))
  assert.equal(rainTasks.assignmentCode(lab.s), 'M018')
  lab.back()
  assert.equal(rainTasks.assignmentCode(lab.s), 'D019')
})

test('The same eight-cell rule applies to the map, challenges and reopening', () => {
  for (const size of [0, 1, 4, 5, 7, 8, 9, 22]) {
    assert.equal(rainTasks.canDraw({ size }), size >= 8)
  }
  const lab = laboratory(m)
  lab.code(rainTasks.readCode(m, 'A020-2C1'))
  assert.equal(lab.s.index, 76)
  assert.equal(lab.s.gauge.size, 3442)
  assert.equal(rainTasks.assignmentCode(lab.s), 'A020-2C1')
  lab.code(rainTasks.readCode(m, 'A42G-70NT-3NQC'))
  assert.equal(rainTasks.assignmentCode(lab.s), 'A42G-70NT-3NQC')
  lab.code(rainTasks.readCode(m, 'M42G-70NT-3NQ6'))
  assert.equal(rainTasks.assignmentCode(lab.s), 'M42G-70NT-3NQ6')
})

test('A graded map still contains work until it is saved or deliberately discarded', () => {
  const lab = laboratory(m)
  lab.code(rainTasks.readCode(m, 'M42G-70NT-3NQ6'))
  assert.equal(rainTasks.hasAttempt(lab.s), false)
  lab.s.reason = '合成測試'
  assert.equal(rainTasks.hasAttempt(lab.s), true)
  lab.s.guess = 'no'
  assert.equal(lab.grade(), true)
  assert.equal(rainTasks.hasAttempt(lab.s), true)
  lab.back()
  assert.equal(rainTasks.hasAttempt(lab.s), false)
  lab.code(rainTasks.readCode(m, 'A42G-70NT-3NQC'))
  lab.addInk([840000, 821000], true)
  assert.equal(rainTasks.hasAttempt(lab.s), true)
  lab.undoInk()
  assert.equal(rainTasks.hasAttempt(lab.s), false)
})

test('Local terrain plans use only canonical choices', async () => {
  const { terrainTask } = await import('../../room/terrain-task.mjs')
  const main = dd365Lessons.main, rain = main.rain
  for (const code of ['B42G-70NT-7TJN', 'A020-2C1', 'M42G-70NT-3NQ6', 'A42G-70NT-3NQC']) {
    const item = terrainTask(rain, code)
    assert.equal(item.code, code)
    assert.equal(item.start, '#' + code)
    assert.equal(item.privateMap, code.includes('42G'))
    assert(!JSON.stringify([item.ask, item.coach, item.topic]).includes('西灣山'))
  }
  const key = mappedCode(ridgeLesson(0))
  const custom = terrainTask(main, key)
  assert.equal(custom.code, key)
  assert.equal(custom.privateMap, true)
  for (const code of ['M019', 'R09', 'B42G-70NT-7TJE', 'X'.repeat(26), 'A01E?secret']) {
    assert.equal(terrainTask(rain, code), null)
    assert.equal(terrainTask(main, code), null)
  }
})

test('Local map examples keep the observation point for each route', async () => {
  const { terrainTask } = await import('../../room/terrain-task.mjs')
  const rain = dd365Lessons.main.rain
  for (const path of ['B42G-70NT-7TJ0-01T', 'B020-00R']) {
    const example = terrainTask(rain, 'RAIN-OBSERVE-' + path)
    assert.equal(example.code, 'RAIN-OBSERVE')
    assert.equal(example.localPath, path)
  }
  assert.equal(terrainTask(rain, 'A020-2C1').topic.en, 'Lantau Peak · Catchment A · gauge P')
  for (const tail of ['M018', '', 'B020-00R', 'private']) {
    assert.equal(terrainTask(rain, 'RAIN-OBSERVE-' + tail), null)
  }
})

test('The sun exercise refuses impossible or incomplete dates and never grades the preceding date under them', () => {
  const sun = sunshine(m, E.sites[0])
  sun.move([836879, 823953], 0)
  sun.act('time', 480)
  assert(!sun.result().success)
  sun.act('time', 780)
  assert(sun.result().success)
  assert.equal(E.sunDay(m, [836879, 823953], 355).sum, 410)
  assert.equal(E.sunDay(m, [837320, 823760], 355).sum, 640)
  for (const bad of ['', '2027-02-29', '2027-04-31', '2028-01-01', '2027-2-28', '2026-12-31']) {
    sun.act('start')
    sun.act('date', bad)
    assert.equal(sun.date(), null)
    assert(!sun.tick())
    assert(!sun.result().success)
    sun.act('restoreDate')
    assert.equal(sun.date().date, '2027-12-22')
  }
  for (const day of E.calendar) {
    sun.act('date', day.date)
    assert.equal(sun.date().i, day.i)
  }
  sun.act('date', '2027-02-28')
  assert(!sun.result().success)
  sun.act('day', 355)
  sun.act('time', 420)
  assert.match(sun.result().html, /天文台.*0°/)
})

test('A DSE draft follows its route, keeps its own sketch and is acknowledged only by a matching record', async () => {
  const { studyDraft, hasPractice, saveToNotebook } = await import('../src/terrain/study-drafts.js')
  const session = {}, q = { intro: '1773 m', ask: 'Ratio', answer: 4.6 }
  const model = { points: [{ p: [5, 6], z: 7 }] }
  const first = studyDraft(session, q, model, [[0, 1], [2, 3]])
  assert.equal(hasPractice(session), false)
  first.answer = '4.6'
  first.plot = { values: [167, 264, 323, 330, 408] }
  first.note = 'same route'
  assert(hasPractice(session, true))
  const changed = studyDraft(session, q, model, [[0, 1], [2, 4]])
  assert.equal(changed.answer, '')
  assert.notEqual(studyDraft(session, { ...q, intro: '1360 m' }, model, [[0, 1], [2, 3]]), first)
  assert.equal(studyDraft(session, { ...q }, structuredClone(model), [[0, 1], [2, 3]]), first)
  saveToNotebook(first)
  assert(hasPractice(session))
  assert(!hasPractice(session, true))
  first.plot.values[2]++
  assert(hasPractice(session, true))
  first.plot.values[2]--
  assert(!hasPractice(session, true))
  changed.note = 'new route'
  assert(hasPractice(session, true))
  assert(!hasPractice({}))
})

test('The plan PDF has selectable Unicode and reading order without an import envelope', async () => {
  const { imagePDF } = await import('../../room/sheet-pdf.mjs')
  const content = '測試坡度 🌏 ' + String.fromCodePoint(0x20BB7)
  const row = { value: content, x: 42, top: 52, size: 11, width: 99, role: 'H1',
    advances: Array.from(content, () => 1000) }
  const pdf = imagePDF([new Blob(['dummy'])], [[row]], 'zh-HK')
  assert(!(await pdf.text()).includes('%DD365-Response'))
  const data = await pdf.text()
  for (const part of ['/StructTreeRoot', '/Marked true', '/Lang (zh-HK)', '/ToUnicode', '/H1', '3 Tr', 'D842DFB7', '1000 0 0 -185 1000 820 d1'])
    assert(data.includes(part), part)
  const [start] = data.split('startxref\n').slice(1)
  assert.equal(data.slice(parseInt(start), parseInt(start) + 4), 'xref')
})

test('Moving B along its visible transect keeps the slider origin, including after undo', () => {
  const lab = laboratory(m)
  lab.code(rainTasks.readCode(m, 'D019'))
  const { s } = lab
  const start = s.p.b, j = s.track.zero
  for (let i = 1; i <= 3; i++) {
    assert.equal(lab.move(s.p.b - 1, 1), true)
    assert.equal(s.track.ids[s.track.zero], start)
    assert.equal(s.step, j - i)
    assert.equal(s.previous, start - i + 1)
  }
  assert.equal(s.p.meet, true)
  lab.undo()
  assert.equal(s.track.ids[s.track.zero], start)
  assert.equal(s.step, j - 2)
  assert.equal(s.p.meet, false)
  lab.slide(j - 3)
  assert.equal(s.p.meet, true)
})

test('An exact map probe only accepts missed or excess land and starts at the chosen cell', async () => {
  const { id } = await import('../../watershed/src/grid.js')
  const lab = laboratory(m)
  lab.code(rainTasks.readCode(m, 'B42G-70NT-7TJN'))
  for (const xy of [[844276.5,810031.5],[844351.5,810031.5],[844351.5,810106.5],[844276.5,810106.5]])
    lab.addInk(xy, true)
  assert(lab.grade())
  const { s } = lab
  const { correct, missed, extra } = s.answer
  assert.deepEqual([correct, missed, extra], [10, 12, 15])
  for (const [x, y, which] of [[844355,810125,'miss'],[844280,810050,'extra'],[844340,810125,'miss']]) {
    const cell = id(x,y)
    assert(lab.tryDrop(null, cell))
    assert.equal(s.answer.demo.cells[0], cell)
    assert.equal(s.answer.which, which)
    assert.equal(s.answer.demo.cells.includes(s.gauge.point), which === 'miss')
  }
  const previous = s.answer
  assert.equal(lab.tryDrop(null, id(844340,810095)), false)
  assert.equal(lab.tryDrop(null, -1), false)
  assert.equal(s.answer, previous)
})

test('Station prompts follow the assigned map, including cross-view challenges', async () => {
  const { stationMatches } = await import('../src/terrain/station.js')
  const rain = { mode:'rain', a:[120, 15], b:[240, 15], origin:[240, 15], axis:'ew', task:'' }
  const ridge = { ...rain, mode:'ridge', eyeA:1.6, eyeB:1.6 }
  for (let i = 0; i < 7; i++) {
    const source = i === 3 ? ridge : rain
    assert(stationMatches(i, source, source))
    assert(!stationMatches(i, source, { ...source, a:[300, 90] }))
  }
  assert(stationMatches(0, rain, { ...rain, b:[195, 15] }))
  assert(!stationMatches(0, rain, { ...rain, axis:'ns' }))
  assert(stationMatches(1, rain, ridge))
  assert(stationMatches(2, rain, ridge))
  assert(!stationMatches(1, rain, { ...ridge, eyeB:48 }))
  assert(stationMatches(3, ridge, { ...ridge, eyeB:327.3 }))
  assert(!stationMatches(3, ridge, { ...ridge, eyeA:12 }))
  assert(!stationMatches(6, rain, ridge))
  assert(!stationMatches(6, rain, { ...rain, b:[195, 15] }))
})
