import { labText } from '../../../text.js'
// Eight additional field experiments. Sessions live only in this document.
import { printExercise } from './worksheet.js'
import { studyDrawing, studyObstacles } from './study-map.js'
import { curriculum, studyFor } from './learning.js'
import { hasPractice } from './study-drafts.js'
import { deckFor, initialView, strip, extras } from './views.js'
import { icon } from '../dom.js'
import { sites, dist, clamp } from './engine.js'
import { W, H, frame, ring, ink, linkProfile, pin, gold } from './atlas.js'
import { makeCover, panoramaCover } from './gallery.js'
import { hike, tunnel, towers } from './builders.js'
import { sunshine, rainstorm } from './weather.js'
import { treasure, photo } from './detectives.js'
import { coast, coastNames } from './coast.js'
import { select, esc } from './widgets.js'
import { observation, thumbnail, sheet, entry } from './journal.js'

export const catalog = [
  ['登山路線設計師', 'Route', '沿等高線改道，找出較緩的路。', '距離與坡度', hike],
  ['山影追蹤', 'Sun', '推移時間，看陽光何時照進山谷。', '日照與季節', sunshine],
  ['訊號塔選址', 'Radio', '架設三座塔，減少山後盲區。', '通視與覆蓋', towers],
  ['暴雨模擬', 'CloudRain', '截留雨水，降低水塘入流峰值。', '流域與徑流', rainstorm],
  ['海岸線變遷', 'Landmark', '對照新舊地圖，尋找昔日海岸線。', '歷史地圖 · 延伸 019', coast],
  ['地形尋寶', 'Compass', '用方位、距離和高度尋寶。', '讀圖與定位', treasure],
  ['穿山隧道工程師', 'TrainFront', '移動洞口，設計一條緩斜隧道。', '剖面與工程', tunnel],
  ['山峰偵探', 'Camera', '比對山際線，推斷拍攝位置。', '山線與視角 · 延伸 017', photo],
]
const code = (i) => 'T0' + (i + 1)
const layers = [
  '地政總署地形',
  '地政總署地形及天文台日曆',
  '地政總署地形',
  '地政總署地形、水務署水塘及天文台雨量',
  '地政總署歷史地圖、地形及建築物',
  '地政總署地形',
  '地政總署地形',
  '地政總署地形',
]
const copyright =
  '地形、地名及地圖 © 香港特別行政區政府地政總署。水塘資料來自水務署，天文及雨量資料來自香港天文台。'
const gov = 'https://data.gov.hk/en-data/dataset/'
const sources = [
  [
    '地政總署 · 數碼地形模型',
    'https://www.landsd.gov.hk/tc/spatial-data/open-data/kf_dtm.html',
    '全港 5 米格網源自 2014 至 2015 年航攝。這裏每隔三行、三欄取樣為 15 米，使用香港 1980 方格網，按香港主水平基準顯示高程。地形未必反映現況。',
  ],
  [
    '地政總署 · 地名資料庫',
    gov + 'hk-landsd-openmap-landsd-geographic-name',
    '由空間數據共享平台的 WFS 服務整理 2,706 個地名點。圖釘代表教學位置，山頂取自附近格網高點。',
  ],
  [
    '水務署 · 水塘',
    gov + 'hk-wsd-wsd9-impounding-reservoirs',
    '採用 17 個水塘的範圍。地形逐格推算的集水區不包括人工引水。',
  ],
  [
    '香港天文台 · 2027 年日出、日中天及日落',
    'https://data.weather.gov.hk/weatherAPI/opendata/opendata.php?dataType=SRS&year=2027&rformat=json',
    '使用政府開放數據 API 的離線副本，365 天均以香港時間計算。山影和可見日照時間由本程式推算。',
  ],
  [
    '香港天文台 · 2023 年 9 月暴雨',
    'https://www.hko.gov.hk/en/education/friends_hko/e-newsletter/vol91/rainstorm_tc_2023.html',
    '9 月 7 日晚上 11 時至午夜，天文台總部錄得 158.1 毫米雨量。套用到各個水塘的雨量分布及流量均為假設情境。',
  ],
  [
    '地政總署 · 九龍半島歷史地圖',
    gov + 'hk-landsd-openmap-historical-maps',
    '1892、1947、1963、1970 年圖幅依地理定位參數裁切對齊，與 Open Starling 365《這裏曾經是海嗎？》共用。紙圖變形與留白仍會影響判讀。',
  ],
  [
    '地政總署 · 建築物',
    gov + 'hk-landsd-openmap-landsd-building',
    '現代參考圖根據九龍半島局部範圍的 5,174 個簡化建築物輪廓和地形製成。',
  ],
]
function download(blob, name) {
  const url = URL.createObjectURL(blob),
    link = document.createElement('a')
  link.download = name
  link.href = url
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}
export const logo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44" aria-hidden="true" class="mark">
 <rect width="44" height="44" rx="12" fill="#075d53"/>
 <circle cx="31" cy="12" r="5.3" fill="#ffcc56"/>
 <path fill="#68d6ae" d="M4 32 17 10 31 32Z"/>
 <path fill="#f7fbef" d="M11 21 17 10 23.8 21.5 18 19 15.7 22 14 20Z"/>
 <path fill="#e4faf2" d="M13 33 27 16 40 33Z"/>
 <path fill="#2ba387" d="M27 16 40 33 29 33Z"/>
 <path d="M6 34Q14 29 22 30T38 27" stroke="#075d53" stroke-width="4" fill="none"/>
 <path d="M6 35Q14 30 22 31T38 28" stroke="#f7df8f" stroke-width="1.7" stroke-linecap="round" fill="none"/>
