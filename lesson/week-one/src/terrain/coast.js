import old0 from '../../../week-three/data/harbour/1892.webp'
import old1 from '../../../week-three/data/harbour/1947.webp'
import old2 from '../../../week-three/data/harbour/1963.webp'
import old3 from '../../../week-three/data/harbour/1970.webp'
import pack from '../../../week-three/data/district.deflate'
import { sites, geo } from '../../../week-three/src/harbour/model.js'
import { unzlibSync, strFromU8 } from 'fflate'
import { field, dist, clamp } from './engine.js'
import { canvas, relief, traceLine, label, pin, W, H, ink, coral, gold } from './atlas.js'
import { b, row, note, small, metrics, range, select, seg, names, lengthLabel } from './widgets.js'
import { shoreTasks, shoreScore, shoreYears } from './shore.js'
const frames = [...geo, { west: 834840, north: 820240, spanX: 3360, spanY: 3360 }],
  years = shoreYears
const urls = [old0, old1, old2, old3],
  ready = [],
  imgs = []
function modern(m) {
  const data = JSON.parse(strFromU8(unzlibSync(Uint8Array.from(atob(pack), (ch) => ch.charCodeAt(0)))))
  const node = canvas(2100, 2100),
    g = node.getContext('2d')
  const model = field({ x: 836520, y: 818560, span: 4704 })
  g.drawImage(relief(m, model, 2100), 300, 0, 1500, 1500, 0, 0, 2100, 2100)
  g.scale(2100 / 3360, 2100 / 3360)
  for (const [height, ...arr] of data.p) {
    g.beginPath()
    g.moveTo(arr[0], arr[1])
    for (let j = 2; j < arr.length; j += 2) g.lineTo(arr[j], arr[j + 1])
    g.closePath()
    g.fillStyle = height > 70 ? '#b57243' : '#ffeed2'
    g.strokeStyle = '#887452'
    g.lineWidth = 0.8
    g.fill()
    g.stroke()
  }
  return node
}
function get(i, m, repaint) {
  if (imgs[i]) return imgs[i]
  if (i === 4) {
    imgs[i] = modern(m)
    return imgs[i]
  }
  if (!ready[i]) {
    const img = new Image()
    img.onload = () => {
      imgs[i] = img
      repaint()
    }
    img.onerror = () => {
      ready[i] = 'error'
      repaint()
    }
    ready[i] = 'loading'
    img.src = urls[i]
  }
  return null
}
export const coastNames = sites.map((s) => s.name[0])
export function coastCover(g, m) {
  const [x, y] = sites[0].at
  const v = field({ x: x - 210, y: y - 140, span: 2630 }),
    frame = frames[1],
    img = new Image()
  const w = g.canvas.width,
    h = g.canvas.height,
    s = w / v.w
  const offset = (h - w / 1.4) * 0.5
  g.drawImage(relief(m, v, w), 0, offset)
  // Use the same georeferencing as the split-screen exercise, clipped for the card.
  const now = frames[4],
    [bx, by] = v.uv([now.west, now.north])
  const data = JSON.parse(strFromU8(unzlibSync(Uint8Array.from(atob(pack), (ch) => ch.charCodeAt(0)))))
  g.save()
  g.translate(bx * w, (by * w) / 1.4 + offset)
  g.scale(s, s)
  for (const [height, ...points] of data.p) {
    g.fillStyle = height > 70 ? '#bc7943' : '#fff2c8'
    g.strokeStyle = '#7c6e4a'
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(points[0], points[1])
    for (let i = 2; i < points.length; i += 2) g.lineTo(points[i], points[i + 1])
    g.closePath()
    g.fill()
    g.stroke()
  }
  g.restore()
  img.onload = () => {
    const [u, t] = v.uv([frame.west, frame.north])
    g.save()
    g.beginPath()
    g.rect(0, 0, w / 2, h)
    g.clip()
    g.drawImage(img, u * w, (t * w) / 1.4 + offset, frame.spanX * s, frame.spanY * s)
    g.restore()
    traceLine(
      g,
      [
        [w / 2, 0],
        [w / 2, h],
      ],
      'white',
      4
    )
    pin(g, [w / 2, h / 2], '↔', ink, 26)
  }
  img.src = old1
}
export function coast(m, idx, repaint) {
  const current = sites[idx],
    task = shoreTasks[idx],
    kinds = task.kinds
  let left = task.indices[0],
    right = 4,
    split = 50,
    span = 1500,
    point = current.at.slice(),
    mode = 0,
    marks = [],
    book = {},
    checked = false,
    lens = 'relief'
  let a, exerciseSettings
  function focus(p) {
    const x = clamp(p[0], 834840 + span / 2, 838200 - span / 2)
    const y = clamp(p[1], 816880 + span / 2.8, 820240 - span / 2.8)
    const v = field({ x, y, span })
    a = {
      v,
      pos: (q) => v.uv(q).map((k, i) => k * (i ? H : W)),
      base(g) {
        g.fillStyle = '#f6edda'
        g.fillRect(0, 0, W, H)
      },
    }
  }
  focus(point)
  function draw(g, i, l, r) {
    g.save()
    g.beginPath()
    g.rect(l, 0, r - l, H)
    g.clip()
    const f = frames[i],
      img = get(i, m, repaint)
    const [x, y] = a.pos([f.west, f.north])
    if (img) g.drawImage(img, x, y, (W * f.spanX) / span, (W * f.spanY) / span)
    else label(g, ready[i] === 'error' ? '圖幅暫時無法開啟' : '正在開啟圖幅…', (l + r) / 2, H / 2, 20)
    g.restore()
  }
  const guide = '對照' + task.label + ' 年。切換左圖，判讀紅圈附近的地圖標記。'
  return {
    get a() {
      return a
    },
    goal: guide,
    evidence: () => ({
      kind: 'historic',
      left: years[left],
      right: years[right],
      marks,
      point,
      book: { ...book },
      site: current,
      idx,
    }),
    paperPair(g) {
      // Keep both crops centred on the pin and use the full 945 m width
      // for place names that would be split by a side-by-side comparison.
      const saved = { span, lens, a, marks }
      try {
        span = 945
        marks = []
        focus(point)
        for (const i of [0, 1]) {
          const y = (i * H) / 2
          g.save()
          g.beginPath()
          g.rect(0, y, W, H / 2)
          g.clip()
          g.translate(0, y - H / 4)
          lens = i ? 'right' : 'left'
          this.paint(g, false, false)
          g.restore()
          label(g, years[i ? right : left], 77, y + 39, 22)
        }
        traceLine(
          g,
          [
            [0, H / 2],
            [W, H / 2],
          ],
          'white',
          4
        )
      } finally {
        ;({ span, lens, a, marks } = saved)
      }
    },
    practicePair(on) {
      if (on) {
        exerciseSettings = { left, right, mode, span, a, marks, split }
        marks = []
        if (idx === 0 && left === 1 && right === 4) right = 2
        mode = 2
        focus(point)
      } else if (exerciseSettings) {
        ;({ left, right, mode, span, a, marks, split } = exerciseSettings)
        exerciseSettings = null
      }
    },
    setLens(name) {
      lens = name
    },
    get pair() {
      return lens === 'pair'
    },
    localX(x) {
      return lens === 'pair' ? x + (x < W / 2 ? W / 4 : -W / 4) : x
    },
    help: '拖動分界線比較兩圖。「量距」可選兩點，「移圖」可拖動地圖。以左圖年份記錄判讀。',
    key: names([
      ['固定觀察點', coral],
      ['手動量距', gold],
    ]),
    coast: true,
    ready: () => (lens === 'right' || imgs[left]) && (lens === 'left' || imgs[right]),
    points: () => [point, ...marks],
    handles: () => (mode === 0 && lens === 'relief' ? [a.v.at(split / 100, 0.5)] : []),
    canPan: () => mode === 2 || (mode === 0 && lens !== 'relief'),
    pan(from, to) {
      focus([a.v.x + from[0] - to[0], a.v.y + from[1] - to[1]])
    },
    move(p, k) {
      if (k != null) {
        split = clamp(Math.round(a.v.uv(p)[0] * 100), 0, 100)
        return
      }
      if (mode === 1) {
        if (marks.length === 2) marks = []
        marks.push(p)
      } else if (mode === 2 || lens !== 'relief') focus(p)
      else split = clamp(Math.round(a.v.uv(p)[0] * 100), 0, 100)
    },
    act(k, v) {
      if (k === 'left') {
        left = v
        if (right === v) right = 4
        split = 76
      }
      if (k === 'right') {
        right = v
        if (left === v) left = (v + 1) % 4
      }
      if (k === 'split') split = v
      if (k === 'zoom') {
        span = [3300, 2200, 1500, 850, 460][v]
        focus(point)
      }
      if (k === 'mode') mode = v
      if (k === 'center') {
        focus(point)
        marks = []
        split = 50
      }
      if (k === 'read') {
        book[left] = v
        checked = false
      }
      if (k === 'check') checked = true
    },
    controls: () =>
      '<div class="pairs">' +
      select('left', '左圖 · 取證', left, years.slice(0, 4)) +
      select('right', '右圖 · 比較', right, years) +
      '</div>' +
      (lens === 'relief'
        ? range('split', '左圖佔比', split, 0, 100, 1, '%')
        : small(
            lens === 'pair'
              ? '兩邊比例相同，移圖或量距會同步顯示。'
              : lens === 'right'
                ? '正在查看比較圖。轉回左圖才可記錄判讀。'
                : '全幅顯示左圖，可移到紅圈判讀。'
          )) +
      seg('zoom', ['全幅', '街區', '近看', '放大', '細節'], [3300, 2200, 1500, 850, 460].indexOf(span)) +
      row(
        ...['分界線', '量距', '移圖'].map((t, i) =>
          lens !== 'relief' && i === 0
            ? ''
            : b('mode-' + i, t, {
                icon: ['ArrowLeftRight', 'Ruler', 'Hand'][i],
                on: (mode === 0 && lens !== 'relief' ? 2 : mode) === i,
              })
        ),
        b('center', '回圖釘', { icon: 'LocateFixed' })
      ) +
      '<div class="reading"><h3>' +
      years[left] +
      ' 年的圖釘位置</h3><small>已判讀 ' +
      Object.keys(book).length +
      ' / 4</small></div>' +
      (lens === 'right' ? row(b('lens-left', '轉至左圖判讀')) : seg('read', kinds, book[left])) +
      row(
        ...task.indices.filter((i) => i !== left).map((i) => b('left-' + i, '讀 ' + years[i] + ' 年')),
        b('check', '核對圖證', { hot: true, off: shoreScore(idx, book).missing.length > 0 })
      ),
    result() {
      const logged = Object.keys(book),
        mark = shoreScore(idx, book)
      const remind = mark.missing.length
        ? '請在左圖記錄 ' + mark.missing.map((i) => years[i]).join(' 和 ') + ' 年。'
        : '已記下指定年份，按「核對圖證」檢查。'
      const advice = mark.uncertain
        ? '兩次都選了待查。先找一幅有清楚標記的圖。'
        : mark.revise.length
          ? '再讀 ' + mark.revise.map((i) => years[i]).join(' 和 ') + ' 年的圖。'
          : ''
      return {
        success: checked && mark.ok,
        html:
          metrics(
            ['已記錄', logged.length + ' 幅'],
            ['兩點距離', marks.length === 2 ? lengthLabel(dist(...marks)) : marks.length ? '再選一點' : '—']
          ) +
          small(
            logged.map((i) => years[i] + '　' + kinds[book[i]]).join('　／　') ||
              '紅圈表示觀察範圍，縮放可以看清街道和邊界。'
          ) +
          note(
            checked && mark.ok
              ? '兩幅圖的證據吻合。' + current.read[0]
              : (checked ? advice : remind) + task.hint
          ) +
          small('只按指定兩年核對。圖框外的空白或難以辨認的岸線，可以選「待查」。'),
      }
    },
    paint(g, sliding, compact) {
      const symbols = (start = 0, end = W, warn = true) => {
        const p = a.pos(point)
        if (p[0] >= start && p[0] <= end && p[1] >= 0 && p[1] <= H) {
          g.save()
          g.beginPath()
          g.arc(...p, (60 * W) / span, 0, Math.PI * 2)
          g.lineWidth = 5
          g.strokeStyle = 'white'
          g.stroke()
          g.lineWidth = 2.6
          g.strokeStyle = coral
          g.stroke()
          g.restore()
          pin(g, p, '', coral, 6)
        } else if (warn) label(g, '圖釘在畫面外 · 按回圖釘', W / 2, H - 54)
        if (marks.length === 2) traceLine(g, marks.map(a.pos), gold, 5)
        marks.forEach((p, k) => pin(g, a.pos(p), 'AB'[k], ink, 16))
      }
      const size = compact ? 28 : 22
      if (lens === 'pair') {
        const w = W / 2
        for (const i of [0, 1]) {
          g.save()
          g.beginPath()
          g.rect(w * i, 0, w, H)
          g.clip()
          g.translate(i ? w / 2 : -w / 2, 0)
          draw(g, i ? right : left, W / 4, (W * 3) / 4)
          symbols(W / 4, (3 * W) / 4, !i)
          label(g, years[i ? right : left], W / 4 + (compact ? 100 : 79), 41, size)
          g.restore()
        }
        traceLine(
          g,
          [
            [w, 0],
            [w, H],
          ],
          '#ffffff',
          5
        )
        return
      }
      if (lens === 'left' || lens === 'right') {
        draw(g, lens === 'left' ? left : right, 0, W)
        symbols()
        label(g, years[lens === 'left' ? left : right], compact ? 110 : 82, 41, size)
        return
      }
      const x = Math.round((split * W) / 100)
      draw(g, left, 0, x)
      draw(g, right, x, W)
      traceLine(
        g,
        [
          [x, 0],
          [x, H],
        ],
        'white',
        4
      )
      if (mode === 0 && x >= 18 && x <= W - 18) pin(g, [x, 106], '↔', ink, 26)
      symbols()
      if (x > 90) label(g, years[left], 71, 40, 23)
      if (x < W - 142) label(g, years[right], W - 165, 40, 23)
    },
    limit:
      '地政總署九龍半島四張定位歷史地圖，與 019 使用同一批圖幅。現代示意根據 2014–15 地形和簡化建築物繪製。紅圈半徑 60 米，並非精度保證。量距是手動估算，圖面年份不能證明工程日期。',
  }
}
