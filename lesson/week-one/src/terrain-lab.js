// icons: Sun CloudRain TrainFront Mountain Droplets Flag CalendarDays Database Sunrise Sunset SunMedium Moon ChartSpline Ruler ExternalLink Compass Landmark Shovel Scan Minus Plus CircleDashed
import { studio, logo } from './terrain/studio.js'
import { challenges } from './terrain/quest.js'
import studioCSS from './terrain/studio.css' with { type: 'text' }
import viewsCSS from './terrain/views.css' with { type: 'text' }
import learningCSS from './terrain/learning.css' with { type: 'text' }
import questCSS from './terrain/quest.css' with { type: 'text' }
import { load as loadWater } from '../../watershed/src/data.js'
import * as ridge from '../../first-five/src/ridge.js'
import * as rain from '../../watershed/src/index.js'
import { extend as sightlines } from './ridge.js'
import { extend as waterways } from './rain.js'
import { mount } from './kit.js'
import { $, icon, selectTerrainMode, tell } from './dom.js'
import { page } from './lineup.js'
import { forPair } from '../../first-five/src/lessons.js'
import { unpack, validStudy, profile } from '../../first-five/src/elevation.js'
import terrain from '../../first-five/art/terrain.deflate'
import { closestLand } from '../../watershed/src/water.js'
import { east, north } from '../../watershed/src/grid.js'
import { questionHeader } from '../../watershed/src/practice.js'
import base from '../../first-five/src/base.css' with { type: 'text' }
import geography from '../../first-five/src/ridge.css' with { type: 'text' }
import hydro from '../../watershed/src/index.css' with { type: 'text' }
import kit from './kit.css' with { type: 'text' }
import board from './board.css' with { type: 'text' }
import sight from './ridge.css' with { type: 'text' }
import water from './rain.css' with { type: 'text' }

// One elevation grid. Each experiment keeps its own live controls, drawing and undo history.
// Only the current experiment belongs to the document, including during print and projection.
function readGrid(data) {
  const raw = atob(data)
  const bytes = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
  return unpack(bytes)
}
const heights = readGrid(terrain)
const app = $('#app')
const standalone = document.documentElement.hasAttribute('data-terrain-menu')
if (standalone) {
  const favicon = document.querySelector('link[rel="icon"]')
  if (favicon) favicon.href = 'data:image/svg+xml,' + encodeURIComponent(logo)
}
const styles = document.createElement('style')
document.head.append(styles)
const modes = {
  ridge: { title: '地形與視線', symbol: 'Mountain', css: [base, geography, kit, board, sight] },
  rain: { title: '雨水與集水區', symbol: 'Droplets', css: [hydro, kit, board, water] },
}
let active,
  sharedModel,
  mapVisited = false,
  pendingTransfer = false
const model = () => (sharedModel ??= loadWater(heights))
const quest = challenges(
  (code, i) => {
    pendingTransfer = i === 1 || i === 2
    switchTo(code === 'R01' ? 'ridge' : 'rain', true, code)
    setAddress('Q0' + (i + 1))
    window.scrollTo(0, 0)
  },
  () => {
    pendingTransfer = false
    setAddress(active)
  },
  questCSS,
)
const tasks = studio({
  css: studioCSS + viewsCSS + learningCSS,
  model,
  address: setAddress,
  back: () => {
    mapVisited = true
    setAddress(quest.active ? 'Q0' + (quest.index + 1) : active)
  },
  mapMode: () => active,
  showMap(mode) {
    mapVisited = true
    if (mode !== active) switchTo(mode)
    else setAddress(quest.active ? 'Q0' + (quest.index + 1) : active)
  },
  questActive: () => quest.active,
  questScore: () => quest.score,
  quests(close) {
    if (quest.active) {
      close()
      quest.menu()
      return
    }
    if (mapVisited && !confirm('開始七站挑戰會換上指定地點。請先另存現有地圖練習。要開始嗎？')) return
    mapVisited = true
    close()
    quest.enter(0)
  },
})
function points(mode) {
  if (mode === 'ridge') {
    const { title, a, b } = ridge.observatory().read().s
    return { title, a, b }
  }
  const { s } = rain.flightDeck()
  const xy = (i) => [east(i), north(i)]
  return { title: s.site.name, a: xy(s.p.a), b: xy(s.p.b) }
}

function transfer({ title, a, b }) {
  if (active === 'rain') {
    const { m, openSite } = rain.flightDeck()
    const first = closestLand(m, a, 90)
    const second = closestLand(m, b, 90, first)
    if (first < 0 || second < 0) return false
    openSite({
      key: 'local',
      region: '剖面端點',
      name: title,
      a: first,
      b: second,
      axis: 'ew',
      angle: 0,
      tilt: 44,
      lift: 1.55,
      question: '從剖面兩端出發，兩滴雨會在哪裏相遇？',
      task: '沿等高線找出分水嶺，再移動雨滴，觀察水路的變化。',
    })
    tell('已將 A、B 移至最近的陸地格心（每格 15 米）。')
    return true
  }
  const study = forPair(a, b, title)
  if (!validStudy(study)) return false
  try {
    profile(ridge.observatory().read().at, a, b, study.eyeA, study.eyeB)
  } catch {
    return false
  }
  modes.ridge.extra.openStudy(study)
  return true
}

