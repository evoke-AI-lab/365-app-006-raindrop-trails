import { setup, dot, ink, colors } from './paint.js'
import { EVEN, FILL } from './grid.js'

const font = (g, size, weight = 560) => {
  g.font = weight + ' ' + size + 'px -apple-system, BlinkMacSystemFont,"PingFang HK",sans-serif'
  g.textBaseline = 'middle'
}
const start = (el) => {
  const w = el.clientWidth,
    h = el.clientHeight
  return [setup(el, w, h, Math.min(2, window.devicePixelRatio || 1)), w, h]
}
function stroke(g, coords, col, width = 1) {
  g.beginPath()
  g.moveTo(...coords[0])
  for (const p of coords.slice(1)) g.lineTo(...p)
  g.lineWidth = width
  g.strokeStyle = col
  g.stroke()
}
function area(g, pts, h, col, w) {
  if (!pts.length) return
  const a = g.createLinearGradient(0, 6, 0, h)
  a.addColorStop(0, col + '4d')
  a.addColorStop(1, col + '0e')
  g.beginPath()
  g.moveTo(pts[0][0], h)
  for (const p of pts) g.lineTo(...p)
  g.lineTo(pts.at(-1)[0], h)
  g.closePath()
  g.fillStyle = a
  g.fill()
  stroke(g, pts, col, w)
}
export function drawSlice(el, m, track, cursor) {
  const [g, w, h] = start(el)
  if (!w) return
  const top = 12,
    bot = h - 9,
    pad = 11
  const z = track.ids.map((i) => m.z[i])
  const min = Math.min(...z),
    max = Math.max(...z)
  const pts = z.map((v, i) => [
    pad + ((w - 2 * pad) * i) / Math.max(1, z.length - 1),
    bot - 6 - ((bot - top - 6) * (v - min)) / Math.max(9, max - min),
  ])
  stroke(
    g,
    [
      [pad, bot],
      [w - pad, bot],
    ],
    '#bfd0ca',
    1.3,
  )
  area(g, pts, bot, '#4b9284', 2)
  for (let [x] of pts) {
    dot(g, x, bot, 1.25, '#8aaca3')
  }
  for (const i of [track.zero, cursor]) {
    const [x, y] = pts[i]
    if (i !== cursor) {
      stroke(
        g,
        [
          [x, y],
          [x, bot],
        ],
        '#738e85',
        1.45,
      )
      dot(g, x, y, 3.5, '#fff', '#497369')
    } else {
      stroke(
        g,
        [
          [x, y],
          [x, bot],
        ],
        '#a34c09',
        1.7,
      )
      dot(g, x, y, 8, '#ffbe4e', '#fff', 2.2)
      dot(g, x, y, 8.5, 'transparent', '#9d5018', 1.3)
    }
  }
  const [x, y] = pts[cursor]
  const txt = z[cursor] + ' m'
  g.textAlign = x > w * 0.48 ? 'right' : 'left'
  g.fillStyle = '#713c16'
  font(g, 12, 730)
  g.lineWidth = 3
  g.strokeStyle = '#fffefa'
  const xt = x + (x > w * 0.48 ? -16 : 16),
    yt = y < 25 ? y + 1 : y - 13
  g.strokeText(txt, xt, yt)
  g.fillText(txt, xt, yt)
}
export function coursePlot(g, w, h, m, p, k, cursor) {
  const cur = p.legs[k],
    ds = cur.ds
  const n = ds.length
  const z = cur.cells.map((i) => m.z[i])
  const lower = Math.floor(Math.min(...z) / 10) * 10
  const high = Math.max(lower + 20, Math.ceil(Math.max(...z) / 10) * 10)
  const left = 12,
    top = 20,
    right = w - 12,
    bot = h - 21
  const pts = z.map((v, i) => [
    left + ((right - left) * ds[i]) / Math.max(1, cur.len),
    bot - ((v - lower) / (high - lower)) * (bot - top),
  ])
  const col = ink[k]
  const mid = (top + bot) * 0.5
  for (let y of [top, mid, bot]) {
    g.setLineDash(y === mid ? [3, 3] : [])
    stroke(
      g,
      [
        [left, y],
        [right, y],
      ],
      '#d9e4e0',
      1,
    )
  }
  g.setLineDash([])
  area(g, pts, bot, col, 2.2)
  for (let j = 0; j < n - 1; j++)
    if (m.f[cur.cells[j]] & (FILL | EVEN)) {
      stroke(g, [pts[j], pts[j + 1]], '#8659b7', 3.3)
    }
  font(g, 11.5, 620)
  g.fillStyle = '#526b73'
  g.textAlign = 'left'
  g.fillText(z[0] + ' m', left - 1, 8)
  g.textAlign = 'right'
  g.fillText(z.at(-1) + ' m', right + 1, 8)
  g.fillText('終點', right + 1, h - 8)
  g.textAlign = 'left'
  g.fillText('起點', left - 1, h - 8)
  if (p.meet) {
    const [x, y] = pts[p.joins[k]]
    g.setLineDash([2, 2])
    stroke(
      g,
      [
        [x, top],
        [x, bot],
      ],
      '#8655ab',
      1.5,
    )
    g.setLineDash([])
    dot(g, x, y, 3.5, '#713b95', '#fff')
    if (x > left + 32 && x < right - 32) {
      g.textAlign = 'center'
      g.fillStyle = '#774792'
      g.fillText('匯合', x, h - 8)
    }
  }
  const [x, y] = pts[cursor]
  stroke(
    g,
    [
      [x, top],
      [x, bot],
    ],
    col,
    1.6,
  )
  dot(g, x, y, 7, colors[k], 'white', 2)
  dot(g, x, y, 7.5, 'transparent', col)
}
export function drawCourse(el, m, p, k, cursor) {
  const [g, w, h] = start(el)
  if (w) coursePlot(g, w, h, m, p, k, cursor)
}
