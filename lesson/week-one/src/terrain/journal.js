// Serialize one instant once for the notebook, PNG and CSV. All canvases
// and coordinates belong to this document and leave only on explicit export.
import { canvas, ink } from './atlas.js'
import { esc } from './widgets.js'

export function observation(root, tool, title, place, index, level, detail = {}) {
  const all = (s) => Array.from(root.querySelectorAll(s))
  const read = (el) => el.innerText.replace(/\s+/g, ' ').trim()
  const settings = all('#inputs input,#inputs select,#inputs [aria-pressed=true]')
    .filter((el) => !el.closest('.quick'))
    .map((el) => {
      if (el.matches('button')) return read(el)
      // Write the date behind the solar calculation, never an editor buffer.
      const value = el.dataset.i === 'date' && tool.date
        ? tool.date().date
        : el.matches('select')
        ? el.selectedOptions[0].textContent
        : el.parentElement.querySelector('output')?.textContent || el.value
      return el.getAttribute('aria-label') + ' ' + value
    })
  const readings = all('#result .metrics div').map((el) => [
    read(el.querySelector('small')),
    read(el.querySelector('strong')),
  ])
  const observations = all(
    '.clue .reading,.clue p,#result .reading .condition,#result .coverage .reading,#result p,#result .day',
  ).map(read)
  settings.unshift(...(detail.settings || []))
  observations.push(...(detail.comments || []))
  const points = tool.points?.() || tool.handles?.() || []
  const coord = points.length
    ? '香港方格網（米） ' + points.map(([x, y]) => Math.round(x) + ',' + Math.round(y)).join(' → ')
    : ''
  const extra = all('.legend span').map((el) => [read(el), el.querySelector('i').style.backgroundColor])
  const ok = root.querySelector('#pass').classList.contains('won')
  const row = [
    title,
    place,
    [...settings, coord].filter(Boolean).join(' · '),
    [...readings.map((x) => x.join(' ')), ...observations].join(' · '),
  ]
  return { row, index, level, readings, observations, coord, settings, extra, ok }
}
export function thumbnail(map) {
  const c = canvas(280, 200)
  c.getContext('2d').drawImage(map, 0, 0, 280, 200)
  return c.toDataURL('image/jpeg', 0.85)
}
export function entry(record, num) {
  const { row, readings, observations, settings, coord, picture, ok } = record
  return `<article class="entry" data-index="${record.index}">
  <div class="recordTitle"><img alt="" width="98" height="70" src="${picture}">
    <div><small>第 ${num} 項　·　${esc(row[1])}</small><h2>${esc(row[0])}</h2></div>
    ${ok ? '<span class="met">已達標</span>' : ''}</div>
  <div class="metrics">${readings.map(([label, value]) => '<div><small>' + esc(label) + '</small><strong>' + esc(value) + '</strong></div>').join('')}</div>
  <div class="settings">${settings.map((t) => '<span>' + esc(t) + '</span>').join('')}</div>
  <details><summary>查看觀察和座標</summary>
    ${[...observations, coord]
      .filter(Boolean)
      .map((t) => '<p>' + esc(t) + '</p>')
      .join('')}
  </details>
 </article>`
}
export function sheet(record, map, extra, limit, copyright) {
  const {
    row: [title, place, settings],
    readings,
    observations,
    extra: legend,
    ok,
  } = record
  const work = canvas(1320, 3750),
    g = work.getContext('2d')
  const W = 1320,
    pad = 52,
    col = W - 2 * pad
  const stamp = (x, y, text, size, weight = 500, color = ink, align = 'left') => {
    g.font = weight + ' ' + size + 'px system-ui,"PingFang HK",sans-serif'
    g.textAlign = align
    g.fillStyle = color
    g.fillText(text, x, y)
  }
  const rect = (x, y, w, h, r, fill) => {
    g.fillStyle = fill
    g.beginPath()
    g.roundRect(x, y, w, h, r)
    g.fill()
  }
  const box = (c, y, h) => {
    g.save()
    g.beginPath()
    g.roundRect(pad, y, col, h, 18)
    g.clip()
    g.drawImage(c, pad, y, col, h)
    g.restore()
  }
  rect(0, 0, W, work.height, 0, '#ffffff')
  rect(0, 0, W, 156, 0, '#0c403d')
  stamp(pad, 51, '香港地形實驗室   /   觀察紀錄', 23, 600, '#ffda7c')
  stamp(pad, 112, title, 40, 720, 'white')
  stamp(W - pad, 113, place, 36, 650, '#f3fff5', 'right')
  if (ok) stamp(W - pad, 51, '本次達標', 22, 650, '#ffe39c', 'right')
  let y = 187
  if (extra) {
    box(extra, y, 478)
    y += 494
  }
  box(map, y, 869)
  y += 915
  let x = pad
  for (const [name, color] of legend) {
    rect(x, y - 17, 19, 19, 5, color)
    g.lineWidth = 1
    g.strokeStyle = '#22453d80'
    g.stroke()
    stamp(x + 29, y, name, 21, 520)
    x += g.measureText(name).width + 65
  }
  y += 30
  rect(pad, y, col, 124, 17, '#eaf5f0')
  const step = col / readings.length
  readings.forEach(([label, value], i) => {
    const x = pad + step * i + 31
    if (i) rect(x - 31, y + 19, 2, 86, 1, '#c7dcd2')
    stamp(x, y + 42, label, 22, 540, '#3a665e')
    stamp(x, y + 92, value, 34, 710)
  })
  y += 176
  function paragraph(text, size, color) {
    g.font = '500 ' + size + 'px system-ui,"PingFang HK",sans-serif'
    let line = ''
    for (const word of text.match(/[a-zA-Z0-9.,:%°/+²³−→-]+|./gu) || []) {
      if (g.measureText(line + word).width > col - 16 && !/^[。，、）]/u.test(word)) {
        stamp(pad, y, line, size, 500, color)
        y += Math.round(size * 1.55)
        line = ''
      }
      line += word
    }
    stamp(pad, y, line, size, 500, color)
    y += Math.round(size * 1.6)
  }
  stamp(pad, y, '實驗設定', 24, 720, '#056851')
  y += 39
  paragraph(settings, 23, ink)
  if (observations.length) {
    y += 17
    stamp(pad, y, '觀察結果', 24, 720, '#056851')
    y += 39
    paragraph(observations.join('　·　'), 23, ink)
  }
  y += 10
  rect(pad, y, col, 2, 1, '#dbe5df')
  y += 38
  paragraph('教學模型　' + limit, 19, '#476562')
  paragraph(copyright, 18, '#476562')
  const out = canvas(W, Math.ceil(y + 23))
  out.getContext('2d').drawImage(work, 0, 0)
  return out
}
