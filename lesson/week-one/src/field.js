import { $, clamp, tell } from './dom.js'
import { drawPin, lines, pill } from './graphics.js'
import { CLEAR, startMask, inspectPoint } from './viewshed.js'
import { frameFor } from './sight.js'
import { metres } from '../../first-five/src/lessons.js'
import { labText } from '../../text.js'

function tiny(q) {
  const p = q.section,
    top = Math.max(1, p.peak.z, p.start, p.end)
  const y = (v) => (61 - (v / top) * 54).toFixed(1)
  const pts = p.path.map((r) => [(208 * r.t + 6).toFixed(1), y(r.z)].join(',')).join(' ')
  return `<svg class="acShape" viewBox="0 0 222 68" role="img" aria-label="A 至 C 的剖面和視線"><path fill="#27776c" d="M6,62 L${pts} 214,62 Z"/><path d="M6 ${y(p.start)} L214 ${y(p.end)}" fill="none" stroke="#423120" stroke-width="3"/><path d="M6 ${y(p.start)} L214 ${y(p.end)}" fill="none" stroke="#ffd056" stroke-width="2" stroke-dasharray="4 3"/><circle r="3.8" fill="#09494b" cx="6" cy="${y(p.start)}"/><circle r="3.8" fill="#993678" cx="214" cy="${y(p.end)}"/></svg>`
}
export function territory(observation, api, engine, paint) {
  const bar = document.createElement('section')
  bar.className = 'rangeBelow'
  bar.hidden = true
  bar.innerHTML = `<div class="rangeLegend"><b><i></i>看得見</b><b><i></i>受阻</b><span></span></div>
 <div role="status" class="rangeExplain"></div>`
  observation.after(bar)
  const legend = $('.rangeLegend span', bar),
    text = $('.rangeExplain', bar)
  let last = '',
    map,
    frame,
    mark = null,
    flat = null,
    done = 0,
    active = false,
    renderId = 0
  const busy = () => active && map && map.done < map.area
  const empty = () => !!map && !busy() && !map.valid && !mark
  function update() {
    if (!active) return
    const { s } = api.read()
    if (!map) return
    const p = mark?.section
    legend.textContent = 'B、C 離地 ' + s.eyeB.toFixed(1) + ' m'
    if (empty()) {
      const note = labText('labNoLand')
      const hint = labText('labLandTip')
      const canvas = $('.labels3')
      canvas?.setAttribute('aria-label', note + hint)
      if (!$('.pickLand', text)) {
        text.innerHTML = `<div><strong>${note}</strong><span>${hint}</span></div><button class="pickLand" type="button">${labText('labPickLand')}</button>`
        $('.pickLand', text).onclick = () => $('#location').click()
      }
      return
    }
    if (p) {
      const msg = p.blocked ? '距 A ' + metres(p.first.dist) + ' 開始受阻。' : '視線全程高於或貼近地面。'
      text.innerHTML = `<div class="acRead"><strong>A → C　${metres(p.length)} · ${p.blocked ? '受阻' : '看得見'}</strong><span>${msg} C 地面 ${mark.z.toFixed(0)} m。</span></div>${tiny(mark)}`
    } else
      text.innerHTML = `<div><strong>假如 B 移到另一個山頭，還能看見 A 嗎？</strong><span>按陸地放置 C，離地高度與 B 相同。每格色塊約 ${Math.round(map.spacing)} 米，可按不同位置逐點核實。</span></div>`
  }
  function enable(on) {
    active = on
    bar.hidden = !on
    if (!on && renderId) {
      cancelAnimationFrame(renderId)
      renderId = 0
    }
  }
  function compute() {
    renderId = 0
    if (!busy()) return
    const t = performance.now()
    do {
      map.run(32)
    } while (map.done < map.area && performance.now() < 7 + t)
    if (busy()) renderId = requestAnimationFrame(compute)
    if (!busy() || map.done - done > map.area * 0.08) {
      done = map.done
      bar.dataset.ready = busy() ? '0' : '1'
      if (!busy()) update()
      paint()
    }
  }
  function begin(s, pf, at) {
    const key = [...s.a, ...s.b, s.eyeA, s.eyeB].join(',')
    if (key !== last) {
      last = key
      frame = frameFor(pf, at)
      map = startMask(frame, at, s)
      mark = null
      done = 0
      bar.dataset.ready = '0'
    }
    if (!renderId && busy()) renderId = requestAnimationFrame(compute)
    update()
  }
  function set(u, v, silent = false) {
    const { at, s } = api.read()
    const q = inspectPoint(at, s, frame, u, v)
    if (!q) {
      if (!silent) tell('請選擇 A 以外、有地形資料的陸地。')
      return false
    }
    mark = q
    update()
    paint()
    return true
  }
  function tap(x, y) {
    if (!active || !map) return
    if (empty()) return tell(labText('labLandTip'))
    if (flat) {
      return set((x - flat.x) / flat.d - 0.5, (y - flat.y) / flat.d - frame.depth * 0.5)
    }
    const pt = engine?.pick(x, y)
    if (!pt) return tell('請按沙盤上的陸地。')
    set(pt.x * 0.5, pt.z * 0.5)
  }
  function move(key) {
    if (empty()) return tell(labText('labLandTip'))
    const [dx, dy] = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[key]
    let u = mark?.u ?? 0.5 / 1.34,
      v = mark?.v || 0
    for (let i = 0; i < map.nx; i++) {
      u += dx / map.nx
      v += (dy * frame.depth) / map.nz
      if (Math.abs(u) > 0.5 || Math.abs(v) > frame.depth * 0.5) break
      if (set(u, v, true)) return
    }
    tell('這個方向已無其他陸地樣本。')
  }
  function overlay(g, w, h, screen) {
    if (!active || !map) return
    const { pf, s } = api.read(),
      m = 0.5 / 1.34,
      a = screen(-m, 0, pf.start),
      b = screen(m, 0, pf.end)
    g.save()
    g.setLineDash([3, 6])
    lines(g, [a, b], '#fafffebf', 1.6, '#0c334976')
    g.restore()
    if (mark) {
      const p = mark.section,
        head = screen(mark.u, mark.v, p.end)
      const path = [],
        blocked = []
      for (const r of p.path) {
        const v = screen((mark.u + m) * r.t - m, mark.v * r.t, Math.max(r.z, r.line))
        path.push(v)
        if (r.diff > 0) blocked.push(v)
        else if (blocked.at(-1)) blocked.push(null)
      }
      lines(g, path, '#fff9eb', 3, '#070e2bd9')
      if (p.blocked) {
        g.save()
        g.setLineDash([4, 5])
        let segment = []
        for (const v of [...blocked, null]) {
          if (v) segment.push(v)
          else if (segment.length) {
            lines(g, segment, '#fa532c', 3.5)
            segment = []
          }
        }
        g.restore()
      }
      const foot = screen(mark.u, mark.v, mark.z)
      lines(g, [head, foot], '#fff', 1.8, '#061c35')
      drawPin(g, head, w, h, 'C', '#932b70')
    }
    drawPin(g, a, w, h, 'A', '#00725d')
    if (
      !mark ||
      Math.hypot(
        ...screen(mark.u, mark.v, mark.section.end)
          .slice(0, 2)
          .map((v, i) => v - b[i]),
      ) > 36
    )
      drawPin(g, b, w, h, 'B', '#ae4700')
    const label = busy()
      ? '計算中 ' + Math.floor((100 * map.done) / map.area) + '%'
      : '約 ' + Math.round(map.spacing) + ' m / 格'
    pill(g, 62, h - 21, label, '#0d2a3ada', w < 500 ? 11 : 13)
    if (w > 510) pill(g, w - 100, h - 21, '從 A 看 · C 與 B 視點等高', '#0d2a3ada', 13)
    if (flat) return
    const ht = mark?.section
    if (ht && w > 570)
      pill(g, w / 2, 24, ht.blocked ? 'A → C　受阻' : 'A → C　看得見', ht.blocked ? '#952f17ef' : '#005645eb', 14)
  }
  function flatDraw(g, w, h) {
    const m = map,
      d = Math.min(0.96 * w, (h - 34) / frame.depth)
    const x = (w - d) * 0.5,
      y = (h - d * frame.depth) * 0.5
    flat = { x, y, d }
    const raster = document.createElement('canvas')
    raster.width = m.nx
    raster.height = m.nz
    const ctx = raster.getContext('2d'),
      pic = ctx.createImageData(m.nx, m.nz)
    for (let k = 0; k < m.done; k++) {
      const high = clamp(0.2 + ((m.elevation[k] - m.elevation[Math.max(0, k - 1)]) / m.spacing) * 0.5, 0, 1)
      const tone =
        m.array[k] === CLEAR
          ? [245, 160 + 87 * high, 48 + 70 * high]
          : m.array[k]
            ? [32 + 36 * high, 62 + 75 * high, 81 + 88 * high]
            : [14, 113, 142]
      pic.data.set([...tone, 255], k * 4)
    }
    ctx.putImageData(pic, 0, 0)
    g.imageSmoothingEnabled = false
    g.drawImage(raster, x, y, d, d * frame.depth)
    overlay(g, w, h, (u, v) => [x + (u + 0.5) * d, y + (v + 0.5 * frame.depth) * d])
  }
  return {
    begin,
    enable,
    tap,
    move,
    flatDraw,
    empty,
    busy,
    clear() {
      mark = null
      update()
    },
    draw(g, w, h, plot) {
      flat = null
      overlay(g, w, h, (u, v, z) => plot.screen(engine, u, v, z))
    },
    get map() {
      return map
    },
    get mark() {
      return mark
    },
  }
}
