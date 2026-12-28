import { xy, bearing, gridRef, dist, clamp } from './engine.js'
import { ink, coral, gold, W, H, pin, traceLine, line, label, arrow } from './atlas.js'
import { cellInk } from './contours.js'
// Plain evidence maps use survey points. Make the exact centre readable
// without covering the nearby contour crossings or the 100 m grid cell.
function point(g, p, key, fill, small, dx = 0, dy = -1) {
  if (p[0] < -5 || p[0] > W + 5 || p[1] < -5 || p[1] > H + 5) return
  const r = small ? 23 : 16
  const end = [clamp(p[0] + dx * (r + 15), r + 4, W - r - 4), clamp(p[1] + dy * (r + 15), r + 4, H - r - 4)]
  line(g, [p, end], 'white', 5)
  line(g, [p, end], ink, 2)
  pin(g, end, key, fill, r)
  pin(g, p, '', ink, small ? 6 : 4)
}
export function studyPoints(tool, lesson) {
  const s = tool.evidence()
  if (lesson.q.pair) return lesson.q.pair.points.map((p) => xy(p.start))
  if (s.kind === 'radio' || s.kind === 'tunnel') return [s.rows[0].p, s.rows[s.target].p, s.rows.at(-1).p]
  if (s.kind === 'sun') return [s.from]
  if (s.kind === 'look') return [s.cams[s.selected], s.top]
  if (s.kind === 'compass') return s.anchors
  return tool.markers().map(([p]) => p)
}
// Keep contour numbers clear of both the markers and the line being studied.
export function studyObstacles(tool, lesson) {
  const pts = studyPoints(tool, lesson)
  const s = tool.evidence()
  if (['radio', 'tunnel', 'trail'].includes(s.kind)) {
    let last = pts[0]
    for (const r of s.rows) {
      if (dist(last, r.p) < 130) continue
      pts.push(r.p)
      last = r.p
    }
  }
  return pts
}
// Number the five survey stations beside their dots. A leader keeps
// each estimate's exact location legible, even near a bend.
function drawStations(g, model, plot, pos, small) {
  const pts = model.points.map((r) => pos(r.p)),
    r = small ? 17 : 12,
    size = small ? 38 : 27
  const occupied = [pts[0], pts.at(-1)]
  for (const [i, p] of pts.slice(1, -1).entries()) {
    if (p[0] < -5 || p[0] > W + 5 || p[1] < -5 || p[1] > H + 5) continue
    const active = i === plot.active
    const dx = pts[i + 2][0] - pts[i][0],
      dy = pts[i + 2][1] - pts[i][1]
    const turn = Math.atan2(dy, dx)
    const choice = []
    for (let j = 0; j < 12; j++) {
      const a = turn + (j % 2 ? -1 : 1) * (Math.PI / 2 + (Math.ceil(j / 2) * Math.PI) / 7)
      const x = p[0] + size * Math.cos(a),
        y = p[1] + size * Math.sin(a)
      if (x < r + 4 || x > W - r - 4 || y < r + 4 || y > H - r - 4) continue
      const point = [x, y]
      const penalty = occupied.some((q) => dist(q, point) < r * 2.35) ? 100 : 0
      const clear = Math.min(...pts.map((q) => dist(q, point)))
      choice.push([point, clear - penalty - j * 0.8])
    }
    const tag = choice.sort((a, b) => b[1] - a[1])[0]?.[0] || p
    occupied.push(tag)
    line(g, [p, tag], 'white', 5)
    line(g, [p, tag], ink, 1.9)
    pin(g, p, '', active ? gold : ink, small ? 6 : 4)
    pin(g, tag, String(i + 1), active ? gold : ink, r)
  }
}
export function studyDrawing(g, tool, lesson, small, layer = 'contours', view = { zoom: 1, x: 0, y: 0 }) {
  if (lesson.q.pair && layer === 'contours') tool.paint(g, false, small, layer, lesson)
  if (lesson.q.mode === 'grid' && lesson.state.shown && layer === 'contours')
    cellInk(g, tool.a, view, tool.evidence().anchors[0])
  // Zoom only the terrain. The reference marks stay the same size as the
  // numbers on the grid, so adjacent stations stay readable at 3x.
  g.save()
  g.translate(view.x, view.y)
  g.scale(1 / view.zoom, 1 / view.zoom)
  const pos = (p) => tool.a.pos(p).map((n, i) => (n - (i ? view.y : view.x)) * view.zoom)
  marks(g, tool, lesson, small, layer, pos)
  g.restore()
}
function marks(g, tool, lesson, small, layer, pos) {
  const { q, state } = lesson,
    a = tool.a
  if (q.pair) {
    const { points } = q.pair
    if (state.shown)
      for (const [j, p] of points.entries()) {
        traceLine(
          g,
          p.cells.map((i) => pos(xy(i))),
          j ? '#f9d049' : '#fff',
          4.3,
        )
      }
    for (const [j, p] of points.entries()) pin(g, pos(xy(p.start)), 'AB'[j], j ? gold : ink, small ? 25 : 19)
    return
  }
  if (layer !== 'contours') return
  const s = tool.evidence()
  const pts = studyPoints(tool, lesson).map(pos)
  const [p, b, c] = pts
  if (s.kind === 'trail') {
    traceLine(g, s.points.map(pos), gold, 5.5)
    point(g, p, 'A', ink, small, p[0] < b[0] ? -1 : 1, 0)
    point(g, b, 'B', coral, small, 0, p[1] > b[1] ? -1 : 1)
    if (state.plot?.open) drawStations(g, lesson.model, state.plot, pos, small)
  } else if (s.kind === 'radio' || s.kind === 'tunnel') {
    const signal = s.kind === 'radio'
    traceLine(g, [p, c], signal ? gold : '#ff9c49', 3.8, [8, 7])
    const swap = c[1] < p[1] ? 1 : -1
    point(g, p, signal ? (s.preview ? '塔' : String(s.source + 1)) : 'A', ink, small, 0, swap)
    point(g, c, signal ? 'P' : 'B', coral, small, 0, -swap)
    if (state.plot?.open) {
      drawStations(g, lesson.model, state.plot, pos, small)
      // Keep X opposite the numbered estimates so that the question can
      // still be read while the student is sketching.
      const angle = Math.atan2(c[1] - p[1], c[0] - p[0]) - Math.PI / 2
      point(g, b, 'X', gold, small, Math.cos(angle) * 1.46, Math.sin(angle) * 1.46)
      return
    }
    const standalone = Math.min(dist(b, c), dist(b, p)) > 54
    point(
      g,
      b,
      'X',
      gold,
      small,
      standalone ? (b[0] > p[0] ? -1 : 1) : 0,
      standalone ? -swap : dist(b, p) < dist(b, c) ? -swap : swap,
    )
  } else if (s.kind === 'sun') {
    const az = s.s.az
    const len = Math.min(145, p[0], W - p[0], p[1], H - p[1])
    if (len > 25) arrow(g, p, az, len - 10)
    pin(g, p, 'AB'[s.selected], ink, small ? 24 : 18)
    label(g, '太陽方位 ' + (Math.round(az) % 360) + '°', W * 0.5, 67, small ? 23 : 17)
  } else if (s.kind === 'compass') {
    point(g, p, 'A', ink, small, -1, 0)
    point(g, b, 'B', coral, small, 1, 0)
    if (state.shown && p[0] >= 0 && p[0] <= W && p[1] >= 0 && p[1] <= H)
      label(g, gridRef(s.anchors[0]), p[0] + 12, p[1] + 51, small ? 23 : 16)
  } else if (s.kind === 'look') {
    const az = bearing(s.cams[s.selected], s.top)
    if (state.shown) {
      const radius = Math.min(69, dist(p, b) * 0.45, p[1] - 8)
      if (radius > 18) {
        g.save()
        g.beginPath()
        g.moveTo(...p)
        g.arc(...p, radius, -Math.PI / 2, ((az - 90) * Math.PI) / 180)
        g.closePath()
        g.fillStyle = '#ffc53c69'
        g.fill()
        g.beginPath()
        g.arc(...p, radius, -Math.PI / 2, ((az - 90) * Math.PI) / 180)
        g.lineWidth = 3.6
        g.strokeStyle = ink
        g.stroke()
        g.restore()
      }
      traceLine(g, [p, b], gold, 4, [9, 6])
      traceLine(g, [p, [p[0], Math.max(5, p[1] - 130)]], coral, 2.5)
      if (p[0] >= 0 && p[0] <= W && p[1] >= 0 && p[1] <= H)
        label(
          g,
          String(Math.round(az) % 360).padStart(3, '0') + '°',
          p[0],
          p[1] + (p[1] > H - 86 ? -64 : 66),
          small ? 23 : 18,
        )
    }
    point(g, p, 'ABCD'[s.selected], ink, small, p[0] < W / 2 ? -1 : 1, 0)
    pin(g, b, '', coral, 6)
    if (b[0] >= 0 && b[0] <= W && b[1] >= 0 && b[1] <= H)
      label(g, '▲ ' + a.site.name, b[0], b[1] + (p[1] < b[1] ? 33 : -33), small ? 24 : 19)
  }
}
