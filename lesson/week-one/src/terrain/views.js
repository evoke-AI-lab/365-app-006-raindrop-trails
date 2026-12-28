import { instrument, paintInstrument, readAt } from './instruments.js'
import { icon } from '../dom.js'
import { labText } from '../../../text.js'
import { clamp, dist, bearing, gridRef } from './engine.js'
import { W, H, ink, gold, coral, ring, pin, label, line, traceLine } from './atlas.js'
import { names, n } from './widgets.js'
import { mapReading, cellInk } from './contours.js'
import { defaultOrbit, paintBlock, groundPoint, releaseBlock, towerIndexAt } from './block.js'
import { drawSection, explore, fractionAt, sectionReadout } from './slice.js'

const first = ['路線', '山影', '覆蓋', '徑流', '拉幕', '尋寶', '洞口', '機位']
const plates = ['路線剖面', '日照剖面', labText('labSignalProfile'), '水路剖面', '', '量角器', '隧道剖面', '']
const actions = {
  relief: 'Map',
  contours: 'Grid3X3',
  model: 'Mountain',
  section: 'ChartSpline',
  dial: 'Compass',
  pair: 'ArrowLeftRight',
  sky: 'Telescope',
  flow: 'ChartNoAxesCombined',
  left: 'ArrowLeft',
  right: 'ArrowRight',
}
export const initialView = () => ({
  zoom: 1,
  x: 0,
  y: 0,
  style: 'relief',
  lens: 'relief',
  grid: true,
  orbit: defaultOrbit(),
  sample: null,
  scrub: null,
  measure: false,
  p: null,
})
const modes = (i) =>
  i === 4
    ? [
        ['relief', '拉幕'],
        ['pair', '並排'],
        ['left', '左圖'],
        ['right', '右圖'],
      ]
    : [
        ['relief', first[i]],
        ['contours', '等高線'],
        ['model', '立體'],
        ...(plates[i] ? [[i === 5 ? 'dial' : 'section', i === 3 ? '水路' : plates[i]]] : []),
        ...(i === 3 ? [['flow', '流量圖']] : i === 7 ? [['sky', '環視']] : []),
      ]
export function strip(i) {
  return `<div class="viewstrip">
    <div class="lenses" role="group" aria-label="切換視圖">${modes(i)
      .map(
        ([k, v]) =>
          `<button type="button" data-a="lens-${k}" title="${v}">${icon(actions[k], 17)}${v}</button>`,
      )
      .join('')}</div>
    <div class="viewAction"></div><button class="expandView" data-a="expand" title="展開地圖" aria-label="展開地圖" aria-pressed="false">${icon('Maximize2', 16)}</button></div>`
}
const key = (k, i, txt) => `<button data-a="${k}" aria-label="${txt}" title="${txt}">${icon(i, 17)}</button>`
export const extras = `<div class="mapTools rotator" hidden>
  ${key('turn-0', 'Undo2', '向左旋轉 30°')}${key('turn-1', 'Redo', '向右旋轉 30°')}
  <button data-a="lift" title="切換垂直比例" class="word"></button>
  ${key('origin', 'RotateCcw', '還原立體角度')}</div>
  <div class="mapTools slicer" hidden>
  ${key('seek-0', 'ChevronLeft', '上一個取樣點')}<button data-a="locate" class="word" title="返回特徵位置"></button>${key('seek-1', 'ChevronRight', '下一個取樣點')}</div>`
