import { clip } from './elevation.js'
import { xy, land } from './grid.js'
import { camera, focus, zoom, norm, intervalFor, visible } from './camera.js'
import { raster } from './terrain.js'
import { setup, paintRaster, hit, compose, glints } from './paint.js'
import { $, say, touchPoint } from './ui.js'

const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
export function stage(m, el, scene, events) {
  const base = $('.land', el),
    front = $('.front', el),
    lights = $('.lights', el)
  const cursor = document.createElement('span')
  cursor.className = 'pencilCross'
  cursor.hidden = true
  cursor.setAttribute('aria-hidden', 'true')
  el.append(cursor)
  let pos = null
  const clearCursor = () => {
    pos = null
    cursor.hidden = true
  }
  front.addEventListener('blur', clearCursor)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let w,
    h,
    cam,
    field,
    view,
    scale,
    frontCtx,
    glowCtx,
    map,
    quick = false
  let frame = 0,
    settle,
    playID = 0,
    start = 0,
    last = 0,
    progress = 1
  let motion = !reduce.matches,
    playing = false
  const size = () => {
    w = Math.max(120, el.clientWidth)
    h = Math.max(150, el.clientHeight)
    scale = clip(Math.min(window.devicePixelRatio || 1, Math.sqrt(3600000 / (w * h))), 0.7, 2)
    frontCtx = setup(front, w, h, scale)
    glowCtx = setup(lights, w, h, scale)
  }
  const target = () => {
    const { p, plan, solo, gates, active, site, extra, whole, answer } = scene()
    const gauge = whole || (solo ? gates[active] : null)
    return focus(m, p, w / h, {
      ...site,
      plan,
      gauge,
      extra: whole ? [whole.point] : answer?.demo?.cells || extra || [],
      edge: Math.max(plan ? 1.45 : 1.58, h / Math.max(160, h - 125)),
    })
  }
  function renderField(fast) {
    quick = fast
    const max = fast ? 490 : 1540
    const factor = Math.min(max / Math.max(w, h), fast ? 0.61 : Math.max(1.2, scale))
    const terrainCam = camera(
      Math.max(64, Math.round(w * factor)),
      Math.max(64, Math.round(h * factor)),
      view,
    )
    cam = camera(w, h, view)
    field = raster(m, terrainCam, scene().interval || intervalFor(cam.step), fast)
  }
  function draw(full = false, { fast = false, overlay = false } = {}) {
    if (!el.isConnected) return
    if (!w || !view) return
    if (full || !field) {
      clearCursor()
      renderField(fast)
    }
    const state = scene()
    if (!state.solo || !state.hide || state.pan) clearCursor()
    const opt = { ...state, reserve: 61, bottom: 0, progress, clean: fast }
    // Keyboard and pointer controls live above the top strip of the map.
    if (!overlay)
      paintRaster(base, field, {
        gates: state.gates,
        whole: state.whole,
        strong: state.basin,
        answer: state.answer,
        ghost: state.hide || (playing && progress < 1),
      })
    frontCtx.clearRect(0, 0, w, h)
    glowCtx.clearRect(0, 0, w, h)
    map = compose(frontCtx, m, cam, field, state.p, opt)
    if (!fast && progress === 1 && !state.hide && !state.solo) glints(glowCtx, map, performance.now())
    let missing = false
    if (state.whole) missing = !visible(cam, m, state.whole.point, 4) || !visible(cam, m, state.probe, 4)
    else if (!state.solo) {
      missing = state.p.legs.some(
        (path) => !(state.hide ? [path.start] : [path.start, path.end]).every((i) => visible(cam, m, i, 4)),
      )
    } else if (state.probe !== null) missing = !visible(cam, m, state.probe, 4)
    events.view?.({ off: missing, plan: state.plan, playing, motion, quick: fast, gap: field.gap })
    animate()
  }
  function animate() {
    if (!el.isConnected || playID || document.hidden || document.querySelector('dialog[open]') || el.classList.contains('flyingRain')) return
    if (!playing && (!motion || map?.options.hide || map?.options.solo || quick)) return
    playID = requestAnimationFrame(tick)
  }
  function tick(t) {
    playID = 0
    if (!el.isConnected || document.hidden || document.querySelector('dialog[open]')) return
    if (!quick && t - last > 29) {
      last = t
      if (playing) {
        progress = clip((t - start) / 2600, 0, 1)
        if (progress >= 1) playing = false
        draw(false, { overlay: playing })
      } else if (motion && map) {
        glowCtx.clearRect(0, 0, w, h)
        glints(glowCtx, map, t)
      }
    }
    animate()
  }
  document.addEventListener('visibilitychange', animate)
  new MutationObserver(animate).observe(document.body, { childList: true, subtree: false })
  function stop() {
    const unfinished = playing || progress < 1
    playing = false
    progress = 1
    return unfinished
  }
  function replay() {
    if (!map || map.options.solo || map.options.hide) return
    if (playing) {
      stop()
      draw()
      return
    }
    playing = true
    progress = 0
    start = performance.now()
    draw()
  }
  function reset(provided) {
    stop()
    clearTimeout(settle)
    cancelAnimationFrame(frame)
    frame = 0
    size()
    view = provided || target()
    draw(true)
  }
  function update({ home = false, overlay = false } = {}) {
    const clear = stop()
    if (home || !map) reset()
    else draw(false, { overlay: !clear && overlay })
  }
  function move(next, fast = true) {
    stop()
    view = next
    clearTimeout(settle)
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      frame = 0
      draw(true, { fast })
    })
    if (fast) settle = setTimeout(crisp, 180)
  }
  function crisp() {
    clearTimeout(settle)
    if (frame || quick) {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
      draw(true)
    }
  }
  function pick(pt) {
    return hit(field, pt[0] / w, pt[1] / h)
  }
  function key(pt) {
    const i = pick(pt)
    const height = i < 0 ? 0 : m.z[i]
    return [...cam.unproject(...pt, height), height]
  }
  function adapt() {
    if (!el.isConnected || !view || (el.clientWidth === w && el.clientHeight === h)) return
    const base = target(),
      r = view.width / base.width
    const centred = Math.abs(view.x - base.x) + Math.abs(view.y - base.y) < 1 && Math.abs(r - 1) < 0.0001
    size()
    if (centred) view = target()
    else view = { ...view, width: clip(target().width * r, 250, 88000) }
    draw(true)
  }
  // Map and chart share a responsive grid. Keep drawing out of the resize
  // delivery phase so a rotation cannot resize the other panel mid-layout.
  let adaptFrame = 0
  new ResizeObserver(() => {
    if (adaptFrame || !el.isConnected) return
    adaptFrame = requestAnimationFrame(() => {
      adaptFrame = 0
      adapt()
    })
  }).observe(el)

  const fingers = new Map()
  let drag = null
  function down(e) {
    if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 1) return
    if (!map || e.target !== front) return
    e.preventDefault()
    clearCursor()
    front.focus({ preventScroll: true })
    if (stop()) draw()
    const pt = touchPoint(e, front),
      state = scene()
    front.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId, pt)
    if (fingers.size > 1) {
      if (fingers.size !== 2) return
      if (drag?.type === 'ink') events.inkEnd(true)
      if (drag?.type === 'grab') events.dragEnd(true)
      const [a, b] = [...fingers.values()],
        middle = mid(a, b)
      drag = { type: 'pinch', middle, view, cam, origin: key(middle), length: Math.max(3, distance(a, b)) }
      return
    }
    const pan = state.plan || e.button === 1 || e.shiftKey || state.pan
    let type = pan ? 'pan' : 'orbit',
      grab = -1
    if (state.solo && state.hide && !state.pan && !e.shiftKey && e.button === 0) {
      type = 'ink'
      events.ink(cam.unproject(...pt), true)
    } else if (!state.lock && !state.solo && !state.basin && !e.shiftKey && e.button === 0) {
      let closest = e.pointerType === 'touch' ? 29 : 22
      for (const item of map.paths) {
        const d = Math.min(distance(item.handle, pt), distance(item.points[0], pt) + 8)
        if (d < closest) {
          closest = d
          grab = item.k
          type = 'grab'
        }
      }
    }
    if (state.basin && !state.solo && state.probe != null) {
      const mark = cam.project(...xy(state.probe), m.z[state.probe])
      if (distance(pt, mark) < 25) type = 'gauge'
    }
    drag = { type, pt, view, cam, grab, moved: false, last: pt }
    front.classList.toggle('holding', type !== 'ink')
  }
  function motionEvent(e) {
    if (!drag || !fingers.has(e.pointerId)) return
    const pt = touchPoint(e, front)
    fingers.set(e.pointerId, pt)
    if (drag.type === 'pinch') {
      if (fingers.size < 2) return
      const [a, b] = [...fingers.values()],
        middle = mid(a, b)
      const copy = zoom(drag.view, drag.length / Math.max(3, distance(a, b)), drag.origin)
      move(camera(w, h, copy).pan(middle[0] - drag.middle[0], middle[1] - drag.middle[1]))
      return
    }
    const dx = pt[0] - drag.pt[0],
      dy = pt[1] - drag.pt[1]
    if (!drag.moved && Math.hypot(dx, dy) < 4) return
    drag.moved = true
    if (drag.type === 'orbit')
      move({
        ...drag.view,
        angle: norm(drag.view.angle + dx * 0.31),
        tilt: clip(drag.view.tilt + dy * 0.17, 7, 66),
      })
    if (drag.type === 'pan') move(drag.cam.pan(dx, dy))
    if (drag.type === 'ink' && distance(pt, drag.last) > 3.5) {
      events.ink(cam.unproject(...pt), false)
      drag.last = pt
    }
    if (drag.type === 'grab') {
      const q = map.paths[drag.grab]
      if (!drag.offset)
        drag.offset =
          distance(drag.pt, q.handle) < distance(drag.pt, q.points[0])
            ? [q.points[0][0] - drag.pt[0], q.points[0][1] - drag.pt[1]]
            : [0, 0]
      const i = pick([pt[0] + drag.offset[0], pt[1] + drag.offset[1]])
      if (i >= 0 && land(m.f[i])) events.move(i, drag.grab, true)
    }
    if (drag.type === 'gauge') nearGauge(pt, true)
  }
  function nearGauge(pt, force) {
    const k = scene().active
    let best = force ? Infinity : 28,
      index = -1
    map.paths[k].points.forEach((p, j) => {
      const d = distance(p, pt)
      if (d < best) {
        best = d
        index = j
      }
    })
    if (index >= 0) events.gauge(index)
    else say('請點選水路上的位置，或拖動下方的剖面圖。')
  }
  function release(e) {
    if (!fingers.has(e.pointerId)) return
    const pt = touchPoint(e, front),
      cancel = e.type === 'pointercancel' || e.type === 'lostpointercapture'
    fingers.delete(e.pointerId)
    if (!drag || (drag.type === 'pinch' && fingers.size)) return
    const r = drag
    drag = null
    front.classList.remove('holding')
    if (r.type === 'ink') events.inkEnd(cancel)
    else if (r.type === 'grab') {
      if (!r.moved && !cancel) events.select(r.grab)
      else events.dragEnd(cancel)
    } else if (!cancel && !r.moved && r.type !== 'pinch' && scene().answer) {
      events.probeCell(pick(pt))
    } else if (
      !cancel &&
      !r.moved &&
      r.type !== 'pinch' &&
      r.type !== 'gauge' &&
      !scene().lock &&
      !scene().pan
    ) {
      if (scene().basin) nearGauge(pt, false)
      else events.move(pick(pt), scene().active, false)
    } else crisp()
  }
  front.addEventListener('pointerdown', down)
  front.addEventListener('pointermove', motionEvent)
  for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) front.addEventListener(k, release)
  front.addEventListener(
    'wheel',
    (e) => {
      if (!view) return
      if (e.ctrlKey || e.metaKey || e.altKey || el.matches(':focus-within') || innerWidth >= 990) {
        e.preventDefault()
        const pt = touchPoint(e, front)
        move(zoom(view, Math.exp(clip(e.deltaY * (e.ctrlKey ? 0.009 : 0.0015), -0.55, 0.55)), key(pt)))
      }
    },
    { passive: false },
  )
  front.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || (e.altKey && ['+', '-', '=', '0'].includes(e.key))) return
    const current = scene()
    if (current.solo && current.hide && !current.pan && !e.shiftKey) {
      if (e.key === 'Escape') {
        clearCursor()
        return
      }
      if (e.key === 'Backspace') {
        e.preventDefault()
        events.undoInk()
        return
      }
      if (['Enter', ' ', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault()
        if (!pos) pos = cam.project(...xy(current.probe), m.z[current.probe])
        const stride = e.altKey ? 2 : 12
        pos = [
          clip(pos[0] + (Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft')) * stride, 1, w - 1),
          clip(pos[1] + (Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp')) * stride, 1, h - 1),
        ]
        cursor.style.left = pos[0] + 'px'
        cursor.style.top = pos[1] + 'px'
        cursor.hidden = false
        if (e.key === 'Enter' || e.key === ' ') {
          events.ink(cam.unproject(...pos), true)
          events.inkEnd(false)
        }
        return
      }
    }
    if (e.key === 'Home') {
      e.preventDefault()
      reset()
      return
    }
    if (e.key === '+' || e.key === '-' || e.key === '=') {
      e.preventDefault()
      move(zoom(view, e.key === '-' ? 1.25 : 0.8), false)
      return
    }
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return
    e.preventDefault()
    const dx = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft'),
      dy = Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp')
    if (current.basin && !current.lock && !e.shiftKey) {
      events.stepGauge(dx || -dy)
    } else if (e.shiftKey || current.lock) {
      if (current.plan) move(cam.pan(-dx * 36, -dy * 36))
      else move({ ...view, angle: norm(view.angle + dx * 8), tilt: clip(view.tilt + dy * 4, 7, 66) })
    } else events.nudge(dx, dy)
  })
  return {
    reset,
    update,
    replay,
    zoom: (k) => move(zoom(view, k), false),
    get view() {
      return view
    },
    get map() {
      return map
    },
    toggleMotion() {
      motion = !motion
      stop()
      draw()
    },
    get motion() {
      return motion
    },
  }
}
