// A separate print root keeps the shadow dialog, live inputs and answers
// out of the student sheet, in both the single file and the hosted edition.
import { canvas, W, H, frame, decorate } from './atlas.js'
import { comparison } from './instruments.js'
import { sketchGraph, sketchModel } from './sketch.js'
import { drawSection } from './slice.js'
import { studyDrawing, studyObstacles } from './study-map.js'
import { esc } from './widgets.js'
const paperStyle = `
@page {size:A4 portrait; margin:0}
@media screen {#terrainWorkbook {display:none!important}}
@media print {
  html:root,body.dsePrinting{width:auto!important;height:auto!important;min-height:0!important;overflow:visible!important;padding:0!important;margin:0!important;background:white!important}
  body.dsePrinting>:not(#terrainWorkbook),body.dsePrinting dialog[open]{display:none!important}
  body.dsePrinting dialog::backdrop {display:none!important;background:none!important}
  body.dsePrinting>#terrainWorkbook{display:block!important;padding:0!important;margin:0!important;overflow:visible!important}
  #terrainWorkbook, #terrainWorkbook * {
    box-sizing:border-box;font-family:'PingFang HK','Noto Sans HK',sans-serif;
    -webkit-print-color-adjust:exact;print-color-adjust:exact;
    text-shadow:none;letter-spacing:0;font-variant-numeric:tabular-nums;
  }
  #terrainWorkbook .leaf {
    position:relative;display:flex;flex-direction:column;width:209.7mm;height:296.4mm;
    margin:0;padding:9mm 10.35mm 27mm;color:#133634;background:white;
    break-inside:avoid;break-after:page;font-size:10.8pt;line-height:1.52
  }
  #terrainWorkbook .leaf:last-child{break-after:auto}
  #terrainWorkbook .mastline,#terrainWorkbook .caption,#terrainWorkbook .footnote,#terrainWorkbook .nameplate{
    display:flex;align-items:center;justify-content:space-between;gap:4mm
  }
  #terrainWorkbook .mastline {color:#0c6251;font-weight:650;font-size:10.5pt;border-bottom:.5mm solid #146854;padding:0 0 2.3mm;margin:0}
  #terrainWorkbook .mastline b {display:inline-block;border-radius:1.3mm;background:#09624e;color:white;padding:.6mm 2mm;margin-right:2.5mm}
  #terrainWorkbook .mastline span:last-child {font-size:9.6pt;color:#34514c;font-weight:500}
  #terrainWorkbook .nameplate {padding:3.5mm 0 2.7mm;gap:2mm}
  #terrainWorkbook .nameplate strong {font-size:17pt;line-height:1.32;font-weight:740}
  #terrainWorkbook .nameplate span{color:#14564b;font-size:11pt;font-weight:600;text-align:right}
  #terrainWorkbook .graphic {flex:none;align-self:stretch;margin:0;position:relative;background:#f4f6f2;display:flex;align-items:center;justify-content:center}
  #terrainWorkbook .graphic canvas {display:block;margin:0;min-width:0;max-width:none;outline:.18mm solid #47666266;border:none}
  #terrainWorkbook .caption{font-size:9pt;font-weight:570;color:#325c55;padding:1.9mm 0 2.2mm;line-height:1.42;border-bottom:.24mm solid #aec4bf}
  #terrainWorkbook .caption span:last-child {white-space:nowrap}
  #terrainWorkbook .caption i{display:inline-block;width:20mm;height:1.9mm;vertical-align:middle;margin-right:1.4mm;border:.35mm solid #224a42;border-top:0}
  #terrainWorkbook .given{font-size:10.2pt;margin-top:3mm;background:#eef5f0;border-radius:1.8mm;color:#21483e;padding:1.9mm 3mm;line-height:1.48}
  #terrainWorkbook .ask{display:flex;align-items:baseline;margin:2.8mm 0 1mm;font-weight:670;gap:2.4mm;line-height:1.45}
  #terrainWorkbook .ask strong{color:#005d4f;font:italic 730 12pt system-ui}
  #terrainWorkbook .choices {display:flex;flex-wrap:wrap;column-gap:5.3mm;row-gap:1.1mm;font-size:10.25pt;margin:1.8mm 0 1.5mm 5mm;line-height:1.42}
  #terrainWorkbook .choices span{display:flex;gap:1.4mm;align-items:baseline}
  #terrainWorkbook .choices i {display:inline-block;flex:none;width:3mm;height:3mm;border:.27mm solid #355e55}
  #terrainWorkbook .workline{border-bottom:.2mm solid #78928e;margin:0 0 1.8mm 5mm;padding:0 0 1.5mm;font-weight:470;color:#47655f;height:9mm;font-size:9.5pt;text-align:right}
  #terrainWorkbook .longanswer {display:flex;flex-direction:column;margin-left:5mm;flex:1}
  #terrainWorkbook .longanswer i {flex:1;min-height:7.5mm;max-height:10mm;border-bottom:.22mm solid #adc0bc}
  #terrainWorkbook .alongside {display:grid;grid-template-columns:1fr 1fr;gap:7mm}
  #terrainWorkbook .alongside .ask {font-size:10pt}
  #terrainWorkbook .alongside .longanswer i {min-height:9mm}
  #terrainWorkbook .lessonLink .explanation{font-size:10.3pt;line-height:1.46}
  #terrainWorkbook .lessonLink .given{font-size:9.7pt}
  #terrainWorkbook .lessonLink .ask{margin-top:1.75mm}
  #terrainWorkbook .flowFigure{display:flex;align-items:center;gap:3mm;padding:3mm 0 2mm;border-bottom:.2mm solid #a8c2bd}
  #terrainWorkbook .flowFigure svg{display:block;flex:none;width:112mm;height:37mm}
  #terrainWorkbook .flowFigure div{font-size:9.5pt;line-height:1.48}
  #terrainWorkbook .flowFigure b{color:#07554b;display:block;font-size:10.2pt;margin-bottom:1mm}
  #terrainWorkbook .paperSketch{display:grid;grid-template-columns:minmax(0,1fr) 87mm;gap:8mm}
  #terrainWorkbook .paperSketch .longanswer i {min-height:9mm}
  #terrainWorkbook .paperSketch .ask{font-size:10pt}
  #terrainWorkbook .paperSketch svg {display:block;width:87mm;height:44mm;margin-top:2mm}
  #terrainWorkbook .explanation {padding:0 2mm;font-size:11.2pt;color:#143a37;line-height:1.65}
  #terrainWorkbook .footnote{position:absolute;bottom:8mm;left:10.35mm;right:10.35mm;gap:3mm;font-size:8.3pt;color:#4b6864;line-height:1.45;padding-top:2.4mm;margin-top:3mm;border-top:.27mm solid #9ebbb4}
  #terrainWorkbook .footnote b{white-space:nowrap;font-weight:650;color:#0f695b;font-size:9pt}
}
`
// Fit the 3,780 m mountain sheets in 189 mm at 1:20 000. Reservoir
// extents vary. Use the largest standard printed scale that fits the page.
export function paperScale(span, limit = 189) {
  const ratio = [5000, 10000, 20000, 25000, 50000, 75000, 100000].find(
    (r) => (span * 1000) / r <= limit + 0.0001,
  )
  return { ratio, width: (span * 1000) / ratio }
}
function graphic(tool, q, answer, model) {
  const c = canvas(2100, 1500),
    g = c.getContext('2d')
  const study = { q, model, state: { shown: answer, plot: model ? { open: true, active: -1 } : null } }
  const section = answer && q.proof === 'section'
  let desc
  const span = tool.coast ? 945 : tool.a.v.w
  const { ratio, width } = paperScale(span, q.pair ? 143 : 189)
  if (section) {
    g.scale(c.width / W, c.height / H)
    drawSection(g, tool.a, tool.evidence(), null, false)
    desc = '沿線剖面　兩軸的比例不同，坡度須用高差和水平距離計算。'
  } else if (tool.coast) {
    g.scale(c.width / W, c.height / H)
    g.fillStyle = '#f6edda'
    g.fillRect(0, 0, W, H)
    tool.paperPair(g)
    decorate(g, { w: span }, false, false)
    desc = '歷史圖幅對齊後的近似比例 1 : 5 000　兩圖同尺度'
  } else {
    const was = tool.divide
    try {
      if (q.pair && !!was !== answer) tool.act('divide')
      const view = {
        lens: 'contours',
        style: 'relief',
        grid: true,
        study,
        zoom: 1,
        x: 0,
        y: 0,
        omit: studyObstacles(tool, study).map(tool.a.pos),
      }
      frame(g, tool.a, (ctx) => studyDrawing(ctx, tool, study, false), true, false, view)
    } finally {
      if (q.pair && was !== tool.divide) tool.act('divide')
    }
    desc =
      '1 : ' +
      ratio.toLocaleString('en-US').replaceAll(',', ' ') +
      '　等高距 20 m　香港 1980 方格網　藍色大格邊長 1 km'
  }
  const mm = section ? 189 : width
  c.style.width = mm + 'mm'
  c.style.height = (mm * H) / W + 'mm'
  return { c, desc, section }
}
function printedStorm(s, q) {
  const { before } = s,
    { scale, retain } = comparison(s, true)
  const length = before.bins.length - 1
  const px = (i) => 65 + (436 * i) / length
  const py = (v) => 125 - (90 * v) / before.peak
  const series = (ratio) =>
    before.bins.map((v, i) => px(i).toFixed(1) + ',' + py(ratio * v).toFixed(1)).join(' ')
  const label = (v) => (v >= 1 ? v.toFixed(1) : +v.toPrecision(2))
  const interval = Math.ceil(length / 50) * 10
  const ticks = []
  for (let i = 0; i < length * 0.95; i += interval) ticks.push(i)
  return `<div class="flowFigure"><svg viewBox="0 0 530 174" xmlns="http://www.w3.org/2000/svg" font-size="14" fill="#365253" font-weight="550" role="img" aria-label="未截留與截留後的流量曲線">
   <rect x="65" y="33" width="436" height="92" fill="#eff6f1"/>
   <path d="M65 35H501 M65 80H501 M65 125H501" stroke="#7b998a" fill="none" stroke-dasharray="5 3"/>
   <path d="M65 24V125H501" stroke="#334f4c" fill="none"/>
   <g text-anchor="end"><text x="55" y="40">${label(before.peak)}</text><text x="55" y="85">${label(before.peak / 2)}</text><text x="55" y="130">0</text><text x="55" y="17">m³/s</text></g>
   <path d="M79 14H120" stroke="#a3540c" stroke-dasharray="7 4" stroke-width="3"/>
   <text x="131" y="19">未截留</text>
   <path d="M245 14H286" stroke="#006554" stroke-width="3.2"/>
   <text x="297" y="19">截留 ${retain}%</text>
   <g text-anchor="middle">${ticks
     .concat(length)
     .map((i) => `<path d="M${px(i)} 125v5" stroke="#365253"/><text x="${px(i)}" y="148">${i}</text>`)
     .join('')}
   <text x="281" y="170">開始降雨後的時間（分鐘）</text></g>
   <polyline stroke="#a3540c" stroke-dasharray="7 4" stroke-width="2.8" stroke-linejoin="round" fill="none" points="${series(1)}"/>
   <polyline stroke="#006554" stroke-width="3.3" fill="none" stroke-linejoin="round" points="${series(scale)}"/>
   </svg><div><b>水塘入流模擬</b>${esc(q.supplement.data)}截留部分在模擬期內不再流入水塘。</div></div>`
}
function leaf(tool, q, title, place, answer) {
  const page = document.createElement('div'),
    code = 'T0' + (q.index + 1)
  page.className = 'leaf ' + (answer ? 'modelAnswer' : 'student') + (q.supplement ? ' lessonLink' : '')
  const model = q.index === 0 ? sketchModel(tool.evidence()) : null
  const { c, desc, section } = graphic(tool, q, answer, model)
  const unit = esc(q.unit || '')
  const response =
    q.mode === 'choice'
      ? `<div class="choices">${q.labels.map((t, j) => `<span><i></i>${'ABC'[j]}　${esc(t)}</span>`).join('')}</div>`
      : `<div class="workline">${unit}</div>`
  const correct =
    q.mode === 'choice'
      ? 'ABC'[q.answer] + '　' + q.labels[q.answer]
      : q.mode === 'grid'
        ? q.answer
        : q.mode === 'bearing'
          ? String(q.answer).padStart(3, '0') + '° （±5°）'
          : q.index === 0
            ? '1 : ' + q.answer.toFixed(1)
            : q.answer.toFixed(1) + ' m'
  const second = `<div class="ask"><strong>2</strong>${esc(q.explain)}</div>
    <div class="longanswer"><i></i><i></i><i></i></div>`
  const drawing = model
    ? `<div class="paperSketch"><div>${second}</div><div>
      <div class="ask"><strong>3</strong>估讀五點的高程（米），畫出剖面。</div>
      ${sketchGraph(model)}</div></div>`
    : second
  const practice = q.supplement
    ? `<div class="alongside"><div>${second}</div><div><div class="ask"><strong>3</strong>${esc(q.pair ? q.supplement.ask : q.supplement.paper)}</div><div class="longanswer"><i></i><i></i><i></i></div></div></div>`
    : drawing
  const body = answer
    ? `<div class="given">${esc(q.concept)}</div>
    <div class="ask"><strong>1</strong>${esc(correct)}</div>
    <div class="ask"><strong>2</strong>參考解釋</div>
    <div class="explanation">${esc(q.solution)}</div>
    ${
      model
        ? `<div class="ask"><strong>3</strong>第 1 至 5 點的參考高程依次約為 ${model.points
            .slice(1, 6)
            .map((p) => Math.round(p.z))
            .join('、')} 米。</div>`
        : ''
    }
    ${q.supplement ? `<div class="ask"><strong>3</strong>${q.supplement.title}</div><div class="explanation">${esc(q.supplement.answer)}</div>` : ''}
    <div class="given" style="margin-top:4mm">模型限制　${esc(tool.limit)}</div>`
    : `<div class="given">${esc(q.intro)}${q.pair ? '　試在圖上標出分水嶺，並用箭嘴表示兩點的水流方向。' : ''}</div>
    <div class="ask"><strong>1</strong>${esc(q.ask)}</div>${response}${practice}`
  const other = q.index === 3 ? '、水務署及香港天文台' : q.index === 1 ? '及香港天文台' : ''
  page.innerHTML = `<div class="mastline"><span><b>${code}</b>香港地形實驗室　/　${esc(q.unitTag)}</span>
      <span>${answer ? '教師版　/　參考答案' : '姓名 __________________　班別 ______　日期 __________'}</span></div>
      <div class="nameplate"><strong>${esc(q.topic)}</strong><span>${esc(place)}　·　${esc(title)}</span></div>
      <div class="graphic"></div>
      <div class="caption"><span>${desc}</span><span>${section ? '高程以米計' : '<i></i>校準線 20 mm'}</span></div>
      ${q.pair ? printedStorm(tool.evidence(), q) : ''}
      ${body}
      <div class="footnote"><span>資料 © 香港特別行政區政府地政總署${other}。Open Starling 365 自繪教學圖及原創練習。<br>請以 A4 原大 100% 列印。量距前核對校準線。如有縮放，改用圖上比例尺。</span>
      <b>${answer ? '參考' : '練習'}　${code}</b></div>`
  page.querySelector('.graphic').append(c)
  return page
}
let teardown
export function printExercise(tool, study, title, place, answers = false) {
  teardown?.()
  const pages = document.createElement('div')
  pages.id = 'terrainWorkbook'
  const style = document.createElement('style')
  style.textContent = paperStyle
  const { q } = study
  pages.append(leaf(tool, q, title, place, false))
  if (answers) pages.append(leaf(tool, q, title, place, true))
  document.head.append(style)
  document.body.append(pages)
  document.body.classList.add('dsePrinting')
  teardown = () => {
    pages.remove()
    style.remove()
    document.body.classList.remove('dsePrinting')
    window.removeEventListener('afterprint', teardown)
    teardown = null
  }
  window.addEventListener('afterprint', teardown, { once: true })
  try {
    window.print()
  } catch (error) {
    teardown()
    throw error
  }
}
