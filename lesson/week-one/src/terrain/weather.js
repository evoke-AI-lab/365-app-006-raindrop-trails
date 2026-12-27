import { calendar, sunAt, sunDay, shadow, dryAt, xy, storm, travel } from './engine.js'
import { atlas, pin, ring, canvas, traceLine, label, arrow, ink, gold, tint, W, H } from './atlas.js'
import { b, row, note, small, metrics, range, names, formatTime as time, n } from './widgets.js'
import { union } from '../../../watershed/src/reservoir.js'
import { delta, id, native } from '../../../watershed/src/grid.js'
import { STEP } from '../../../watershed/src/elevation.js'
import { trace } from '../../../watershed/src/water.js'
export function sunshine(m, site) {
  const a = atlas(m, site),
    pos = a.pos
  let pts = [site.start, site.top],
    selected = 0,
    day = 355,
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
  return {
    a,
    goal: '找一個早上 8 時在山影內、下午 1 時有直射陽光的位置。選定 A 或 B 後，分別看這兩個時刻。',
    help: '按地圖放置 A 或 B，拖時間線觀察山影。換季後，比較兩點整天可見太陽的時間。',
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
      if (k === 'day') day = v
      if (k === 'date') {
        const i = calendar.findIndex((d) => d.date === v)
        if (i >= 0) day = i
      }
      if (k === 'time') {
        t = v
        playing = false
      }
      if (k === 'start') {
        playing = !playing
        if (t >= 1140) t = 330
      }
    },
    stop() {
      playing = false
    },
    clock: () => ({ value: t, playing }),
    tick() {
      if (!playing) return false
      t = Math.min(1140, t + 10)
      if (t === 1140) playing = false
      return true
    },
    interval: 260,
    controls: () =>
      row(b('spot-0', '放置 A', { on: !selected }), b('spot-1', '放置 B', { on: !!selected })) +
      '<label class="select">香港日期<input data-i="date" aria-label="香港日期" type="date" min="2027-01-01" max="2027-12-31" value="' +
      calendar[day].date +
      '"></label>' +
      row(
        ...['春', '夏', '秋', '冬'].map((t, i) =>
          b('day-' + [79, 171, 265, 355][i], t, { on: day === [79, 171, 265, 355][i] }),
        ),
      ) +
      range('time', '香港時間', t, 330, 1140, 5, 'clock') +
      row(
        b('time-480', '08:00'),
        b('time-780', '13:00'),
        b('start', playing ? '暫停' : '播放全日', { hot: true }),
      ),
    result() {
      days()
      const p = pts[selected],
        s = status(p, t),
        cal = calendar[day]
      seen.add(selected * 2000 + t)
      const observed = seen.has(selected * 2000 + 480) && seen.has(selected * 2000 + 780)
      const early = status(p, 480),
        late = status(p, 780)
      const bar = daily
        .map(
          ({ slots, sum }, i) =>
            '<div class="day"><b>' +
            'AB'[i] +
            '</b><span>' +
            slots
              .slice(30, 120)
              .map((j) => '<i style="background:' + ['#122f46', '#54718e', '#f7bf4d'][j] + '"></i>')
              .join('') +
            '</span><strong>' +
            Math.floor(sum / 60) +
            ' 小時 ' +
            (sum % 60) +
            ' 分</strong></div>',
        )
        .join('')
      return {
        success: early.alt > 0 && !early.visible && late.visible && !info && observed,
        html:
          metrics(
            [s.alt <= 0 ? '太陽未升或已落' : s.visible ? '陽光直射' : '山影內', s.alt.toFixed(1) + '°'],
            ['太陽方位', s.az.toFixed(0) + '°'],
            ['地形仰角', s.edge.angle.toFixed(1) + '°'],
          ) +
          note(
            info ||
              'AB'[selected] +
                ' 點　08:00 ' +
                (early.visible ? '有陽光' : '在陰影內') +
                '，13:00 ' +
                (late.visible ? '有陽光' : '在陰影內') +
                '。' +
                (observed ? '兩個時刻已比較。' : '請按兩個時間鍵核對。'),
          ) +
          bar +
          small(
            '05:00 至 20:00，每格 10 分鐘。天文台日出 ' +
              time(cal.rise) +
              '，日中天 ' +
              time(cal.noon) +
              '，日落 ' +
              time(cal.set) +
              '。',
          ),
      }
    },
    paint(g) {
      const mask = shadow(m, a.v, day, t)
      tint(
        g,
        mask.w,
        mask.h,
        (i) =>
          [
            [255, 221, 112, 50],
            [17, 32, 79, 170],
            [6, 16, 46, 215],
          ][mask.result[i]],
      )
      a.names(g, pts, 4)
      pts.forEach((p, i) => {
        const q = pos(p),
          s = status(p, t)
        if (s.alt > 0 && i === selected) arrow(g, q, s.az, 92)
        if (i === selected) ring(g, q, 31, gold)
        pin(g, q, 'AB'[i], s.visible ? gold : ink, 22)
      })
      label(g, calendar[day].date + '　' + time(t), 148, 38, 20)
    },
    limit:
      '香港天文台 2027 年日出、日中天、日落表。以北緯 22.3° 估算太陽方向，按 6 公里內地形估計直射日照，未計雲、樹木及樓宇。色塊沿光線每 30 米取樣，兩個觀察點每 15 米取樣。',
  }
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
  let probe = null
  function compute() {
    before = storm(travelled.hist, rate, minutes, c / 100, 0)
    after = storm(travelled.hist, rate, minutes, c / 100, retain / 100)
    t = Math.min(t, before.bins.length - 1)
  }
  compute()
  function chart() {
    const w = 318,
      scale = 78 / Math.max(before.peak, 1)
    const path = (s) =>
      s.bins.map((v, i) => [10 + (w * i) / (s.bins.length - 1), 90 - v * scale].join(',')).join(' ')
    const x = 10 + (w * t) / (after.bins.length - 1)
    return (
      '<svg role="img" aria-label="估算流量，金色為未截留，藍綠色為截留後" viewBox="0 0 340 118"><path d="M10 90 H328" stroke="#acc1bb"/>' +
      '<polyline fill="none" stroke="#cb8628" stroke-width="4" points="' +
      path(before) +
      '"/><polyline fill="none" stroke="#007667" stroke-width="2.5" points="' +
      path(after) +
      '"/><path stroke="#ba411f" stroke-width="2" d="M' +
      x +
      ' 7 V91"/>' +
      '<g fill="#315351" font-size="13"><text x="10" y="109">0</text><text x="328" y="109" text-anchor="end">' +
      (after.bins.length - 1) +
      ' 分鐘</text></g></svg>'
    )
  }
  return {
    a,
    goal: '用天文台的一小時雨量作假設，在不改變雨量及徑流係數的情況下，把峰值減少至少四分之一，截留量盡量少。',
    help: '按青色或黃色範圍追蹤一格的水路。黃色表示該處的徑流正抵達水塘。調整截留比例，再播放推算流量。',
    key: names([
      ['集水區', '#47e8e0'],
      ['該分鐘有水抵達的來源', '#ffe263'],
      ['選定水路', '#f9fafa'],
    ]),
    move(p) {
      const i = id(...p)
      if (tree.index(i) < 0) {
        info = '這一格沒有直接流入此水塘。請按青色或黃色範圍。'
        probe = null
        return
      }
      probe = trace(m, i)
      info = '選定水路長 ' + n(probe.len) + ' 米，約 ' + Math.floor(probe.len / 60) + ' 分鐘後開始抵達。'
    },
    act(k, v) {
      if (k === 'event') {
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
      row(
        b('event', '天文台 2023 年 9 月 7 日 · 158.1 mm', {
          on: rate === 158.1 && minutes === 60 && c === 70,
        }),
      ) +
      range('rate', '均勻雨強', rate, 5, 200, 0.1, ' mm/h') +
      range('minutes', '降雨時長', minutes, 15, 120, 15, ' 分') +
      range('coef', '徑流係數', c, 10, 100, 5, '%') +
      range('retain', '截留徑流', retain, 0, 60, 5, '%') +
      range('t', '經過時間', t, 0, after.bins.length - 1, 1, ' 分') +
      row(b('start', playing ? '暫停' : '播放', { hot: true }), b('peak', '看峰值')),
    result() {
      const sample = rate === 158.1 && minutes === 60 && c === 70
      return {
        success: sample && after.peak <= before.peak * 0.75 + 1e-9,
        html:
          metrics(
            ['面積', (after.area / 1e6).toFixed(2) + ' km²'],
            ['總徑流', n(after.runoff) + ' m³'],
            ['當刻流量', after.bins[t].toFixed(1) + ' m³/s'],
          ) +
          note(
            info ||
              (!sample
                ? '自訂情境。按天文台雨量鍵復原題目設定。'
                : '天文台總部 23:00 至午夜錄得 158.1 毫米。這裏把同等雨量均勻套用至' +
                  lake.name +
                  '的模型集水區。'),
          ) +
          chart() +
          small(
            '峰值（m³/s）　原來 ' +
              before.peak.toFixed(1) +
              '　截留後 ' +
              after.peak.toFixed(1) +
              '，降低 ' +
              n(100 * (1 - after.peak / before.peak)) +
              '%。截留 ' +
              n(after.held) +
              ' m³，首個峰值在第 ' +
              after.index +
              ' 分鐘。',
          ),
      }
    },
    paint(g) {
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
      g.imageSmoothingEnabled = false
      g.drawImage(overlay, x - px / 2, y - px / 2, overlay.width * px, overlay.height * px)
      g.restore()
      for (const pts of courses) traceLine(g, pts, '#65effb', 3)
      if (probe) {
        traceLine(
          g,
          probe.cells.map((i) => pos(xy(i))),
          'white',
          5,
        )
        pin(g, pos(xy(probe.start)), 'P', ink)
      }
      if (t < minutes) {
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
      label(g, (t < minutes ? '降雨中' : '雨已停') + ' · ' + t + ' 分鐘', 125, 40)
    },
    limit:
      '根據地形逐格計算流向，假設水以每秒 1 米傳送，按分鐘加總各入水口。截留部分在模擬期內不釋出。未計渠網、人工引水、土壤飽和及水位。這是課堂情境，不能預測水浸或實際水塘流量。',
  }
}
