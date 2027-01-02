import { $, esc, svg, brand, button as btn, metricHTML } from './ui.js'
import { metric, areaText, relation, describe } from './water.js'
import { cellArea, east, north } from './grid.js'
import { credit } from './elevation.js'
import { drawSlice, drawCourse } from './graphs.js'
import { canDraw, reasonLimit } from './practice.js'
import { gaugeTargets, reasonCount, smallCatchment } from './advice.js'
import { labText } from '../../text.js'

function tag(k) {
  return `<i class="tag c${k}">${'AB'[k]}</i>`
}
export function skeleton() {
  $('#app').innerHTML = `<header class="mast">
   <div class="logo">${brand}</div><div class="brand"><h1>一滴雨<span>流向哪裏？</span></h1><span>Open Starling 365 <b> / </b> 香港地理</span></div>
   <div class="tools">${btn('challenge', '地圖練習', 'GraduationCap', 'light teaching') + btn('outputs', '匯出', 'Download', 'primary') + btn('help', '使用方法', 'CircleHelp', 'plain square')}</div>
 </header>
 <main id="lab">
  <section class="terrain" aria-label="互動地形圖">
   <canvas class="land" aria-hidden="true"></canvas>
   <canvas class="front" tabindex="0" aria-label="雨滴地圖。拖動轉向或移動雨滴，按方向鍵逐格移動已選雨滴，Shift 配合方向鍵轉向或平移，加減號縮放，Home 回到全景。畫邊界時按方向鍵移動十字，Enter 落筆，Backspace 撤銷。" aria-describedby="sceneSummary"></canvas>
   <canvas class="lights" aria-hidden="true"></canvas>
   <div class="mapHead">
    <button class="location" data-act="places" aria-description="選擇地點或搜尋全港">${svg('MapPin', 19)}<span id="region"></span><b id="site"></b>${svg('ChevronDown', 17)}</button>
    <div class="mode" role="group" aria-label="地圖種類">
     ${btn('three', '立體', 'Mountain') + btn('plan', '等高線', 'Map')}
    </div>
   </div>
   <div class="zoom">
    ${btn('home', '顯示全景', 'LocateFixed', 'square') + btn('closer', '放大', 'Plus', 'square') + btn('further', '縮小', 'Minus', 'square')}
   </div>
   <div id="dock">
    ${btn('play', '重播', 'Play', 'glass') + btn('moveMode', '移動地圖', 'Move', 'glass square') + btn('undo', '還原上一步', 'Undo2', 'glass square', 'hidden')}
   </div>
   <button class="glass" data-act="home" id="refocus" hidden>${svg('ScanLine', 16)} 重看水路</button>
   <div class="sr" id="sceneSummary"></div>
  </section>
  <aside class="panel" aria-label="實驗結果及操作">
   <div class="tabs" role="group" aria-label="探索模式">
     ${btn('journey', '比較水路', 'Route') + btn('catchment', '集水區', 'Waves')}
   </div>
   <div id="work"></div>
   <div class="panelFoot">${btn('restart', '還原原題', 'RotateCcw', 'text') + btn('places', '換地點', 'MapPinned', 'text')}</div>
  </aside>
 </main>
 <footer class="foot"><span><b>15 米格網 · 地形模擬</b>　${esc(credit)}</span><button data-act="data">${svg('Info', 14)} 模型與限制</button></footer>`
}
function metricBlock(label, text, desc, cls = '') {
  return `<div class="stat ${cls}"><div class="eyebrow">${label}</div><div class="number">${metricHTML(text)}</div>${desc ? '<p>' + esc(desc) + '</p>' : ''}</div>`
}
function pathButtons(m, s) {
  const { p, active, tab } = s
  return `<div class="routes" role="group" aria-label="${tab === 'flow' ? '選擇要移動的雨滴' : '選擇觀察水路'}">${p.legs
    .map(
      (
        r,
        k,
      ) => `<button class="route c${k}" data-act="choose" data-index="${k}" aria-pressed="${k === active}" aria-description="${tab === 'flow' ? '移動雨滴' : '觀察水路'} ${'AB'[k]}">
   ${tag(k)}<div class="dest"><strong>${esc(r.out.name)}</strong><small>${m.z[r.start]} → ${m.z[r.end]} m</small></div>
   <span class="length">${metric(r.len)}<small>水路長度</small></span>
  </button>`,
    )
    .join('')}</div>`
}
export function flowPanel(m, s) {
  const { p, track, step, site, active } = s
  const mid = track.zero,
    up = track.axis === 'ns',
    l = up ? '南' : '西',
    r = up ? '北' : '東'
  const atNewOrigin = step === mid && track.ids[mid] !== site.b
  const text = atNewOrigin ? labText('labNewBase') : step === mid ? '原位' : '向' + (step < mid ? l : r) + ' ' + Math.abs(step - mid) * 15 + ' m'
  const preset = p.a === site.a && track.ids[track.zero] === site.b
  let description = preset ? site.question : '沿剖面逐格移動 B，觀察流向在哪裏改變。'
  if (preset && site.key === 'saiwan' && !up) {
    if (step === mid - 2) description = 'B 的高程是 299 米。再向西移動一格，觀察落點高度和水路。'
    if (step <= mid - 3) description = '向西第 2 和第 3 格的高程同為 299 米，但坡向不同。按右方箭嘴比較。'
  } else if (step !== mid)
    description =
      'B 由 ' +
      m.z[track.ids[mid]] +
      ' 米移到 ' +
      m.z[p.b] +
      ' 米。' +
      (p.meet ? '兩條水路現時經過同一格。' : '兩條水路途中沒有交會。')
  if (atNewOrigin) description = labText('labNewBaseHint')
  if (track.ids.length < 2) description = '已到達這個方向的邊緣。按方向鍵切換移動軸，或選擇另一個起點。'
  const base = `<div class="headline">
     ${metricBlock('起點相距', metric(p.startGap))}
     <div class="gap-arrow">${svg('ArrowRight', 20)}</div>
     ${metricBlock(p.meet ? '匯合後的水路' : '終點相距', metric(p.meet ? p.shared : p.endGap), '', 'accent')}
    </div>`

  const hint = `<div class="response ${p.meet ? 'join' : ''}">${svg(p.meet ? 'Waypoints' : 'Route', 17)}<span>${esc(relation(p))}</span></div>`
  const meta = `<button class="muted scope" data-act="details">${svg('Info', 15)} <span>${s.previous !== null ? '比較 B 前後坡向' : '九格看坡向'} · 水路詳情</span>${svg('ChevronRight', 14)}</button>`
  return `<section class="result">${base}${hint}${pathButtons(m, s)}
    <p class="direct">${svg('MousePointerClick', 15)} 按地圖移動 ${'AB'[active]}，或直接拖動雨滴。</p>${meta}</section>
    <section class="experiment">
      <div class="bar"><b>移動 B</b><button class="axis" data-act="axis" aria-description="切換移動 B 的方向">${up ? '南北向' : '東西向'} ${svg('RotateCw', 13)}</button><span class="value">${text}</span></div>
      <div class="sliderRow">
       ${btn('prev', '向' + l + '移 15 米', 'ChevronLeft', 'square nudge', step === 0 ? 'disabled' : '')}
       <div class="slideChart"><canvas id="slice" aria-hidden="true"></canvas><input type="range" id="steps" min="0" max="${track.ids.length - 1}" value="${step}" aria-label="B 逐格移動，每格十五米" aria-valuetext="${text}" ${track.ids.length <= 1 ? 'disabled' : ''}></div>
       ${btn('next', '向' + r + '移 15 米', 'ChevronRight', 'square nudge', step === track.ids.length - 1 ? 'disabled' : '')}
      </div>
      <div class="ticklabels"><span>${l}</span><span>地形剖面 · 每格 15 m</span><span>${r}</span></div>
      <p class="prompt">${svg('Lightbulb', 17)}<span>${esc(description)}</span></p>
    </section>`
}
export function basinPanel(m, s) {
  const { p, active: k, index: j, gauge } = s,
    leg = p.legs[k],
    i = leg.cells[j],
    t = gauge.tree,
    n = j > 0 ? t.count[t.index(leg.cells[j - 1])] : 0
  const jump = gaugeTargets(s)
  const change = gauge.size - n
  const share = s.whole ? (100 * s.gauge.size) / s.whole.size : 0
  const fraction = share < 0.05 ? '不足 0.1%' : share.toFixed(1) + '%'
  const lens =
    s.lake >= 0
      ? btn(
          'lakeMode',
          s.whole ? '只看 P' : '查看全塘',
          'Waves',
          'text tiny',
          'aria-pressed="' + Boolean(s.whole) + '"',
        )
      : ''
  const remark = s.whole
    ? '青色代表雨水直接流入' +
      s.whole.lake.name +
      '的陸地，合共約 ' +
      areaText(s.whole.area) +
      '。其中流經 P 的佔' +
      fraction +
      '，未計人工引水。'
    : '着色範圍內的雨水都會流經 P。細線代表支流。'
  return `<section class="result">
  <div class="bar">${metricBlock('P 的上游面積', areaText(gauge.area))}${btn('drawTask', '自己圈一次', 'PenLine', 'light small', canDraw(gauge) ? '' : 'disabled aria-describedby="catchmentHint" title="' + esc(smallCatchment(s)) + '"')}</div>
  <div class="mini bar"><span>${gauge.size.toLocaleString('en-US')} 格 × 225 m²，包括 P 所在的一格</span>${lens}</div>
  ${pathButtons(m, s)}
  <p class="direct">${svg('Waves', 16)} <span>${esc(remark)}</span></p>
 </section>
 <section class="experiment course">
  <div class="bar"><b>沿水路移動 P</b><span class="value">${m.z[i]} m 高</span></div>
  <div class="slideChart"><canvas id="curve" aria-hidden="true"></canvas><input type="range" id="probe" min="0" max="${Math.round(leg.len)}" step="1" value="${Math.round(leg.ds[j])}" aria-label="由起點量度 P 沿水路的距離" aria-valuetext="${metric(leg.ds[j])}，高程 ${m.z[i]} 米" ${!leg.len ? 'disabled' : ''}></div>
  <div class="bar sub"><span>已流經 ${metric(leg.ds[j])}</span>${p.meet ? btn('junction', '前往匯合點', '', 'text tiny', jump.junction === null ? 'disabled' : '') : ''}${btn('end', '到終點', '', 'text tiny', jump.end === null ? 'disabled' : '')}</div>
  <p class="prompt" id="catchmentHint">${svg('Droplets', 17)}<span>${!canDraw(gauge) ? esc(smallCatchment(s)) : j > 0 ? '比上一格多 ' + areaText(change * cellArea) + (change > 1 ? '，有支流匯入。' : '。') : 'P 在起點。向下游移動，觀察面積的變化。'}</span></p>
 </section>`
}
export function plot(m, s) {
  const slice = $('#slice'),
    course = $('#curve')
  if (slice) drawSlice(slice, m, s.track, s.step)
  if (course) drawCourse(course, m, s.p, s.active, s.index)
}
const percent = (n) => Math.round(n * 100) + '%'
export function classroom(m, s) {
  const { task, p, answer, gauge } = s
  const meet = task === 'meet'
  const head = `<div class="taskHead"><div class="eyebrow">${svg('GraduationCap')} 地圖練習</div>${btn('back', '返回探索', 'X', 'plain square')}</div>`
  let body = ''
  if (meet) {
    const options = [
      ['yes', '會匯合'],
      ['no', '不會匯合'],
    ]
    body = `<section><h2>兩滴雨會在陸地上相遇嗎？</h2>
   <p>只要兩條水路經過同一個陸地方格，便算相遇，包括最後一格。試根據山脊和山谷的位置解釋。</p>
   <div class="choices">${options.map(([id, t]) => btn(id, t, '', 'pick', 'aria-pressed="' + (s.guess === id) + '" ' + (answer ? 'disabled' : ''))).join('')}</div>
   ${answer ? `<div class="feedback"><h3>${answer.right ? '預測正確' : '再看水路'} · ${esc(relation(p))}</h3>${s.reason.trim() ? `<p class="reason">我的理由　${esc(s.reason)}</p>` : ''}<p>${esc(describe(p))}</p><p>起點相距 ${metric(p.startGap)}，終點相距 ${metric(p.endGap)}。</p></div>` : `<div class="reason"><label for="reason">${labText('labReason')}</label><textarea id="reason" placeholder="可以寫下理由，或先與同學討論。" maxlength="${reasonLimit}" aria-describedby="reasonCount workLifetime">${esc(s.reason)}</textarea><small id="reasonCount" role="status" aria-atomic="true">${reasonCount(s.reason)}</small></div>${btn('grade', '揭開水路', 'Eye', 'primary full', s.guess ? '' : 'disabled')}`}
   </section>`
  } else if (!answer) {
    body = `<section><h2>圈出 P 的集水區</h2>
  <p>從 P 附近起筆，沿分隔兩側水流的山脊繞一圈，返回 P。等高線上的數字代表高程，單位為米。</p>
  <div class="choices">${btn('pencil', '畫邊界', 'PenLine', 'pick', 'aria-pressed="' + !s.pan + '"') + btn('pan', '移動地圖', 'Move', 'pick', 'aria-pressed="' + s.pan + '"')}</div>
  <p class="note">按住畫線，或者逐點連線。紫線會自動首尾相連。可以用雙指縮放。</p>
  <div class="bar inkbar">${btn('undoInk', '撤銷上筆', 'Undo2', 'text', s.pens.length ? '' : 'disabled') + btn('clearInk', '清除', 'Eraser', 'text', s.poly.length ? '' : 'disabled')}</div>
  ${btn('grade', '比對集水區', 'Check', 'primary full', s.poly.length >= 3 ? '' : 'disabled')}
  </section>`
  } else {
    body = `<section><h2>你圈出了 ${percent(answer.coverage)} 的上游範圍</h2>
  <p>在你圈出的陸地中，有 ${percent(answer.precision)} 的雨水會流經 P。模型集水面積為 ${areaText(gauge.area)}。</p>
  <div class="score">
   ${[
     ['圈選正確', answer.correct, 'ok'],
     ['漏圈', answer.missed, 'miss'],
     ['多圈', answer.extra, 'extra'],
   ]
     .map(
       ([k, n, c]) => `<div><span class="patch ${c}"></span>${k}<b>${n.toLocaleString('en-US')} 格</b></div>`,
     )
     .join('')}
  </div>
  ${answer.demo ? `<p class="probeResult" role="status" aria-atomic="true"><b>${labText(answer.which === 'miss' ? 'labMissProbe' : 'labExtraProbe')}</b>　E${east(answer.demo.cells[0])} N${north(answer.demo.cells[0])}</p>` : ''}
  <p class="note">${answer.extra + answer.missed ? labText('labInkHint') : '你圈出的範圍與模型吻合。換一條水路再試。'}</p>
  <div class="choices">${(answer.missed ? btn('miss', '測試漏圈處', 'Droplet', 'pick', 'aria-pressed="' + (answer.which === 'miss') + '"') : '') + (answer.extra ? btn('extra', '測試多圈處', 'Droplet', 'pick', 'aria-pressed="' + (answer.which === 'extra') + '"') : '')}</div>
  </section>`
  }
  if (answer) {
    body += `<div class="follow"><div>${btn('again', meet ? '再預測一次' : '再圈一次', 'RotateCcw', 'light') + btn('record', '儲存結果', 'Download', 'light')}</div>${btn('back', '返回探索', 'ArrowLeft', 'primary full')}</div>`
  }
  if (!answer) body += '<p class="note workLifetime" id="workLifetime">' + labText('labTransient') + '</p>'
  return head + body
}
