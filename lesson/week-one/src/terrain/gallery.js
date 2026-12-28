// Illustrations are drawn entirely from the same offline elevation model and
// map extracts as the experiments. No image server or tile provider is needed.
import { field, sites } from './engine.js'
import { pin, line, traceLine, ink, gold, coral, relief, canvas } from './atlas.js'
import { coastCover } from './coast.js'
import { landscape, lionView } from './landscape.js'

const W = 640,
  H = 248
const tau = Math.PI * 2
function mountain(c, m, view) {
  const g = c.getContext('2d')
  const pic = g.createImageData(c.width, c.height)
  const project = landscape(pic.data, c.width, c.height, m, { ...lionView, ...view })
  g.putImageData(pic, 0, 0)
  return project
}
export function panoramaCover(m) {
  const c = canvas(1750, 330),
    point = mountain(c, m, { radius: 0 })
  const p = sites[0].top,
    z = Math.round(m.at(...p))
  const [x, y] = point(...p, z)
  return { c, x: (x / c.width) * 100, y: (y / c.height) * 100, z }
}
function circle(g, x, y, r, col, stroke = false, w = 2) {
  g.beginPath()
  g.arc(x, y, r, 0, tau)
  if (stroke) {
    g.strokeStyle = col
    g.lineWidth = w
    g.stroke()
  } else {
    g.fillStyle = col
    g.fill()
  }
}
function box(g, x, y, w, h, fill) {
  g.fillStyle = fill
  g.fillRect(x, y, w, h)
}
function topo(g, m, view, style) {
  const art = relief(m, field(view), W, style)
  g.drawImage(art, 0, Math.round((H - art.height) * 0.5))
}
function path(g, m) {
  topo(g, m, { ...sites[0], span: 4100 })
  const route = [
    [29, 260],
    [124, 197],
    [153, 202],
    [179, 170],
    [214, 174],
    [230, 148],
    [303, 172],
    [333, 153],
    [269, 106],
    [330, 81],
    [376, 131],
    [401, 115],
    [422, 73],
    [478, 56],
    [510, 76],
  ]
  traceLine(g, route, gold, 8)
  for (const [x, y] of [route[3], route[7], route[8], route[10], route[12]]) {
    circle(g, x, y, 7, ink)
    circle(g, x, y, 4, 'white')
  }
  pin(g, route[1], 'A', ink, 21)
  pin(g, route.at(-1), 'B', coral, 21)
}
function sunrise(g, m) {
  mountain(g.canvas, m, {
    x: 835760,
    y: 822138,
    z: 468,
    az: 9,
    fov: 69,
    sky: 0.51,
    height: 1.55,
    sun: 0.67,
    radius: 0.132,
    lightY: 0.31,
  })
  // Indigo valleys and a warm, low sun.
  const grad = g.createLinearGradient(0, 0, 0, H)
  grad.addColorStop(0, '#f27947c2')
  grad.addColorStop(0.45, '#ffa32d94')
  grad.addColorStop(1, '#70193e33')
  box(g, 0, 0, W, H, grad)
  const x = W * 0.67,
    y = H * 0.31
  const halo = g.createRadialGradient(x, y, 15, x, y, 180)
  halo.addColorStop(0, '#ffdb83e6')
  halo.addColorStop(0.32, '#ffbd464a')
  halo.addColorStop(1, '#ffe99200')
  box(g, 0, 0, W, H, halo)
  circle(g, x, y, 32, '#fffad8')
}
function signal(g, m) {
  topo(g, m, { ...sites[3], span: 7600 })
  box(g, 0, 0, W, H, '#0d2c53a8')
  const posts = [
    [152, 162],
    [337, 84],
    [515, 155],
  ]
  for (const [x, y] of posts) {
    circle(g, x, y, 108, '#42efde27')
    circle(g, x, y, 108, '#75ebddbc', true, 2.5)
    circle(g, x, y, 74, '#90f8f397', true, 2)
  }
  line(g, [...posts, posts[0]], '#f1fff4e3', 3, [7, 10])
  for (const [i, [x, y]] of posts.entries()) {
    circle(g, x, y, 23, ink)
    circle(g, x, y, 22, i === 1 ? gold : 'white', true, 5)
    circle(g, x, y, 7, i === 1 ? gold : 'white')
    for (const sign of [-1, 1]) {
      g.beginPath()
      const a = sign === 1 ? 0 : Math.PI
      g.arc(x, y, 36, a - 0.62, a + 0.62)
      g.strokeStyle = i === 1 ? gold : 'white'
      g.lineWidth = 4
      g.stroke()
    }
  }
}
function storm(g, m) {
  topo(g, m, { ...m.lakes[12], span: 5600 }, 'storm')
  const grad = g.createLinearGradient(0, 0, W, H)
  grad.addColorStop(0, '#0b294677')
  grad.addColorStop(1, '#2277a02e')
  box(g, 0, 0, W, H, grad)
  for (let j = 0; j < 102; j++) {
    const x = (j * 141.81 + 3) % (W + 26),
      y = ((j * 75.41) % (H + 65)) - 55,
      s = (j % 5) * 0.144 + 0.44
    line(
      g,
      [
        [x, y],
        [x - 20 * s, y + 51 * s],
      ],
      j % 3 ? '#d3faff83' : '#c9efffca',
      s * 2.8,
    )
  }
  g.save()
  g.translate(330, 128)
  for (const r of [22, 56, 89]) {
    g.beginPath()
    g.ellipse(0, 28, r, r * 0.31, 0, 0, tau)
    g.strokeStyle = '#ccf7ffe3'
    g.lineWidth = 4 - r * 0.023
    g.stroke()
  }
  const drop = g.createLinearGradient(-26, -42, 28, 17)
  drop.addColorStop(0, '#f3ffff')
  drop.addColorStop(1, '#5ad5ff')
  g.fillStyle = drop
  g.beginPath()
  g.moveTo(0, -76)
  g.bezierCurveTo(10, -53, 34, -30, 34, -10)
  g.bezierCurveTo(34, 35, -34, 35, -34, -10)
  g.bezierCurveTo(-34, -30, -13, -52, 0, -76)
  g.fill()
  g.strokeStyle = '#f6ffff'
  g.lineWidth = 3
  g.stroke()
  g.restore()
}
function compass(g, m) {
  topo(g, m, { ...sites[2], span: 4900 }, 'paper')
  for (let x = 0; x < W; x += 55)
    line(
      g,
      [
        [x, 0],
        [x, H],
      ],
      '#65492f3a',
      1.5,
    )
  for (let y = 0; y < H; y += 55)
    line(
      g,
      [
        [0, y],
        [W, y],
      ],
      '#65492f3a',
      1.5,
    )
  g.beginPath()
  g.moveTo(-8, 178)
  g.bezierCurveTo(67, 158, 95, 245, 153, 162)
  g.bezierCurveTo(212, 76, 216, 184, 288, 129)
  g.bezierCurveTo(319, 107, 301, 75, 347, 61)
  g.strokeStyle = '#793827'
  g.lineWidth = 5
  g.setLineDash([10, 9])
  g.stroke()
  g.setLineDash([])
  for (const s of [-1, 1])
    line(
      g,
      [
        [334, 61 + s * 15],
        [364, 61 - s * 15],
      ],
      '#b83f23',
      8,
    )
  g.save()
  g.translate(473, 140)
  g.shadowColor = '#542d2e7a'
  g.shadowBlur = 16
  g.shadowOffsetY = 8
  circle(g, 0, 0, 99, '#142f37')
  g.shadowColor = 'transparent'
  circle(g, 0, 0, 94, '#dab361', true, 4)
  circle(g, 0, 0, 89, '#fff3cb')
  circle(g, 0, 0, 63, '#876e469e', true, 1.5)
  for (let i = 0; i < 72; i++) {
    line(
      g,
      [
        [0, -84],
        [0, i % 9 === 0 ? -63 : i % 3 === 0 ? -72 : -78],
      ],
      ink,
      i % 9 === 0 ? 4 : 2,
    )
    g.rotate(tau / 72)
  }
  g.rotate(0.48)
  for (const c of ['#c7472c', '#18464b']) {
    g.fillStyle = c
    g.beginPath()
    g.moveTo(0, -77)
    g.lineTo(18, 0)
    g.lineTo(-18, 0)
    g.fill()
    g.fillStyle = '#00000028'
    g.beginPath()
    g.moveTo(0, -77)
    g.lineTo(18, 0)
    g.lineTo(0, 0)
    g.fill()
    g.rotate(Math.PI)
  }
  circle(g, 0, 0, 12, ink)
  circle(g, 0, 0, 7, gold)
  g.restore()
}
function section(g, m) {
  const grad = g.createLinearGradient(0, 0, 0, H)
  grad.addColorStop(0, '#8dcacf')
  grad.addColorStop(0.7, '#faf1cc')
  box(g, 0, 0, W, H, grad)
  const p = sites[0],
    lineAt = (i, d) => m.at(p.x + (i - W / 2) * 4.4, p.y + d)
  for (const d of [380, 0]) {
    const ridge = Array.from({ length: W + 1 }, (_, i) => [i, 208 - lineAt(i, d) * 0.36])
    g.save()
    g.beginPath()
    g.moveTo(0, H)
    for (const q of ridge) g.lineTo(...q)
    g.lineTo(W, H)
    g.closePath()
    g.clip()
    if (d) box(g, 0, 0, W, H, '#537f77b3')
    else {
      box(g, 0, 0, W, H, '#956747')
      for (let i = 0; i < 7; i++)
        line(
          g,
          ridge.map(([x, y]) => [x, y + 27 + i * 28 + 9 * Math.sin(x * 0.03 + i * 0.78)]),
          ['#e5b56b', '#b67c47', '#b57648', '#a36245', '#804c34', '#5a3a2c', '#b68a60'][i],
          33,
        )
      for (let x = 0; x < W; x += 17)
        line(
          g,
          [
            [x, 0],
            [x - 85, H],
          ],
          '#fff6ca42',
          1,
        )
      line(g, ridge, '#365d4a', 20)
    }
    g.restore()
  }
  const end = [
    [79, 165],
    [565, 145],
  ]
  line(g, end, '#1d3840', 23)
  line(g, end, '#fff2bf', 12)
  line(g, end, '#d06228', 6, [13, 9])
  for (const [i, q] of end.entries()) pin(g, q, 'AB'[i], ink, 20)
}
function camera(g, m) {
  mountain(g.canvas, m, {
    x: 835980,
    y: 820090,
    z: 535,
    az: -8,
    fov: 74,
    sky: 0.48,
    height: 1.87,
    sun: 0.25,
    lightY: 0.35,
    radius: 0.082,
  })
  box(g, 0, 0, W, H, '#234a6a27')
  g.save()
  g.strokeStyle = 'white'
  g.shadowBlur = 5
  g.shadowColor = '#0b2b44'
  for (const x of [149, 491])
    for (const y of [36, 212]) {
      const dx = Math.sign(W / 2 - x),
        dy = Math.sign(H / 2 - y)
      line(
        g,
        [
          [x + dx * 43, y],
          [x, y],
          [x, y + dy * 31],
        ],
        'white',
        5,
      )
    }
  circle(g, 320, 124, 42, '#ffffffda', true, 2.5)
  line(
    g,
    [
      [301, 124],
      [339, 124],
    ],
    'white',
    3,
  )
  line(
    g,
    [
      [320, 105],
      [320, 143],
    ],
    'white',
    3,
  )
  g.restore()
}
const paint = [path, sunrise, signal, storm, coastCover, compass, section, camera]
export function makeCover(m, i) {
  const c = canvas(W, H)
  paint[i](c.getContext('2d'), m)
  return c
}
