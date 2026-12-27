const stages = [
  {
    site: '西灣山',
    title: '一格之差',
    code: 'D019',
    do: '在「移動 B」按左箭嘴，每次向西移 15 米，直到兩條水路匯合。',
    q: 'B 最少要向西移多少米，才會與 A 匯合？',
    choices: ['15 米', '30 米', '45 米'],
    answer: 2,
    hint: '留意「終點相距」何時變成「匯合後的水路」。',
    fact: '向西第 2 格和第 3 格的高程同為 299 米。第 3 格才匯合，之後共用約 778 米水路。按「一格之差」比較附近八格的坡向。',
  },
  {
    site: '針山',
    title: '看得見，就流得到嗎？',
    code: 'D05D',
    do: '記下 A、B 的目的地，再切到「地形與視線」，預測後按「核對視線」。',
    q: '這兩點的視線與水路有甚麼關係？',
    choices: ['視線暢通，雨水流入不同水塘', '視線受阻，雨水流入同一水塘', '視線暢通，雨水在途中匯合'],
    answer: 0,
    hint: '保留起點和原有眼高。看兩個水塘的全名，留意「下」字。',
    fact: 'A 流到城門水塘，B 流到下城門水塘。兩點之間的視線沒有地形遮擋。視線看兩點之間的直線，水路要逐格看坡向。',
  },
  {
    site: '龍脊',
    title: '同高的兩滴雨',
    code: 'D0CM',
    do: '比較兩滴雨的起點和終點。切到「地形與視線」，預測後按「核對視線」。',
    q: '兩點同高，相距 120 米。地圖上看到甚麼？',
    choices: ['視線暢通，終點相同', '視線受阻，終點相距約 1.81 公里', '視線受阻，水路在中途匯合'],
    answer: 1,
    hint: '先讀「終點相距」。在剖面上，觀察山脊跟視線的相對位置。',
    fact: '兩點都高 263 米，中間的山脊最高比視線高約 3.4 米。一條水路到大浪灣附近，另一條到土地灣附近。',
  },
  {
    site: '石澳',
    title: '差 10 厘米的視線',
    code: 'R01',
    do: '預測後按「核對視線」，再試「試加 195 m」和「試通視臨界值」。',
    q: '固定 A，B 的離地高度最低調到多少，模型視線才暢通？',
    choices: ['196.6 米', '327.2 米', '327.3 米'],
    answer: 2,
    hint: '抵達臨界值後按「減 0.1 m」，看看視線會否再受阻。',
    fact: '只升高 B，靠近 A 的視線升幅較小。B 加 195 米時，原本受阻最嚴重的位置只升約 116.5 米。0.1 米是模擬步距，實地精度沒有這麼高。',
  },
  {
    site: '八仙嶺',
    title: '同一個水塘，兩個入口',
    code: 'M03A',
    do: '在圖上預測會否匯合，按「揭開水路」。比較兩個終點，再回來答題。',
    q: '兩滴雨都流到船灣淡水湖。它們何時經過同一個陸地方格？',
    choices: ['起點附近', '到達湖邊前一直沒有', '最後一格'],
    answer: 1,
    hint: '比較進入湖邊前最後一格的位置，看看兩條水路有沒有重疊。',
    fact: '兩個終點相距約 1.64 公里。這個模型把水路追蹤至水塘邊，沒有模擬入湖後的混合情況。',
  },
  {
    site: '大東山',
    title: '跳升的集水面積',
    code: 'D0AJ',
    do: '選「集水區」和 B，按「查看最大增幅」。退一格再前進一格，比較面積。',
    q: '觀察點 P 向下游移一格，上游面積最多增加多少？',
    choices: ['35.15 公頃（1,562 格）', '225 平方米（1 格）', '189.97 公頃（8,443 格）'],
    answer: 0,
    hint: '看圖下方「比上一格多」的面積，或讀加法式中間的數字。每格代表 225 平方米。',
    fact: '沿 B 水路約 887 米，一條支流加入。新增的 1,562 格合共 351,450 平方米，約 35.15 公頃。8,443 格是終點的整個上游範圍。',
  },
  {
    site: '薄扶林水塘',
    title: '水塘調度員',
    code: 'D0DN',
    do: '選「集水區」，選 B 並按「到終點」，再按「查看全塘」。找出全塘的集水面積。',
    q: '要估算這個模型中全塘能接收的雨水，應選哪片陸地？',
    choices: ['只計 B 的上游，約 0.15 km²', '只計 A、B 兩個入口，約 1.51 km²', '計入所有入水口，約 1.70 km²'],
    answer: 2,
    hint: '查看青色範圍。A 和 B 只標示兩個入水位置。',
    fact: '7,568 格 × 225 平方米，合共約 1.70 平方公里。接下來用這片集水區挑戰三個月的供水。',
  },
]
export function challenges(launch, quit) {
  const host = document.createElement('div')
  host.id = 'terrainStages'
  const root = host.attachShadow({ mode: 'open' })
  root.innerHTML = `<style>
*{box-sizing:border-box}
:host{display:block;font-family:-apple-system,BlinkMacSystemFont,"PingFang HK","Microsoft JhengHei",sans-serif;color:#123e42;background:#f4f6f0;--ink:#103d42;--green:#006b5c;--gold:#ffda76;--muted:#456467}
button{font:inherit;font-weight:650;cursor:pointer;color:inherit;border:1px solid #c1d7cf;background:#fff;border-radius:12px;min-height:43px;padding:8px 14px;touch-action:manipulation}
button:hover{border-color:#377a6d;background:#e9f5ef}
button:focus-visible{outline:3px solid #e59700;outline-offset:2px}
button:disabled{cursor:default}
header{background:var(--ink);color:white;padding:10px clamp(10px,2vw,35px);display:flex;align-items:center;gap:16px;position:relative}
header button{display:flex;align-items:center;gap:9px;border-color:#729696;background:transparent;white-space:nowrap}
header button:hover{background:#24575a;border-color:#bde8df}
#ask{background:var(--gold);border-color:transparent;color:#173b3c}
#ask:hover{background:#ffe8a9}
#brief{flex:1;line-height:1.48;font-size:15px}
#brief b{color:#ffdf8a;margin-right:10px}
#steps{display:flex;gap:4px;align-items:center}
#steps i{width:7px;height:7px;border-radius:50%;background:#698e8d}
#steps .done{background:#58d6ab}
#steps .here{outline:1px solid white;outline-offset:2px;background:var(--gold)}
[hidden]{display:none!important}
dialog{padding:0;border:none;background:#fffef9;width:min(594px,94%);max-height:90vh;max-height:90dvh;border-radius:22px;box-shadow:0 25px 70px #001d2750;color:var(--ink);overscroll-behavior:contain}
dialog::backdrop{background:#052d37a1}
article{padding:clamp(18px,3.4vw,30px)}
.top{display:flex;justify-content:space-between;gap:10px;align-items:center;color:var(--green);font-size:14px;font-weight:700}
.top button{font-weight:600;font-size:14px;min-height:39px;padding:8px 12px}
h1{font-size:clamp(23px,4vw,30px);line-height:1.36;margin:15px 0 9px;letter-spacing:-.025em}
h2{font-size:19px;line-height:1.48;margin:14px 0 10px}
p{line-height:1.62;margin:7px 0 14px}
.small,small{font-size:14px;color:var(--muted);font-weight:480;line-height:1.5}
small{display:block}
.choice,.station{width:100%;display:flex;text-align:left;align-items:center;gap:13px;margin:7px 0;padding:10px 14px}
.num{display:inline-grid;place-items:center;width:31px;height:31px;flex-shrink:0;color:#12665c;background:#e4f1ea;border-radius:50%;font-variant-numeric:tabular-nums;font-size:14px}
.win .num,.yes .num{background:#007263;color:white}
.station .code{margin-left:auto;color:#416364;font:600 14px ui-monospace,monospace}
.station[aria-current=true],.yes{border-color:#11836f;background:#ebf7ee;color:#10594c}
.no{border-color:#b95129;background:#fff1e4;color:#913915}
.callout{padding:13px 15px;background:#e4f3ea;color:#084f43;border-radius:13px;font-size:16px;line-height:1.62;margin:13px 0}
.callout.retry{background:#fff2db;color:#82401b}
.action{display:flex;gap:9px;flex-wrap:wrap;margin-top:17px}
.action button{flex:1;white-space:nowrap}
.primary{background:var(--green);border-color:var(--green);color:white}
.primary:hover{background:#005849;color:white}
details{margin:14px 0 0;font-size:14px;color:var(--muted);line-height:1.6}
summary{cursor:pointer;font-weight:650}
.combo{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}
.combo button[aria-pressed=true]{background:var(--green);color:white;border-color:var(--green)}
.gauge{height:50px;background:#e1eceb;border:1px solid #bdd7ce;border-radius:12px;overflow:hidden;position:relative;display:flex;align-items:center}
.fill{height:100%;background:#8adbcf;position:absolute;top:0;left:0}
.gauge b{position:relative;margin-left:15px}
.ledger{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin:12px 0}
.ledger div{background:#eef5ef;padding:10px;border-radius:10px;line-height:1.55;font-size:14px}
.ledger strong{display:block;font-size:17px}
.link{border:0;background:none;font-size:14px;color:var(--green);padding:7px 0;text-decoration:underline}
@media(max-width:850px){#steps{display:none}header{gap:10px;font-size:14px}#brief{font-size:14px}header button{padding:7px 10px}}
@media(max-width:620px){header{display:grid;grid-template-columns:auto 1fr auto auto;padding:7px 10px;gap:5px 9px}#brief{grid-column:1/-1;grid-row:2;font-size:13px}#steps{display:flex;justify-content:center;gap:5px}header button{min-height:35px}#brief b{margin-right:5px}#ask{justify-self:end}h1{font-size:22px}.station{padding:8px;gap:9px}.station small{font-size:12px}.action button,.combo button{font-size:15px;padding:8px}.ledger div{padding:7px}.ledger strong{font-size:16px}}

:host([hidden]){display:none!important} #quit{padding:5px 11px} @media (max-width:350px){#steps{visibility:hidden;max-width:10px}}</style><header>
<button id="menu" aria-label="選擇挑戰"><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M3 5h14M3 10h14M3 15h14"/></svg><span id="place">七站挑戰</span></button>
<div id="brief" aria-live="polite"></div>
<div id="steps" aria-hidden="true"></div>
<button id="ask">答題 →</button>
<button id="quit" aria-label="離開七站挑戰">×</button></header>
<dialog aria-labelledby="title"><article></article></dialog>`
  const $ = (s) => root.querySelector(s),
    dialog = $('dialog'),
    box = $('article')
  const completed = new Set(),
    picked = [],
    last = stages.length - 1
  let current = 0,
    storage = [],
    passed = false
  function refresh() {
    const t = stages[current]
    $('#place').textContent = '第 ' + (current + 1) + ' / ' + stages.length + ' 站'
    $('#brief').innerHTML = '<b>' + t.site + ' · ' + t.title + '</b>' + t.do
    $('#steps').innerHTML = stages
      .map(
        (_, i) => '<i class="' + (i === current ? 'here ' : '') + (completed.has(i) ? 'done' : '') + '"></i>',
      )
      .join('')
    $('#ask').textContent =
      current === last && picked[last] === t.answer ? '調度 →' : completed.has(current) ? '解說 →' : '答題 →'
  }
  function enter(i) {
    if (dialog.open) dialog.close()
    current = i
    host.hidden = false
    launch(stages[i].code, i)
    refresh()
  }
  function show(title, content, tip) {
    box.innerHTML =
      '<div class="top"><span>' +
      tip +
      '</span><button data-go="map">回地圖 ×</button></div><h1 id="title" tabindex="-1">' +
      title +
      '</h1>' +
      content
    if (!dialog.open) dialog.showModal()
    dialog.scrollTop = 0
    $('#title').focus({ preventScroll: true })
  }
  function menu() {
    const all = completed.size === stages.length
    show(
      all ? '七站完成！' : '香港地形實驗室 · 七站挑戰',
      '<p>' +
        (all
          ? '你已追蹤水路、核對視線，還完成了三個月的供水挑戰。'
          : '選一站，跟着地圖上方的提示操作，再按「答題」。可以自由選站。') +
        '</p>' +
        stages
          .map(
            (t, i) =>
              '<button class="station ' +
              (completed.has(i) ? 'win' : '') +
              '" data-station="' +
              i +
              '" aria-current="' +
              (current === i) +
              '"><span class="num">' +
              (completed.has(i) ? '✓' : i + 1) +
              '</span><span>' +
              t.title +
              '<small>' +
              t.site +
              '</small></span><span class="code">' +
              t.code +
              '</span></button>',
          )
          .join('') +
        '<p class="small">換站會重開地圖，請先另存繪圖。過關紀錄只留在本頁，重新載入即清除。</p><button class="link" data-go="reset">重開目前地圖</button><details><summary>資料與限制</summary>地圖、水路和題碼來自 DD365《香港地形實驗室》。地政總署地形及地名、水務署水塘界線。每格 15 米，模型未涵蓋建築物、人工引水及實際供水系統。供課堂探索，不能作導航或實地決策。第七站的雨量、收集率、庫容和需求均為假設。</details>',
      '香港地形實驗室　／　已完成 ' + completed.size + ' 站',
    )
  }
  function question() {
    const t = stages[current],
      a = picked[current],
      ok = a === t.answer
    const next = stages.findIndex((_, i) => !completed.has(i))
    show(
      t.q,
      '<p class="small">' +
        t.do +
        '</p>' +
        t.choices
          .map(
            (c, k) =>
              '<button class="choice ' +
              (a === k ? (ok ? 'yes' : 'no') : '') +
              '" data-choice="' +
              k +
              '" ' +
              (ok ? 'disabled' : '') +
              '><span class="num">' +
              (a === k ? (ok ? '✓' : '×') : 'ABC'[k]) +
              '</span>' +
              c +
              '</button>',
          )
          .join('') +
        (a === undefined
          ? ''
          : ok
            ? '<div class="callout"><b>答對了！</b> ' + t.fact + '</div>'
            : '<div class="callout retry">再試一次。' + t.hint + '</div>') +
        '<div class="action"><button data-go="map">返回觀察</button>' +
        (ok
          ? current === last
            ? '<button class="primary" data-go="game">開始調度 →</button>'
            : next < 0
              ? '<button class="primary" data-go="menu">看成績</button>'
              : '<button class="primary" data-station="' + next + '">下一站 →</button>'
          : '<button data-go="reset">重開這一站</button>') +
        '</div>',
      current + 1 + ' ／ ' + stages.length + '　' + t.site + ' · ' + t.code,
    )
  }
  function game() {
    const rain = [60, 10, 0],
      area = 7568 * 225
    let volume = 80,
      loss = 0,
      shortage = 0,
      total = 0
    const flows = rain.map((mm) => Math.round(((area * mm) / 1e6) * 0.6))
    const row = rain
      .map((mm, i) => {
        let amount = storage[i],
          base = volume + flows[i],
          spill = Math.max(0, base - 120)
        const available = Math.min(120, base)
        const supplied = amount == null ? null : Math.min(available, amount)
        if (amount != null) {
          volume = available - supplied
          loss += spill
          shortage += amount - supplied
          total += supplied
        }
        return (
          '<div>第 ' +
          (i + 1) +
          ' 月 · ' +
          mm +
          ' mm<strong>入水 ' +
          flows[i] +
          '</strong>' +
          (supplied == null
            ? '待調度'
            : '供水 ' +
              supplied +
              '<br>餘量 ' +
              volume +
              (spill ? '<br>溢出 ' + spill : '') +
              (supplied < amount ? '<br>缺口 ' + (amount - supplied) : '')) +
          '</div>'
        )
      })
      .join('')
    const n = storage.length,
      end = n === 3,
      success = end && volume >= 10 && !shortage && total >= 120
    if (success) {
      completed.add(last)
      passed = true
      refresh()
    }
    const open = Math.min(120, volume + (flows[n] || 0))
    const detail = end
      ? success
        ? '完成調度！供水合共 ' +
          total +
          '，餘量 ' +
          volume +
          '。' +
          (Math.min(...storage) >= 40 ? '三個月都供應了至少 40 單位。' : '再試試每個月都供應至少 40 單位。')
        : (shortage
            ? '未能兌現承諾，缺口為 ' + shortage + '。'
            : volume < 10
              ? '餘量只有 ' + volume + '，要留下至少 10。'
              : '只供應了 ' + total + '，未達到 120。') + ' 試試三個月各供應相同水量。'
      : '本月入水後可用 ' + open + '，選擇承諾供水量。'
    show(
      '水塘調度員',
      '<p>三個月合共要供水至少 <b>120</b>，每月都要兌現承諾，最後還要留下 <b>10</b>。每單位代表一千立方米。</p>' +
        '<div class="gauge"><div class="fill" style="width:' +
        volume / 1.2 +
        '%"></div><b>' +
        (n ? '第 ' + n + ' 月末' : '起始') +
        '儲量　' +
        volume +
        ' / 120</b></div><div class="ledger">' +
        row +
        '</div>' +
        '<p class="small">已供水 ' +
        total +
        '　·　已溢出 ' +
        loss +
        '　·　先入水，超出容量的水溢出，然後供水。</p>' +
        '<div class="callout ' +
        (end && !success ? 'retry' : '') +
        '">' +
        detail +
        '</div>' +
        (end
          ? ''
          : '<div class="combo">' +
            [30, 40, 50]
              .map((v) => '<button class="primary" data-water="' + v + '">供應 ' + v + '</button>')
              .join('') +
            '</div>') +
        '<div class="action">' +
        (n ? '<button data-go="undo">上個月</button>' : '<button data-go="reason">看集水區答案</button>') +
        (n ? '<button data-go="again">重來</button>' : '') +
        (passed ? '<button class="primary" data-go="menu">看成績</button>' : '') +
        '</div>' +
        '<details><summary>模擬設定與計算方法</summary>沿用薄扶林水塘的模型集水面積 1,702,800 平方米。假設收集率 60%，把面積乘以當月雨量（米）及收集率，換算至千立方米後四捨五入。雨量、庫容、供水目標均為虛構，未計蒸發或其他水源。</details>',
      '第七站　／　薄扶林水塘 · 假設情境',
    )
  }
  $('#menu').onclick = menu
  $('#ask').onclick = () => (current === last && picked[last] === stages[last].answer ? game() : question())
  box.onclick = (e) => {
    const b = e.target.closest('button')
    if (!b || b.disabled) return
    const d = b.dataset
    if (d.station != null) {
      if (+d.station === current) dialog.close()
      else enter(+d.station)
      return
    }
    if (d.choice != null) {
      picked[current] = +d.choice
      if (current !== last && picked[current] === stages[current].answer) completed.add(current)
      refresh()
      question()
      return
    }
    if (d.water != null) {
      if (storage.length < 3) storage.push(+d.water)
      game()
      return
    }
    const run = {
      map: () => dialog.close(),
      reset: () => {
        if (confirm('重開本關地圖？未另存的地圖操作將會清除。')) {
          if (!completed.has(current)) picked[current] = undefined
          enter(current)
        }
      },
      menu,
      game,
      reason: question,
      undo: () => {
        storage.pop()
        game()
      },
      again: () => {
        storage = []
        game()
      },
    }
    run[d.go]?.()
  }

  function hide() {
    dialog.close()
    host.hidden = true
  }
  $('#quit').onclick = () => {
    hide()
    quit()
  }
  host.hidden = true
  return {
    enter,
    menu,
    hide,
    host,
    get active() {
      return !host.hidden
    },
    get index() {
      return current
    },
  }
}
