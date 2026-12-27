import { makeCanvas, paintRaster, compose, box, dot, ink } from './paint.js'
import { camera, focus, intervalFor } from './camera.js'
import { raster } from './terrain.js'
import { areaText, metric, describe, distanceText as words } from './water.js'
import { credit, caution } from './elevation.js'
import { id, within } from './grid.js'
import { questionCode } from './practice.js'

export const activityName = typeof __TERRAIN_LAB__ !== 'undefined' && __TERRAIN_LAB__
  ? '香港地形實驗室' : '一滴雨流向哪裏？'

export function paperState(s, draw, show, withWork = false) {
  const k = s.active,
    basin = draw,
    solo = draw
  const gates = basin ? (k === 0 ? [s.gauge, null] : [null, s.gauge]) : s.regions
  const showDrawing = draw && withWork
  return {
    p: s.p,
    title: s.site.name,
    site: s.site,
    active: k,
    gates,
    basin,
    solo,
    hide: !show,
    markers: !draw,
    probe: draw ? s.gauge.point : null,
    sketch: showDrawing ? s.poly : null,
    answer: showDrawing && s.answer ? { ...s.answer, demo: null } : null,
  }
}
// Compose all exports from source data. No screen pixels or hidden
// answer layer are copied into a worksheet. Crop stays fixed across a pair.
export function renderMap(
  m,
  options,
  {
    w = 800,
    h = 480,
    scale = 2,
    plan = true,
    view = null,
    fixed = false,
    extra = [],
    edge,
    progress = 1,
    decorate,
  } = {},
) {
  const viewOpts = {
    ...options.site,
    ...(!plan && view ? { angle: view.angle, tilt: view.tilt, lift: view.lift } : {}),
    plan,
    gauge: options.whole || (options.solo ? options.gates[options.active] : null),
    extra: options.whole ? [options.whole.point] : extra,
    edge: edge ?? (plan ? 1.32 : 1.49),
  }
  const cameraConfig = fixed && view ? view : focus(m, options.p, w / h, viewOpts)
  const cam = camera(w, h, cameraConfig)
  const width = Math.round(w * scale),
    height = Math.round(h * scale)
  const field = raster(m, camera(width, height, cameraConfig), intervalFor(cam.step))
  const c = makeCanvas(width, height)
  paintRaster(c, field, {
    gates: options.gates,
    whole: options.whole,
    strong: options.basin,
    answer: options.answer,
    ghost: options.hide,
  })
  const g = c.getContext('2d')
  g.setTransform(scale, 0, 0, scale, 0, 0)
  g.lineJoin = 'round'
  g.lineCap = 'round'
  g.textAlign = 'center'
  const map = compose(g, m, cam, field, options.p, { ...options, progress })
  if (decorate) decorate(g, map)
  return { c, map, interval: field.gap }
}
export const textFace = (g, size, weight = 600) => {
  g.font =
    weight + ' ' + size + 'px -apple-system, BlinkMacSystemFont,"PingFang HK","Noto Sans TC",sans-serif'
  g.textBaseline = 'middle'
}
export function label(g, s, x, y, size, col, max = Infinity, weight = 600, align = 'left') {
  textFace(g, size, weight)
  g.textAlign = align
  g.fillStyle = col
  if (g.measureText(s).width > max) textFace(g, (size * max) / g.measureText(s).width, weight)
  g.fillText(s, x, y)
}
function lines(g, s, max) {
  const list = []
  let l = ''
  for (let c of Array.from(s)) {
    if (c === '\n' || g.measureText(l + c).width > max) {
      list.push(l)
      l = ''
    }
    if (c !== '\n') l += c
  }
  if (l) list.push(l)
  return list
}
function paragraph(g, s, x, y, width, sz, lh, col, maxLines = 3) {
  textFace(g, sz, 510)
  let rows = lines(g, s, width)
  while (rows.length > maxLines && sz > 13) {
    sz -= 1
    textFace(g, sz, 510)
    rows = lines(g, s, width)
  }
  if (rows.length === 1) y += 26
  else if (rows.length === 2) y += 11
  for (let i = 0; i < rows.length; i++) label(g, rows[i], x, y + i * lh, sz, col, width, 510)
}
function logo(g, x, y, size = 12) {
  g.save()
  g.translate(x, y)
  g.rotate(Math.PI / 4)
  for (const [i, k] of [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ])
    box(g, (i - 1) * size * 1.2, (k - 1) * size * 1.2, size, size, 2, i === k ? '#027c6f' : '#0bb99b')
  g.restore()
}
const dark = '#0b303e',
  light = '#506970',
  teal = '#027468',
  cream = '#fafaf6'
