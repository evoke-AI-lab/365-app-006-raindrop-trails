// Coordinates are measured from the front-left corner. Each column is
// supported by all the cubes below it. Its height fully describes the stack.
export const LIMIT = 5
export const total = (h) => h.reduce((n, k) => n + k, 0)
export function parseStack(rows) {
  return [...rows.split('/')].reverse().join('').split('').map(Number)
}
export const same = (a, b) => a.length === b.length && a.every((z, i) => z === b[i])
export const validStack = (h, n) =>
  Array.isArray(h) && h.length === n * n && h.every((v) => Number.isInteger(v) && v >= 0 && v <= LIMIT)

// A1 is always the front-left cell. Only the row stride changes, even when
// the camera is looking at the board from another side. Never crop a stack.
export function resizeStack(h, n) {
  if (!Number.isInteger(n) || n < 2 || n > 5) return null
  const old = Math.sqrt(h.length)
  const next = Array(n * n).fill(0)
  for (let i = 0; i < h.length; i++) {
    if (!h[i]) continue
    const x = i % old, y = Math.floor(i / old)
    if (x >= n || y >= n) return null
    next[y * n + x] = h[i]
  }
  return next
}
export function resizeTarget(t, n) {
  if (t.n === n) return t
  const top = resizeStack(t.top, n)
  if (!top) return null
  const fit = (line) => Array.from({ length: n }, (_, i) => line[i] ?? 0)
  return { n, front: fit(t.front), right: fit(t.right), top }
}
export function views(h) {
  const n = Math.sqrt(h.length)
  if (!Number.isInteger(n) || n < 2 || n > 5 || !validStack(h, n)) throw Error('積木高度不正確')
  const front = Array(n).fill(0),
    right = Array(n).fill(0),
    top = h.map((v) => (v ? 1 : 0))
  h.forEach((v, k) => {
    const x = k % n,
      y = Math.floor(k / n)
    front[x] = Math.max(front[x], v)
    right[y] = Math.max(right[y], v)
  })
  return { n, front, right, top }
}
export const sides = ['front', 'right', 'top'],
  words = ['正面', '右面', '上面']
