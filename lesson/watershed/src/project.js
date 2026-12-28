import { $, button as btn, esc, sheet } from './ui.js'
import { activityName, paperState, renderMap } from './cards.js'
import { questionCode } from './practice.js'
import { credit } from './elevation.js'
import { lessonLink, matrix } from './invite.js'

function drawQR(canvas, link) {
  const { count, dark } = matrix(link)
  const pitch = Math.ceil(700 / count)
  const size = count * pitch
  canvas.width = canvas.height = size
  const g = canvas.getContext('2d')
  g.fillStyle = 'white'
  g.fillRect(0, 0, size, size)
  g.fillStyle = '#082331'
  for (let y = 0; y < count; y++)
    for (let x = 0; x < count; x++) if (dark(x, y)) g.fillRect(pitch * x, pitch * y, pitch, pitch)
}

// The private activity, guesses and solutions stay off the board. Draw a
// fresh contour map exactly as for the blank student sheet, even mid-answer.
export function project(m, s) {
  const draw = s.task === 'draw'
  const topic = draw ? '哪些地方的雨水會流經 P？' : '兩滴雨會在途中相遇嗎？'
  const clue = draw
    ? '沿山脊圈出上游範圍，再選擇一個圈外位置加以解釋。'
    : '先找出山脊和山谷，再預測兩條水路會否經過同一個陸地方格。'
  const code = questionCode(s.p, draw ? 'AB'[s.active] : 'M', draw ? s.gauge.point : null)
  const link = lessonLink(location.href, code)
  const printable = code
    .split('-')
    .map((v, i) => (i === 2 ? '<br>' + v : v))
    .join('-')
  const name = esc(s.site.name)
  const clear = paperState(s, draw, false)
  let ro
  sheet(
    'DD365　/　' + activityName,
    `<div class="boardBody">
       <div class="boardMap">
         <div><div class="boardBrow">${name} <span>／</span> ${draw ? '圈集水區' : '判斷匯流'}</div>
         <h3>${topic}</h3></div>
         <div class="contourFrame" role="img" aria-label="${name}等高線題圖，${draw ? '已標示觀察點 P' : '已標示雨滴 A 及 B'}，水路已收起"></div>
         <p>${clue}</p>
       </div>
       <div class="boardJoin">
         ${link ? '<canvas aria-label="掃碼開啟這一題" role="img"></canvas>' : ''}
         <div class="joinText"><div class="boardBrow">${link ? '掃碼入題　／　題號' : '課堂題號'}</div>
         <strong class="${code.length > 8 ? 'codeLong' : code.length > 4 ? 'codeMid' : ''}" aria-label="${code}">${printable}</strong>
         ${
           link
             ? `<div class="codebox"><input class="sr" tabindex="-1" aria-label="題目網址" readonly value="${esc(link)}">${btn('copy', '複製題目連結', 'Copy', 'light')}</div>`
             : '<p>打開《' + activityName + '》<br>選擇「課堂挑戰」，輸入題號</p>'
         }</div>
       </div>
     </div><div class="boardCredit">15 米格網　·　地形模擬，只供教學　　${esc(credit)}</div>`,
    {
      cls: 'projector',
      close: () => ro?.disconnect(),
      bind: (d) => {
        const b = $('header button', d)
        b.outerHTML = btn('dismiss', '進入題目', 'ArrowRight', 'primary')
        $('header button', d).focus({ preventScroll: true })
        if (link) drawQR($('.boardJoin canvas', d), link)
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