export function cardHeader(g, s, code, brow, headline) {
  g.fillStyle = cream
  g.fillRect(0, 0, 1080, 1350)
  logo(g, 69, 57, 14)
  label(g, 'DD365     /     ' + activityName, 109, 58, 27, teal, 442, 730)
  label(g, s.site.name + '    ·    ' + code, 1024, 58, 25, dark, 470, 630, 'right')
  label(g, brow, 52, 126, 31, light, 970, 620)
  label(g, headline, 49, 197, 60, dark, 980, 790)
}
export function cardFoot(g) {
  g.fillStyle = '#d6e2df'
  g.fillRect(52, 1240, 976, 2)
  label(g, caution, 52, 1271, 19, light, 976, 510)
  label(g, credit, 52, 1306, 18, light, 976, 520)
}
function routeFact(g, x, k, r, m) {
  const c = ink[k]
  dot(g, x + 21, 999, 21, c)
  label(g, 'AB'[k], x + 21, 999, 24, 'white', 40, 780, 'center')
  label(g, r.out.name, x + 58, 1000, 34, dark, 397, 710)
  label(
    g,
    '水路 ' + metric(r.len) + '    ·    ' + m.z[r.start] + ' → ' + m.z[r.end] + ' m',
    x,
    1058,
    24,
    light,
    455,
    590,
  )
}
export function resultCard(m, s, display, view) {
  const c = makeCanvas(1080, 1350),
    g = c.getContext('2d')
  const { p, gauge, answer } = s,
    draw = s.task === 'draw',
    meet = s.task === 'meet',
    area = display.basin
  const code = questionCode(p, area ? 'AB'[s.active] : meet ? 'M' : 'D', area ? gauge.point : null)
  let title = p.meet ? '匯合後共同流經 ' + words(p.shared) : '水路終點相距 ' + words(p.endGap)
  if (p.oneLake && !p.meet) title = '同一個水塘，兩個入口'
  if (p.meet && !p.shared) title = '到最後一格先遇上'
  let kicker = '起點相距 ' + words(p.startGap) + '，沿住山坡走'
  if (area) {
    title = '有 ' + areaText(gauge.area) + ' 流向觀察點 P'
    kicker = '水路 ' + 'AB'[s.active] + '  ·  集水區'
  }
  if (draw && answer) {
    kicker = '圈集水區  /  作答紀錄'
    title = '圈中 ' + Math.round(answer.coverage * 100) + '% 上游土地'
  }
  if (meet && answer)
    kicker =
      '我預測' +
      (s.guess === 'yes' ? '會' : '不會') +
      '匯合    ·    ' +
      (answer.right ? '判斷正確' : '觀察修正')
  cardHeader(g, s, code, kicker, title)
  // Recenter on the data even if the user has panned away.
  let opt = { ...display, answer: draw && answer ? { ...answer, demo: null } : null }
  const extra = draw ? s.poly.map((q) => id(...q)).filter(within) : []
  const photo = renderMap(m, opt, { plan: s.plan, w: 675, h: 425, scale: 1.6, view, extra })
  g.drawImage(photo.c, 0, 259, 1080, 680)
  if (area) {
    const value = (x, name, text, color = dark) => {
      label(g, name, x, 993, 23, light, 270, 540)
      label(g, text, x, 1048, 34, color, 290, 720)
    }
    if (draw && answer) {
      value(53, '圈選正確', answer.correct.toLocaleString('en-US') + ' 格', '#04634d')
      value(385, '漏圈', answer.missed.toLocaleString('en-US') + ' 格', '#935008')
      value(714, '多圈', answer.extra.toLocaleString('en-US') + ' 格', '#a33132')
    } else {
      value(53, '觀察點高程', m.z[gauge.point] + ' m')
      value(385, '起點至 P 的水路', metric(p.legs[s.active].ds[s.index]))
      value(714, '上游格數', gauge.size.toLocaleString('en-US') + ' 格')
    }
  } else {
    routeFact(g, 53, 0, p.legs[0], m)
    routeFact(g, 562, 1, p.legs[1], m)
  }
  box(g, 51, 1101, 978, 114, 19, '#e6f3ef')
  let note = describe(p)
  if (area)
    note =
      draw && answer
        ? '紫線是我畫的邊界。綠色代表圈選正確，橙色代表漏圈，紅色代表多圈。模型上游面積 ' + areaText(gauge.area) + '。'
        : '每格代表 225 平方米。着色範圍的雨水會流經 P。將 P 移往上游，面積有甚麼變化？'
  if (s.whole)
    note =
      '直接流向' +
      s.whole.lake.name +
      '的土地合共約 ' +
      areaText(s.whole.area) +
      '，其中 ' +
      ((100 * gauge.size) / s.whole.size).toFixed(2) +
      '% 經過 P。未計人工引水。'
  if (meet && s.reason) note = '我的理由　' + s.reason.replace(/\s+/g, ' ')
  paragraph(g, note, 77, 1129, 925, 25, 29, teal, 3)
  cardFoot(g)
  return c
}
