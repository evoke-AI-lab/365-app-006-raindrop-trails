import { $, $$, esc, svg, button as btn, sheet } from './ui.js'
import { credit, caution, findPlaces } from './elevation.js'
import { sites, reservoirs } from './places.js'
import { xy, east, north, LAKE, cellArea } from './grid.js'
import { metric, areaText, relation, describe, pair } from './water.js'
import { canDraw } from './practice.js'
import { smallCatchment } from './advice.js'
import { labText } from '../../text.js'
import { region } from '../../first-five/src/lessons.js'
import { focus, camera } from './camera.js'
import { raster } from './terrain.js'
import { paintRaster, makeCanvas } from './paint.js'

export function help() {
  sheet(
    '使用方法',
    `<div class="instructions">
 <h3>01　觀察兩滴雨</h3><p>西灣山的 A 和 B 相距 120 米。按 B 左方的箭嘴，看看水路在哪一步突然改變方向。藍色代表 A，橙色代表 B，紫色代表共用水路。淺色底紋代表各自終點的集水區。</p>
 <h3>02　換個角度</h3><p>拖動立體圖可旋轉視角，用兩指可平移或縮放。按「等高線」查看上方為北的平面圖。兩種視圖均可拖動雨滴，也可選擇 A 或 B 後再按地圖。按定位鍵返回全景。</p>
 <h3>03　逆流而上</h3><p>選擇「集水區」。沿水路拖動 P，或在下方高程圖操作。所有着色方格的水都會經過 P。每當有支流匯入，上游面積便會增加。P 只計算該點的上游範圍。如果水路通往水塘，按「查看全塘」可比較雨水直接流入水塘的陸地範圍，當中不包括人工引水。</p>
 <h3>04　自己試一試</h3><p>按「地圖練習」，選擇判斷匯流或圈集水區。先沿等高線預測方向，再揭曉水路。離開前可匯出自己的結果。</p>
 <h3>鍵盤操作</h3><p>按 Tab 選取地圖後，用方向鍵移動雨滴。按住 Shift 再按方向鍵轉向或平移，＋、－ 縮放，Home 返回全景。亦可按 Tab 選取滑桿，用方向鍵逐格調校。圈集水區時，用方向鍵移動十字，Alt 微調，Enter 落筆，Backspace 撤銷。</p>
 <p class="note">${esc(caution)} 所有運算均在本機進行，無須登入或提供 AI 金鑰。</p></div>`,
    { foot: btn('motion', '切換流動光點', 'Waves', 'light') + btn('dismiss', '知道了', 'Check', 'primary') },
  )
}
import { windowNine, evidence } from './slope.js'
function neighbour(m, i, title) {
  const q = windowNine(m, i)
  return `<section class="nine">
 <div class="bar"><b>${title}</b><span>向${q.heading}</span></div>
 <div class="window3" aria-label="${title} 附近原始高程，頂部朝北">
 ${q.cells.map((v) => `<span class="${v.source ? 'origin' : v.chosen ? 'downhill' : ''}">${v.water ? (v.lake ? '塘' : '界') : v.value}${v.source ? '<i style="transform: rotate(' + q.dir * 45 + 'deg) translateX(50%)">' + svg('ArrowRight', 18) + '</i>' : ''}</span>`).join('')}</div>
 <p>${esc(evidence(q))}</p></section>`
}
export function details(m, s) {
  const html = s.p.legs
    .map((r, k) => {
      const d = r.out.distance,
        tree = s.regions[k]
      const name =
        r.out.t >= LAKE
          ? '到達水務署水塘範圍前最後一格'
          : d
            ? '附近地名參考點距離終點 ' + metric(d) + '，並非河口名。'
            : '水路止於零高程區或資料邊緣。'
      return `<section class="details c${k}"><h3><i class="tag">${'AB'[k]}</i> ${esc(r.out.name)}</h3>
    <dl><dt>起點 → 終點高程</dt><dd>${m.z[r.start]} → ${m.z[r.end]} m</dd>
    <dt>水路平面長度</dt><dd>${metric(r.len)}</dd>
    <dt>起終點直線距離</dt><dd>${metric(Math.hypot(east(r.start) - east(r.end), north(r.start) - north(r.end)))}</dd>
    <dt>終點上游面積</dt><dd>${areaText(tree.area)}${tree.area >= 10000 ? '<br>' + tree.area.toLocaleString('en-US') + ' m²' : ''}</dd>
    <dt>陸地格數</dt><dd>${r.cells.length}</dd>
    <dt>沿平地定向 ／ 填窪</dt><dd>${r.flats} ／ ${r.fills} 格</dd>
    <dt>起點東距、北距</dt><dd>${xy(r.start).join('、')}</dd>
    <dt>終點東距、北距</dt><dd>${xy(r.end).join('、')}</dd></dl>
    <p class="note">${esc(name)}</p></section>`
    })
    .join('')
  const compare = s.previous !== null
  const intro = `<div class="micro"><h3>${compare ? 'B 移動一格，流向有甚麼改變？' : '水會流向哪一格？'}</h3>
 <p class="note">上方為北。中央是落點，數字代表原始高程（米），箭嘴指向模型推算的下一格。</p>
 <div class="twoGrids">${neighbour(m, compare ? s.previous : s.p.a, compare ? '上一步 B' : '起點 A')}${neighbour(m, s.p.b, compare ? '目前 B' : '起點 B')}</div>
 <p class="why">下降斜度 ＝ 高度差 ÷ 水平距離。直行一格為 15 米，斜行一格約 21.2 米。最低的一格未必是坡度最大的一格。</p></div>`
  sheet(
    '水路詳情',
    `${intro}<h3>${esc(relation(s.p))}</h3><p>${esc(describe(s.p))}</p>${html}<p class="note">按香港 1980 方格網，以米量度。高程用香港主水平基準。平地與填窪格可能重疊。水路在立體圖上會透視顯示，請切換等高線圖核對。</p>`,
    { foot: btn('data', '查看推算方法', 'Info', 'light') + btn('dismiss', '完成', 'Check', 'primary') },
  )
}
export function sources() {
  const link = (s, t) =>
    `<a href="${s}" target="_blank" rel="noreferrer noopener">${t}${svg('ArrowUpRight', 14)}</a>`
  sheet(
    '模型、資料及限制',
    `<div class="instructions">
 <h3>地形採用實際數據，水路由模型推算</h3><p>模型為每個 15 × 15 米的陸地方格，選出相鄰八格中下降坡度最大的一格。對角距離約為 21.2 米。每格的水只流向一個方向，不會分流。</p>
 <h3>平地與窪地</h3><p>先將局部窪地填至最低溢流高度。平地上的水會沿填窪時記錄的路徑流動。圖中以虛線標示受這兩項處理影響的路段。原始高程圖保留地形起伏。平地、人工地面和市區尤其可能出現其他流路。</p>
 <h3>水路終點</h3><p>遇到 17 個水塘的邊界、與外部相連的零高程面、大範圍的內部零值面或資料邊緣時，模型會在之前的最後一個陸地方格停止。北面的灰色只標示資料邊緣。水塘範圍按格網抽樣，藍色不代表實測海岸線。地名前的「近」字表示該處是 1.5 公里內最近的海灣、海角等參考點。</p>
 <h3>讀圖限制</h3><p>模型未計算滲透、蒸發、雨量、渠道、引水道、地下喉管、工程或蓄水調度。着色範圍代表雨水匯入指定方格的土地，並非法定集水區。水路長度按平面方格中心之間的距離計算。動畫只顯示方向，並不代表時間、流速、流量或水浸風險。切勿用作導航或安全判斷。</p>
 <h3>原始資料及權屬</h3><p>地形取自 2014 及 2015 年航攝，原始 5 米格網每隔三點抽樣，保留 13,607,451 個高程點。使用地政總署 2,706 個地名點及水務署 17 個水塘圖形。各圖層的資料年份不盡相同。${esc(credit)}</p>
 <div class="links">${link('https://www.landsd.gov.hk/tc/spatial-data/open-data/kf_dtm.html', '地政總署高程格網') + link('https://data.gov.hk/en-data/dataset/hk-landsd-openmap-landsd-geographic-name/resource/80fb7aa4-a7b9-4e10-8292-87ca1a224198', '地名資料庫') + link('https://portal.csdi.gov.hk/csdi-webpage/dataset/wsd_rcd_1629267205232_96199', '水務署水塘') + link('https://data.gov.hk/tc/terms-and-conditions', '資料一線通條款')}</div><p class="note">只有按下以上連結才會開啟外部網站。Open Starling 365 獨立教學作品，程式採用 MIT 授權。</p></div>`,
  )
}
const thumbs = new Map()
function miniature(m, site) {
  if (thumbs.has(site.key)) return thumbs.get(site.key)
  const p = pair(m, site.a, site.b),
    w = 300,
    h = 158,
    cam = camera(w, h, focus(m, p, w / h, { ...site, edge: 1.2 }))
  const field = raster(m, cam, 50, true)
  const c = makeCanvas(w, h)
  paintRaster(c, field)
  const uri = c.toDataURL('image/jpeg', 0.86)
  thumbs.set(site.key, uri)
  return uri
}
export function places(m, s) {
  const cards = sites
    .map(
      (
        v,
        j,
      ) => `<button data-act="site" data-index="${j}" class="card ${s.site.key === v.key ? 'chosen' : ''}">
  <img alt="" data-site="${j}"><div><b>${esc(v.name)}</b><small>${esc(v.region)}</small></div><span>${esc(v.question)}</span></button>`,
    )
    .join('')
  const reservoirCards = reservoirs
    .map(
      (v, j) =>
        `<button data-act="lakeSite" data-index="${j}" class="reservoirChoice ${s.site.key === v.key ? 'chosen' : ''}">${svg('Waves')}<span><b>${esc(v.name)}</b><small>地形集水 ${areaText(v.size * cellArea)}</small></span>${svg('ChevronRight', 16)}</button>`,
    )
    .join('')
  sheet(
    '選地點',
    `<label class="search">${svg('Search')}<input autofocus id="query" type="search" placeholder="搜尋全港地名或水塘，例如大帽山、Tai Tam" aria-label="搜尋全港地名或水塘" maxlength="70" autocomplete="off"></label>
  <div id="matches" hidden></div><div id="explore">
   <div class="choices"><button class="pick" data-group="experiments" aria-pressed="true">${svg('Mountain')}12 組實驗</button><button class="pick" data-group="water" aria-pressed="false">${svg('Waves')}17 個水塘</button></div>
   <div id="experiments"><p class="note">按一幅圖，觀察圖中兩滴雨的流向。</p><div class="cards">${cards}</div></div>
   <div id="water" hidden><p class="note">每個水塘各選兩條入水路線。面積只計算雨水沿地形直接匯入的陸地，不包括人工引水和供水網絡。</p><div class="waters">${reservoirCards}</div></div></div>`,
    {
      cls: 'wide',
      bind: (d) => {
        $$('[data-group]', d).forEach(
          (btn) =>
            (btn.onclick = () => {
              s.placeGroup = btn.dataset.group
              $$('[data-group]', d).forEach((t) => {
                t.setAttribute('aria-pressed', String(t === btn))
                $('#' + t.dataset.group, d).hidden = t !== btn
              })
            }),
        )
        if (s.placeGroup === 'water' || (!s.placeGroup && s.site.lake != null))
          $('[data-group=water]', d).click()
        let j = 0
        function more() {
          if (!d.open || j >= sites.length) return
          const t = j++
          $('img[data-site="' + t + '"]', d).src = miniature(m, sites[t])
          requestAnimationFrame(more)
        }
        requestAnimationFrame(more)
        const q = $('#query', d),
          result = $('#matches', d),
          group = $('#explore', d)
        q.oninput = () => {
          const txt = q.value.trim()
          result.hidden = !txt
          group.hidden = !!txt
          if (!txt) return
          const results = findPlaces(m.list, txt)
          result.innerHTML = results.length
            ? `<p class="note">在地名附近的陸地放置雨滴。選擇水塘後，系統會自動配對兩條入水路線。地名標記未必位於山頂。${labText('labGridNote')}共 ${results.length} 項${results.length > 35 ? '，先列 35 項' : ''}。</p>` +
              results.slice(0, 35).map((v) => {
                const label = v.type === 'Reservoir' ? '水塘' : region(v)
                const grid = Number.isFinite(v.x) && Number.isFinite(v.y)
                  ? '<em>' + esc(labText('labLocation', v)) + '</em>' : ''
                return `<button data-act="local" data-index="${v.id}" class="matched">${svg('MapPin')}<span class="placeName"><strong>${esc(v.name)} ${esc(v.cn ? v.en : '')}</strong>${grid}</span><small>${esc(label)}</small></button>`
              }).join('')
            : '<p>找不到相符地點。請嘗試減少搜尋字數，或直接選擇一組地形。</p>'
        }
        q.onkeydown = (e) => {
          if (e.key === 'Enter' && !e.isComposing && q.value.trim()) {
            e.preventDefault()
            e.stopPropagation()
            $('button', result)?.click()
          }
        }
      },
    },
  )
}
export function challenge(s) {
  const current = s.task || (s.tab === 'basin' ? 'draw' : 'meet')
  function update(d, t) {
    const draw = t === 'draw'
    $$('[data-lesson]', d).forEach((b) => b.setAttribute('aria-pressed', b.dataset.lesson === t))
    const ready = !draw || canDraw(s.gauge)
    $('#taskdesc', d).innerHTML =
      (draw
        ? `<p>根據等高線圈出雨水會流經觀察點 P 的範圍，再在意見有分歧的位置放置雨滴。P 取自水路 ${'AB'[s.active]} 目前的觀察點。</p>`
        : '<p>先看等高線，預測兩條水路會否經過同一格。揭曉後可轉動立體圖驗證。</p>') +
      (ready
        ? '<div class="choices localPractice">' +
          btn('board', '放大地圖', 'Presentation', 'light', 'data-lesson-type="' + t + '"') +
          btn('begin', '開始挑戰', 'ArrowRight', 'primary', 'data-lesson-type="' + t + '"') +
          '</div>'
        : '<p class="warning">' + esc(smallCatchment(s)) + '</p>')
  }
  sheet(
    '地圖練習',
    `<h3>用目前的地圖練習</h3>
  <div class="choices"><button class="pick" data-lesson="meet">${svg('Route')}判斷匯流</button><button class="pick" data-lesson="draw">${svg('PenLine')}圈集水區</button></div>
  <div id="taskdesc"></div>
  <p class="note">「放大地圖」會暫時隱藏水路和答案，方便先觀察等高線。</p>`,
    {
      bind: (d) => {
        update(d, current)
        $$('[data-lesson]', d).forEach((n) => (n.onclick = () => update(d, n.dataset.lesson)))
      },
    },
  )
}
