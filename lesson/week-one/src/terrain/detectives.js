import { bearing, dist, dryAt, skyline, mismatch, shift, field } from './engine.js'
import { atlas, pin, ring, traceLine, label, arrow, panorama, W, ink, gold, coral } from './atlas.js'
import { b, row, note, small, metrics, range, names, nearest, n, random } from './widgets.js'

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
    (p) => anchors.every((a) => dist(p, a) > 500) && m.at(...p) > 40,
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
    goal: '根據方位、等高線與距離，連過三題。每題在 100 米內找到寶藏便可過關。',
    help: '正北為 0°，順時針量度。按地圖落旗，對照旗位數字，再按「挖掘」。選「提示」會逐步顯示方向與距離。',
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
        if (error <= 100) {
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
      row(
        b('dig', won ? '已找到' : '挖掘', { hot: true, off: !chosen || won || !dryAt(m, chosen) }),
        b('hint', '提示 ' + hint + ' / 3', { off: hint >= 3 || won }),
        won ? b('next', '下一題', { hot: true }) : '',
      ),
    result() {
      const last = attempts.at(-1),
        [a, b] = round.anchors
      const clue =
        '從 A 出發，方位 ' +
        n(round.az) +
        '°，距離約 ' +
        n(round.d) +
        ' 米。寶藏高程約 ' +
        n(round.z) +
        ' 米，與 B 相距約 ' +
        n(round.b) +
        ' 米。'
      return {
        success: solved >= 3,
        html:
          small('第 ' + level + ' 題　／　已找到 ' + solved + ' 個　／　試掘 ' + attempts.length + ' 次') +
          note(clue) +
          metrics(
            ['A 至旗位', chosen ? n(dist(a, chosen)) + ' m' : '—'],
            ['方位', chosen ? n(bearing(a, chosen)) + '°' : '—'],
            ['旗位高程', preview()],
          ) +
          small(
            chosen && !dryAt(m, chosen)
              ? '請在陸地落旗。'
              : won
                ? '找到了！相差 ' + n(last.error) + ' 米。黃圈標示寶藏位置。'
                : last
                  ? '上次相差 ' +
                    n(last.error) +
                    ' 米，向 ' +
                    n(bearing(last.point, round.target)) +
                    '° 再試。'
                  : chosen
                    ? '旗位距離 B 約 ' + n(dist(chosen, b)) + ' 米。'
                    : '先觀察方位，或按提示取得一條方向線。',
          ) +
          (attempts.length > 1
            ? small(
                '最近五次誤差（米）　' +
                  attempts
                    .slice(-5)
                    .map((t) => n(t.error))
                    .join(' → '),
              )
            : ''),
      }
    },
    paint(g) {
      const [x, y] = round.anchors
      a.names(g, [x, y, chosen].filter(Boolean))
      if (hint >= 1) traceLine(g, [pos(x), pos(shift(x, a.v.w * 1.5, round.az))], gold, 3, [8, 7])
      if (hint >= 2) ring(g, pos(y), (round.b * W) / a.v.w, '#ffffff')
      if (hint >= 3) ring(g, pos(x), (round.d * W) / a.v.w, gold)
      for (const t of attempts.slice(-6)) pin(g, pos(t.point), '', ink, 6)
      if (chosen) {
        traceLine(g, [pos(x), pos(chosen)], 'white', 3, [6, 5])
        pin(g, pos(chosen), '旗', gold, 21)
      }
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
    lock = '',
    feedback = ''
  function prepare() {
    const r = random(site.x + level * 567)
    const index = (level + Math.floor(site.y / 15)) % 4
    const target =
      (Math.round(bearing(cams[index], site.top) / 2) * 2 + Math.floor(r() * 11) * 2 - 10 + 360) % 360
    answer = { index, az: target, fov: [54, 68, 84][level % 3] }
    goal = skyline(m, cams[index], target, answer.fov)
    selected = (index + 1) % 4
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
    selected = nearest(cams, p)
    feedback = ''
  }
  return {
    a,
    goal: '對照目標山線，找出拍攝點，再調方向和視角。選對機位，山線誤差在 1.5° 以內便達標。',
    help: '按 A 至 D 換機位。「朝向主峰」可先把山頂放在鏡頭中央。上圖是題目，下圖是你的取景。',
    key: names([
      ['鏡頭範圍', '#fff2ba'],
      ['目標山線', gold],
      ['機位', ink],
    ]),
    points: () => [cams[selected]],
    move,
    act(k, v) {
      feedback = ''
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
        if (selected === answer.index && delta <= 1.5) {
          if (!won) score++
          won = true
          feedback =
            '吻合！原機位 ' + 'ABCD'[answer.index] + '，方位 ' + answer.az + '°，視角 ' + answer.fov + '°。'
        } else if (selected !== answer.index) feedback = '試換機位。移動相機會改變兩座山的相對位置。'
        else {
          const angle = ((answer.az - az + 540) % 360) - 180
          feedback =
            '機位正確。' +
            (Math.abs(angle) > 1
              ? '向' + (angle > 0 ? '右' : '左') + '轉一點。'
              : answer.fov > fov
                ? '把水平視角調闊。'
                : '把水平視角收窄。')
        }
      }
    },
    controls: () =>
      row(...cams.map((p, i) => b('cam-' + i, 'ABCD'[i], { on: i === selected }))) +
      range('angle', '鏡頭方位', az, 0, 359, 1, '°') +
      range('fov', '水平視角', fov, 40, 96, 1, '°') +
      row(b('face', '朝向主峰'), b('ghost', '疊上目標', { on: show })) +
      row(b('check', '核對機位', { hot: true }), b('next', won ? '下一題' : '換題')),
    result() {
      view()
      return {
        success: won && selected === answer.index && delta <= 1.5,
        html:
          metrics(
            ['目前機位', 'ABCD'[selected]],
            ['山線誤差', delta.toFixed(2) + '°'],
            ['已解開', score + ' 題'],
          ) + note(feedback || '先找山線最高點，再看兩邊山肩。調整視角，讓山峰的寬度也吻合。'),
      }
    },
    paint(g) {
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
      '山線取自 60 米至 11.5 公里內各方向的最大地形仰角。深色為近景，淺色為遠景。兩幅圖用相同的壓縮刻度，按各方向仰角的均方根誤差比對。未計天氣或樓宇。機位及題目由 DD365 設定。',
  }
}