</svg>`
const chip = (act, ic, label, classes = '') =>
  `<button class="${classes}" data-a="${act}" aria-label="${label}" title="${label}">${icon(ic, 18)}</button>`
const dots = (n) =>
  Array.from({ length: catalog.length }, (_, i) => '<i' + (n.has(i) ? ' class="met"' : '') + '></i>').join('')
export function studio({ css, model, address, back, quests, mapMode, showMap, questActive, questScore }) {
  const dialog = document.createElement('dialog')
  dialog.id = 'terrainStudio'
  dialog.setAttribute('aria-label', '香港地形實驗室 · 地形任務')
  const host = document.createElement('div'),
    root = host.attachShadow({ mode: 'open' })
  dialog.append(host)
  const $ = (s) => root.querySelector(s)
  root.innerHTML =
    '<style>' +
    css +
    '</style><div class="wrap"><header></header><div id="body"></div><footer></footer><div id="message" role="status"></div></div>'
  document.body.append(dialog)
  const progress = new Set(),
    sessions = new Map(),
    records = [],
    covers = [],
    recent = new Map()
  let postcard = null,
    coverTimer = 0,
    view,
    deck,
    study,
    lastCard = null,
    scrollHome = 0,
    activeSession = null
  let mode = 'home',
    active = -1,
    level = 0,
    tool = null,
    raf = 0,
    timer = 0,
    sliding = false,
    inspection = null,
    toastID,
    receiptID,
    hover = null
  // Append-only notebook. A filtered file (or a cancelled download) is
  // not a receipt for all entries. Never persist student work in storage.
  let savedRecords = 0, offeredRecords = 0
  window.addEventListener('beforeunload', (event) => {
    if (savedRecords === records.length && ![...sessions.values()].some(session => hasPractice(session, true))) return
    event.preventDefault()
    event.returnValue = true
  })
  const history = []
  const rememberScreen = () => history.push(mode === 'tool' && study?.open ? 'practice' : mode)
  function message(text, warning = false) {
    clearTimeout(toastID)
    const alert = $('#message')
    alert.toggleAttribute('data-warning', warning)
    alert.textContent = text
    if (text) toastID = setTimeout(() => message(''), warning ? 4500 : 3000)
  }
  const options = (i) =>
    i === 3 ? model().lakes.map((l) => l.name) : i === 4 ? coastNames : sites.map((s) => s.name)
  // A nested dialog in a shadow tree can lose focus to the underlying
  // exercise in Safari, especially with Option-Shift-Tab. Keep its exact
  // trigger and previous inert states, including the secondary Help link.
  let manual = null
  function showManual(trigger) {
    const sheet = $('.manual')
    if (!sheet || manual) return
    const background = [...root.querySelectorAll('.wrap > header, .wrap > footer, #body > :not(.manual)')]
    const locked = background.filter((node) => !node.inert)
    const buttons = [...sheet.querySelectorAll('button')]
    sheet.showModal()
    for (const node of locked) node.inert = true
    manual = { trigger, sheet, locked, buttons }
    sheet.oncancel = (event) => {
      event.preventDefault()
      dismissManual()
    }
    sheet.onclose = () => {
      if (!sheet.open && manual?.sheet === sheet) dismissManual()
    }
    buttons[0].focus()
  }
  function dismissManual(restore = true) {
    if (!manual) return
    const { trigger, sheet, locked } = manual
    manual = null
    sheet.onclose = sheet.oncancel = null
    if (sheet.open) sheet.close()
    for (const node of locked) node.inert = false
    if (restore && trigger.isConnected) trigger.focus({ preventScroll: true })
  }
  dialog.addEventListener('keydown', (event) => {
    if (!manual || event.isComposing) return
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      if (!event.repeat) dismissManual()
    } else if (event.key === 'Tab' && !event.ctrlKey && !event.metaKey) {
      event.preventDefault()
      event.stopPropagation()
      const { buttons } = manual
      const current = buttons.indexOf(root.activeElement)
      const i = current < 0 ? 0 : (current + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length
      buttons[i].focus()
    }
  }, true)
  function stop() {
    dismissManual(false)
    sliding = false
    clearInterval(timer)
    clearTimeout(coverTimer)
    dialog.onscroll = $('#body').onscroll = null
    if (mode === 'tool') {
      study?.end(false)
      study = null
      deck?.dispose()
      tool?.a.release?.()
      if (activeSession) activeSession.scroll = $('.inspector')?.scrollTop || 0
    }
    cancelAnimationFrame(raf)
    tool?.stop?.()
    hover = null
    clearTimeout(receiptID)
    message('')
  }
  // A lesson link may open inside a cross-origin classroom frame. Let its
  // host keep keyboard focus until a user activates the embedded document.
  const canFocus = () => window === window.top || (navigator.userActivation?.hasBeenActive ?? document.hasFocus())
  function start(name) {
    stop()
    mode = name
    const home = mode === 'home'
    $('.wrap').className = 'wrap ' + mode + (mode === 'tool' ? ' ' + code(active) : '')
    const mapButton = (key, title, ic) => {
      const current = key === mapMode()
      const label = !home && current ? '返回地圖 · ' + title : title
      return `<button data-a="${current ? 'close' : 'map-' + key}" aria-label="${label}" title="${label}">${icon(ic, 18)}<span class="mapLabel">${title}</span></button>`
    }
    const inLab = home || mode === 'tool'
    const nav = inLab
      ? `<nav aria-label="實驗室">
    ${
      home
        ? '<span class="current" aria-current="page">' + icon('LayoutGrid', 17) + '地形任務</span>'
        : '<button class="back current" data-a="back">' + icon('ArrowLeft', 18) + '任務總覽</button>'
    }
    ${mapButton('ridge', '地形與視線', 'Mountain')}
    ${mapButton('rain', '雨水與集水區', 'Droplets')}</nav>`
      : `<button class="back current" data-a="back">${icon('ArrowLeft', 17)}返回</button>`
    $('header').innerHTML = `<div class="mast">
       <div class="brand">${logo}<b>香港地形實驗室</b></div>${nav}
       <div class="right">
       <button class="sourceLink" aria-label="資料來源" title="資料來源" data-a="source" ${mode === 'source' ? 'aria-current="page"' : ''}>
       ${icon('Database', 18)}<span class="wide">資料來源</span></button>
       <button class="bookLink" data-a="records" title="地形觀察簿" aria-label="地形觀察簿，${records.length} 項記錄" ${mode === 'records' ? 'aria-current="page"' : ''}>${icon('NotebookPen', 18)}
       <span class="wide">觀察簿</span><b class="count" role="status">${records.length}</b></button></div></div>`
    $('footer').innerHTML = `<span>${icon('Database', 15)}<span>${copyright}</span></span>
      <span>${icon('Info', 15)}只供教學，請勿用於實地導航。</span>`
    if (!dialog.open) {
      document.dispatchEvent(new Event('wk:private'))
      // showModal itself runs a focus step, even without autofocus.
      dialog.inert = !canFocus()
      try {
        dialog.showModal()
      } finally {
        dialog.inert = false
      }
    }
    dialog.scrollTop = 0
    $('#body').scrollTop = 0
  }
  function focus() {
    const el = $('h1')
    if (el) {
      el.tabIndex = -1
      if (canFocus()) el.focus({ preventScroll: true })
    }
  }
  function home(restore = false) {
    history.length = 0
    start('home')
    address('tasks')
    const total = progress.size
    $('#body').innerHTML = `<div class="hero">
      <div class="expedition">
        <div class="hills" aria-hidden="true"></div>
        <div class="intro"><h1>從山脊到水塘</h1>
        <p>走訪香港七個地點，追蹤雨水從山坡流向水塘的旅程。</p>
        <button data-a="quests">${icon('Waypoints', 19)}${questActive() ? (questScore() === 7 ? '查看七站成績' : '繼續七站挑戰') : '開始七站挑戰'} ${icon('ArrowRight', 17)}</button></div>
      </div>
      <div class="listing"><h2>地形任務</h2>
      <button class="guideLink" data-a="guide">${icon('GraduationCap', 18)}DSE 課題<span>對照</span>${icon('ChevronRight', 14)}</button>
      <div class="progress"><span class="ticks" aria-hidden="true">${dots(progress)}</span><span>已達標 <b>${total} / 8</b></span></div></div></div>
      <div class="cards">${catalog
        .map(
          ([title, ic, q], i) => `<button data-a="open-${i}" class="card">
      <div class="cover"><span class="code">${code(i)}</span>
      ${progress.has(i) ? '<span class="done">' + icon('CircleCheck', 14) + '已達標</span>' : ''}</div>
      <div class="text"><strong>${icon(ic, 20)}${title}</strong>${icon('ArrowUpRight', 18)}
      <span class="desc">${q}</span></div></button>`
        )
        .join('')}</div>`
    const m = model(),
      banner = $('.hills')
    postcard ??= panoramaCover(m)
    const { c, x, y, z } = postcard
    c.setAttribute('aria-hidden', 'true')
    banner.append(c)
    banner.insertAdjacentHTML(
      'beforeend',
      `<span class="summit" style="left:${x}%;top:${y}%"><b>獅子山 <em>${z} m</em></b></span>`
    )
    const slots = Array.from(root.querySelectorAll('.cover'))
    // Reuse detached canvases on return. Yield between illustrations to keep
    // the menu interactive while a slower device draws the first grid.
    for (const [i, c] of covers.entries()) if (c) slots[i].prepend(c)
    const render = () => {
      if (mode !== 'home') return
      const i = slots.findIndex((_, k) => !covers[k])
      if (i < 0) return
      const c = makeCover(m, i)
      c.setAttribute('aria-hidden', 'true')
      slots[i].prepend((covers[i] = c))
      if (i < slots.length - 1) coverTimer = setTimeout(render, 0)
    }
    render()
    if (restore) {
      dialog.scrollTop = scrollHome
      if (lastCard != null) $('[data-a="open-' + lastCard + '"]').focus({ preventScroll: true })
      else focus()
    } else focus()
  }
  function guide(returning = false) {
    if (!returning) rememberScreen()
    start('guidebook')
    address('DSE')
    $('#body').innerHTML = curriculum(catalog)
    focus()
  }
  function docs(returning = false) {
    if (mode === 'source') return
    if (!returning) rememberScreen()
    start('source')
    const icons = ['Mountain', 'MapPin', 'Droplets', 'Sunrise', 'CloudRain', 'Map', 'Landmark']
    $('#body').innerHTML = `<section class="sources">
      <div class="pageHead"><div><h1>政府資料與教學推算</h1>
      <p>地圖和實驗可離線使用。只有開啟原始資料連結時才需要上網。</p></div>
      <span class="cached">${icon('Database', 16)}7 項內置資料</span></div>
      <div class="referenceList">${sources
        .map(
          ([name, href, text], i) => `
        <div class="data">${icon(icons[i], 22)}<div><a target="_blank" rel="noreferrer noopener" href="${esc(href)}">${name}${icon('ExternalLink', 15)}</a>
         <span>${text}</span></div></div>`
        )
        .join('')}</div>
      <h2>這些數值怎樣解讀？</h2><p>路線、通視、山影、雨水流向、集水區、隧道及山線由本程式計算。寶藏、機位、配水目標和工程條件由 Open Starling 365 設計，政府沒有核證推算結果。</p><p>原始資料的知識產權由政府及有關機構保留。<a target="_blank" rel="noreferrer noopener" href="https://data.gov.hk/tc/terms-and-conditions">資料一線通使用條款 ↗</a></p>
       <button data-a="back" class="hot">${icon('ArrowLeft', 16)}返回</button>
      </section>`
    focus()
  }
  function notebook(returning = false) {
    if (mode === 'records') return
    if (!returning) rememberScreen()
    start('records')
    const filtered = new Set(records.map((r) => r.index))
    const list = Array.from(filtered).sort((a, b) => a - b)
    const menu =
      list.length > 1
        ? `<label class="filter">顯示<select data-i="filter" aria-label="篩選任務">
     <option value="-1">所有任務</option>
     ${list.map((i) => '<option value="' + i + '">' + code(i) + '　' + catalog[i][0] + '</option>').join('')}</select></label>`
        : ''
    $('#body').innerHTML = `<section class="journal">
     <div class="pageHead"><div><h1>地形觀察簿</h1>
     <p>${labText('labCsvDescription')}</p></div>
     <div class="csvActions"><button data-a="csv" class="hot" ${!records.length ? 'disabled' : ''}>${icon('Download', 17)}${labText('labDownloadAll', { count: records.length })}</button>
     <button data-a="csvFiltered" hidden></button></div></div>
     <div id="csvReminder" role="status" ${!records.length || offeredRecords !== records.length || savedRecords === records.length ? 'hidden' : ''}>
       <span>${labText('labCsvReminder', { count: records.length })}</span>
       <button data-a="csvSaved">${labText('labCsvSaved')}</button>
     </div>
     ${
       records.length
         ? `<div class="listBar"><b id="total" role="status">共 ${records.length} 項記錄</b>${menu}</div>
       <div class="entries">${records
         .map((r, j) => entry(r, j + 1))
         .reverse()
         .join('')}</div>`
         : `<div class="empty">
       <span>${icon('NotebookPen', 36)}</span>
       <h2>把第一項觀察記在這裏</h2>
       <p>在任務中按「記錄」，便可比較地圖、設定和結果。</p>
       <button data-a="back">${icon('ArrowLeft', 16)}返回</button></div>`
     }
     </section>`
    focus()
  }
  function record() {
    return observation(
      root,
      tool,
      code(active) + ' ' + catalog[active][0],
      options(active)[level],
      active,
      level,
      study.append(deck.recordData())
    )
  }
  function savePng() {
    if (tool.ready && !tool.ready()) {
      message('圖幅還未載入，請稍後再存圖。')
      return
    }
    const current = record(),
      [title, place] = current.row
    const out = sheet(current, $('.scene'), $('.shot:not([hidden])'), tool.limit, copyright)
    out.toBlob((file) => {
      if (file) download(file, title + '-' + place + '.png')
      else message('圖像未能下載，請再試一次。')
    })
  }
  function draw() {
    if (mode !== 'tool' || !dialog.open) return
    const map = $('.scene'),
      g = map.getContext('2d')
    const small = map.clientWidth < 530
    if (!deck.paint(g, small, sliding, inspection)) {
      const chart = view.lens === 'contours'
      const mark = tool.coast
        ? []
        : (view.study ? studyObstacles(tool, view.study) : tool.markers().map(([p]) => p)).map(tool.a.pos)
      frame(
        g,
        tool.a,
        (ctx, obstacles) => {
          if (tool.tagAt) {
            // Keep the keyboard readout, cursor and edge grid numbers legible
            // when placing tower labels. All rectangles use display coordinates.
            const status = $('.cursorValue:not(:empty)')
            if (status) {
              const a = map.getBoundingClientRect()
              const b = status.getBoundingClientRect()
              if (a.width && a.height) obstacles.push({
                x: ((b.left - a.left + b.width / 2) * W) / a.width,
                y: ((b.top - a.top + b.height / 2) * H) / a.height,
                w: (b.width * W) / a.width,
                h: (b.height * H) / a.height,
              })
            }
            if (hover) obstacles.push({
              x: (hover[0] - view.x) * view.zoom, y: (hover[1] - view.y) * view.zoom,
              w: 36 * view.zoom, h: 36 * view.zoom,
            })
          }
          if (!view.study || !chart) tool.paint(ctx, sliding, small, view.lens, view.study, view, obstacles)
          if (view.study) studyDrawing(ctx, tool, view.study, small, view.lens, view)
          deck.overlay(ctx, small)
          if (inspection) {
            const q = tool.a.pos(inspection)
            ring(ctx, q, 22, '#ffffff')
            pin(ctx, q, '', ink, 12)
            pin(ctx, q, '', gold, 6)
          }
          if (hover)
            for (const dx of tool.pair ? [-W / 4, W / 4] : [0]) {
              const q = [hover[0] + dx, hover[1]]
              ring(ctx, q, 13, '#ffffff')
              ring(ctx, q, 16, ink)
            }
        },
        !tool.coast,
        small,
        { ...view, labels: ![1, 3].includes(active) && !(active === 2 && tool.hasPosts), omit: mark }
      )
      if (tool.hud && !chart) {
        g.save()
        g.scale(map.width / W, map.height / H)
        tool.hud(g, map.clientWidth < 530)
        g.restore()
      }
    } else if (tool.hud && view.lens === 'model') {
      g.save()
      g.scale(map.width / W, map.height / H)
      tool.hud(g, small)
      g.restore()
    }
    if (tool.extra && !$('.shot').hidden) {
      const ex = $('.shot').getContext('2d')
      ex.setTransform(1.5, 0, 0, 1.5, 0, 0)
      tool.extra(ex)
    }
  }
  function request() {
    cancelAnimationFrame(raf)
    // A report or viewport change can resize both the map and its controls.
    // Measure once in the same frame, outside the browser's resize delivery.
    raf = requestAnimationFrame(() => {
      draw()
      updateJump()
    })
  }
  function paintRange(el) {
    const p = (100 * (el.value - el.min)) / (el.max - el.min || 1)
    el.style.setProperty('--progress', p + '%')
    const val = timeText(el, Number(el.value))
    el.setAttribute('aria-valuetext', val)
    el.parentElement.querySelector('output').textContent = val
  }
  function prepareInputs() {
    for (const el of root.querySelectorAll('#inputs input[type=range]')) paintRange(el)
    for (const slot of root.querySelectorAll('#inputs [data-symbol],#result [data-symbol]'))
      if (!slot.hasChildNodes()) slot.innerHTML = icon(slot.dataset.symbol, Number(slot.dataset.size) || 17)
  }
  function readDate(field) {
    return field.validity.valid ? field.value : ''
  }
  function editDate(field) {
    const value = readDate(field)
    if (value === (tool.date()?.date ?? '')) return
    tool.act('date', value)
    // Native date editors can emit several input/change events, one for
    // each segment. Replacing the date field here loses the editing cursor.
    const controls = document.createElement('template')
    controls.innerHTML = tool.controls()
    $('#inputs .playback').replaceWith(controls.content.querySelector('.playback'))
    $('#dateError').textContent = controls.content.querySelector('#dateError').textContent
    report(false)
  }
  function report(update = true) {
    const { success, html, warning } = tool.result()
    // Action errors belong in the live status, outside the notebook and PNG.
    if (warning) message(warning, true)
    else if ($('#message').hasAttribute('data-warning')) message('')
    const result = $('#result')
    inspection = null
    const live = sliding || tool.clock?.().playing ? 'off' : 'polite'
    if (result.getAttribute('aria-live') !== live) result.setAttribute('aria-live', live)
    result.innerHTML = html
    if (tool.profile && $('.profile'))
      linkProfile($('.profile'), tool.profile(), (p) => {
        inspection = p
        if (p && view.zoom > 1) {
          const [x, y] = tool.a.pos(p)
          view.x = clamp(view.x, x - W / view.zoom + 26, x - 26)
          view.y = clamp(view.y, y - H / view.zoom + 26, y - 26)
          bound()
        }
        request()
      })
    result.classList.toggle('won', Boolean(success))
    if (success) progress.add(active)
    const dateIssue = tool.date && !tool.date()
    const pass = $('#pass'),
      state = dateIssue ? labText('labDateCheck') : success ? '本次達標' : progress.has(active) ? '曾經達標' : '挑戰中'
    if (pass.textContent !== state) {
      pass.classList.toggle('won', !!success)
      pass.innerHTML = icon(success ? 'CircleCheck' : progress.has(active) ? 'Check' : 'Flag', 14) + state
    }
    if (update) {
      const input = root.activeElement,
        sel = input?.dataset.a || input?.dataset.i
      $('#inputs').innerHTML = tool.controls()
      if (active === 0) {
        const undo = $('#inputs [data-a="undo"]')
        undo.title = labText('labRouteUndo')
        undo.setAttribute('aria-label', labText('labUndoMap'))
        undo.setAttribute('aria-keyshortcuts', 'Control+Z Meta+Z')
      }
      if (sel)
        $('#inputs [data-a="' + sel + '"]:not(:disabled),#inputs [data-i="' + sel + '"]')?.focus({
          preventScroll: true,
        })
    }
    if (tool.date) {
      const date = $('#inputs [data-i="date"]')
      date.setAttribute('aria-invalid', String(dateIssue))
      if (dateIssue) date.setAttribute('aria-describedby', 'dateError')
      else date.removeAttribute('aria-describedby')
      $('.dateIssue').hidden = !dateIssue
      for (const action of ['memo', 'png', 'learn']) $('[data-a="' + action + '"]').disabled = dateIssue
      for (const el of root.querySelectorAll('.playback button,.playback input')) el.disabled = dateIssue
      for (const preset of root.querySelectorAll('.dates [data-a^="day-"]')) {
        preset.setAttribute('aria-pressed', String(Number(preset.dataset.a.slice(4)) === tool.date()?.i))
      }
    }
    prepareInputs()
    if (tool.coast) deck.sync()
    else navStatus()
    if (tool.extra && !view.study) cameraActions()
    if (tool.coast) {
      $('.scene').classList.toggle('movable', tool.canPan())
      $('.scene').classList.toggle('dividing', !!tool.handles().length)
    }
    if (tool.clock) {
      const { value, playing } = tool.clock()
      for (const button of root.querySelectorAll('.quick [data-a^="time-"]'))
        button.setAttribute('aria-pressed', String(+button.dataset.a.split('-')[1] === value))
      if (sliding && !playing) {
        const button = $('[data-a="start"]')
        button.innerHTML = icon('Play', 19)
        button.title = '播放'
        button.setAttribute('aria-label', '播放')
      }
    }
    request()
  }
  function bound() {
    view.x = clamp(view.x, 0, W - W / view.zoom)
    view.y = clamp(view.y, 0, H - H / view.zoom)
  }
  function navStatus() {
    if (tool.coast) return
    const z = view.zoom
    $('[data-a="scale-1"]').disabled = z >= 3
    $('[data-a="scale-0"]').disabled = z <= 1
    $('[data-a="fit"]').disabled = z <= 1
    $('[data-a="lines"]').setAttribute('aria-pressed', String(view.style !== 'plain'))
    $('.scene').classList.toggle('movable', z > 1)
    $('.guide span').textContent = z > 1 ? '拖動空白位置移圖，按「顯示全圖」還原。' : tool.help
    const badge = $('.zoomValue')
    badge.hidden = z === 1
    badge.textContent = z + '×'
    deck.sync()
  }
  function zoomBy(change, center) {
    if (tool.coast || deck.special) return
    const z = view.zoom,
      next = change === 0 ? 1 : clamp(z + change * 0.5, 1, 3)
    const [x, y] = center || [view.x + W / (2 * z), view.y + H / (2 * z)]
    view.x = x - ((x - view.x) * z) / next
    view.y = y - ((y - view.y) * z) / next
    view.zoom = next
    bound()
    navStatus()
    request()
  }
  function cameraActions() {
    const dial = $('[data-dial=camera]'),
      shot = $('.shot')
    const rotation = $('#inputs input[data-i="angle"]'),
      fov = $('#inputs input[data-i="fov"]')
    const theta = (Number(fov.value) * Math.PI) / 360
    const x = 35 * Math.sin(theta),
      y = 54 - 35 * Math.cos(theta)
    dial.querySelector('.pointer').setAttribute('transform', 'rotate(' + rotation.value + ' 54 54)')
    dial.querySelector('.cone').setAttribute('d', `M54 54 L${54 - x} ${y} A35 35 0 0 1 ${54 + x} ${y}Z`)
    if (!dial.onpointerdown) {
      const turn = (angle) => {
        rotation.value = (Math.round(angle) + 3600) % 360
        tool.act('angle', Number(rotation.value))
        paintRange(rotation)
        report(false)
      }
      const onDial = (e) => {
        const r = dial.getBoundingClientRect()
        const u = e.clientX - r.left - r.width / 2,
          v = e.clientY - r.top - r.height / 2
        if (Math.hypot(u, v) > 5) turn((Math.atan2(u, -v) * 180) / Math.PI)
      }
      dial.onpointerdown = (e) => {
        if (e.button === 0) {
          dial.setPointerCapture(e.pointerId)
          onDial(e)
        }
      }
      dial.onpointermove = (e) => {
        if (dial.hasPointerCapture(e.pointerId)) onDial(e)
      }
      let start
      shot.onpointerdown = (e) => {
        const r = shot.getBoundingClientRect()
        if (e.button !== 0 || e.clientY - r.top < r.height / 2) return
        shot.setPointerCapture(e.pointerId)
        start = { x: e.clientX, a: Number(rotation.value), scale: Number(fov.value) / r.width }
      }
      shot.onpointermove = (e) => {
        if (!view.study && start && shot.hasPointerCapture(e.pointerId))
          turn(start.a + (start.x - e.clientX) * start.scale)
      }
    }
  }
  function pointer() {
    const node = $('.scene')
    const reading = $('.cursorValue')
    const clearCursor = () => {
      reading.textContent = ''
    }
    node.addEventListener('blur', clearCursor)
    node.addEventListener('pointerdown', clearCursor)
    function describe(p) {
      const [x, y] = p.map(Math.round)
      const [mx, my] = tool.a.pos(p)
      reading.classList.toggle(
        'lower',
        (my - view.y) * view.zoom < H * 0.24 && (mx - view.x) * view.zoom < W * 0.8
      )
      const z = model().at(...p)
      const height = !tool.coast && Number.isFinite(z) ? '，高程 ' + Math.round(z) + ' 米' : ''
      const coverage = tool.coverageAt?.(p)
      reading.textContent = '東 ' + x + '，北 ' + y + height + (coverage ? '，' + coverage : '')
    }
    let point = null
    const local = (e) => {
      const r = node.getBoundingClientRect()
      return [clamp(((e.clientX - r.x) * W) / r.width, 0, W), clamp(((e.clientY - r.y) * H) / r.height, 0, H)]
    }
    const pos = (e) => {
      const [x, y] = local(e)
      return [view.x + (tool.coast ? tool.localX(x) : x) / view.zoom, view.y + y / view.zoom]
    }
    const dragged = (q, offset) =>
      offset ? q.map((v, i) => clamp(v + offset[i], 0, i ? H : W)) : q
    const send = (q, k, release = false) => {
      const p = tool.a.v.at(q[0] / W, q[1] / H)
      if (deck.read(p)) return
      if (release && tool.endDrag) tool.endDrag(p, k)
      else tool.move(p, k)
      report()
    }
    node.onpointerdown = (e) => {
      if (point || e.button !== 0) return
      node.setPointerCapture(e.pointerId)
      if (deck.special) {
        deck.start(e, local(e))
        return
      }
      const q = pos(e)
      let k = null,
        nearest = Math.max(20, (22 * W) / (node.getBoundingClientRect().width * view.zoom))
      for (const [i, p] of (view.measure || view.study ? [] : tool.handles?.() || []).entries()) {
        const r = tool.a.pos(p),
          d = tool.coast ? Math.abs(q[0] - r[0]) : dist(q, r)
        if (d < nearest) {
          nearest = d
          k = i
        }
      }
      const screen = local(e)
      const tag = !view.measure && !view.study && tool.tagAt?.(screen)
      const anchor = Number.isInteger(tag) && tag >= 0 ? tool.a.pos(tool.handles()[tag]) : null
      const offset = anchor?.map((n, i) => n - q[i])
      point = { id: e.pointerId, k: anchor ? tag : k, offset, drag: false, screen, x: view.x, y: view.y }
      hover = null
    }
    node.onpointermove = (e) => {
      if (deck.special) {
        deck.move(e, local(e))
        return
      }
      if (!point || point.id !== e.pointerId) return
      const q = pos(e)
      const at = local(e)
      if (!point.drag && dist(point.screen, at) > 5) {
        point.drag = true
        if (point.k != null) tool.startDrag?.(point.k)
      }
      if (!point.drag) return
      if (point.k != null) send(dragged(q, point.offset), point.k)
      else if (tool.canPan?.()) {
        const v = tool.a.v
        tool.pan(v.at(point.screen[0] / W, point.screen[1] / H), v.at(at[0] / W, at[1] / H))
        point.screen = at
        request()
      } else if (view.zoom > 1) {
        view.x = point.x + (point.screen[0] - at[0]) / view.zoom
        view.y = point.y + (point.screen[1] - at[1]) / view.zoom
        bound()
        request()
      }
    }
    node.onpointerup = (e) => {
      if (deck.special) {
        deck.end(e, local(e))
        return
      }
      if (!point || point.id !== e.pointerId) return
      const q = pos(e),
        { k, drag, offset } = point
      point = null
      if (!drag && offset) {
        tool.act('post', k)
        report()
        return
      }
      if (drag && k == null && (view.zoom > 1 || tool.canPan?.())) return
      if (!drag || k == null) send(q, null)
      else send(dragged(q, offset), k, true)
    }
    node.onlostpointercapture = node.onpointercancel = (e) => {
      if (point && point.id !== e.pointerId) return
      if (point && tool.cancelDrag?.()) report()
      point = null
      deck.cancel()
    }
    node.onkeydown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return
      if (tool.previewing) {
        if (e.key === 'Escape') {
          e.preventDefault()
          e.stopPropagation()
          point = null
          tool.cancelDrag()
          report()
        }
        return
      }
      if (deck.key(e)) return
      if (!tool.coast && ['+', '=', '-', '0'].includes(e.key)) {
        e.preventDefault()
        zoomBy(e.key === '0' ? 0 : e.key === '-' ? -1 : 1, hover)
        return
      }
      const moves = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
      if (!Object.hasOwn(moves, e.key) && !['Enter', ' '].includes(e.key)) return
      e.preventDefault()
      // The map may still be focused after a mouse or pen reading. Continue
      // from its full coordinates, before rounding the displayed grid number.
      hover ??= view.measure && view.p
        ? tool.a.pos(view.p)
        : [view.x + W / (2 * view.zoom), view.y + H / (2 * view.zoom)]
      if (e.key in moves) {
        const step = e.shiftKey ? 35 : Math.max(2, (15 * W) / tool.a.v.w)
        hover = hover.map((x, i) => clamp(x + step * moves[e.key][i], 0, i ? H : W))
        if (tool.pair) hover[0] = clamp(hover[0], W / 4, (W * 3) / 4)
        if (view.zoom > 1) {
          view.x = clamp(view.x, hover[0] - W / view.zoom + 18, hover[0] - 18)
          view.y = clamp(view.y, hover[1] - H / view.zoom + 18, hover[1] - 18)
          bound()
        }
        describe(tool.a.v.at(hover[0] / W, hover[1] / H))
        request()
      } else {
        send(hover, null)
        describe(tool.a.v.at(hover[0] / W, hover[1] / H))
      }
    }
  }
  // The map stays in view while the inspector scrolls. A labelled shortcut
  // makes the hidden portion discoverable on short displays and on touch.
  function scrollState() {
    const area = $('.inspector'),
      target = view.study ? $('.reason') : $('#result'),
      board = $('.board')
    const stacked = getComputedStyle(area).overflowY === 'visible'
    const body = $('#body')
    const parent = getComputedStyle(body).overflowY === 'auto' ? body : dialog
    const scroller = stacked ? parent : area
    const limit = scroller.scrollHeight - scroller.clientHeight
    const y = scroller.scrollTop
    const pinned = $('.shot:not([hidden])') || board
    // Keep at least a complete answer field, its two-line warning and focus
    // ring in view. When space is tighter, scroll the map with the form.
    const height = stacked ? pinned.offsetHeight : 0
    const unpin = stacked && scroller === body && scroller.clientHeight - height < 168
    body.classList.toggle('scrollMap', unpin)
    const offset = stacked && !unpin && getComputedStyle(pinned).position === 'sticky' ? height : 0
    const anchor = scroller.getBoundingClientRect().top + offset + (stacked ? 12 : 4)
    const top = target.getBoundingClientRect().top - anchor + y
    const bottom = Math.min(top, limit)
    return { scroller, limit, bottom, y, offset }
  }
  // Some browsers centre keyboard focus in the entire scrollport, including
  // the area under the sticky map. Leave room for the field and its counter.
  function revealControl(field) {
    if (mode !== 'tool' || !dialog.open || manual || !field || field !== root.activeElement) return
    if (!field.closest('.inspector') || !field.matches('input:not([type=range]), textarea, :focus-visible')) return
    const { scroller, offset } = scrollState()
    const box = scroller.getBoundingClientRect()
    const top = Math.max(0, box.top) + offset + 10
    const bottom = Math.min(innerHeight, box.bottom, $('.actions').getBoundingClientRect().top) - 8
    if (bottom <= top) return
    const rect = field.getBoundingClientRect()
    const note = field.nextElementSibling
    const end = note?.matches('.writingCount') ? note.getBoundingClientRect().bottom : rect.bottom
    const extent = end - rect.top <= bottom - top ? end : rect.bottom
    if (rect.top < top) scroller.scrollTop += rect.top - top
    else if (extent > bottom) scroller.scrollTop += Math.min(rect.top - top, extent - bottom)
  }
  root.addEventListener('focusin', (event) => {
    const field = event.target
    if (field.closest('.inspector')) requestAnimationFrame(() => revealControl(field))
  })
  function updateJump() {
    const button = $('[data-a=jump]')
    if (!button || mode !== 'tool' || !dialog.open) return
    const { scroller, limit, bottom, y } = scrollState()
    const panel = $('.inspector')
    panel.classList.toggle('moreAbove', scroller === panel && y > 3)
    panel.classList.toggle('moreBelow', scroller === panel && limit - y > 3)
    button.hidden = limit < 50
    if (button.hidden) return
    const dir = y >= bottom - 8 ? 'up' : 'down'
    const quiz = !!view.study
    if (button.dataset.dir === dir && button.dataset.study === String(quiz)) return
    button.dataset.study = String(quiz)
    button.dataset.dir = dir
    button.innerHTML =
      icon(dir === 'up' ? 'ArrowUp' : 'ArrowDown', 15) +
      (quiz ? (dir === 'up' ? '題目' : '解釋') : dir === 'up' ? '設定' : '結果')
    button.setAttribute(
      'aria-label',
      quiz ? (dir === 'up' ? '返回題目' : '撰寫解釋') : dir === 'up' ? '返回設定' : '查看結果'
    )
  }
  function jump(reveal) {
    const { scroller, bottom } = scrollState()
    const top = reveal ? bottom : 0
    scroller.scrollTo({
      top,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  }
  function expand(on) {
    $('.wrap').classList.toggle('expanded', on)
    const button = $('[data-a=expand]')
    button.setAttribute('aria-pressed', String(on))
    button.title = on ? '收起地圖' : '展開地圖'
    button.setAttribute('aria-label', button.title)
    button.innerHTML = icon(on ? 'Minimize2' : 'Maximize2', 16)
    if (!on) button.focus({ preventScroll: true })
    request()
  }
  function open(i, which, reset = false) {
    if (!catalog[i]) return
    history.length = 0
    active = i
    start('tool')
    const titles = options(i)
    level = which ?? recent.get(i) ?? 0
    recent.set(i, level)
    const key = i + '-' + level
    if (reset || !sessions.has(key)) {
      const tool = catalog[i][4](model(), i === 3 || i === 4 ? level : sites[level], request)
      sessions.set(key, { tool, view: initialView(), scroll: 0 })
    }
    activeSession = sessions.get(key)
    tool = activeSession.tool
    view = activeSession.view
    address(code(i))
    const [title, symbol, , tag] = catalog[i]
    const names = catalog.map(([name], n) => code(n) + '　' + name)
    const help = `<dialog class="manual" aria-modal="true" aria-labelledby="manual-title"><div class="manualBody">
      <div class="head"><h2 id="manual-title">${icon('BookOpen', 19)}${title}</h2>${chip('dismiss', 'X', '關閉說明')}</div>
      <h3>任務目標</h3><p>${tool.goal}</p>
      <h3>操作方法</h3><p>${tool.help}</p>
      ${!tool.coast ? '<p>可用 ＋、− 縮放。放大後，拖動空白位置移圖，按「顯示全圖」還原。按「等高線」切換顯示。</p>' : ''}
      ${tool.coast ? '<p>選「並排」可在兩幅圖的相同位置量距。選「左圖」或「右圖」可查看單一圖幅。</p>' : '<p>等高線圖採用香港 1980 方格網，每公里標示一條藍線。六位數網格座標先讀東行線，再讀北行線。地圖比例隨畫面改變，請用比例尺量距。</p><p>在立體圖拖動旋轉，或按方向鍵調整角度。按地面可選點。按「垂直」切換高度比例，按 0 回到起始角度。</p>'}
      ${[0, 1, 2, 3, 6].includes(i) ? '<p>在剖面拖動游標，對照小地圖上的黃點。左右鍵逐點移動，Home 和 End 到達兩端。剖面兩軸比例不同，請用實際高差和水平距離計算坡度。</p>' : ''}
      <p>在地圖使用方向鍵移動游標，按住 Shift 加速，按 Enter 選點。</p>
      <h3>算法與限制</h3><p>${tool.limit}</p>
      <div class="row"><button data-a="source">${icon('Database', 16)}資料來源</button><button class="hot" data-a="dismiss">繼續實驗</button></div>
    </div></dialog>`
    const controls = tool.coast
      ? ''
      : `<div class="mapTools planTools">
      ${chip('lines', 'Layers3', '等高線', 'layer')}
      ${chip('scale-0', 'Minus', '縮小')}
      <output class="zoomValue" aria-label="${labText('labZoom')}" hidden></output>
      ${chip('scale-1', 'Plus', '放大')}
      ${chip('fit', 'Maximize', '顯示全圖')}
    </div>`
    $('#body').innerHTML = `<div class="focus">
      <div class="title"><label class="switch" title="切換任務">
          ${code(i)}${icon('ChevronDown', 14)}<select data-i="task" aria-label="切換任務">${names.map((name, n) => '<option value="' + n + '" ' + (i === n ? 'selected' : '') + '>' + name + '</option>').join('')}</select>
        </label><h1>${title}</h1><span class="topic">${tag}</span>
      </div>
      <p class="goal">${icon('Target', 17)}<span>${tool.goal}</span></p>
      <div class="location">${icon(i === 3 ? 'Droplets' : 'MapPin', 17)}${select('place', i === 3 ? '水塘' : '地點', level, titles)}${icon('ChevronDown', 16)}</div>
      <button class="help" data-a="help" aria-label="玩法、算法與限制" title="玩法、算法與限制">${icon('CircleHelp', 18)}<span>玩法</span></button>
    </div>
    <div class="layout">
      <section class="board" aria-label="互動地圖">
        ${strip(i)}
        <div class="map ${tool.extra ? 'withPhoto' : ''}">
        ${tool.extra ? '<canvas aria-label="目標及模擬山線" width="1260" height="495" class="shot"></canvas>' : ''}
        <div class="region"><canvas tabindex="0" width="1260" height="900" class="scene" aria-label="${title}互動地圖。方向鍵移動游標，Shift 加速，按 Enter 落點。"></canvas>
        <span class="cursorValue" role="status" aria-atomic="true"></span></div></div>
        <div class="mapbar"><div class="legend">${tool.key}</div>${controls}${extras}</div>
        <div class="guide">${icon('MousePointer2', 16)}<span>${tool.help}</span></div>
      </section>
      <section class="panel" aria-label="實驗設定和觀察">
       <div class="head"><h2>${icon(symbol, 19)}實驗設定</h2><span id="pass" role="status"></span>
       <button data-a="learn" aria-pressed="false" aria-controls="practice">${icon('GraduationCap', 16)}DSE 練習</button>
       <button class="quiet" data-a="reset" title="重設這個地點的設定">${icon('RotateCcw', 15)}重設</button></div>
       <div class="inspector"><div id="inputs"></div>
       <div id="result" aria-live="polite" aria-atomic="true"></div>
       <div class="more"><button class="quiet" data-a="help">${icon('BookOpen', 15)}算法與限制</button>
       <button class="quiet" data-a="source">${icon('Database', 14)}${layers[i]}</button></div><section class="learning" id="practice" hidden></section></div>
       <div class="actions"><button data-a="jump" aria-controls="result" hidden></button><button data-a="memo">${icon('NotebookPen', 17)}記錄</button>
       <button data-a="png" title="下載地圖和觀察結果">${icon('Download', 17)}存圖</button>
       <button data-a="${i < 7 ? 'open-' + (i + 1) : 'back'}" class="hot">${i < 7 ? '下一項' : '回總覽'}${icon('ArrowRight', 16)}</button></div>
      </section>
    </div>${help}`
    deck = deckFor(root, tool, i, view, report, request)
    study = studyFor(
      root,
      tool,
      activeSession,
      deck,
      i,
      request,
      (on) => address((on ? 'DSE-' : '') + code(i)),
      (target) => {
        const scroll = scrollState().scroller
        if (target === 'plot' || target === 'checked') {
          const rect = $(target === 'plot' ? '.sketch' : '.drawArea').getBoundingClientRect()
          const sticky = scroll !== $('.inspector') && getComputedStyle($('.board')).position === 'sticky'
          const offset = sticky ? $('.board').offsetHeight + 5 : 0
          const space = scroll.getBoundingClientRect()
          const diff = rect.top - space.top - offset - 6
          scroll.scrollTop +=
            target === 'plot'
              ? diff
              : Math.max(diff, $('.sketch').getBoundingClientRect().bottom - space.bottom)
        } else if (scroll !== $('.inspector')) {
          const map = $('.board')
          if (target === 'proof' || getComputedStyle(map).position === 'sticky' || $('.shot'))
            $('.viewstrip').scrollIntoView({ block: 'start' })
          else $('.panel').scrollIntoView({ block: 'start' })
        }
      }
    )
    focus()
    pointer()
    navStatus()
    report()
    $('.inspector').scrollTop = activeSession.scroll
    $('.inspector').onscroll = dialog.onscroll = $('#body').onscroll = updateJump
    updateJump()
    if (tool.tick)
      timer = setInterval(() => {
        if (!document.hidden && tool.tick()) {
          const time = $('#inputs input[data-i="time"],#inputs input[data-i="t"]')
          const { value, playing } = tool.clock()
          time.value = value
          paintRange(time)
          report(!playing)
        }
      }, tool.interval)
  }
  function lesson(i) {
    open(i)
    study.begin()
  }
  function goBack() {
    const prev = history.pop()
    if (prev === 'guidebook') guide(true)
    else if (prev === 'records') notebook(true)
    else if (prev === 'source') docs(true)
    else if (prev === 'practice' && active >= 0) lesson(active)
    else if (prev === 'tool' && active >= 0) open(active)
    else home(true)
  }
  root.addEventListener('click', (e) => {
    const el = e.target.closest('button[data-a]')
    if (!el || el.disabled || (manual && !manual.sheet.contains(el))) return
    const [k, v] = el.dataset.a.split('-')
    if (mode === 'tool' && tool.previewing) {
      message(labText('labDragPreview'), true)
      return
    }
    if (mode === 'tool' && tool.date) {
      const field = $('#inputs [data-i="date"]')
      if (k === 'restoreDate') {
        tool.act(k)
        report()
        $('#inputs [data-i="date"]').focus({ preventScroll: true })
        return
      }
      // Validate again at the point of capture. Safari can report a blank
      // date value without dispatching change for an impossible day.
      if (['memo', 'png', 'learn', 'printstudy'].includes(k) && readDate(field) !== tool.date()?.date) {
        editDate(field)
        if (tool.date()) message(labText('labConfirmDate'))
        else field.focus()
        return
      }
    }
    if (mode === 'home') {
      scrollHome = dialog.scrollTop
      lastCard = k === 'open' ? +v : null
    }
    if (k === 'close' || k === 'map') {
      dialog.close()
      showMap(k === 'map' ? v : mapMode())
      return
    }
    if (k === 'help') {
      showManual(el)
      return
    }
    if (k === 'dismiss') {
      dismissManual()
      return
    }
    if (k === 'guide') {
      guide()
      return
    }
    if (k === 'lesson') {
      lesson(+v)
      return
    }
    if (k === 'expand') {
      expand(!$('.expanded'))
      return
    }
    if (k === 'printstudy' && study?.open) {
      if (tool.ready && !tool.ready()) {
        message('請先等兩幅地圖載入。')
        return
      }
      printExercise(tool, view.study, catalog[active][0], options(active)[level], v === 'both')
      return
    }
    if (mode === 'tool' && study.action(k, v)) return
    if (mode === 'tool' && deck.act(k, v)) return
    if (k === 'scale' || k === 'fit') {
      zoomBy(k === 'fit' ? 0 : v === '1' ? 1 : -1)
      return
    }
    if (k === 'lines') {
      view.style = view.style === 'plain' ? 'relief' : 'plain'
      navStatus()
      request()
      return
    }
    if (k === 'back') {
      goBack()
      return
    }
    if (k === 'source') {
      dismissManual(false)
      docs()
      return
    }
    if (k === 'open') {
      open(+v)
      return
    }
    if (k === 'quests') {
      quests(() => dialog.close())
      return
    }
    if (k === 'records') {
      notebook()
      return
    }
    if (k === 'csvSaved' && offeredRecords === records.length) {
      savedRecords = records.length
      $('#csvReminder').hidden = true
      $('[data-a="csv"]').focus({ preventScroll: true })
      message(labText('labCsvDone', { count: savedRecords }))
      return
    }
    if (k === 'csv' || k === 'csvFiltered') {
      const index = k === 'csvFiltered' ? Number($('[data-i="filter"]')?.value) : -1
      const selected = index === -1 ? records : records.filter((r) => r.index === index)
      if (!selected.length) return
      const rows = [
        ['任務', '地點', '設定', '觀察'],
        ...selected.map((r) => r.row),
        ['來源', copyright, '', '課堂模擬，請勿用於實地決策。'],
      ]
      const csv = rows.map((r) => r.map((v) => '"' + v.replaceAll('"', '""') + '"').join(',')).join('\r\n')
      download(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }), '香港地形實驗室-觀察簿' + (index < 0 ? '' : '-' + code(index)) + '.csv')
      if (index < 0 && savedRecords < records.length) {
        offeredRecords = records.length
        $('#csvReminder').hidden = false
      }
      return
    }
    if (k === 'jump') {
      const explain = el.dataset.dir === 'down'
      jump(explain)
      if (study?.open) {
        const field = explain ? $('.reason textarea') : $('.quiz .reply, .quiz .answers button')
        field?.focus({ preventScroll: true })
      }
      return
    }
    if (k === 'reset') {
      if (hasPractice(activeSession) && !confirm(labText('labDseReset'))) return
      open(active, level, true)
      return
    }
    if (k === 'png') {
      draw()
      savePng()
      return
    }
    if (k === 'memo') {
      if (tool.ready && !tool.ready()) {
        message('圖幅還未載入，請稍後再記錄。')
        return
      }
      draw()
      const current = record()
      current.picture = thumbnail($('.scene'))
      records.push(current)
      study?.recorded()
      $('.count').textContent = records.length
      $('.bookLink').setAttribute('aria-label', '地形觀察簿，' + records.length + ' 項記錄')
      const button = $('[data-a=memo]')
      button.classList.add('saved')
      button.innerHTML = icon('Check', 16) + '已記錄'
      clearTimeout(receiptID)
      receiptID = setTimeout(() => {
        button.classList.remove('saved')
        button.innerHTML = icon('NotebookPen', 17) + '記錄'
      }, 1700)
      return
    }
    tool.act(k, +v)
    if (active === 2 && view.lens === 'section' && !tool.testing) {
      deck.select('relief')
      return
    }
    report()
    if (k === 'check' || k === 'dig') jump(true)
    if (k === 'next') jump(false)
  })
  function timeText(el, val) {
    const unit = el.dataset.unit
    return unit === 'clock'
      ? String(Math.floor(val / 60)).padStart(2, '0') + ':' + String(val % 60).padStart(2, '0')
      : val + unit
  }
  function input(e) {
    const el = e.target,
      k = el.dataset.i
    if (mode === 'tool' && tool.previewing && k === 'height') {
      el.value = tool.previewHeight
      paintRange(el)
      return
    }
    if (k === 'date' && mode === 'tool' && tool.date) {
      editDate(el)
      return
    }
    if (!k || !el.value) return
    sliding = el.type === 'range' && e.type === 'input'
    if (el.type === 'range' && e.type === 'change') {
      report()
      return
    }
    if (el.type !== 'range' && e.type === 'input') return
    const val = Number(el.value)
    if (k === 'filter') {
      let count = 0
      root.querySelectorAll('.entry').forEach((card) => {
        card.hidden = val !== -1 && Number(card.dataset.index) !== val
        if (!card.hidden) count++
      })
      $('#total').textContent = '共 ' + count + ' 項記錄'
      const selection = $('[data-a="csvFiltered"]')
      selection.hidden = val === -1
      selection.textContent = val === -1 ? '' : labText('labDownloadRows', { count, task: code(val) })
      return
    }
    if (k === 'task') {
      open(val)
      return
    }
    if (k === 'place') {
      const practice = study?.open
      open(active, val)
      if (practice) study.begin()
      return
    }
    tool.act(k, val)
    if (el.type === 'range') {
      paintRange(el)
    }
    report(el.type !== 'range')
  }
  root.addEventListener('focusout', (event) => {
    const field = event.target
    if (field.dataset.i === 'date' && field.isConnected && mode === 'tool' && tool.date) editDate(field)
  })
  root.addEventListener('input', input)
  window.addEventListener('resize', () => {
    if (dialog.open && mode === 'tool') {
      request()
      requestAnimationFrame(() => revealControl(root.activeElement))
    }
  })
  root.addEventListener('change', input)
  // A second consecutive native dialog cancellation can be non-cancelable.
  // Handle Esc here for in-lab navigation, keeping the native behaviour for
  // the innermost help dialog and the top-level menu.
  const canGoBack = () => mode !== 'home' && !$('.manual[open]')
  dialog.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.isComposing || !canGoBack()) return
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey && !e.altKey &&
      mode === 'tool' && active === 0 && !study?.open &&
      !e.composedPath()[0].closest?.('input, textarea, select, [contenteditable=true]')) {
      const undo = $('#inputs [data-a="undo"]:enabled')
      if (undo) {
        e.preventDefault()
        e.stopPropagation()
        if (!e.repeat) undo.click()
      }
      return
    }
    if (e.key !== 'Escape') return
    e.preventDefault()
    e.stopPropagation()
    if (e.repeat) return
    if ($('.expanded')) expand(false)
    else if (study?.open) study.end()
    else goBack()
  })
  dialog.addEventListener('cancel', (e) => {
    if (e.cancelable && canGoBack()) {
      e.preventDefault()
      goBack()
    }
  })
  dialog.addEventListener('close', () => {
    if (dialog.open) return
    stop()
    if (/^#(tasks|DSE|(?:DSE-)?T0[1-8])$/i.test(location.hash)) back()
  })
  return {
    home,
    open,
    guide,
    lesson,
    hide() {
      if (dialog.open) dialog.close()
    },
    get visible() {
      return dialog.open
    },
  }
}
