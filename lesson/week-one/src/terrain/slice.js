// All sections use horizontal metres. The height axis is fitted separately;
// the indicated vertical exaggeration must be accounted for when reading slope.
import { canvas, W, H, label, ink, line, traceLine, relief, coral, gold, pin } from './atlas.js'
import { n, formatTime } from './widgets.js'
import { clamp, field, gridRef } from './engine.js'
import { reading, sunPrecision } from './criteria.js'
import { labText } from '../../../text.js'
const font = 'system-ui, "PingFang HK", sans-serif'
const left = 86,
  right = W - 54,
  top = 205,
  bottom = 519
const mini = new WeakMap()
export const fractionAt = (x) => clamp((x - left) / (right - left), 0, 1)
export function explore(s, ratio) {
  const { rows, target } = s
  const last = rows.at(-1)
  if (ratio == null || !last.d) return target
  const at = ratio * last.d
  let a = 0,
    b = rows.length - 1
  while (a + 1 < b) {
    const i = (a + b) >> 1
    if (rows[i].d < at) a = i
    else b = i
  }
  return at - rows[a].d < rows[b].d - at ? a : b
}
function stamp(g, text, x, y, size, weight = 570, color = ink, align = 'left', width = W) {
  g.font = weight + ' ' + size + 'px ' + font
  g.textAlign = align
  g.textBaseline = 'middle'
  g.fillStyle = color
  g.fillText(text, x, y, width)
}
const sign = (x) => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(1)
// Use the same evidence for the diagram and its accessible slider. Pupils
// compare the numbers first, then reveal the conclusion with the solution.
export function sectionReadout(s, k, practising = false) {
  const { kind, rows } = s,
    r = rows[k],
    end = rows.at(-1)
  const point = n(r.d) + ' m',
    height = r.z.toFixed(1) + ' m'
  const out = { point, height, from: 'A', to: 'B', id: gridRef(r.p) }
  if (kind === 'radio') {
    const obstacle = rows[s.target]
    const name = (s.preview ? '主峰試算' : '塔 ' + (s.source + 1)) + ' → P'
    if (practising) return {
      ...out,
      from: s.preview ? '塔' : String(s.source + 1),
      to: 'P',
      name,
      hint: '距塔 ' + point + '　地面 ' + height,
      value: '視線 ' + r.line.toFixed(1) + ' m',
      key: labText('labRayCompare'),
    }
    return {
      ...out,
      from: s.preview ? '塔' : String(s.source + 1),
      to: 'P',
      name: name + '　' + (s.clear ? '通視' : '受阻'),
      hint: '距塔 ' + point + '　地面 ' + height,
      value:
        '視線 ' +
        r.line.toFixed(1) +
        ' m　' +
        (r.gap < 0 ? '受阻 ' : '淨空 ') +
        reading(Math.abs(r.gap), 0) +
        ' m',
      accent: r.gap < 0,
      key: s.clear ? '沿途地面未高於視線' : '最大遮擋 ' + reading(Math.abs(obstacle.gap), 0) + ' m',
    }
  }
  if (kind === 'tunnel')
    return {
      ...out,
      name: 'A → B　隧道剖面',
      hint: '距 A ' + point + '　地面 ' + height,
      value: '隧道頂 ' + (r.line + 3).toFixed(1) + ' m　覆土 ' + reading(r.cover, [0, 8]) + ' m',
      accent: r.cover < 0,
      key: '中心線　／　覆土從隧道頂起計',
    }
  if (kind === 'sun') {
    const night = s.s.alt <= 0,
      decimals = sunPrecision(s.s)
    return {
      ...out,
      from: 'AB'[s.selected],
      to: '日',
      name:
        'AB'[s.selected] +
        ' 點　' +
        formatTime(s.t) +
        (practising ? '' : '　' + (night ? '夜間' : s.s.visible ? '有陽光' : '山影內')),
      hint: '方位 ' + n(Math.round(s.s.az) % 360) + '°　距離 ' + point + '　高程 ' + n(r.z) + ' m',
      value:
        '太陽 ' + s.s.alt.toFixed(decimals) + '°　地形最高仰角 ' + s.s.edge.angle.toFixed(decimals) + '°',
      accent: !practising && !night && !s.s.visible,
      key: practising ? labText('labSunCompare') : night ? '太陽在地平線下' : '虛線指向太陽',
    }
  }
  if (kind === 'water')
    return {
      ...out,
      from: 'P',
      to: '入',
      name: (s.probe ? '選定水路' : '最長水路') + '　P → 入水口',
      hint: '沿程 ' + point + '　高程 ' + height,
      value: '餘下 ' + n(end.d - r.d) + ' m　約 ' + ((end.d - r.d) / 60).toFixed(1) + ' 分鐘',
      key: '假設水速每秒 1 米',
    }
  return {
    ...out,
    name: s.points.length === 2 ? 'A → B　直線橫切面' : 'A → B　沿路線剖面',
    hint: '沿程 ' + point + '　高程 ' + height,
    value: '相對起點 ' + sign(r.z - rows[0].z) + ' m　最陡 ' + s.route.steep.toFixed(1) + '%',
    key: '紅線為最陡的 60 米',
  }
}
function locator(g, a, s, selected, labels, compact) {
  const { rows } = s,
    start = rows[0],
    end = rows.at(-1)
  const bounds = [Infinity, Infinity, -Infinity, -Infinity]
  for (const {
    p: [x, y],
  } of rows) {
    bounds[0] = Math.min(x, bounds[0])
    bounds[1] = Math.min(y, bounds[1])
    bounds[2] = Math.max(x, bounds[2])
    bounds[3] = Math.max(y, bounds[3])
  }
  const [x0, y0, x1, y1] = bounds,
    span = Math.max(500, (x1 - x0) * 1.32, (y1 - y0) * 1.92)
  const v = field({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, span })
  const key = [v.x, v.y, span].join(',')
  if (mini.get(a)?.key !== key) mini.set(a, { key, background: relief(a.m, v, 280) })
  const width = 204,
    height = width / 1.4,
    x = W - width - 22,
    y = 15
  const project = (r) => v.uv(r.p).map((u, i) => (i === 0 ? x + u * width : y + u * height))
  g.save()
  g.beginPath()
  g.roundRect(x, y, width, height, 13)
  g.clip()
  g.drawImage(mini.get(a).background, x, y, width, height)
  traceLine(g, rows.map(project), gold, 3.5)
  pin(g, project(start), labels.from, ink, 13)
  pin(g, project(end), labels.to, coral, 13)
  pin(g, project(selected), '', gold, 7)
  g.strokeStyle = '#17454856'
  g.lineWidth = 2
  g.strokeRect(x, y, width, height)
  g.restore()
  const safe = [
    [x + 25, y + 19],
    [x + width - 24, y + 19],
    [x + 25, y + height - 19],
    [x + width - 24, y + height - 19],
  ].find(([sx, sy]) =>
    [start, end, selected].every((r) => Math.hypot(project(r)[0] - sx, project(r)[1] - sy) > 34)
  )
  if (safe) label(g, 'N↑', safe[0], safe[1], compact ? 16 : 14, '#f9fffae8', ink)
}
function increment(range) {
  const unit = 10 ** Math.floor(Math.log10(range))
  return ([1, 2, 2.5, 5, 10].find((n) => n * unit >= range) || 10) * unit
}
export function drawSection(g, a, s, ratio, compact, practising = false) {
  const { rows, kind } = s,
    first = rows[0],
    end = rows.at(-1),
    k = explore(s, ratio),
    r = rows[k]
  const text = sectionReadout(s, k, practising)
  const bg = g.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#f6faf6')
  bg.addColorStop(0.3, '#f6faf6')
  bg.addColorStop(0.301, '#e4f2f4')
  bg.addColorStop(0.84, '#f8f6e9')
  bg.addColorStop(0.85, '#fbfcf9')
  g.fillStyle = bg
  g.fillRect(0, 0, W, H)
  const head = compact ? 30 : 27,
    sub = compact ? 25 : 21,
    size = compact ? 22 : 17
  stamp(g, text.name, 26, 38, head, 730, ink, 'left', 547)
  stamp(g, text.hint, 26, 85, sub, 560, '#395f60', 'left', 566)
  stamp(g, text.value, 26, 129, sub, 730, text.accent ? '#b03722' : '#006b59', 'left', 566)
  locator(g, a, s, r, text, compact)
  g.strokeStyle = '#bed7d6'
  g.lineWidth = 1.5
  g.beginPath()
  g.moveTo(0, 177)
  g.lineTo(W, 177)
  g.stroke()
  const sun = kind === 'sun',
    radio = kind === 'radio',
    tunnel = kind === 'tunnel',
    water = kind === 'water'
  let max = -Infinity,
    min = Infinity
  for (const p of rows) {
    max = Math.max(max, p.z, sun || p.line == null ? p.z : p.line)
    min = Math.min(min, p.z, tunnel ? p.line - 3 : p.z)
  }
  const run = end.d || 1,
    dy = increment(Math.max(10, max - min) / 4)
  const lo = Math.floor((min - 0.08 * dy) / dy) * dy,
    hi = Math.ceil((max + 0.2 * dy) / dy) * dy
  const x = (d) => left + ((right - left) * d) / run
  const y = (h) => bottom - ((h - lo) * (bottom - top)) / (hi - lo)
  if (end.d === 0) {
    stamp(g, '起點已在入水口，沒有可量度的路段。', W / 2, 331, head, 690, ink, 'center')
    stamp(g, '在地圖選上游樣點或按「最長水路」。', W / 2, 386, sub, 520, ink, 'center')
    return text
  }
  for (let z = lo; z <= hi + 0.001; z += dy) {
    let t = y(z)
    line(
      g,
      [
        [left, t],
        [right, t],
      ],
      '#81a4aa8e',
      1.35,
      [5, 5]
    )
    stamp(g, String(+z.toFixed(1)), left - 12, t, size, 590, '#325562', 'right')
  }
  stamp(g, 'm', left - 12, 188, compact ? 19 : 16, 650, '#325562', 'right')
  const pts = rows.map((p) => [x(p.d), y(p.z)])
  const ground = g.createLinearGradient(0, top, 0, bottom)
  ground.addColorStop(0, water ? '#3fa8ae' : '#409c7b')
  ground.addColorStop(1, water ? '#c0e6ec' : '#cee3bc')
  g.beginPath()
  g.moveTo(left, bottom)
  pts.forEach((p) => g.lineTo(...p))
  g.lineTo(right, bottom)
  g.closePath()
  g.fillStyle = ground
  g.fill()
  g.save()
  g.clip()
  for (let z = lo + dy; z <= hi; z += dy)
    line(
      g,
      [
        [left, y(z)],
        [right, y(z)],
      ],
      '#ffffff73',
      1.5
    )
  g.restore()
  line(g, pts, water ? '#006999' : '#145f46', 4.5)
  if (kind === 'trail') {
    const j = s.target,
      d = rows[j].d - 60
    const mark = rows.findIndex((row) => row.d >= d)
    const h =
      mark === 0
        ? rows[0].z
        : rows[mark - 1].z +
          ((rows[mark].z - rows[mark - 1].z) * (d - rows[mark - 1].d)) / (rows[mark].d - rows[mark - 1].d)
    line(g, [[x(d), y(h)], ...pts.slice(mark, j + 1)], '#d64828', 8)
  }
  if (radio || tunnel || sun) {
    g.save()
    g.beginPath()
    g.rect(left - 4, top - 12, right - left + 8, bottom - top + 16)
    g.clip()
    if (!sun || s.s.alt > 0) {
      const ray = [
        [left, y(first.line)],
        [right, y(end.line)],
      ]
      if (tunnel) {
        const width = (6 * (bottom - top)) / (hi - lo)
        line(g, ray, '#623b28', width + 3)
        line(g, ray, '#ffb246', Math.max(2, width))
      } else {
        line(g, ray, '#794526', 5, [10, 6])
        line(g, ray, '#ffb43b', 3, [10, 6])
      }
      for (let j = 1; j < rows.length; j++) {
        const a = rows[j - 1],
          b = rows[j]
        const low = tunnel ? a.cover : a.line - a.z,
          high = tunnel ? b.cover : b.line - b.z
        if (low >= 0 && high >= 0) continue
        const p = [x(a.d), y(a.line)],
          q = [x(b.d), y(b.line)]
        const t = low / (low - high)
        const cross = low * high <= 0 ? [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t] : p
        line(g, [low >= 0 ? cross : p, high >= 0 ? cross : q], '#cc392b', 5)
      }
    }
    g.restore()
    if (radio) {
      line(
        g,
        [
          [left, y(first.z)],
          [left, y(first.line)],
        ],
        ink,
        6
      )
      pin(g, [left, y(first.line)], '', gold, 6.2)
    }
  }
  line(
    g,
    [
      [left, top],
      [left, bottom],
      [right, bottom],
    ],
    '#486c71',
    1.8
  )
  const step = increment(run / 4)
  for (let d = step; d < run * (compact ? 0.78 : 0.83); d += step) {
    line(
      g,
      [
        [x(d), bottom],
        [x(d), bottom + 6],
      ],
      ink,
      1.5
    )
    stamp(g, n(d), x(d), bottom + 25, size, 600, '#31565e', 'center')
  }
  stamp(
    g,
    (radio ? '塔' : '') + (text.from === '塔' && radio ? '' : text.from) + ' · 0',
    left,
    bottom + 25,
    size,
    730,
    ink,
    'center'
  )
  stamp(g, n(end.d) + ' m  ' + text.to, right + 28, bottom + 25, size, 730, ink, 'right', 155)
  const mag = (((bottom - top) / (hi - lo)) * run) / (right - left)
  stamp(g, text.key, 24, H - 22, size, 650, '#385d59', 'left', 495)
  stamp(
    g,
    '垂直 × ' + (mag < 0.1 ? mag.toFixed(2) : mag.toFixed(1)),
    W - 23,
    H - 22,
    size,
    620,
    '#46635e',
    'right'
  )
  const px = x(r.d),
    py = y(r.z)
  line(
    g,
    [
      [px, top - 5],
      [px, bottom],
    ],
    '#12343de3',
    2,
    [6, 4]
  )
  if ((radio || tunnel || (sun && s.s.alt > 0)) && y(r.line) <= bottom && y(r.line) >= top - 5) {
    line(
      g,
      [
        [px, py],
        [px, y(r.line)],
      ],
      r.gap < 0 ? coral : '#143a42',
      3
    )
    pin(g, [px, y(r.line)], '', coral, 6)
  }
  pin(g, [px, py], '', gold, 8.5)
  return text
}
