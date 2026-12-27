// Comparisons use unrounded model values. Only show extra digits if normal
// rounding would put one side of a cutoff exactly on the displayed limit.
export function reading(value, limits, digits = 1) {
  const rounded = value.toFixed(digits)
  const edge = [].concat(limits).find((cut) => cut === Number(rounded))
  if (edge === undefined || value === edge) return rounded
  for (let p = digits + 1; p <= digits + 3; p++) {
    const text = value.toFixed(p)
    if (+text !== edge) return text
  }
  return (value < edge ? '＜' : '＞') + edge.toFixed(digits)
}
export function hitCount(total) {
  return Math.ceil((total * 65) / 100)
}
export const withinTreasure = (distance) => distance <= 100
export const cameraLimits = Object.freeze({ az: 5, fov: 5, shape: 1.5 })
export const signedAngle = (from, to) => ((to - from + 540) % 360) - 180
export function compareCamera(answer, entry, delta) {
  const turn = signedAngle(entry.az, answer.az),
    width = answer.fov - entry.fov
  const station = answer.index === entry.index,
    direction = Math.abs(turn) <= cameraLimits.az,
    span = Math.abs(width) <= cameraLimits.fov,
    shape = delta <= cameraLimits.shape
  return { turn, width, station, direction, span, shape, ok: station && direction && span && shape }
}
export function cameraHint(c) {
  if (!c.station) return '先換機位。比較近山和遠山的相對位置。'
  const turn = '向' + (c.turn > 0 ? '右' : '左') + '轉一點'
  const width = c.width > 0 ? '調闊水平視角' : '收窄水平視角'
  if (!c.direction) return '機位正確，請' + turn + '。'
  if (!c.span) return '方位已在範圍內，請' + width + '。'
  return '方位和視角已在範圍內。疊上目標，試' + (c.turn !== 0 ? turn : width) + '。'
}

export function sunPrecision({ alt, edge }) {
  let decimals = 1
  while (
    decimals < 5 &&
    (alt.toFixed(decimals) === edge.angle.toFixed(decimals) || (alt !== 0 && +alt.toFixed(decimals) === 0))
  )
    decimals++
  return decimals
}
