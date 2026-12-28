import { sheet, button as btn, download, esc } from './ui.js'
import { credit, caution } from './elevation.js'
import { xy, cellArea, EVEN, FILL } from './grid.js'
import { questionCode } from './practice.js'
import { codeBlock } from './dialogs.js'
const csvField = (x) => '"' + String(x).replaceAll('"', '""') + '"'
export function exportCSV(m, s) {
  const legs = s.p.legs
  const rows = [
    [
      '雨滴',
      '步號',
      '東距_m_HK1980',
      '北距_m_HK1980',
      '原始高程_m_HKPD',
      '累計平面路程_m',
      '上游格數',
      '上游面積_m2',
      '平地定向',
      '填窪',
      '另一水路會否經過',
      '終點名稱或附近地名',
      '來源及權屬',
      '限制',
    ],
  ]
  for (let k = 0; k < 2; k++) {
    const p = legs[k],
      tree = s.trees[k]
    for (let j = 0; j < p.cells.length; j++) {
      const i = p.cells[j],
        size = tree.count[tree.index(i)],
        t = m.f[i]
      rows.push([
        'AB'[k],
        j,
        ...xy(i),
        m.z[i],
        p.ds[j].toFixed(2),
        size,
        size * cellArea,
        +!!(t & EVEN),
        +!!(t & FILL),
        +(s.p.meet && j >= s.p.joins[k]),
        p.out.name,
        j ? '' : credit,
        j ? '' : caution,
      ])
    }
  }
  return '\ufeff' + rows.map((a) => a.map(csvField).join(',')).join('\r\n') + '\r\n'
}
import { svg, $ } from './ui.js'
import { resultCard } from './cards.js'
import { sheets } from './sheets.js'

function item(action, title, sub, icon) {
  return `<button class="menuItem" data-act="${action}">${svg(icon, 22)}<span>${esc(title)}<small>${esc(sub)}</small></span>${svg('ChevronRight', 16)}</button>`
}
export function outputActions(m, lab, view) {
  const { s } = lab
  const code = () =>
    questionCode(
      s.p,
      s.tab === 'basin' ? 'AB'[s.active] : s.task === 'meet' ? 'M' : 'D',
      s.tab === 'basin' ? s.gauge.point : null,
    )
  const printable = () => s.tab !== 'basin' || s.gauge.size >= 8
  // Direct browser printing always starts with a blank student worksheet.
  // The explicit export buttons prepare their own one-off page selection.
  window.addEventListener('beforeprint', () => {
    if ($('#lab') && !$('#paper').childElementCount) sheets(m, s, 'student', s.tab === 'basin' && printable())
  })
  window.addEventListener('afterprint', () => $('#paper').replaceChildren())
  function ready(kind, b) {
    b?.closest('dialog')?.close()
    sheets(m, s, kind, s.tab === 'basin')
    // Keep the generated pages available to print preview on WebKit even
    // on platforms where window.print returns before the sheet closes.
    window.print()
  }
  function imageDialog(b) {
    b.closest('dialog')?.close()
    const c = resultCard(m, s, lab.display(), view())
    const filename =
      s.site.name + '-' + (s.task ? '作答紀錄' : s.tab === 'flow' ? '比較水路' : '上游集水區') + '.png'
    // A real image element also gives touch users the OS long-press menu.
    const d = sheet(
      '實驗圖卡',
      `<img class="poster" alt="${esc(filename)}"><p class="note">1080 × 1350　·　只會儲存在你的裝置。手機亦可以長按圖片儲存。</p>`,
      {
        foot: btn('dismiss', '返回', '', 'light') + btn('png', '儲存圖片', 'Download', 'primary'),
      },
    )
    $('.poster', d).src = c.toDataURL('image/png')
    $('[data-act="png"]', d).onclick = () => download(filename, decodePNG($('.poster', d).src), 'image/png')
  }
  return {
    outputs() {
      const locked = s.task && !s.answer,
        basin = s.tab === 'basin'
      const label = basin ? '圈集水區' : '判斷匯流'
      const pic = item(
        'graphic',
        s.task ? '儲存作答紀錄' : '實驗圖卡',
        '4∶5 PNG 圖片，會自動放回全景',
        'Image',
      )
      const csv = item('csv', '逐格水路數據', '座標、高程、水路距離及上游面積 · CSV', 'Sheet')
      const print = item(
        'student',
        '學生工作紙',
        'A4 · ' + (basin ? '只圈 P 的上游' : label) + '，隱藏水路和解答',
        'FileText',
      )
      const key = item('teacher', '教師參考', 'A4 · 同一幅圖附答案和解說', 'ClipboardCheck')
      const both = item('both', '工作紙連教師參考', '分開兩頁列印，亦可以另存 PDF', 'Printer')
      const menu =
        (!locked ? pic : '') +
        (printable()
          ? print + (!s.task ? key + both : '')
          : '<p class="note">P 的上游格太少，請先將 P 移向下游，再印圈圖練習。</p>') +
        (!locked ? csv : '')
      sheet(
        '匯出',
        `<h3>${esc(s.site.name)} · ${basin ? '觀察點 P' : '兩滴雨'}</h3><div class="outmenu">${menu}</div>${codeBlock(code())}
    <p class="note">${!s.task && !basin ? '在「課堂挑戰」輸入這組號碼，可重現兩個落點。如需先隱藏答案，請在「課堂挑戰」取得題號。' : '使用相同版本，在「課堂挑戰」輸入題號即可重新作答。'} 題號不包含作答內容。</p>`,
      )
    },
    csv(b) {
      b.closest('dialog')?.close()
      download(s.site.name + '-水路.csv', exportCSV(m, s), 'text/csv;charset=utf-8')
    },
    record: imageDialog,
    graphic: imageDialog,
    student: (b) => ready('student', b),
    teacher: (b) => ready('teacher', b),
    both: (b) => ready('both', b),
  }
}
function decodePNG(s) {
  const b = atob(s.split(',')[1]),
    data = new Uint8Array(b.length)
  for (let i = 0; i < b.length; i++) data[i] = b.charCodeAt(i)
  return data
}
