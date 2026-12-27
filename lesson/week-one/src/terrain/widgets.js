export const esc = (v) =>
  String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
export const n = (v) => Math.round(v).toLocaleString('en-US')
export const lengthLabel = (v) => (v >= 1000 ? (v / 1000).toFixed(2) + ' km' : n(v) + ' m')
export const formatTime = (t) =>
  t == null ? '—' : String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0')
export const symbol = (name, size = 16) =>
  '<span data-symbol="' + name + '" data-size="' + size + '" aria-hidden="true"></span>'
export const b = (key, label, opt = {}) =>
  '<button data-a="' +
  key +
  '" ' +
  (opt.hot ? 'class="hot" ' : '') +
  (opt.off ? 'disabled ' : '') +
  (opt.on == null ? '' : 'aria-pressed="' + opt.on + '"') +
  '>' +
  (opt.icon ? symbol(opt.icon, opt.size) : '') +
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

// Bearings are clockwise from grid north. The camera dial is an optional
// pointer shortcut for the two labelled, keyboard-accessible sliders.
export function dial(angle, field = 0) {
  const theta = (field * Math.PI) / 360
  const x = 35 * Math.sin(theta),
    y = 54 - 35 * Math.cos(theta)
  const ticks = Array.from(
    { length: 36 },
    (_, i) => `<path d="M54 16v${i % 9 ? 3 : 6}" transform="rotate(${i * 10} 54 54)"/>`,
  ).join('')
  return `<svg aria-hidden="true" class="dial" viewBox="0 0 108 108" data-dial="${field ? 'camera' : 'clue'}">
    <circle fill="#fcfdf9" cx="54" cy="54" r="51" stroke="#c4d9d1" stroke-width="1.5"/>
    <g fill="#234d4b" text-anchor="middle" font-weight="700" font-size="11"><text x="54" y="14" fill="#b94729">N</text><text x="54" y="102">S</text><text x="10" y="58">W</text><text x="98" y="58">E</text></g>
    <g stroke="#7b998c" stroke-width="1.5">${ticks}</g>
    <g class="pointer" transform="rotate(${angle} 54 54)">
     ${field ? `<path class="cone" d="M54 54 L${54 - x} ${y} A35 35 0 0 1 ${54 + x} ${y}Z" fill="#ffdc7d" stroke="#c18d1c" stroke-width="1"/>` : ''}
     <path fill="#125d55" d="M54 82 46 54 62 54Z"/>
     <path fill="#db572e" d="M54 21 46 54 62 54Z"/>
     <path fill="#072931" opacity=".19" d="M54 21v61l8-28Z"/>
     <circle fill="#ffda79" stroke="#0d4443" stroke-width="2.5" cx="54" cy="54" r="5"/>
    </g>
   </svg>`
}
