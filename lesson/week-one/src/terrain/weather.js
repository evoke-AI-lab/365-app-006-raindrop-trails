import { labText } from '../../../text.js'
import { sunPrecision } from './criteria.js'
import { shift, D, calendar, sunAt, sunDay, sunWindow, shadow, dryAt, xy, storm, travel } from './engine.js'
import { atlas, pin, ring, canvas, traceLine, line, ink, gold, W, H } from './atlas.js'
import { b, row, note, small, metrics, range, names, formatTime as time, n, symbol } from './widgets.js'
import { union } from '../../../watershed/src/reservoir.js'
import { delta, id, native, land } from '../../../watershed/src/grid.js'
import { STEP } from '../../../watershed/src/elevation.js'
import { trace } from '../../../watershed/src/water.js'
function player({ sun = false, t, max, playing, quick, cal }) {
  const key = sun ? 'time' : 't',
    min = sun ? sunWindow.start : 0
  const title = sun ? '香港時間' : '經過時間'
  const action = playing ? '暫停' : t === max ? '重播' : sun ? '播放全日' : '播放流量'
  const unit = sun ? 'clock' : ' 分'
  const daylight = cal
    ? `--rise:${(100 * (cal.rise - min)) / (max - min)}%;--set:${(100 * (cal.set - min)) / (max - min)}%`
    : ''
  return `<div class="playback ${sun ? 'sunlight' : 'rainfall'}" style="${daylight}">
   <button class="start" data-a="start" aria-label="${action}" title="${action}">${symbol(playing ? 'Pause' : t === max ? 'RotateCcw' : 'Play', 19)}</button>
   <label class="scrub"><span>${title}</span><output data-for="${key}">${sun ? time(t) : t + unit}</output>
   <input type="range" aria-label="${title}" data-i="${key}" min="${min}" max="${max}" step="${sun ? 5 : 1}" value="${t}" data-unit="${unit}"></label>
   <div class="quick">${quick}</div>
   <div class="ticksTime" aria-hidden="true"><span>${sun ? time(min) : '0 分'}</span><span>${sun ? time((min + max) / 2) : Math.round(max / 2) + ' 分'}</span><span>${sun ? time(max) : max + ' 分'}</span></div>
 </div>`
}
function sunlightLayer(mask) {
  const { w, h, night, shade } = mask
  const c = canvas(w, h),
    g = c.getContext('2d'),
    image = g.createImageData(w, h)
  const p = image.data
  for (let i = 0; i < shade.length; i++) {
    const u = shade[i] / 255,
      k = i * 4
    p[k] = night ? 4 : 255 - 238 * u
    p[k + 1] = night ? 17 : 212 - 172 * u
    p[k + 2] = night ? 49 : 94 - 12 * u
    p[k + 3] = night ? 219 : 45 + 133 * u
  }
  g.putImageData(image, 0, 0)
  return c
}
// Direction from the observation point to the sun, in map coordinates.
function sunRay(g, q, az, size) {
  const u = Math.sin((az * Math.PI) / 180),
    v = -Math.cos((az * Math.PI) / 180)
  const available = Math.min(u > 0 ? (W - q[0]) / u : -q[0] / u, v > 0 ? (H - q[1]) / v : -q[1] / v)
  const len = Math.min(117 * size, available - 29 * size)
  if (len < 49 * size) return
  const end = [q[0] + u * len, q[1] + v * len]
  const poly = [q, end]
  line(g, poly, '#122f4366', 5)
  line(g, poly, '#ffdf73', 3, [7, 6])
  g.save()
  g.translate(...end)
  g.scale(size, size)
  g.shadowColor = '#143d40a1'
  g.shadowBlur = 7
  g.fillStyle = '#ffca47'
  g.strokeStyle = '#fffce5'
  g.lineWidth = 2
  g.beginPath()
  g.arc(0, 0, 11, 0, Math.PI * 2)
  g.fill()
  g.stroke()
  for (let i = 0; i < 10; i++) {
    g.rotate(Math.PI * 0.2)
    line(
      g,
      [
        [0, 16],
        [0, 21],
      ],
      '#ffe292',
      3
    )
  }
  g.restore()
}
function stamp(g, main, secondary, compact) {
  const s = compact ? 1.43 : 1
  g.save()
  g.translate(18, 18)
  g.scale(s, s)
  g.font = '720 19px system-ui,"PingFang HK"'
  const a = g.measureText(main).width
  g.font = '540 15px system-ui,"PingFang HK"'
  const b = g.measureText(secondary).width
  g.shadowColor = '#0f263552'
  g.shadowBlur = 7
  g.shadowOffsetY = 2
  g.fillStyle = '#0c2f3de8'
  g.beginPath()
  g.roundRect(0, 0, 49 + a + b, 40, 11)
  g.fill()
  g.shadowColor = 'transparent'
  g.fillStyle = '#f4fbfb'
  g.textBaseline = 'middle'
  g.textAlign = 'left'
  g.fillText(secondary, a + 36, 21)
  line(
    g,
    [
      [a + 24, 11],
      [a + 24, 29],
    ],
    '#b6c9c5aa',
    1
  )
  g.font = '720 19px system-ui,"PingFang HK"'
  g.fillStyle = '#ffdc7c'
  g.fillText(main, 13, 21)
  g.restore()
}
function dayStrip({ slots, sum }, i, t) {
  const colors = ['#112c46', '#52708d', '#f6bb41']
  const stops = []
  const { start, end, step } = sunWindow
  const percent = (minute) => ((minute - start) * 100) / (end - start)
  let a = start / step
  for (let j = a + 1; j <= end / step; j++)
    if (j === end / step || slots[j] !== slots[a]) {
      stops.push(colors[slots[a]] + ' ' + percent(a * step) + '% ' + percent(j * step) + '%')
      a = j
    }
  return `<div class="day"><b>${'AB'[i]}</b>
  <span style="background:linear-gradient(to right,${stops.join(',')});--now:${percent(t)}%"></span>
  <strong>${Math.floor(sum / 60)} 小時 ${String(sum % 60).padStart(2, '0')} 分</strong></div>`
}
export function sunshine(m, site) {
  const masks = new Map()

  const a = atlas(m, site),
    pos = a.pos
  let pts = [site.start, site.top],
    selected = 0,
    day = 355,
    invalidDate = false,
    t = 480,
    playing = false
  let seen = new Set(),
    daily = [],
    cache = '',
    info = ''
  function days() {
    const key = [day, ...pts.flat()].join(',')
    if (cache !== key) {
      seen.clear()
      daily = pts.map((p) => sunDay(m, p, day))
      cache = key
    }
  }
  const status = (p, at) => sunAt(m, p, day, at)
  // Keep the last valid calendar row for map rendering and explicit recovery.
  // A partially edited native date must never qualify or be exported.
  function selectDay(index) {
    invalidDate = !Number.isInteger(index) || !calendar[index]
    if (!invalidDate) day = index
    playing = false
  }
  return {
    a,
    date: () => invalidDate ? null : calendar[day],
    markers: () => pts.map((p, i) => [p, 'AB'[i], status(p, t).visible ? gold : ink]),
    evidence() {
      const from = pts[selected],
        s = status(from, t),
        origin = m.at(...from) + 1.6,
        slope = Math.tan(s.alt * D)
      const distances = Array.from({ length: 401 }, (_, j) => j * 15).filter(
        (d) => Math.abs(d - s.edge.distance) > 1e-7
      )
      distances.push(s.edge.distance)
      const rows = distances
        .sort((a, b) => a - b)
        .map((d) => {
          const p = shift(from, d, s.az),
            z = m.at(...p)
          return { d, p, z, line: origin + slope * d }
        })
        .filter((r) => Number.isFinite(r.z))
      const target = Math.max(
        0,
        rows.findIndex((r) => r.d === s.edge.distance)
      )
      return { kind: 'sun', from, selected, s, t, day, rows, target, inspector: '地形仰角最大處' }
    },
    goal: '在地圖放置 A 或 B，找出早上 8 時在山影內、下午 1 時有陽光的位置。',
    help: '拖動觀察點或時間線，看看山影怎樣移動。按 08:00 和 13:00，比較同一點的日照。',
    key: names([
      ['陽光', '#ffdf77'],
      ['山影', '#294263'],
      ['夜間', '#102337'],
    ]),
    handles: () => pts,
    move(p, k) {
      if (!dryAt(m, p)) {
        info = '請在陸地選點。'
        return
      }
      if (k != null) selected = k
      pts[selected] = p
      info = ''
    },
    act(k, v) {
      if (k === 'spot') selected = v
      if (k === 'day') selectDay(v)
      if (k === 'date') selectDay(calendar.findIndex((d) => d.date === v))
      if (k === 'restoreDate') selectDay(day)
      if (invalidDate) return
      if (k === 'time') {
        t = v
        playing = false
      }
      if (k === 'start') {
        playing = !playing
        if (t >= sunWindow.end) t = sunWindow.start
      }
    },
    stop() {
      playing = false
      invalidDate = false
      masks.clear()
    },
    clock: () => ({ value: t, playing }),
    tick() {
      if (!playing) return false
      t = Math.min(sunWindow.end, t + sunWindow.step)
      if (t === sunWindow.end) playing = false
      return true
    },
    interval: 260,
    controls: () => {
      const quick =
        b('time-480', '08:00', { on: t === 480, icon: 'Sunrise' }) +
        b('time-780', '13:00', { on: t === 780, icon: 'Sun' })
      const dates = [79, 171, 265, 355]
      const seasons = row(
        ...['春', '夏', '秋', '冬'].map((item, i) => b('day-' + dates[i], item, { on: day === dates[i] }))
      )
      return (
        player({ sun: true, t, max: sunWindow.end, playing, quick, cal: calendar[day] }) +
        `<div class="dates"><label class="select">${symbol('CalendarDays', 16)}<input data-i="date" aria-label="香港日期" title="香港日期" type="date" required min="2027-01-01" max="2027-12-31" value="${invalidDate ? '' : calendar[day].date}"></label>${seasons}</div>` +
        `<div class="dateIssue" hidden><span id="dateError" role="alert">${labText('labDateError', { date: calendar[day].date })}</span>
        <button data-a="restoreDate">${labText('labRestoreDate')}</button></div>` +
        '<div class="spots">' +
        row(
          b('spot-0', '放置 A', { on: !selected, icon: 'MapPin' }),
          b('spot-1', '放置 B', { on: !!selected, icon: 'MapPin' })
        ) +
        '</div>'
      )
    },
    result() {
      if (invalidDate) return { success: false, html: '' }
      days()
      const p = pts[selected],
        s = status(p, t),
        decimals = sunPrecision(s),
        cal = calendar[day]
      seen.add(selected * 2000 + t)
      const morning = seen.has(selected * 2000 + 480)
      const afternoon = seen.has(selected * 2000 + 780)
      const observed = morning && afternoon
      const early = status(p, 480),
        late = status(p, 780)
      const success = early.alt > 0 && !early.visible && late.visible && !info && observed
      const atHorizon = Math.min(Math.abs(t - cal.rise), Math.abs(t - cal.set)) <= 15
      const state = s.alt <= 0 ? (atHorizon ? labText('labSunLow') : '夜間') : s.visible ? '陽光直射' : '在山影內'
      const next = observed
        ? success
          ? '兩個時刻都符合。'
          : '試移到山谷另一側。'
        : morning
          ? '按 13:00 比較。'
          : afternoon
            ? '按 08:00 比較。'
            : '按時間鍵核對。'
      const sky = [
        ['Sunrise', '日出', cal.rise],
        ['SunMedium', '日中天', cal.noon],
        ['Sunset', '日落', cal.set],
      ]
      return {
        success,
        html:
          `<div class="reading"><h3>${'AB'[selected]} 點觀察</h3>
        <span class="condition ${s.visible ? 'lit' : ''}">${symbol(s.alt <= 0 ? 'Moon' : s.visible ? 'Sun' : 'Mountain', 15)}${state}</span></div>` +
          metrics(
            ['太陽高度角', s.alt.toFixed(decimals) + '°'],
            ['太陽方位', (Math.round(s.az) % 360) + '°'],
            ['地形仰角', s.edge.angle.toFixed(decimals) + '°']
          ) +
          note(
            info ||
              '08:00 ' +
                (early.visible ? '有陽光' : '有山影') +
                '，13:00 ' +
                (late.visible ? '有陽光' : '有山影') +
                '。' +
                next
          ) +
          `<div class="daylight">
          <div class="reading"><h3>日照時間</h3><small>${time(sunWindow.start)} 至 ${time(sunWindow.end)} · 每格 ${sunWindow.step} 分鐘</small></div>
          ${daily.map((d, i) => dayStrip(d, i, t)).join('')}
        </div>
        <p class="sunTimes" title="香港天文台日曆">${sky.map(([ic, label, n]) => '<span>' + symbol(ic, 16) + label + ' <b>' + time(n) + '</b></span>').join(' ')}</p>
        ${atHorizon ? '<small class="sunHorizon">' + labText('labSunHorizon') + '</small>' : ''}`,
      }
    },
    paint(g, sliding, compact, layer) {
      if (layer !== 'contours') {
        const detail = sliding ? 1 : playing ? 2 : 3
        const key = [day, t, detail].join(':')
        if (!masks.has(key)) {
          if (masks.size > 4) masks.delete(masks.keys().next().value)
          masks.set(
            key,
            sunlightLayer(shadow(m, a.v, day, t, detail === 1 ? 280 : 504, detail === 1 ? 200 : 360, detail))
          )
        }
        g.save()
        g.imageSmoothingEnabled = true
        g.drawImage(masks.get(key), 0, 0, W, H)
        g.restore()
      }
      if (layer === 'model') return
      a.names(g, pts, 4)
      const size = compact ? 1.22 : 1
      for (const i of [1 - selected, selected]) {
        const q = pos(pts[i]),
          s = status(pts[i], t)
        if (s.alt > 0 && layer !== 'contours' && i === selected) sunRay(g, q, s.az, size)
        if (i === selected) ring(g, q, 31 * size, gold)
        pin(g, q, 'AB'[i], s.visible ? gold : '#153456', 22 * size)
      }
    },
    hud(g, compact) {
      stamp(g, time(t), calendar[day].date.replaceAll('-', ' / '), compact)
    },
    limit:
      '香港天文台 2027 年日出、日中天、日落表。以北緯 22.3° 估算太陽方向，按 6 公里內地形估計直射日照，未計雲、樹木及樓宇。A、B 兩點逐格檢查山脊和格內的最大仰角。地圖用插值估計山影邊界，接近邊界時以選點讀數為準。日照時間按每十分鐘中點估算。' + labText('labSunHorizon'),
  }
}