export const satisfied = (h, t) => {
  const v = views(h)
  return sides.every((s) => same(v[s], t[s]))
}
export function grid(v, side, height) {
  if (side === 'top')
    return Array.from({ length: v.n }, (_, y) => v.top.slice(y * v.n, (y + 1) * v.n)).reverse()
  return Array.from({ length: height }, (_, y) => v[side].map((h) => +(h >= height - y)))
}
// Every allowed height in a cell either attains a required maximum or
// doesn't. Accumulate the count for each subset of attained rows/columns.
// This counts all legal stacks without ever materialising up to 5^25 grids.
export function solve(t) {
  const { n, front: f, right: r, top } = t
  if (
    !Number.isInteger(n) ||
    n < 2 ||
    n > 5 ||
    ![f, r].every(
      (a) => Array.isArray(a) && a.length === n && a.every((v) => Number.isInteger(v) && v >= 0 && v <= 5),
    ) ||
    !Array.isArray(top) ||
    top.length !== n * n ||
    !top.every((x) => x === 1 || x === 0) ||
    !top.includes(1)
  )
    return null
  const maxStack = top.map((z, i) => z * Math.min(f[i % n], r[Math.floor(i / n)]))
  if (!satisfied(maxStack, t)) return null
  const goal = [...f, ...r].reduce((m, k, i) => m | (k ? 1 << i : 0), 0)
  let dp = new Map([[0, { count: 1n, min: 0, route: '' }]])
  for (let i = 0; i < maxStack.length; i++) {
    const h = maxStack[i],
      x = i % n,
      y = Math.floor(i / n)
    const bit = (h && h === f[x] ? 1 << x : 0) | (h && h === r[y] ? 1 << (y + n) : 0)
    const next = new Map()
    const insert = (mask, v, s, mult) => {
      const prev = next.get(mask),
        min = v.min + s,
        count = (prev?.count ?? 0n) + v.count * BigInt(mult)
      if (prev && min >= prev.min) prev.count = count
      else next.set(mask, { count, min, route: v.route + s })
    }
    for (const [m, v] of dp) {
      if (h > 1) insert(m, v, 1, h - 1)
      insert(m | bit, v, h, 1)
    }
    dp = next
  }
  const q = dp.get(goal)
  if (!q) return null
  return {
    min: q.min,
    max: total(maxStack),
    minStack: q.route.split('').map(Number),
    maxStack,
    count: q.count.toString(),
  }
}
export function encode(t) {
  if (!t) return ''
  return (
    'B' +
    t.n +
    '-' +
    t.front.join('') +
    '-' +
    t.right.join('') +
    '-' +
    parseInt(t.top.join(''), 2).toString(36).toUpperCase()
  )
}
export function decode(code) {
  const a = /^B([2-5])-([0-5]{2,5})-([0-5]{2,5})-([0-9A-Z]{1,6})$/.exec(String(code).trim().toUpperCase())
  if (!a) return null
  const n = Number(a[1])
  const t = {
    n,
    front: Array.from(a[2], Number),
    right: Array.from(a[3], Number),
    top: Array.from(
      parseInt(a[4], 36)
        .toString(2)
        .padStart(n * n, '0'),
      Number,
    ),
  }
  return solve(t) ? t : null
}
const collection = [
  ['消失的一塊', '22/22', '22/22', '移除黃色積木後，三幅圖會改變嗎？'],
  ['上面有個洞', '12/01', '12/11', '哪一格應該留空？'],
  ['兩級樓梯', '22/11', '11/11', '從右邊看，後排要有多高？'],
  ['隔空對望', '02/20', '00/00', '留意兩根柱之間的空位。'],
  ['高低拍檔', '31/12', '21/11', '需要多少根高柱？'],
  ['兩座高塔', '33/33', '11/11', '用最少積木保留兩個正方形。'],
  ['一個轉角', '003/002/122', '000/000/111', '沿着地上的足印向上砌。'],
  ['穿過山谷', '212/101/212', '111/101/111', '中間要留空，哪裏需要加高？'],
  ['行人天橋', '131/020/121', '111/010/000', '留意正面和右面的最高點。'],
  ['三重奏', '333/333/333', '111/111/111', '每行和每列都要看見三層。'],
  ['一級一級', '321/210/100', '000/000/000', '看清右面圖的前後方向。'],
  ['庭院', '232/302/223', '111/101/111', '四角必須一樣高嗎？'],
  ['燈塔', '040/111/202', '000/000/000', '先砌出腳印，最後挑戰最少。'],
  ['雙峰', '303/212/102', '000/000/000', '兩邊都要有高塔。'],
  ['積木字母', '311/020/211', '000/000/000', '保持三個視圖不變，最多可用多少塊積木？', 'max'],
  ['空中花園', '1232/2002/1002/2212', '0000/0000/0000/0000', '避開中間空地，從外圍開始。'],
  ['棋盤', '0103/2030/0102/3010', '0000/0000/0000/0000', '相鄰的方格都有空位。'],
  ['碼頭', '2202/0110/0110/3033', '0000/0000/0000/0000', '找出必須達到三層的位置。'],
  ['斜陽', '4221/3210/2100/1000', '0000/0000/0000/0000', '從最矮的一行砌起。'],
  ['小城', '1311/2113/3112/1131', '1111/1111/1111/1111', '嘗試把高柱分散。'],
  ['天際線', '21232/12021/40403/02130/32112', '00000/00000/00000/00000/00000', '用高度表快速輸入實物模型。'],
  ['十字廣場', '00300/00200/12421/00200/00300', '00000/00000/00000/00000/00000', '中間的柱至少要有多高？'],
  ['港灣', '13211/30002/12031/01010/02020', '00000/00000/00000/00000/00000', '先比較兩個方向最高的柱。'],
  [
    '五層迷宮',
    '51431/22002/10301/20102/14215',
    '00000/00000/00000/00000/00000',
    '試用兩種砌法得出相同的三視圖。',
  ],
]
export const levels = collection.map(([name, pattern, init, task, objective], i) => ({
  name,
  index: i,
  target: views(parseStack(pattern)),
  initial: parseStack(init),
  task,
  objective,
}))
