import { study, windowAt, world, between, ASPECT, clip } from './elevation.js'
export const locations = [
  [
    '龍脊・石澳',
    '隔着山脊，從 A 能看見 B 嗎？',
    [842810, 810765],
    4460,
    [841350, 810800],
    [844346, 810120],
    20,
    -9,
    2,
  ],
  [
    '獅子山',
    '由九龍向北望，哪一段最陡峭？',
    [837320, 823880],
    5850,
    [837311, 822500],
    [837325, 825280],
    50,
    41,
    2,
  ],
  [
    '鳳凰山・大東山',
    '兩個山頂之間，最低點在哪裏？',
    [811430, 812840],
    7640,
    [809795, 812300],
    [813170, 813170],
    50,
    -4,
    1.5,
  ],
  [
    '西貢・蚺蛇尖',
    '比較主峰兩側的坡度。',
    [856950, 832310],
    5120,
    [855000, 832660],
    [858420, 832050],
    20,
    -6,
    2,
  ],
  [
    '大帽山・獅子山',
    '相距這麼遠，兩地仍能互相看見嗎？',
    [834200, 826860],
    14720,
    [830870, 830090],
    [837320, 823760],
    50,
    19,
    3,
  ],
  [
    '昂坪・塘福',
    '由高處望向海邊，中途有多少個山咀？',
    [809600, 811600],
    6900,
    [808440, 812940],
    [810986, 809967],
    50,
    -23,
    1.5,
  ],
  [
    '港島・扯旗山',
    '比較海港一側和南坡的山勢。',
    [833100, 815135],
    7200,
    [833720, 816814],
    [832403, 813590],
    50,
    34,
    2,
  ],
  [
    '馬鞍山',
    '為甚麼這一側的等高線較密？',
    [843965, 829840],
    7780,
    [841940, 831140],
    [846120, 828670],
    50,
    11,
    1.5,
  ],
]
export function lesson(i) {
  const [title, , center, width, a, b, contour, bearing, lift] = locations[i]
  return { ...study(title, center, width, a, b, contour), bearing, lift }
}
// The order of A and B is part of the exercise. Keep the picker and the share code in sync.
export function locationIndex({ title, a, b }) {
  return locations.findIndex(
    ([name, , , , start, end]) =>
      name === title && start[0] === a[0] && start[1] === a[1] && end[0] === b[0] && end[1] === b[1],
  )
}
export const describeLesson = (title) =>
  locations.find((x) => x[0] === title)?.[1] || '畫一條剖面線，預測沿途的高度。'
export function studyFor(title, center, width) {
  const view = windowAt(...center, width)
  const centerPair = [view.x, view.y]
  const a = world(view, 0.17, 0.5).map(Math.round),
    b = world(view, 0.83, 0.5).map(Math.round)
  return study(
    title,
    centerPair,
    view.w,
    a,
    b,
    width >= 12000 ? 100 : width >= 5400 ? 50 : width < 2400 ? 10 : 20,
  )
}
export function forPair(a, b, title) {
  const width = Math.max(1000, Math.abs(b[0] - a[0]) * 1.45, Math.abs(b[1] - a[1]) * ASPECT * 1.4)
  if (width > 63750 && Math.abs(b[1] - a[1]) > 63750 / ASPECT - 1) return null
  const s = studyFor(title, between(a, b, 0.5), Math.min(width, 63750))
  return { ...s, a, b }
}
export const typeLabel = {
  Hill: '山峰',
  Town: '市鎮',
  Area: '地區',
  Bay: '海灣',
  Pass: '山坳',
  Village: '村落',
  River: '河流',
  Reef: '礁石',
  Island: '島嶼',
  Cape: '海角',
  Stream: '溪流',
  Channel: '水道',
  Strait: '海峽',
  Harbour: '海港',
  Cave: '山洞',
  Rock: '岩石',
  Valley: '山谷',
  Peninsula: '半島',
  Islands: '群島',
}
const districtName = {
  YL: '元朗',
  KT: '觀塘',
  ST: '沙田',
  ILD: '離島',
  NTH: '北區',
  SK: '西貢',
  TM: '屯門',
  TP: '大埔',
  TW: '荃灣',
  KLC: '九龍城',
  CW: '中西區',
  STH: '南區',
  WC: '灣仔',
  WTS: '黃大仙',
  YTM: '油尖旺',
  EST: '東區',
  KC: '葵青',
  SSP: '深水埗',
}
export function region(place) {
  return (districtName[place.district] || place.district) + ' · ' + (typeLabel[place.type] || place.type)
}
export const metres = (n) => (Math.abs(n) < 1000 ? Math.round(n) + ' m' : (n / 1000).toFixed(2) + ' km')
export function score(profile, guess) {
  let mae = 0,
    count = 0,
    worst = null
  for (let i = 0; i < guess.length; i++)
    if (guess[i] !== null) {
      const r = profile.read(i / (guess.length - 1))
      const delta = guess[i] - r.z
      if (!worst || Math.abs(delta) > Math.abs(worst.delta)) worst = { ...r, delta }
      mae += Math.abs(delta)
      count++
    }
  return count ? { count, mae: mae / count, worst } : null
}
export function sketch(guess, from, to) {
  const n = guess.length - 1
  const a = clip(Math.round(from[0] * n), 0, n),
    b = clip(Math.round(to[0] * n), 0, n)
  if (a === b) guess[a] = Math.round(to[1])
  else
    for (let i = Math.min(a, b); i <= Math.max(a, b); i++)
      guess[i] = Math.round(from[1] + ((to[1] - from[1]) * (i - a)) / (b - a))
}
