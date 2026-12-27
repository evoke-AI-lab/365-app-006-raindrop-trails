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
const frames = [...geo, { west: 834840, north: 820240, spanX: 3360, spanY: 3360 }],
  years = ['1892', '1947', '1963', '1970', '現代示意']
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
      4,
    )
    pin(g, [w / 2, h / 2], '↔', ink, 26)
  }
  img.src = old1
}
const kinds = ['水面', '工程', '陸地', '待查']
export function coast(m, idx, repaint) {
  const current = sites[idx]
  let left = 1,
    right = 4,
    split = 50,
    span = 1500,
    point = current.at.slice(),
    mode = 0,
    marks = [],
    book = {},
    checked = false
  let a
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
  const guide =
    idx === 0
      ? '先找香港體育館現址。記下 1947 及 1963 年的判讀，再核對兩張舊圖。'
      : '對照同一位置，在兩個不同年份各記下一項判讀，再看圖例提示。'
  return {
    get a() {
      return a
    },
    goal: guide,
    help: '拖動分界線比較兩圖。「量距」可選兩點，「移圖」可拖動地圖。以左圖年份記錄判讀。',
    key: names([
      ['固定觀察點', coral],
      ['手動量距', gold],
    ]),
    coast: true,
    ready: () => imgs[left] && imgs[right],
    points: () => [point, ...marks],
    handles: () => (mode === 0 ? [a.v.at(split / 100, 0.5)] : []),
    canPan: () => mode === 2,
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
      } else if (mode === 2) focus(p)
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
      range('split', '左圖佔比', split, 0, 100, 1, '%') +
      seg('zoom', ['全幅', '街區', '近看', '放大', '細節'], [3300, 2200, 1500, 850, 460].indexOf(span)) +
      row(
        ...['分界線', '量距', '移圖'].map((t, i) =>
          b('mode-' + i, t, { icon: ['ArrowLeftRight', 'Ruler', 'Hand'][i], on: mode === i }),
        ),
        b('center', '回圖釘', { icon: 'LocateFixed' }),
      ) +
      '<div class="reading"><h3>' +
      years[left] +
      ' 年的圖釘位置</h3><small>已判讀 ' +
      Object.keys(book).length +
      ' / 4</small></div>' +
      seg('read', kinds, book[left]) +
      row(b('check', '查看證據提示', { hot: true, off: Object.keys(book).length < 2 })),
    result() {
      const logged = Object.keys(book),
        enough = logged.length >= 2,
        defaultRight = book[1] === 0 && book[2] === 1
      return {
        success: checked && enough && (idx !== 0 || defaultRight),
        html:
          metrics(
            ['已記錄', logged.length + ' 幅'],
            ['兩點距離', marks.length === 2 ? lengthLabel(dist(...marks)) : marks.length ? '再選一點' : '—'],
          ) +
          small(
            logged.map((i) => years[i] + '　' + kinds[book[i]]).join('　／　') ||
              '先把分界線移到圖釘右邊，讀取左圖。',
          ) +
          note(
            checked
              ? (idx === 0 && !defaultRight ? '再看 1947 和 1963。圖上有沒有顯示工程字樣？ ' : '') +
                  current.read[0]
              : current.clue[0],
          ) +
          small(
            idx === 0
              ? '先記下 1947 年的狀態，再把左圖轉為 1963 年。'
              : '完成兩次判讀即可達標，請跟同學比較證據。',
          ),
      }
    },
    paint(g) {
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
        4,
      )
      if (mode === 0 && x >= 18 && x <= W - 18) pin(g, [x, 106], '↔', ink, 26)
      const p = a.pos(point)
      if (p[0] >= 0 && p[0] <= W && p[1] >= 0 && p[1] <= H) {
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
      } else label(g, '圖釘在畫面外 · 按回圖釘', W / 2, H - 54)
      if (marks.length === 2) traceLine(g, marks.map(a.pos), gold, 5)
      marks.forEach((p, k) => pin(g, a.pos(p), 'AB'[k], ink, 16))
      if (x > 90) label(g, years[left], 71, 40, 23)
      if (x < W - 142) label(g, years[right], W - 165, 40, 23)
    },
    limit:
      '地政總署九龍半島四張定位歷史地圖，與 019 使用同一批圖幅。現代示意根據 2014–15 地形和簡化建築物繪製。紅圈半徑 60 米，並非精度保證。量距是手動估算，圖面年份不能證明工程日期。',
  }
}
