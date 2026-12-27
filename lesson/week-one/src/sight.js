import { profile } from '../../first-five/src/elevation.js'
// A is fixed. Raising B by d raises the ray at fraction t by only t*d.
// Test decimetre settings with the same quadratic-in-each-cell solver as the plotted section.
export function minimumEye(at, a, b, aboveA, max = 1000) {
  const blocked = (n) => profile(at, a, b, aboveA, n / 10).blocked
  let lo = 0,
    hi = Math.round(max * 10)
  if (!hi || blocked(hi)) return null
  while (hi - lo > 1) {
    const t = Math.floor((lo + hi) / 2)
    if (blocked(t)) lo = t
    else hi = t
  }
  return hi / 10
}
export function towards(p, which = 'A') {
  const rev = which === 'B'
  const [e, n] = rev ? p.b : p.a
  const [te, tn] = rev ? p.a : p.b
  const eye = rev ? p.end : p.start
  const target = rev ? p.start : p.end
  return {
    e,
    n,
    x: (te - e) / p.length,
    y: (tn - n) / p.length,
    eye,
    target,
    span: p.length,
    slope: (target - eye) / p.length,
    label: rev ? 'A' : 'B',
    bearing: ((Math.atan2(te - e, tn - n) * 180) / Math.PI + 360) % 360,
  }
}
export function frameFor(p, at, width = 1.34, depth = 0.67) {
  const { e, n, x, y, span } = towards(p)
  const length = width * span
  // Local x runs A to B. A positive depth points towards the viewer, right of AB.
  const point = (u, v) => [
    e + x * (u * length + span / 2) + v * length * y,
    n + y * (u * length + span / 2) - v * length * x,
  ]
  return { point, span, length, depth, sample: (u, v) => at(...point(u, v)) }
}
