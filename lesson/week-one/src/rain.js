import { $, $$, on, btn, icon, clamp, tell, esc, reduced, dl } from './dom.js'
import { slide } from './graphics.js'
import { terrainView } from './river-camera.js'
import { drainLab } from './drain-lab.js'
import { biggest, inflow } from './reach.js'
import { stepLabel } from './catchment.js'
import { assignmentCode, questionCode } from '../../watershed/src/practice.js'
import { labText } from '../../text.js'
import { credit, COLS } from '../../watershed/src/elevation.js'
import { relation, metric, areaText } from '../../watershed/src/water.js'
import { svg } from '../../watershed/src/ui.js'
export function extend(bundle) {
  const api = bundle.flightDeck()
  if (!api) return
  const { m, s } = api,
    base = $('.terrain'),
    mast = $('.mapHead'),
    view = $('.mode')
  const host = document.createElement('div')
  host.className = 'rainFrame'
  host.innerHTML = `<canvas class="dropField" aria-hidden="true"></canvas><canvas class="dropLabels" tabindex="0" aria-label="立體地形。拖動轉向，拖雨滴或按方向鍵移動雨滴，加減鍵縮放，Home 回到全景。"></canvas>`
  mast.before(host)
  view.insertAdjacentHTML('afterbegin', btn('dropMode', '沙盤', 'Layers3', 'ghost'))
  const tools = document.createElement('div')
  tools.className = 'rainTools'
  tools.innerHTML = `<div class="floatRange">${btn('rainBack', '回到全景', 'LocateFixed', 'only ghost') + btn('rainPlus', '放大', 'Plus', 'only ghost') + btn('rainLess', '縮小', 'Minus', 'only ghost')}</div><div class="dropProgram"><div class="stepPair" hidden></div>
 <div class="startDrop">${btn('fly', '跟隨 B', 'Navigation', 'dropPrimary') + btn('nine', '一格之差', 'Grid3X3', 'glass')}<span class="rUndo">${btn('undoRiver', '復原', 'Undo2', 'only glass')}</span></div>
 <div class="runningDrop" hidden>${btn('flightRun', '暫停', 'Pause', 'only ghost')}<div><div class="flightValue"></div><input id="flightMeter" type="range" min="0" max="1000" step="1" aria-label="沿模擬水路移動"></div>${btn('flightEnd', '回到沙盤', 'X', 'only ghost')}</div></div>`
  base.append(tools)
  const gl = $('.dropField'),
    overlay = $('.dropLabels'),
    meter = $('#flightMeter'),
    pairBar = $('.stepPair')
  const chooser = $('[data-w=dropMode]')
  const basinBar = document.createElement('div')
  basinBar.className = 'basinBar'
  basinBar.hidden = true
  basinBar.innerHTML = `<div class="reachKey" aria-live="polite"></div><div>${btn('priorGate', '上一格', 'ChevronLeft', 'only glass') + btn('jumpGate', '最大增幅', 'Waypoints', 'dropPrimary') + btn('nextGate', '下一格', 'ChevronRight', 'only glass')}</div>`
  $('.dropProgram').append(basinBar)
  let reach = null,
    peak = -1
  const inBasin = () => s.tab === 'basin' && !s.task && !s.whole
  function setupGate() {
    const leg = s.p.legs[s.active],
      tree = s.gauge.tree
    reach = inflow(m, leg, tree, s.index)
    peak = biggest(leg, tree)
    const many = (n) => n.toLocaleString('en')
    const at = $('.result .direct')
    if (at) {
      const remark = active
        ? reach.prior
          ? '青色和金色區域的水都會流經 P。金色代表往下游移動一格後新增的部分。' +
            (reach.change > 1 ? '金線代表新增支流中集水面積最大的一條。' : '')
          : 'P 位於起點。青色代表流經 P 的水所來自的集水區。'
        : '着色區域的水路都會經過 P。細線代表支流。'
      at.innerHTML = icon('Waves', 16) + ' <span>' + remark + '</span>'
    }
    const k = $('.reachKey', basinBar)
    k.innerHTML = reach.prior
      ? `<b>${many(reach.prior.size)}</b><span>＋</span><strong>${many(reach.change)}</strong><span>＝</span>${many(reach.current.size)} 格`
      : `<b>起點　${many(reach.current.size)} 格</b>`
    for (const b of $$('[data-w=jumpGate],[data-w=flatJump]')) {
      const t =
        peak < 0
          ? '沒有額外支流'
          : s.index === peak
            ? '退一格比較'
            : s.index === peak - 1
              ? '前進一格'
              : '查看最大增幅'
      $('span', b).textContent = t
      b.setAttribute('aria-label', t)
      b.disabled = peak < 0
    }
    $('[data-w=priorGate]', basinBar).disabled = !s.index
    $('[data-w=nextGate]', basinBar).disabled = s.index === leg.cells.length - 1
  }
  let available = true,
    show = true,
    active = false,
    go = false,
    yaw = -12,
    pitch = 43,
    zoom = 1,
    run = null,
    drag = null,
    other = null,
    showAlt = true
  let frame = 0,
    prior = '',
    then = 0,
    raf = 0,
    flying = 0,
    anchor = -1,
    site = null
  let camera
  try {
    camera = terrainView(m, s, gl, overlay, (ok) => {
      available = ok
      sync()
    })
  } catch {
    available = false
  }
  if (!camera) available = false
  function defaultView() {
    yaw = -12
    pitch = 43
    zoom = 1
    go = false
    run = null
    drag = null
    flying = 0
  }
  const compareOK = () => s.tab === 'flow' && !s.task && s.track.ids.length >= 2
  function sync() {
    const code = assignmentCode(s)
    // The local plan follows the active map and observation point.
    base.dataset.exercise = code || 'RAIN-OBSERVE-' + questionCode(s.p, 'AB'[s.active])
    base.dataset.observation = code.startsWith('M') && s.answer
      ? '兩滴雨相距約 ' + metric(s.p.startGap) + '。' + relation(s.p) + '。'
      : ''
    const should =
      available && (inBasin() || (s.tab === 'flow' && (!s.task || (s.task === 'meet' && !!s.answer))))
    const previous = active
    active = !!(show && should && !s.plan)
    const key = [s.p.a, s.p.b, s.active, s.task, s.answer ? 1 : 0, s.tab].join('|')
    if (!active || key !== prior) {
      go = false
      run = null
      flying = 0
      drag = null
      if (
        other &&
        (!compareOK() || anchor !== s.p.a || !other.some((x) => x.i === s.p.b && s.track.ids[x.k] === s.p.b))
      )
        other = null
      if (site !== s.site) {
        site = s.site
        yaw = -12
        pitch = 43
        zoom = 1
      }
    }
    if (s.task || s.tab !== 'flow') other = null
    prior = key
    chooser.hidden = !should
    chooser.setAttribute('aria-pressed', String(active))
    $('[data-act=three]', view).setAttribute('aria-pressed', String(!active && !s.plan))
    host.hidden = tools.hidden = !active
    $('.front').tabIndex = active ? -1 : 0
    base.classList.toggle('flyingRain', active)
    const isGate = active && inBasin()
    basinBar.hidden = !isGate
    const step = $('#flatJumpBar')
    if (step) step.hidden = active || !inBasin()
    if (inBasin()) setupGate()
    else reach = null
    overlay.setAttribute('aria-label', labText(isGate ? 'labGaugeKeys' : s.task ? 'labPanKeys' : 'labDropKeys'))
    const q = s.tab === 'flow' ? $('.result .direct') : null
    if (q && active)
      q.innerHTML = icon('Hand', 15) + ' <span>拖動沙盤可轉向。點選山坡移動 ' + 'AB'[s.active] + '，或者拖動雨滴。</span>'
    if (q && active && other) q.innerHTML = '<span class="keyOther"></span> 紫色虛線代表另一次 B 的水路。'
    if (q && !active && !s.task)
      q.innerHTML = icon('Hand', 15) + ' <span>點選地圖移動 ' + 'AB'[s.active] + '，或者直接拖動雨滴。</span>'
    $('.rUndo').hidden = s.task || $('[data-act=undo]').hidden
    $('[data-w=nine]').hidden = !compareOK()
    const fly = $('[data-w=fly]')
    fly.hidden = s.p.legs[s.active].len < 15
    const who = '跟隨 ' + 'AB'[s.active] + ' 飛'
    $('span', fly).textContent = who
    fly.setAttribute('aria-label', who)
    base.dataset.follow = run === null ? '' : 'yes'
    $('.runningDrop').hidden = run === null
    $('.startDrop').hidden = run !== null || isGate
    $('.floatRange').hidden = run !== null
    $('.stepPair').hidden = !other || run !== null
    if (other)
      pairBar.innerHTML =
        other
          .map((r, i) =>
            btn(
              'adoptRun',
              '甲乙'[i] + ' · ' + stepLabel(r.offset, s.track.axis),
              '',
              'ghost',
              i,
              'aria-pressed="' + (r.i === s.p.b) + '"',
            ),
          )
          .join('') + btn('cancelCompare', '關閉對照', 'X', 'only ghost')
    if (run !== null) syncPlay()
    const spare = $('#rainFlatVote')
    if (spare) spare.hidden = active || !compareOK()
    if (!active && previous) api.resume()
    repaint()
  }
  function syncPlay() {
    const b = $('[data-w=flightRun]'),
      text = go ? '暫停' : run === 1 ? '重播' : '繼續'
    b.setAttribute('aria-label', text)
    b.title = text
    b.innerHTML = icon(go ? 'Pause' : run === 1 ? 'RotateCcw' : 'Play', 20)
  }
  function repaint() {
    if (active && !raf) raf = requestAnimationFrame(frameLoop)
  }
  function frameLoop(now) {
    raf = 0
    if (!base.isConnected || !active || document.hidden || $('dialog[open]')) return
    if (go || api.animating()) repaint()
    const step = go ? 30 : 60
    if (!go && now - then < step && raf && !drag) return
    then = now
    if (go && run !== null) {
      const dt = flying ? Math.min(110, now - flying) : 0
      flying = now
      run = clamp(run + dt / 10000, 0, 1)
      if (run === 1) {
        go = false
        syncPlay()
      }
    }
    draw(now)
  }
  function draw(now) {
    const seconds = api.animating() && run === null ? now / 1000 : 0
    if (run !== null) {
      const route = s.p.legs[s.active]
      const v = metric(route.len * run)
      $('.flightValue').textContent = 'AB'[s.active] + '　' + v + ' / ' + metric(route.len) + '　·　地形模擬'
      meter.value = Math.round(run * 1000)
    }
    camera.draw({
      yaw,
      pitch,
      zoom,
      run,
      other,
      showAlt,
      seconds,
      reach,
      drag: drag?.slip && drag.handle >= 0 ? [drag.px, drag.py, drag.handle] : null,
    })
  }
  const missing = () => tell('這一點位於水面或模型範圍外。請選陸地。')
  function openLab() {
    if (!compareOK()) return
    drainLab(m, s, (pair) => {
      defaultView()
      show = available
      if (available) api.mode(false)
      api.slide(pair[0].k)
      if (s.active !== 1) api.select(1)
      other = pair
      anchor = s.p.a
      sync()
      if (!available)
        tell(
          '已移到甲。用剖面箭嘴向' +
            (s.track.axis === 'ns' ? '南北' : '西東')[+(pair[1].offset > pair[0].offset)] +
            '移動一格，查看乙的水路。',
        )
    })
  }
  function jump() {
    if (peak > 0 && reach) api.gauge(s.index === peak ? peak - 1 : peak)
  }
  function cameraZoom(k) {
    zoom = clamp(zoom * k, 0.78, 2.1)
    repaint()
  }
  function toggle() {
    if (run === 1) run = 0
    go = !go
    flying = 0
    syncPlay()
    repaint()
  }
  meter.oninput = () => {
    go = false
    run = +meter.value / 1000
    syncPlay()
    repaint()
  }
  const clear = () => {
    run = null
    go = false
    sync()
  }
  const finishFlight = () => {
    clear()
    $('[data-w=fly]', tools)?.focus({ preventScroll: true })
  }
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented || run == null || !active ||
        !base.isConnected || $('dialog[open]') || document.querySelector('dd365-desk')?.shadowRoot?.querySelector('dialog[open]')) return
    e.preventDefault()
    finishFlight()
  })
  const actExport = async (b) => {
    if (!active || (s.task && !s.answer)) return
    draw(performance.now())
    const title =
      s.site.name +
      '　' +
      (reach
        ? '觀察點 P · ' + areaText(reach.current.area)
        : run === null
          ? '兩滴雨的水路'
          : '跟隨 ' + 'AB'[s.active] + ' · ' + metric(s.p.legs[s.active].len * run))
    const caption = reach
      ? reach.prior
        ? '青色 ' +
          reach.prior.size +
          ' 格 ＋ 金色新增 ' +
          reach.change +
          ' 格 ＝ ' +
          reach.current.size +
          ' 格。'
        : 'P 位於起點，集水區共 ' + reach.current.size + ' 格。'
      : '起點相距 ' +
        metric(s.p.startGap) +
        '　·　' +
        relation(s.p) +
        (other && run === null ? '　·　紫色虛線代表另一次 B 的水路。' : '')
    const result = await slide([gl, overlay], {
      title,
      caption,
      credit,
      note: '15 米地形模擬，水路只供教學。',
      background: run === null ? '#123342' : '#d5e8e7',
      tag: '香港地形實驗室　/　水流模型',
    })
    dl('香港地形實驗室-水路-' + s.site.name + '.png', result)
    b.closest('dialog')?.close()
  }
  on({
    dropMode: () => {
      show = true
      api.mode(false)
      sync()
    },
    nine: openLab,
    flatNine: openLab,
    flatJump: () => jump(),
    priorGate: () => api.gauge(s.index - 1),
    nextGate: () => api.gauge(s.index + 1),
    jumpGate: jump,
    rainPlus: () => cameraZoom(1.16),
    rainLess: () => cameraZoom(1 / 1.16),
    rainBack: () => {
      defaultView()
      sync()
    },
    undoRiver: () => api.undo(),
    fly: () => {
      if (!active) return
      run = 0
      go = true
      flying = 0
      sync()
    },
    flightRun: toggle,
    flightEnd: finishFlight,
    rainPNG: (_, b) => actExport(b),
    adoptRun: (k) => {
      if (other) {
        api.slide(other[+k].k)
        sync()
      }
    },
    cancelCompare: () => {
      other = null
      sync()
    },
  })
  function fallback() {
    const foot = $('.panelFoot')
    if (!$('#rainFlatVote')) {
      const b = document.createElement('div')
      b.id = 'rainFlatVote'
      b.innerHTML = btn('flatNine', '一格之差', 'Grid3X3', 'pale')
      const link = document.createElement('div')
      link.id = 'flatJumpBar'
      link.hidden = true
      link.innerHTML = btn('flatJump', '查看最大增幅', 'Waypoints', 'pale')
      foot.before(b, link)
    }
  }
  fallback()
  document.addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act
    if (act === 'plan' || act === 'three') {
      show = false
      sync()
    }
    if (act === 'motion') repaint()
    if (act === 'restart') {
      defaultView()
      other = null
      show = available
      sync()
    }
    if (act === 'outputs' && active) {
      go = false
      if (run !== null) syncPlay()
      queueMicrotask(() => {
        const box = $('dialog[open] .outmenu')
        if (box && active)
          box.insertAdjacentHTML(
            'afterbegin',
            `<button class="menuItem" data-w="rainPNG">${svg('Image', 22)}<span>目前沙盤圖片<small>保留角度及水路 · PNG</small></span>${svg('ChevronRight', 16)}</button>`,
          )
      })
    }
  })
  const pt = (e) => {
    const r = overlay.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top]
  }
  overlay.onpointerdown = (e) => {
    if (!e.isPrimary || run !== null) return
    const [px, py] = pt(e)
    drag = { x: px, y: py, px, py, yaw, pitch, handle: s.task ? -1 : camera.handle(px, py), slip: false }
    overlay.setPointerCapture(e.pointerId)
  }
  overlay.onpointermove = (e) => {
    if (!e.isPrimary || !drag) return
    const [x, y] = pt(e),
      dx = x - drag.x,
      dy = y - drag.y
    if (!drag.slip && Math.hypot(dx, dy) < 6) return
    drag.slip = true
    drag.px = x
    drag.py = y
    if (drag.handle < 0) {
      yaw = drag.yaw - (190 * dx) / overlay.clientWidth
      pitch = clamp(drag.pitch + (100 * dy) / overlay.clientHeight, 20, 84)
    }
    repaint()
  }
  overlay.onpointerup = (e) => {
    if (!drag || !e.isPrimary) return
    const { handle, slip } = drag
    drag = null
    if (s.task || (slip && handle < 0)) return
    if (reach) {
      if (!slip && handle === 0) return
      const j = camera.nearest(...pt(e))
      if (j >= 0) api.gauge(j)
      else tell('請點選青色水路或下游的虛線，沿水路移動 P。')
      return
    }
    if (!slip && handle >= 0) {
      api.select(handle)
      return
    }
    const i = camera.hit(...pt(e))
    if (i >= 0) api.move(i, handle >= 0 ? handle : s.active, false)
    else missing()
    repaint()
  }
  overlay.onpointercancel = overlay.onlostpointercapture = () => {
    drag = null
    repaint()
  }
  overlay.onkeydown = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (run !== null) {
      if (e.key === ' ') {
        e.preventDefault()
        toggle()
      }
      return
    }
    if (e.key === 'Home') {
      defaultView()
      repaint()
      return
    }
    if (['+', '-', '='].includes(e.key)) {
      e.preventDefault()
      cameraZoom(e.key === '-' ? 0.85 : 1.18)
      return
    }
    if (!e.key.startsWith('Arrow')) return
    e.preventDefault()
    const dx = (e.key === 'ArrowRight') - (e.key === 'ArrowLeft'),
      dy = (e.key === 'ArrowDown') - (e.key === 'ArrowUp')
    if (reach && !e.shiftKey) {
      api.gauge(s.index + (dx || -dy))
      return
    }
    if (e.shiftKey || s.task) {
      yaw += dx * 9
      pitch = clamp(pitch + dy * 6, 20, 84)
      repaint()
    } else api.move(s.p.legs[s.active].start + dx + COLS * dy, s.active, false)
  }
  new ResizeObserver(repaint).observe(base)
  new MutationObserver(() => {
    if (!$('dialog[open]')) repaint()
  }).observe(document.body, { childList: true })
  document.addEventListener('visibilitychange', () => {
    flying = 0
    repaint()
  })
  api.changed = sync
  sync()
  return {
    leave: clear,
  }
}
