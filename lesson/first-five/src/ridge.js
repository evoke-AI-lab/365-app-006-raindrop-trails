import { keeps, keptChanged } from '../../kept.mjs'
import { labText } from '../../text.js'
// icons: Map MapPin MapPinned Milestone Layers3 Waypoints Rotate3D View MountainSnow Mountain ChartSpline ChartNoAxesCombined Ruler Navigation Move3D MapPinPlusInside Route MousePointer2 Move Grid2X2 Earth BookOpenCheck Compass ScanLine FoldVertical Hand EyeOff PanelLeft CloudSun Search Share2 Sheet LocateFixed Crosshair ChevronsUpDown Hand ZoomIn ZoomOut ArrowLeftRight GraduationCap ClipboardCheck Scan
import {
  $,
  ic,
  btn,
  frame,
  meta,
  esc,
  onActions,
  dialog,
  tips,
  say,
  fault,
  canvas,
  asBlob,
  download,
  openWork,
  saveWork,
  touch,
  shortcuts,
  ensure,
  point,
  printHTML,
  worksheetHead,
  worksheetName,
} from './ui.js'
import {
  WEST,
  EAST,
  SOUTH,
  NORTH,
  clip,
  credit,
  caution,
  unpack,
  surface,
  decodePlaces,
  findPlaces,
  profile,
  gapMetres,
  dist,
  world,
  screen,
  inside,
  windowAt,
  validStudy,
} from './elevation.js'
import { width as W, height as H, terrain, plan, relief } from './relief.js'
import { mapOverlay, graph, graphScale } from './cartography.js'
import {
  lesson,
  locationIndex,
  locations,
  studyFor,
  forPair,
  describeLesson,
  region,
  metres,
  sketch,
  score,
} from './lessons.js'
import terrainBytes from '../art/terrain.deflate'
import nameBytes from '../art/places.deflate'

function bytes(data) {
  const str = atob(data)
  const a = new Uint8Array(str.length)
  for (let i = 0; i < a.length; i++) a[i] = str.charCodeAt(i)
  return a
}
const round = (x, d = 1) => Number(x.toFixed(d)),
  m = (x) => Math.round(x) + ' m'
const spin = (x) => ((((x + 540) % 360) + 360) % 360) - 180
const help = tips([
  ['先找 A 和 B', '想像沿 A、B 連線垂直切開地形。從側面看，地面的高低起伏就是地形剖面。從左向右畫出你預想的山形。'],
  [
    '拉起地形',
    '綠線是地面，紫線是你的預測。虛線連接兩端的觀察點，穿過山坡的部分會變成紅色實線。沿剖面移動，在地圖上找出同一位置。',
  ],
  ['更換剖面線', '按「改 A、B」返回平面圖。拖動 A 或 B，或從空白位置畫出新線。上下左右拖動立體圖可改變視角。'],
  [
    '換一區練習',
    '按「找地點」，輸入中文或英文地名，或在全港地圖選擇位置。可配對兩個地名。地名只代表資料庫的參考點，未必位於山頂或建築物所在的位置。',
  ],
  [
    '儲存和列印練習',
    '練習檔會保留你畫的預測線和判斷，方便稍後繼續。也可列印練習紙和解說。',
  ],
  [
    '讀圖限制',
    '地形按舊有格網估算。零值區以藍色表示，不代表海岸線。視線模型未計及現有建築物、樹木、地球曲率、天氣或折射，不可用於導航或安全判斷。',
  ],
])
const more = () =>
  btn('save', '另存我的練習', 'Save') +
  btn('read', '開啟練習檔', 'FolderOpen') +
  '<div class="rule"></div>' +
  btn('levels', '高度及等高線設定', 'Settings2') +
  btn('source', '地形和地名來源', 'BookOpen') +
  btn('printBoth', '列印題目及解答', 'Printer')
let s,
  at,
  places,
  view,
  ground,
  pf,
  project,
  handles,
  chartToWorld,
  cursor = null
let map,
  overlay,
  chart,
  small = false,
  studyRevision = 0,
  work = [],
  future = [],
  mapDrag = null,
  profileDrag = null,
  raf = 0,
  mapFrame = 0,
  viewHistoryKey = '',
  result = null
