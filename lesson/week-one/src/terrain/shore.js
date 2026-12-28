// Reading keys for the indicated Lands Department sheets. A pin marks an
// area, not a surveyed shoreline. Do not score an uncertain margin as open sea.
export const shoreYears = ['1892', '1947', '1963', '1970', '現代示意']
const common = ['水面', '工程', '陸地', '待查']
export const shoreTasks = [
  [[1, 2], [[0], [1]], '留意紅磡灣的名稱及填海工程字樣。'],
  [[1, 2], [[2], [2]], '比較天文台周圍的街道和樓宇符號。'],
  [[1, 2], [[0], [1, 3]], '先找鐵路東面的水陸分界，再想斜線能否證明完工。'],
  [[0, 1], [[0, 3], [2]], '早期海岸貼近圖釘，較後的街廓有甚麼不同？'],
  [
    [1, 2],
    [
      [0, 3],
      [2, 3],
    ],
    '辨認狹長船塢和碼頭用地。至少提出一個有圖證的判斷。',
  ],
  [[0, 1], [[2], [2]], '軍用地和兵房符號各代表甚麼土地用途？'],
  [[0, 2], [[3], [1]], '比較西面圖框和汽車渡輪碼頭的文字與輪廓。', ['水面', '碼頭', '街道', '待查']],
  [[1, 3], [[2, 3], [2]], '對照鐵路、康樂用地和東面的岸線。'],
  [[1, 2], [[0], [1, 3]], '找灣內水面和填海工程斜線。工程界線未必是已落成的岸。'],
].map(([indices, accepted, hint, kinds = common]) => ({
  indices,
  accepted,
  hint,
  kinds,
  label: indices.map((i) => shoreYears[i]).join(' 和 '),
}))
export function shoreScore(index, book) {
  const { indices, accepted } = shoreTasks[index]
  const missing = indices.filter((i) => book[i] === undefined)
  const revise = indices.filter((i, k) => book[i] !== undefined && !accepted[k].includes(book[i]))
  const uncertain = indices.every((i) => book[i] === 3)
  return { missing, revise, uncertain, ok: !missing.length && !revise.length && !uncertain }
}
