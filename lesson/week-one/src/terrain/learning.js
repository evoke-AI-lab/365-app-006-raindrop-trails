import { icon } from '../dom.js'
import { labText } from '../../../text.js'
import { studyDraft, saveToNotebook, writingCount } from './study-drafts.js'
import { sketchModel, sketchFor, sketchResult } from './sketch.js'
import { esc } from './widgets.js'
import { topics, sources, exercise, mark } from './syllabus.js'
const sections = [
  ['地圖研習', '先定位，再量度和解釋地勢。', [5, 0, 7]],
  ['必修課題', '管理河流和海岸環境', [3, 4]],
  ['延伸探究', '用地圖技能分析其他情境。', [2, 1, 6]],
]
export function curriculum(catalog) {
  return `<section class="syllabus sources">
    <div class="pageHead"><div><h1>HKDSE 地理課題對照</h1>
      <p>選一項練習，先讀圖作答，再換視圖核對。按「記錄」可把答案和圖證存到觀察簿。</p></div>
      <button data-a="back" class="teachingBack">${icon('ArrowLeft', 16)}回任務總覽</button></div>
    <div class="courses">${sections
      .map(
        ([title, note, items], j) =>
          `<article><div class="courseTitle">${icon(['Map', 'Droplets', 'Telescope'][j], 23)}<h2>${title}</h2></div>
      <p>${note}</p>
      ${items
        .map(
          (i) => `<button data-a="lesson-${i}"><span>T0${i + 1}　${catalog[i][0]}</span>
      <b>${topics[i][1]} ${icon('ArrowUpRight', 17)}</b><small>${topics[i][2]}</small></button>`,
        )
        .join('')}
      ${j === 1 ? `<button data-a="quests"><span>Q01 – Q07　七站挑戰</span><b>從山脊到水塘 ${icon('ArrowUpRight', 17)}</b><small>追蹤支流匯合、集水面積和水塘入流。</small></button>` : ''}
      </article>`,
      )
      .join('')}</div>
    <div class="guideReferences"><div><h2>怎樣配合課本？</h2>
    <p>讀到河盆和分水嶺，可先用 T04 預測水流去向。讀到填海和海岸管理，再用 T05 對照舊地圖。牛津《高中活學地理》第三版（2024 年重印）第 2 章的延伸閱讀以第 65 頁的市區防洪策略為例。可用 T04 的流量圖討論截留的作用。各校用書和章次可能不同。</p>
    <p>2027 年考評局大綱列明，兩卷可採用香港 1:20 000、1:5 000 地形圖或簡圖。本程式自繪教學圖，可縮放，請用圖上比例尺。六位數座標只適用於本圖的香港 1980 方格網。</p>
    <p>題目由 Open Starling 365 編寫。訊號塔、日照和隧道用於應用讀圖技能。模型不能代替實地考察，練習結果也不代表考試分數。</p></div>
    <div><h2>課程和出版資料</h2>${sources.map(([t, url]) => `<a href="${url}" target="_blank" rel="noreferrer noopener">${esc(t)} ${icon('ExternalLink', 14)}</a>`).join('')}</div></div>
  </section>`
}
const proofName = {
  section: '剖面',
  model: '立體地形',
  contours: '分界及水路',
  dial: '量角器',
  pair: '並排地圖',
}
function writingField(key, label, placeholder, limit) {
  return `<textarea data-writing="${key}" aria-label="${esc(label)}" aria-describedby="${key}Count"
    rows="3" maxlength="${limit}" placeholder="${esc(placeholder)}"></textarea>
    <div id="${key}Count" class="writingCount"><span></span><strong role="status"></strong></div>`
}
function input(q, s) {
  if (q.mode === 'choice')
    return `<div class="answers" role="group" aria-labelledby="ask">${q.labels
      .map(
        (item, i) => `<button data-a="choose-${i}" aria-pressed="${s.answer === String(i)}">
    <i>${'ABC'[i]}</i>${esc(item)}</button>`,
      )
      .join('')}</div>`
  return `<div class="numeric">${q.index === 6 ? '<button type="button" class="signToggle" data-a="sign" aria-label="切換正負值" title="切換正負值">±</button>' : ''}<input class="reply" type="text" inputmode="${q.mode === 'number' ? 'decimal' : 'numeric'}" maxlength="12"
     aria-label="${esc(q.ask)}" autocomplete="off" placeholder="${q.mode === 'grid' ? '六位數' : '你的答案'}" value="${esc(s.answer)}"><small>${q.unit}</small></div>`
}
export function studyFor(root, tool, session, deck, i, update, changed, scroll) {
  const $ = (s) => root.querySelector(s),
    view = session.view
  const panel = $('.panel'),
    el = $('.learning'),
    toggle = $('[data-a=learn]'),
    title = $('.panel h2')
  const heading = title.innerHTML
  let saved = null,
    q = null,
    state = null
  let sketch
  const answer = () =>
    state.answer === '' ? '' : q.mode === 'choice' ? q.labels[Number(state.answer)] || '' : state.answer
  function begin() {
    if (saved) return
    if (tool.clock?.().playing) tool.act('start')
    saved = {
      view: { ...view, orbit: { ...view.orbit } },
      testing: tool.testing,
      divide: tool.divide,
      scroll: $('.inspector').scrollTop,
    }
    if (i === 2) tool.act('testpoint', 1)
    if (tool.divide) tool.act('divide')
    if (tool.coast) tool.practicePair(true)
    q = exercise(i, tool)
    const model = [0, 2, 6].includes(i) ? sketchModel(tool.evidence()) : null
    state = studyDraft(session, q, model, i === 0 ? tool.points() : null)
    view.study = { q, state, model }
    Object.assign(view, {
      zoom: 1,
      x: 0,
      y: 0,
      measure: false,
      sample: null,
      scrub: null,
      grid: true,
      style: 'relief',
    })
    for (const n of panel.querySelectorAll('.inspector > :not(.learning)')) n.hidden = true
    $('.goal span').textContent = topics[i][2] + '先作答，再看參考解釋。'
    panel.classList.add('studying')
    title.innerHTML = icon('GraduationCap', 19) + 'DSE 練習'
    toggle.innerHTML = icon('ArrowLeft', 14) + '返回實驗'
    toggle.setAttribute('aria-pressed', 'true')
    el.hidden = false
    el.innerHTML = `<div class="lessonTopic"><small>${q.unitTag}　·　原創練習</small>
      <h3>${q.topic}</h3><p>${q.concept}</p></div>
      ${
        model
          ? `<div class="sketch"><button data-a="sketch" aria-controls="sketchPanel" aria-expanded="false">${icon('Pencil', 16)}試畫地形剖面${icon('ChevronDown', 16)}</button>
      <div id="sketchPanel" class="sketchBody" hidden></div></div>`
          : ''
      }
      <div class="quiz">
        <h4 id="ask"><span>1</span>${esc(q.ask)}</h4>
        <p class="givens">${esc(q.intro)}</p>
        ${input(q, state)}
        <div class="quizButtons"><button data-a="assess" class="hot">${icon('Check', 16)}核對答案</button>
          <button data-a="tip" aria-expanded="false">${icon('Lightbulb', 15)}提示</button></div>
        <p class="tip" hidden>${esc(q.hint)}</p>
        <div class="graded" role="status"></div>
      </div>
      <div class="reason"><h4 id="explain"><span>2</span>${esc(q.explain)}</h4>
      ${writingField('note', q.explain, '試寫一句，引用圖上數據。', 180)}
      <p class="creditNote">文字解釋由你自評。${labText('labDseSession')}</p>
      <button class="showAnswer" data-a="showproof">${icon('BookOpen', 16)}<b></b>${icon('ChevronDown', 16)}</button>
      <div class="proof"><p>${esc(q.solution)}</p>
      <button data-a="proofview">查看${i === 7 ? '方位圖' : i === 2 ? labText('labSignalProfile') : proofName[q.proof]} ${icon('ArrowUpRight', 15)}</button></div></div>
      ${
        q.supplement
          ? `<div class="application reason">
        <h4><span>3</span>${q.supplement.title}</h4>
        <p class="givens">${esc(q.supplement.data)}</p>
        <button data-a="appliedview">${q.supplement.button}${icon('ArrowUpRight', 16)}</button>
        <p class="extraAsk">${esc(q.supplement.ask)}</p>
        ${writingField('application', q.supplement.ask, '寫出你的判斷和理據。', 240)}
        <details><summary>對照參考思路</summary><p>${esc(q.supplement.answer)}</p></details>
      </div>`
          : ''
      }
      <div class="paperTools">
      <button data-a="printstudy-blank">${icon('Printer', 15)}列印學習紙</button>
      <button data-a="printstudy-both" title="列印學習紙及參考答案">附參考答案</button>
      </div>
      <button class="quiet lessonEnd" data-a="endstudy">${icon('ArrowLeft', 15)}返回實驗，改動設定再試</button>`
    sketch = model ? sketchFor(el, view.study, deck, update, scroll) : null
    view.study.pick = sketch?.pick
    const answerField = el.querySelector('.reply')
    if (answerField) {
      answerField.oninput = () => {
        state.answer = answerField.value
        state.checked = false
        feedback()
      }
      answerField.onkeydown = (e) => {
        if (e.key === 'Enter' && !e.isComposing) {
          e.preventDefault()
          check()
        }
      }
    }
    for (const field of el.querySelectorAll('textarea[data-writing]')) {
      const key = field.dataset.writing
      const [progress, warning] = field.nextElementSibling.children
      // Announce the limit once, without reading the count aloud on every key.
      const updateCount = () => {
        const full = field.value.length >= field.maxLength
        const text = writingCount(field.value, field.maxLength)
        progress.textContent = full ? '' : text
        if (warning.textContent !== (full ? text : '')) warning.textContent = full ? text : ''
      }
      field.value = state[key]
      field.oninput = () => {
        state[key] = field.value
        updateCount()
      }
      updateCount()
    }
    feedback()
    if (q.pair && state.shown && !tool.divide) tool.act('divide')
    deck.select(q.lens)
    changed(true)
    $('.inspector').scrollTop = 0
    scroll()
  }
  function feedback(showHint) {
    const result = state.checked ? mark(q, state.answer) : null
    // A retry includes the same hint. Keep a single copy in the live feedback.
    const tip = $('.tip')
    const expanded = showHint ?? (result === false || !tip.hidden)
    tip.hidden = !expanded || result === false
    $('[data-a=tip]').setAttribute('aria-expanded', String(expanded))
    const box = $('.graded')
    box.hidden = !state.checked
    box.className = 'graded ' + (result ? 'correct' : 'tryAgain')
    box.textContent = !state.checked
      ? ''
      : result
        ? '判斷正確。試用圖上證據解釋。'
        : result == null
          ? '請先' + (q.mode === 'choice' ? '選擇一項。' : '填寫有效數值。')
          : '再想一想。' + (expanded ? q.hint : '')
    $('.proof').hidden = !state.shown
    const b = $('.showAnswer')
    b.querySelector('b').textContent = state.shown ? '收起參考解釋' : '查看參考解釋'
    b.setAttribute('aria-expanded', String(state.shown))
    update()
  }
  function end(refresh = true) {
    if (!saved) return
    if (i === 2) tool.act('testpoint', Number(saved.testing))
    if (i === 3 && saved.divide !== tool.divide) tool.act('divide')
    if (tool.coast) tool.practicePair(false)
    sketch = null
    delete view.study
    Object.assign(view, saved.view)
    tool.setLens?.(view.lens)
    const previous = saved.scroll
    saved = null
    for (const n of panel.querySelectorAll('.inspector > :not(.learning)')) n.hidden = false
    $('.goal span').textContent = tool.goal
    panel.classList.remove('studying')
    title.innerHTML = heading
    toggle.setAttribute('aria-pressed', 'false')
    toggle.innerHTML = icon('GraduationCap', 16) + 'DSE 練習'
    el.hidden = true
    el.textContent = ''
    if (refresh) {
      changed(false)
      deck.select(view.lens)
      $('.inspector').scrollTop = previous
      toggle.focus({ preventScroll: true })
      scroll()
    }
  }
  function check() {
    state.checked = true
    feedback()
    if (q.pair && mark(q, state.answer)) show(true)
  }
  function show(yes) {
    state.shown = yes
    if (view.lens === 'section') deck.sync()
    if (q.pair) {
      if (tool.divide !== yes) tool.act('divide')
      deck.select('contours')
    }
    feedback()
  }
  return {
    end,
    begin,
    get open() {
      return !!saved
    },
    recorded() {
      if (saved) saveToNotebook(state)
    },
    append(detail) {
      if (!saved) return detail
      detail.settings.unshift('DSE 原創練習 · ' + q.topic)
      const choice = answer(),
        ok = mark(q, state.answer)
      detail.comments.push(
        q.intro +
          ' ' +
          q.ask +
          '　作答 ' +
          (choice || '未填') +
          (state.checked && ok != null ? (ok ? '（正確）' : '（待修訂）') : ''),
      )
      if (state.plot?.values.some((v) => v != null))
        detail.comments.push(sketchResult(view.study.model, state.plot.values, state.plot.compare))
      if (state.note.trim()) detail.comments.push('我的解釋　' + state.note.trim())
      if (state.application?.trim())
        detail.comments.push(
          q.supplement.title + '　' + q.supplement.data + '　作答 ' + state.application.trim(),
        )
      return detail
    },
    action(k, v) {
      if (k === 'learn') {
        saved ? end() : begin()
        return true
      }
      if (!saved) return false
      if (sketch?.action(k)) return true
      if (k === 'sign' && q.index === 6) {
        const field = el.querySelector('.reply')
        const value = field.value.normalize('NFKC').trim()
        field.value = /^[-−]/.test(value) ? value.slice(1) : '-' + value
        field.oninput()
        field.focus({ preventScroll: true })
        return true
      }
      if (k === 'choose') {
        state.answer = v
        state.checked = false
        for (const b of el.querySelectorAll('.answers button'))
          b.setAttribute('aria-pressed', String(b.dataset.a === 'choose-' + v))
        feedback()
      } else if (k === 'assess') check()
      else if (k === 'tip') {
        feedback($('[data-a=tip]').getAttribute('aria-expanded') !== 'true')
      } else if (k === 'showproof') show(!state.shown)
      else if (k === 'proofview' || k === 'appliedview') {
        if (!tool.coast) Object.assign(view, { zoom: 1, x: 0, y: 0, sample: null, scrub: null })
        else tool.act('center')
        deck.select(k === 'proofview' ? q.proof : q.supplement.lens)
        scroll('proof')
      } else if (k === 'endstudy') end()
      else return false
      update()
      return true
    },
  }
}