function protractor(g, tool, small, study) {
  const { chosen: flag, anchors } = tool.evidence(),
    chosen = study ? anchors[1] : flag,
    from = anchors[0],
    A = tool.a.pos(from),
    r = Math.min(W - A[0] - 13, Math.max(73, H - A[1] - (small ? 78 : 64)), A[0] - 14, A[1] - 15, 166)
  const az = chosen ? bearing(from, chosen) : 0
  const point = (b, len) => [
    A[0] + len * Math.sin((b * Math.PI) / 180),
    A[1] - len * Math.cos((b * Math.PI) / 180),
  ]
  g.save()
  g.beginPath()
  g.arc(...A, r, 0, 2 * Math.PI)
  g.fillStyle = '#fffdf2d9'
  g.fill()
  g.strokeStyle = '#135767'
  g.lineWidth = 2
  g.stroke()
  if (chosen) {
    g.beginPath()
    g.moveTo(...A)
    g.arc(...A, r - 22, -Math.PI / 2, ((az - 90) * Math.PI) / 180)
    g.closePath()
    g.fillStyle = '#fac44178'
    g.fill()
    traceLine(g, [A, tool.a.pos(chosen)], gold, 3, [8, 6])
  }
  g.font = '690 ' + (small ? 20 : 16) + 'px system-ui'
  g.fillStyle = ink
  g.textBaseline = 'middle'
  g.textAlign = 'center'
  const labelStep = r < 100 && small ? 90 : 30
  for (let d = 0; d < 360; d += 2) {
    const len = d % 30 === 0 ? 17 : d % 10 === 0 ? 10 : 5
    line(g, [point(d, r - len), point(d, r - 1)], d === 0 ? coral : ink, d % 10 === 0 ? 2 : 1)
    if (d % labelStep === 0) g.fillText(d === 0 ? 'N' : String(d), ...point(d, r - (r < 104 ? 26 : 34)))
  }
  line(g, [A, point(0, r)], coral, 2.5)
  if (chosen) {
    line(g, [A, point(az, r)], ink, 3.5)
    pin(g, tool.a.pos(chosen), study ? 'B' : '旗', study ? coral : gold, 22)
  }
  pin(g, A, 'A', ink, 20)
  g.restore()
  label(
    g,
    chosen
      ? (study ? 'A → B　' : 'A → 旗　') +
          String(Math.round(az) % 360).padStart(3, '0') +
          '°　' +
          n(dist(from, chosen)) +
          ' m'
      : '按地圖落旗，從北順時針讀角度',
    W * 0.5,
    38,
    small ? 25 : 18,
  )
}
export function deckFor(root, tool, i, view, report, request) {
  const $ = (s) => root.querySelector(s),
    node = $('.scene'),
    label0 = node.getAttribute('aria-label')
  let drag,
    lastAction = '',
    lastLegend = '',
    inspected
  const plotted = () => ['flow', 'sky'].includes(view.lens)
  const free = () => !['model', 'section'].includes(view.lens) && !plotted()
  const cross = () => view.lens === 'section'
  const practising = () => Boolean(view.study && !view.study.state.shown)
  const headline = () => modes(i).find(([k]) => k === view.lens)?.[1]
  function aux() {
    if (plotted())
      return (
        '<span class="viewHint">' +
        (view.lens === 'sky' ? '拖動取景或按山線轉向' : '拖動讀取每分鐘流量') +
        '</span>'
      )
    if (view.study && view.lens !== 'section' && !tool.coast && view.lens !== 'model' && view.lens !== 'dial')
      return `<button data-a="measure" aria-pressed="${view.measure}" title="讀取網格座標和高程">${icon('LocateFixed', 16)}${view.measure ? '結束讀數' : '讀數'}</button>`
    if (tool.coast) return ''
    if (view.lens === 'model' && view.study) return '<span class="viewHint">拖動旋轉地形</span>'
    if (view.lens === 'model') return `<span class="viewHint">拖動旋轉 · 按表面選點</span>`
    if (cross()) return `<span class="viewHint">拖動讀取沿線數據</span>`
    if (i === 2 && view.lens !== 'contours')
      return `<button data-a="probe" aria-pressed="${tool.testing}">${icon(tool.testing ? 'Radio' : 'ScanEye', 16)}${tool.testing ? '返回放塔' : '選樣點 P'}</button>`
    if (i === 3)
      return view.lens === 'contours'
        ? `<button data-a="divide" aria-pressed="${tool.divide}">${icon('Eye', 16)}${tool.divide ? '隱藏分界' : '顯示分界'}</button>`
        : `<button data-a="longest">${icon('Route', 16)}最長水路</button>`
    if (view.lens === 'dial') return ''
    return `<button data-a="measure" aria-pressed="${view.measure}" title="讀取方格網和高程，不更改實驗">${icon('LocateFixed', 16)}${view.measure ? '結束讀數' : '讀數'}</button>`
  }
  function legend() {
    if (view.lens === 'sky')
      return names([
        ['鏡頭範圍', gold],
        ['近景', ink],
      ])
    if (view.lens === 'flow')
      return names([
        ['原流量', '#ab5d16'],
        ['截留後', '#006860'],
      ])
    if (view.study?.state.plot?.open && view.lens === 'contours' && !view.measure)
      return names([
        ['估讀點 1–5', ink],
        ['選取點', gold],
      ])
    if (view.study?.q.pair && ['model', 'relief', 'contours'].includes(view.lens) && !view.measure)
      return names([['A', ink], ['B', gold], ...(tool.divide ? [['集水區界', coral]] : [])])
    if (view.lens === 'section' && i === 1 && !practising() && tool.evidence().s.alt <= 0)
      return names([
        ['地形', '#409c7b'],
        ['夜間', '#1f3d55'],
      ])
    if (view.lens === 'section')
      return names([
        ['地形', '#409c7b'],
        [
          ['最陡 60 m', '太陽方向', '視線', '水路', null, null, '隧道'][i],
          i === 0 ? '#d64828' : i === 3 ? '#006999' : '#ffb43b',
        ],
      ])
    if (view.measure && free())
      return view.p
        ? names([[mapReading(tool.a.m, view.p), gold]])
        : names([['按圖讀取網格座標和高程', gold]])
    if (view.lens === 'contours') {
      if (i === 3)
        return names([
          ['水路', '#187ab3'],
          ...(tool.divide ? [['集水區界', '#b63734']] : [['等高線', '#995e2d']]),
        ])
      if (i === 2 && tool.testing)
        return names([
          [view.study ? '樣點 X' : '塔至 P', gold],
          ['樣點 P', coral],
        ])
      return names([
        ['等高線', '#a66b39'],
        [view.grid ? '方格 1 km' : '高距 20 m', view.grid ? '#38759f' : '#874c20'],
      ])
    }
    if (view.lens === 'dial')
      return names([
        ['方格網北', coral],
        ['順時針量度', gold],
      ])
    if (i === 2 && !tool.hasPosts)
      return names(
        tool.testing
          ? [
              ['主峰試算', gold],
              ['樣點 P', coral],
            ]
          : [['按圖放第一座塔', ink]],
      )
    return tool.key
  }
  function sync() {
    const { lens } = view,
      model = lens === 'model',
      paper = lens === 'contours'
    $('.board').dataset.lens = lens
    if (i === 7) {
      $('.wrap').classList.toggle('onePlate', lens !== 'relief')
      $('.shot').hidden = lens !== 'relief'
    }
    for (const button of root.querySelectorAll('.lenses button'))
      button.setAttribute('aria-pressed', String(button.dataset.a === 'lens-' + lens))
    const right = aux()
    if (right !== lastAction) {
      const active = $('.viewAction').contains(root.activeElement)
      $('.viewAction').innerHTML = right
      if (active) $('.viewAction button')?.focus({ preventScroll: true })
      lastAction = right
    }
    const labels = legend()
    if (lastLegend !== labels) {
      $('.legend').innerHTML = lastLegend = labels
    }
    $('.rotator').hidden = !model
    $('.slicer').hidden = !cross() && !plotted()
    if (!tool.coast) {
      $('.planTools').hidden = !free()
      const layer = $('[data-a="lines"]')
      const help = paper ? '切換方格網' : '等高線'
      if (layer.title !== help) {
        layer.title = help
        layer.setAttribute('aria-label', help)
        layer.innerHTML = icon(paper ? 'Grid3X3' : 'Layers3', 18)
      }
      layer.setAttribute('aria-pressed', String(paper ? view.grid : view.style !== 'plain'))
      $('.zoomValue').hidden = view.zoom === 1 || !free()
    }
    node.classList.toggle('movable', model || (free() && (tool.coast ? tool.canPan() : view.zoom > 1)))
    const descr = model
      ? '立體地形。拖動旋轉。' + (view.study ? '' : '按表面選點。') + '左右鍵旋轉，上下鍵調整俯角，0 鍵還原。'
      : cross()
        ? '沿線剖面。拖動或用左右鍵讀數，Home 和 End 到兩端。'
        : view.measure
          ? '按圖讀取方格網座標和高程。方向鍵移動，Enter 讀數。'
          : view.study
            ? view.study.q.ask + ' ' + view.study.q.intro
            : label0
    node.setAttribute('aria-label', descr)
    if (model) {
      const q = $('[data-a=lift]')
      q.textContent = '垂直 ×' + view.orbit.lift
      q.setAttribute('aria-label', '垂直比例 ' + view.orbit.lift + ' 倍，按下切換')
    }
    if (plotted()) {
      const info = instrument(tool, view)
      node.setAttribute('aria-label', info.axis)
      node.setAttribute('role', 'slider')
      node.setAttribute('aria-valuemin', 0)
      node.setAttribute('aria-valuemax', info.max)
      node.setAttribute('aria-valuenow', info.t)
      node.setAttribute('aria-valuetext', info.read)
      $('[data-a=locate]').textContent = info.caption
      $('[data-a=seek-0]').disabled = view.lens === 'flow' && !info.t
      $('[data-a=seek-1]').disabled = view.lens === 'flow' && info.t === info.max
    } else if (cross()) {
      const evidence = tool.evidence()
      $('[data-a=locate]').textContent = practising() && i === 2 ? labText('labInspectRay') : evidence.inspector
      stepLabel(evidence)
    } else {
      node.removeAttribute('role')
      for (const name of ['aria-valuemin', 'aria-valuemax', 'aria-valuenow', 'aria-valuetext'])
        node.removeAttribute(name)
    }
  }
  function stepLabel(s) {
    const k = explore(s, view.sample),
      current = sectionReadout(s, k, practising())
    $('[data-a=seek-0]').disabled = !k
    $('[data-a=seek-1]').disabled = k === s.rows.length - 1
    node.setAttribute('role', 'slider')
    node.setAttribute('aria-valuemin', 0)
    node.setAttribute('aria-valuemax', n(s.rows.at(-1).d).replaceAll(',', ''))
    node.setAttribute('aria-valuenow', Math.round(s.rows[k].d))
    node.setAttribute('aria-valuetext', [current.name, current.hint, current.value].join('。'))
  }
  function select(name) {
    if (!modes(i).some(([k]) => k === name)) return
    drag = null
    if (name === 'dial' && view.lens !== 'dial') {
      // The angular scale must fit around the origin before measuring.
      view.zoom = 1
      view.x = view.y = 0
    }
    view.lens = name
    view.measure = false
    if (name === 'section' && i === 2) tool.act('testpoint', 1)
    if (name !== 'model') releaseBlock(tool.a)
    tool.setLens?.(name)
    report()
  }
  function examine(ratio) {
    view.sample = ratio
    const u = tool.evidence()
    stepLabel(u)
    request()
  }
  function setReading(value) {
    const info = instrument(tool, view)
    const v = view.lens === 'flow' ? clamp(value, 0, info.max) : (value + 720) % 360
    if (view.study) {
      view.scrub = v
      sync()
      request()
    } else {
      tool.act(view.lens === 'flow' ? 't' : 'angle', v)
      report()
    }
  }
  function locate() {
    if (plotted()) setReading(instrument(tool, view).home)
    else examine(null)
  }
  function step(amount) {
    if (plotted()) {
      setReading(instrument(tool, view).t + amount)
      return
    }
    const s = tool.evidence(),
      k = clamp(explore(s, view.sample) + amount, 0, s.rows.length - 1)
    examine(s.rows[k].d / (s.rows.at(-1).d || 1))
  }
  function turn(degrees, tilt = 0) {
    view.orbit.yaw = (view.orbit.yaw + degrees + 360) % 360
    view.orbit.tilt = clamp(view.orbit.tilt + tilt, 20, 74)
    request()
  }
  const ondrag = (q) => {
    if (plotted()) {
      const info = instrument(tool, view)
      const v = readAt(info, q, drag)
      if (v !== info.t) setReading(v)
    } else if (cross()) examine(fractionAt(q[0]))
    else {
      const x = q[0] - drag.q[0],
        y = q[1] - drag.q[1]
      if (Math.abs(x) + Math.abs(y) > 6) drag.moved = true
      if (drag.moved) {
        view.orbit.yaw = (drag.yaw + x * 0.33 + 360) % 360
        view.orbit.tilt = clamp(drag.tilt - y * 0.15, 20, 74)
        request()
      }
    }
  }
  return {
    sync,
    free,
    select,
    get special() {
      return !free()
    },
    start(e, q) {
      if (drag || e.button !== 0) return
      drag = { id: e.pointerId, q, ...view.orbit, moved: false }
      if (plotted()) drag.value = instrument(tool, view).t
      if (cross() || plotted()) ondrag(q)
    },
    move(e, q) {
      if (drag && drag.id === e.pointerId) ondrag(q)
    },
    end(e, q) {
      if (!drag || drag.id !== e.pointerId) return
      const tap = !cross() && !plotted() && !drag.moved
      drag = null
      if (tap && !view.study) {
        if (tool.hasPosts && !tool.testing) {
          const index = towerIndexAt(tool.a, q)
          if (index >= 0) {
            tool.act('post', index)
            report()
            return
          }
        }
        const p = groundPoint(tool.a, q)
        if (p) {
          tool.move(p, null)
          report()
          return
        }
      }
      request()
    },
    cancel() {
      if (drag) {
        drag = null
        request()
      }
    },
    key(e) {
      if (free()) return false
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', '0'].includes(e.key))
        return true
      e.preventDefault()
      if (cross() || plotted()) {
        if (e.key === '0') locate()
        else if (e.key === 'Home' || e.key === 'End') {
          if (plotted()) setReading(e.key === 'Home' ? 0 : instrument(tool, view).max)
          else examine(e.key === 'Home' ? 0 : 1)
        } else step((e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 1) * (e.shiftKey ? 10 : 1))
      } else if (e.key === '0' || e.key === 'Home') {
        view.orbit = defaultOrbit()
        sync()
        request()
      } else
        turn(
          e.key === 'ArrowLeft' ? -10 : e.key === 'ArrowRight' ? 10 : 0,
          e.key === 'ArrowUp' ? -6 : e.key === 'ArrowDown' ? 6 : 0,
        )
      return true
    },
    act(k, v) {
      if (k === 'lens') {
        select(v)
        return true
      }
      if (k === 'turn') turn(+v ? 30 : -30)
      else if (k === 'origin') view.orbit = defaultOrbit()
      else if (k === 'lift') view.orbit.lift = view.orbit.lift === 2 ? 1 : view.orbit.lift + 0.5
      else if (k === 'seek') step(+v ? 1 : -1)
      else if (k === 'locate') locate()
      else if (k === 'measure') {
        view.measure = !view.measure
        if (view.measure) view.p = null
      } else if (k === 'probe') {
        tool.act('testpoint', Number(!tool.testing))
        report()
        return true
      } else if (k === 'lines' && view.lens === 'contours') view.grid = !view.grid
      else return false
      sync()
      request()
      return true
    },
    read(p) {
      if (!view.measure) {
        if (view.study && view.lens === 'contours') view.study.pick?.(p)
        return !!view.study
      }
      view.p = p
      sync()
      request()
      return true
    },
    paint(g, small, fast, inspection) {
      if (free()) return false
      g.save()
      g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0)
      if (plotted()) inspected = paintInstrument(g, tool, view, small)
      else if (cross()) {
        const s = tool.evidence()
        inspected = drawSection(g, tool.a, s, view.sample, small, practising())
      } else paintBlock(g, tool, view, small, Boolean(drag?.moved || fast), inspection)
      g.restore()
      return true
    },
    overlay(g, small) {
      if (view.lens === 'dial') protractor(g, tool, small, view.study)
      if (view.measure && view.p) {
        if (view.lens === 'contours') cellInk(g, tool.a, view, view.p)
        const p = tool.a.pos(view.p)
        ring(g, p, 22 / view.zoom, ink)
        pin(g, p, '', gold, 8 / view.zoom)
      }
    },
    recordData() {
      const tag = headline()
      const settings =
        view.lens === 'model'
          ? [tag + ' · 垂直 ×' + view.orbit.lift + ' · 轉角 ' + Math.round(view.orbit.yaw) + '°']
          : [tag]
      const comments = []
      if (plotted() && inspected) comments.push(inspected.read + '。' + inspected.note)
      if (cross() && inspected)
        comments.push(
          inspected.name + '，' + inspected.hint + '，' + inspected.value + '，網格 ' + inspected.id,
        )
      if (view.measure && view.p)
        comments.push('HK1980 ' + gridRef(view.p) + '　' + mapReading(tool.a.m, view.p))
      if (view.lens === 'contours') comments.push('香港 1980 教學方格網。等高距 20 米，每 100 米加粗。')
      return { settings, comments }
    },
    dispose() {
      releaseBlock(tool.a)
      drag = null
    },
  }
}
