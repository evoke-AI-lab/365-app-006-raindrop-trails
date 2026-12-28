import { load } from './data.js'
import { $, svg, actions, say } from './ui.js'
import { skeleton, flowPanel, basinPanel, classroom, plot } from './shell.js'
import { stage } from './stage.js'
import { laboratory } from './lab.js'
import { help, details, sources, places, challenge } from './dialogs.js'
import { sites, newSite, reservoirs } from './places.js'
import { readCode, canDraw, hasAttempt, reasonLimit } from './practice.js'
import { gaugeTargets, reasonCount, smallCatchment } from './advice.js'
import { downloadReceipt } from '../../first-five/src/download-receipt.js'
import { labText } from '../../text.js'
import { dry, metric, nearestSample, relation } from './water.js'
import { COLS } from './elevation.js'
import { outputActions } from './outputs.js'
import { project } from './project.js'

let rainDeck
export const flightDeck = () => rainDeck
export function main(shared, prepared) {
  const m = prepared ?? load(shared),
    lab = laboratory(m),
    { s } = lab
  skeleton()
  const work = $('#work')
  // The map attempt is independent of the written response and the ridge file.
  // A download click alone does not mean that the user kept the PNG.
  const receipt = downloadReceipt('rain')
  let confirmed = false, reported = false
  const pending = () => hasAttempt(s) && !confirmed
  function reportWork() {
    if (!hasAttempt(s)) confirmed = false
    if (reported !== pending()) receipt.change((reported = pending()))
  }
  function offeredSnapshot() {
    if (!pending() || !s.answer) return
    receipt.request(() => {
      confirmed = true
      reportWork()
    })
  }
  const allowReset = () => !pending() || confirm(labText('labLeave'))
  window.addEventListener('beforeunload', (event) => {
    if (!pending()) return
    event.preventDefault()
    event.returnValue = true
  })
  const action = (name) => $('[data-act="' + name + '"]')
  const on = (key, v) => action(key).setAttribute('aria-pressed', String(v))
  let saved,
    penFrame = 0,
    atlas
  function refresh({ home = false, slider = false, onlyPanel = false, inside = false } = {}) {
    reportWork()
    // A previous print preview can include the teacher answer key.
    if ($('#paper').childElementCount) $('#paper').replaceChildren()
    const draw = s.task === 'draw',
      task = !!s.task,
      basin = s.tab === 'basin'
    if (home && window.scrollY > 0 && innerWidth <= 930) window.scrollTo({ top: 0, behavior: 'instant' })
    const el = document.activeElement
    const owns = el && work.contains(el)
    const html = task ? classroom(m, s) : basin ? basinPanel(m, s) : flowPanel(m, s)
    if (slider && !task && $('#work .slideChart')) {
      // Retain native range focus and pointer capture on iPhone.
      const temp = document.createElement('div')
      temp.innerHTML = html
      $('.result', work).replaceWith($('.result', temp))
      for (const name of ['.experiment > .bar:first-child', '.ticklabels', '.prompt', '.sub']) {
        const a = $(name, work),
          b = $(name, temp)
        if (a && b) a.replaceWith(b)
      }
      for (const k of ['prev', 'next']) {
        const b = $('[data-act="' + k + '"]', temp)
        if (b) action(k).disabled = b.disabled
      }
      const r = $('input[type=range]', work),
        nr = $('input[type=range]', temp)
      if (!inside) r.value = nr.value
      r.setAttribute('aria-valuetext', nr.getAttribute('aria-valuetext'))
    } else {
      work.innerHTML = html
      if (owns && el.dataset?.act) {
        const sel =
          '[data-act="' +
          el.dataset.act +
          '"]' +
          (el.dataset.index ? '[data-index="' + el.dataset.index + '"]' : '')
        $(sel, work)?.focus({ preventScroll: true })
      }
    }
    if (task && s.answer && !slider && work.contains(el) === false && el?.dataset?.act === 'grade')
      action('again')?.focus({ preventScroll: true })
    $('#lab').classList.toggle('quiz', task)
    $('#lab').classList.toggle('basin', basin)
    $('.tabs').hidden = task
    $('.panelFoot').hidden = task
    $('#region').textContent = s.site.region
    $('#site').textContent = s.site.name
    action('places').disabled = task
    action('places').setAttribute('aria-description', task ? '題目地點' : '選擇地點或搜尋全港')
    on('journey', !basin)
    on('catchment', basin)
    on('three', !s.plan)
    on('plan', s.plan)
    $('.mode').hidden = draw
    $('#dock').hidden = draw || (task && !s.answer)
    action('undo').hidden = task || basin || !lab.history.length
    action('play').hidden = !!s.whole
    action('moveMode').hidden = s.plan || !!s.task
    $('#dock').hidden = draw || (task && !s.answer) || (!!s.whole && s.plan)
    on('moveMode', s.pan)
    const front = $('.front')
    const mapKeys = draw && !s.answer && !s.pan ? 'labSketchKeys' : task ? 'labPanKeys' : basin ? 'labGaugeKeys' : 'labDropKeys'
    front.setAttribute('aria-label', labText(mapKeys))
    front.classList.toggle('inking', draw && !s.answer && !s.pan)
    const summary =
      task && !s.answer
        ? draw
          ? '觀察點 P，等高線練習。'
          : '兩滴雨隱藏水路。'
        : s.p.legs
            .map((path, k) => 'AB'[k] + ' 到' + path.out.name + '，水路' + metric(path.len))
            .join('。') +
          '。' +
          relation(s.p)
    $('#sceneSummary').textContent = summary
    plot(m, s)
    if (!onlyPanel) atlas.update({ home })
    rainDeck?.changed?.()
  }
  function view({ off, playing, quick }) {
    const play = action('play')
    const label = playing ? '停止' : '重播'
    if (play.getAttribute('aria-label') !== label) {
      play.innerHTML = svg(playing ? 'Pause' : 'Play') + '<span>' + label + '</span>'
      play.setAttribute('aria-label', label)
    }
    $('#refocus').hidden = quick || !off || (s.task && !s.answer)
  }
  function select(k) {
    if (!s.task) {
      const before = s.whole
      lab.select(k)
      refresh({ home: s.whole !== before })
    }
  }
  function move(i, k, drag) {
    if (s.task || s.tab !== 'flow') return
    if (!dry(m, i)) {
      if (!drag) say('這裏是水面或資料邊緣。請點選山坡。')
      return
    }
    if (i === s.p.legs[1 - k].start) {
      if (!drag) say('兩滴雨要分開至少一格。')
      return
    }
    if (i === s.p.legs[k].start) return
    if (drag && !saved) saved = lab.info()
    if (lab.move(i, k, { save: !drag })) refresh()
  }
  function dragEnd(cancel) {
    if (!saved) return
    if (cancel) lab.restore(saved)
    else if (saved.a !== s.p.a || saved.b !== s.p.b) lab.remember(saved)
    saved = null
    refresh()
  }
  function gauge(j, inside = false) {
    if (s.task || s.tab !== 'basin') return
    if (s.index === j && !inside) return
    lab.gauge(j)
    refresh({ slider: true, inside })
  }
  function jumpTo(key) {
    const target = gaugeTargets(s)[key]
    if (target == null) return
    gauge(target)
    // The jump button has been replaced. Leave keyboard users at P so the
    // next arrow key moves one cell along the watercourse.
    $('#probe')?.focus({ preventScroll: true })
  }
  function slide(j, inside = false) {
    if (s.task || s.tab !== 'flow' || j < 0 || j >= s.track.ids.length) return
    lab.slide(j)
    refresh({ slider: true, inside })
  }
  function inkStatus() {
    reportWork()
    const ok = s.poly.length >= 3 && canDraw(s.gauge)
    action('grade').disabled = !ok
    action('undoInk').disabled = !s.pens.length
    action('clearInk').disabled = !s.poly.length
    if (!penFrame)
      penFrame = requestAnimationFrame(() => {
        penFrame = 0
        atlas.update({ overlay: true })
      })
  }
  function openSite(site) {
    if (!site) {
      say('附近找不到兩個陸地方格，請選擇另一個地名。')
      return
    }
    lab.open(site)
    refresh({ home: true })
  }
  // After leaving an example, reloading should resume independent exploration.
  function dropHash() {
    if (!location.hash || !['https:', 'http:'].includes(location.protocol)) return
    try {
      history.replaceState(null, '', location.href.split('#')[0])
    } catch {}
  }
  function startCode(data, linked = false) {
    if (!linked && !allowReset()) return
    if (!linked) dropHash()
    const small = lab.code(data) === false
    refresh({ home: true })
    if (small) say(labText('labExplore') + smallCatchment(s), 7000)
  }
  function ask(t) {
    if (t === 'draw' && !canDraw(s.gauge)) {
      say(smallCatchment(s), 6500)
      return false
    }
    if (!allowReset()) return false
    if (t !== s.task) dropHash()
    if (s.task) lab.back()
    lab.ask(t)
    refresh({ home: true })
    if (t === 'draw') inkStatus()
    const next = t === 'draw' ? $('.front') : action('yes')
    next?.focus({ preventScroll: true })
    return true
  }
  atlas = stage(m, $('.terrain'), () => lab.display(), {
    view,
    select,
    move,
    dragEnd,
    gauge,
    stepGauge(delta) {
      gauge(s.index + delta)
    },
    probeCell(i) {
      if (lab.tryDrop(null, i)) refresh()
      else say(labText('labTryCell'))
    },
    nudge(dx, dy) {
      move(s.p.legs[s.active].start + dx + COLS * dy, s.active, false)
    },
    ink(p, begin) {
      if (!lab.addInk(p, begin)) {
        say('已達畫線上限，可以撤銷上一筆再畫。')
        return
      }
      inkStatus()
    },
    inkEnd(cancel) {
      if (cancel) lab.undoInk()
      inkStatus()
    },
    undoInk() {
      lab.undoInk()
      inkStatus()
    },
  })
  // The landscape breakpoint moves this chart from below the map to its
  // right. Wait for the grid to settle before sizing the canvas backing store.
  let plotFrame = 0
  new ResizeObserver(() => {
    if (plotFrame || !work.isConnected) return
    plotFrame = requestAnimationFrame(() => {
      plotFrame = 0
      if (work.isConnected) plot(m, s)
    })
  }).observe(work)
  work.addEventListener('input', (e) => {
    const r = e.target
    if (r.id === 'steps') slide(+r.value, true)
    if (r.id === 'probe') gauge(nearestSample(s.p.legs[s.active], +r.value), true)
    if (r.id === 'reason') {
      s.reason = r.value
      const counter = $('#reasonCount')
      counter.textContent = reasonCount(s.reason)
      counter.classList.toggle('limit', s.reason.length >= reasonLimit)
      reportWork()
    }
  })
  work.addEventListener('change', (e) => {
    if (e.target.id === 'probe') e.target.value = Math.round(s.p.legs[s.active].ds[s.index])
  })
  work.addEventListener('keydown', (e) => {
    if (e.target.id !== 'probe' || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key))
      return
    e.preventDefault()
    gauge(s.index + (['ArrowLeft', 'ArrowDown'].includes(e.key) ? -1 : 1))
  })
  const close = (b) => b.closest('dialog')?.close()
  const mode = (v) => {
    if (s.plan === v || s.task === 'draw') return
    s.plan = v
    s.pan = false
    refresh({ home: true })
  }
  const undo = () => {
    if (!s.task && lab.history.length) {
      lab.undo()
      refresh()
    }
  }
  actions({
    places: () => places(m, s),
    lakeSite: (b) => {
      close(b)
      openSite(reservoirs[+b.dataset.index])
    },
    lakeMode: () => {
      lab.lakeMode()
      refresh({ home: true })
    },
    site: (b) => {
      close(b)
      openSite(sites[+b.dataset.index])
    },
    local: (b) => {
      const site = newSite(m, m.list[+b.dataset.index])
      if (!site) {
        const el = $('#matches')
        $('[role=alert]', el)?.remove()
        el.insertAdjacentHTML('afterbegin', '<p role="alert">附近沒有足夠的陸地放置兩滴雨。</p>')
        return
      }
      close(b)
      openSite(site)
    },
    help,
    motion: (b) => {
      close(b)
      atlas.toggleMotion()
      say(atlas.motion ? '流動光點已開啟' : '流動光點已暫停')
    },
    data: (b) => {
      close(b)
      sources()
    },
    details: () => details(m, s),
    challenge: () => challenge(s),
    board: (b) => {
      const t = b.dataset.lessonType
      close(b)
      project(m, s, t, ask)
    },
    begin: (b) => {
      close(b)
      ask(b.dataset.lessonType)
    },
    plan: () => mode(true),
    three: () => mode(false),
    home: () => atlas.reset(),
    closer: () => atlas.zoom(0.75),
    further: () => atlas.zoom(1.33),
    moveMode: () => {
      s.pan = !s.pan
      on('moveMode', s.pan)
      say(s.pan ? '拖動平移地圖' : '拖動轉向')
    },
    journey: () => {
      const home = !!s.whole
      lab.tab('flow')
      refresh({ home })
    },
    catchment: () => {
      if (s.tab === 'basin') return
      lab.tab('basin')
      refresh()
    },
    choose: (b) => select(+b.dataset.index),
    prev: () => slide(s.step - 1),
    next: () => slide(s.step + 1),
    axis: () => {
      lab.track(s.track.axis === 'ns' ? 'ew' : 'ns')
      refresh()
    },
    junction: () => jumpTo('junction'),
    end: () => jumpTo('end'),
    play: () => atlas.replay(),
    undo,
    restart: () => openSite(s.site),
    drawTask: () => ask('draw'),
    pencil: () => {
      s.pan = false
      refresh()
    },
    pan: () => {
      s.pan = true
      refresh()
    },
    yes: () => {
      s.guess = 'yes'
      refresh({ onlyPanel: true })
    },
    no: () => {
      s.guess = 'no'
      refresh({ onlyPanel: true })
    },
    undoInk: () => {
      lab.undoInk()
      inkStatus()
    },
    clearInk: () => {
      s.poly = []
      s.pens = []
      inkStatus()
    },
    grade: () => {
      if (lab.grade()) {
        refresh({ home: true })
        if (s.task === 'meet') atlas.replay()
      } else say('先在圖上圈出一片陸地，再按「比對集水區」。')
    },
    miss: () => {
      lab.tryDrop('miss')
      refresh({ home: true })
    },
    extra: () => {
      lab.tryDrop('extra')
      refresh({ home: true })
    },
    again: () => ask(s.task),
    back: () => {
      if (!allowReset()) return
      dropHash()
      lab.back()
      refresh({ home: true })
    },
    ...outputActions(m, lab, () => atlas.view, offeredSnapshot),
  })
  document.addEventListener('keydown', (e) => {
    if (!work.isConnected || $('dialog[open]') || e.target.matches('textarea,input,select')) return
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault()
      if (s.task === 'draw' && !s.answer) {
        lab.undoInk()
        inkStatus()
      } else undo()
    }
  })
  function launch(code) {
    if (!code || (!shared && !allowReset())) return
    const data = readCode(m, code)
    if (!data) return say('未能開啟這個練習。')
    for (const d of document.querySelectorAll('dialog[open]')) d.close()
    startCode(data, true)
  }
  if (!shared) window.addEventListener('hashchange', () => launch(location.hash.slice(1)))
  if (typeof __WEEK_ONE__ !== 'undefined' && __WEEK_ONE__)
    rainDeck = { m, s, launch, allowReset, slide, gauge, select, move, openSite, undo, refresh, mode, changed: null, animating: () => atlas.motion, resume: () => atlas.update({ overlay: true }) }
  const code = shared ? "" : location.hash.slice(1)
  if (code) {
    const info = readCode(m, code)
    if (info) startCode(info, true)
    else say('未能開啟這個練習，已開啟西灣山實驗。')
  }
  refresh({ home: true })
}
if (typeof __TERRAIN_LAB__ === 'undefined' || !__TERRAIN_LAB__) try {
  main()
} catch (error) {
  console.error(error)
  $('#app').innerHTML =
    '<div class="loading"><h1>未能開啟地形圖</h1><p>請用較新版本 Safari、Chrome 或 Edge，開啟完整的 HTML 檔案。</p></div>'
}
