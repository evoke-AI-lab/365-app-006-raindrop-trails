import { $, $$, on, panel, btn, icon, esc } from './dom.js'
import { lengths } from '../../watershed/src/grid.js'
import { compass, evidence } from '../../watershed/src/slope.js'
import { metric } from '../../watershed/src/water.js'
import { neighbours, stepLabel } from './catchment.js'
const letter = ['甲', '乙']
const pct = (n) => n.toFixed(1) + '%'
const ink = (x, y, text, size = 14, color = '#304e5c', weight = 700) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="middle" dominant-baseline="central">${esc(text)}</text>`
function tile(q, i, pick, shown, scale) {
  const loc = (j) => {
    const x = (j % 3) - 1,
      y = Math.floor(j / 3) - 1
    const cell = q.cells[j],
      z = cell.water ? q.z : cell.value
    return [184 + x * 92 - y * 20, 130 + y * 63 + x * 3 - (z - q.z) * scale]
  }
  const bg = [],
    labels = []
  for (let j = 0; j < 9; j++) {
    const [x, y] = loc(j),
      c = q.cells[j],
      mid = c.source,
      w = c.water,
      choose = !mid && c.k === pick,
      goal = shown && c.chosen
    const face = mid
      ? '#164154'
      : w
        ? '#7acddd'
        : goal
          ? '#16b096'
          : choose
            ? '#ffd88c'
            : c.value > q.z
              ? '#d8e5d4'
              : '#e9ede3'
    const edge = mid ? '#0c2739' : goal ? '#007a66' : choose ? '#cf841c' : w ? '#4c909b' : '#9eb6ae'
    const param = `${i}#${c.k}`
    const text = w ? (c.lake ? '水塘' : '邊緣') : String(c.value)
    const info = mid ? 'B 中心格 ' + text + ' 米' : compass[c.k] + '，' + text + (w ? '' : ' 米')
    const d = 22 + Math.max(-15, Math.min(24, (c.value - q.z) * scale))
    bg.push(`<g transform="translate(${x} ${y})" ${mid || shown ? 'role="img"' : `data-w="rainVote" data-v="${param}" role="button" tabindex="0" aria-pressed="${choose}"`} aria-label="${info}">
  <path d="M -54 27 L -54 ${27 + d} L 34 ${30 + d} L 54 ${-27 + d} V-27 L34 30Z" fill="${edge}" stroke="${edge}" stroke-width="1.5"/>
  <path d="M 34 30 V ${30 + d} L54 ${-27 + d} V-27Z" fill="#01183530"/>
  <path class="tileTop" d="M-54 27L-34 -30L54 -27L34 30Z" fill="${face}" stroke="${goal ? '#0e6a5f' : choose ? '#bb6619' : '#fff'}" stroke-width="${goal || choose ? 3 : 1.4}"/>
  </g>`)
    const col = mid || goal ? '#fff' : '#1c3e43'
    labels.push(
      ink(x - 2, y + 8, text, text.length > 3 ? 16 : 20, col, 760) +
        ink(x + 3, y - 13, mid ? 'B' : compass[c.k], 11.8, col, 520),
    )
    if (choose) labels.push(ink(x + 29, y + 2, '●', 12, goal ? '#fff499' : '#a54519'))
  }
  const dest = shown ? q.dir : pick
  if (dest !== null) {
    const [x, y] = loc(q.cells.findIndex((c) => c.k === dest)),
      [cx, cy] = loc(4),
      theta = Math.atan2(y - cy, x - cx)
    const a = Math.cos(theta),
      b = Math.sin(theta),
      r = Math.hypot(x - cx, y - cy)
    const tip = Math.max(31, r - Math.min(28, r * 0.34)),
      stem = Math.min(27, tip - 12)
    const colour = shown ? '#ed602e' : '#b97212'
    labels.push(
      `<g transform="translate(${cx} ${cy}) rotate(${(theta * 180) / Math.PI})"><path d="M${stem} 0H${tip - 10}" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M${stem} 0H${tip - 10}" stroke="${colour}" stroke-width="5" stroke-linecap="round"/><path d="M${tip} 0l-13 -8v16Z" fill="${colour}" stroke="#fff" stroke-width="1.5"/></g>`,
    )
  }
  return `<svg class="tileSlope" role="group" aria-label="${letter[i]}位置，北面在上方，九格高度以米計" viewBox="0 0 368 265" xmlns="http://www.w3.org/2000/svg"><ellipse cx="183" cy="215" rx="120" ry="30" fill="#173e3d15"/>${ink(326, 22, '↑ 北', 15)}${bg.join('')}<g pointer-events="none">${labels.join('')}</g></svg>`
}
function explain(row, pick) {
  const q = row.q
  const answer =
    pick === null
      ? '模型向' + q.heading
      : pick === q.dir
        ? '預測正確 · 向' + q.heading
        : '估向' + compass[pick] + ' · 模型向' + q.heading
  const calc = q.routed
    ? evidence(q)
    : `下降 ${q.z - q.target.value} m ÷ ${lengths[q.dir].toFixed(q.dir % 2 ? 1 : 0)} m ≈ ${pct(q.target.slope)}${q.tie ? '，坡度相同時按固定次序選擇。' : ''}`
  return `<strong>${answer}</strong><span>${calc}</span><small>${row.meets ? '與 A 匯合' : '未與 A 匯合'}　·　${esc(row.leg.out.name)}</small>`
}
export function drainLab(m, s, adopt) {
  const pair = neighbours(m, s)
  if (!pair) return
  const pick = [null, null]
  let shown = false
  const equal = pair[0].q.z === pair[1].q.z,
    diff = pair[0].meets !== pair[1].meets
  const max = Math.max(
    7,
    ...pair.flatMap((r) => r.q.cells.filter((c) => !c.water).map((c) => Math.abs(c.value - r.q.z))),
  )
  const d = panel(
    '一格之差',
    `<div class="slopeQuestion"><b>${equal ? '兩個起點都高 ' + pair[0].q.z + ' 米。' : '兩個起點相隔 15 米。'}第一步的流向相同嗎？</b><p>上方是北方。在兩幅圖上各選一個相鄰方格，預測 B 第一步流向哪裏。數字代表原始地面高度，單位為米。</p></div>
 <div class="slopePair">${pair.map((r, i) => `<article><div class="slopeHeading"><b>${letter[i]}</b>${stepLabel(r.offset, s.track.axis)}<small>${r.q.z} m</small></div><div class="slopeFigure"></div><div class="slopeResult" aria-live="polite"></div></article>`).join('')}</div>
 <p class="slopeHow"></p>`,
    'chooseDrain',
    btn('slopeAgain', '再估', '', 'ghost') +
      btn('slopeShow', '揭曉流向', 'Eye', 'fill') +
      btn('slopeUse', '上沙盤試甲乙', 'Layers3', 'fill'),
  )
  function repaint() {
    for (let i = 0; i < 2; i++) {
      const r = pair[i]
      $$('.slopeFigure', d)[i].innerHTML = tile(r.q, i, pick[i], shown, 18 / max)
      $$('.slopeResult', d)[i].innerHTML = shown
        ? explain(r, pick[i])
        : pick[i] === null
          ? '未選方向'
          : '我預測向' + compass[pick[i]]
    }
    $('.slopeHow', d).textContent = shown
      ? pair.some((row) => row.q.routed)
        ? '有平地、窪地或水邊時，不能單靠原始九格高度決定流向。'
        : diff
          ? '只差一格，匯流結果已經改變。對角格的水平距離約 21.2 米，直向或橫向則為 15 米。'
          : '兩次的匯流結果相同。第一步和最終去向是兩個不同的問題，可返回沙盤再作比較。'
      : '先用高差除以水平距離。相鄰格中心相距 15 米，對角格約 21.2 米。'
    $('[data-w=slopeShow]', d).hidden = shown
    $('[data-w=slopeUse]', d).hidden = !shown
    $('[data-w=slopeAgain]', d).hidden = !shown && !pick.some((x) => x !== null)
  }
  const choose = (b) => {
    if (shown) return
    const [i, j] = b.split('#').map(Number)
    pick[i] = j
    repaint()
  }
  on(
    {
      rainVote: choose,
      slopeShow: () => {
        shown = true
        repaint()
      },
      slopeAgain: () => {
        pick.fill(null)
        shown = false
        repaint()
      },
      slopeUse: () => {
        d.close()
        adopt(pair)
      },
    },
    d,
  )
  d.addEventListener('keydown', (e) => {
    if (e.target.dataset.w === 'rainVote' && ['Enter', ' '].includes(e.key)) {
      e.preventDefault()
      const v = e.target.dataset.v
      choose(v)
      $('[data-v="' + v + '"]', d)?.focus()
    }
  })
  repaint()
}
