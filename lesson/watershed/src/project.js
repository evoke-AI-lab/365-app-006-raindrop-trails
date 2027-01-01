import { $, button as btn, esc, sheet } from './ui.js'
import { activityName, paperState, renderMap } from './cards.js'
import { assignmentCode } from './practice.js'
import { labText } from '../../text.js'
import { credit } from './elevation.js'
// The private activity, guesses and solutions stay off the board. Draw a
// fresh contour map exactly as for the blank student sheet, even mid-answer.
export function project(m, s, type, begin) {
  const draw = type === 'draw'
  const same = s.task === type
  const topic = draw ? '哪些地方的雨水會流經 P？' : '兩滴雨會在途中相遇嗎？'
  const clue = draw
    ? '沿山脊圈出上游範圍，再選擇一個圈外位置加以解釋。'
    : '先找出山脊和山谷，再預測兩條水路會否經過同一個陸地方格。'
  const code = assignmentCode(s, draw)
  if (!code) return
  const name = esc(s.site.name)
  const clear = paperState(s, draw, false)
  let ro
  sheet(
    'Open Starling 365　/　' + activityName,
    `<div class="boardBody">
       <div class="boardMap">
         <div><div class="boardBrow">${name} <span>／</span> ${draw ? '圈集水區' : '判斷匯流'}</div>
         <h3>${topic}</h3></div>
         <div class="contourFrame" role="img" aria-label="${name}等高線題圖，${draw ? '已標示觀察點 P' : '已標示雨滴 A 及 B'}，水路已收起"></div>
         <p>${clue}</p>
       </div>
     </div><div class="boardCredit">15 米格網　·　地形模擬，只供教學　　${esc(credit)}</div>`,
    {
      cls: 'projector',
      close: () => ro?.disconnect(),
      bind: (d) => {
        const b = $('header button', d)
        d.dataset.lessonType = type
        b.outerHTML = btn('dismiss', same ? labText('labBack') : '開始練習', 'ArrowRight', 'primary')
        const exit = $('header button', d)
        // Escape and backdrop dismissal never start a new attempt.
        if (!same) exit.onclick = () => {
          d.close()
          begin(type)
        }
        exit.focus({ preventScroll: true })
        const frame = $('.contourFrame', d)
        ro = new ResizeObserver(() => {
          const w = frame.clientWidth,
            h = frame.clientHeight
          if (!d.open || !w || !h) return
          const factor = Math.min(1, 850 / w, 700 / h)
          const { c } = renderMap(m, clear, { w: w * factor, h: h * factor, scale: 2, plan: true })
          c.setAttribute('aria-hidden', 'true')
          frame.replaceChildren(c)
        })
        ro.observe(frame)
      },
    },
  )
}
