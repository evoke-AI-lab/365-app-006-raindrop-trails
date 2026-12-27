import { routeStats, suggestRoute, bore, portals, dist, dryAt, signals, sampleLand } from './engine.js'
import { atlas, pin, ring, traceLine, label, ink, gold, sea, coral, profileChart, tint } from './atlas.js'
import { b, row, note, small, metrics, range, seg, names, nearest, n, lengthLabel } from './widgets.js'
const pct = (z) => z.toFixed(1) + '%'
const stats = (r) => lengthLabel(r.run) + ' · 最陡 ' + pct(r.steep)
export function hike(m, site) {
  const a = atlas(m, site),
    pos = a.pos,
    orig = [site.start, site.top],
    baseline = routeStats(m, orig)
  const targets = [1, 3, 6].map((w) => suggestRoute(m, site, w))
  const limit = Math.ceil((baseline.run * (site.name === '馬鞍山' ? 2.05 : 1.65)) / 50) * 50
  const best = Math.min(
    ...targets
      .map((path) => routeStats(m, path))
      .filter((r) => r.run <= limit && r.land)
      .map((r) => r.steep),
  )
  const aim = Math.ceil(best + Math.min(10, (baseline.steep - best) * 0.45))
  const history = []
  let points = orig,
    mode = 0,
    save = null,
    r = baseline,
    info = '',
    edited = -1
  function remember() {
    history.push(points)
    if (history.length > 60) history.shift()
  }
  function update(p) {
    points = p
    r = routeStats(m, points)
    info = ''
  }
  return {
    a,
    profile: () => r.rows,
    goal: '從 A 到山頂 B，全程不超過 ' + lengthLabel(limit) + '，最陡的 60 米坡度不超過 ' + aim + '%。',
    help: '按地圖加入轉折點，拖動白點改線。試沿等高線斜走，再比較較短的直線。',
    key: names([
      ['擬議路線', gold],
      ['最陡一段', '#ff7652'],
      ['已記下的路線', '#fafafa'],
    ]),
    points: () => points,
    handles: () => points.slice(1, -1),
    startDrag(k) {
      remember()
      edited = k + 1
    },
    move(p, k) {
      if (!dryAt(m, p)) {
        info = '請把轉折點放在陸地。'
        return
      }
      const next = points.slice()
      if (k != null) {
        if (dist(p, next[k]) < 15 || dist(p, next[k + 2]) < 15) return
        next[k + 1] = p
      } else if (mode === 1) {
        if (points.length <= 2) return
        const i = nearest(next.slice(1, -1), p) + 1
        if (dist(p, next[i]) > a.v.w * 0.07) {
          info = '請按近一點。'
          return
        }
        remember()
        next.splice(i, 1)
      } else {
        if (next.length >= 50 || next.some((q) => dist(q, p) < 15)) {
          info = '請在另一處落點，最多 48 個轉折點。'
          return
        }
        let low = Infinity,
          idx = 1
        for (let j = 1; j < points.length; j++) {
          const x = points[j - 1],
            y = points[j],
            increase = dist(p, x) + dist(p, y) - dist(x, y)
          if (increase < low) {
            idx = j
            low = increase
          }
        }
        remember()
        next.splice(idx, 0, p)
        edited = idx
      }
      update(next)
    },
    act(k, v) {
      if (k === 'mode') mode = v
      if (k === 'undo' && history.length) update(history.pop())
      if (k === 'direct') {
        remember()
        update(orig)
      }
      if (k === 'hint') {
        remember()
        update(targets[v])
        mode = 0
      }
      if (k === 'save') save = { points, r }
      if (k === 'recall' && save) {
        remember()
        update(save.points)
      }
    },
    controls: () =>
      seg('mode', ['加轉折點', '移除點'], mode) +
      row(
        b('undo', '上一步', { icon: 'Undo2', off: !history.length }),
        b('direct', '回直線', { icon: 'MoveRight' }),
        b('save', save ? '更新比較' : '記下比較', { icon: 'Bookmark' }),
      ) +
      small('選擇參考路線後，可拖動白點改道。') +
      row(b('hint-0', '短程優先'), b('hint-1', '平衡'), b('hint-2', '緩坡優先')) +
      (save ? row(b('recall', '取回比較線', { icon: 'RotateCcw' })) : ''),
    result() {
      const success = r.land && r.run <= limit && r.steep <= aim
      return {
        success,
        html:
          metrics(
            ['水平全長', lengthLabel(r.run)],
            ['累積上升', n(r.rise) + ' m'],
            ['最陡 60 m', pct(r.steep)],
          ) +
          note(
            info ||
              (!r.land
                ? '越過水面或無資料格，請改線。'
                : r.run > limit
                  ? '超出 ' + n(r.run - limit) + ' 米，試少繞一個彎。'
                  : success
                    ? '已達標。試再縮短路線，同時保留緩坡。'
                    : '沿紅色路段加一個彎，看看最大坡度有沒有減少。'),
          ) +
          profileChart(r.rows, false, r.worst) +
          small(
            '直線 ' +
              stats(baseline) +
              (save ? '　／　比較線 ' + stats(save.r) : '') +
              '。坡度是高差絕對值除以水平距離。每走 60 米升高 60 米，坡度就是 100%（45°）。',
          ),
      }
    },
    paint(g) {
      a.names(g, points, 3)
      if (save) traceLine(g, save.points.map(pos), 'white', 4, [10, 8])
      traceLine(g, points.map(pos), gold, 7)
      traceLine(
        g,
        r.rows
          .slice(0, r.worst + 1)
          .filter((t) => t.d >= r.rows[r.worst].d - 60)
          .map((t) => pos(t.p)),
        '#ff6949',
        9,
      )
      points.slice(1, -1).forEach((p, i) => pin(g, pos(p), '', i + 1 === edited ? gold : sea, 8))
      pin(g, pos(points[0]), 'A', ink, 20)
      pin(g, pos(site.top), 'B', coral, 20)
      label(g, site.name + ' · ' + n(m.at(...site.top)) + ' m', pos(site.top)[0], pos(site.top)[1] - 46)
    },
    limit:
      '參考路線按 60 米格網計算，以地形畫假想路線，沒有步道、封路、植被及土地用途資料。格網建議不保證最佳。切勿用來導航。',
  }
}
export function tunnel(m, site) {
  const a = atlas(m, site),
    pos = a.pos,
    lines = [portals(site, 0), portals(site, 1)]
  const initial = [8, 8]
  let index = initial.slice(),
    depth = 6,
    save = null,
    t
  function calc() {
    t = bore(m, lines[0][index[0]], lines[1][index[1]], depth)
  }
  calc()
  return {
    a,
    profile: () => t.rows,
    goal: '連起兩邊山腳。整條隧道須埋在地下，中間七成覆土至少 8 米，坡度不超過 4%。',
    help: '按左、右兩排的白點選入口和出口，可拖動 A 或 B。橙線為隧道中心線。',
    key: names([
      ['隧道中心線', '#ff9f43'],
      ['露頂', '#e94232'],
      ['可選洞口', '#fff'],
    ]),
    handles: () => [t.a, t.b],
    move(p, k) {
      const j = k ?? (p[0] > site.x ? 1 : 0)
      index[j] = nearest(lines[j], p)
      calc()
    },
    act(k, v) {
      if (k === 'portalA') index[0] = v
      if (k === 'portalB') index[1] = v
      if (k === 'depth') depth = v
      if (k === 'save') save = { t, index: index.slice(), depth }
      if (k === 'recall' && save) {
        index = save.index.slice()
        depth = save.depth
      }
      if (k === 'match') {
        const list = lines[1].map((p, j) => ({ j, t: bore(m, t.a, p, depth) }))
        list.sort((u, v) => Math.abs(u.t.grade) - Math.abs(v.t.grade))
        index[1] = list[0].j
      }
      calc()
    },
    controls: () =>
      range('portalA', '入口 A · 北至南', index[0], 0, 16) +
      range('portalB', '出口 B · 北至南', index[1], 0, 16) +
      range('depth', '兩端中心埋深', depth, 4, 24, 1, ' m') +
      row(
        b('match', '配對出口高度'),
        b('save', save ? '更新比較' : '記下比較', { icon: 'Bookmark' }),
        save ? b('recall', '取回') : '',
      ),
    result() {
      const notes = []
      if (!t.valid) notes.push('穿過水域或無資料格')
      if (t.low < 0) notes.push('有一段露頂')
      if (t.core < 8) notes.push('中段覆土不足')
      if (Math.abs(t.grade) > 4) notes.push('兩端高差太大')
      return {
        success: t.ok,
        html:
          metrics(
            ['隧道長度', lengthLabel(t.length)],
            ['坡度 A → B', pct(t.grade)],
            ['中段最薄', t.core.toFixed(1) + ' m'],
          ) +
          note(t.ok ? '通過本題的三項地形條件。' : notes.join('，') + '。') +
          profileChart(t.rows, true) +
          small(
            '直徑 6 米，圓柱體積 ' +
              n(t.volume) +
              ' m³。最厚覆土 ' +
              n(t.high) +
              ' 米。全段最薄 ' +
              t.low.toFixed(1) +
              ' 米。',
          ) +
          (save
            ? small(
                '比較線 ' +
                  lengthLabel(save.t.length) +
                  '，坡度 ' +
                  pct(save.t.grade) +
                  '，體積相差 ' +
                  n(Math.abs(t.volume - save.t.volume)) +
                  ' m³。',
              )
            : ''),
      }
    },
    paint(g) {
      a.names(g, [t.a, t.b, ...t.rows.filter((_, i) => i % 25 === 0).map((r) => r.p)])
      for (const side of lines) for (const p of side) pin(g, pos(p), '', sea, 6)
      if (save) traceLine(g, [pos(save.t.a), pos(save.t.b)], 'white', 4, [7, 6])
      traceLine(g, [pos(t.a), pos(t.b)], '#ffb350', 8, [14, 6])
      for (const r of t.rows)
        if (r.cover < 0) {
          g.fillStyle = '#eb402a'
          g.beginPath()
          g.arc(...pos(r.p), 6, 0, 7)
          g.fill()
        }
      for (const [i, p] of [t.a, t.b].entries()) {
        const [x, y] = pos(p)
        pin(g, [x, y], 'AB'[i], ink, 21)
        label(g, n(m.at(...p) - depth) + ' m', x + (i ? -80 : 80), y - 30)
      }
    },
    limit:
      '以每 7.5 米或更密的樣點檢查假想直線。覆土由隧道頂量至地面，體積不含豎井、出入口或施工損耗。未考慮岩性及地下水，僅供幾何教學。',
  }
}
export function towers(m, site) {
  const a = atlas(m, site),
    pos = a.pos,
    sample = sampleLand(m, a.v),
    cache = new Map()
  let posts = [],
    height = 30,
    res,
    selected = 0,
    info = '',
    save = null
  function recalc() {
    res = signals(m, sample, posts, height, cache)
  }
  recalc()
  function place(p, k) {
    if (!dryAt(m, p)) {
      info = '訊號塔要放在陸地上。'
      return
    }
    if (posts.some((q, i) => i !== k && dist(p, q) < 100)) {
      info = '兩座塔要相隔至少 100 米。'
      return
    }
    info = ''
    posts[k] = p
    selected = posts.length < 3 ? posts.length : k
    recalc()
  }
  return {
    a,
    goal: '用最多三座塔，讓至少 65% 的陸地樣點與一座塔直接通視。嘗試再減低塔高。',
    help: '按地圖依次放置三座塔，拖動塔或選好編號後按新位置。紫色區域由多座塔同時覆蓋。',
    key: names([
      ['可見', '#57f6d1'],
      ['重疊', '#ae90ff'],
      ['盲區', '#35405c'],
    ]),
    handles: () => posts,
    move: (p, k) => place(p, k ?? selected),
    act(k, v) {
      if (k === 'post' && v <= posts.length) selected = v
      if (k === 'height') {
        height = v
        recalc()
      }
      if (k === 'undo' && posts.length) {
        posts.pop()
        selected = posts.length
        recalc()
        info = ''
      }
      if (k === 'peak') place(site.top, selected)
      if (k === 'save') save = { height, posts: posts.length, percent: res.percent }
    },
    controls: () =>
      row(
        ...[0, 1, 2].map((i) =>
          b('post-' + i, '塔 ' + (i + 1), {
            icon: i < posts.length ? 'Radio' : i === posts.length ? 'Plus' : 'CircleDashed',
            on: selected === i,
            off: i > posts.length,
          }),
        ),
      ) +
      range('height', '各塔離地高度', height, 5, 100, 5, ' m') +
      row(
        b('peak', '放在主峰', { icon: 'Mountain' }),
        b('undo', '移走末塔', { off: !posts.length }),
        b('save', '記下比較', { off: !posts.length }),
      ),
    result() {
      const once = ((res.reach - res.overlap) / res.total) * 100
      const overlap = (res.overlap / res.total) * 100
      const meter =
        '<div class="coverage"><div class="reading"><h3>陸地通視比例</h3><b>' +
        pct(res.percent) +
        '</b></div>' +
        '<div class="signalBar" role="meter" aria-label="通視比例" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' +
        res.percent.toFixed(1) +
        '">' +
        '<i style="width:' +
        once +
        '%"></i><i style="width:' +
        overlap +
        '%"></i></div>' +
        '<div class="axis"><span>0%</span><b>目標 65%</b><span>100%</span></div></div>'
      return {
        success: res.percent >= 65,
        html:
          meter +
          metrics(
            ['可見樣點', n(res.reach)],
            ['重疊樣點', n(res.overlap)],
            ['盲區樣點', n(res.total - res.reach)],
          ) +
          note(
            info ||
              (!posts.length
                ? '按地圖放第一座塔，再觀察山脊背後的盲區。'
                : res.percent >= 65
                  ? '達標了。試把塔高調低，保留相同的通視比例。'
                  : '找出深色盲區，再從另一條山脊照顧它。'),
          ) +
          small(
            n(res.total) +
              ' 個陸地樣點中，有 ' +
              n(res.reach) +
              ' 個可見。' +
              res.each.map((v, i) => '塔 ' + (i + 1) + ' 單獨可見 ' + pct((v / res.total) * 100)).join('，'),
          ) +
          (save
            ? small('比較方案　' + save.posts + ' 座 × ' + save.height + ' 米，通視 ' + pct(save.percent))
            : ''),
      }
    },
    paint(g) {
      const pixels = new Array(sample.w * sample.h)
      sample.land.forEach(({ x, y }, i) => {
        pixels[y * sample.w + x] =
          res.counts[i] > 1 ? [173, 132, 250, 180] : res.counts[i] ? [58, 255, 215, 125] : [21, 25, 56, 139]
      })
      if (posts.length) {
        tint(g, sample.w, sample.h, (i) => pixels[i], true)
        // The coloured dots preserve the precise sample to which a count belongs.
        g.save()
        for (let i = 0; i < sample.land.length; i++) {
          const { x, y } = sample.land[i]
          g.fillStyle = res.counts[i] > 1 ? '#d8c3ff9c' : res.counts[i] ? '#b4fff486' : '#14234366'
          g.fillRect(x * 10 + 4, y * 10 + 4, 2, 2)
        }
        g.restore()
      }
      a.names(g, posts)
      if (!posts.some((p) => dist(p, site.top) < 210)) label(g, '▲ ' + site.name, ...pos(site.top), 19, ink)
      posts.forEach((p, i) => {
        const q = pos(p)
        ring(g, q, 33, i === selected ? gold : '#ffffff')
        pin(g, q, '' + (i + 1), i === selected ? gold : ink, 21)
        label(g, n(m.at(...p)) + ' m', q[0], q[1] + 52, 17)
      })
    },
    limit:
      '在 84 × 60 個格心中只計陸地，假設接收點離地 1.6 米。沿直線約每 15 米檢查地形。這是視線覆蓋練習，未計無線電傳播、樓宇及樹木。',
  }
}
