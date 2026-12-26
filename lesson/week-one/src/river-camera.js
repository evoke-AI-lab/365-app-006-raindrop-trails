import { basinFrame } from './reach.js'
import { regionOf, worldLine, pathAt, hereAt } from './catchment.js'
import { makePlot, buildPlot } from './landform.js'
import { prep, lines, drawPin, pill } from './graphics.js'
import { clamp } from './dom.js'
import { id } from '../../watershed/src/grid.js'
import { dry, metric } from '../../watershed/src/water.js'
import { windowNine } from '../../watershed/src/slope.js'
const blue = '#55f2ff',
  orange = '#ffb145',
  mix = '#f8ffe4'
const valid = (p) => p && Number.isFinite(p[0]) && Math.abs(p[2]) <= 1 && Math.abs(p[0]) + Math.abs(p[1]) < 1e5
const lerp = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t)
const pi = Math.PI
const snap = (t) => Math.max(0, Math.min(1, t))
function route(g, path, color, width, alpha = 1, dashed = false) {
  g.save()
  g.globalAlpha = alpha
  if (dashed) g.setLineDash([7, 7])
  const line = (col, w) => {
    g.strokeStyle = col
    g.lineWidth = w
    g.stroke()
  }
  g.beginPath()
  let last = null
  for (const p of path) {
    if (!valid(p)) {
      last = null
      continue
    }
    g[last ? 'lineTo' : 'moveTo'](p[0], p[1])
    last = p
  }
  g.lineJoin = g.lineCap = 'round'
  line('#022539ba', width + 4.5)
  g.shadowBlur = 12
  g.shadowColor = color + '8a'
  line(color, width)
  g.shadowBlur = 0
  if (!dashed) line('#fff6cdab', width * 0.24)
  g.restore()
}
function droplet(g, x, y, r, col, txt = '') {
  g.save()
  g.shadowBlur = r * 0.84
  g.shadowColor = '#001f37bd'
  g.shadowOffsetY = 4
  const shade = g.createRadialGradient(x - r * 0.26, y - r * 0.45, 0.2, x, y, r)
  shade.addColorStop(0, '#ffffff')
  shade.addColorStop(0.38, col)
  shade.addColorStop(0.87, col)
  shade.addColorStop(1, '#f8ffff')
  g.fillStyle = shade
  g.beginPath()
  g.arc(x, y, r, 0, pi * 2)
  g.fill()
  g.shadowColor = 'transparent'
  g.strokeStyle = '#fff'
  g.lineWidth = 1.65
  g.stroke()
  if (txt) {
    g.fillStyle = '#113044'
    g.font = '800 ' + Math.round(r * 1.19) + 'px -apple-system,sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(txt, x, y + 0.8)
  }
  g.restore()
}
function border(g, w, h, angle, small, compare) {
  const x = small ? 27 : 43,
    y = h - (small ? (compare ? 120 : 72) : 94)
  g.save()
  g.translate(x, y)
  g.rotate(angle)
  g.fillStyle = '#f5f7ed'
  g.beginPath()
  g.moveTo(0, -12)
  g.lineTo(-6, 9)
  g.lineTo(0, 5)
  g.lineTo(6, 9)
  g.closePath()
  g.fill()
  g.fillStyle = '#ffb251'
  g.beginPath()
  g.moveTo(0, -12)
  g.lineTo(-6, 9)
  g.lineTo(0, 5)
  g.fill()
  g.restore()
  g.textAlign = 'center'
  g.font = 'bold ' + (small ? 10 : 12) + 'px sans-serif'
  g.fillStyle = 'white'
  g.fillText('N', x + 19 * Math.sin(angle), y - 19 * Math.cos(angle) + 3)
}
export function terrainView(m, s, canvas, labels, evt) {
  const engine = makePlot(
    canvas,
    () => evt(false),
    () => evt(true),
  )
  if (!engine) return
  let frame,
    plot,
    wide,
    prev = '',
    lines3,
    spots = [],
    project,
    p0,
    size,
    angleBase,
    deltaH,
    low,
    units,
    top,
    which
  let sceneX,
    sceneY,
    small,
    previousBasin = false,
    priorLeg = null,
    basinPath = []
  function prepare(extra, basin) {
    const p = s.p
    const run = extra?.find((v) => v.i !== p.b)?.leg
    const key = basin
      ? 'P' + s.gauge.tree.root
      : [p.a, ...(run ? [p.b, run.start].sort((a, b) => a - b) : [p.b])].join(',')
    if (key !== prev) {
      frame = basin ? basinFrame(m, s.gauge.tree) : regionOf(m, p, run)
      const lift = clamp(s.site.lift || 1.4, 1.05, 1.71)
      // The vertical scale is capped for steep, short runs. The terrain is always in map metres.
      let hi = -1e9,
        lo = 1e9
      for (let x = 0; x <= 28; x++)
        for (let y = 0; y <= 20; y++) {
          const h = frame.sample(x / 28 - 0.5, (y / 20 - 0.5) * frame.depth)
          if (Number.isFinite(h)) {
            if (h > hi) hi = h
            if (h < lo) lo = h
          }
        }
      units = Math.max(0.4, Math.min(lift, (0.42 * frame.length) / (hi - lo || 1)))
      plot = buildPlot(frame, { lift: units, interval: frame.length > 3000 ? 50 : 20, water: frame.water })
      wide = null
      plot.uniforms.layers.value = 0.54
      engine.set(plot)
      deltaH = plot.high * plot.unit - plot.base
      prev = key
    }
    const legs = basin ? [p.legs[s.active]] : [...p.legs, ...(run ? [run] : [])]
    lines3 = legs.map((q) => worldLine(frame, q, plot.unit))
  }
  // Fly with a wider DTM tile, sampled in the same coordinates. Its display
  // scale cancels the new tile width so route vertices remain at the same points.
  function cover() {
    if (wide) return
    const f = 3.8,
      sample = (u, v) => frame.sample(u * f, v * f)
    wide = buildPlot(
      { length: frame.length * f, depth: 1, sample },
      { lift: units, interval: 20, water: (u, v) => frame.water(u * f, v * f) },
    )
    wide.root.scale.setScalar(f)
    wide.uniforms.haze.value = 1
    wide.uniforms.layers.value = 0.21
    wide.uniforms.high.value = plot.high
    wide.root.traverse((s) => {
      if (s.geometry && !s.geometry.attributes.data) s.visible = false
    })
    plot.root.add(wide.root)
  }
  function lens(t) {
    const leg = s.p.legs[s.active],
      l = lines3[s.active]
    const point = (f) => pathAt(l, leg, clamp(f, 0, 1))
    const vel = clamp((0.117 * frame.length) / (leg.len || 1), 0.025, 0.31)
    function average(t) {
      const pos = [0, 0, 0]
      for (let i = -4; i <= 4; i++) {
        const a = point(t + i * vel * 0.23),
          w = (5 - Math.abs(i)) / 25
        for (let k = 0; k < 3; k++) pos[k] += w * a[k]
      }
      return pos
    }
    const hit = point(t),
      centre = average(t),
      before = average(t - vel),
      after = average(t + vel)
    let a = after[0] - before[0],
      b = after[2] - before[2],
      len = Math.hypot(a, b)
    if (len < 0.002) {
      a = 0
      b = -1
      len = 1
    }
    a /= len
    b /= len
    const x = centre[0] - 0.36 * a + 0.16 * b,
      z = centre[2] - 0.36 * b - 0.16 * a
    const y0 = frame.sample(x / 2, z / 2) * plot.unit
    const y = Math.max(centre[1] + 0.42, Number.isFinite(y0) ? y0 + 0.27 : 0)
    const eye = [x, y, z],
      toward = [centre[0] + 0.133 * a, centre[1] - 0.03, centre[2] + 0.133 * b]
    engine.flight(eye, toward, small ? 65 : 54)
    return { leg, hit }
  }
  function layout(yaw, pitch, zoom) {
    const a = (yaw * pi) / 180,
      p = (pitch * pi) / 180,
      ca = Math.abs(Math.cos(a)),
      sa = Math.abs(Math.sin(a))
    const halfW = ca + sa * frame.depth,
      halfH = (sa + frame.depth * ca) * Math.sin(p) + deltaH * 0.5 * Math.cos(p)
    const usable = (sceneY - (small ? 112 : 155)) / sceneY
    const span = Math.max(halfW * 1.055, ((halfH * sceneX) / sceneY / Math.max(0.6, usable)) * 0.94, 1)
    engine.render(yaw, pitch, zoom, 0, plot.base + deltaH * 0.35, 0, span, small ? 0 : 0.01)
  }
  function draw(opts) {
    const { yaw, pitch, zoom, seconds, run, other, drag, showAlt, reach } = opts
    const p = s.p
    sceneX = canvas.clientWidth
    sceneY = canvas.clientHeight
    const w = sceneX,
      h = sceneY
    if (!w || !h) return
    small = w < 550
    engine.size(w, h)
    const g = prep(labels, w, h)
    if (!plot || p !== p0 || which !== other || previousBasin !== !!reach || priorLeg !== s.active) {
      p0 = p
      which = other
      previousBasin = !!reach
      priorLeg = s.active
      prepare(other, !!reach)
    }
    if (reach) {
      frame.paint(reach)
      plot.sight(frame.texture)
    }
    plot.uniforms.hour.value = seconds
    const flying = run !== null
    if (flying) cover()
    if (wide) wide.root.visible = flying
    plot.front.visible = plot.back.visible = !flying
    if (flying) lens(run)
    else layout(yaw, pitch, zoom)
    const pos = (q) => engine.project(...q)
    project = pos
    const width = small ? 3.4 : 5.6
    const paths = lines3.map((line) => line.map(pos))
    if (reach) {
      // Only display the selected path. Its companion may lie well outside this catchment.
      spots = []
      basinPath = paths[0]
      const j = s.index,
        pt = basinPath[j],
        start = basinPath[0]
      const up = basinPath.slice(0, j + 1),
        down = basinPath.slice(j)
      if (down.length > 1) route(g, down, '#a3bcd0', width * 0.67, 0.74, true)
      if (up.length > 1) route(g, up, blue, width)
      const course = reach.branches[0]?.course
      if (course) {
        const q = course.map((i) => {
          const [x, y, z] = frame.loc(i)
          return pos([x, y * plot.unit + 0.006, z])
        })
        route(g, q, '#ffb74b', width * 0.88)
        if (q.length > 3) droplet(g, q.at(-1)[0], q.at(-1)[1], small ? 3 : 5, orange)
      }
      if (seconds && j > 0) {
        const leg = p.legs[s.active]
        for (let i = 0; i < 3; i++) {
          const f = (((seconds * 0.167 + i / 3) % 1) * leg.ds[j]) / leg.len
          const a = pos(pathAt(lines3[0], leg, f))
          if (valid(a)) droplet(g, a[0], a[1], small ? 2.4 : 4.2, blue)
        }
      }
      const co = pos([0, 0, 0]),
        no = pos([0, 0, -0.3])
      border(g, w, h, Math.atan2(no[0] - co[0], co[1] - no[1]), small, true)
      const r = small ? 11.5 : 16,
        gap = Math.hypot(pt[0] - start[0], pt[1] - start[1]),
        dx = start[0] < pt[0] ? -1 : 1
      const marker = ([x, y], name, col, nudge) => {
        const a = clamp(x + nudge, 25, w - 30),
          b = clamp(y - (small ? 28 : 44), small ? 73 : 99, h - (small ? 108 : 123))
        lines(
          g,
          [
            [a, b],
            [x, y],
          ],
          col,
          2,
          '#052635',
        )
        droplet(g, x, y, small ? 3.8 : 6, col)
        droplet(g, a, b, r, col, name)
        return [a, b]
      }
      const offset = gap < 5 * r ? r * 1.5 : 3
      const outside = ([x, y]) => x < 0 || y < 0 || x > w || y > h
      if (j && !outside(start)) marker(start, 'AB'[s.active], blue, offset * dx)
      if (!outside(pt)) {
        const [x, y] = marker(pt, 'P', '#fff4cc', -offset * dx)
        spots.push([pt[0], pt[1], x, y])
      }
      pill(
        g,
        w - (small ? 48 : 64),
        h - (small ? 120 : 130),
        '高度 ×' + Number(units.toFixed(2)),
        '#0b253bdc',
        small ? 10.5 : 13,
      )
      return
    }
    const range = [0, 1]
    if (showAlt && paths[2] && !flying) route(g, paths[2], '#f0b5ff', width * 0.84, 0.96, true)
    for (const i of range) {
      const limit = p.meet ? p.joins[i] + 1 : paths[i].length
      const dim = flying && s.active !== i
      route(g, paths[i].slice(0, limit), i ? orange : blue, width, dim ? 0.3 : 1)
    }
    if (p.meet) route(g, paths[0].slice(p.joins[0]), mix, width * 1.22)
    if (!flying && seconds !== 0) {
      for (const i of range) {
        const leg = p.legs[i],
          line = lines3[i]
        for (let n = 0; n < 4; n++) {
          const z = (seconds * 0.144 + n / 4) % 1
          const a = pos(pathAt(line, leg, z))
          if (!valid(a)) continue
          const color = p.meet && z * leg.len >= leg.ds[p.joins[i]] ? mix : i ? orange : blue
          droplet(g, a[0], a[1], small ? 2.9 : 4.5, color)
        }
      }
    }
    if (flying) {
      const leg = p.legs[s.active],
        line = lines3[s.active],
        i = hereAt(leg, run).idx
      const pt = pathAt(line, leg, run),
        at = pos(pt)
      route(g, [...paths[s.active].slice(0, hereAt(leg, run).a + 1), at], mix, width * 1.13)
      const col = s.active ? orange : blue
      if (valid(at)) {
        g.lineWidth = 2.5
        g.strokeStyle = '#ffffff90'
        g.beginPath()
        g.ellipse(at[0], at[1], small ? 16 : 25, small ? 9 : 14, 0, 0, pi * 2)
        g.stroke()
        droplet(g, at[0], at[1] - (small ? 10 : 15), small ? 10 : 16, col)
      }
      const cell = leg.cells[i],
        q = windowNine(m, cell)
      const alt = p.meet && i >= p.joins[s.active] ? '匯流段' : ''
      const hud = (i === leg.cells.length - 1 ? leg.out.name : alt || '向' + q.heading) + '　' + m.z[cell] + ' m'
      pill(g, w / 2, small ? 68 : 95, hud, '#0c2739ed', small ? 12.5 : 16)
      return
    }
    const north = pos([0, 0, -0.3]),
      center = pos([0, 0, 0])
    border(g, w, h, Math.atan2(north[0] - center[0], center[1] - north[1]), small, other)
    spots = []
    const safeBottom = h - (other ? (small ? 113 : 149) : small ? 68 : 91),
      safeTop = small ? 69 : 96
    const ends = []
    // Prefer the open side of a river mouth. Avoid the slider, north arrow, markers and zoom rail.
    function place(point, span, fs) {
      const [px, py] = point,
        margin = fs * 1.1,
        r = fs * 2
      const cand = [
        [0, r],
        [0, -r],
        [span + r * 0.6, 0],
        [-span - r * 0.6, 0],
        [span * 0.87, -r],
        [-span * 0.87, -r],
        [span * 0.87, r],
        [-span * 0.87, r],
      ]
      let score = Infinity,
        best
      for (const [ax, ay] of cand) {
        const x = clamp(px + ax, span + 4, w - span - 4),
          y = clamp(py + ay, safeTop, safeBottom)
        const blocked = (u, v, dx, dy) => Math.abs(x - u) < span + dx && Math.abs(y - v) < margin + dy
        const risk =
          Number(ends.some(([u, v, z]) => blocked(u, v, z, margin))) +
          Number(blocked(px, py, 5, 6)) +
          Number(paths.slice(0, 2).some(([q]) => blocked(q[0], q[1] - r, 19, 27))) +
          Number(blocked(w - 19, h * (small ? 0.44 : 0.5), small ? 28 : 42, small ? 58 : 71)) +
          Number(blocked(27, h - (small ? (other ? 120 : 72) : 94), 15, 25)) +
          Number(blocked(w - 52, h - (small ? (other ? 112 : 68) : 83), 50, 13))
        const weight =
          risk * 300 +
          Math.hypot(px - x, py - y) +
          1.5 * Math.hypot(px + ax - x, py + ay - y) +
          Math.abs(ax) * 0.2
        if (weight < score) {
          best = [x, y]
          score = weight
        }
      }
      return best
    }
    for (const i of range) {
      const a = paths[i][0],
        leg = p.legs[i],
        end = paths[i].at(-1)
      if (i === 0 || !p.meet) {
        const col = p.meet ? mix : i ? orange : blue
        droplet(g, end[0], end[1], small ? 4.1 : 7, col)
        const text = leg.out.name,
          size = small ? 11.5 : 15
        const dx = Math.min(w * 0.4, size * (text.length + 2) * 0.56 + 5)
        const [x, y] = place(end, dx, size)
        ends.push([x, y, dx])
        if (end[0] >= 0 && end[0] <= w && end[1] >= 0 && end[1] <= h) pill(g, x, y, text, '#061f31ee', size, col)
      }
    }
    if (p.meet) {
      const pt = paths[0][p.joins[0]]
      drawPin(g, pt, w, h, '', mix, true)
      if (
        p.joins.every((j) => j > 3) &&
        pt[1] + 28 < safeBottom &&
        !ends.some(([x, y, dx]) => Math.abs(x - pt[0]) < dx + 29 && Math.abs(y - pt[1] - 24) < 33)
      )
        pill(g, pt[0], pt[1] + 24, '匯合', '#054640e0', small ? 11 : 14)
    }
    const c1 = paths[0][0],
      c2 = paths[1][0],
      r = small ? 12 : 17
    const near = Math.abs(c1[0] - c2[0]) < r * 3.2
    for (const i of range) {
      const v = paths[i][0],
        col = i ? orange : blue,
        label = 'AB'[i]
      const dir = i ? (c1[0] <= c2[0] ? 1 : -1) : c1[0] <= c2[0] ? -1 : 1
      const x = clamp(v[0] + dir * (near ? r * 1.48 : 4), r + 4, w - r - 4)
      const y = clamp(v[1] - (small ? 28 : 45), small ? 66 : 94, h - 64)
      spots.push([v[0], v[1], x, y])
      if (v[0] < 0 || v[0] > w || v[1] < 0 || v[1] > h) continue
      lines(
        g,
        [
          [v[0], v[1]],
          [x, y],
        ],
        col,
        small ? 1.7 : 2.4,
        '#06293e',
      )
      droplet(g, v[0], v[1], small ? 3.5 : 5.5, col)
      if (i === s.active) {
        g.strokeStyle = col + 'bc'
        g.lineWidth = 2.4
        g.beginPath()
        g.arc(x, y, r + 4, 0, pi * 2)
        g.stroke()
      }
      droplet(g, x, y, r, col, label)
    }
    const sc = '高度 ×' + Number(units.toFixed(2))
    pill(g, w - (small ? 48 : 64), h - (small ? (other ? 112 : 68) : 83), sc, '#0b253bdc', small ? 10.5 : 13)
    if (drag) {
      const [x, y, i] = drag
      const j = hit(x, y)
      const msg = j === -1 ? '放在陸地上' : '鬆手移 ' + 'AB'[i] + ' · ' + m.z[j] + ' m'
      pill(g, clamp(x, 78, w - 78), clamp(y - 41, 76, h - 85), msg, '#112838ed', small ? 12 : 15)
      droplet(g, x, y, r, i ? orange : blue, 'AB'[i])
    }
  }
  function handle(x, y) {
    let closest = -1,
      d = small ? 25 : 32
    for (const [i, [px, py, qx, qy]] of spots.entries()) {
      const dd = Math.min(Math.hypot(x - px, y - py), Math.hypot(x - qx, y - qy))
      if (dd < d) {
        d = dd
        closest = i
      }
    }
    return closest
  }
  function hit(x, y) {
    const pt = engine.pick(x, y)
    if (!pt) return -1
    const i = id(...frame.geo(pt.x / 2, pt.z / 2))
    return dry(m, i) ? i : -1
  }
  function nearest(x, y) {
    let best = -1,
      gap = small ? 30 : 38
    for (const [j, [u, v]] of basinPath.entries()) {
      const dist = Math.hypot(x - u, y - v)
      if (dist < gap) {
        best = j
        gap = dist
      }
    }
    return best
  }
  return { draw, handle, hit, nearest, dispose: engine.dispose }
}
