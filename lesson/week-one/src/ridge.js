import { activityText } from '../../../lib/i18n.ts'
import { $, $$, on, icon, btn, clamp, reduced, panel, tell, dl } from './dom.js'
import { mappedCode, mappedFrom } from './preset.js'
import { territory } from './field.js'
import { labText } from '../../text.js'
import { frameFor, minimumEye, towards } from './sight.js'
import { makePlot, buildPlot } from './landform.js'
import { horizon } from './horizon.js'
import { locationIndex, metres } from '../../first-five/src/lessons.js'
import { profile, credit, gapMetres } from '../../first-five/src/elevation.js'
import { drawPin, pill, prep, lines, slide } from './graphics.js'
const initialAngle = -6, initialTilt = 34
export function extend(lab) {
  const api = lab.observatory(),
    pane = $('#mapPane'),
    stats = $('#stats')
  installGuide(stats)
  const root = document.createElement('div')
  root.className = 'scopeLayer'
  root.innerHTML = `<canvas class="diorama" aria-hidden="true"></canvas><canvas class="labels3" aria-label="立體地形，拖動轉向，雙擊回正。選「剖開」查看視線與山勢。" tabindex="0"></canvas>`
  pane.append(root)
  const controls = document.createElement('div')
  controls.className = 'sceneTabs'
  controls.innerHTML = `<div class="scopeModes" aria-label="地圖視角" role="group">${[
    ['plan', '平面', 'Map'],
    ['model', '立體', 'Layers3'],
    ['slice', '剖開', 'ScanLine'],
    ['look', '現場', 'Eye'],
    ['field', '可見區', 'ScanEye'],
  ]
    .map(([id, n, ic]) => btn('scope', n, ic, 'ghost', id))
    .join('')}</div>
 <div class="switchEye" hidden>${btn('from', '從 A 望', '', 'ghost', 'A')}${btn('from', '從 B 望', '', 'ghost', 'B')}</div>
 ${btn('orient', '重設視角', 'RotateCcw', 'only glass')}`
  pane.after(controls)
  const obs = document.createElement('div')
  obs.id = 'heightBar'
  obs.innerHTML = `<div class="heightTitle"><span>B 離地 <b id="readB"></b></span><button id="tryInitial" data-w="tryInitial" hidden></button><span id="sightFlag"></span></div>
 <div class="heightExperiment"><input type="range" id="raiseTarget" aria-label="B 離地高度，米" min="0.1" max="1000" step=".1"><button data-w="wayUp" id="findHt">試通視臨界值</button><button data-w="wayReset">還原</button></div><small class="heightReason"></small>`
  $('.mapBar').before(obs)
  const gl = $('.diorama', root),
    overlay = $('.labels3', root),
    slider = $('#raiseTarget'),
    reset = $('[data-w=orient]')
  let mode = 'model',
    origin = 'A',
    angle = initialAngle,
    tilt = initialTilt,
    zoom = 1,
    lookYaw = 0
  let plot,
    frame,
    geoKey = '',
    placeKey = '',
    startH = 1.6,
    atH = null,
    rev = null,
    prev = false,
    elevChanged = false,
    latestKey = '',
    raf = 0
  let motion = null,
    lost = false,
    baseline = null,
    showKey = false
  const engine = makePlot(
    gl,
    () => {
      lost = true
      sync()
    },
    () => {
      lost = false
      lastScene = ''
      sync()
    },
  )
  const field = territory(obs, api, engine, repaint)
  function repaint() {
    if (!raf) raf = requestAnimationFrame(() => draw())
  }
  function setMode(tag) {
    if ((tag === 'slice' || tag === 'look' || tag === 'field') && !api.read().s.reveal) {
      const choice = $('#stats [data-do=reveal]')
      if (choice) choice.click()
    }
    motion =
      mode === 'model' && tag === 'slice' && engine && !lost && !reduced()
        ? { at: performance.now(), angle, tilt }
        : null
    mode = tag
    zoom = 1
    lookYaw = 0
    if (tag === 'plan') api.plan()
    if (tag === 'slice') {
      angle = 0
      tilt = 13
    }
    if (tag === 'model') {
      angle = initialAngle
      tilt = initialTilt
    }
    if (tag === 'look') origin = 'A'
    if (tag === 'field') {
      angle = -9
      tilt = 53
      field.clear()
    }
    if (!engine || lost) {
      if (tag === 'model' && api.read().s.reveal) api.view3d()
    }
    sync()
  }
  function customStudy() {
    const { s, at } = api.read()
    const key = mappedCode(s)
    const q = mappedFrom(key)
    if (!q) return ''
    try {
      profile(at, q.a, q.b, q.eyeA, q.eyeB)
    } catch {
      return ''
    }
    return key
  }
  function sync() {
    const { s, pf, at, studyRevision } = api.read()
    const site=locationIndex(s)
    pane.dataset.exercise = site < 0 ? customStudy() || 'RIDGE-LOCAL' : 'R0' + (site + 1)
    pane.dataset.observation=s.reveal && site>=0
      ? 'A 離地 '+s.eyeA.toFixed(1)+' 米，B 離地 '+s.eyeB.toFixed(1)+' 米，'+(pf.blocked?'視線受阻。':'未見地形遮擋。')
      : ''
    const live = !!engine && !lost
    const key = [studyRevision, s.a, s.b, s.eyeA].join(',')
    latestKey = key + ',' + s.eyeB + ',' + s.reveal
    if (key !== placeKey) {
      placeKey = key
      startH = s.eyeB
      atH = null
      rev = null
      elevChanged = false
      baseline = null
      showKey = false
      if (!s.reveal && mode !== 'plan') {
        mode = 'model'
        angle = initialAngle
        tilt = initialTilt
        zoom = 1
      }
    }
    if (!prev && s.reveal && mode === 'plan' && live) {
      mode = 'model'
      angle = initialAngle
      tilt = initialTilt
    }
    if (!s.reveal && prev) mode = 'plan'
    prev = s.reveal
    if (!live && mode === 'model' && !s.reveal) mode = 'plan'
    if (!live && mode === 'model' && s.reveal && !s.relief) {
      api.view3d()
      return sync()
    }
    if (s.reveal && atH === null) {
      baseline = profile(at, s.a, s.b, s.eyeA, startH)
      atH = minimumEye(at, s.a, s.b, s.eyeA) ?? -1
    }
    if (!s.reveal) {
      startH = s.eyeB
      atH = null
      elevChanged = false
      showKey = false
    }
    const active = mode !== 'plan'
    const fallback = mode === 'model' && !live
    const geometry = mode === 'model' || mode === 'slice' || mode === 'field'
    field.enable(mode === 'field' && s.reveal)
    if (mode === 'field' && s.reveal) field.begin(s, pf, at)
    overlay.setAttribute(
      'aria-label',
      mode === 'field'
        ? field.empty() ? labText('labNoLand') + labText('labLandTip') : '可見區。點選陸地放置 C，方向鍵移動 C。黃金色疏線表示看得見，深藍色表示受阻。'
        : '立體地形，拖動轉向，雙擊回正。選「剖開」查看視線與山勢。',
    )
    pane.tabIndex = active ? -1 : 0
    pane.dataset.scope = mode
    root.hidden = mode === 'plan' || fallback
    overlay.style.cursor = mode === 'look' ? 'ew-resize' : 'grab'
    gl.hidden = !live || !geometry
    pane.closest('.mapPaper').dataset.mode = mode
    for (const b of $$('[data-w=scope]', controls)) {
      b.setAttribute('aria-pressed', String(b.dataset.v === mode))
      b.disabled = b.dataset.v === 'model' && !live && !s.reveal
      if (['slice', 'look', 'field'].includes(b.dataset.v)) {
        b.title = s.reveal ? '' : '揭曉後檢視'
        b.hidden = !s.reveal
      }
    }
    $('.switchEye', controls).hidden = mode !== 'look'
    for (const b of $$('[data-w=from]', controls)) b.setAttribute('aria-pressed', String(b.dataset.v === origin))
    reset.hidden = mode === 'plan'
    obs.hidden = !s.reveal || mode === 'field'
    $('.mapBar').hidden = active && s.reveal
    if (mode === 'plan' && !s.relief)
      $('#mapHint').innerHTML = icon('Move', 16) + '<span>拖動 A、B 或畫新線。等高距 ' + s.contour + ' 米。</span>'
    if (mode === 'model' && !s.reveal)
      $('#mapHint').innerHTML = '<i class="sectionSwatch"></i><span>黃線是剖面線。拖動轉向，選「平面」改位置。</span>'
    $('.ridgeSide').classList.toggle('checked', s.reveal)
    if (s.reveal) {
      slider.value = s.eyeB
      $('#readB').textContent = s.eyeB.toFixed(1) + ' m'
      $('#sightFlag').textContent = pf.blocked ? '視線受阻' : '未見地形遮擋'
      $('#sightFlag').dataset.hit = String(pf.blocked)
      $('#findHt').textContent = atH < 0 ? '試到 1,000 m' : atH < startH ? '試最低設定' : '試通視臨界值'
      const delta = s.eyeB - startH,
        high = baseline.worst,
        guess = Math.round(high.diff)
      const shortcut = $('#tryInitial')
      const edge = atH > 0.1 && Math.abs(atH - s.eyeB) < 0.045,
        near = atH > 0.1 && Math.abs(atH - 0.1 - s.eyeB) < 0.045 && Math.abs(atH - 0.1 - startH) > 0.04
      shortcut.hidden =
        !baseline.blocked || guess < 1 || startH + guess > 1000 || !pf.blocked || Math.abs(delta - guess) < 0.05
      if (edge || near) shortcut.hidden = false
      shortcut.dataset.v = edge ? 'minus' : near ? 'plus' : 'guess'
      shortcut.textContent = edge ? '減 0.1 m' : near ? '加 0.1 m' :
        labText('labTarget', { height: (startH + guess).toFixed(1) })
      $('.heightReason').textContent = showKey
        ? atH < 0
          ? '按 15 米地形格網，固定 A，即使 B 離地 1,000 米仍有遮擋。'
          : '固定 A，按 15 米格網試算，B 最低離地 ' + atH.toFixed(1) + ' 米便通視。0.1 米是調節幅度，換用較細格網可得不同結果。'
        : pf.peak.z <= 0.1
          ? labText('labSea')
          : delta < -0.01
            ? labText('labLower', { start: startH.toFixed(1), drop: (-delta).toFixed(1) })
            : !baseline.blocked
              ? labText('labClear')
              : delta > 0.01
                ? labText('labDelta', {
                    start: startH.toFixed(1),
                    rise: delta.toFixed(1),
                    lift: (delta * high.t).toFixed(1),
                  })
                : '原本地形最多高出視線 ' + gapMetres(high.diff, 1) + '。只升 B，這裏的視線會升高多少？'
    }
    repaint()
  }
  let lastScene = ''
  function draw(exporting = false) {
    raf = 0
    if (root.hidden) return
    const { pf, s, at, cursor } = api.read(),
      w = root.clientWidth,
      h = root.clientHeight
    if (!w || !h) return
    const ctx = prep(overlay, w, h)
    const key = [s.a, s.b, s.lift, s.contour].join(',')
    if (mode === 'look') {
      const p = towards(pf, origin)
      if (origin === 'B' && (!rev || rev.id !== latestKey))
        rev = { id: latestKey, p: profile(at, s.b, s.a, s.eyeB, s.eyeA) }
      horizon(ctx, w, h, p, at, origin === 'B' ? rev.p : pf, lookYaw, zoom)
      return
    }
    if (!engine || lost) {
      if (mode === 'field') field.flatDraw(ctx, w, h)
      else drawFlat(ctx, w, h, pf, cursor)
      return
    }
    if (geoKey !== key) {
      frame = frameFor(pf, at)
      plot = buildPlot(frame, { lift: s.lift, interval: s.contour, orbit: true })
      engine.set(plot)
      geoKey = key
    }
    const cut = mode === 'slice',
      u = plot.unit
    const raw = motion && cut ? clamp((performance.now() - motion.at) / 950, 0, 1) : 1
    const f = raw * raw * (3 - 2 * raw)
    const direction = motion ? motion.angle * (1 - f) + angle * f : angle
    const pitch = motion ? motion.tilt * (1 - f) + tilt * f : tilt
    if (raw < 1) repaint()
    else motion = null
    const moving = exporting !== true && (drag?.moved === true || raw < 1)
    engine.size(w, h, moving)
    plot.moving(moving)
    plot.cut(cut)
    plot.sight(mode === 'field' ? field.map : null)
    plot.front.position.y = cut ? -Math.pow(f, 1.22) * 3 : 0
    if (cut && raw < 0.7) plot.front.visible = true
    plot.uniforms.layers.value = cut ? 0.32 : 0.78
    const elevation = Math.max(plot.high, pf.start, pf.end) * u,
      dy = elevation - plot.base
    const angleRad = (direction * Math.PI) / 180,
      tiltRad = (pitch * Math.PI) / 180
    // Round off the sharp changes in fit at the cardinal directions. Keep scale
    // steady through small drags, easing out only as the terrain fills the frame.
    const cos = Math.cos(angleRad), sin = Math.sin(angleRad)
    const span = Math.hypot(cos, 0.1) + 0.68 * Math.hypot(sin, 0.1)
    const tall =
      (0.68 * Math.hypot(cos, 0.1) + Math.hypot(sin, 0.1)) *
        (cut ? 1 - f * 0.5 : 1) * Math.sin(tiltRad) + dy * 0.53 * Math.cos(tiltRad)
    const across = 1.045 * span, up = ((tall * w) / h) * 1.045
    const half = (across + up + Math.hypot(across - up, 0.1)) / 2
    const scene = [key, mode, w, h, gl.width, gl.height, direction, pitch, zoom, dy, f, moving].join('|')
    // The chart cursor and sketch live on the overlay and don't change the terrain.
    if (scene !== lastScene || mode === 'field' || exporting === true) {
      engine.render(direction, pitch, zoom, 0, plot.base + dy * (cut ? 0.37 + f * 0.11 : 0.37),
        cut ? -0.24 * f : 0, half, 0.06)
      lastScene = scene
    }
    if (mode === 'field') {
      field.draw(ctx, w, h, plot)
      return
    }
    const spot = (t, z) => engine.project(((t - 0.5) * 2 * pf.length) / frame.length, z * u, 0)
    const a = spot(0, pf.start),
      b = spot(1, pf.end)
    if (!s.reveal) {
      // This is the ground trace of the cut, not the straight eye-to-eye ray.
      const path = []
      const step = Math.max(1, Math.ceil(pf.path.length / (moving ? 130 : 650)))
      for (let i = 0; i < pf.path.length - 1; i += step) {
        const r = pf.path[i]
        path.push(spot(r.t, r.z))
      }
      path.push(spot(1, pf.end - s.eyeB))
      lines(ctx, path, '#ffe28a', w < 500 ? 2 : 3, '#18322dd9')
    } else {
      if (cut && baseline && Math.abs(s.eyeB - startH) > 0.1) {
        ctx.save()
        ctx.setLineDash([5, 6])
        lines(ctx, [a, spot(1, baseline.end)], '#ffffffb0', 1.7)
        ctx.restore()
      }
      const height = (r) => (cut ? r.line : Math.max(r.z + 0.5, r.line))
      let last = pf.path[0],
        p = a,
        run = [a],
        style = null
      function flush() {
        if (style) lines(ctx, run, style, w < 500 ? 2.7 : 4.3, '#001d30cc')
        run = [p]
      }
      for (let i = 1; i < pf.path.length; i++) {
        const v = pf.path[i],
          q = spot(v.t, height(v)),
          bad = (last.diff + v.diff) / 2 > 0
        const color = !bad ? '#fff3a2' : cut || Math.floor(v.t * 70) % 2 === 0 ? '#ff603b' : null
        if (style !== color) {
          flush()
          style = color
        }
        run.push(q)
        last = v
        p = q
      }
      flush()
      if (cut && f > 0.64 && pf.blocked) {
        const x = spot(pf.worst.t, pf.worst.z),
          y = spot(pf.worst.t, pf.worst.line)
        lines(ctx, [x, y], '#ff8553', 2, '#25223087')
        if (Math.abs(x[1] - y[1]) < 4) drawPin(ctx, x, w, h, '', '#ff603b', true)
        pill(
          ctx,
          clamp(x[0], 52, w - 52),
          clamp(x[1] - 22, 25, h - 25),
          activityText(root.closest('[lang]')?.lang, '高出 ' + gapMetres(pf.worst.diff)),
          '#a3371f',
          w < 550 ? 11 : 14,
        )
      }
    }
    if (cursor !== null) {
      const o = pf.read(cursor)
      drawPin(ctx, spot(o.t, o.z), w, h, '', '#ffb32a', true)
    }
    for (const [k, p0, ground, col] of [
      ['A', a, pf.start - s.eyeA, '#047a69'],
      ['B', b, pf.end - s.eyeB, '#d66323'],
    ]) {
      if (p0[0] < -50 || p0[0] > w + 50) continue
      const y = spot(k === 'A' ? 0 : 1, ground)
      if (Math.abs(y[1] - p0[1]) > 3) lines(ctx, [p0, y], '#f9ffef', 2, '#22344d')
      drawPin(ctx, p0, w, h, k, col)
    }
    if (s.reveal && pf.first && !cut) drawPin(ctx, spot(pf.first.t, pf.first.z), w, h, '', '#fe5a28', true)
    const mag = activityText(root.closest('[lang]')?.lang, '高度 ×' + s.lift)
    pill(ctx, w - 57, h - 21, mag, '#0b3148e6', w < 500 ? 11 : 13)
  }
  function home() {
    setMode(mode)
  }
  function commit(h, answer = false) {
    showKey = answer
    elevChanged = true
    api.previewHeight(h)
    api.commitHeight()
    sync()
  }
  on({
    scope: setMode,
    from: (v) => {
      origin = v
      lookYaw = 0
      sync()
    },
    orient: home,
    wayUp: () => commit(atH > 0 ? atH : 1000, true),
    tryInitial: (v) =>
      commit(
        v === 'minus' ? atH - 0.1 : v === 'plus' ? atH : startH + Math.round(baseline.worst.diff),
        v === 'plus',
      ),
    wayReset: () => {
      showKey = false
      elevChanged = false
      api.previewHeight(startH)
      api.commitHeight()
      sync()
    },
  })
  slider.oninput = () => {
    showKey = false
    elevChanged = true
    api.previewHeight(+slider.value)
    sync()
  }
  slider.onchange = () => api.commitHeight()
  let drag
  overlay.onpointerdown = (e) => {
    if (!e.isPrimary) return
    overlay.setPointerCapture(e.pointerId)
    motion = null
    drag = { x: e.clientX, y: e.clientY, angle, tilt, lookYaw, width: overlay.clientWidth, height: overlay.clientHeight }
    overlay.style.cursor = 'grabbing'
  }
  overlay.onpointermove = (e) => {
    if (!drag || !e.isPrimary) return
    if (!drag.moved) {
      drag.moved = true
      root.classList.add('rotating')
    }
    const dx = (e.clientX - drag.x) / drag.width
    if (mode === 'look') lookYaw = clamp(drag.lookYaw - dx * 67, -38, 38)
    else {
      angle = drag.angle - dx * 180
      if (mode === 'slice') angle = clamp(angle, -36, 36)
      tilt = clamp(
        drag.tilt + ((e.clientY - drag.y) / drag.height) * 90,
        mode === 'slice' ? 2 : 13,
        mode === 'slice' ? 55 : 87,
      )
    }
    repaint()
  }
  const finish = () => {
    if (drag?.moved) repaint()
    drag = null
    root.classList.remove('rotating')
    overlay.style.cursor = mode === 'look' ? 'ew-resize' : 'grab'
  }
  overlay.onpointerup = (e) => {
    if (drag && mode === 'field' && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) {
      const r = overlay.getBoundingClientRect()
      field.tap(e.clientX - r.left, e.clientY - r.top)
    }
    finish()
  }
  overlay.onpointercancel = overlay.onlostpointercapture = finish
  overlay.ondblclick = home
  overlay.onkeydown = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', '+', '-', '='].includes(e.key)) return
    e.preventDefault()
    e.stopPropagation()
    const sign = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
    if (e.key === 'Home') return home()
    if (mode === 'field' && e.key.startsWith('Arrow')) return field.move(e.key)
    if (mode === 'look') lookYaw = clamp(lookYaw + sign * 5, -38, 38)
    else {
      angle += sign * 8
      if (mode === 'slice') angle = clamp(angle, -36, 36)
      tilt = clamp(
        tilt + ({ ArrowUp: 5, ArrowDown: -5 }[e.key] || 0),
        mode === 'slice' ? 2 : 13,
        mode === 'slice' ? 55 : 87,
      )
    }
    if (['+', '-', '='].includes(e.key)) zoom = clamp(zoom * (e.key === '-' ? 0.85 : 1.15), 0.8, 2.4)
    repaint()
  }
  document.addEventListener('click', (e) => {
    const act = e.target.closest('[data-do]')?.dataset.do
    if (['editLine', 'flatMap'].includes(act)) setMode('plan')
    if (act === 'reveal' || act === 'guess') {
      setMode(act === 'reveal' ? 'slice' : 'plan')
      if (innerWidth <= 950 && pane.getBoundingClientRect().top < 0)
        $('.mapPaper').scrollIntoView({block:'start', behavior:reduced() ? 'instant' : 'smooth'})
    }
    if (['goFirst','goPeak','goWorst','mismatch'].includes(act) && innerWidth <= 950)
      $('.profilePaper').scrollIntoView({block:'center', behavior:reduced() ? 'instant' : 'smooth'})
    if (act === 'out')
      queueMicrotask(() => {
        const prior = $('dialog[open] [data-do=poster]')
        if (!prior || root.hidden) return
        prior.querySelector('span').textContent = '地圖及剖面 PNG'
        const field = document.createElement('div')
        field.innerHTML = btn(
          'ridgeSlide',
          '畫面相片 · ' +
            { model: '立體地形', look: '模擬視野', slice: '剖開山脊', field: '可見區' }[mode] +
            ' PNG',
          'Camera',
          'ghost',
        )
        prior.before(field.firstElementChild)
      })
  })
  on({
    ridgeSlide: async () => {
      const { pf, s } = api.read()
      if (mode === 'field' && field.busy()) return tell('可見區計算中，請完成後再試。')
      const title =
        s.title +
        '　' +
        {
          field: '由 A 望 · 可見區',
          model: '立體地形',
          look: '由 ' + origin + ' 望向 ' + (origin === 'A' ? 'B' : 'A'),
          slice: '剖開山脊',
        }[mode]
      const rel = mode === 'field' && field.mark?.section
      const caption = rel
        ? 'A 至 C　' +
          metres(rel.length) +
          '　·　C 離地 ' +
          s.eyeB.toFixed(1) +
          ' m　·　' +
          (rel.blocked ? '受阻' : '看得見')
        : 'A、B 相距 ' +
          metres(pf.length) +
          '　·　A 離地 ' +
          s.eyeA.toFixed(1) +
          ' m　·　B 離地 ' +
          s.eyeB.toFixed(1) +
          ' m　·　' +
          (s.reveal ? (pf.blocked ? '視線受阻' : '未見地形遮擋') : '能看見對面嗎？')
      motion = null
      cancelAnimationFrame(raf)
      draw(true)
      const png = await slide(gl.hidden ? [overlay] : [gl, overlay], {
        title,
        caption,
        tag: '香港地形實驗室　/　地形模擬',
        note:
          mode === 'field'
            ? '金色表示可見，深藍色表示受阻。色塊按中心取樣，C 另作剖面核對。'
            : '只計地勢，顏色及光照為示意。',
        credit,
      })
      dl('香港地形實驗室-剖面-' + mode + '.png', png)
      $('dialog[open] [data-w=ridgeSlide]')?.closest('dialog')?.close()
    },
  })
  new MutationObserver(() => sync()).observe(stats, { childList: true })
  new MutationObserver(repaint).observe($('#chartFoot'), { childList: true, subtree: true })
  new ResizeObserver(repaint).observe(pane)
  const launch = (code) => {
    const key = code.toUpperCase()
    const q = /^R0[1-8]$/.test(key) ? Number(key[2]) - 1 : 0
    const custom = mappedFrom(key)
    let ok = false
    if (custom)
      try {
        profile(api.read().at, custom.a, custom.b, custom.eyeA, custom.eyeB)
        api.reopen(custom)
        ok = true
      } catch {
        /* A missing terrain sample must not create a partial lesson. */
      }
    if (!ok) {
      api.lesson(q, false)
      if (key.startsWith('R-')) tell('未能重建兩個端點，已開龍脊示例。')
    }
    prev = false
    setMode('model')
  }
  if (typeof __TERRAIN_LAB__ === 'undefined' || !__TERRAIN_LAB__) {
    launch(location.hash.slice(1))
    window.addEventListener('hashchange', () => launch(location.hash.slice(1)))
  }
  return {
    launch,
    openStudy: (study) => {
      api.reopen(study)
      prev = false
      setMode('model')
    },
    custom: customStudy,
    getCode: () => {
      const { s } = api.read()
      const i = locationIndex(s)
      return i >= 0 ? 'R0' + (i + 1) : ''
    },
  }
}
function drawFlat(c, w, h, p, cursor) {
  const xp = (t) => 24 + t * (w - 48),
    yp = (z) => h - 28 - (z / (Math.max(p.peak.z, p.start, p.end, 1) * 1.23)) * (h - 74)
  c.beginPath()
  c.moveTo(18, h)
  for (const v of p.path) c.lineTo(xp(v.t), yp(v.z))
  c.lineTo(w - 24, h)
  c.closePath()
  c.fillStyle = '#436e57'
  c.fill()
  lines(
    c,
    [
      [xp(0), yp(p.start)],
      [xp(1), yp(p.end)],
    ],
    '#ffdf8c',
    3,
    '#984222',
  )
  for (const { entry, exit } of p.blockedRuns) {
    lines(c, [[xp(entry.t), yp(entry.line)], [xp(exit.t), yp(exit.line)]], '#ff603b', 4)
  }
  if (p.first) drawPin(c, [xp(p.first.t), yp(p.first.line)], w, h, '', '#ff603b', true)
  drawPin(c, [xp(0), yp(p.start)], w, h, 'A', '#007665')
  drawPin(c, [xp(1), yp(p.end)], w, h, 'B', '#bd5525')
  if (cursor != null) drawPin(c, [xp(cursor), yp(p.read(cursor).z)], w, h, '', '#e6733a', true)
}

