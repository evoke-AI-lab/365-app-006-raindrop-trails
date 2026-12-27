export const esc = (v) =>
  String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
export const n = (v) => Math.round(v).toLocaleString('en-US')
export const lengthLabel = (v) => (v >= 1000 ? (v / 1000).toFixed(2) + ' km' : n(v) + ' m')
export const formatTime = (t) =>
  t == null ? '—' : String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0')
export const b = (key, label, opt = {}) =>
  '<button data-a="' +
  key +
  '" ' +
  (opt.hot ? 'class="hot" ' : '') +
  (opt.off ? 'disabled ' : '') +
  (opt.on == null ? '' : 'aria-pressed="' + opt.on + '"') +
  '>' +
  esc(label) +
  '</button>'
export const row = (...buttons) => '<div class="row">' + buttons.join('') + '</div>'
export const seg = (key, labels, picked) =>
  row(...labels.map((l, i) => b(key + '-' + i, l, { on: i === picked })))
export const range = (key, title, v, min, max, step = 1, unit = '') =>
  '<label class="range"><span>' +
  title +
  '</span><output data-for="' +
  key +
  '">' +
  (unit === 'clock' ? formatTime(v) : v + unit) +
  '</output><input data-i="' +
  key +
  '" aria-label="' +
  title +
  '" data-unit="' +
  unit +
  '" type="range" min="' +
  min +
  '" max="' +
  max +
  '" step="' +
  step +
  '" value="' +
  v +
  '"></label>'
export const select = (key, title, picked, choices) =>
  '<label class="select">' +
  esc(title) +
  '<select aria-label="' +
  esc(title) +
  '" data-i="' +
  key +
  '">' +
  choices
    .map(
      (t, i) => '<option value="' + i + '" ' + (i === picked ? 'selected' : '') + '>' + esc(t) + '</option>',
    )
    .join('') +
  '</select></label>'
export const metrics = (...pairs) =>
  '<div class="metrics">' +
  pairs
    .map(([key, v]) => '<div><small>' + esc(key) + '</small><strong>' + esc(v) + '</strong></div>')
    .join('') +
  '</div>'
export const note = (t) => '<p class="note">' + esc(t) + '</p>'
export const small = (t) => '<p class="sub">' + esc(t) + '</p>'
export const names = (labels) =>
  labels.map(([t, c]) => '<span><i style="background:' + c + '"></i>' + t + '</span>').join('')
export const nearest = (arr, p) =>
  arr.reduce(
    (r, a, k) => {
      const d = Math.hypot(a[0] - p[0], a[1] - p[1])
      return d < r.d ? { k, d } : r
    },
    { k: -1, d: Infinity },
  ).k
export function random(seed) {
  let x = seed
  return () => {
    x = (1664525 * x + 1013904223) >>> 0
    return x / 4294967296
  }
}
