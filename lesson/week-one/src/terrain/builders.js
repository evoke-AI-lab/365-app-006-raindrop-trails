import {
  routeStats,
  suggestRoute,
  bore,
  portals,
  dist,
  dryAt,
  signals,
  sampleLand,
  signalProfile,
  sight,
  gridRef,
  gradient,
} from './engine.js'
import { labText } from '../../../text.js'
import { atlas, pin, traceLine, label, ink, gold, sea, coral, profileChart, tint } from './atlas.js'
import { b, row, note, small, metrics, range, seg, names, nearest, n, lengthLabel } from './widgets.js'
import { reading, hitCount } from './criteria.js'
import { covers, paintTowerTags, towerTags } from './tower-labels.js'
const pct = (z, limit = []) => reading(z, limit) + '%'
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
      .map((r) => r.steep)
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
    evidence: () => ({
      kind: 'trail',
      rows: r.rows,
      target: r.worst,
      route: r,
      points,
      baseline,
      inspector: '最陡一段',
    }),
    markers: () => [
      [points[0], 'A', ink],
      [site.top, 'B', coral],
    ],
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
        b('save', save ? '更新比較' : '記下比較', { icon: 'Bookmark' })
      ) +
      small('選擇參考路線後，可拖動白點改道。' + labText('labRouteUndo')) +
      row(b('hint-0', '短程優先'), b('hint-1', '平衡'), b('hint-2', '緩坡優先')) +
      (save ? row(b('recall', '取回比較線', { icon: 'RotateCcw' })) : ''),
    result() {
      const success = r.land && r.run <= limit && r.steep <= aim
      return {
        success,
        html:
          metrics(
            ['水平全長', reading(r.run / 1000, limit / 1000, 2) + ' km'],
            ['累積上升', n(r.rise) + ' m'],
            ['最陡 60 m', pct(r.steep, aim)]
          ) +
          note(
            info ||
              (!r.land
                ? '越過水面或無資料格，請改線。'
                : r.run > limit
                  ? '超出 ' + reading(r.run - limit, 0, 0) + ' 米，試少繞一個彎。'
                  : success
                    ? '已達標。試再縮短路線，同時保留緩坡。'
                    : '沿紅色路段加一個彎，看看最大坡度有沒有減少。')
          ) +
          profileChart(r.rows, false, r.worst) +
          small(
            '端點高差 ' +
              n(Math.abs(r.rise - r.drop)) +
              ' m，沿線平均坡度 ' +
              gradient(r.run, r.rise - r.drop) +
              '。直線 ' +
              stats(baseline) +
              (save ? '　／　比較線 ' + stats(save.r) : '') +
              '。坡度是高差絕對值除以水平距離。每走 60 米升高 60 米，坡度就是 100%（45°）。'
          ),
      }
    },
    paint(g, sliding, compact, layer) {
      if (layer !== 'model') a.names(g, points, 3)
      if (save) traceLine(g, save.points.map(pos), 'white', 4, [10, 8])
      traceLine(g, points.map(pos), gold, 7)
      traceLine(
        g,
        r.rows
          .slice(0, r.worst + 1)
          .filter((t) => t.d >= r.rows[r.worst].d - 60 - 1e-7)
          .map((t) => pos(t.p)),
        '#ff6949',
        9
      )
      points.slice(1, -1).forEach((p, i) => pin(g, pos(p), '', i + 1 === edited ? gold : sea, 8))
      if (layer === 'model') return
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
    evidence: () => ({
      kind: 'tunnel',
      rows: t.rows,
      bore: t,
      depth,
      target: t.coreIndex,
      inspector: '中段最薄',
    }),
    markers: () => [
      [t.a, 'A', ink],
      [t.b, 'B', coral],
    ],
    goal: '連起兩邊山腳。整條隧道須埋在地下，中間七成覆土至少 8 米，坡度絕對值不超過 4%。',
    help: '按左、右兩排的白點選入口和出口，可拖動 A 或 B。「配對出口高度」只選最接近的出口高度，仍須檢查全段覆土。',
    key: names([
      ['隧道中心線', '#ff9f43'],
      ['! 露頂', '#c83a26'],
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
        const difference = ({ t }) => Math.abs(t.rows[0].line - t.rows.at(-1).line)
        list.sort((u, v) => difference(u) - difference(v) || Math.abs(u.t.grade) - Math.abs(v.t.grade))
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
        save ? b('recall', '取回') : ''
      ),
    result() {
      const notes = []
      if (!t.valid) notes.push('穿過水域或無資料格')
      if (t.low < 0)
        notes.push('距 A ' + n(t.rows[t.lowIndex].d) + ' 米附近露頂 ' + reading(-t.low, 0) + ' 米')
      if (t.core < 8) notes.push('中段覆土不足')
      if (Math.abs(t.grade) > 4) notes.push('坡度超出 4%，請移動洞口')
      return {
        success: t.ok,
        html:
          metrics(
            ['隧道長度', lengthLabel(t.length)],
            ['坡度 A → B', pct(t.grade, [-4, 4])],
            ['中段最薄', reading(t.core, [0, 8]) + ' m']
          ) +
          note(t.ok ? '通過本題的三項地形條件。' : notes.join('，') + '。') +
          profileChart(t.rows, true, t.lowIndex) +
          small(
            '直徑 6 米，圓柱體積 ' +
              n(t.volume) +
              ' m³。最厚覆土 ' +
              n(t.high) +
              ' 米。全段最薄 ' +
              reading(t.low, 0) +
              ' 米。'
          ) +
          (save
            ? small(
                '比較線 ' +
                  lengthLabel(save.t.length) +
                  '，坡度 ' +
                  pct(save.t.grade, [-4, 4]) +
                  '，體積相差 ' +
                  n(Math.abs(t.volume - save.t.volume)) +
                  ' m³。'
              )
            : ''),
      }
    },
    paint(g, sliding, compact, layer) {
      if (layer !== 'model') a.names(g, [t.a, t.b, ...t.rows.filter((_, i) => i % 25 === 0).map((r) => r.p)])
      if (layer !== 'model') for (const side of lines) for (const p of side) pin(g, pos(p), '', sea, 6)
      if (save) traceLine(g, [pos(save.t.a), pos(save.t.b)], 'white', 4, [7, 6])
      traceLine(g, [pos(t.a), pos(t.b)], '#ffb350', 8, [14, 6])
      for (const r of t.rows)
        if (r.cover < 0) {
          g.fillStyle = '#eb402a'
          g.beginPath()
          g.arc(...pos(r.p), 6, 0, 7)
          g.fill()
        }
      if (layer === 'model') return
      // Mark the same worst exposure on the plan and miniature profile.
      // Keep the badge clear of both rows of selectable portals.
      if (t.low < 0) {
        const point = pos(t.rows[t.lowIndex].p)
        const [x, y] = point
        const dx = x - pos(t.a)[0] < 36 ? 42 : pos(t.b)[0] - x < 36 ? -42 : 0
        const badge = [x + dx, y + (y > 485 ? -47 : 47)]
        traceLine(g, [point, badge], 'white', 2.5)
        pin(g, badge, '!', '#922d1d', compact ? 22 : 17)
      }
      for (const [i, p] of [t.a, t.b].entries()) {
        const [x, y] = pos(p)
        pin(g, [x, y], 'AB'[i], ink, 21)
        label(g, n(m.at(...p) - depth) + ' m', x + (i ? -80 : 80), y - 30)
      }
    },
    limit:
      '以 15 米格網逐格檢查隧道頂至地面的距離，包括格內極值及中段兩端。驚嘆號標出露頂最深處。較細格網可顯示更多窄谷。體積不含豎井、出入口或施工損耗。未考慮岩性及地下水，僅供幾何教學。',
  }
}
export function towers(m, site) {
  const a = atlas(m, site),
    pos = a.pos,
    sample = sampleLand(m, a.v),
    cache = new Map()
  const clampPost = (k) => Math.max(0, Math.min(posts.length - 1, k))
  let posts = [],
    height = 30,
    res,
    selected = 0,
    info = '',
    drag = null,
    tags = [],
    save = null,
    receiver = null,
    source = 0,
    testing = false,
    ray = null
  const post = () => posts[source] || site.top
  function example(clear) {
    const from = post()
    let pick = null,
      best = -Infinity
    for (let i = 0; i < sample.land.length; i += 5) {
      const { p, x, y } = sample.land[i],
        d = dist(from, p)
      if (x < 6 || x > 77 || y < 6 || y > 53 || d < 600 || d > 2500 || sight(m, from, p, height) !== clear)
        continue
      const f = signalProfile(m, from, p, height),
        r = f.rows[f.target]
      const rank =
        (clear
          ? -Math.abs(d - 1500) / 12
          : Math.min(140, -r.gap) - Math.abs(r.d / d - 0.55) * 230 - Math.abs(d - 1600) * 0.026) -
        Math.max(0, 450 - dist(p, site.top))
      if (rank > best) {
        pick = p
        best = rank
      }
    }
    if (!pick)
      pick = sample.land.find(({ p }) => dist(from, p) > 70 && sight(m, from, p, height) === clear)?.p
    if (pick) {
      receiver = pick
      ray = null
      info = ''
    } else info = clear ? '這座塔目前沒有可供比較的通視樣點。' : '這座塔目前沒有可供比較的遮擋樣點。'
  }
  function evidence() {
    if (!receiver) example(false)
    if (!receiver) example(true)
    if (!ray) ray = signalProfile(m, post(), receiver, height)
    return {
      ...ray,
      inspector: ray.clear ? labText('labRayMid') : '遮擋最深',
      source,
      preview: !posts.length,
      testing,
      posts,
      res,
    }
  }
  function choose(p) {
    const near = sample.land[nearest(samples, p)].p
    if (dist(p, near) > 44) {
      info = '請在陸地選一個樣點。'
      return
    }
    if (dist(post(), near) < 45) {
      info = '請選離塔較遠的樣點。'
      return
    }
    receiver = near
    ray = null
    info = ''
  }
  const samples = sample.land.map((t) => t.p)
  function recalc() {
    source = clampPost(source)
    if (receiver && dist(post(), receiver) < 45) receiver = null
    ray = null
    res = signals(m, sample, posts, height, cache)
  }
  recalc()
  function place(p, k) {
    if (!dryAt(m, p)) {
      info = labText('labTowerLand')
      return
    }
    if (posts.some((q, i) => i !== k && dist(p, q) < 100)) {
      info = labText('labTowerGap')
      return
    }
    info = ''
    posts[k] = p
    source = k
    selected = posts.length < 3 ? posts.length : k
    recalc()
  }
  function cancelDrag() {
    if (!drag) return false
    posts = drag.posts
    selected = drag.selected
    source = drag.source
    receiver = drag.receiver
    ray = drag.ray
    res = drag.res
    drag = null
    info = ''
    return true
  }
  return {
    a,
    evidence,
    markers: () => [
      ...posts.map((p, i) => [p, String(i + 1), i === (testing ? source : selected) ? gold : ink, height]),
      ...(testing ? [[evidence().point, 'P', coral]] : []),
    ],
    get previewing() {
      return !!drag
    },
    get previewHeight() {
      return height
    },
    get hasPosts() {
      return !!posts.length
    },
    get testing() {
      return testing
    },
    coverageAt(p) {
      if (!posts.length) return ''
      const index = nearest(samples, p)
      if (dist(samples[index], p) > 44) return '附近沒有陸地樣點'
      const count = res.counts[index]
      return count ? '最近樣點可見 ' + count + ' 座塔' : '最近樣點位於盲區'
    },
    goal: '用最多三座塔，讓至少 65% 的陸地樣點與一座塔直接通視。嘗試再減低塔高。',
    help: labText('labPostHelp'),
    key: names([
      ['• 單塔', '#57f6d1'],
      ['＋ 重疊', '#ae90ff'],
      ['− 盲區', '#35405c'],
    ]),
    handles: () => (testing ? [evidence().point] : posts),
    tagAt(point) {
      if (testing) return -1
      return tags.find(tag => covers(tag, point))?.index ?? -1
    },
    points: () => (testing ? [...posts, evidence().point] : posts),
    move: (p, k) => (testing ? choose(p) : place(p, k ?? selected)),
    // Keep live coverage during a drag, but commit only the released point.
    // A rejected drop must not leave the tower at an intermediate preview.
    startDrag() {
      if (!testing) drag = { posts: posts.slice(), selected, source, receiver, ray, res }
    },
    cancelDrag,
    endDrag(p, k) {
      if (testing) return choose(p)
      cancelDrag()
      place(p, k)
    },
    stop() {
      cancelDrag()
      info = ''
    },
    act(k, v) {
      info = ''
      if (k === 'testpoint') {
        testing = Boolean(v)
        if (testing) evidence()
      }
      if (k === 'example') {
        testing = true
        example(Boolean(v))
      }
      if (k === 'post' && v <= posts.length) {
        selected = v
        if (v < posts.length) {
          source = v
          recalc()
        } else testing = false
      }
      if (k === 'height') {
        height = v
        recalc()
      }
      if (k === 'undo' && posts.length) {
        posts.pop()
        selected = posts.length
        recalc()
      }
      if (k === 'peak') place(site.top, selected)
      if (k === 'save') save = { height, posts: posts.length, percent: res.percent }
    },
    controls: () =>
      row(
        ...[0, 1, 2].map((i) =>
          b('post-' + i, '塔 ' + (i + 1), {
            icon: i < posts.length ? 'Radio' : i === posts.length ? 'Plus' : 'CircleDashed',
            on: testing ? source === i && i < posts.length : selected === i,
            off: i > posts.length,
          })
        )
      ) +
      range('height', '各塔離地高度', height, 5, 100, 5, ' m') +
      row(
        b('peak', '放在主峰', { icon: 'Mountain' }),
        b('undo', '移走末塔', { off: !posts.length }),
        b('save', '記下比較', { off: !posts.length })
      ) +
      (testing
        ? row(b('example-0', '找遮擋點'), b('example-1', '找通視點'), b('testpoint-0', '返回放塔'))
        : ''),
    result() {
      const slice = testing ? evidence() : null
      const r = slice?.rows[slice.target]
      const detail = slice
        ? '<div class="receiver"><div class="reading"><h3>' +
          (posts.length ? '塔 ' + (source + 1) : '主峰試算') +
          ' → 樣點 P</h3><b>' +
          (slice.clear ? '通視' : '受阻') +
          '</b></div>' +
          small(
            'P ' +
              gridRef(receiver) +
              '　相距 ' +
              n(dist(post(), receiver)) +
              ' m。' +
              (slice.rows.length < 3
                ? '中間未有取樣點。'
                : '距塔 ' +
                  n(r.d) +
                  (r.gap === 0
                    ? ' m 處，模型視線與地面相切。'
                    : ' m 處，地面' +
                      (slice.clear ? '低於' : '高於') +
                      '視線' +
                      (Math.abs(r.gap) < 0.001 ? '不足 0.001' : ' ' + reading(Math.abs(r.gap), 0)) +
                      ' m。')) +
              labText('labRayEnds') +
              (!posts.length ? '試算未計入覆蓋率。' : '')
          ) +
          '</div>'
        : ''
      const needed = hitCount(res.total),
        met = res.reach >= needed
      const once = ((res.reach - res.overlap) / res.total) * 100
      const overlap = (res.overlap / res.total) * 100
      const meter =
        '<div class="coverage"><div class="reading"><h3>陸地通視比例</h3><b>' +
        pct(res.percent, 65) +
        '</b></div>' +
        '<div class="signalBar" role="meter" aria-label="通視比例" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' +
        res.percent.toFixed(4) +
        '">' +
        '<i style="width:' +
        once +
        '%"></i><i style="width:' +
        overlap +
        '%"></i></div>' +
        '<div class="axis"><span>0%</span><b>目標 65%</b><span>100%</span></div></div>'
      return {
        success: !drag && met,
        warning: drag ? '' : info,
        html:
          detail +
          meter +
          metrics(
            ['可見樣點', n(res.reach)],
            ['重疊樣點', n(res.overlap)],
            ['盲區樣點', n(res.total - res.reach)]
          ) +
          note(
            drag ? labText('labDragPreview') : testing
              ? labText('labSectionAdvice')
              : !posts.length
                ? '按地圖放第一座塔，再觀察山脊背後的盲區。'
                : met
                  ? height === 5 ? labText('labTowerMin') : '達標了。試把塔高調低，保留相同的通視比例。'
                  : '還差 ' + n(needed - res.reach) + ' 個樣點。試在另一條山脊覆蓋盲區。'
          ) +
          small(
            n(res.total) +
              ' 個陸地樣點中，有 ' +
              n(res.reach) +
              ' 個可見，至少需 ' +
              n(needed) +
              ' 個。' +
              res.each.map((v, i) => '塔 ' + (i + 1) + ' 單獨可見 ' + pct((v / res.total) * 100)).join('，')
          ) +
          (save
            ? small('比較方案　' + save.posts + ' 座 × ' + save.height + ' 米，通視 ' + pct(save.percent, 65))
            : ''),
      }
    },
    paint(g, sliding, compact, layer, _study, view = { x: 0, y: 0, zoom: 1 }, obstacles = []) {
      if (posts.length && layer !== 'contours') {
        const pixels = new Array(sample.w * sample.h)
        sample.land.forEach(({ x, y }, i) => {
          pixels[y * sample.w + x] =
            res.counts[i] > 1 ? [173, 132, 250, 180] : res.counts[i] ? [58, 255, 215, 125] : [21, 25, 56, 139]
        })
        tint(g, sample.w, sample.h, (i) => pixels[i], true)
        if (layer === 'model') return
        // Use a distinct glyph at the centre of each receiver cell so that
        // overlaps and blind spots remain readable in monochrome.
        g.save()
        for (let i = 0; i < sample.land.length; i++) {
          const { x, y } = sample.land[i]
          const left = x * 10 + 5,
            top = y * 10 + 5
          const count = res.counts[i]
          if (count === 1) {
            g.beginPath()
            g.fillStyle = '#063a426b'
            g.arc(left, top, 1.15, 0, 2 * Math.PI)
            g.fill()
          } else {
            g.fillStyle = count ? '#37265e8c' : '#ffffff78'
            g.fillRect(left - 2.4, top - 0.7, 4.8, 1.4)
            if (count) g.fillRect(left - 0.7, top - 2.4, 1.4, 4.8)
          }
        }
        g.restore()
      }
      if (layer === 'model') return
      const f = testing ? evidence() : null
      if (f) traceLine(g, [pos(f.from), pos(receiver)], '#ffdc68', 4, [10, 7])
      const avoid = f ? f.rows.filter((r, i) => i % 10 === 0).map((r) => r.p) : []
      a.names(g, [...posts, site.top, ...avoid, ...(f ? [receiver] : [])])
      g.save()
      g.translate(view.x, view.y)
      g.scale(1 / view.zoom, 1 / view.zoom)
      const screen = p => pos(p).map((v, i) => (v - (i ? view.y : view.x)) * view.zoom)
      const reserved = [
        ...obstacles,
        { x: 795, y: 43, w: 100, h: 100 },
        { x: 155, y: 570, w: 340, h: 75 },
      ]
      const [sx, sy] = screen(site.top)
      if (!posts.some((p) => dist(p, site.top) < 210) && sx >= 0 && sy >= 0 && sx <= 840 && sy <= 600) {
        reserved.push({ x: sx, y: sy, w: 245, h: 155 })
        if (!posts.length && testing) pin(g, [sx, sy], '塔', gold, 21)
        else pin(g, [sx, sy], '', ink, 7)
        label(
          g,
          '▲ ' + site.name + '  ' + n(m.at(...site.top)) + ' m',
          sx,
          sy + (testing ? (screen(receiver)[1] < sy ? 50 : -50) : -32),
          compact ? 25 : 18,
          ink
        )
      }
      const entries = posts.map((p, index) => ({
        index,
        key: String(index + 1),
        point: screen(p),
        fill: index === (testing ? source : selected) ? gold : ink,
        elevation: n(m.at(...p)) + ' m',
      }))
      if (f) {
        const point = screen(f.rows[f.target].p)
        if (!f.clear && layer !== 'contours') {
          pin(g, point, '', coral, 9)
          reserved.push({ x: point[0], y: point[1], w: 25, h: 25 })
        }
        entries.push({ point: screen(receiver), key: 'P', fill: coral })
      }
      tags = towerTags(entries, compact, reserved)
      paintTowerTags(g, tags)
      g.restore()
    },
    limit:
      '在 84 × 60 個格心中只計陸地，假設接收點離地 1.6 米。沿每條視線逐格檢查 15 米地形。換用更細的格網，窄山脊可能擋住更多樣點，改變達標結果。這是視線覆蓋練習，未計無線電傳播、樓宇及樹木。',
  }
}