// A separate, invented hill lets pupils practise without changing their study or seeing its answer.
function installGuide(stats) {
  const side = document.createElement('div')
  side.className = 'ridgeSide'
  stats.before(side)
  side.append(stats)
  const guide = document.createElement('section')
  guide.className = 'profileGuide panel'
  guide.setAttribute('aria-label', '剖面圖解教學')
  side.append(guide)
  $('.mapTitle .arrows').insertAdjacentHTML('afterbegin',
    btn('showProfileGuide', '圖解教學', 'BookOpen', 'guideLink', '', 'aria-haspopup="dialog"'))
  function lessonIn(host, dialog) {
    const steps = [
      ['沿線切開山地', '從上面看，黃線穿過一圈圈等高線。沿黃線切開山地，下圖就是側面看到的山形。', '連起兩端的視線'],
      ['比較山形和視線', '虛線連接 A 和 B 的眼睛。山坡高於視線，紅色的一段穿過山坡，所以看不見 B。', '試試升高 B'],
      ['山形不變，視線升高', '把 B 升高，視線就越過了這座山。換你試試，看看山形是否高於虛線。', dialog ? '開始練習' : '再看一次'],
    ]
    let index = 0
    host.innerHTML = `<div class="guideHead"><b>剖面怎樣看？</b><span>示例 <strong></strong></span></div>
      <div class="guideBody" aria-live="polite" aria-atomic="true"></div>
      <div class="guideControls">${btn('guideBack', '上一步', 'ChevronLeft', 'only')}${btn('guideNext', '下一步', 'ArrowRight', 'pale')}</div>`
    const next = $('[data-w=guideNext]', host)
    const back = $('[data-w=guideBack]', host)
    const show = () => {
      const [title, text, action] = steps[index]
      $('.guideHead strong', host).textContent = (index + 1) + ' / 3'
      $('.guideBody', host).innerHTML = hillDiagram(index) + '<h3>' + title + '</h3><p>' + text + '</p>'
      back.disabled = index === 0
      next.setAttribute('aria-label', action)
      $('span', next).textContent = action
    }
    next.onclick = () => {
      if (index === 2 && dialog) return dialog.close()
      index = (index + 1) % steps.length
      show()
    }
    back.onclick = () => {
      index = Math.max(0, index - 1)
      show()
      if (back.disabled) next.focus({preventScroll:true})
    }
    show()
  }
  lessonIn(guide)
  on({ showProfileGuide: () => {
    const d = panel('圖解教學', '<div class="guideLesson"></div>', 'ridgeTutorial')
    lessonIn($('.guideLesson', d), d)
  } })
}
function hillDiagram(step) {
  const plan = step === 0
  const raised = step === 2
  const y = raised ? 13 : 88
  const pin = (x,y,tag,fill) => `<circle cx="${x}" cy="${y}" r="10" fill="${fill}" stroke="white" stroke-width="1.5"/>
    <text x="${x}" y="${y+4}" fill="white" text-anchor="middle" font-weight="700">${tag}</text>`
  const ends = y0 => pin(22,y0,'A','#047a69') + pin(274,y0,'B','#bb501a')
  return `<svg viewBox="0 0 296 128" role="img" aria-label="${['同一座山的俯視圖和剖面圖','山坡擋住視線','升高 B 後，視線越過山頂'][step]}">
    <g stroke="#d6e5e2" fill="none" stroke-dasharray="3 4">
      <path d="M22 15V117 M85 15V117 M148 15V117 M211 15V117 M274 15V117 M22 88H274 M22 52H274"/>
    </g>
    ${plan ? `<g stroke="#4e9984" fill="#c9e8d9">
      <ellipse cx="148" cy="30" rx="94" ry="23"/><ellipse cx="148" cy="30" rx="64" ry="16" fill="#99d3b8"/>
      <ellipse cx="148" cy="30" rx="34" ry="9" fill="#65b79c"/></g>
      <path stroke="#234846" stroke-width="4" d="M22 30H274"/><path stroke="#ffdc79" stroke-width="2" d="M22 30H274"/>
      <path stroke="#588378" stroke-dasharray="3 3" d="M54 30V108 M148 30V68 M242 30V108"/>
      ${ends(30)}` : ''}
    <g transform="${plan?'translate(0 17) scale(1 .88)':''}">
      <path d="M22 103 L54 103 L84 93 L114 75 L148 57 L182 75 L212 93 L242 103 L274 103 V117 H22Z" fill="#a4dac4"/>
      <path d="M22 103 L54 103 L84 93 L114 75 L148 57 L182 75 L212 93 L242 103 L274 103" fill="none" stroke="#006151" stroke-width="2.5"/>
    </g>
    ${plan ? '<text x="25" y="96" fill="#376765">側面</text>' :
      `<path d="M22 103V88 M274 103V${y}" stroke="#5d7d83" stroke-width="2"/>
      ${raised ? '<path d="M22 88H274" stroke="#698594" stroke-dasharray="3 4"/>' : ''}
      <path d="M22 88L274 ${y}" stroke="#163f66" stroke-width="2.3" stroke-dasharray="6 4"/>
      ${raised ? '' : '<path d="M92 88H204" stroke="#c54416" stroke-width="4"/>'}
      ${pin(22,88,'A','#047a69')}${pin(274,y,'B','#bb501a')}
      <text x="83" y="${raised ? 33 : 48}" text-anchor="middle" font-weight="700" fill="${raised ? '#006151':'#a63a15'}">${raised ? '看得見' : '視線受阻'}</text>`}
  </svg>`
}
