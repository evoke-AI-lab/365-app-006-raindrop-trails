// Read the same horizontal-distance axis as the full terrain section.
// Interpolate at sixths of the route, including bends in the student's path.
import { clamp, between, dist } from './engine.js'
import { esc, n } from './widgets.js'
import { labText } from '../../../text.js'
const X = 38,
  Y = 14,
  width = 300,
  height = 136
export function sketchModel(s) {
  if (!['trail', 'radio', 'tunnel'].includes(s.kind)) return null
  const { rows } = s,
    run = rows.at(-1).d
  if (run < 540 || rows.some((r) => !Number.isFinite(r.z))) return null
  const radio = s.kind === 'radio'
  let index = 0
  const points = Array.from({ length: 7 }, (_, i) => {
    const d = (run * i) / 6
    while (index < rows.length - 2 && rows[index + 1].d < d) index++
    const a = rows[index],
      b = rows[index + 1],
      f = clamp((d - a.d) / (b.d - a.d || 1), 0, 1)
    return { p: between(a.p, b.p, f), z: a.z + (b.z - a.z) * f, d }
  })
  let lo = Infinity,
    hi = -Infinity
  for (const r of rows) {
    lo = Math.min(lo, r.z)
    hi = Math.max(hi, r.z)
  }
  const step = hi - lo <= 185 ? 50 : hi - lo <= 490 ? 100 : 200
  lo = Math.max(0, Math.floor((lo - 8) / step) * step)
  hi = Math.max(lo + step * 3, Math.ceil((hi + 8) / step) * step)
  const from = radio ? '塔' : 'A',
    to = radio ? 'P' : 'B'
  return { points, rows, lo, hi, step, run, from, to }
}
const blank = () => Array(5).fill(null)
export function sketchError(model, values) {
  if (!values || values.length !== 5 || values.some((v) => !Number.isFinite(v))) return null
  const errors = values.map((v, i) => Math.abs(v - model.points[i + 1].z))
  const worst = errors.indexOf(Math.max(...errors))
  return { mean: errors.reduce((a, b) => a + b) / 5, worst, gap: errors[worst] }
}
const metre = (value) => Math.round(value) + ' m'
export function sketchResult(model, values, checked) {
  const list = values.map((v) => (v == null ? '—' : Math.round(v))).join('、')
  const result = checked && sketchError(model, values)
  return (
    '第 1 至 5 點估計地面高程（米）　' +
    list +
    (result
      ? '。平均絕對誤差 ' +
        result.mean.toFixed(1) +
        ' m。參考高程（米）　' +
        model.points
          .slice(1, 6)
          .map((p) => Math.round(p.z))
          .join('、') + '。' + labText('labProfileRounding')
      : '')
  )
}
export function sketchGraph(model, values = blank(), active = -1, compare = false) {
  const { lo, hi, step, points, rows, run, from, to } = model
  const x = (i) => X + (i * width) / 6,
    y = (z) => Y + ((hi - z) * height) / (hi - lo)
  const line = (x, y, a, b, color = '#ccd9d5', extra = '') =>
    `<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${color}" ${extra}/>`
  const dot = (i, z, col, r = 4) =>
    `<circle cx="${x(i)}" cy="${y(z)}" r="${r}" fill="${col}" stroke="#fff" stroke-width="1.5"/>`
  let out = ''
  if (active !== -1)
    out += `<rect x="${x(active + 1) - 16}" y="${Y}" width="32" height="${height}" rx="4" fill="#fff2cf"/>`
  for (let z = lo; z <= hi; z += step) {
    out += line(X, y(z), X + width, y(z))
    out += `<text x="${X - 7}" y="${y(z) + 4}" text-anchor="end">${z}</text>`
    if (z < hi)
      out += line(X, y(z + step / 2), X + width, y(z + step / 2), '#d8e4e2', 'stroke-dasharray="2 3"')
  }
  for (let i = 0; i <= 6; i++) {
    const here = i === active + 1 && active >= 0
    out += line(
      x(i),
      Y,
      x(i),
      Y + height,
      here ? '#bb720a' : '#b3c9c4',
      i && i < 6 ? 'stroke-dasharray="4 3"' : '',
    )
    out += `<text x="${x(i)}" y="170" font-weight="700" fill="${here ? '#914300' : '#2c5150'}">${i === 0 ? from : i === 6 ? to : i}</text>`
  }
  if (compare) {
    const profile = rows.map((r) => (X + (width * r.d) / run).toFixed(1) + ',' + y(r.z).toFixed(1)).join(' ')
    out += `<polyline points="${profile}" stroke="#007258" fill="none" stroke-width="2.4" stroke-linejoin="round"/>`
    points.forEach(({ z }, i) => (out += dot(i, z, '#007258', 4)))
  }
  const h = [points[0].z, ...values, points[6].z]
  for (let i = 1; i <= 6; i++)
    if (h[i] != null && h[i - 1] != null)
      out += line(
        x(i - 1),
        y(h[i - 1]),
        x(i),
        y(h[i]),
        '#be561d',
        'stroke-width="2.5" stroke-dasharray="5 3"',
      )
  for (let i = 0; i <= 6; i++)
    if (h[i] != null)
      out += dot(
        i,
        h[i],
        i === 0 || i === 6 ? '#0b4442' : '#b74e14',
        i === active + 1 && active >= 0 ? 6.7 : 5,
      )
  return `<svg viewBox="0 0 356 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="地面高程剖面，縱軸以米計，橫軸從${from}至${to}按水平距離六等分。${sketchResult(model, values, compare)}" font-size="13" font-weight="550" fill="#345e59" text-anchor="middle">${out}</svg>`
}
export function sketchFor(el, lesson, deck, update, scroll) {
  const { model, state } = lesson
  const work = (state.plot ??= { active: 0, values: blank(), compare: false, open: false })
  const { values } = work
  const $ = (s) => el.querySelector(s)
  const toggle = $('[data-a=sketch]'),
    body = $('.sketchBody')
  const { points, lo, hi, from, to, run } = model
  body.innerHTML = `<p>由${from}至${to}，每隔約 ${n(run / 6)} 米估讀地面高程。按圖畫點，或在下方填寫米數。</p>
    <div class="drawArea"></div>
    <div class="heightFields">${values.map((v, i) => `<label><span>${i + 1}</span><input type="text" inputmode="numeric" autocomplete="off" maxlength="4" aria-label="第 ${i + 1} 點估計高程（米）" value="${esc(v ?? '')}"></label>`).join('')}</div>
    <p class="positionReadout"></p><div class="quizButtons"><button data-a="inspectplot" class="hot">核對剖面</button><button data-a="clearplot">重畫</button></div>
    <p class="plotNote" role="status"></p>`
  const fields = [...body.querySelectorAll('input')],
    graph = $('.drawArea')
  function refresh(message = '') {
    const { active, compare, open } = work
    body.hidden = !open
    toggle.setAttribute('aria-expanded', String(open))
    if (open) {
      graph.innerHTML = sketchGraph(model, values, active, compare)
      for (const [i, field] of fields.entries()) {
        field.parentElement.classList.toggle('current', i === active)
        field.setAttribute('aria-invalid', String(!!field.value.trim() && values[i] == null))
      }
      const p = points[active + 1]
      $('.positionReadout').textContent =
        '第 ' +
        (active + 1) +
        ' 點　距' +
        from +
        ' ' +
        n(p.d) +
        ' m　' +
        (compare ? '地形 ' + metre(p.z) : '高程 ' + lo + ' 至 ' + hi + ' m')
      const checked = compare && sketchError(model, values)
      const feedback = $('.plotNote')
      feedback.textContent = checked
        ? '橙色虛線是你的估算，綠線是地形。平均相差 ' +
          checked.mean.toFixed(1) +
          ' m。' +
          (checked.gap < 1
            ? '五點都相差不足一米。'
            : '第 ' + (checked.worst + 1) + ' 點相差最多，約 ' + metre(checked.gap) + '。') +
          labText('labProfileRounding')
        : message
      feedback.hidden = !feedback.textContent
      feedback.classList.toggle('warning', !checked)
      $('[data-a=inspectplot]').textContent = compare ? '隱藏地形' : '核對剖面'
    }
    update()
  }
  for (const [i, field] of fields.entries()) {
    field.onfocus = () => {
      work.active = i
      refresh()
    }
    field.oninput = () => {
      const v = field.value.normalize('NFKC').trim()
      values[i] = /^\d+$/.test(v) && +v >= lo && +v <= hi ? +v : null
      work.compare = false
      refresh(values[i] == null && v ? labText('labPlotRule', { lo, hi }) : '')
    }
    field.onkeydown = (e) => {
      if (e.isComposing) return
      if (e.key === 'Enter') {
        e.preventDefault()
        ;(fields[i + 1] || $('[data-a=inspectplot]')).focus()
      }
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault()
        field.value = clamp(
          (values[i] ?? Math.round((lo + hi) / 2)) + (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 1 : 10),
          lo,
          hi,
        )
        field.oninput()
      }
    }
  }
  function draw(e) {
    const r = graph.getBoundingClientRect()
    const u = (((e.clientX - r.left) / r.width) * 356 - X) / width,
      v = (((e.clientY - r.top) / r.height) * 180 - Y) / height
    const i = clamp(Math.round(u * 6), 1, 5) - 1
    work.active = i
    if (v <= 1.07 && u > 0.065 && u < 0.935) {
      fields[i].value = values[i] = clamp(10 * Math.round((hi - v * (hi - lo)) / 10), lo, hi)
      work.compare = false
    }
    refresh()
  }
  graph.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    e.preventDefault()
    graph.setPointerCapture(e.pointerId)
    draw(e)
  }
  graph.onpointermove = (e) => {
    if (graph.hasPointerCapture(e.pointerId)) draw(e)
  }
  graph.onpointerup = (e) => {
    if (graph.hasPointerCapture(e.pointerId)) graph.releasePointerCapture(e.pointerId)
  }
  refresh()
  return {
    pick(p) {
      if (!work.open) return
      const d = points.slice(1, 6).map((r) => dist(p, r.p)),
        best = Math.min(...d)
      if (best <= 170) {
        work.active = d.indexOf(best)
        refresh()
      }
    },
    action(k) {
      if (k === 'sketch') {
        work.open = !work.open
        if (work.open) {
          deck.select('contours')
        }
        refresh()
        if (work.open) scroll('plot')
      } else if (k === 'inspectplot') {
        if (values.includes(null)) {
          work.active = values.indexOf(null)
          const omitted = [], outside = []
          for (const [i, field] of fields.entries()) {
            if (values[i] != null) continue
            const points = field.value.trim() ? outside : omitted
            points.push(i + 1)
          }
          refresh(
            (omitted.length ? labText('labPlotOmitted', { points: omitted.join('、') }) : '') +
              (outside.length ? labText('labPlotOutside', { points: outside.join('、') }) : '') +
              labText('labPlotRule', { lo, hi })
          )
          scroll('checked')
          return true
        }
        work.compare = !work.compare
        if (work.compare) work.active = sketchError(model, values).worst
        refresh()
        scroll('checked')
      } else if (k === 'clearplot') {
        work.active = 0
        work.compare = false
        values.fill(null)
        fields.forEach((e) => (e.value = ''))
        refresh()
      } else return false
      return true
    },
  }
}
