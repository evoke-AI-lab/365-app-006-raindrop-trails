import { bearing, dist, dryAt, skyline, mismatch, shift, field } from './engine.js'
import { atlas, pin, ring, traceLine, label, arrow, panorama, W, ink, gold, coral } from './atlas.js'
import { b, row, note, small, metrics, range, names, nearest, n, random, dial } from './widgets.js'

import { cameraHint, compareCamera, cameraLimits, reading, withinTreasure } from './criteria.js'
const distanceText = (value) => (Math.abs(value - 100) < 1 ? reading(value, 100, 0) : n(value))
export function puzzle(m, site, level) {
  const rng = random(site.x * 8 + site.y + level * 779)
  const v = field(site),
    anchors = [v.at(0.18, 0.72), v.at(0.82, 0.28)]
  function pick(minX, minY, w, h, accept) {
    for (let i = 0; i < 600; i++) {
      const p = v.at(minX + rng() * w, minY + rng() * h)
      if (dryAt(m, p) && accept(p)) return p
    }
    return site.top
  }
  for (const [k, p] of anchors.entries())
    if (!dryAt(m, p)) anchors[k] = pick(k ? 0.64 : 0.1, k ? 0.14 : 0.6, 0.25, 0.25, () => true)
  const target = pick(
    0.14,
    0.14,
    0.72,
    0.72,
    (p) => anchors.every((a) => dist(p, a) > 500) && m.at(...p) > 40
  )
  return {
    anchors,
    target,
    az: bearing(anchors[0], target),
    d: dist(anchors[0], target),
    b: dist(anchors[1], target),
    z: m.at(...target),
  }
}
export function treasure(m, site) {
  const a = atlas(m, site),
    pos = a.pos
  let level = 1,
    chosen = null,
    attempts = [],
    hint = 0,
    round,
    won = false,
    solved = 0
  function start() {
    round = puzzle(m, site, level)
    chosen = null
    attempts = []
    hint = 0
    won = false
  }
  start()
  const preview = () => (chosen ? n(m.at(...chosen)) + ' m' : '未落旗')
  return {
    a,
    evidence: () => ({ kind: 'compass', anchors: round.anchors, chosen, level }),
    markers: () => [
      [round.anchors[0], 'A', ink],
      [round.anchors[1], 'B', coral],
      ...(chosen ? [[chosen, '旗', gold]] : []),
    ],
    goal: '根據方位、等高線與距離，連過三題。每題在 100 米內找到寶藏便可過關。',
    help: '方格網北為 0°，順時針量度。按地圖落旗，再按「挖掘」。「提示」會顯示方向和距離。',
    key: names([
      ['起點 A', ink],
      ['參照點 B', coral],
      ['你的旗', gold],
    ]),
    points: () => (chosen ? [chosen] : []),
    handles: () => (chosen && !won ? [chosen] : []),
    move(p) {
      if (!won) chosen = p
    },
    act(k) {
      if (k === 'dig' && chosen && !won && dryAt(m, chosen)) {
        const error = dist(chosen, round.target)
        attempts.push({ point: chosen.slice(), error })
        if (withinTreasure(error)) {
          won = true
          solved++
        }
      }
      if (k === 'hint') hint = Math.min(hint + 1, 3)
      if (k === 'next' && won) {
        level++
        start()
      }
    },
    controls: () =>
      `<div class="clue"><div class="reading"><h3>第 ${level} 題線索</h3><small>已找到 ${solved} 個　試掘 ${attempts.length} 次</small></div>
       <div class="riddle">${dial(round.az)}
        <p>從 A 出發，方位 <b>${n(round.az)}°</b>，距離約 <b>${n(round.d)} 米</b>。<br>高程約 <b>${n(round.z)} 米</b>，與 B 相距約 <b>${n(round.b)} 米</b>。</p>
       </div></div>` +
      row(
        b('dig', won ? '已找到' : '挖掘', {
          icon: 'Shovel',
          hot: true,
          off: !chosen || won || !dryAt(m, chosen),
        }),
        b('hint', '提示 ' + hint + ' / 3', { icon: 'Lightbulb', off: hint >= 3 || won }),
        won ? b('next', '下一題', { hot: true }) : ''
      ),
    result() {
      const last = attempts.at(-1),
        [a, b] = round.anchors
      return {
        success: solved >= 3,
        html:
          '<div class="reading"><h3>旗位讀數</h3><small>目標誤差 ≤ 100 m</small></div>' +
          metrics(
            ['A 至旗位', chosen ? n(dist(a, chosen)) + ' m' : '—'],
            ['方位', chosen ? n(bearing(a, chosen)) + '°' : '—'],
            ['旗位高程', preview()]
          ) +
          note(
            chosen && !dryAt(m, chosen)
              ? '請在陸地落旗。'
              : won
                ? '找到了！相差 ' + distanceText(last.error) + ' 米。黃圈標示寶藏位置。'
                : last
                  ? '上次相差 ' +
                    distanceText(last.error) +
                    ' 米，向 ' +
                    n(bearing(last.point, round.target)) +
                    '° 再試。'
                  : chosen
                    ? '旗位距離 B 約 ' + n(dist(chosen, b)) + ' 米。'
                    : '按地圖落旗。需要方向線時，按「提示」。'
          ) +
          (attempts.length > 1
            ? small(
                '最近五次誤差（米）　' +
                  attempts
                    .slice(-5)
                    .map((t) => distanceText(t.error))
                    .join(' → ')
              )
            : ''),
      }
    },
    paint(g, sliding, compact, layer, study) {
      if (study && layer === 'dial') return
      const [x, y] = round.anchors
      if (layer !== 'model') a.names(g, [x, y, chosen].filter(Boolean))
      if (hint >= 1) traceLine(g, [pos(x), pos(shift(x, a.v.w * 1.5, round.az))], gold, 3, [8, 7])
      if (hint >= 2) ring(g, pos(y), (round.b * W) / a.v.w, '#ffffff')
      if (hint >= 3) ring(g, pos(x), (round.d * W) / a.v.w, gold)
      for (const t of attempts.slice(-6)) pin(g, pos(t.point), '', ink, 6)
      if (chosen) {
        traceLine(g, [pos(x), pos(chosen)], 'white', 3, [6, 5])
        if (layer !== 'model') pin(g, pos(chosen), '旗', gold, 21)
      }
      if (layer === 'model') return
      pin(g, pos(x), 'A', ink, 22)
      pin(g, pos(y), 'B', coral, 22)
      if (won) {
        ring(g, pos(round.target), (100 * W) / a.v.w, gold, true)
        label(g, '寶藏', ...pos(round.target).map((v, i) => (i ? v - 47 : v)), 21, ink, gold)
      }
    },
    limit: '寶藏和起點由程式在地形上選取，純屬遊戲設定。角度以香港方格網北為準，距離為水平距離。',
  }
}
// Candidate stations and their bearings point into the same terrain. The comparison
// uses the maximum elevation angle of each ray, not painted landmarks.
// Virtual viewpoints on land, in metre offsets from each summit. Selected
// from a grid in four quadrants to give distinct, legible profiles.
const cameraOffsets = {
  獅子山: [
    [-1530, -645],
    [480, -375],
    [480, 375],
    [-780, 465],
  ],
  大帽山: [
    [-1230, -375],
    [630, -1005],
    [930, 645],
    [-1230, 915],
  ],
  鳳凰山: [
    [-780, -1005],
    [1530, -375],
    [480, 1005],
    [-630, 1005],
  ],
  馬鞍山: [
    [-1230, -915],
    [480, -465],
    [1230, 465],
    [-480, 465],
  ],
  柏架山: [
    [-1380, -1005],
    [1530, -1005],
    [1380, 465],
    [-1230, 555],
  ],
  大東山: [
    [-1380, -1005],
    [1380, -465],
    [1530, 1005],
    [-930, 1005],
  ],
}
export function cameraSet(site) {
  return cameraOffsets[site.name].map(([dx, dy]) => [site.x + dx, site.y + dy])
}
// Generated targets are reproducible. Do not reveal the reference before a match.
export function cameraTarget(site, level) {
  const cams = cameraSet(site),
    r = random(site.x + level * 567)
  const index = (level + Math.floor(site.y / 15)) % 4
  const az = (Math.round(bearing(cams[index], site.top) / 2) * 2 + Math.floor(r() * 11) * 2 - 10 + 360) % 360
  return { index, az, fov: [54, 68, 84][level % 3] }
}
function report(c) {
  const values = [
    ['機位', c.station],
    ['方位', c.direction],
    ['視角', c.span],
    ['山線', c.shape],
  ]
  return (
    '<div class="aimCheck" role="group" aria-label="核對結果">' +
    values
      .map(
        ([label, ok]) =>
          '<p class="' +
          (ok ? 'matched' : 'adjust') +
          '">' +
          label +
          '<b>' +
          (ok ? '符合' : '再試') +
          '</b></p>'
      )
      .join('') +
    '</div>'
  )
}
export function photo(m, site) {
  const a = atlas(m, site),
    pos = a.pos,
    cams = cameraSet(site)
  let level = 1,
    selected = 0,
    fov = 68,
    az = 0,
    goal,
    guess,
    answer,
    delta,
    show = false,
    won = false,
    score = 0,
    submitted = null,
    lock = '',
    feedback = ''
  function prepare() {
    submitted = null
    answer = cameraTarget(site, level)
    goal = skyline(m, cams[answer.index], answer.az, answer.fov)
    selected = (answer.index + 1) % 4
    az = Math.round(bearing(cams[selected], site.top)) % 360
    fov = 68
    show = false
    won = false
    feedback = ''
    lock = ''
  }
  prepare()
  function view() {
    const k = [selected, az, fov].join('/')
    if (k !== lock) {
      guess = skyline(m, cams[selected], az, fov)
      delta = mismatch(goal, guess)
      lock = k
    }
  }
  function move(p) {
    submitted = null
    selected = nearest(cams, p)
    feedback = ''
  }
  return {
    a,
    evidence() {
      view()
      return { kind: 'look', cams, selected, az, fov, top: site.top, level, goal, guess, show }
    },
    markers: () => cams.map((p, i) => [p, 'ABCD'[i], i === selected ? gold : ink]),
    goal: `找對機位，方位及水平視角各相差不超過 ${cameraLimits.az}°，山線誤差不超過 ${cameraLimits.shape}°。`,
    help: '上圖是目標，下圖是取景。按 A 至 D 換機位，拖動下圖或指南針轉向。',
    key: names([
      ['鏡頭範圍', '#fff2ba'],
      ['目標山線', gold],
      ['機位', ink],
    ]),
    points: () => [cams[selected]],
    move,
    act(k, v) {
      if (k !== 'ghost') {
        feedback = ''
        submitted = null
      }
      if (k === 'cam') selected = v
      if (k === 'angle') az = v
      if (k === 'fov') fov = v
      if (k === 'face') az = Math.round(bearing(cams[selected], site.top)) % 360
      if (k === 'ghost') show = !show
      if (k === 'next') {
        level++
        prepare()
      }
      view()
      if (k === 'check') {
        submitted = compareCamera(answer, { index: selected, az, fov }, delta)
        if (submitted.ok) {
          if (!won) score++
          won = true
          feedback =
            '吻合！原機位 ' + 'ABCD'[answer.index] + '，方位 ' + answer.az + '°，視角 ' + answer.fov + '°。'
        } else feedback = cameraHint(submitted)
      }
    },
    controls: () =>
      row(...cams.map((p, i) => b('cam-' + i, 'ABCD'[i], { on: i === selected }))) +
      '<div class="cameraControls">' +
      dial(az, fov) +
      '<div>' +
      range('angle', '鏡頭方位', az, 0, 359, 1, '°') +
      range('fov', '水平視角', fov, 40, 96, 1, '°') +
      '</div></div>' +
      row(
        b('face', '朝向主峰', { icon: 'Mountain' }),
        b('ghost', '疊上目標', { on: show, icon: 'Layers3' })
      ) +
      row(b('check', '核對機位', { icon: 'Scan', hot: true }), b('next', won ? '下一題' : '換題')),
    result() {
      view()
      return {
        success: submitted?.ok === true,
        html:
          metrics(
            ['目前機位', 'ABCD'[selected]],
            ['山線誤差', reading(delta, cameraLimits.shape, 2) + '°'],
            ['已解開', score + ' 題']
          ) +
          (submitted ? report(submitted) : '') +
          note(feedback || '先找山線最高點，再看兩邊山肩。調整視角，讓山峰的寬度也吻合。'),
      }
    },
    paint(g, sliding, compact, layer) {
      view()
      const p = cams[selected]
      const wedge = [p, shift(p, site.span * 0.49, az - fov / 2), shift(p, site.span * 0.49, az + fov / 2)]
      g.save()
      g.beginPath()
      for (const v of wedge) g.lineTo(...pos(v))
      g.closePath()
      g.fillStyle = '#ffe98e99'
      g.fill()
      g.strokeStyle = '#fff3b0'
      g.lineWidth = 3
      g.stroke()
      g.restore()
      arrow(g, pos(p), az, 120)
      if (layer === 'model') return
      label(g, '▲ ' + site.name, ...pos(site.top))
      cams.forEach((p, i) => pin(g, pos(p), 'ABCD'[i], selected === i ? gold : ink, 24))
    },
    extra(g) {
      view()
      panorama(g, goal, 0, 0, W, 163)
      panorama(g, guess, 0, 167, W, 163, show ? goal : null, goal)
      label(g, '題圖 ' + level, 74, 30, 21)
      label(g, '機位 ' + 'ABCD'[selected], 74, 197, 21)
    },
    limit:
      '兩幅山線均由 15 米地形模型生成，沿 221 個方向在 60 米至 11.5 公里內取樣，找出最大的地形仰角。深色為近景，淺色為遠景。兩幅圖用相同的壓縮刻度，按各方向仰角的均方根誤差比對。機位須相同，方位取最短角距。四項均須符合才計分，重試同一題不會加分。容許誤差是課堂設定。未計天氣或樓宇。',
  }
}
