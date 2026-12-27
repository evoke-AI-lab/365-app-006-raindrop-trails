// These views share the live storm and camera settings. Practice can scrub
// either diagram without overwriting the experiment it was opened from.
import { W, H, line, ink, gold, label, pin, panorama } from './atlas.js'
import { clamp, bearing, skyline } from './engine.js'
const amber = '#ab5d16',
  teal = '#006860',
  muted = '#39645e',
  blue = '#267795'
const val = (v) => (v === 0 ? '0' : v >= 1 ? v.toFixed(1) : +v.toPrecision(2) + '')
const deg = (v) => String((Math.round(v) + 360) % 360).padStart(3, '0') + '°'
const left = 102,
  right = 788
const backdrop = '#f6faf8'
function text(g, t, x, y, size, weight = 590, color = ink, align = 'left', max = W) {
  g.fillStyle = color
  g.font = weight + ' ' + size + 'px system-ui,"PingFang HK",sans-serif'
  g.textBaseline = 'middle'
  g.textAlign = align
  g.fillText(t, x, y, max)
}
export function comparison(s, study) {
  // A user who hasn't changed the zero-retention setting can still
  // investigate the 25% classroom scenario, clearly labelled in the chart.
  const retain = study ? s.retain || 25 : s.retain
  return { retain, scale: 1 - retain / 100, peak: s.before.peak * (1 - retain / 100), peakAt: s.before.index }
}
export function instrument(tool, view) {
  const s = tool.evidence()
  if (s.kind === 'water') {
    const { retain, scale, peak, peakAt } = comparison(s, view.study)
    const max = s.before.bins.length - 1,
      t = clamp(view.study ? (view.scrub ?? peakAt) : s.t, 0, max)
    const rate = s.before.bins[t]
    return {
      t,
      max,
      home: peakAt,
      caption: '首次達峰',
      axis: '流入水塘的流量曲線。按圖或用左右鍵選分鐘。',
      read: '第 ' + t + ' 分鐘　原來 ' + val(rate) + '　截留後 ' + val(rate * scale) + ' m³/s',
      note: '截留 ' + retain + '%　峰值 ' + val(s.before.peak) + ' → ' + val(peak) + ' m³/s',
      retain,
      scale,
      s,
    }
  }
  const t = view.study ? (view.scrub ?? s.az) : s.az
  return {
    t,
    max: 359,
    home: Math.round(bearing(s.cams[s.selected], s.top)) % 360,
    caption: '朝主峰',
    axis: '環視山線。按環視圖或用左右鍵改變鏡頭方位。',
    read: '機位 ' + 'ABCD'[s.selected] + '　鏡頭 ' + deg(t) + '　視角 ' + s.fov + '°',
    note: '山線取自地形模型，深色為近景。',
    s,
  }
}
export const readAt = (info, q, drag) => {
  if (info.s.kind === 'water') return Math.round(clamp((q[0] - left) / (right - left), 0, 1) * info.max)
  if (drag.q[1] > 423) return Math.min(359, Math.round(clamp(q[0] / W, 0, 1) * 360))
  return (Math.round(drag.value + ((drag.q[0] - q[0]) * info.s.fov) / W) + 720) % 360
}
function flow(g, data, small) {
  const { max, scale, retain, t, s, home } = data,
    { before, minutes, rate } = s
  const font = small ? 24 : 19,
    sub = small ? 23 : 17
  g.fillStyle = backdrop
  g.fillRect(0, 0, W, H)
  text(g, s.lake.name + '　入流過程線', 28, 38, small ? 31 : 28, 730, ink, 'left', 525)
  text(g, '徑流係數 ' + (s.c / 100).toFixed(2), W - 28, 39, font, 620, muted, 'right')
  text(g, data.read, 28, 86, font + 3, 670, teal, 'left', W - 56)
  const x = (i) => left + ((right - left) * i) / max
  // A constant-intensity design storm is shown for its actual duration.
  const tick = Math.max(1, Math.ceil(max / 100)) * 10
  g.fillStyle = '#e4f0f3'
  g.fillRect(left, 128, right - left, 66)
  const stop = x(minutes)
  g.fillStyle = '#217f9f'
  g.fillRect(left, 128, stop - left, 66)
  for (let k = 5; k < minutes; k += 5)
    line(
      g,
      [
        [x(k), 128],
        [x(k), 194],
      ],
      '#f0f8ff99',
      1.25,
    )
  text(g, '降雨', left - 16, 159, font, 640, blue, 'right')
  const at = stop - left > 364
  text(
    g,
    rate + ' mm/h · ' + minutes + ' 分鐘',
    at ? left + 13 : stop + 14,
    161,
    font,
    650,
    at ? 'white' : '#174a60',
    'left',
    at ? stop - left - 24 : right - stop - 21,
  )
  const hi = before.peak || 1,
    top = 248,
    bottom = 487
  const y = (v) => bottom - ((bottom - top) * v) / (hi * 1.08)
  const pts = before.bins.map((v, i) => [x(i), y(v * scale)])
  g.fillStyle = '#e6f2ec'
  g.fillRect(left, top, right - left, bottom - top)
  const wet = g.createLinearGradient(0, top, 0, bottom)
  wet.addColorStop(0, '#1b987ba9')
  wet.addColorStop(1, '#93d4bd22')
  g.fillStyle = wet
  g.beginPath()
  g.moveTo(left, bottom)
  for (const p of pts) g.lineTo(...p)
  g.lineTo(right, bottom)
  g.closePath()
  g.fill()
  text(g, 'm³/s', left - 16, 224, sub, 650, muted, 'right')
  for (let j = 0; j <= 4; j++) {
    const z = (hi * j) / 4
    line(
      g,
      [
        [left, y(z)],
        [right, y(z)],
      ],
      j ? '#8eb3a6' : '#467672',
      j ? 1.2 : 1.8,
      [6, 5],
    )
    text(g, val(z), left - 15, y(z), sub, 610, muted, 'right', 75)
  }
  let lastX = -100
  for (let i = 0; i <= max; i += tick) {
    if (x(i) - lastX < 74 || right - x(i) < 90) continue
    lastX = x(i)
    line(
      g,
      [
        [lastX, bottom],
        [lastX, bottom + 8],
      ],
      ink,
      2,
    )
    text(g, String(i), lastX, bottom + 26, sub, 580, muted, 'center')
  }
  text(g, max + ' 分鐘', right + 27, bottom + 26, sub, 620, muted, 'right')
  line(
    g,
    [
      [stop, 194],
      [stop, bottom],
    ],
    '#267795bc',
    1.8,
    [5, 5],
  )
  text(g, '雨停', clamp(stop, left + 20, right - 22), 219, sub, 670, blue, 'center')
  line(g, pts, teal, 6)
  line(
    g,
    before.bins.map((v, i) => [x(i), y(v)]),
    amber,
    3.4,
    [9, 8],
  )
  line(
    g,
    [
      [x(t), 124],
      [x(t), bottom],
    ],
    '#154340',
    2.4,
    [6, 5],
  )
  pin(g, [x(t), y(before.bins[t])], '', amber, 7)
  pin(g, pts[t], '', teal, 8)
  if (home !== t) pin(g, pts[home], '', gold, 6)
  text(g, data.note, 27, 556, font, 710, ink, 'left', 535)
  text(g, '第 ' + home + ' 分鐘首次達峰', W - 28, 556, sub, 640, muted, 'right', 246)
  text(
    g,
    retain ? '假設截留部分在模擬期內不再流入水塘。' : '調高截留比例，比較同一場雨下的兩條曲線。',
    27,
    585,
    small ? 20 : 16,
    520,
    muted,
  )
}
const ringCache = new WeakMap()
function horizon(g, tool, info, small) {
  const { s, t } = info,
    p = s.cams[s.selected],
    m = tool.a.m
  // The orientation strip is an actual 360-degree sampling at this camera.
  let ring = ringCache.get(p)
  if (!ring) {
    ring = skyline(m, p, 180, 360, 720)
    ringCache.set(p, ring)
  }
  const guess = t === s.az ? s.guess : skyline(m, p, t, s.fov)
  const sub = small ? 23 : 18
  g.fillStyle = backdrop
  g.fillRect(0, 0, W, H)
  panorama(g, s.goal, 0, 0, W, 178)
  panorama(g, guess, 0, 183, W, 193, s.show ? s.goal : null, s.goal)
  label(g, '題圖 ' + s.level, 79, 36, small ? 25 : 20)
  label(g, '機位 ' + 'ABCD'[s.selected], 83, 214, small ? 25 : 20)
  const textY = 402
  text(g, info.read, 22, textY, sub + 3, 690, ink, 'left', 502)
  text(g, '按下方山線轉向', W - 23, textY, sub, 570, muted, 'right')
  panorama(g, ring, 0, 429, W, 121)
  // Shade the visible sector, taking care at the 360 / 000 seam.
  const px = (a) => (a * W) / 360
  g.save()
  g.beginPath()
  g.rect(0, 429, W, 121)
  g.clip()
  for (const origin of [t - 360, t, t + 360]) {
    const x = px(origin),
      half = px(s.fov / 2)
    g.fillStyle = '#fff4a151'
    g.fillRect(x - half, 429, half * 2, 121)
    g.strokeStyle = '#fddd74'
    g.lineWidth = 3
    g.strokeRect(x - half, 430, half * 2, 119)
    line(
      g,
      [
        [x, 429],
        [x, 550],
      ],
      gold,
      3.2,
    )
  }
  g.restore()
  for (let a = 0; a <= 360; a += 15) {
    line(
      g,
      [
        [px(a), 550],
        [px(a), a % 90 === 0 ? 533 : 542],
      ],
      '#fff',
      a % 90 === 0 ? 2.8 : 1.4,
    )
    if (a % 90 === 0)
      text(
        g,
        ['北 000°', '東 090°', '南 180°', '西 270°', '北'][a / 90],
        clamp(px(a), 17, W - 17),
        574,
        sub,
        700,
        muted,
        a === 0 ? 'left' : a === 360 ? 'right' : 'center',
      )
  }
}
export function paintInstrument(g, tool, view, small) {
  const info = instrument(tool, view)
  if (view.lens === 'flow') flow(g, info, small)
  else horizon(g, tool, info, small)
  return info
}
