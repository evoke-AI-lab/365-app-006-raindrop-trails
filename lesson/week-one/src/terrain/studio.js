// Eight additional field experiments. Sessions live only in this document.
import { icon } from '../dom.js'
import { sites, dist, clamp, field, skyline } from './engine.js'
import {
  canvas,
  W,
  H,
  frame,
  pin,
  line,
  traceLine,
  ring,
  ink,
  gold,
  coral,
  relief,
  panorama,
} from './atlas.js'
import { hike, tunnel, towers } from './builders.js'
import { sunshine, rainstorm } from './weather.js'
import { treasure, photo } from './detectives.js'
import { coast, coastNames, coastCover } from './coast.js'
import { b, select, esc } from './widgets.js'

export const catalog = [
  ['登山路線設計師', 'Route', '跟着等高線繞個彎，能把坡度降低多少？', '距離與坡度', hike],
  ['山影追蹤', 'Sun', '早上在山影裏的谷地，甚麼時候才見到太陽？', '日照與季節', sunshine],
  ['訊號塔選址', 'Radio', '只用三座塔，怎樣照顧山脊後方的盲區？', '通視與覆蓋', towers],
  ['暴雨模擬', 'CloudRain', '同一場暴雨，截留多少雨水才可降低流量峰值？', '流域與徑流', rainstorm],
  ['海岸線變遷', 'Landmark', '今天的香港體育館，在 1947 年的圖上是甚麼？', '歷史地圖 · 延伸 019', coast],
  ['地形尋寶', 'Compass', '讀取方位、距離和高度，沿線索找出三個寶藏。', '讀圖與定位', treasure],
  ['穿山隧道工程師', 'TrainFront', '改變兩端位置，找一條坡度小、覆土足夠的短隧道。', '剖面與工程', tunnel],
  ['山峰偵探', 'Camera', '換機位、轉鏡頭，重建同一條山際線。', '山線與視角 · 延伸 017', photo],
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
    '1892、1947、1963、1970 年圖幅依地理定位參數裁切對齊，與 DD365《這裏曾經是海嗎？》共用。紙圖變形與留白仍會影響判讀。',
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
function cover(c, m, i) {
  const g = c.getContext('2d')
  if (i === 4) return coastCover(g, m)
  const site = sites[[0, 1, 3, 4, 5, 2, 0, 1][i]]
  const v = field({ ...site, span: 6100 })
  const art = relief(m, v, 420)
  g.drawImage(art, 0, 0, 420, 300)
  if (i === 0) {
    const path = [
      [40, 244],
      [82, 158],
      [182, 167],
      [150, 120],
      [230, 104],
      [250, 150],
      [345, 106],
    ]
    traceLine(g, path, gold, 5)
    pin(g, path[1], 'A', ink, 16)
    pin(g, path.at(-1), 'B', coral, 16)
  } else if (i === 1) {
    const grad = g.createLinearGradient(30, 90, 300, 150)
    grad.addColorStop(0, '#15214aec')
    grad.addColorStop(0.72, '#23395791')
    grad.addColorStop(0.76, '#fadc7154')
    grad.addColorStop(1, '#fadc7166')
    g.fillStyle = grad
    g.fillRect(0, 0, 420, 300)
    g.fillStyle = gold
    g.beginPath()
    g.arc(315, 118, 27, 0, 7)
    g.fill()
    for (let j = 0; j < 12; j++) {
      const x = Math.sin((j * Math.PI) / 6),
        y = Math.cos((j * Math.PI) / 6)
      line(
        g,
        [
          [315 + 35 * x, 118 + 35 * y],
          [315 + 45 * x, 118 + 45 * y],
        ],
        gold,
        3,
      )
    }
  } else if (i === 2) {
    for (const [x, y] of [
      [106, 160],
      [240, 110],
      [318, 203],
    ]) {
      ring(g, [x, y], 69, '#7affdf', true)
      ring(g, [x, y], 45, '#ffffff')
      pin(g, [x, y], '', ink, 10)
    }
  } else if (i === 3) {
    g.fillStyle = '#0a385876'
    g.fillRect(0, 0, 420, 300)
    for (let j = 0; j < 42; j++) {
      const x = (j * 135.9) % 430,
        y = (j * 43.7) % 290
      line(
        g,
        [
          [x, y],
          [x - 7, y + 18],
        ],
        '#cefcffbb',
        2,
      )
    }
    for (const points of [
      [
        [24, 55],
        [104, 111],
        [147, 112],
        [228, 172],
        [277, 172],
        [320, 205],
        [402, 215],
      ],
      [
        [298, 46],
        [282, 111],
        [251, 125],
        [228, 172],
      ],
    ])
      traceLine(g, points, '#6ce9ff', 5)
  } else if (i === 5) {
    ring(g, [100, 181], 133, 'white')
    ring(g, [346, 100], 128, gold)
    line(
      g,
      [
        [100, 181],
        [218, 128],
      ],
      'white',
      3,
      [5, 6],
    )
    pin(g, [100, 181], 'A', ink, 19)
    pin(g, [218, 128], '?', gold, 23)
  } else if (i === 6) {
    g.fillStyle = '#f5efdbdf'
    g.beginPath()
    g.moveTo(0, 192)
    g.lineTo(86, 119)
    g.lineTo(119, 137)
    g.lineTo(193, 70)
    g.lineTo(256, 134)
    g.lineTo(294, 100)
    g.lineTo(420, 193)
    g.lineTo(420, 300)
    g.lineTo(0, 300)
    g.fill()
    traceLine(
      g,
      [
        [47, 180],
        [362, 166],
      ],
      '#ed8640',
      7,
      [10, 5],
    )
    pin(g, [47, 180], 'A', ink, 16)
    pin(g, [362, 166], 'B', ink, 16)
  } else {
    panorama(g, skyline(m, site.start, 42, 84, 140), 0, 0, 420, 300)
    line(
      g,
      [
        [178, 150],
        [242, 150],
      ],
      'white',
      2,
    )
    line(
      g,
      [
        [210, 118],
        [210, 182],
      ],
      'white',
      2,
    )
    ring(g, [210, 150], 43, '#ffffff')
  }
}
export function studio({ css, model, address, back, quests }) {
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
    covers = []
  let mode = 'home',
    active = -1,
    level = 0,
    tool = null,
    raf = 0,
    timer = 0,
    toastID,
    hover = null
  const history = []
  function message(text) {
    clearTimeout(toastID)
    $('#message').textContent = text
    toastID = setTimeout(() => ($('#message').textContent = ''), 3000)
  }
  const options = (i) =>
    i === 3 ? model().lakes.map((l) => l.name) : i === 4 ? coastNames : sites.map((s) => s.name)
  function stop() {
    clearInterval(timer)
    cancelAnimationFrame(raf)
    tool?.stop?.()
    hover = null
    $('#message').textContent = ''
  }
  function start(name) {
    stop()
    mode = name
    const home = mode === 'home'
    $('header').innerHTML =
      (home
        ? '<span class="brand">' + icon('Mountain', 35) + '<b>香港地形實驗室</b></span>'
        : '<button class="back" data-a="back">' +
          icon('ArrowLeft') +
          '任務<span class="wide">選單</span></button>') +
      '<span class="name">' +
      (home
        ? ''
        : mode === 'tool'
          ? code(active) + '<span class="wide">　香港地形實驗室</span>'
          : mode === 'source'
            ? '資料與模型'
            : '我的記錄') +
      '</span>' +
      '<div class="right"><button data-a="records" aria-label="查看記錄">' +
      icon('NotebookPen') +
      '<span class="wide">記錄</span>' +
      records.length +
      '</button><button data-a="close" aria-label="關閉任務，回到地形實驗室">' +
      icon('X') +
      '<span class="wide">回地圖</span></button></div>'
    $('footer').innerHTML =
      '<span>' +
      copyright +
      '　只供教學，並非實地指引。</span><button data-a="source">' +
      icon('Info', 16) +
      '資料來源</button>'
    if (!dialog.open) {
      document.dispatchEvent(new Event('wk:private'))
      dialog.showModal()
    }
    dialog.scrollTop = 0
  }
  function focus() {
    const el = $('h1')
    if (el) {
      el.tabIndex = -1
      el.focus({ preventScroll: true })
    }
  }
  function home() {
    history.length = 0
    start('home')
    address('tasks')
    $('#body').innerHTML =
      '<div class="hero"><div><h1>地形任務</h1><p>已達標 ' +
      progress.size +
      ' / 8　·　選一個問題，直接在香港地形上試。數據已內置，可離線操作。</p></div><button data-a="quests">' +
      icon('Waypoints') +
      '七站挑戰 ' +
      icon('ArrowRight', 17) +
      '</button></div><div class="cards">' +
      catalog
        .map(
          ([title, ic, q, tag], i) =>
            '<button data-a="open-' +
            i +
            '" class="card"><div class="cover"><canvas width="420" height="300" aria-hidden="true"></canvas><span>' +
            code(i) +
            '</span>' +
            (progress.has(i) ? '<span class="done">✓ 已達標</span>' : '') +
            '</div><div class="text"><strong>' +
            icon(ic, 21) +
            title +
            '</strong><span class="desc">' +
            q +
            '</span><span class="foot">' +
            tag +
            icon('ArrowRight', 17) +
            '</span></div></button>',
        )
        .join('') +
      '</div>'
    focus()
    const m = model()
    root.querySelectorAll('.cover canvas').forEach((c, i) => {
      if (covers[i]) c.replaceWith(covers[i])
      else {
        covers[i] = c
        cover(c, m, i)
      }
    })
  }
  function docs(returning = false) {
    if (mode === 'source') return
    if (!returning) history.push(mode)
    start('source')
    $('#body').innerHTML =
      '<div class="sources"><h1>政府資料與教學推算</h1><p>這個版本已內置資料。開啟地圖和進行實驗時，不會連接外部 API。下方來源連結須連線開啟。</p>' +
      sources
        .map(
          ([name, href, text]) =>
            '<div class="data"><a target="_blank" rel="noreferrer noopener" href="' +
            esc(href) +
            '">' +
            name +
            ' ↗</a><span>' +
            text +
            '</span></div>',
        )
        .join('') +
      '<h2>這些數值怎樣解讀？</h2><p>路線、通視、山影、雨水流向、集水區、隧道及山線由本程式計算。寶藏、機位、配水目標和工程條件由 DD365 設計，政府沒有核證推算結果。</p><p>原始資料的知識產權由政府及有關機構保留。<a target="_blank" rel="noreferrer noopener" href="https://data.gov.hk/tc/terms-and-conditions">資料一線通使用條款 ↗</a></p>' +
      b('back', '返回', { hot: true }) +
      '</div>'
    focus()
  }
  function notebook(returning = false) {
    if (mode === 'records') return
    if (!returning) history.push(mode)
    start('records')
    $('#body').innerHTML =
      '<div class="sources"><h1>地形觀察簿</h1><p>在任務中按「記錄」，即可比較不同設定。記錄只留在這個分頁，離開前可下載 CSV。</p>' +
      (records.length
        ? records
            .map(
              (r, i) =>
                '<div class="data"><b>' +
                (i + 1) +
                '　' +
                esc(r[0]) +
                ' · ' +
                esc(r[1]) +
                '</b><span>' +
                esc(r[2]) +
                '</span><p>' +
                esc(r[3]) +
                '</p></div>',
            )
            .join('')
        : '<p class="note">你還未記錄任何觀察結果。</p>') +
      '<div class="row">' +
      b('csv', '下載 CSV', { hot: true, off: !records.length }) +
      b('back', '返回') +
      '</div></div>'
    focus()
  }
  function record() {
    const settings = Array.from(
      root.querySelectorAll('#inputs input,#inputs select,#inputs [aria-pressed=true]'),
    ).map((el) =>
      el.matches('button')
        ? el.innerText
        : el.getAttribute('aria-label') +
          ' ' +
          (el.tagName === 'SELECT'
            ? el.selectedOptions[0].textContent
            : el.parentElement.querySelector('output')?.textContent || el.value),
    )
    const data = Array.from(root.querySelectorAll('#result .metrics div,#result p,#result .day'))
      .map((el) => el.innerText.replace(/\s+/g, ' '))
      .join(' · ')
    const p = tool.points?.() || tool.handles?.() || []
    // Store only the coordinates pupils chose in this local document.
    const where = p.length
      ? '香港方格網（米） ' + p.map(([x, y]) => Math.round(x) + ',' + Math.round(y)).join(' → ')
      : ''
    const details = [...settings, where].filter(Boolean).join(' · ')
    return [code(active) + ' ' + catalog[active][0], options(active)[level], details, data]
  }
  function savePng() {
    if (tool.ready && !tool.ready()) {
      message('圖幅還未載入，請稍後再存圖。')
      return
    }
    const extra = $('.shot'),
      map = $('.scene'),
      [title, place, settings, data] = record()
    const c = canvas(1320, 2800),
      g = c.getContext('2d')
    g.fillStyle = '#fbfcf6'
    g.fillRect(0, 0, c.width, c.height)
    g.fillStyle = ink
    g.font = 'bold 39px system-ui'
    g.fillText(title + '   /   ' + place, 52, 68)
    let y = 104
    if (extra) {
      g.drawImage(extra, 52, y, 1216, 478)
      y += 488
    }
    g.drawImage(map, 52, y, 1216, 868)
    y += 916
    function paragraph(s, fontsize) {
      g.font = fontsize + 'px system-ui'
      let row = ''
      for (const ch of s) {
        if (g.measureText(row + ch).width > 1210) {
          g.fillText(row, 52, y)
          y += fontsize * 1.45
          row = ''
        }
        row += ch
      }
      g.fillText(row, 52, y)
      y += fontsize * 1.55
    }
    paragraph(settings, 24)
    paragraph(data, 24)
    paragraph('教學模型 · ' + tool.limit, 19)
    paragraph(copyright, 18)
    const out = canvas(1320, Math.ceil(y + 12))
    out.getContext('2d').drawImage(c, 0, 0)
    out.toBlob((file) => {
      if (file) download(file, title + '-' + place + '.png')
      else message('圖像未能下載，請再試一次。')
    })
  }
  function draw() {
    if (mode !== 'tool' || !dialog.open) return
    const map = $('.scene'),
      g = map.getContext('2d')
    frame(
      g,
      tool.a,
      (ctx) => {
        tool.paint(ctx)
        if (hover) {
          ring(ctx, hover, 13, '#ffffff')
          ring(ctx, hover, 16, ink)
        }
      },
      !tool.coast,
      window.innerWidth < 600,
    )
    if (tool.extra) {
      const ex = $('.shot').getContext('2d')
      ex.setTransform(1.5, 0, 0, 1.5, 0, 0)
      tool.extra(ex)
    }
  }
  function request() {
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(draw)
  }
  function report(update = true) {
    const { success, html } = tool.result()
    $('#result').innerHTML = html
    $('#result').classList.toggle('won', Boolean(success))
    if (success) progress.add(active)
    $('#pass').textContent = success ? '✓ 本次達標' : progress.has(active) ? '曾經達標' : '挑戰中'
    if (update) {
      const input = root.activeElement,
        sel = input?.dataset.a || input?.dataset.i
      $('#inputs').innerHTML = tool.controls()
      if (sel)
        $('#inputs [data-a="' + sel + '"]:not(:disabled),#inputs [data-i="' + sel + '"]')?.focus({
          preventScroll: true,
        })
    }
    request()
  }
  function pointer() {
    const node = $('.scene')
    let point = null
    const pos = (e) => {
      const r = node.getBoundingClientRect()
      return [clamp(((e.clientX - r.x) * W) / r.width, 0, W), clamp(((e.clientY - r.y) * H) / r.height, 0, H)]
    }
    const send = (q, k) => {
      tool.move(tool.a.v.at(q[0] / W, q[1] / H), k)
      report()
    }
    node.onpointerdown = (e) => {
      if (point || e.button !== 0) return
      node.setPointerCapture(e.pointerId)
      const q = pos(e)
      let k = null,
        nearest = Math.max(20, (22 * W) / node.getBoundingClientRect().width)
      for (const [i, p] of (tool.handles?.() || []).entries()) {
        const r = tool.a.pos(p),
          d = tool.coast ? Math.abs(q[0] - r[0]) : dist(q, r)
        if (d < nearest) {
          nearest = d
          k = i
        }
      }
      point = { id: e.pointerId, q, k, drag: false }
      hover = null
    }
    node.onpointermove = (e) => {
      if (!point || point.id !== e.pointerId) return
      const q = pos(e)
      if (!point.drag && dist(point.q, q) > 4) {
        point.drag = true
        if (point.k != null) tool.startDrag?.(point.k)
      }
      if (point.drag && point.k != null) send(q, point.k)
    }
    node.onpointerup = (e) => {
      if (!point || point.id !== e.pointerId) return
      const q = pos(e),
        { k, drag } = point
      point = null
      if (!drag || k == null) send(q, null)
      else send(q, k)
    }
    node.onlostpointercapture = node.onpointercancel = () => {
      point = null
    }
    node.onkeydown = (e) => {
      const moves = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
      if (!Object.hasOwn(moves, e.key) && !['Enter', ' '].includes(e.key)) return
      e.preventDefault()
      hover ??= [W / 2, H / 2]
      if (e.key in moves) {
        const step = e.shiftKey ? 35 : Math.max(2, (15 * W) / tool.a.v.w)
        hover = hover.map((x, i) => clamp(x + step * moves[e.key][i], 0, i ? H : W))
        request()
      } else send(hover, null)
    }
  }
  function open(i, which, reset = false) {
    if (!catalog[i]) return
    history.length = 0
    active = i
    start('tool')
    const titles = options(i)
    level = which ?? sessions.get(i)?.level ?? 0
    const old = sessions.get(i)
    if (old && old.level === level && !reset) tool = old.tool
    else {
      tool = catalog[i][4](model(), i === 3 || i === 4 ? level : sites[level], request)
      sessions.set(i, { level, tool })
    }
    address(code(i))
    const [title, , , tag] = catalog[i]
    $('#body').innerHTML =
      '<div class="focus"><div><span class="kicker">' +
      tag +
      '</span><h1>' +
      title +
      '</h1><p class="goal">' +
      tool.goal +
      '</p></div>' +
      select('place', i === 3 ? '水塘' : '地點', level, titles) +
      '</div><div class="layout"><section class="board"><div class="map ' +
      (tool.extra ? 'withPhoto' : '') +
      '">' +
      (tool.extra
        ? '<canvas aria-label="目標及模擬山線" width="1260" height="495" class="shot"></canvas>'
        : '') +
      '<canvas tabindex="0" width="1260" height="900" class="scene" aria-label="' +
      title +
      '互動地圖。方向鍵移動游標，Shift 加速，按 Enter 落點。"></canvas></div><div class="legend">' +
      tool.key +
      '</div><div class="tip">' +
      icon('MousePointer2', 18) +
      '<span>' +
      tool.help +
      '</span></div></section>' +
      '<section class="panel"><div class="head"><h2>實驗設定</h2><span id="pass"></span><button data-a="reset">' +
      icon('RotateCcw', 15) +
      '重設</button></div><div id="inputs"></div><div id="result" aria-live="polite"></div><div class="actions"><div class="row"><button data-a="memo">' +
      icon('NotebookPen', 17) +
      '記錄</button><button data-a="png">' +
      icon('Download', 17) +
      '存圖</button><button data-a="open-' +
      ((i + 1) % 8) +
      '" class="hot">下一項' +
      icon('ArrowRight', 16) +
      '</button></div><details><summary>算法與限制</summary><p>' +
      tool.limit +
      '</p><p>按方向鍵移動地圖游標，Shift 加速，Enter 落點。轉換地點會重開這項實驗，請先按「記錄」或「存圖」。</p></details></div></section></div>'
    $('.actions').insertAdjacentHTML(
      'beforeend',
      '<button class="dataLink" data-a="source">' + icon('Info', 16) + layers[i] + '</button>',
    )
    focus()
    pointer()
    report()
    if (tool.tick)
      timer = setInterval(() => {
        if (!document.hidden && tool.tick()) {
          // Keep input handles intact while the pupil is dragging a slider.
          const time = $('#inputs input[data-i="time"],#inputs input[data-i="t"]')
          const { value, playing } = tool.clock()
          time.value = value
          time.parentElement.querySelector('output').textContent = timeText(time, value)
          if (!playing) $('#inputs [data-a="start"]').textContent = '重播'
          report(false)
        }
      }, tool.interval)
  }
  function goBack() {
    const prev = history.pop()
    if (prev === 'records') notebook(true)
    else if (prev === 'source') docs(true)
    else if (prev === 'tool' && active >= 0) open(active)
    else home()
  }
  root.addEventListener('click', (e) => {
    const el = e.target.closest('button[data-a]')
    if (!el || el.disabled) return
    const [k, v] = el.dataset.a.split('-')
    if (k === 'close') {
      dialog.close()
      return
    }
    if (k === 'back') {
      goBack()
      return
    }
    if (k === 'source') {
      docs()
      return
    }
    if (k === 'open') {
      open(+v)
      return
    }
    if (k === 'quests') {
      dialog.close()
      quests()
      return
    }
    if (k === 'records') {
      notebook()
      return
    }
    if (k === 'csv') {
      const rows = [
        ['任務', '地點', '設定', '觀察'],
        ...records,
        ['來源', copyright, '', '課堂模擬，請勿用於實地決策。'],
      ]
      const csv = rows.map((r) => r.map((v) => '"' + v.replaceAll('"', '""') + '"').join(',')).join('\r\n')
      download(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }), '香港地形實驗室-觀察簿.csv')
      return
    }
    if (k === 'reset') {
      open(active, level, true)
      return
    }
    if (k === 'png') {
      draw()
      savePng()
      return
    }
    if (k === 'memo') {
      records.push(record())
      $('.right button').lastChild.textContent = records.length
      message('已加入觀察簿 · ' + records.length + ' 項。離開前請下載 CSV。')
      return
    }
    tool.act(k, +v)
    report()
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
    if (!k || !el.value) return
    if (el.type === 'range' && e.type === 'change') {
      report()
      return
    }
    if (el.type !== 'range' && e.type === 'input') return
    const val = k === 'date' ? el.value : Number(el.value)
    if (k === 'place') {
      open(active, val)
      return
    }
    tool.act(k, val)
    if (el.type === 'range') {
      const match = el.parentElement.querySelector('output')
      match.textContent = timeText(el, val)
    }
    report(el.type !== 'range')
  }
  root.addEventListener('input', input)
  root.addEventListener('change', input)
  dialog.addEventListener('close', () => {
    if (dialog.open) return
    stop()
    if (/^#(tasks|T0[1-8])$/i.test(location.hash)) back()
  })
  return {
    home,
    open,
    hide() {
      if (dialog.open) dialog.close()
    },
    get visible() {
      return dialog.open
    },
  }
}
