// Original map-reading exercises. Categories differentiate syllabus content
// from applications of a method. The examples use each student's current data.
import { labText } from '../../../text.js'
import { sunPrecision } from './criteria.js'
import { comparison } from './instruments.js'
import { bearing, gridRef, calendar, dist } from './engine.js'
import { n, formatTime } from './widgets.js'
export const sources = [
  [
    '教育局 · 高中地理課程指引 2.2、4.6.1',
    'https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/pshe/Geography%20C%26A%20Guide%202022-chi.pdf#page=65',
  ],
  [
    '考評局 · 2027 地理科評核大綱',
    'https://www.hkeaa.edu.hk/DocLibrary/HKDSE/Subject_Information/geog/2027hkdse-c-geog-rev.pdf#page=3',
  ],
  [
    '考評局 · 地理科練習卷',
    'https://www.hkeaa.edu.hk/DocLibrary/HKDSE/Subject_Information/geog/PP-geog-E.pdf#page=2',
  ],
  [
    '考評局 · 2024 試卷評析',
    'https://www.hkeaa.edu.hk/DocLibrary/HKDSE/Subject_Information/geog/GEOG-PowerPoint-2024.pdf#page=37',
  ],
  [
    '牛津《高中活學地理》第 2 章延伸閱讀',
    'https://www.oupchina.com.hk/sgeog3e/sample/2-2-extended-reading_c.pdf',
  ],
]
export const topics = [
  [
    '地圖研習',
    '距離、坡度與橫切面',
    '比較直線與繞行路線的高差、水平距離和坡度。',
    '等高距相同時，等高線間距較小，表示在較短的水平距離內有相同高差，坡度較大。',
    'contours',
  ],
  [
    '延伸探究',
    '日照與地勢',
    '沿太陽的方位切開山坡，分辨山影和夜間。',
    '同一時間和地區，太陽高度角相近。朝向太陽的地形仰角較大時，山脊可能遮光。',
    'contours',
  ],
  [
    '延伸探究',
    '山脊與通視',
    labText('labSignalGoal'),
    '塔頂和接收點之間的視線是一條直線。只要有一處地面高於這條線，兩點便不能直接通視。',
    'contours',
  ],
  [
    '必修課題',
    '河盆、分水嶺與徑流',
    '判斷山脊兩側的水路，核對集水區界。',
    '分水嶺把流向不同河盆的地表水分開。找出山脊，再看兩側等高線的高程怎樣下降。',
    'contours',
  ],
  [
    '必修課題',
    '填海與海岸管理',
    '對比兩個年份的海岸位置和人類活動。',
    '先用相同位置對準兩圖，再比較岸線、海堤和工程標記。圖面年份不等於工程完工年份。',
    'pair',
  ],
  [
    '地圖研習',
    '網格座標、方位與距離',
    '找出 100 米小方格，從方格網北量度方位。',
    '先向右讀東行線，再向上讀北行線。把一公里分成十份，各取所在小格的起線。',
    'contours',
  ],
  [
    '延伸探究',
    '地勢橫切面與選線',
    '比較洞口高差與沿線的地形起伏。',
    '兩端高差小只代表中心線較平緩。山谷下切時地面降低，仍可能令中段覆土不足。',
    'contours',
  ],
  [
    '地圖研習',
    '景觀判讀與方向',
    '從山線、機位和山峰位置推斷觀察方向。',
    '在平面圖連接機位和主峰，從方格網北順時針讀角度。轉動鏡頭和移動機位會造成不同的景觀變化。',
    'contours',
  ],
]
// Give half of the last requested decimal place on either side.
const number = (answer) => ({ answer, mode: 'number', tolerance: 0.05 })
const one = (labels, answer) => ({ mode: 'choice', labels, answer })
const fix = (v) => (Math.round(v * 10) / 10).toFixed(1)
function question(i, tool) {
  const s = tool.evidence()
  if (i === 0) {
    const x = Math.round(s.rows[0].z),
      y = Math.round(s.rows.at(-1).z),
      run = Math.round(s.route.run),
      rise = Math.abs(y - x),
      a = run / rise
    return {
      intro: `A 高 ${x} m，B 高 ${y} m。沿路線量得水平全長 ${n(run)} m。`,
      ask: '用題示數值計算沿線平均坡度。寫成 1 : n，n 是多少？',
      unit: '取一位小數',
      ...number(+fix(a)),
      hint: '用水平全長除以兩端高差的絕對值，兩者要用相同單位。',
      explain: '為甚麼平均坡度不能代表沿途最陡的路段？',
      solution: `兩端高差為 ${rise} m。${n(run)} ÷ ${rise} ≈ ${fix(a)}，所以平均坡度約為 1 : ${fix(a)}。沿途坡度會改變，最陡的 60 m 坡度為 ${fix(s.route.steep)}%，比全程平均的 ${fix((rise / run) * 100)}% 大。`,
      proof: 'section',
    }
  }
  if (i === 1) {
    const { alt, edge, visible, az } = s.s,
      correct = alt <= 0 ? 2 : visible ? 0 : 1
    const decimals = sunPrecision(s.s)
    return {
      intro: `${'AB'[s.selected]} 點 · ${calendar[s.day].date} ${formatTime(s.t)}　朝 ${Math.round(az) % 360}°。太陽高度角 ${alt.toFixed(decimals)}°，地形最大仰角 ${edge.angle.toFixed(decimals)}°。`,
      ask: '只考慮地形和太陽位置，這裏屬於哪一種情況？',
      ...one(['陽光可以直接到達地面', '太陽已升起，地形遮光', '太陽在地平線或以下'], correct),
      hint: '先看太陽有沒有高於地平線，才比較兩個角度。',
      explain: '用角度解釋判斷，並指出一項影響實際日照的因素。',
      solution:
        (correct === 2
          ? '太陽高度角不大於 0°，沒有直射陽光。'
          : `太陽高度角 ${alt.toFixed(decimals)}° ${visible ? '大於' : '不大於'}地形最大仰角 ${edge.angle.toFixed(decimals)}°，${visible ? '沿途的山脊沒有遮光' : '陽光被地形擋住'}。`) +
        '雲層、樹木和樓宇都可能改變實際日照，這個模型沒有計算它們。',
      proof: 'section',
    }
  }
  if (i === 2) {
    const r = s.rows[s.target],
      d = Math.round(r.d),
      end = n(s.rows.at(-1).d)
    const gap = Math.abs(r.gap)
    const decimals = gap < 0.1 ? 3 : 1
    const g = r.z.toFixed(decimals),
      ray = (gap === 0 ? r.z : r.line).toFixed(decimals)
    // A height pair may coincide at the shown precision on a grazing ray.
    // State the model's sign without pretending to measure sub-millimetres.
    const near =
      gap === 0
        ? '模型按相切處理，淨空為零。'
        : gap < 0.001
          ? '按未取整的數值，淨空為' + (r.gap < 0 ? '負' : '正') + '，相差不足 0.001 m。'
          : ''
    const difference = near || '兩者相差約 ' + gap.toFixed(decimals) + ' m。'
    return {
      intro: `${s.preview ? '主峰試算' : '塔 ' + (s.source + 1)}至 P 相距 ${end} m。距塔 ${d} m 的 X 點地面高 ${g} m，視線高 ${ray} m。${near}`,
      ask: labText('labRayQuestion'),
      ...one(
        ['能，沿線沒有地形高於視線', '不能，沿線有地形高於視線', '要知道電波頻率才可判斷通視'],
        s.clear ? 0 : 1
      ),
      hint: '淨空等於視線高程減地面高程。只要一處出現負值，視線便受阻。',
      explain: '引用一個距離及兩個高程，解釋通視與實際收訊的分別。',
      solution: `距塔 ${d} m 處，地面高 ${g} m，${s.clear ? '沒有超過' : '超過'}視線的 ${ray} m，${difference}${s.clear ? '模型未發現地形遮擋。' : '山坡擋住視線。'}實際收訊還受建築物、天線和電波傳播影響。`,
      proof: 'section',
    }
  }
  if (i === 3) {
    const pair = tool.pairStudy()
    const { retain, peak, peakAt } = comparison(s, true)
    const flow = (v) => (v >= 1 ? v.toFixed(1) : Number(v.toPrecision(2)).toString())
    const supplement = {
      title: '從河盆到防洪',
      data: `假設均勻降雨 ${s.rate} mm/h，持續 ${s.minutes} 分鐘，徑流係數為 ${(s.c / 100).toFixed(2)}。比較截留 0% 和 ${retain}% 的徑流。`,
      ask: '截留如何影響入流峰值及首次達峰的時間？能否單憑此圖判斷下游會否水浸？',
      answer: `峰值由 ${flow(s.before.peak)} 降至 ${flow(peak)} m³/s。兩者均於第 ${peakAt} 分鐘首次達峰。模型等比例扣除徑流，流速不變，截留部分也沒有再釋放。判斷水浸風險還要知道排水能力和下游水位。`,
      paper: `若截留 ${retain}% 徑流後不再釋放，原來 ${flow(s.before.peak)} m³/s 的峰值會怎樣改變？能否據此判斷水浸風險？`,
      lens: 'flow',
      button: '比較流量圖',
    }
    const { points, correct, ridge } = pair,
      target = points[correct],
      a = 'AB'[correct],
      b = 'BA'[correct]
    const elev = points.map((p) => tool.a.m.z[p.start])
    return {
      pair,
      supplement,
      intro: `${s.lake.name}　A 高 ${elev[0]} m，B 高 ${elev[1]} m。兩點中間的地面高 ${ridge} m。`,
      ask: '根據等高線判讀，哪一點的地表水會流入這個水塘？',
      ...one(['只有 A 點', '只有 B 點', '兩點都會'], correct),
      hint: '先找水塘，從兩個樣點追蹤下坡方向。留意中間有沒有山脊。',
      explain: '根據高度和水路解釋兩點之間的分界。',
      solution: `兩點間的地面高達 ${ridge} m，較兩個樣點都高。${a} 在集水區內，模擬水路長約 ${n(target.len)} m。${b} 在界外，水路朝另一方向離開。實際引水道可以改變流向。`,
      proof: 'contours',
    }
  }
  if (i === 4) {
    const coliseum = s.idx === 0 && [s.left, s.right].includes('1947') && [s.left, s.right].includes('1963')
    return {
      supplement: {
        title: '填海的代價與取捨',
        data: '假設附近海灣正考慮填海，另有一個重整現有土地的方案。',
        ask: '比較兩個方案對土地供應和海岸生境的影響，提出一項還需要蒐集的證據。',
        paper: '比較填海和重整現有土地對海岸生境的影響。作決定前還需甚麼資料？',
        answer:
          '填海可增加連片土地，但會佔用部分水域，可能令潮間帶生物失去棲息地。重整已發展土地可減少佔用海灣，卻可能需要搬遷，新增用地也有限。應再調查兩個方案的可用面積及沿岸物種分布。舊圖無法量度生態損失。',
        lens: 'pair',
        button: '對照兩幅地圖',
      },
      intro: `${s.site.name[0]} · ${s.left} 與 ${s.right}。紅圈半徑 60 m。`,
      ask: coliseum ? '兩張圖合起來，最能支持哪個判斷？' : '比較這兩幅圖，哪項做法最有助判斷海岸變化？',
      ...one(
        coliseum
          ? ['體育館在 1963 年已建成', '兩張圖可以證明填海竣工日期', '灣內水面一帶後來標有填海工程']
          : ['用現代建築年齡推算填海日期', '對準同一地點，核對岸線及工程標記', '把舊圖留白一律視為海面'],
        coliseum ? 2 : 1
      ),
      hint: '先核對兩圖的標記和岸線。分開能直接看見的現象和需要其他資料的推論。',
      explain: '各引用一項圖上證據，再說明這兩幅圖的限制。',
      solution: coliseum
        ? '1947 年圖在紅圈旁標示紅磡灣（Hung Hom Bay），圈內屬水面。1963 年圖在附近標示正在填海（Reclamation in Progress）。兩圖支持這一帶曾填海，未能確定竣工日期或體育館落成年份。'
        : `可以對照兩圖在同一位置的水陸分界和文字。地圖可能有裁切或配準誤差。核對相關年份時可參考以下線索。${s.site.read[0]}`,
      proof: 'pair',
    }
  }
  if (i === 5) {
    const p = s.anchors[0],
      ref = gridRef(p)
    return {
      intro: '使用本圖香港 1980 方格網。大格邊長 1 km，每邊再分十等份。',
      ask: 'A 點位於哪一個 100 m 小格？寫出六位數網格座標。',
      mode: 'grid',
      answer: ref,
      unit: '保留開首的 0',
      hint: '以 A 的中心為準，先讀西側東行線，再讀南側北行線。藍色虛線相隔百米，可放大細看。',
      explain: '若同學把旗放在 B，如何用比例尺和方位角核對位置？',
      solution: `A 在東距 ${n(p[0])} m，北距 ${n(p[1])} m 附近。先讀東行 ${ref.slice(0, 3)}，再讀北行 ${ref.slice(3)}，合成 ${ref}。從 A 的方格網北順時針量度至 B，方位約 ${String(Math.round(bearing(p, s.anchors[1])) % 360).padStart(3, '0')}°。用線段比例尺換算，水平距離約 ${n(dist(p, s.anchors[1]))} 米。`,
      proof: 'dial',
    }
  }
  if (i === 6) {
    const r = s.rows[s.target],
      top = +fix(r.z),
      mid = +fix(r.line),
      answer = top - mid - 3
    return {
      intro: `X 距 A 約 ${n(r.d)} m。地面高 ${top} m，隧道中心高 ${mid} m，直徑 6 m。`,
      ask: '用題示數值計算隧道頂以上的覆土厚度。露頂以負值表示。',
      ...number(+fix(answer)),
      unit: '米 · 取一位小數',
      hint: '先把半徑加到中心高程，求出隧道頂的高程。',
      explain: '兩個洞口高度相近，為甚麼仍要沿線檢查覆土？',
      solution: `覆土約為 ${top} − (${mid} + 3) = ${fix(answer)} m。洞口高差只決定中心線的坡度。沿線若有山谷，地面降低，覆土也會變薄。岩性及地下水仍須另查。`,
      proof: 'section',
    }
  }
  const p = s.cams[s.selected],
    v = bearing(p, s.top),
    degrees = Math.round(v) % 360
  return {
    intro: `由機位 ${'ABCD'[s.selected]} 望向${tool.a.site.name}。以方格網北為 000°，順時針量度。`,
    ask: '估算由目前機位指向主峰的方位角。',
    mode: 'bearing',
    answer: degrees,
    unit: '0 至 359° · 容許 ±5°',
    hint: '先判斷主峰在機位的東、西、南或北方，再細分角度。鏡頭目前未必朝向主峰。',
    explain: '移動機位和改變鏡頭方向，對山峰相對位置的影響有何分別？',
    solution: `主峰方位約 ${String(degrees).padStart(3, '0')}°。轉向只會改變畫面包含的方向。移動機位會改變不同山峰的相對方位，近山甚至可能遮擋遠山。`,
    proof: 'contours',
  }
}
export function exercise(i, tool) {
  const q = question(i, tool)
  return {
    ...q,
    index: i,
    unitTag: topics[i][0],
    topic: topics[i][1],
    concept: topics[i][3],
    lens: topics[i][4],
  }
}
export function mark(q, value) {
  let s = String(value ?? '')
    .normalize('NFKC')
    .replace(/^\s*−/, '-')
    .trim()
  if (q.mode === 'grid') s = s.replaceAll(' ', '')
  if (!s) return null
  if (q.mode === 'choice') return String(q.answer) === s
  if (q.mode === 'grid') return /^\d{6}$/.test(s) && q.answer === s
  if (!/^-?(?:\d*\.)?\d+$/.test(s)) return null
  const v = Number(s)
  if (q.mode === 'bearing')
    return v >= 0 && v < 360 && Math.min(Math.abs(q.answer - v), 360 - Math.abs(q.answer - v)) <= 5
  if (!Number.isFinite(v)) return false
  const rounding = Number.EPSILON * Math.max(1, Math.abs(q.answer), Math.abs(v))
  return Math.abs(v - q.answer) <= q.tolerance + rounding
}