function create(mode) {
  const item = modes[mode]
  if (mode === 'ridge') ridge.start(heights)
  else rain.main(heights, model())
  item.resume = mount(() => {
    item.extra = mode === 'ridge' ? sightlines(ridge) : waterways(rain)
    return item.extra
  })
  $('.mast h1').textContent = page('ridge').name
  const badge = $('.mast .logo:not(a)')
  if (standalone && badge) badge.innerHTML = logo
  const nav = document.createElement('nav')
  nav.className = 'terrainModes'
  nav.setAttribute('aria-label', '香港地形實驗室')
  for (const [key, { title, symbol }] of Object.entries(modes)) {
    const button = document.createElement('button')
    button.type = 'button'
    button.dataset.terrain = key
    button.setAttribute('aria-pressed', String(key === mode))
    button.innerHTML = icon(symbol, 18) + title
    button.onclick = () => {
      if (active !== key) switchTo(key)
    }
    nav.append(button)
  }
  const copy = document.createElement('button')
  copy.type = 'button'
  copy.className = 'terrainCopy'
  copy.innerHTML = icon('MapPin', 16) + (mode === 'rain' ? '套用剖面端點' : '套用雨滴位置')
  copy.onclick = () => {
    if (!confirm('套用位置會取代本頁的練習和作答紀錄。要繼續嗎？')) return
    if (transfer(points(mode === 'rain' ? 'ridge' : 'rain'))) setAddress(mode)
    else unavailable()
  }
  const open = document.createElement('button')
  open.type = 'button'
  open.className = 'terrainActivities'
  open.setAttribute('aria-haspopup', 'dialog')
  open.innerHTML = icon('LayoutGrid', 17) + '地形任務'
  open.onclick = () => tasks.home()
  nav.prepend(open)
  nav.append(copy)
  $('.mast').after(nav)
}

function unavailable() {
  tell(
    active === 'rain'
      ? '端點附近 90 米內沒有合適的陸地格，已保留目前水路。'
      : '剖面須相距至少 75 米，沿途亦須有高程資料。已保留目前剖面。',
  )
}
function setAddress(key) {
  // Never put a pupil's custom coordinates or responses into the address on a tab change.
  try {
    history.replaceState(history.state, '', '#' + key)
  } catch {
    /* Some file viewers disallow changing the address. */
  }
}
function switchTo(mode, linked = false, code = '') {
  const item = modes[mode]
  const prior = active
  const fresh = !item.resume
  if (prior !== mode) {
    document.dispatchEvent(new Event('wk:private'))
    for (const d of document.querySelectorAll('dialog[open]')) d.close()
    if (prior) {
      modes[prior].nodes = [...app.childNodes]
      app.replaceChildren()
    }
    $('#paper').replaceChildren()
    $('#notice').classList.remove('show')
    document.body.classList.remove('ridge', 'rain')
    document.body.classList.add(mode)
    active = mode
    selectTerrainMode(mode)
    styles.textContent = item.css
      .join('\n')
      .replace(/(?<![\d.])100(d?vh)\b/g, 'calc(100$1 - var(--dd365-inset, 0px))')
    if (fresh) create(mode)
    else {
      app.append(...item.nodes)
      item.resume()
      if (mode === 'rain') rain.flightDeck().resume()
    }
    $('.terrainModes').after(quest.host)
    $('.terrainCopy').hidden = !prior
    window.scrollTo(0, 0)
  }
  if (code || (fresh && mode === 'ridge')) {
    if (mode === 'ridge') item.extra.launch(code || 'R01')
    else rain.flightDeck().launch(code)
  }
  if (!linked) {
    if ((fresh || (pendingTransfer && mode === 'ridge')) && !transfer(points(prior))) unavailable()
    if (mode === 'ridge') pendingTransfer = false
    setAddress(quest.active ? 'Q0' + (quest.index + 1) : mode)
    $('.terrainModes [aria-pressed=true]').focus({ preventScroll: true })
  }
}
function route() {
  const key = location.hash.slice(1).toUpperCase() || (standalone ? 'TASKS' : '')
  if (key === 'TASKS' || key === 'DSE' || /^(?:DSE-)?T0[1-8]$/.test(key)) {
    if (!active) switchTo('ridge', true, 'R01')
    if (key === 'TASKS') tasks.home()
    else if (key === 'DSE') tasks.guide()
    else if (key.startsWith('DSE-')) tasks.lesson(Number(key.slice(-1)) - 1)
    else tasks.open(Number(key.slice(1)) - 1)
    return
  }
  mapVisited = true
  tasks.hide()
  if (/^Q0[1-7]$/.test(key)) {
    quest.enter(Number(key.slice(1)) - 1)
    return
  }
  quest.hide()
  pendingTransfer = false
  const waterCode = questionHeader(key)
  const legacy = location.pathname.endsWith('/rain.html') || location.search === '?terrain=rain'
  const rainMode = waterCode || key === 'RAIN' || (!key && legacy)
  const code = waterCode || key.startsWith('R0') || key.startsWith('R-') ? key : ''
  switchTo(rainMode ? 'rain' : 'ridge', true, code)
}
window.addEventListener('hashchange', route)
route()