const hero = () => ({ ...lesson(0), relief: true, reveal: true })
const state = () => structuredClone(s)
function remember(old) {
  if (JSON.stringify(s) === JSON.stringify(old)) return
  work.push(old)
  if (work.length > 42) work.shift()
  future = []
  touch()
  buttons()
}
function adjust(fn) {
  const old = state()
  fn()
  remember(old)
}
function undo(redo = false) {
  if (mapDrag || profileDrag) return
  const a = redo ? future : work,
    b = redo ? work : future
  if (!a.length) return
  b.push(state())
  s = a.pop()
  touch()
  cursor = null
  update()
}
function buttons() {
  $('[data-do=undo]').disabled = !work.length
  $('[data-do=redo]').disabled = !future.length
}
function resetStudy(next, fromFile = false) {
  if (!validStudy(next)) throw Error('練習檔資料有誤')
  s = structuredClone(next)
  studyRevision++
  cursor = null
  if (!s.reveal) s.relief = false
  if (!fromFile) {
    touch(false)
    keptChanged()
  }
  work = []
  future = []
  update()
}
const clearGuess = () => {
  s.guess = Array(145).fill(null)
  s.prediction = ''
}
function main() {
  frame({
    more,
    instructions: help,
    tools: btn('locate', '找地點', 'Search', 'placeBtn') + btn('out', '匯出', 'Download', 'primary'),
    body: `<div class="frame geography">
  <div class="spread mapTitle">
   <div class="line"><button data-do="locate" class="flat" id="location" aria-description="轉地區"></button><span class="fine" id="challenge"></span></div>
   <div class="line arrows">${btn('undo', '復原', 'Undo2', 'sq flat') + btn('redo', '重做', 'Redo2', 'sq flat') + btn('levels', '高度及等高線', 'Settings2', 'sq flat')}</div>
  </div>
  <div class="geoDesk">
   <section class="mapPaper panel">
    <div id="mapPane" role="group" tabindex="0" aria-label="地形圖。立體模式用方向鍵轉動，平面模式用方向鍵移動 A，按住 Shift 移動 B。">
      <canvas id="terrain" width="1260" height="750"></canvas><canvas id="track" width="1260" height="750"></canvas>
      <div class="segments mapTabs">${btn('flatMap', '平面', 'Map') + btn('raised', '立體', 'Mountain')}</div>
      <div id="mapZoom">${btn('in', '放大', 'Plus', 'sq') + btn('outward', '縮小', 'Minus', 'sq')}</div>
      <button class="resetNorth" data-do="north" aria-label="回正方向" title="回正方向"></button>
    </div>
    <div class="spread mapBar">
      <span id="mapHint" class="line fine"></span><div class="line">${btn('editLine', '改 A、B', 'Pencil', 'slim tint') + btn('swap', '對調 A、B', 'ArrowLeftRight', 'sq flat')}</div>
    </div>
   </section>
   <section class="profilePaper panel">
    <div class="spread chartTitle"><h2>地形剖面</h2><div id="chartKey" class="line"></div></div>
    <p id="chartIntro"></p>
    <canvas id="cross" tabindex="0" aria-describedby="chartIntro chartFoot" aria-label="A 至 B 剖面圖。可拖動畫線或用左右鍵畫線、上下鍵調高低，按住 Shift 微調。核對後可用左右鍵讀高。"></canvas>
    <div id="chartFoot"></div>
   </section>
   <aside class="panel" id="stats"></aside>
  </div>
  <footer class="credit spread"><div><p>${credit}</p><p>${caution}</p></div>${btn('source', '資料來源', 'Info', 'slim flat')}</footer>
 </div>`,
  })
  map = $('#terrain')
  overlay = $('#track')
  chart = $('#cross')
}
function update() {
  cancelAnimationFrame(raf)
  cancelAnimationFrame(mapFrame)
  raf = mapFrame = 0
  small = map.clientWidth < 610
  const next = windowAt(...s.center, s.width)
  const key = [next.x, next.y, next.w, s.contour].join()
  view = next
  if (viewHistoryKey !== key) {
    ground = terrain(at, view, s.contour)
    viewHistoryKey = key
  }
  pf = profile(at, s.a, s.b, s.eyeA, s.eyeB)
  result = s.reveal ? score(pf, s.guess) : null
  cursor = s.reveal ? cursor : null
  info()
  base()
  trace()
  chartDraw()
  buttons()
}
function base(fast = false, angle = s.tilt, bearing = s.bearing) {
  const scene = s.relief ? relief(ground, bearing, angle, s.lift, fast) : plan(ground)
  project = scene.project
  const data = new ImageData(new Uint8ClampedArray(scene.pixels.buffer), W, H)
  map.getContext('2d').putImageData(data, 0, 0)
}
function trace(quick = false) {
  handles = mapOverlay(overlay.getContext('2d'), s, ground, project, places, pf, cursor, {
    small,
    quick,
    // At this breakpoint ridge.css moves #mapZoom to the bottom right.
    insetZoom: matchMedia('(max-width: 640px)').matches,
  })
}
function chartDraw() {
  if (!chart.clientWidth || !pf) return
  const width = chart.clientWidth,
    compact = width < 550
  const w = width,
    h = chart.clientHeight
  const ratio = Math.max(1.45, Math.min(devicePixelRatio, 2.4))
  const cw = Math.round(w * ratio),
    ch = Math.round(h * ratio)
  if (cw !== chart.width || ch !== chart.height) {
    chart.width = cw
    chart.height = ch
  }
  const ctx = chart.getContext('2d')
  ctx.setTransform(cw / w, 0, 0, ch / h, 0, 0)
  const from = graph(ctx, w, h, pf, s, ground, cursor, { small: compact })
  chartToWorld = (e) => {
    const p = point(e, chart, w, h)
    return from(p.x, p.y)
  }
}
function liftMap() {
  if (typeof __WEEK_ONE__ !== 'undefined' && __WEEK_ONE__) return
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.hardwareConcurrency < 4) return
  const start = performance.now()
  cancelAnimationFrame(raf)
  function frame(t) {
    if (!s.relief || mapDrag) return
    const f = Math.min(1, (t - start) / 460),
      v = 1 - (1 - f) ** 3
    if (f >= 1) {
      raf = 0
      base()
      trace()
      return
    }
    base(true, Math.max(0, s.tilt * v), s.bearing * v)
    trace(true)
    raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)
}
function reveal() {
  if (!s.reveal) {
    adjust(() => {
      s.reveal = true
      s.relief = true
    })
    cursor = null
    update()
  } else if (!s.relief) {
    s.relief = true
    info()
  }
  liftMap()
  if (!raf) {
    base()
    trace()
  }
}
function flat() {
  if (!s.relief) return
  s.relief = false
  update()
}
function info() {
  const shown = s.reveal
  $('#location').innerHTML = '<span>' + esc(s.title) + '</span>' + ic('ChevronDown', 20)
  $('#challenge').textContent = describeLesson(s.title)
  $('#mapPane').classList.toggle('dimensional', s.relief)
  $('[data-do=flatMap]').setAttribute('aria-pressed', String(!s.relief))
  $('[data-do=raised]').setAttribute('aria-pressed', String(s.relief))
  $('#mapZoom').hidden = s.relief
  $('[data-do=in]').disabled = view.w <= 900
  $('[data-do=outward]').disabled = view.w >= EAST - WEST
  $('.resetNorth').hidden = !s.relief
  $('#mapHint').innerHTML = s.relief
    ? ic('Rotate3D', 18) + '<span>拖動地形旋轉視角，沿剖面讀取高度。</span>'
    : ic('Move', 18) + '<span>拖 A、B 或劃新線。</span>'
  $('[data-do=editLine]').hidden = !s.relief
  $('[data-do=swap]').hidden = s.relief
  $('#chartIntro').textContent = shown
    ? pf.blocked
      ? '紅點是最先受阻的位置。紅線表示山坡高於視線的路段。'
      : '視線全程沒有穿過地面，所以從 A 能看見 B。'
    : '沿 A、B 連線切開山地，從側面看地面的起伏。'
  $('#chartKey').innerHTML =
    (shown ? '<span class="lineKey">地面</span>' : '') +
    '<span class="lineKey sight">視線</span>' +
    (shown && pf.blocked ? '<span class="lineKey blocked">受阻</span>' : '') +
    (!shown || result ? '<span class="lineKey drawn">預測</span>' : '') +
    (shown ? '' : btn('clearSketch', '清除', 'RotateCcw', 'slim flat'))
  $('#cross').classList.toggle('predicting', !shown)
  const verdict = pf.blocked ? '視線受阻' : '未見地形遮擋'
  const status = s.prediction
    ? s.prediction === (pf.blocked ? 'blocked' : 'clear')
      ? '判斷與模型一致'
      : pf.blocked ? '從紅點開始，看看哪一段山坡高於視線。' : labText('labSeeLine')
    : ''
  const end = (tag, z, h) =>
    `<div class="endZ"><i>${tag}</i><div><small>地面 ${m(z)}</small><b>離地 ${round(h)} m</b></div></div>`
  const section = `<div class="ends">${end('A', pf.start - s.eyeA, s.eyeA)}${end('B', pf.end - s.eyeB, s.eyeB)}</div>`
  const header = `<div class="spread"><h2>${shown ? '核對結果' : '你的預測'}</h2><span class="pill">${metres(pf.length)}</span></div>`
  $('#stats').innerHTML = shown
    ? `${header}
   <div class="reading ${pf.blocked ? 'blocked' : ''}"><div class="line">${ic(pf.blocked ? 'EyeOff' : 'Eye', 23)}<h2 tabindex="-1">${verdict}</h2></div>
    <p>${pf.blocked ? '由 A 起約 ' + metres(pf.first.dist) + '，地形開始高於視線。' : '按模型推算，兩個觀察點之間沒有地形遮擋。'}</p>
    ${status ? '<b>' + status + '</b>' : ''}</div>
   <div class="measureList">
   ${pf.first ? `<button data-do="goFirst"><span><i class="hot"></i>最先受阻</span><b>${metres(pf.first.dist)}${ic('ChevronRight', 17)}</b></button>` : ''}
   <button data-do="goPeak"><span><i></i>剖面最高點</span><b>${m(pf.peak.z)}${ic('ChevronRight', 17)}</b></button>
   ${pf.blocked ? `<button data-do="goWorst"><span><i></i>高於視線最多</span><b>${gapMetres(pf.worst.diff)}${ic('ChevronRight', 17)}</b></button>` : ''}</div>
   ${result ? `<button class="predictionDetail wide" data-do="mismatch">${ic('Crosshair', 17)}找出預測與模型相差最大的位置</button>` : ''}
   ${section}
   ${btn('levels', '調整觀察高度', 'Settings2', 'wide flat')}
   <div class="actionsEnd">${btn('guess', '重新預測', 'Pencil', 'wide primary') + btn('locate', '換一道題', 'RefreshCcw', 'wide')}</div>`
    : `${header}
   <div class="reading"><h2>從 A 能看見 B 嗎？</h2><p>把 A 和 B 的眼睛連成一直線。中間有山坡高於這條線嗎？</p></div>
   ${section}
   <div class="wrap ballot">${btn('vote', '會受阻', 'EyeOff', '', 'data-vote="blocked" aria-pressed="' + (s.prediction === 'blocked') + '"') + btn('vote', '看得見', 'Eye', '', 'data-vote="clear" aria-pressed="' + (s.prediction === 'clear') + '"')}</div>
   ${btn('reveal', '核對視線', 'ScanLine', 'primary wide huge')}
   <p class="fine">${s.prediction ? '已選「' + (s.prediction === 'clear' ? '看得見' : '會受阻') + '」，核對後可比較結果。' : '先選一個答案，或直接核對視線。'}</p>`
  reading()
}
function reading() {
  const foot = $('#chartFoot')
  if (!s.reveal) {
    foot.innerHTML = ic('Pencil', 16) + (cursor !== null
      ? '距 A ' + metres(cursor * pf.length) + '　預測高度 ' + s.guess[Math.round(cursor * (s.guess.length - 1))] + ' m'
      : s.guess.some(z => z !== null) ? '紫線是你的預測。可局部重畫，或核對視線。' : '向右看距離，向上看高度。拖動或用方向鍵畫山形。')
    return
  }
  if (cursor === null) {
    foot.innerHTML = ic('ScanLine', 17) + '沿剖面移動，對照地圖上的位置和視線高度。'
    return
  }
  const r = pf.read(cursor)
  const gap = r.diff === 0 ? '與視線同高' : (r.diff > 0 ? '高於' : '低於') + '視線 <b>' + gapMetres(r.diff, 1) + '</b>'
  foot.innerHTML = `<span>距 A <b>${metres(r.dist)}</b></span><span>地面 <b>${m(r.z)}</b></span><span>視線 <b>${m(r.line)}</b></span><span>坡度 <b>${r.slope > 0 ? '+' : ''}${round(r.slope)}°</b></span><span>${gap}</span>`
}
function pointAt(t) {
  cursor = clip(t, 0, 1)
  if (!$('#mapPane').dataset.scope || $('#mapPane').dataset.scope === 'plan' || $('.scopeLayer')?.hidden) trace()
  chartDraw()
  reading()
}
function refreshLine() {
  pf = profile(at, s.a, s.b, s.eyeA, s.eyeB)
  result = null
  cursor = null
  trace()
  chartDraw()
}
function cancelMap() {
  cancelAnimationFrame(mapFrame)
  mapFrame = 0
  if (!mapDrag) return
  s = mapDrag.old
  mapDrag = null
  update()
}
function wireMap() {
  const xy = (e) => {
    const { x, y } = point(e, overlay, W, H)
    return [clip(x, 0, W), clip(y, 0, H)]
  }
  const metric = (p) => world(view, clip(p[0] / W, 0.025, 0.975), clip(p[1] / H, 0.055, 0.95)).map(Math.round)
  overlay.onpointerdown = (e) => {
    if (!e.isPrimary || mapDrag || profileDrag || e.button !== 0) return
    cancelAnimationFrame(raf)
    raf = 0
    const p = xy(e),
      da = dist(p, handles.a),
      db = dist(p, handles.b)
    const kind = s.relief ? 'orbit' : Math.min(da, db) < (small ? 104 : 70) ? (da <= db ? 'a' : 'b') : 'both'
    mapDrag = { id: e.pointerId, start: p, old: state(), kind }
    overlay.setPointerCapture(e.pointerId)
    if (s.relief) {
      base()
      trace()
    }
  }
  overlay.onpointermove = (e) => {
    const d = mapDrag
    if (!d || d.id !== e.pointerId) return
    const p = xy(e)
    if (dist(d.start, p) < 3) return
    if (d.kind === 'orbit') {
      s.bearing = spin(d.old.bearing + (p[0] - d.start[0]) * 0.235)
      s.tilt = clip(d.old.tilt + (p[1] - d.start[1]) * 0.09, 25, 77)
      if (!mapFrame)
        mapFrame = requestAnimationFrame(() => {
          mapFrame = 0
          if (mapDrag) {
            base(true)
            trace(true)
          }
        })
    } else {
      const a = d.kind === 'both' ? metric(d.start) : d.kind === 'a' ? metric(p) : s.a
      const b = d.kind === 'a' ? s.b : metric(p)
      if (dist(a, b) < 75) return
      s.a = a
      s.b = b
      clearGuess()
      if (!mapFrame)
        mapFrame = requestAnimationFrame(() => {
          mapFrame = 0
          if (mapDrag) refreshLine()
        })
    }
  }
  overlay.onpointerup = (e) => {
    if (mapDrag?.id !== e.pointerId) return
    const d = mapDrag
    mapDrag = null
    cancelAnimationFrame(mapFrame)
    mapFrame = 0
    if (d.kind === 'orbit') {
      base()
      trace()
      return
    }
    if (d.kind === 'both' && dist(d.start, xy(e)) < 10) say('在圖上從 A 拖到 B，最少 75 米。')
    remember(d.old)
    update()
  }
  overlay.onpointercancel = cancelMap
  overlay.onlostpointercapture = (e) => {
    if (e.pointerId === mapDrag?.id) cancelMap()
  }
  $('#mapPane').onkeydown = (e) => {
    if (e.target !== $('#mapPane') || e.metaKey || e.ctrlKey || e.altKey) return
    const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]
    if (!dir) return
    e.preventDefault()
    if (s.relief) {
      s.bearing = spin(s.bearing + dir[0] * 8)
      s.tilt = clip(s.tilt - dir[1] * 4, 25, 77)
      base()
      trace()
    } else {
      const key = e.shiftKey ? 'b' : 'a'
      const next = s[key].map((x, i) => x + dir[i] * 15)
      if (!inside(view, next, 0.01) || dist(next, e.shiftKey ? s.a : s.b) < 75) return
      adjust(() => {
        s[key] = next
        clearGuess()
      })
      cursor = null
      update()
    }
  }
}
function wireChart() {
  // Scrolling to a result can move the chart under a stationary pointer.
  // Compare viewport coordinates because WebKit can report zero movement
  // even when the mouse really does move. Touch and pen drags still own the chart.
  let lastX, lastY, stationary
  const trackPointer = (e) => {
    if (!e.isPrimary) return
    stationary = e.clientX === lastX && e.clientY === lastY
    lastX = e.clientX
    lastY = e.clientY
  }
  for (const type of ['pointerdown', 'pointermove', 'pointerup'])
    document.addEventListener(type, trackPointer, { capture: true, passive: true })
  chart.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0 || mapDrag || profileDrag) return
    $('#chartFoot').removeAttribute('aria-live')
    chart.setPointerCapture(e.pointerId)
    const pos = chartToWorld(e)
    profileDrag = { id: e.pointerId, pos, old: state() }
    if (!s.reveal) sketch(s.guess, pos, pos)
    pointAt(pos[0])
  }
  chart.onpointermove = (e) => {
    const d = profileDrag
    if (d && d.id !== e.pointerId) return
    if (s.reveal && (d || e.pointerType === 'mouse') && !mapDrag) {
      if (!d && stationary) return
      pointAt(chartToWorld(e)[0])
      return
    }
    if (!d || s.reveal) return
    const pos = chartToWorld(e)
    sketch(s.guess, d.pos, pos)
    d.pos = pos
    pointAt(pos[0])
  }
  chart.onpointerup = (e) => {
    if (e.pointerId !== profileDrag?.id) return
    remember(profileDrag.old)
    profileDrag = null
    if (!s.reveal) {
      cursor = null
      if ($('#mapPane').dataset.scope !== 'model') trace()
      reading()
    }
  }
  chart.onpointercancel = chart.onlostpointercapture = (e) => {
    if (e.pointerId !== profileDrag?.id) return
    s = profileDrag.old
    profileDrag = null
    cursor = null
    trace()
    chartDraw()
    reading()
  }
  chart.onkeydown = (e) => {
    if (profileDrag || mapDrag || e.altKey || e.ctrlKey || e.metaKey) return
    const dx = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft')
    const dy = Number(e.key === 'ArrowUp') - Number(e.key === 'ArrowDown')
    if (!dx && (!dy || s.reveal)) return
    e.preventDefault()
    $('#chartFoot').setAttribute('aria-live', 'polite')
    if (s.reveal) {
      pointAt((cursor ?? 0) + dx * Math.max(1 / 150, 15 / pf.length))
      return
    }
    // Draw on the same 145-point grid as the pen, using only the pupil's estimate.
    const n = s.guess.length - 1
    const i = Math.round((cursor ?? 0) * n)
    const j = clip(i + dx * (e.shiftKey ? 1 : 6), 0, n)
    const z = s.guess[i] ?? Math.round(pf.start - s.eyeA)
    const { lo, hi } = graphScale(chart.clientWidth, chart.clientHeight, pf, ground, chart.clientWidth < 550)
    const height = clip((s.guess[j] ?? z) + dy * (e.shiftKey ? 1 : 10), Math.max(-100, lo), Math.min(2100, hi))
    adjust(() => sketch(s.guess, [i / n, z], [j / n, height]))
    pointAt(j / n)
  }
}
function zoom(factor) {
  const width = clip(Math.round(view.w * factor), 900, EAST - WEST)
  const next = windowAt(...s.center, width)
  if (!inside(next, s.a, 0.02) || !inside(next, s.b, 0.02)) {
    const a = screen(view, s.a),
      b = screen(view, s.b)
    const na = world(next, ...a).map(Math.round),
      nb = world(next, ...b).map(Math.round)
    if (dist(na, nb) < 75) return say('再放大會令剖面線短於 75 米。')
    adjust(() => {
      s.width = width
      s.center = [next.x, next.y]
      s.a = na
      s.b = nb
      clearGuess()
    })
    cursor = null
    say('兩端會超出地圖，已按新比例縮短剖面線。可按「復原」。')
  } else
    adjust(() => {
      s.width = width
      s.center = [next.x, next.y]
    })
  update()
}
function change(next) {
  const old = state()
  s = structuredClone(next)
  remember(old)
  cursor = null
  update()
}
function settings() {
  const d = dialog(
    '高度及等高線',
    `<div class="stack">
  <p class="fine">觀察高度是觀察點與當地地面的高度差，例如眼睛離地 1.6 米。改動時會重新計算遮擋。</p>
  <div class="twoFields">${['A', 'B'].map((k) => `<label class="field">${k} 觀察高度（m）<input type="number" min="0.1" max="1000" step="0.1" id="eye${k}" inputmode="decimal" value="${s['eye' + k]}"></label>`).join('')}</div>
  <div class="twoFields"><label class="field">等高距<select id="interval">${[10, 20, 50, 100].map((x) => `<option value="${x}" ${x === s.contour ? 'selected' : ''}>${x} 米</option>`).join('')}</select></label>
  <label class="field">立體垂直誇張<select id="vertical">${[1, 1.5, 2, 3].map((x) => `<option value="${x}" ${x === s.lift ? 'selected' : ''}>${x} 倍</option>`).join('')}</select></label></div>
  <label><input type="checkbox" id="letters" ${s.labels ? 'checked' : ''}>顯示地名及等高線數字</label>
  <details><summary>輸入香港 1980 方格坐標</summary>
  <div class="stack gridEntry">${['a', 'b'].map((t) => `<div class="twoFields">${['東距', '北距'].map((key, i) => `<label class="field">${t.toUpperCase()} ${key}<input type="number" step="1" id="coord${t}${i}" value="${Math.round(s[t][i])}"></label>`).join('')}</div>`).join('')}
  <p class="fine">以米為單位。兩點至少相距 75 米，改坐標會清除原有估圖。</p></div></details>
  <p class="fine">立體誇張只影響顯示。視線用原來高度計，坡度按剖面方向相鄰約 15 米估算。</p></div>`,
    { foot: btn('close', '取消') + btn('confirmLevels', '更新', 'Check', 'primary') },
  )
  const value = (q) => ($(q, d).value === '' ? NaN : Number($(q, d).value))
  onActions(
    {
      confirmLevels: () => {
        const eyeA = value('#eyeA'),
          eyeB = value('#eyeB')
        ensure(
          [eyeA, eyeB].every((x) => x >= 0.1 && x <= 1000),
          '觀察高度要介乎 0.1 至 1000 米。',
        )
        const [a, b] = ['a', 'b'].map((t) => [0, 1].map((i) => Math.round(value('#coord' + t + i))))
        ensure(
          [a, b].every(([x, y]) => x >= WEST && x <= EAST && y >= SOUTH && y <= NORTH),
          '坐標超出高度格網。請檢查東距及北距。',
        )
        ensure(dist(a, b) >= 75, '兩點最少要相距 75 米。')
        const moved = dist(a, s.a) >= 1 || dist(b, s.b) >= 1
        const next = moved ? forPair(a, b, '自訂剖面') : state()
        ensure(next, '兩點太遠，請縮短南北距離。')
        Object.assign(next, {
          eyeA: round(eyeA),
          eyeB: round(eyeB),
          contour: value('#interval'),
          lift: value('#vertical'),
          labels: $('#letters', d).checked,
        })
        if (moved) next.reveal = s.reveal
        if (eyeA !== s.eyeA || eyeB !== s.eyeB) next.prediction = ''
        d.close()
        change(next)
      },
    },
    d,
  )
}
let overview
function indexMap() {
  if (overview) return overview
  const c = canvas(960, Math.round((960 * (NORTH - SOUTH)) / (EAST - WEST))),
    g = c.getContext('2d')
  const px = g.createImageData(c.width, c.height)
  for (let y = 0, i = 0; y < c.height; y++)
    for (let x = 0; x < c.width; x++, i += 4) {
      const e = WEST + (x / c.width) * (EAST - WEST),
        n = NORTH - (y / c.height) * (NORTH - SOUTH)
      const v = at(e, n),
        f = clip(v / 650, 0, 1)
      const shade = clip((at(e + 75, n - 75) - v) * 0.5 || 0, -48, 46)
      px.data[i] = v === 0 ? 200 : 147 - 85 * f + shade * 0.8
      px.data[i + 1] = v === 0 ? 231 : 200 - 94 * f + shade
      px.data[i + 2] = v === 0 ? 236 : 156 - 79 * f + shade * 0.8
      px.data[i + 3] = 255
    }
  g.putImageData(px, 0, 0)
  overview = c
  return c
}
function locate() {
  const current = locationIndex(s)
  const d = dialog(
    '選擇地區或練習',
    `<div class="stack">
  <div class="searchPlace line">${ic('Search')}<input type="search" placeholder="輸入中英文地名，例如鳳凰山" id="searchArea" aria-label="搜尋香港地名" autocomplete="off" maxlength="80"></div>
  <div id="from" hidden></div><div id="matches" hidden></div>
  <div id="picks">
   <div class="regions">${locations.map(([title, desc], i) => `<button data-do="lesson" data-i="${i}"${i === current ? ' aria-current="true"' : ''}><b>${title}</b><small>${desc}</small></button>`).join('')}</div>
   <h3>或在全港地圖上選擇中心點</h3>
   <div class="indexMap"><canvas id="territory" aria-label="香港全境位置圖，按地圖選擇範圍"></canvas><div class="stack">
   <label class="field">圖闊<select id="districtWidth">${[1.5, 3, 5, 8, 12, 22, 35, 60].map((n) => `<option value="${n * 1000}" ${n === 5 ? 'selected' : ''}>${n} km</option>`).join('')}</select></label>
   <div class="fine" id="coords"></div>${btn('jumpArea', '使用這個範圍', 'Crosshair', 'tint')}</div></div>
  </div><p class="fine">地政總署地名庫 · ${places.length.toLocaleString('en')} 個位置。山名、村名等均以參考點標示，未必對應最高點。${credit}</p></div>`,
    { cls: 'large regionDialog' },
  )
  const q = (selector) => $(selector, d),
    el = q('#territory'),
    src = indexMap()
  let center = s.center.slice(),
    from = null
  el.width = src.width
  el.height = src.height
  const mapAt = ([x, y]) => [
    ((x - WEST) / (EAST - WEST)) * el.width,
    ((NORTH - y) / (NORTH - SOUTH)) * el.height,
  ]
  function paint() {
    const ctx = el.getContext('2d')
    ctx.drawImage(src, 0, 0)
    const v = windowAt(...center, +q('#districtWidth').value)
    const [x, y] = mapAt([v.x, v.y]),
      w = (v.w / (EAST - WEST)) * el.width,
      h = (v.h / (NORTH - SOUTH)) * el.height
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 9
    ctx.strokeRect(x - w / 2, y - h / 2, w, h)
    ctx.lineWidth = 5
    ctx.strokeStyle = '#aa3a17'
    ctx.strokeRect(x - w / 2, y - h / 2, w, h)
    ctx.font = 'bold 27px sans-serif'
    ctx.fillStyle = '#193d39'
    for (const [txt, x, y] of [
      ['大嶼山', 135, 557],
      ['香港島', 529, 555],
      ['九龍', 518, 420],
      ['西貢', 760, 357],
      ['大埔', 515, 190],
      ['屯門', 170, 320],
    ]) {
      ctx.lineWidth = 7
      ctx.strokeStyle = '#ffffffce'
      ctx.strokeText(txt, x, y)
      ctx.fillText(txt, x, y)
    }
    q('#coords').textContent = '中心東距 ' + Math.round(v.x) + '，北距 ' + Math.round(v.y)
  }
  el.onclick = (e) => {
    const p = point(e, el)
    center = [WEST + (p.x / el.width) * (EAST - WEST), NORTH - (p.y / el.height) * (NORTH - SOUTH)]
    paint()
  }
  q('#districtWidth').onchange = paint
  paint()
  function search() {
    const str = q('#searchArea').value.trim()
    q('#from').hidden = !from
    q('#from').innerHTML = from
      ? `<div class="spread"><b>A　${esc(from.name)} → 再找 B 點</b>${btn('unpair', '取消配對', 'X', 'slim')}</div>`
      : ''
    q('#picks').hidden = !!str || !!from
    q('#matches').hidden = !str && !from
    const matches = findPlaces(places, str)
    q('#matches').innerHTML = matches.length
      ? matches
          .slice(0, 55)
          .map(
            (p) => `<div class="placeRow line">
   <button data-do="area" data-id="${p.id}" class="fill flat">${ic(from ? 'Route' : 'MapPin')}<div><b>${esc(p.name)}</b>　${esc(p.cn ? p.en : '')}<small>${esc(region(p))}　${p.x} E　${p.y} N</small></div></button>
   ${from ? '' : btn('pair', '設為 A', 'MapPinPlusInside', 'slim', 'data-id="' + p.id + '"')}</div>`,
          )
          .join('') +
        '<p class="fine">' +
        matches.length +
        ' 個結果' +
        (matches.length > 55 ? '，顯示首 55 個。請輸入更完整地名。' : '') +
        '</p>'
      : '<p>' + (!str ? '輸入另一個地名。' : '找不到結果，請嘗試輸入較短的地名。') + '</p>'
  }
  q('#searchArea').oninput = search
  function open(next) {
    d.close()
    change(next)
  }
  onActions(
    {
      lesson: (el) => open(lesson(+el.dataset.i)),
      pair: (el) => {
        from = places[+el.dataset.id]
        q('#searchArea').value = ''
        search()
        q('#searchArea').focus()
      },
      unpair: () => {
        from = null
        search()
      },
      jumpArea: () => open(studyFor('自選地區', center, +q('#districtWidth').value)),
      area: (el) => {
        const p = places[+el.dataset.id]
        if (from) {
          const a = [from.x, from.y],
            b = [p.x, p.y]
          ensure(dist(a, b) >= 75, '請選兩個相距至少 75 米的位置。')
          const next = forPair(a, b, (from.name + ' 至 ' + p.name).slice(0, 72))
          ensure(next, '兩點南北距離太遠，請選較近的地點。')
          open(next)
        } else open(studyFor(p.name, [p.x, p.y], p.type === 'Town' ? 9200 : 4800))
      },
    },
    d,
  )
}

