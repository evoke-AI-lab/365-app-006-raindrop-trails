import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { unzlibSync } from 'fflate'
import { model, trace } from '../../watershed/src/water.js'
import { union } from '../../watershed/src/reservoir.js'
import { geo, sites as pins } from '../../week-three/src/harbour/model.js'
import * as E from '../src/terrain/engine.js'
import { hike, tunnel } from '../src/terrain/builders.js'
import { cameraSet, puzzle, treasure } from '../src/terrain/detectives.js'
import { resolveCode } from '../src/codes.js'
import { classLink } from '../src/school.js'
const file = (path) => readFileSync(new URL('../../' + path, import.meta.url))
const m = model(
  file('first-five/art/terrain.deflate'),
  file('first-five/art/places.deflate'),
  file('watershed/art/flow.deflate'),
  JSON.parse(file('watershed/art/water.json')),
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
    20,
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
    const seen = E.signals(m, land, posts, 30)
    assert(seen.percent >= 65 && seen.percent <= 100, s.name)
    assert.equal(seen.counts.filter((x) => x > 0).length, seen.reach)
    assert.equal(seen.counts.filter((x) => x >= 2).length, seen.overlap)
    assert.equal(
      seen.counts.reduce((a, b) => a + b, 0),
      seen.each.reduce((a, b) => a + b, 0),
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
      size,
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
        b.runoff,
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
        x >= sheet.west &&
          x <= sheet.west + sheet.spanX &&
          y <= sheet.north &&
          y >= sheet.north - sheet.spanY,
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
        'https://school.test/ridge.html#' + code,
      )
    }
  for (const k of ['T00', 'T09', 'Q00', 'Q08', 'T01?name=test']) assert.equal(resolveCode(k), null)
})
