import { WEST, NORTH, COLS, ROWS, STEP } from './elevation.js'

export const SIZE = COLS * ROWS,
  cellArea = STEP * STEP
// Clockwise from east. A flat or filled cell still carries its direction in
// the low bits. Mouths end at the last land cell (never merge across water).
export const DX = [1, 1, 0, -1, -1, -1, 0, 1],
  DY = [0, 1, 1, 1, 0, -1, -1, -1]
export const shifts = (width) => DX.map((x, i) => x + DY[i] * width)
export const delta = shifts(COLS),
  lengths = DX.map((x, i) => STEP * (i % 2 ? Math.SQRT2 : 1))
export const SEA = 8,
  EDGE = 9,
  VOID = 10,
  LAKE = 16,
  FILL = 64,
  EVEN = 128
export const land = (d) => (d & 63) < 8
export const native = (x, y) => y * COLS + x
export const gridX = (x) => Math.round((x - WEST) / STEP),
  gridY = (y) => Math.round((NORTH - y) / STEP)
export const id = (x, y) => {
  const u = gridX(x),
    v = gridY(y)
  return u >= 0 && v >= 0 && u < COLS && v < ROWS ? native(u, v) : -1
}
export const east = (i) => WEST + (i % COLS) * STEP,
  north = (i) => NORTH - Math.floor(i / COLS) * STEP
export const xy = (i) => [east(i), north(i)]
export const gap = (a, b) => Math.hypot(east(a) - east(b), north(a) - north(b))
export const within = (i) => Number.isSafeInteger(i) && i >= 0 && i < SIZE