function sources() {
  dialog(
    '資料及讀圖限制',
    `<div class="stack sourceNote">
 <h3>香港數碼地形模型</h3>
 <p>由地政總署 5 米方格網 DTM 每隔三點取樣，得到 15 米間距的本機格網。使用香港 1980 方格網和香港主水平基準。地形、等高線、坡度和視線遮擋都以同一份格網計算。</p>
 <p>原始產品來自 2014、2015 年航攝，2017 年出版，2019 年 3 月更新。原產品列出 90% 置信水平下高程準確度為 ±5 米。抽樣和雙線性插值會影響結果，這個數字不適用於本頁的推算值。</p>
 <h3>香港地名</h3>
 <p>來自地政總署地名資料庫的位置和名稱，保留官方名稱及可用別名。位置只供索引。藍色代表零高程區域，不代表水深或海岸測量結果。</p>
 <h3>如何判斷視線是否受阻</h3>
 <p>用兩端地面加觀察高度連成直線。程式沿直線逐格比較地面和視線的高度，找出地面首次高於視線的位置。坡度由 A 向 B 量度，正數上坡，負數下坡。立體圖用垂直誇張，剖面圖兩軸比例各自標示。</p>
 <p>只供課堂讀圖。模型可能反映當年道路或地表物件，並無處理現時樹木、樓宇、工程、大氣或地球曲率。數米內的差別尤其不可靠，切勿用於判斷現場通視、遠足路線或安全狀況。</p>
 <div class="sourceLinks"><a rel="noreferrer" target="_blank" href="https://www.landsd.gov.hk/tc/spatial-data/open-data/kf_dtm.html">地政總署地形模型規格 ↗</a>
 <a rel="noreferrer" target="_blank" href="https://data.gov.hk/en-data/dataset/hk-landsd-openmap-landsd-geographic-name/resource/80fb7aa4-a7b9-4e10-8292-87ca1a224198">地名資料庫 ↗</a>
 <a rel="noreferrer" target="_blank" href="https://data.gov.hk/tc/terms-and-conditions">資料使用條款 ↗</a></div>
 <p class="fine">${credit}</p></div>`,
  )
}
function offscreenMap(sheet = false) {
  const c = canvas(W, H),
    g = c.getContext('2d')
  const v = sheet ? { ...s, relief: false, reveal: false } : s
  const scene = v.relief ? relief(ground, v.bearing, v.tilt, v.lift) : plan(ground)
  const base = canvas(W, H),
    layer = canvas(W, H)
  base.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(scene.pixels.buffer), W, H), 0, 0)
  mapOverlay(layer.getContext('2d'), v, ground, scene.project, places, pf, null, { paper: sheet })
  g.fillStyle = '#fff9ee'
  g.fillRect(0, 0, W, H)
  g.drawImage(base, 0, 0)
  g.drawImage(layer, 0, 0)
  return c
}
function offscreenChart(blank = false) {
  const c = canvas(W, 316),
    g = c.getContext('2d')
  g.scale(1.38, 1.38)
  graph(g, W / 1.38, 316 / 1.38, pf, { ...s, reveal: !blank }, ground, null, { blank })
  return c
}
function explain() {
  return (
    '水平距離 ' +
    metres(pf.length) +
    '。A、B 地面約 ' +
    m(pf.start - s.eyeA) +
    '、' +
    m(pf.end - s.eyeB) +
    '，觀察高度分別為 ' +
    s.eyeA +
    ' m、' +
    s.eyeB +
    ' m。'
  )
}
function finding() {
  return (
    (pf.blocked
      ? '由 A 起約 ' + metres(pf.first.dist) + ' 開始受阻，地形最多高於視線 ' + gapMetres(pf.worst.diff) + '。'
      : '模型內未見地形阻擋。') +
    '剖面最高約 ' +
    m(pf.peak.z) +
    '。'
  )
}
function worksheet(both = false) {
  const image = offscreenMap(true).toDataURL()
  const pages = (both ? [false, true] : [false]).map(
    (show) => `<section class="geographyPaper">
  ${worksheetHead('地理　/　地圖閱讀', show)}<div class="lessonTitle"><h2>${esc(s.title)}</h2>${show ? '' : worksheetName}</div>
  <p>由 A 向 B 畫地形剖面，標記視線最先受阻的位置。如沒有遮擋請註明。</p>
  <img class="planPaper" src="${image}" alt="等高線圖">
  <p>${esc(explain())}</p>
  <img class="graphPaper" src="${offscreenChart(!show).toDataURL()}" alt="剖面圖">
  ${show ? '<p><b>' + esc(finding()) + '</b><br>實線代表地面，虛線代表 A 至 B 的視線。</p>' : '<b>判斷及理據</b><div class="writeLines"></div><div class="writeLines"></div>'}
  <footer>${credit}<br>${caution}　地形源自 2014–15 年航攝，未計現時建築、天氣及地球曲率。</footer>
 </section>`,
  )
  printHTML(pages.join(''))
}
async function snapshot() {
  const c = canvas(1380, 1452),
    g = c.getContext('2d')
  g.fillStyle = '#fffdf8'
  g.fillRect(0, 0, c.width, c.height)
  const text = (str, x, y, size, bold = 500, color = '#153549', max = 1260) => {
    g.font = bold + ' ' + size + 'px -apple-system,"PingFang HK",sans-serif'
    g.fillStyle = color
    g.fillText(str, x, y, max)
  }
  text('Open Starling 365　 /　 ' + meta.name, 60, 50, 23, 690, '#007568')
  text(s.title, 60, 112, 47, 720, '#153549', 920)
  text(s.relief ? '立體圖' : '等高線圖', 1150, 104, 30, 680, '#007568')
  g.drawImage(offscreenMap(), 60, 140)
  text(explain(), 60, 932, 25)
  g.drawImage(offscreenChart(!s.reveal), 60, 950)
  text(s.reveal ? finding() : '由 A 到 B 會有地形遮擋嗎？試畫出山勢。', 60, 1310, 28, 700)
  text(credit, 60, 1370, 19, 500, '#455f67')
  text(caution + '　資料來自 2014–15 航攝，未計現時建築、天氣和地球曲率。', 60, 1407, 19, 500, '#455f67')
  download('香港地形-' + s.title + '.png', await asBlob(c))
}
function csv() {
  const cell = (x) => '"' + String(x).replaceAll('"', '""') + '"'
  const content = [
    [credit],
    [caution],
    [
      '水平距離_m',
      '香港1980_東距_m',
      '香港1980_北距_m',
      '地面高程_m',
      '視線高程_m',
      '地面減視線_m',
      '沿線坡度_deg',
    ],
  ]
  for (const v of pf.path) {
    const r = pf.read(v.t)
    content.push([v.dist, r.x, r.y, r.z, r.line, r.diff, r.slope].map((x, i) => round(x, i === 6 ? 2 : 6)))
  }
  download(
    '地形剖面-' + s.title + '.csv',
    '\ufeff' + content.map((r) => r.map(cell).join(',')).join('\r\n'),
    'text/csv;charset=utf-8',
  )
}
function portableStudy() {
  const data = Object.fromEntries(Object.keys(lesson(0)).map((key) => [key, s[key]]))
  return { ...data, source: credit, limitations: caution }
}
// A late account reply may arrive while the map DOM is detached.
let waitingStudy
export function resumeStudy() {
  if (!waitingStudy) return
  const next = waitingStudy
  waitingStudy = null
  resetStudy(next, true)
  touch()
}
function readStudy(v) {
  ensure(validStudy(v))
  // The height controls, threshold search and lesson codes all use
  // tenths of a metre. Finer imported settings could change the
  // verdict without changing either displayed height.
  ensure(
    [v.eyeA, v.eyeB].every((h) => h === round(h)),
    '練習檔的離地高度只支援 0.1 米的倍數。請檢查 A、B 兩點，原有練習已保留。',
  )
  const scope = windowAt(...v.center, v.width)
  ensure(inside(scope, v.a) && inside(scope, v.b), '剖面兩端必須位於圖內。')
  return v
}

