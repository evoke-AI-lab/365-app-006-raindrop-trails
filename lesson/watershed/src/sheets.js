import { esc, $, brand } from './ui.js'
import { credit, caution } from './elevation.js'
import { metric, areaText, describe, relation } from './water.js'
import { questionCode } from './practice.js'
import { activityName, paperState, renderMap } from './cards.js'

function exercise(n, title, student, teacher, show, rows = 1) {
  const body = show ? teacher : student
  return `<section class="item"><h3><i>${n}</i> ${esc(title)}</h3><p>${esc(body)}</p>${show ? '' : Array.from({ length: rows }, () => '<div class="line"></div>').join('')}</section>`
}
function comparison(m, s, teacher) {
  const p = s.p
  const [a, b] = p.legs
  const line =
    [a, b]
      .map(
        (v, j) => 'AB'[j] + '　' + v.out.name + '，水路 ' + metric(v.len) + '，終點高程 ' + m.z[v.end] + ' m',
      )
      .join('。') + '。'
  let q3 = s.site.question,
    answer = s.site.task
  const standard = s.site.a === p.a && s.site.b === p.b
  if (!standard || s.site.key === 'custom' || s.site.key === 'local') {
    q3 = '如果只能移動一個起點，你會把它移到哪裏？'
    answer = '先固定 A，再將 B 移到山脊另一側。記錄移動前後的終點，以及兩條水路是否共用陸地方格。根據這兩項觀察作答。'
  }
  if (standard && s.site.key === 'saiwan') q3 = 'B 分別向西移動兩格和三格，高程和流向有甚麼變化？'
  if (standard && s.site.key === 'lantau') q3 = '沿山谷走向下游，會看見甚麼變化？'
  if (standard && s.site.key === 'saiwan')
    answer =
      'B 向西移動 2 格和 3 格後，高程均為 299 m。移至第 3 格（45 m）時兩條水路才匯合，其後共同流經約 778 m。需觀察鄰近方格的坡向才能判斷流向。'
  else if (standard && s.site.key === 'patsin')
    answer = '兩滴雨均流至船灣淡水湖邊，但進入水塘前沒有經過同一格。流入同一水塘並不代表兩條水路相交。'
  else if (standard && s.site.key === 'lantau')
    answer =
      'A 流經約 ' +
      metric(a.ds[p.joins[0]]) +
      '，B 流經約 ' +
      metric(b.ds[p.joins[1]]) +
      ' 後相遇。P 移過匯合處時，另一條支流的上游範圍也計算在內，因此面積會突然增加。'
  if (standard) {
    const model = {
      sharp:
        'A 向西北流至蚺蛇灣一帶，B 流至東灣附近。沿山谷讀圖，等高線的 V 形尖端通常指向上游。兩個終點相距約 ' +
        metric(p.endGap) +
        '。',
      needles:
        'A 流至城門水塘邊，B 流至下城門水塘邊。兩個終點陸地方格的高程相差 ' +
        Math.abs(m.z[a.end] - m.z[b.end]) +
        ' m。這個差值並非兩個水面的高度差。',
      peak: '在這組例子中，A 的起點較高，水路也較長。單憑高程不足以判斷水路長度，還要考慮起點與終點的水平距離、坡度和水路的曲折程度。',
      'tai-tam':
        '兩條水路在大潭中水塘邊的終點不同，相距約 ' +
        metric(p.endGap) +
        '。兩者的上游面積分別為 ' +
        areaText(s.regions[0].area) +
        ' 和 ' +
        areaText(s.regions[1].area) +
        '。',
      twins:
        'A 落差 ' +
        a.fall +
        ' m，B 落差 ' +
        b.fall +
        ' m，水路長度只差約 ' +
        Math.round(Math.abs(a.len - b.len)) +
        ' m。可以比較剖面圖和各段坡度。',
      'pat-split':
        '地圖上方為北。A 向南流至零高程區邊緣，B 先向另一側匯流，再到達船灣淡水湖邊。兩條水路沒有經過同一格。',
      south:
        '從 B 向下游約 887 m，集水範圍比上一格增加 1,562 格，約 35.15 公頃。增幅最大的一格位於兩條水路匯合之後。',
      'shek-pik':
        'A 終點的上游面積約為 ' +
        areaText(s.regions[0].area) +
        '，B 約 ' +
        areaText(s.regions[1].area) +
        '。相差約 ' +
        areaText(Math.abs(s.regions[0].area - s.regions[1].area)) +
        '。這兩個入水口只佔水塘入水口的一部分。',
      dragon:
        '兩個起點同樣高 ' +
        m.z[p.a] +
        ' m，但分別流向大浪灣和土地灣附近。兩個終點相距約 ' +
        metric(p.endGap) +
        '，需根據附近的坡向和山脊位置解釋。',
    }
    if (Object.hasOwn(model, s.site.key)) answer = model[s.site.key]
    if (s.site.lake != null) {
      const share = (s.regions[0].size + s.regions[1].size) / s.site.size
      answer =
        '兩個入水位上游面積分別為 ' +
        areaText(s.regions[0].area) +
        ' 和 ' +
        areaText(s.regions[1].area) +
        '，合共佔這個水塘模型集水面積約 ' +
        (100 * share).toFixed(1) +
        '%。未計引水道。'
    }
  }
  return (
    exercise(
      1,
      '兩滴雨會在途中相遇嗎？',
      '在圖上用箭嘴畫出兩條預計的水路。圈出「會 ／ 不會」，再引用一項地形線索解釋。',
      relation(p) + '。' + describe(p),
      teacher,
    ) +
    exercise(
      2,
      '比較兩條水路',
      '輸入題號，記下兩個終點附近的地名和水路長度。比較圖上的直線距離和沿水路量度的距離。',
      line,
      teacher,
    ) +
    exercise(3, q3, '揭曉後返回探索，試驗一次。用兩個數值或兩個位置支持你的解釋。', answer, teacher, 2)
  )
}
function drainage(m, s, teacher) {
  const { gauge, p, index, active } = s,
    t = p.legs[active]
  const previous = index > 0 ? gauge.tree.count[gauge.tree.index(t.cells[index - 1])] : 0
  const before = index
    ? '與上一格相比，P 增加了 ' + (gauge.size - previous).toLocaleString('en-US') + ' 格。'
    : 'P 已在雨滴起點。'
  return (
    exercise(
      1,
      '圈出 P 的集水區',
      '從 P 開始，沿分水嶺繞一圈，返回 P。試在圈內和圈外各畫一個箭嘴，表示水流方向。',
      '着色部分是集水區，細線代表上游支流。圈內每格的雨水都會流經 P。接近 P 時應收窄邊界，避免把下游包括在內。',
      teacher,
    ) +
    exercise(
      2,
      '用模型檢查邊界',
      '輸入題號開啟練習。比較你畫的邊界和模型，選一個有分歧的位置，解釋該處的雨水會否流經 P。',
      '集水區共 ' +
        gauge.size.toLocaleString('en-US') +
        ' 格，約 ' +
        areaText(gauge.area) +
        '。錯漏位置可用「測試漏圈處」或「測試多圈處」驗證。若完全吻合，請學生比較圈外一點。',
      teacher,
      2,
    ) +
    exercise(
      3,
      '沿水路移動 P，面積有甚麼變化？',
      '返回探索，將 P 沿水路移到另一格，比較兩次量度的上游面積。',
      '向下游移動一格後，集水區包括原有上游方格、新的一格和新匯入的支流。' + before,
      teacher,
      1,
    )
  )
}
export function buildPage(m, s, teacher, draw) {
  const paper = document.createElement('article')
  const opts = paperState(s, draw, teacher)
  const { c, interval } = renderMap(m, opts, { plan: true, w: 802, h: 464, scale: 2 })
  const code = questionCode(s.p, draw ? 'AB'[s.active] : 'M', draw ? s.gauge.point : null)
  const kind = draw ? '圈出集水區' : '追蹤兩滴雨'
  const ref = draw ? '觀察點 P 高程 ' + m.z[s.gauge.point] + ' m' : '起點 A、B 相距約 ' + metric(s.p.startGap)
  const guide = draw
    ? teacher
      ? '着色部分為雨水流經 P 的上游範圍，細線為模型支流'
      : '沿山脊畫線，圈出雨水會流向 P 的土地'
    : teacher
      ? '藍色 A　橙色 B　紫色共用　虛線為平地或填窪推算'
      : '匯合指兩條水路經過同一個陸地方格，包括終點'
  paper.className = 'page ' + (teacher ? 'key' : 'student')
  paper.innerHTML = `<header><span>${brand} DD365　/　${activityName}</span><b>${teacher ? '教師參考' : '學生工作紙'}　·　題號 ${code}</b></header>
  <div class="titleRow"><h1>${esc(s.site.name)}　<span>${kind}</span></h1><p>${teacher ? '香港地理　／　地形讀圖' : '班別 __________　 姓名 _________________'}</p></div>
  <div class="mapBox"></div>
  <div class="caption"><span>等高距 ${interval} m　·　${ref}</span><span>${guide}</span></div>
  <div class="items">${draw ? drainage(m, s, teacher) : comparison(m, s, teacher)}</div>
  <footer><b>${teacher ? '推算說明　' : '讀圖提示　'}</b>${teacher ? '每格沿最陡下降方向移動，平地及窪地另作處理。水塘、連片零值面或資料邊緣前一格為終點。' : '輸入題號前先自行畫圖。地圖上方為北，數字為高程（米），每個地形格代表 225 平方米。'}<br>${esc(caution)}<br>${esc(credit)}</footer>`
  $('.mapBox', paper).append(c)
  return paper
}
export function sheets(m, s, kind, draw) {
  const target = $('#paper')
  target.replaceChildren()
  for (const k of kind === 'both' ? [false, true] : [kind === 'teacher'])
    target.append(buildPage(m, s, k, draw))
  return target
}
