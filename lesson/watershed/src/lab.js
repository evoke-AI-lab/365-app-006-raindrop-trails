import { defaultSite, steps } from './places.js'
import { pair, dry, treesFor, gate } from './water.js'
import { clip } from './elevation.js'
import { LAKE } from './grid.js'
import { union } from './reservoir.js'
import { assess, trial, canDraw } from './practice.js'

export function laboratory(m) {
  const get = treesFor(m),
    full = new Map()
  const water = (k) => {
    if (!full.has(k)) {
      if (full.size >= 3) full.delete(full.keys().next().value)
      full.set(k, union(m, k))
    }
    return full.get(k)
  }
  const s = {
    active: 1,
    tab: 'flow',
    plan: false,
    pan: false,
    task: '',
    guess: '',
    reason: '',
    poly: [],
    pens: [],
    answer: null,
  }
  const history = []
  function paths(p) {
    const trees = p.legs.map((q) => get(q.end))
    s.p = p
    s.trees = trees
    s.regions = trees.map((t) => gate(t, t.root))
    s.slots = p.legs.map((q) => q.cells.length - 1)
    gauge(s.slots[s.active])
  }
  function gauge(k) {
    const j = s.active,
      leg = s.p.legs[j]
    s.index = s.slots[j] = clip(k, 0, leg.cells.length - 1)
    s.gauge = gate(s.trees[j], leg.cells[s.index])
    s.lake = leg.out.t >= LAKE ? leg.out.t - LAKE : -1
    if (s.lake < 0) s.whole = null
    else if (s.whole) s.whole = water(s.lake)
  }
  function select(k) {
    s.active = k
    gauge(s.slots[k])
  }
  function track(axis = s.site.axis, anchor = s.p.b) {
    s.track = steps(m, anchor, s.p.a, axis)
    s.step = s.track.ids.indexOf(s.p.b)
    if (s.step < 0) {
      s.track = steps(m, s.p.b, s.p.a, axis)
      s.step = s.track.zero
    }
  }
  function clearTask() {
    s.task = ''
    s.answer = null
    s.pan = false
    s.poly = []
    s.pens = []
    s.guess = ''
    s.reason = ''
  }
  function open(site = defaultSite) {
    clearTask()
    s.whole = null
    s.previous = null
    s.site = site
    s.tab = 'flow'
    s.plan = false
    s.active = 1
    history.length = 0
    paths(pair(m, site.a, site.b))
    track()
  }
  function info() {
    return { a: s.p.a, b: s.p.b, axis: s.track.axis, origin: s.track.ids[s.track.zero], active: s.active }
  }
  function remember(v = info()) {
    if (history.length >= 60) history.shift()
    history.push(v)
  }
  function restore(v) {
    if (!v) return
    s.previous = null
    s.active = v.active
    paths(pair(m, v.a, v.b))
    track(v.axis, v.origin)
  }
  function move(i, k, { save = true } = {}) {
    if (!dry(m, i) || s.task) return false
    const a = k ? s.p.a : i,
      b = k ? i : s.p.b
    if (a === b) return false
    if (save && (s.p.a !== a || s.p.b !== b)) remember()
    // A key press, slider change and pointer movement on the same transect
    // share a reference cell. Only a new transect needs a new origin.
    const j = k === 1 ? s.track.ids.indexOf(i) : -1
    s.previous = j >= 0 && Math.abs(j - s.step) === 1 ? s.p.b : null
    s.active = k
    paths(pair(m, a, b))
    if (j >= 0) s.step = j
    else track(s.track.axis)
    return true
  }
  function slide(j) {
    if (j === s.step) return
    move(s.track.ids[j], 1)
  }
  function tab(t) {
    if (t === 'basin' && !canDraw(s.gauge) && canDraw(s.regions[1 - s.active])) select(1 - s.active)
    s.tab = t
    s.whole = null
  }
  function lakeMode() {
    if (!s.task && s.tab === 'basin' && s.lake >= 0) s.whole = s.whole ? null : water(s.lake)
  }
  function ask(type) {
    if (type === 'draw' && !canDraw(s.gauge)) return false
    const back = { tab: s.tab, plan: s.plan, active: s.active, whole: s.whole, slots: s.slots.slice() }
    s.whole = null
    clearTask()
    s.before = back
    s.task = type
    s.plan = true
    s.tab = type === 'draw' ? 'basin' : 'flow'
    return true
  }
  function back() {
    if (!s.task) return
    clearTask()
    Object.assign(s, s.before)
    select(s.active)
  }
  function grade() {
    if (s.task === 'meet') {
      if (!s.guess) return false
      s.answer = { right: (s.guess === 'yes') === s.p.meet }
      return true
    }
    if (s.task === 'draw' && canDraw(s.gauge)) {
      s.answer = assess(m, s.gauge, s.poly)
      return !!s.answer
    }
    return false
  }
  function code(data) {
    const site = data.site || {
      ...defaultSite,
      key: 'custom',
      a: data.p.a,
      b: data.p.b,
      region: '自選題',
      name: '自選水路',
      question: '兩滴雨會在哪裏相遇？',
      task: '比較兩條水路和各自的集水區。',
    }
    open(site)
    if (data.type === 'D') return
    if (data.type === 'M') {
      ask('meet')
      return
    }
    select(data.leg)
    gauge(s.p.legs[s.active].cells.indexOf(data.gauge))
    s.tab = 'basin'
    return ask('draw')
  }
  function display() {
    const { task, answer, active, pan, p, site, plan, gauge, tab, regions } = s
    const solo = task === 'draw',
      basin = tab === 'basin',
      hide = Boolean(task && !answer),
      markers = !solo
    const gates = basin ? (active === 0 ? [gauge, null] : [null, gauge]) : regions
    return {
      p,
      site,
      whole: s.whole,
      title: site.name,
      plan,
      solo,
      hide,
      basin,
      active,
      pan,
      markers,
      gates,
      answer: (solo && answer) || null,
      probe: basin ? gauge.point : null,
      sketch: solo ? s.poly : null,
      lock: !!task,
    }
  }
  function addInk(p, begin = false) {
    if (s.poly.length >= 2048) return false
    if (begin) s.pens.push(s.poly.length)
    s.poly.push(p)
    return true
  }
  function undoInk() {
    if (s.pens.length) s.poly.length = s.pens.pop()
  }
  function tryDrop(which, cell) {
    if (s.task !== 'draw' || !s.answer) return false
    const next = trial(m, s.answer, which, s.gauge, cell)
    if (next === s.answer) return false
    s.answer = next
    return true
  }
  open()
  return {
    s,
    open,
    select,
    lakeMode,
    paths,
    gauge,
    tab,
    move,
    slide,
    track,
    info,
    remember,
    restore,
    undo: () => restore(history.pop()),
    history,
    ask,
    back,
    grade,
    code,
    display,
    addInk,
    undoInk,
    tryDrop,
  }
}