// Choose two identifiable samples on opposite sides of a high point.
// Verify their endpoints using the original D8 model, not the ink on the map.
export function dividePair(m, tree, view) {
  let pair = null,
    rank = -Infinity
  const radius = Math.max(4, Math.round((view.w * 0.084) / STEP))
  const inside = (p) => view.uv(p).every((v) => v > 0.12 && v < 0.88)
  const stride = Math.max(1, Math.floor(tree.cells.length / 4500))
  for (let j = 0; j < tree.cells.length; j += stride) {
    const a = tree.cells[j],
      pa = xy(a)
    if (!inside(pa) || tree.count[tree.index(a)] > tree.cells.length * 0.5) continue
    let advance = a
    for (let k = 0; k < 6 && land(m.f[advance]); k++) advance += delta[m.f[advance] & 7]
    if (!land(m.f[advance])) continue
    for (const d of delta) {
      const u = a + d * radius,
        b = u + d * radius
      if (tree.index(b) >= 0 || !land(m.f[u]) || !land(m.f[b])) continue
      const pb = xy(b)
      if (!inside(pb)) continue
      const rise = m.z[u] - Math.max(m.z[a], m.z[b])
      const score = Math.min(rise, 130) - 0.018 * Math.abs(m.z[a] - m.z[b])
      if (score <= rank) continue
      let dry = true
      for (let k = a + d; k !== b; k += d)
        if (!land(m.f[k])) {
          dry = false
          break
        }
      if (!dry) continue
      rank = score
      pair = { a, b, u, rise }
    }
  }
  if (!pair) return null
  const { a, b, u } = pair
  const first = xy(a)[0] < xy(b)[0] || (xy(a)[0] === xy(b)[0] && xy(a)[1] > xy(b)[1])
  const points = (first ? [a, b] : [b, a]).map((i) => trace(m, i))
  return { points, correct: first ? 0 : 1, saddle: xy(u), ridge: m.z[u], rise: pair.rise }
}
export function rainstorm(m, index) {
  const catchment = union(m, index),
    { tree, roots, lake } = catchment
  const tl = xy(native(tree.l, tree.u)),
    br = xy(native(tree.r, tree.v))
  const site = {
    x: (tl[0] + br[0]) / 2,
    y: (tl[1] + br[1]) / 2,
    span: Math.max(720, 1.22 * (br[0] - tl[0]), 1.75 * (tl[1] - br[1])),
  }
  const a = atlas(m, site),
    pos = a.pos,
    travelled = travel(tree, m.f)
  let rate = 158.1,
    minutes = 60,
    c = 70,
    retain = 0,
    t = 5,
    playing = false,
    custom = false,
    before = null,
    after = null,
    info = ''
  const courses = []
  const flow = tree.count
  // Paint each 15 m square once into a catchment-sized bitmap. This keeps the
  // 75,614-cell Plover Cove animation responsive even on a phone.
  const arrival = Int32Array.from(travelled.metres, (v) => Math.floor(v / 60))
  const gridOffsets = new Uint32Array(tree.cells.length)
  for (let j = 0; j < tree.grid.length; j++) if (tree.grid[j]) gridOffsets[tree.grid[j] - 1] = 4 * j
  let overlay, ctx, bitmap

  for (const r of roots.slice(0, 15)) {
    if (flow[tree.index(r)] < 12) break
    let q = r,
      cells = [r]
    for (;;) {
      const next = delta.map((k) => q + k).filter((i) => tree.index(i) >= 0 && i + delta[m.f[i] & 7] === q)
      if (!next.length) break
      q = next.sort((x, y) => flow[tree.index(y)] - flow[tree.index(x)])[0]
      cells.push(q)
    }
    courses.push(cells.reverse().map((i) => pos(xy(i))))
  }
  const longest = trace(
    m,
    tree.cells[travelled.metres.reduce((best, d, i) => (d > travelled.metres[best] ? i : best), 0)]
  )
  let duo,
    probe = null,
    boundary = null,
    divide = false
  function edgePath() {
    if (boundary) return boundary
    const path = new Path2D(),
      px = (STEP * W) / a.v.w / 2
    // Only edges shared by two land cells are candidates for a divide.
    // The waterline of the reservoir itself is not a watershed.
    for (const cell of tree.cells) {
      const [x, y] = pos(xy(cell))
      for (let i = 0; i < 8; i += 2) {
        const j = cell + delta[i]
        if (tree.index(j) >= 0 || !land(m.f[j])) continue
        const dx = [1, 0, -1, 0][i / 2],
          dy = [0, 1, 0, -1][i / 2]
        path.moveTo(x + px * (dx - dy), y + px * (dy + dx))
        path.lineTo(x + px * (dx + dy), y + px * (dy - dx))
      }
    }
    return (boundary = path)
  }
  function compute() {
    before = storm(travelled.hist, rate, minutes, c / 100, 0)
    after = storm(travelled.hist, rate, minutes, c / 100, retain / 100)
    t = Math.min(t, before.bins.length - 1)
  }
  compute()
  function chart() {
    const w = 280,
      max = before.peak || 1
    const px = (i) => 46 + (w * i) / (after.bins.length - 1)
    const py = (v) => 83 - (72 * v) / max
    const pts = (series) => series.bins.map((v, i) => px(i).toFixed(1) + ',' + py(v).toFixed(1)).join(' ')
    const path = pts(after),
      diff = n(100 * (1 - after.peak / max))
    return `<div class="hydro">
      <div class="reading"><h3>流量峰值 <small>m³/s</small></h3><span class="reduction">${symbol('ArrowDown', 14)}降低 ${diff}%</span></div>
      <p class="flowkey"><span>原來 <b>${before.peak.toFixed(1)}</b></span> <span>截留後 <b>${after.peak.toFixed(1)}</b></span></p>
      <svg role="img" aria-label="流入水塘的估算流量，虛線為原來流量，實線為截留後流量。" viewBox="0 0 340 106">
        <defs><linearGradient id="flood" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#5cc5b7" stop-opacity=".59"/><stop offset="1" stop-color="#5cc5b7" stop-opacity=".12"/></linearGradient></defs>
        <g stroke="#bfcfc9" stroke-dasharray="2 3"><path d="M46 11H326 M46 47H326"/></g>
        <path d="M46 83H326" stroke="#a6bcb7"/>
        <g text-anchor="end" fill="#496762" font-size="11">
        <text x="40" y="15">${max < 10 ? max.toFixed(1) : n(max)}</text><text x="40" y="86">0</text>
        <text x="46" y="101" text-anchor="start">0</text><text x="326" y="101">${after.bins.length - 1} 分鐘</text></g>
        <polygon fill="url(#flood)" points="46,83 ${path} 326,83"/>
        <polyline fill="none" stroke="#006758" stroke-width="2.5" points="${path}"/>
        <polyline fill="none" stroke="#b5660d" stroke-width="2" stroke-dasharray="6 4" points="${pts(before)}"/>
        <path stroke="#0f4442" stroke-width="1.4" d="M${px(t)} 5V84"/>
        <circle cx="${px(t)}" cy="${py(after.bins[t])}" r="4.3" stroke="white" stroke-width="2" fill="#006857"/>
      </svg></div>`
  }
  return {
    a,
    pairStudy: () => (duo ??= dividePair(m, tree, a.v)),
    evidence() {
      const path = probe || longest,
        rows = path.cells.map((i, j) => ({ d: path.ds[j], z: m.z[i], p: xy(i) }))
      return {
        kind: 'water',
        rows,
        path,
        probe,
        lake,
        before,
        after,
        t,
        c,
        retain,
        rate,
        minutes,
        target: Math.floor(rows.length / 2),
        inspector: '水路中段',
      }
    },
    markers: () =>
      probe
        ? [
            [xy(probe.start), 'P', ink],
            [xy(probe.end), '入', '#036993'],
          ]
        : [],
    get divide() {
      return divide
    },
    goal: '用天文台的暴雨紀錄，以最少的截留量把流量峰值降低至少 25%。',
    help: '按集水區追蹤一格的水路。黃色表示該處的雨水正抵達水塘。',
    key: names([
      ['集水區', '#47e8e0'],
      ['正抵達的水源', '#ffe263'],
      ['選定水路', '#f9fafa'],
    ]),
    move(p) {
      const i = id(...p)
      if (tree.index(i) < 0) {
        info = '這一格沒有直接流入此水塘。可對照集水區界再選點。'
        probe = null
        return
      }
      probe = trace(m, i)
      info = '選定水路長 ' + n(probe.len) + ' 米，約 ' + Math.floor(probe.len / 60) + ' 分鐘後開始抵達。'
    },
    act(k, v) {
      if (k === 'divide') divide = !divide
      if (k === 'longest') {
        probe = longest
        info = '顯示模型中到這個水塘最長的水路，共 ' + n(probe.len) + ' 米。'
      }
      if (k === 'custom' || ['rate', 'minutes', 'coef'].includes(k)) custom = true
      if (k === 'event') {
        custom = false
        rate = 158.1
        minutes = 60
        c = 70
        t = 5
        playing = false
        probe = null
        info = ''
      }
      if (k === 'rate') rate = v
      if (k === 'minutes') minutes = v
      if (k === 'coef') c = v
      if (k === 'retain') retain = v
      if (k === 't') {
        t = v
        playing = false
      }
      if (k === 'start') {
        playing = !playing
        if (t >= after.bins.length - 1) t = 0
      }
      if (k === 'peak') {
        t = after.index
        playing = false
      }
      compute()
    },
    stop() {
      playing = false
    },
    clock: () => ({ value: t, playing }),
    points: () => (probe ? [xy(probe.start)] : []),
    tick() {
      if (!playing) return false
      t = Math.min(t + 2, after.bins.length - 1)
      if (t === after.bins.length - 1) playing = false
      return true
    },
    interval: 150,
    controls: () =>
      player({
        t,
        max: after.bins.length - 1,
        playing,
        quick: b('peak', '看峰值', { icon: 'ChartSpline' }),
      }) +
      range('retain', '截留徑流', retain, 0, 60, 5, '%') +
      '<div class="rainChoice">' +
      row(
        b('event', '天文台 158.1 mm', { on: !custom, icon: 'CloudRain' }),
        b('custom', '自訂雨勢', { on: custom, icon: 'SlidersHorizontal' })
      ) +
      '</div>' +
      '<div class="rainSettings" ' +
      (custom ? '' : 'hidden') +
      '>' +
      range('rate', '均勻雨強', rate, 5, 200, 0.1, ' mm/h') +
      range('minutes', '降雨時長', minutes, 15, 120, 15, ' 分') +
      range('coef', '徑流係數', c, 10, 100, 5, '%') +
      '</div>',
    result() {
      const sample = rate === 158.1 && minutes === 60 && c === 70
      return {
        success: sample && retain === 25 && after.peak <= before.peak * 0.75 + 1e-9,
        html:
          chart() +
          metrics(
            ['集水區面積', (after.area / 1e6).toFixed(2) + ' km²'],
            ['總徑流', n(after.runoff) + ' m³'],
            ['當刻流量', after.bins[t].toFixed(1) + ' m³/s']
          ) +
          note(
            info ||
              (!sample
                ? '自訂情境。按「天文台 158.1 mm」復原題目設定。'
                : retain > 25
                  ? '已減少超過四分之一。試把截留量逐步調低，找出剛好達標的最小值。'
                  : lake.name + '在第 ' + after.index + ' 分鐘首次達峰值，共截留 ' + n(after.held) + ' m³。')
          ) +
          small(
            (sample
              ? '2023 年 9 月 7 日，天文台總部於 23:00 至午夜錄得 158.1 毫米雨量。假設同樣的雨量均勻落在集水區，徑流係數為 70%。'
              : '第 ' + after.index + ' 分鐘首次達峰值，共截留 ' + n(after.held) + ' m³。') +
              (info && sample
                ? '峰值出現在第 ' + after.index + ' 分鐘，截留量為 ' + n(after.held) + ' m³。'
                : '')
          ),
      }
    },
    paint(g, sliding, compact, layer, study) {
      if (layer === 'contours') {
        if (divide) {
          const border = edgePath()
          g.save()
          g.lineJoin = 'round'
          g.strokeStyle = '#fffaf0'
          g.lineWidth = 5
          g.stroke(border)
          g.strokeStyle = '#b63734'
          g.lineWidth = 2.7
          g.stroke(border)
          g.restore()
        }
        for (const pts of courses) line(g, pts, '#187ab3', 2.6)
        if (probe && !study) {
          traceLine(
            g,
            probe.cells.map((i) => pos(xy(i))),
            gold,
            5
          )
          pin(g, pos(xy(probe.start)), 'P', ink)
        }
        return
      }
      // Relief and 3D share this layer. Keep the catchment hidden until the
      // learner answers correctly or opens the explanation.
      if (study && !study.state.shown) return
      const px = (STEP / a.v.w) * W
      const [x, y] = pos(tl)
      if (!overlay) {
        overlay = canvas(tree.width, tree.v - tree.u + 1)
        ctx = overlay.getContext('2d')
        bitmap = ctx.createImageData(overlay.width, overlay.height)
      }
      const data = bitmap.data
      for (let j = 0; j < arrival.length; j++) {
        const r = gridOffsets[j],
          active = t >= arrival[j] && t < arrival[j] + minutes
        data[r] = active ? 255 : 29
        data[r + 1] = active ? 227 : 219
        data[r + 2] = active ? 98 : 204
        data[r + 3] = active ? 173 : 146
      }
      ctx.putImageData(bitmap, 0, 0)
      g.save()
      g.imageSmoothingEnabled = true
      g.drawImage(overlay, x - px / 2, y - px / 2, overlay.width * px, overlay.height * px)
      g.restore()
      for (const pts of courses) {
        line(g, pts, '#064350dc', 5.8)
        line(g, pts, '#8feeff', 3)
        if (pts.length > 10) {
          const stop = Math.floor(t * 4) % pts.length
          line(g, pts.slice(Math.max(0, stop - 4), stop + 1), '#fffde8', 4)
        }
      }
      if (probe && !study) {
        traceLine(
          g,
          probe.cells.map((i) => pos(xy(i))),
          'white',
          5
        )
        if (layer !== 'model') pin(g, pos(xy(probe.start)), 'P', ink)
      }
      if (t < minutes && layer !== 'model') {
        g.strokeStyle = '#ffffff99'
        g.lineWidth = 1.8
        g.beginPath()
        for (let j = 0; j < rate * 0.8; j++) {
          const x = (j * 91.317 + 7 * t) % W,
            y = (j * 131.73 + 31 * t) % H
          g.moveTo(x, y)
          g.lineTo(x - 4, y + 13)
        }
        g.stroke()
      }
    },
    hud(g, compact) {
      stamp(g, t + ' 分鐘', t < minutes ? '降雨中' : '雨已停', compact)
    },
    limit:
      '根據地形逐格計算流向，假設水以每秒 1 米傳送，按分鐘加總各入水口。截留部分在模擬期內不釋出。未計渠網、人工引水、土壤飽和及水位。這是課堂情境，不能預測水浸或實際水塘流量。',
  }
}