function registerStudy() {
  keeps('profile', {
    data: () => waitingStudy ?? portableStudy(),
    read: readStudy,
    put(value) {
      if (!document.body.classList.contains('ridge')) {
        waitingStudy = value
        return
      }
      resetStudy(value, true)
      touch()
    },
  })
}
function save() {
  saveWork(portableStudy(), '地形練習-' + s.title)
}
function exports() {
  const d = dialog(
    '匯出這條剖面',
    `<div class="menu-list">${btn('myFile', '保留我的預測線和判斷', 'Save') + btn('poster', '目前地圖及剖面 PNG', 'Image') + (s.reveal ? btn('csv', '剖面數據 CSV', 'Sheet') : '') + '<div class="rule"></div>' + btn('print', '列印練習紙', 'Printer') + btn('duplex', '列印練習及解說', 'BookOpenCheck')}</div><p class="fine">練習檔可在「檔案」重新開啟。練習紙會隱藏剖面答案。</p>`,
    { cls: 'narrow' },
  )
  onActions(
    {
      myFile: () => {
        d.close()
        save()
      },
      poster: () => {
        d.close()
        return snapshot()
      },
      csv: () => {
        d.close()
        csv()
      },
      print: () => {
        d.close()
        worksheet()
      },
      duplex: () => {
        d.close()
        worksheet(true)
      },
    },
    d,
  )
}
function wire() {
  wireMap()
  wireChart()
  shortcuts({ save, undo })
  onActions({
    save,
    read: () => openWork((value) => resetStudy(readStudy(value), true)),
    undo: () => undo(),
    redo: () => undo(true),
    source: sources,
    levels: settings,
    locate,
    out: exports,
    printBoth: () => worksheet(true),
    flatMap: flat,
    editLine: flat,
    raised: reveal,
    reveal: () => {
      reveal()
      $('#stats .reading h2').focus({ preventScroll: true })
    },
    north: () => {
      s.bearing = 0
      s.tilt = 61
      keptChanged()
      update()
    },
    guess: () => {
      adjust(() => {
        s.reveal = false
        s.relief = false
        clearGuess()
      })
      cursor = null
      update()
    },
    clearSketch: () => {
      cursor = null
      adjust(() => {
        s.guess.fill(null)
      })
      chartDraw()
      reading()
    },
    vote: (el) => {
      adjust(() => {
        s.prediction = el.dataset.vote
      })
      info()
      $(`[data-vote="${s.prediction}"]`).focus({ preventScroll: true })
    },
    in: () => zoom(0.72),
    outward: () => zoom(1 / 0.72),
    swap: () => {
      adjust(() => {
        ;[s.a, s.b] = [s.b, s.a]
        ;[s.eyeA, s.eyeB] = [s.eyeB, s.eyeA]
        s.guess.reverse()
      })
      cursor = null
      update()
    },
    goFirst: () => {
      if (pf.first) pointAt(pf.first.t)
    },
    goPeak: () => pointAt(pf.peak.t),
    goWorst: () => pointAt(pf.worst.t),
    mismatch: () => {
      if (result) {
        pointAt(result.worst.t)
        say(
          '你在這裏估' +
            (result.worst.delta > 0 ? '高' : '低') +
            '了約' +
            m(Math.abs(result.worst.delta)) +
            '。',
        )
      }
    },
  })
  // Resizing a canvas inside the grid can change its intrinsic dimensions.
  // Wait for layout to settle before updating the backing store.
  let resizeFrame = 0
  new ResizeObserver(() => {
    if (resizeFrame || !ground || !chart.isConnected) return
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0
      if (!chart.isConnected) return
      small = map.clientWidth < 610
      trace()
      chartDraw()
    })
  }).observe($('.geoDesk'))
}
export function start(shared) {
  frame({ body: '<div class="frame">正在本機讀取香港地形…</div>' })
  const initialize = () => {
    try {
      at = surface(shared ?? unpack(bytes(terrainBytes)))
      places = decodePlaces(bytes(nameBytes))
      main()
      resetStudy(hero())
      wire()
      registerStudy()
    } catch (e) {
      fault(e)
    }
  }
  if (shared) initialize()
  else requestAnimationFrame(initialize)
}
if (typeof __TERRAIN_LAB__ === 'undefined' || !__TERRAIN_LAB__) start()

// Optional observatory used by the Open Starling 365 classroom build. Keep the archive's own file format,
// interpolation, state history and exports authoritative. The plain build tree-shakes this API.
export function observatory(){
 let beginning
 return {
   read:()=>({s:state(),pf,at,view,ground,cursor,places,studyRevision}),
   lesson:(i,shown=false)=>{resetStudy({...lesson(i),reveal:shown,relief:shown})},
   press:pointAt,
   view3d:()=>{if(!s.relief&&s.reveal){s.relief=true;update()}},
   plan:flat,
   previewHeight(h){
    if(!s.reveal||!Number.isFinite(h))return
    beginning??=state()
    s.eyeB=clip(Math.round(h*10)/10,.1,1000)
    s.prediction=''
    pf=profile(at,s.a,s.b,s.eyeA,s.eyeB)
    result=score(pf,s.guess)
    info()
    trace()
    chartDraw()
   },
   commitHeight(){if(beginning){remember(beginning);beginning=null}},
   reopen:resetStudy
 }
}
