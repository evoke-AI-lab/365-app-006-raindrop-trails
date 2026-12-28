// Every string the app shows, in both languages. Add a key to both; TypeScript reports one that is missing.

export type Locale = 'zh-HK' | 'en'

const zhHK = {
  back: '返回 {brand}',
  loading: '正在準備課堂材料…',
  needsJs: '請啟用 JavaScript，再重新載入。',
  loadFailed: '課堂材料未能載入。請檢查連線或重新由入口網站開啟。',
  retry: '重新載入',
  starter: '這是開發範本。請先完成實際活動及測試，再加入課堂目錄。',
  credit: 'AI 額度 剩 {percent}%',
  source: '在 GitHub 查看原始碼',
  newTab: '（在新分頁開啟）',
  promptLabel: '想問 AI 甚麼？',
  send: '傳送',
  stop: '停止',
  answer: '回應',
  creditExhausted: '免費額度已用完',
  copyApp: '你可以在 GitHub 複製這個 App，用自己的 AI 服務（網址、金鑰和模型）執行。',
  aiPaused: 'AI 暫時停用',
  aiPausedWhy: '本網站這個月的免費 AI 預算已經用完，下個月會恢復。',
  rateLimited: '太頻密，請稍後再試',
  usageUnavailable: '用量服務暫時未能使用，請稍後再試。',
  accountInactive: '這個帳戶已停用。',
  reload: '登入已過期，請重新載入頁面。',
  invalidPrompt: '請輸入 1 至 4000 字。',
  error: '出現問題，請再試一次。',
  openFrom: '請由 {brand} 進入',
  openLink: '前往 {brand} 打開這個 App',
  notConfigured: '這個 App 尚未完成設定',
}

export type Key = keyof typeof zhHK

const en: Record<Key, string> = {
  back: 'Back to {brand}',
  loading: 'Preparing the activity…',
  needsJs: 'Enable JavaScript and reload the page.',
  loadFailed: 'Could not load the activity. Check the connection or reopen it from the portal.',
  retry: 'Reload',
  starter: 'Development starter. Complete and test the activity before adding it to a class catalogue.',
  credit: 'AI credit {percent}% left',
  source: 'View the source on GitHub',
  newTab: ' (opens in a new tab)',
  promptLabel: 'What would you like to ask the AI?',
  send: 'Send',
  stop: 'Stop',
  answer: 'Answer',
  creditExhausted: 'Your free AI credit is used up',
  copyApp: 'You can copy this app from GitHub and run it with your own AI service (its address, key and model).',
  aiPaused: 'AI is paused for now',
  aiPausedWhy: 'This site\'s free AI budget for this month is used up; it comes back next month.',
  rateLimited: 'Too many requests. Please try again shortly.',
  usageUnavailable: 'The usage service is not available at the moment. Please try again shortly.',
  accountInactive: 'This account is not active.',
  reload: 'Your session has expired. Please reload the page.',
  invalidPrompt: 'Please type between 1 and 4000 characters.',
  error: 'Something went wrong. Please try again.',
  openFrom: 'Please open this app from {brand}',
  openLink: 'Open this app from {brand}',
  notConfigured: 'This app is not set up yet',
}

const messages: Record<Locale, Record<Key, string>> = { 'zh-HK': zhHK, en }

/**
 * The first language in an Accept-Language header (browsers list them by preference) that the app knows, else Chinese.
 * Cantonese, which has a tag of its own (`yue`), is Chinese here.
 */
export function localeFrom(acceptLanguage: string | null): Locale {
  const known = (acceptLanguage ?? '').split(',').map((s) => /^\s*(zh|yue|en)\s*(?:[-;]|$)/i.exec(s)?.[1].toLowerCase())
  return known.find(Boolean) === 'en' ? 'en' : 'zh-HK'
}

/** The text for `key` in `locale`, with `{name}` placeholders filled from `values`. */
export function t(locale: Locale, key: Key, values: Record<string, string> = {}): string {
  return messages[locale][key].replace(/\{(\w+)\}/g, (m, name: string) => values[name] ?? m)
}

// The two languages of the shared desk and the authored task prompts.
export const dd365Texts = {
  'zh-HK': {
    leadIn: '課堂安排',
    clarify: '學生卡住時',
    exitCheck: '離堂前',
    planExtra: '按時長帶領、追問及評估',
    overlayTrial: '開啟疊圖實驗',
    notebookName: '我的練習',
    bookName: '插圖冊',
    practiceHint: '插圖冊與練習答案分開儲存。核對和解析不會傳給老師。',
    numberScope: '派題會帶入這組數值。筆畫、練習和答案不會傳送。',
    customActivity: '按題目所示的數值推算，只改一項數值再比較。',
    storyName: '紙偶故事',
    filmName: '剪接室電影',
    storySeparate: '故事和電影分開儲存。請返回相應的片場開啟作品。',
    alsoOpen: '還有另一份作品未儲存',
    evidenceFull: '證據欄空間不足。請先縮短原有文字。',
    useReading: '帶入這次觀察',
    quick: '回答',
    lab: '探究',
    labTitle: '我的探究',
    lessonPlan: '教師教案',
    planPrint: '預覽及下載教案',
    coaching: '帶領方法',
    tryLocal: '另開學生頁試做',
    openPrompt: '回到題目',
    drafts: '尚未儲存的回答',
    myTask: '老師的題目',
    otherStep: '切換題目',
    optional: '選填',
    moreEvidence: '補充做法和證據',
    returnFile: '請經老師指定的渠道交回這份 PDF。',
    checkProject: '請到「下載項目」查看最新的作品檔。若已取消，請重新儲存。',
    checkResponse: '請先在「下載項目」找到這份功課 PDF。取消了下載？請再試一次。',
    confirmed: '已找到作品檔',
    confirmPdf: '已找到這份 PDF',
    stillWorking: '尚未儲存',
    checked: '已確認保留這個版本。',
    returnNotice: '請將這份 PDF 交給老師。',
    noAuto: '離開前請儲存進度。下次按「開啟舊作」選取作品檔。',
    privateReturn: '只會下載這一題的回答。其他題目的草稿保留在本頁。',
    startHere: '開始試驗',
    labWrite: '記下發現',
    typeGame: '遊戲',
    typeStudio: '創作實驗',
    typeTool: '學習工具',
    typeLab: '探究實驗室',
    caseLabel: '題號',
    answersOnly: '作品和功課分開儲存。',
    checkEdit: '這份回答有新改動，請重新下載。',
    again: '稍後確認',
    reviewOnly: '這份功課只供閱讀比較。',
    privateSave: '作品檔留給自己，下次可在這裏繼續。',
    pendingHint: '尚有未儲存的內容。離開前請保留最新版本。',
    typedTask: '以下是舊作的題目，活動畫面維持不變。',
    outOfStep: '另一個題目',
    legacyPrompt: '舊作沒有題目。開啟後請核對目前題目。',
    assignmentNote: '學生頁會固定顯示這一步。投影轉頁不會替學生更改功課。',
    previewTitle: '列印預覽',
    printBack: '返回',
    saveHTML: '下載 HTML',
    noPrint: '未能開啟列印視窗。請直接下載 PDF。',
    printHint: '可直接下載圖像版 PDF。如需選取文字，請下載 HTML 或使用系統列印。',
    systemPrint: '系統列印',
    savePDF: '下載 PDF',
    pdfError: '未能建立 PDF。請下載 HTML，以瀏覽器開啟後列印。',
    moveHere: '轉至本頁',
    moveHint: '將投影移至本頁，保留步驟、計時及筆畫。',
    circleTopic: '預設課題 · 圓與直線（弦長）',
    presetScope: '按目前題號的原始設定派題。自訂數值、筆畫和學生答案會留在本頁。',
    graphics: '繪圖方式',
    flat: '另開輕量版',
    depth: '另開立體版',
    alternate: '從示例開始，本頁保留。立體效果視裝置的圖像處理能力而定。',
    flatOn: '正在使用輕量繪圖。學習任務及計算方式維持不變。',
    chapters: '章節',
    back: '返回作品目錄',
    about: '作品資料',
    native: '顯示原有工具列',
    nativeOff: '收起原有工具列',
    home: '活動',
    common: '課堂工具',
    actions: '學科操作',
    undo: '復原',
    redo: '重做',
    restart: '另開一次活動',
    retry: '重新開始',
    retryBody: '另開一頁由示例開始，本頁的進度會保留至關閉為止。',
    fresh: '開啟新分頁',
    cancel: '取消',
    disabled: '目前沒有可以復原的步驟。',
    original: '原有工具',
    files: '檔案',
    desk: '教學',
    close: '關閉',
    return: '返回活動',
    done: '完成',
    lang: '切換課堂工具語言至英文',
    language: 'EN',
    frameOnly: '課堂工具已切換為繁體中文，原有教材保留原文。',
    fullLang: '已切換至繁體中文。',
    room: '教師桌',
    plan: '教案',
    send: '派題',
    review: '看功課',
    team1: '個人',
    team2: '二人一組',
    team3: '小組',
    length: '課堂時間',
    minutes: '分鐘',
    timed: '建議時間',
    step0: '想一想',
    step1: '動手做',
    step2: '說明發現',
    step: '步驟',
    next: '下一步',
    prev: '上一步',
    board: '投影題目',
    boardNow: '在本頁投影',
    second: '另開投影視窗',
    otherWindow: '投影視窗已開啟。請只分享題目視窗。',
    focus: '顯示投影視窗',
    end: '結束投影',
    hide: '遮蓋題目',
    reveal: '顯示題目',
    covered: '已暫停投影',
    free: '請看老師示範',
    start: '開始計時',
    pause: '暫停計時',
    clearTime: '重新計時',
    timeEnd: '時間到',
    pen: '畫筆',
    rubber: '清除筆畫',
    hideToolbar: '隱藏工具列',
    view: '檢視',
    question: '本節問題',
    penHint: '在題目上畫線，或點選起點和終點。切換步驟後可返回查看。',
    presentHint: '投影只顯示預設題目和課堂筆畫。請在返回教學頁前停止分享螢幕。',
    blocked: '視窗未能開啟。請選「投影題目」在本頁投影。',
    onPage: '結束後返回本頁活動。',
    showWork: '示範目前作品',
    showWorkHint: '這會顯示作品現有內容。請先檢查姓名、相片和答案。',
    nativeGuide: '原有教學指引',
    more: '教學提示與資料',
    expected: '學習成果',
    check: '課前留意',
    choose: '指定學生步驟',
    handout: '另存網頁版任務紙',
    print: '預覽任務紙與 PDF',
    assignBody: '學生開啟後會看見所選步驟，然後進入相同的活動示例。',
    link: '複製題目連結',
    qr: '學生題目二維碼',
    noLink: '本機版可另開學生頁試做，或下載任務紙。其他裝置請使用學校入口。',
    noState: '只分享活動、題號和步驟。學生不會看到這裏的作品或回答。',
    copied: '已複製題目連結。',
    selectLink: '請複製已選取的網址。',
    openTask: '開始活動',
    safety: '不含作答資料',
    taskHint: '先完成活動，再按「回答」寫下發現。下載功課 PDF 後，按老師指定的方法交回。',
    filesTitle: '我的作品與功課',
    work: '匯出作品',
    continue: '留給自己，下次繼續',
    save: '儲存進度',
    open: '開啟舊作',
    solo: '交給老師',
    card: '回答與交功課',
    cardHint: '看題目，寫下發現，下載功課 PDF。',
    fileHint: '作品檔可在這裏重新編輯，可能包含私人資料。功課 PDF 只收錄題目和回答。',
    noFile: '這個活動可下載書面回答。',
    tip: '本頁不會自動儲存或交功課。',
    safe: '請勿填寫姓名或個人資料。',
    a0: '我的回答',
    a1: '我怎樣試',
    a2: '我看到的證據',
    ph0: '我認為……因為……',
    ph1: '我試過……',
    ph2: '我看到……',
    openCard: '開啟之前的回答',
    downloadCard: '下載功課 PDF',
    printCard: '預覽',
    workCard: '請自行將原來的 PDF 交給老師。它不包含相片、錄音或可編輯的作品。',
    numberedCard: 'Safari 加上編號的副本（如 .dd365card-2）可直接開啟，毋須改名。',
    nothing: '請先寫下你的回答。',
    wrong: '請選取本活動下載的功課 PDF 或舊版回答檔。',
    replace: '取代這一題的回答？',
    replaceHint: '未儲存的文字將被取代。其他題目和作品不會改變。',
    confirm: '確認取代',
    ready: '已建立下載，請檢查下載資料夾。',
    opened: '已開啟回答。',
    reviewStudents: '比較學生的回答',
    unrecordedPrompt: '這份舊作沒有記錄題目。',
    restoreStepHint: '將開啟以下題目和回答。活動畫面維持不變。',
    reviewTitle: '比較學生的回答',
    collect: '開啟學生功課',
    moreCards: '再加入',
    how: '學生按「回答」下載功課 PDF，經學校原有渠道交回。可直接閱讀 PDF，或一次選取多份在這裏比較。',
    accepts: '可讀取本活動的原始功課 PDF 和舊版回答檔，最多 50 份。列印或轉存後的 PDF 只能閱讀。關閉分頁後清除。',
    loaded: '已讀取',
    omit: '未能加入',
    badGroup: '請核對活動和檔案。每次最多 50 份，請使用原始功課 PDF。',
    clearGroup: '清除這批回應',
    areYouSure: '從本頁清除全部回應？',
    stillThere: '原來下載的檔案不會刪除。',
    clear: '清除',
    blank: '未填寫',
    side: '選兩份並排閱讀',
    response: '回答',
    prevCard: '上一份',
    nextCard: '下一份',
    error: '這個操作暫時未能使用，請查看原有工具。',
    challenge: '課堂任務紙',
    demo: '放大示範',
    stop: '停止',
    status: '投影中',
    notice: '資料只在本機處理',
    guide: '操作說明',
    shortcuts: '投影時可用左右鍵轉頁、空白鍵計時、P 鍵畫線、Esc 鍵離開。',
    fileClass: '下載及分享',
    report: '功課摘要',
    take: '用此步驟開始',
    join: '學生預覽',
    manual: '返回教師桌',
    nativeTip: '學科工具可在原有工作區使用。',
    mode: '顯示選項',
    tag: '課堂',
  },
  en: {
    leadIn: 'How to run it',
    clarify: 'If pupils get stuck',
    exitCheck: 'Before pupils leave',
    planExtra: 'Pacing, prompts and assessment',
    overlayTrial: 'Open overlay experiment',
    notebookName: 'My practice',
    bookName: 'Diagram book',
    practiceHint: 'Save diagram books and practice answers separately. Checking and explanations stay private.',
    numberScope: 'The task includes these values. Drawings, practice and answers stay private.',
    customActivity: 'Use the values on this question. Change one variable at a time.',
    storyName: 'Puppet story',
    filmName: 'Edited film',
    storySeparate: 'Save the story and edited film separately. Open each in the studio where you made it.',
    alsoOpen: 'Another project still needs saving',
    evidenceFull: 'Shorten your existing evidence to make room.',
    useReading: 'Include this observation',
    quick: 'Answer',
    lab: 'Explore',
    labTitle: 'My investigation',
    lessonPlan: 'Teaching plan',
    planPrint: 'Preview lesson plan',
    coaching: 'How to lead',
    tryLocal: 'Try in a student tab',
    openPrompt: 'Back to question',
    drafts: 'Unsaved responses',
    myTask: 'My task',
    otherStep: 'Change question',
    optional: 'Optional',
    moreEvidence: 'Add method and evidence',
    returnFile: 'Return this PDF through your usual school channel.',
    checkProject: 'Check Downloads for the latest project. Save again if you cancelled.',
    checkResponse: 'Find this PDF in Downloads. If you cancelled, try again.',
    confirmed: 'I found the file',
    confirmPdf: 'I found the PDF',
    stillWorking: 'Unsaved',
    checked: 'This copy is confirmed.',
    returnNotice: 'Now send the file to your teacher.',
    noAuto: 'Save before leaving. Use Open project next time.',
    privateReturn: 'Only this question is downloaded. Other drafts stay in the tab.',
    startHere: 'Try it',
    labWrite: 'Record a finding',
    typeGame: 'Game',
    typeStudio: 'Creative studio',
    typeTool: 'Learning tool',
    typeLab: 'Learning lab',
    caseLabel: 'Case',
    answersOnly: 'Project and response are saved separately.',
    checkEdit: 'The response changed. Download a new copy.',
    again: 'Later',
    reviewOnly: 'Review only.',
    privateSave: 'Keep the project file for your next visit.',
    pendingHint: 'Save your latest changes before leaving.',
    typedTask: 'Showing the prompt from a saved response. The activity stays as it was.',
    outOfStep: 'Different question',
    legacyPrompt: 'This old file has no question. Verify the current task after opening.',
    assignmentNote: 'Student tabs keep the assigned step when the board advances.',
    previewTitle: 'Print preview',
    printBack: 'Back',
    saveHTML: 'Save HTML',
    noPrint: 'Could not open a print dialog. Save the PDF instead.',
    printHint: 'The PDF is an image. For selectable text, save HTML or use system print.',
    systemPrint: 'Print',
    savePDF: 'Save PDF',
    pdfError: 'Could not create a PDF. Open the saved HTML in a browser to print it.',
    moveHere: 'Move here',
    moveHint: 'Move the board here with its step, timer and marks.',
    circleTopic: 'Preset · Circle and line (chord length)',
    presetScope: 'Assigns the original case. Custom values, drawing and responses stay here.',
    graphics: 'Rendering',
    flat: 'Open a lighter view',
    depth: 'Open the 3D view',
    alternate: 'The example opens in a new tab. The current tab stays open. 3D depends on device support.',
    flatOn: 'The lighter view keeps the same task and calculations.',
    chapters: 'Chapters',
    back: 'Back to the collection',
    about: 'About this activity',
    native: 'Show original toolbar',
    nativeOff: 'Hide original toolbar',
    home: 'Activity',
    common: 'Class tools',
    actions: 'Activity controls',
    undo: 'Undo',
    redo: 'Redo',
    restart: 'Open a fresh activity',
    retry: 'Start over',
    retryBody: 'A fresh example will open in a new tab. Work in this tab stays here until you close it.',
    fresh: 'Open in a new tab',
    cancel: 'Cancel',
    disabled: 'There is nothing to undo yet.',
    original: 'Original tools',
    files: 'Files',
    desk: 'Teach',
    close: 'Close',
    return: 'Back to activity',
    done: 'Done',
    lang: 'Switch class tools to Traditional Chinese',
    language: '繁',
    frameOnly: 'Class tools are now in English. The lesson retains its original language.',
    fullLang: 'Switched to English.',
    room: 'Teacher desk',
    plan: 'Plan',
    send: 'Assign',
    review: 'Review',
    team1: 'Individual',
    team2: 'Pairs',
    team3: 'Groups',
    length: 'Lesson time',
    minutes: 'min',
    timed: 'Suggested time',
    step0: 'Think',
    step1: 'Try',
    step2: 'Explain',
    step: 'Step',
    next: 'Next',
    prev: 'Back',
    board: 'Present',
    boardNow: 'Present here',
    second: 'Open board window',
    otherWindow: 'Board open. Share only the question window.',
    focus: 'Show board window',
    end: 'End presentation',
    hide: 'Cover',
    reveal: 'Reveal',
    covered: 'Screen covered',
    free: 'Watch the demonstration',
    start: 'Start timer',
    pause: 'Pause timer',
    clearTime: 'Restart timer',
    timeEnd: 'Time is up',
    pen: 'Pen',
    rubber: 'Clear marks',
    hideToolbar: 'Hide tools',
    view: 'View',
    question: 'Lesson question',
    penHint: 'Draw, or tap two endpoints. Your marks stay with this step.',
    presentHint: 'The board shows preset prompts and marks only. Stop sharing before you return to the desk.',
    blocked: 'Window unavailable. Choose Present to use this page.',
    onPage: 'Return to this activity after presenting.',
    showWork: 'Show current work',
    showWorkHint: 'The current work will be visible. Check names, photos and answers first.',
    nativeGuide: 'Activity guide',
    more: 'Notes and sources',
    expected: 'Outcome',
    check: 'Before class',
    choose: 'Start at',
    handout: 'Save HTML sheet',
    print: 'Preview task sheet',
    assignBody: 'Students see the chosen prompt, then enter the same example.',
    link: 'Copy task link',
    qr: 'Student task QR code',
    noLink: 'Try a student tab or save a sheet here. Use the school site on other devices.',
    noState: 'Only the activity, case and step are shared. Work and responses stay private.',
    copied: 'Link copied.',
    selectLink: 'Copy the selected address.',
    openTask: 'Start activity',
    safety: 'No responses included',
    taskHint: 'Try the activity, then open Answer. Download your PDF and return it as instructed.',
    filesTitle: 'My work',
    work: 'Export work',
    continue: 'Continue later',
    save: 'Save progress',
    open: 'Open project',
    solo: 'For my teacher',
    card: 'My response',
    cardHint: 'Read the question, respond and save a PDF.',
    fileHint: 'Projects may contain private media. Response PDFs include only the question and your answers.',
    noFile: 'You can download a written response.',
    tip: 'No autosave or automatic submission.',
    safe: 'Leave out names and personal details.',
    a0: 'My answer',
    a1: 'What I tried',
    a2: 'My evidence',
    ph0: 'I think … because …',
    ph1: 'I tried …',
    ph2: 'I observed …',
    openCard: 'Open a response',
    downloadCard: 'Download PDF',
    printCard: 'Preview',
    workCard: 'Return the original PDF yourself. It contains no project, photos or voice recordings.',
    numberedCard: 'You can open numbered Safari copies such as .dd365card-2 without renaming them.',
    nothing: 'Write your answer first.',
    wrong: 'Choose a response PDF or legacy response from this activity.',
    replace: 'Replace this answer?',
    replaceHint: 'Unsaved text for this question will be replaced. Other tasks and projects stay intact.',
    confirm: 'Replace',
    ready: 'Download started. Check your Downloads.',
    opened: 'Response opened.',
    reviewStudents: 'Compare student responses',
    unrecordedPrompt: 'The original question was not recorded.',
    restoreStepHint: 'Open these answers with the following prompt. The activity itself stays in place.',
    reviewTitle: 'Compare responses',
    collect: 'Open student work',
    moreCards: 'Add more',
    how: 'Pupils download a PDF in Answer and return it through the usual school channel. Read the PDF or select several originals here to compare.',
    accepts:
      'Up to 50 original response PDFs or older responses from this activity. Reprinted PDFs are for reading only. Cleared when the tab closes.',
    loaded: 'Loaded',
    omit: 'Skipped',
    badGroup: 'Check activity and original files. Up to 50 responses per session.',
    clearGroup: 'Clear these cards',
    areYouSure: 'Remove all responses from this tab?',
    stillThere: 'Your downloaded files will be untouched.',
    clear: 'Clear',
    blank: 'No response',
    side: 'Choose two to compare',
    response: 'Response',
    prevCard: 'Previous card',
    nextCard: 'Next card',
    error: 'This action is unavailable. Check the original toolbar.',
    challenge: 'Task sheet',
    demo: 'Enlarge activity',
    stop: 'Stop',
    status: 'Presenting',
    notice: 'Processed on this device',
    guide: 'Controls',
    shortcuts: 'On the board, use arrows to step, Space for the timer, P to mark and Esc to exit.',
    fileClass: 'Download and share',
    report: 'Response summary',
    take: 'Use this step',
    join: 'Preview as a student',
    manual: 'Return to desk',
    nativeTip: 'Use subject tools on the original stage.',
    mode: 'Display options',
    tag: 'Class',
  },
}
import publication from '../lesson/release.json' with { type: 'json' }

// id identifies saved work. day is the public number on the calendar.
export const dd365Lessons = {
  main: {
    id: '006',
    day: publication.day,
    view: 'main',
    slug: 'raindrop-trails',
    area: 'explore',
    subject: { 'zh-HK': '地理', en: 'Geography' },
    team: 2,
    doIt: {
      'zh-HK': '固定兩點，切換鳥瞰圖，再用剖面檢查地勢有沒有高於視線。',
      en: 'Keep both points fixed. Compare the aerial view and profile to see whether terrain rises above the sightline.',
    },
    explain: {
      'zh-HK': '哪一段地形決定了結果？只提高觀察者的位置再驗證。',
      en: 'Which part of the terrain determined the result? Raise only the observer and check.',
    },
    expect: {
      'zh-HK': '用剖面上一段地形支持或修正原先的判斷。',
      en: 'Confirm or revise a prediction with one part of the profile.',
    },
    limit: {
      'zh-HK': '地形模型沒有涵蓋所有樹木和建築物，不能用作實地安全判斷。',
      en: 'The terrain omits some trees and buildings. Do not use it for safety decisions.',
    },
    title: { 'zh-HK': '香港地形實驗室', en: 'Hong Kong Terrain Lab' },
    ask: {
      'zh-HK': '從 A 點可以看見 B 點嗎？先在平面圖找一處可能的阻擋。',
      en: 'Is B visible from A? Predict one obstruction on the plan.',
    },
    start: '#R01',
    dark: false,
    accent: '#007266',
    feature: false,
    type: 'lab',
    code: 'R01',
    topic: { 'zh-HK': '兩點之間的視線', en: 'A line of sight' },
    coach: [
      {
        'zh-HK': '先遮去結果，請學生指向可能遮擋視線的位置。',
        en: 'Hide the result and point to a possible obstruction.',
      },
      {
        'zh-HK': '一人找地圖位置，一人對應剖面。保持端點不變再比較。',
        en: 'One pupil points on the map, the other on the profile. Keep both endpoints fixed.',
      },
      {
        'zh-HK': '請學生分辨最高點與首先遮擋視線的位置，並說明模型限制。',
        en: 'Distinguish the highest point from the first obstruction. Ask for one limitation.',
      },
    ],
    choices: {
      R02: {
        code: 'R02',
        start: '#R02',
        topic: { 'zh-HK': '獅子山', en: 'Relief profile 2' },
        ask: { 'zh-HK': '由九龍向北望，哪一段最陡峭？', en: 'Which part of the climb is steepest?' },
        doIt: {
          'zh-HK': '選兩段相同的水平距離，在剖面圖比較高差。',
          en: 'Compare height changes over equal horizontal distances.',
        },
        explain: { 'zh-HK': '等高線的疏密怎樣反映坡度？', en: 'How does contour spacing indicate slope?' },
        expect: {
          'zh-HK': '用地圖和剖面的兩項證據解釋「獅子山」的地勢。',
          en: 'Explain the terrain with two pieces of evidence from the map and profile.',
        },
        coach: [
          {
            'zh-HK': '請同學在平面圖指出 A 至 B 的方向，先用手勢預測剖面。',
            en: 'Point from A to B on the map. Predict the profile with a hand gesture.',
          },
          {
            'zh-HK': '一人追蹤等高線，一人核對剖面。比較時使用同一比例尺。',
            en: 'Match contours to the profile in pairs, using a consistent scale.',
          },
          {
            'zh-HK': '請各組指出支持自己解釋的位置，再展示鳥瞰圖核對。',
            en: 'Ask each group to point out its evidence before checking the aerial view.',
          },
        ],
      },
      R03: {
        code: 'R03',
        start: '#R03',
        topic: { 'zh-HK': '鳳凰山・大東山', en: 'Relief profile 3' },
        ask: { 'zh-HK': '兩個山頂之間，最低點在哪裏？', en: 'Where is the low point between the two peaks?' },
        doIt: {
          'zh-HK': '找出兩個山頂，在剖面圖標示其間的最低點。',
          en: 'Identify the two peaks. Locate the lowest point between them on the profile.',
        },
        explain: { 'zh-HK': '這個低點在等高線圖上有甚麼特徵？', en: 'What contour pattern marks that low point?' },
        expect: {
          'zh-HK': '用地圖和剖面的兩項證據解釋「鳳凰山・大東山」的地勢。',
          en: 'Explain the terrain with two pieces of evidence from the map and profile.',
        },
        coach: [
          {
            'zh-HK': '請同學在平面圖指出 A 至 B 的方向，先用手勢預測剖面。',
            en: 'Point from A to B on the map. Predict the profile with a hand gesture.',
          },
          {
            'zh-HK': '一人追蹤等高線，一人核對剖面。比較時使用同一比例尺。',
            en: 'Match contours to the profile in pairs, using a consistent scale.',
          },
          {
            'zh-HK': '請各組指出支持自己解釋的位置，再展示鳥瞰圖核對。',
            en: 'Ask each group to point out its evidence before checking the aerial view.',
          },
        ],
      },
      R04: {
        code: 'R04',
        start: '#R04',
        topic: { 'zh-HK': '西貢・蚺蛇尖', en: 'Relief profile 4' },
        ask: { 'zh-HK': '比較主峰兩側的坡度。', en: 'Compare the two sides of the peak.' },
        doIt: {
          'zh-HK': '在主峰兩側各選相同水平距離，從等高線和剖面各比較一次。',
          en: 'Compare equal runs on each side using contours and the profile.',
        },
        explain: { 'zh-HK': '兩幅圖的證據是否一致？', en: 'Do the two sources agree?' },
        expect: {
          'zh-HK': '用地圖和剖面的兩項證據解釋「西貢・蚺蛇尖」的地勢。',
          en: 'Explain the terrain with two pieces of evidence from the map and profile.',
        },
        coach: [
          {
            'zh-HK': '請同學在平面圖指出 A 至 B 的方向，先用手勢預測剖面。',
            en: 'Point from A to B on the map. Predict the profile with a hand gesture.',
          },
          {
            'zh-HK': '一人追蹤等高線，一人核對剖面。比較時使用同一比例尺。',
            en: 'Match contours to the profile in pairs, using a consistent scale.',
          },
          {
            'zh-HK': '請各組指出支持自己解釋的位置，再展示鳥瞰圖核對。',
            en: 'Ask each group to point out its evidence before checking the aerial view.',
          },
        ],
      },
      R05: {
        code: 'R05',
        start: '#R05',
        topic: { 'zh-HK': '大帽山・獅子山', en: 'Relief profile 5' },
        ask: { 'zh-HK': '相距這麼遠，兩地仍能互相看見嗎？', en: 'Can these distant locations see each other?' },
        doIt: {
          'zh-HK': '固定兩點，在剖面比較視線和沿途地面高度，再提高 B。',
          en: 'Compare ground height with the line of sight. Raise B only.',
        },
        explain: {
          'zh-HK': '兩地相距很遠，是否足以判斷能否互見？',
          en: 'Is distance alone enough to decide visibility?',
        },
        expect: {
          'zh-HK': '用地圖和剖面的兩項證據解釋「大帽山・獅子山」的地勢。',
          en: 'Explain the terrain with two pieces of evidence from the map and profile.',
        },
        coach: [
          {
            'zh-HK': '請同學在平面圖指出 A 至 B 的方向，先用手勢預測剖面。',
            en: 'Point from A to B on the map. Predict the profile with a hand gesture.',
          },
          {
            'zh-HK': '一人追蹤等高線，一人核對剖面。比較時使用同一比例尺。',
            en: 'Match contours to the profile in pairs, using a consistent scale.',
          },
          {
            'zh-HK': '請各組指出支持自己解釋的位置，再展示鳥瞰圖核對。',
            en: 'Ask each group to point out its evidence before checking the aerial view.',
          },
        ],
      },
      R06: {
        code: 'R06',
        start: '#R06',
        topic: { 'zh-HK': '昂坪・塘福', en: 'Relief profile 6' },
        ask: { 'zh-HK': '由高處望向海邊，中途有多少個山咀？', en: 'How many spurs lie on the route to the coast?' },
        doIt: {
          'zh-HK': '沿剖面由高向低找出凸起部分，再回到等高線圖逐一追蹤。',
          en: 'Trace rises on the section back to the contours.',
        },
        explain: { 'zh-HK': '怎樣分辨山咀和河谷？', en: 'How can you distinguish a spur from a valley?' },
        expect: {
          'zh-HK': '用地圖和剖面的兩項證據解釋「昂坪・塘福」的地勢。',
          en: 'Explain the terrain with two pieces of evidence from the map and profile.',
        },
        coach: [
          {
            'zh-HK': '請同學在平面圖指出 A 至 B 的方向，先用手勢預測剖面。',
            en: 'Point from A to B on the map. Predict the profile with a hand gesture.',
          },
          {
            'zh-HK': '一人追蹤等高線，一人核對剖面。比較時使用同一比例尺。',
            en: 'Match contours to the profile in pairs, using a consistent scale.',
          },
          {
            'zh-HK': '請各組指出支持自己解釋的位置，再展示鳥瞰圖核對。',
            en: 'Ask each group to point out its evidence before checking the aerial view.',
          },
        ],
      },
      R07: {
        code: 'R07',
        start: '#R07',
        topic: { 'zh-HK': '港島・扯旗山', en: 'Relief profile 7' },
        ask: { 'zh-HK': '比較海港一側和南坡的山勢。', en: 'Compare the harbour and southern slopes.' },
        doIt: {
          'zh-HK': '在剖面比較兩側坡度，回到鳥瞰圖找出最陡的一段。',
          en: 'Compare the slopes on the profile. Locate the steepest part on the aerial view.',
        },
        explain: {
          'zh-HK': '山勢較陡的一側，等高線應如何分布？',
          en: 'What contour spacing would you expect on the steeper side?',
        },
        expect: {
          'zh-HK': '用地圖和剖面的兩項證據解釋「港島・扯旗山」的地勢。',
          en: 'Explain the terrain with two pieces of evidence from the map and profile.',
        },
        coach: [
          {
            'zh-HK': '請同學在平面圖指出 A 至 B 的方向，先用手勢預測剖面。',
            en: 'Point from A to B on the map. Predict the profile with a hand gesture.',
          },
          {
            'zh-HK': '一人追蹤等高線，一人核對剖面。比較時使用同一比例尺。',
            en: 'Match contours to the profile in pairs, using a consistent scale.',
          },
          {
            'zh-HK': '請各組指出支持自己解釋的位置，再展示鳥瞰圖核對。',
            en: 'Ask each group to point out its evidence before checking the aerial view.',
          },
        ],
      },
      R08: {
        code: 'R08',
        start: '#R08',
        topic: { 'zh-HK': '馬鞍山', en: 'Relief profile 8' },
        ask: { 'zh-HK': '為甚麼這一側的等高線較密？', en: 'Why are the contours closer together on one side?' },
        doIt: {
          'zh-HK': '選兩段相同高度差的斜坡，比較水平距離。',
          en: 'Compare horizontal runs for the same change in elevation.',
        },
        explain: {
          'zh-HK': '等高線間距與水平距離有甚麼關係？',
          en: 'How does the spacing relate to the horizontal distance?',
        },
        expect: {
          'zh-HK': '用地圖和剖面的兩項證據解釋「馬鞍山」的地勢。',
          en: 'Explain the terrain with two pieces of evidence from the map and profile.',
        },
        coach: [
          {
            'zh-HK': '請同學在平面圖指出 A 至 B 的方向，先用手勢預測剖面。',
            en: 'Point from A to B on the map. Predict the profile with a hand gesture.',
          },
          {
            'zh-HK': '一人追蹤等高線，一人核對剖面。比較時使用同一比例尺。',
            en: 'Match contours to the profile in pairs, using a consistent scale.',
          },
          {
            'zh-HK': '請各組指出支持自己解釋的位置，再展示鳥瞰圖核對。',
            en: 'Ask each group to point out its evidence before checking the aerial view.',
          },
        ],
      },
    },
    facilitation: {
      byCode: {
        R01: 'sight',
        R02: 'relief',
        R03: 'relief',
        R04: 'relief',
        R05: 'sight',
        R06: 'relief',
        R07: 'relief',
        R08: 'relief',
      },
      library: {
        sight: {
          '5': {
            'zh-HK': '用預設兩點先投票，再揭示剖面。請一位學生指出第一個阻擋位置。',
            en: 'Vote on the two default points. Reveal the profile and point to the first obstruction.',
          },
          '10': {
            'zh-HK': '一人用平面圖預測，一人以剖面核對。兩點位置不變，只提高一端。',
            en: 'One pupil predicts from the map, the other reads the profile. Fix the locations and raise one end.',
          },
          '20': {
            'zh-HK': '先在平面圖標出預計的阻擋位置，再用鳥瞰圖和剖面交叉核對。提高 B 後，換一組同學解釋結果。',
            en: 'Predict the obstruction on the map. Cross-check the aerial view and section. Raise B and ask another pair to explain.',
          },
          probe: {
            'zh-HK': '若學生只指出最高峰，請他由 A 沿視線向 B 移動，找出地形首次觸及視線的位置。',
            en: 'If pupils point to the highest peak, trace from A to B until the terrain first meets the sightline.',
          },
          exit: {
            'zh-HK': '請學生指出剖面中支持判斷的位置，說明提高 B 可能有何影響，再說出地形模型的一項限制。',
            en: 'Identify evidence on the profile, explain the possible effect of raising B and name a model limitation.',
          },
        },
        relief: {
          '5': {
            'zh-HK': '全班用手勢預測地勢，教師顯示剖面，請學生指出一處吻合或不符的位置。',
            en: 'Trace the expected relief in the air. Reveal the profile and find one match or discrepancy.',
          },
          '10': {
            'zh-HK': '兩人沿同一方向閱讀平面圖和剖面，輪流指認同一地點。',
            en: 'Follow both views in the same direction. Take turns locating the same point.',
          },
          '20': {
            'zh-HK': '先畫出預測的剖面，核對等高線、剖面和鳥瞰圖。兩組交換草圖，指出需要修正的位置。',
            en: 'Sketch a section, then compare contours, section and aerial view. Swap sketches and propose a correction.',
          },
          probe: {
            'zh-HK': '若學生只憑照片判斷，請他找出兩條等高線和相應的高差。',
            en: 'If a pupil relies on the photograph, ask for two contours and the difference in elevation.',
          },
          exit: {
            'zh-HK': '在兩種視圖指出同一地點，說明哪項證據令你修正預測。',
            en: 'Point to the same place in two views and name evidence that changed your prediction.',
          },
        },
      },
    },
    rain: {
      id: '006',
      day: publication.day,
      view: 'rain',
      slug: 'raindrop-trails',
      area: 'explore',
      subject: { 'zh-HK': '地理與科學', en: 'Earth science' },
      team: 2,
      doIt: {
        'zh-HK': '先沿等高線預測兩個去向，播放水流。只把一個落點移過山脊再試。',
        en: 'Use contours to predict two routes. Run the flow, move just one drop over the ridge and retry.',
      },
      explain: {
        'zh-HK': '哪一個改動令水流終點改變？指出分水嶺的位置。',
        en: 'Which move changed the destination? Point to the watershed.',
      },
      expect: { 'zh-HK': '比較兩次流向，以地勢解釋分水嶺。', en: 'Use two runs to explain a watershed.' },
      limit: {
        'zh-HK': '模擬只示範地形與流向的關係，未計入所有渠道及排水設施。',
        en: 'The model illustrates relief and flow. It does not model every drain or channel.',
      },
      title: { 'zh-HK': '香港地形實驗室', en: 'Hong Kong Terrain Lab' },
      ask: {
        'zh-HK': '兩滴雨落在山脊兩側，會在下游相遇嗎？',
        en: 'Will drops on opposite sides of a ridge meet downstream?',
      },
      start: '#M018',
      dark: false,
      accent: '#007266',
      feature: false,
      type: 'lab',
      code: 'M018',
      topic: { 'zh-HK': '山脊兩側的雨滴', en: 'Rain on either side' },
      coach: [
        { 'zh-HK': '讓學生用手勢沿下降方向預測。', en: 'Trace the downhill directions in the air.' },
        { 'zh-HK': '固定一個落點，換人移動另一點。', en: 'Keep one drop fixed and swap the operator.' },
        {
          'zh-HK': '要求用等高線或高度解釋流向，追問模型遺漏了甚麼。',
          en: 'Ask for contour evidence and one limitation.',
        },
      ],
      choices: {
        D019: {
          code: 'D019',
          start: '#D019',
          topic: { 'zh-HK': '西灣山・水流', en: 'Flow · 1' },
          ask: {
            'zh-HK': '在「西灣山」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「西灣山」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A01E: {
          code: 'A01E',
          start: '#A01E',
          topic: { 'zh-HK': '西灣山・集水區 A', en: 'Catchment A · 1' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「西灣山」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B01Q: {
          code: 'B01Q',
          start: '#B01Q',
          topic: { 'zh-HK': '西灣山・集水區 B', en: 'Catchment B · 1' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「西灣山」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M029: {
          code: 'M029',
          start: '#M029',
          topic: { 'zh-HK': '鳳凰山・水流', en: 'Flow · 2' },
          ask: {
            'zh-HK': '在「鳳凰山」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「鳳凰山」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D02A: {
          code: 'D02A',
          start: '#D02A',
          topic: { 'zh-HK': '鳳凰山・水流', en: 'Flow · 2' },
          ask: {
            'zh-HK': '在「鳳凰山」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「鳳凰山」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A02F: {
          code: 'A02F',
          start: '#A02F',
          topic: { 'zh-HK': '鳳凰山・集水區 A', en: 'Catchment A · 2' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「鳳凰山」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B02R: {
          code: 'B02R',
          start: '#B02R',
          topic: { 'zh-HK': '鳳凰山・集水區 B', en: 'Catchment B · 2' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「鳳凰山」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M03A: {
          code: 'M03A',
          start: '#M03A',
          topic: { 'zh-HK': '八仙嶺・水流', en: 'Flow · 3' },
          ask: {
            'zh-HK': '在「八仙嶺」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「八仙嶺」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D03B: {
          code: 'D03B',
          start: '#D03B',
          topic: { 'zh-HK': '八仙嶺・水流', en: 'Flow · 3' },
          ask: {
            'zh-HK': '在「八仙嶺」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「八仙嶺」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A03G: {
          code: 'A03G',
          start: '#A03G',
          topic: { 'zh-HK': '八仙嶺・集水區 A', en: 'Catchment A · 3' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「八仙嶺」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B03S: {
          code: 'B03S',
          start: '#B03S',
          topic: { 'zh-HK': '八仙嶺・集水區 B', en: 'Catchment B · 3' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「八仙嶺」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M04B: {
          code: 'M04B',
          start: '#M04B',
          topic: { 'zh-HK': '蚺蛇尖・水流', en: 'Flow · 4' },
          ask: {
            'zh-HK': '在「蚺蛇尖」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「蚺蛇尖」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D04C: {
          code: 'D04C',
          start: '#D04C',
          topic: { 'zh-HK': '蚺蛇尖・水流', en: 'Flow · 4' },
          ask: {
            'zh-HK': '在「蚺蛇尖」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「蚺蛇尖」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A04H: {
          code: 'A04H',
          start: '#A04H',
          topic: { 'zh-HK': '蚺蛇尖・集水區 A', en: 'Catchment A · 4' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「蚺蛇尖」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B04T: {
          code: 'B04T',
          start: '#B04T',
          topic: { 'zh-HK': '蚺蛇尖・集水區 B', en: 'Catchment B · 4' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「蚺蛇尖」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M05C: {
          code: 'M05C',
          start: '#M05C',
          topic: { 'zh-HK': '針山・水流', en: 'Flow · 5' },
          ask: {
            'zh-HK': '在「針山」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            { 'zh-HK': '投影「針山」，先找山脊、河谷和低地。', en: 'Project the site. Locate high and low ground.' },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D05D: {
          code: 'D05D',
          start: '#D05D',
          topic: { 'zh-HK': '針山・水流', en: 'Flow · 5' },
          ask: {
            'zh-HK': '在「針山」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            { 'zh-HK': '投影「針山」，先找山脊、河谷和低地。', en: 'Project the site. Locate high and low ground.' },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A05J: {
          code: 'A05J',
          start: '#A05J',
          topic: { 'zh-HK': '針山・集水區 A', en: 'Catchment A · 5' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            { 'zh-HK': '投影「針山」，先找山脊、河谷和低地。', en: 'Project the site. Locate high and low ground.' },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B05V: {
          code: 'B05V',
          start: '#B05V',
          topic: { 'zh-HK': '針山・集水區 B', en: 'Catchment B · 5' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            { 'zh-HK': '投影「針山」，先找山脊、河谷和低地。', en: 'Project the site. Locate high and low ground.' },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M06D: {
          code: 'M06D',
          start: '#M06D',
          topic: { 'zh-HK': '大帽山・水流', en: 'Flow · 6' },
          ask: {
            'zh-HK': '在「大帽山」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「大帽山」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D06E: {
          code: 'D06E',
          start: '#D06E',
          topic: { 'zh-HK': '大帽山・水流', en: 'Flow · 6' },
          ask: {
            'zh-HK': '在「大帽山」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「大帽山」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A06K: {
          code: 'A06K',
          start: '#A06K',
          topic: { 'zh-HK': '大帽山・集水區 A', en: 'Catchment A · 6' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「大帽山」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B06W: {
          code: 'B06W',
          start: '#B06W',
          topic: { 'zh-HK': '大帽山・集水區 B', en: 'Catchment B · 6' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「大帽山」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M07E: {
          code: 'M07E',
          start: '#M07E',
          topic: { 'zh-HK': '紫羅蘭山・水流', en: 'Flow · 7' },
          ask: {
            'zh-HK': '在「紫羅蘭山」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「紫羅蘭山」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D07F: {
          code: 'D07F',
          start: '#D07F',
          topic: { 'zh-HK': '紫羅蘭山・水流', en: 'Flow · 7' },
          ask: {
            'zh-HK': '在「紫羅蘭山」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「紫羅蘭山」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A07M: {
          code: 'A07M',
          start: '#A07M',
          topic: { 'zh-HK': '紫羅蘭山・集水區 A', en: 'Catchment A · 7' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「紫羅蘭山」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B07X: {
          code: 'B07X',
          start: '#B07X',
          topic: { 'zh-HK': '紫羅蘭山・集水區 B', en: 'Catchment B · 7' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「紫羅蘭山」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M08F: {
          code: 'M08F',
          start: '#M08F',
          topic: { 'zh-HK': '孖崗山・水流', en: 'Flow · 8' },
          ask: {
            'zh-HK': '在「孖崗山」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「孖崗山」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D08G: {
          code: 'D08G',
          start: '#D08G',
          topic: { 'zh-HK': '孖崗山・水流', en: 'Flow · 8' },
          ask: {
            'zh-HK': '在「孖崗山」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「孖崗山」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A08N: {
          code: 'A08N',
          start: '#A08N',
          topic: { 'zh-HK': '孖崗山・集水區 A', en: 'Catchment A · 8' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「孖崗山」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B08Y: {
          code: 'B08Y',
          start: '#B08Y',
          topic: { 'zh-HK': '孖崗山・集水區 B', en: 'Catchment B · 8' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「孖崗山」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M09G: {
          code: 'M09G',
          start: '#M09G',
          topic: { 'zh-HK': '仙姑峰一帶・水流', en: 'Flow · 9' },
          ask: {
            'zh-HK': '在「仙姑峰一帶」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「仙姑峰一帶」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D09H: {
          code: 'D09H',
          start: '#D09H',
          topic: { 'zh-HK': '仙姑峰一帶・水流', en: 'Flow · 9' },
          ask: {
            'zh-HK': '在「仙姑峰一帶」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「仙姑峰一帶」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A09P: {
          code: 'A09P',
          start: '#A09P',
          topic: { 'zh-HK': '仙姑峰一帶・集水區 A', en: 'Catchment A · 9' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「仙姑峰一帶」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B09Z: {
          code: 'B09Z',
          start: '#B09Z',
          topic: { 'zh-HK': '仙姑峰一帶・集水區 B', en: 'Catchment B · 9' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「仙姑峰一帶」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M0AH: {
          code: 'M0AH',
          start: '#M0AH',
          topic: { 'zh-HK': '大東山・水流', en: 'Flow · 10' },
          ask: {
            'zh-HK': '在「大東山」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「大東山」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D0AJ: {
          code: 'D0AJ',
          start: '#D0AJ',
          topic: { 'zh-HK': '大東山・水流', en: 'Flow · 10' },
          ask: {
            'zh-HK': '在「大東山」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「大東山」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A0AQ: {
          code: 'A0AQ',
          start: '#A0AQ',
          topic: { 'zh-HK': '大東山・集水區 A', en: 'Catchment A · 10' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「大東山」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B0A0: {
          code: 'B0A0',
          start: '#B0A0',
          topic: { 'zh-HK': '大東山・集水區 B', en: 'Catchment B · 10' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「大東山」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M0BJ: {
          code: 'M0BJ',
          start: '#M0BJ',
          topic: { 'zh-HK': '石壁水塘・水流', en: 'Flow · 11' },
          ask: {
            'zh-HK': '在「石壁水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「石壁水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D0BK: {
          code: 'D0BK',
          start: '#D0BK',
          topic: { 'zh-HK': '石壁水塘・水流', en: 'Flow · 11' },
          ask: {
            'zh-HK': '在「石壁水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「石壁水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A0BR: {
          code: 'A0BR',
          start: '#A0BR',
          topic: { 'zh-HK': '石壁水塘・集水區 A', en: 'Catchment A · 11' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「石壁水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B0B1: {
          code: 'B0B1',
          start: '#B0B1',
          topic: { 'zh-HK': '石壁水塘・集水區 B', en: 'Catchment B · 11' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「石壁水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M0CK: {
          code: 'M0CK',
          start: '#M0CK',
          topic: { 'zh-HK': '龍脊・水流', en: 'Flow · 12' },
          ask: {
            'zh-HK': '在「龍脊」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            { 'zh-HK': '投影「龍脊」，先找山脊、河谷和低地。', en: 'Project the site. Locate high and low ground.' },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D0CM: {
          code: 'D0CM',
          start: '#D0CM',
          topic: { 'zh-HK': '龍脊・水流', en: 'Flow · 12' },
          ask: {
            'zh-HK': '在「龍脊」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            { 'zh-HK': '投影「龍脊」，先找山脊、河谷和低地。', en: 'Project the site. Locate high and low ground.' },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A0CS: {
          code: 'A0CS',
          start: '#A0CS',
          topic: { 'zh-HK': '龍脊・集水區 A', en: 'Catchment A · 12' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            { 'zh-HK': '投影「龍脊」，先找山脊、河谷和低地。', en: 'Project the site. Locate high and low ground.' },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B0C2: {
          code: 'B0C2',
          start: '#B0C2',
          topic: { 'zh-HK': '龍脊・集水區 B', en: 'Catchment B · 12' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            { 'zh-HK': '投影「龍脊」，先找山脊、河谷和低地。', en: 'Project the site. Locate high and low ground.' },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M0DM: {
          code: 'M0DM',
          start: '#M0DM',
          topic: { 'zh-HK': '薄扶林水塘・水流', en: 'Flow · 13' },
          ask: {
            'zh-HK': '在「薄扶林水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「薄扶林水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D0DN: {
          code: 'D0DN',
          start: '#D0DN',
          topic: { 'zh-HK': '薄扶林水塘・水流', en: 'Flow · 13' },
          ask: {
            'zh-HK': '在「薄扶林水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「薄扶林水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A0DT: {
          code: 'A0DT',
          start: '#A0DT',
          topic: { 'zh-HK': '薄扶林水塘・集水區 A', en: 'Catchment A · 13' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「薄扶林水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B0D3: {
          code: 'B0D3',
          start: '#B0D3',
          topic: { 'zh-HK': '薄扶林水塘・集水區 B', en: 'Catchment B · 13' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「薄扶林水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M0EN: {
          code: 'M0EN',
          start: '#M0EN',
          topic: { 'zh-HK': '大潭上水塘・水流', en: 'Flow · 14' },
          ask: {
            'zh-HK': '在「大潭上水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「大潭上水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D0EP: {
          code: 'D0EP',
          start: '#D0EP',
          topic: { 'zh-HK': '大潭上水塘・水流', en: 'Flow · 14' },
          ask: {
            'zh-HK': '在「大潭上水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「大潭上水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A0EV: {
          code: 'A0EV',
          start: '#A0EV',
          topic: { 'zh-HK': '大潭上水塘・集水區 A', en: 'Catchment A · 14' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「大潭上水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B0E4: {
          code: 'B0E4',
          start: '#B0E4',
          topic: { 'zh-HK': '大潭上水塘・集水區 B', en: 'Catchment B · 14' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「大潭上水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M0FP: {
          code: 'M0FP',
          start: '#M0FP',
          topic: { 'zh-HK': '大潭副水塘・水流', en: 'Flow · 15' },
          ask: {
            'zh-HK': '在「大潭副水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「大潭副水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D0FQ: {
          code: 'D0FQ',
          start: '#D0FQ',
          topic: { 'zh-HK': '大潭副水塘・水流', en: 'Flow · 15' },
          ask: {
            'zh-HK': '在「大潭副水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「大潭副水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A0FW: {
          code: 'A0FW',
          start: '#A0FW',
          topic: { 'zh-HK': '大潭副水塘・集水區 A', en: 'Catchment A · 15' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「大潭副水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B0F5: {
          code: 'B0F5',
          start: '#B0F5',
          topic: { 'zh-HK': '大潭副水塘・集水區 B', en: 'Catchment B · 15' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「大潭副水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M0GQ: {
          code: 'M0GQ',
          start: '#M0GQ',
          topic: { 'zh-HK': '大潭中水塘・水流', en: 'Flow · 16' },
          ask: {
            'zh-HK': '在「大潭中水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「大潭中水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D0GR: {
          code: 'D0GR',
          start: '#D0GR',
          topic: { 'zh-HK': '大潭中水塘・水流', en: 'Flow · 16' },
          ask: {
            'zh-HK': '在「大潭中水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「大潭中水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A0GX: {
          code: 'A0GX',
          start: '#A0GX',
          topic: { 'zh-HK': '大潭中水塘・集水區 A', en: 'Catchment A · 16' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「大潭中水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B0G6: {
          code: 'B0G6',
          start: '#B0G6',
          topic: { 'zh-HK': '大潭中水塘・集水區 B', en: 'Catchment B · 16' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「大潭中水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M0HR: {
          code: 'M0HR',
          start: '#M0HR',
          topic: { 'zh-HK': '九龍水塘・水流', en: 'Flow · 17' },
          ask: {
            'zh-HK': '在「九龍水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「九龍水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D0HS: {
          code: 'D0HS',
          start: '#D0HS',
          topic: { 'zh-HK': '九龍水塘・水流', en: 'Flow · 17' },
          ask: {
            'zh-HK': '在「九龍水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「九龍水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A0HY: {
          code: 'A0HY',
          start: '#A0HY',
          topic: { 'zh-HK': '九龍水塘・集水區 A', en: 'Catchment A · 17' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「九龍水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B0H7: {
          code: 'B0H7',
          start: '#B0H7',
          topic: { 'zh-HK': '九龍水塘・集水區 B', en: 'Catchment B · 17' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「九龍水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M0JS: {
          code: 'M0JS',
          start: '#M0JS',
          topic: { 'zh-HK': '大潭篤水塘・水流', en: 'Flow · 18' },
          ask: {
            'zh-HK': '在「大潭篤水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「大潭篤水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D0JT: {
          code: 'D0JT',
          start: '#D0JT',
          topic: { 'zh-HK': '大潭篤水塘・水流', en: 'Flow · 18' },
          ask: {
            'zh-HK': '在「大潭篤水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「大潭篤水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A0JZ: {
          code: 'A0JZ',
          start: '#A0JZ',
          topic: { 'zh-HK': '大潭篤水塘・集水區 A', en: 'Catchment A · 18' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「大潭篤水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B0J8: {
          code: 'B0J8',
          start: '#B0J8',
          topic: { 'zh-HK': '大潭篤水塘・集水區 B', en: 'Catchment B · 18' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「大潭篤水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M0KT: {
          code: 'M0KT',
          start: '#M0KT',
          topic: { 'zh-HK': '石梨貝水塘・水流', en: 'Flow · 19' },
          ask: {
            'zh-HK': '在「石梨貝水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「石梨貝水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D0KV: {
          code: 'D0KV',
          start: '#D0KV',
          topic: { 'zh-HK': '石梨貝水塘・水流', en: 'Flow · 19' },
          ask: {
            'zh-HK': '在「石梨貝水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「石梨貝水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A0K0: {
          code: 'A0K0',
          start: '#A0K0',
          topic: { 'zh-HK': '石梨貝水塘・集水區 A', en: 'Catchment A · 19' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「石梨貝水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B0K9: {
          code: 'B0K9',
          start: '#B0K9',
          topic: { 'zh-HK': '石梨貝水塘・集水區 B', en: 'Catchment B · 19' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「石梨貝水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M0MV: {
          code: 'M0MV',
          start: '#M0MV',
          topic: { 'zh-HK': '九龍接收水塘・水流', en: 'Flow · 20' },
          ask: {
            'zh-HK': '在「九龍接收水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「九龍接收水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D0MW: {
          code: 'D0MW',
          start: '#D0MW',
          topic: { 'zh-HK': '九龍接收水塘・水流', en: 'Flow · 20' },
          ask: {
            'zh-HK': '在「九龍接收水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「九龍接收水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A0M1: {
          code: 'A0M1',
          start: '#A0M1',
          topic: { 'zh-HK': '九龍接收水塘・集水區 A', en: 'Catchment A · 20' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「九龍接收水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B0MA: {
          code: 'B0MA',
          start: '#B0MA',
          topic: { 'zh-HK': '九龍接收水塘・集水區 B', en: 'Catchment B · 20' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「九龍接收水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M0NW: {
          code: 'M0NW',
          start: '#M0NW',
          topic: { 'zh-HK': '香港仔下水塘・水流', en: 'Flow · 21' },
          ask: {
            'zh-HK': '在「香港仔下水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「香港仔下水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D0NX: {
          code: 'D0NX',
          start: '#D0NX',
          topic: { 'zh-HK': '香港仔下水塘・水流', en: 'Flow · 21' },
          ask: {
            'zh-HK': '在「香港仔下水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「香港仔下水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A0N2: {
          code: 'A0N2',
          start: '#A0N2',
          topic: { 'zh-HK': '香港仔下水塘・集水區 A', en: 'Catchment A · 21' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「香港仔下水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B0NB: {
          code: 'B0NB',
          start: '#B0NB',
          topic: { 'zh-HK': '香港仔下水塘・集水區 B', en: 'Catchment B · 21' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「香港仔下水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M0PX: {
          code: 'M0PX',
          start: '#M0PX',
          topic: { 'zh-HK': '香港仔上水塘・水流', en: 'Flow · 22' },
          ask: {
            'zh-HK': '在「香港仔上水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「香港仔上水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D0PY: {
          code: 'D0PY',
          start: '#D0PY',
          topic: { 'zh-HK': '香港仔上水塘・水流', en: 'Flow · 22' },
          ask: {
            'zh-HK': '在「香港仔上水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「香港仔上水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A0P3: {
          code: 'A0P3',
          start: '#A0P3',
          topic: { 'zh-HK': '香港仔上水塘・集水區 A', en: 'Catchment A · 22' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「香港仔上水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B0PC: {
          code: 'B0PC',
          start: '#B0PC',
          topic: { 'zh-HK': '香港仔上水塘・集水區 B', en: 'Catchment B · 22' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「香港仔上水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M0QY: {
          code: 'M0QY',
          start: '#M0QY',
          topic: { 'zh-HK': '九龍副水塘・水流', en: 'Flow · 23' },
          ask: {
            'zh-HK': '在「九龍副水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「九龍副水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D0QZ: {
          code: 'D0QZ',
          start: '#D0QZ',
          topic: { 'zh-HK': '九龍副水塘・水流', en: 'Flow · 23' },
          ask: {
            'zh-HK': '在「九龍副水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「九龍副水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A0Q4: {
          code: 'A0Q4',
          start: '#A0Q4',
          topic: { 'zh-HK': '九龍副水塘・集水區 A', en: 'Catchment A · 23' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「九龍副水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B0QD: {
          code: 'B0QD',
          start: '#B0QD',
          topic: { 'zh-HK': '九龍副水塘・集水區 B', en: 'Catchment B · 23' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「九龍副水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M0RZ: {
          code: 'M0RZ',
          start: '#M0RZ',
          topic: { 'zh-HK': '城門水塘・水流', en: 'Flow · 24' },
          ask: {
            'zh-HK': '在「城門水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「城門水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D0R0: {
          code: 'D0R0',
          start: '#D0R0',
          topic: { 'zh-HK': '城門水塘・水流', en: 'Flow · 24' },
          ask: {
            'zh-HK': '在「城門水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「城門水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A0R5: {
          code: 'A0R5',
          start: '#A0R5',
          topic: { 'zh-HK': '城門水塘・集水區 A', en: 'Catchment A · 24' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「城門水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B0RE: {
          code: 'B0RE',
          start: '#B0RE',
          topic: { 'zh-HK': '城門水塘・集水區 B', en: 'Catchment B · 24' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「城門水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M0S0: {
          code: 'M0S0',
          start: '#M0S0',
          topic: { 'zh-HK': '大欖涌水塘・水流', en: 'Flow · 25' },
          ask: {
            'zh-HK': '在「大欖涌水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「大欖涌水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D0S1: {
          code: 'D0S1',
          start: '#D0S1',
          topic: { 'zh-HK': '大欖涌水塘・水流', en: 'Flow · 25' },
          ask: {
            'zh-HK': '在「大欖涌水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「大欖涌水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A0S6: {
          code: 'A0S6',
          start: '#A0S6',
          topic: { 'zh-HK': '大欖涌水塘・集水區 A', en: 'Catchment A · 25' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「大欖涌水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B0SF: {
          code: 'B0SF',
          start: '#B0SF',
          topic: { 'zh-HK': '大欖涌水塘・集水區 B', en: 'Catchment B · 25' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「大欖涌水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M0T1: {
          code: 'M0T1',
          start: '#M0T1',
          topic: { 'zh-HK': '石壁水塘・水流', en: 'Flow · 26' },
          ask: {
            'zh-HK': '在「石壁水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「石壁水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D0T2: {
          code: 'D0T2',
          start: '#D0T2',
          topic: { 'zh-HK': '石壁水塘・水流', en: 'Flow · 26' },
          ask: {
            'zh-HK': '在「石壁水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「石壁水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A0T7: {
          code: 'A0T7',
          start: '#A0T7',
          topic: { 'zh-HK': '石壁水塘・集水區 A', en: 'Catchment A · 26' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「石壁水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B0TG: {
          code: 'B0TG',
          start: '#B0TG',
          topic: { 'zh-HK': '石壁水塘・集水區 B', en: 'Catchment B · 26' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「石壁水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M0V2: {
          code: 'M0V2',
          start: '#M0V2',
          topic: { 'zh-HK': '下城門水塘・水流', en: 'Flow · 27' },
          ask: {
            'zh-HK': '在「下城門水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「下城門水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D0V3: {
          code: 'D0V3',
          start: '#D0V3',
          topic: { 'zh-HK': '下城門水塘・水流', en: 'Flow · 27' },
          ask: {
            'zh-HK': '在「下城門水塘」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「下城門水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A0V8: {
          code: 'A0V8',
          start: '#A0V8',
          topic: { 'zh-HK': '下城門水塘・集水區 A', en: 'Catchment A · 27' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「下城門水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B0VH: {
          code: 'B0VH',
          start: '#B0VH',
          topic: { 'zh-HK': '下城門水塘・集水區 B', en: 'Catchment B · 27' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「下城門水塘」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M0W3: {
          code: 'M0W3',
          start: '#M0W3',
          topic: { 'zh-HK': '船灣淡水湖・水流', en: 'Flow · 28' },
          ask: {
            'zh-HK': '在「船灣淡水湖」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「船灣淡水湖」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D0W4: {
          code: 'D0W4',
          start: '#D0W4',
          topic: { 'zh-HK': '船灣淡水湖・水流', en: 'Flow · 28' },
          ask: {
            'zh-HK': '在「船灣淡水湖」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「船灣淡水湖」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A0W9: {
          code: 'A0W9',
          start: '#A0W9',
          topic: { 'zh-HK': '船灣淡水湖・集水區 A', en: 'Catchment A · 28' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「船灣淡水湖」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B0WJ: {
          code: 'B0WJ',
          start: '#B0WJ',
          topic: { 'zh-HK': '船灣淡水湖・集水區 B', en: 'Catchment B · 28' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「船灣淡水湖」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        M0X4: {
          code: 'M0X4',
          start: '#M0X4',
          topic: { 'zh-HK': '萬宜水庫・水流', en: 'Flow · 29' },
          ask: {
            'zh-HK': '在「萬宜水庫」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「萬宜水庫」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        D0X5: {
          code: 'D0X5',
          start: '#D0X5',
          topic: { 'zh-HK': '萬宜水庫・水流', en: 'Flow · 29' },
          ask: {
            'zh-HK': '在「萬宜水庫」，兩滴雨會在到達出口前相遇嗎？',
            en: 'Will both drops meet before reaching an outlet?',
          },
          doIt: {
            'zh-HK': '根據等高線指出兩條水路，播放水流後找出相遇位置或各自的出口。',
            en: 'Predict the routes from contours. Trace them to a meeting point or separate outlets.',
          },
          explain: {
            'zh-HK': '指出一條山脊或河谷，用它解釋結果。',
            en: 'Point to one ridge or valley and use it to explain the outcome.',
          },
          expect: {
            'zh-HK': '用實際水路說明兩滴雨的去向。',
            en: 'Use the traced routes to explain the destinations.',
          },
          coach: [
            {
              'zh-HK': '投影「萬宜水庫」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '一人預測，一人追蹤。請同學指出地勢改變方向的位置。',
              en: 'One predicts and one follows the route. Mark a change in slope.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        A0XA: {
          code: 'A0XA',
          start: '#A0XA',
          topic: { 'zh-HK': '萬宜水庫・集水區 A', en: 'Catchment A · 29' },
          ask: {
            'zh-HK': '雨滴 A 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop A?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「萬宜水庫」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
        B0XK: {
          code: 'B0XK',
          start: '#B0XK',
          topic: { 'zh-HK': '萬宜水庫・集水區 B', en: 'Catchment B · 29' },
          ask: {
            'zh-HK': '雨滴 B 下游觀察點的水來自哪片山坡？',
            en: 'Which slopes drain to the gauge downstream of drop B?',
          },
          doIt: {
            'zh-HK': '沿山脊畫出流向觀察點的範圍。核對後，找一個畫錯或最難判斷的位置。',
            en: 'Trace the catchment along the ridges. Compare and identify one difficult point.',
          },
          explain: {
            'zh-HK': '如果把觀察點移到上游，集水面積會怎樣改變？',
            en: 'What happens to catchment area if the gauge moves upstream?',
          },
          expect: {
            'zh-HK': '用一段分水嶺說明集水區邊界。',
            en: 'Explain a catchment boundary with a drainage divide.',
          },
          coach: [
            {
              'zh-HK': '投影「萬宜水庫」，先找山脊、河谷和低地。',
              en: 'Project the site. Locate high and low ground.',
            },
            {
              'zh-HK': '讓同學逐段解釋邊界的依據，核對後交換角色。',
              en: 'Explain each segment before checking, then swap roles.',
            },
            {
              'zh-HK': '把判斷放回等高線圖，討論排水渠或水庫會怎樣影響真實情況。',
              en: 'Return to the map. Consider how drainage works and reservoirs affect the real situation.',
            },
          ],
        },
      },
      facilitation: {
        byCode: {
          M018: 'water',
          D019: 'water',
          A01E: 'water',
          B01Q: 'water',
          M029: 'water',
          D02A: 'water',
          A02F: 'water',
          B02R: 'water',
          M03A: 'water',
          D03B: 'water',
          A03G: 'water',
          B03S: 'water',
          M04B: 'water',
          D04C: 'water',
          A04H: 'water',
          B04T: 'water',
          M05C: 'water',
          D05D: 'water',
          A05J: 'water',
          B05V: 'water',
          M06D: 'water',
          D06E: 'water',
          A06K: 'water',
          B06W: 'water',
          M07E: 'water',
          D07F: 'water',
          A07M: 'water',
          B07X: 'water',
          M08F: 'water',
          D08G: 'water',
          A08N: 'water',
          B08Y: 'water',
          M09G: 'water',
          D09H: 'water',
          A09P: 'water',
          B09Z: 'water',
          M0AH: 'water',
          D0AJ: 'water',
          A0AQ: 'water',
          B0A0: 'water',
          M0BJ: 'water',
          D0BK: 'water',
          A0BR: 'water',
          B0B1: 'water',
          M0CK: 'water',
          D0CM: 'water',
          A0CS: 'water',
          B0C2: 'water',
          M0DM: 'water',
          D0DN: 'water',
          A0DT: 'water',
          B0D3: 'water',
          M0EN: 'water',
          D0EP: 'water',
          A0EV: 'water',
          B0E4: 'water',
          M0FP: 'water',
          D0FQ: 'water',
          A0FW: 'water',
          B0F5: 'water',
          M0GQ: 'water',
          D0GR: 'water',
          A0GX: 'water',
          B0G6: 'water',
          M0HR: 'water',
          D0HS: 'water',
          A0HY: 'water',
          B0H7: 'water',
          M0JS: 'water',
          D0JT: 'water',
          A0JZ: 'water',
          B0J8: 'water',
          M0KT: 'water',
          D0KV: 'water',
          A0K0: 'water',
          B0K9: 'water',
          M0MV: 'water',
          D0MW: 'water',
          A0M1: 'water',
          B0MA: 'water',
          M0NW: 'water',
          D0NX: 'water',
          A0N2: 'water',
          B0NB: 'water',
          M0PX: 'water',
          D0PY: 'water',
          A0P3: 'water',
          B0PC: 'water',
          M0QY: 'water',
          D0QZ: 'water',
          A0Q4: 'water',
          B0QD: 'water',
          M0RZ: 'water',
          D0R0: 'water',
          A0R5: 'water',
          B0RE: 'water',
          M0S0: 'water',
          D0S1: 'water',
          A0S6: 'water',
          B0SF: 'water',
          M0T1: 'water',
          D0T2: 'water',
          A0T7: 'water',
          B0TG: 'water',
          M0V2: 'water',
          D0V3: 'water',
          A0V8: 'water',
          B0VH: 'water',
          M0W3: 'water',
          D0W4: 'water',
          A0W9: 'water',
          B0WJ: 'water',
          M0X4: 'water',
          D0X5: 'water',
          A0XA: 'water',
          B0XK: 'water',
        },
        library: {
          water: {
            '5': {
              'zh-HK': '先指出山脊和下游位置。用手指預測水路，然後才顯示模型結果。',
              en: 'Locate a ridge and a downstream point. Trace a prediction before revealing the result.',
            },
            '10': {
              'zh-HK': '一人從高處往下追蹤，另一人由下游反查。用等高線核對兩個判斷。',
              en: 'Follow the flow downhill and then trace upstream with a partner. Check both using contours.',
            },
            '20': {
              'zh-HK': '先各自畫出分界。沿山脊比較兩組判斷，選一個有爭議的落點，用模型核對後再修訂。',
              en: 'Draw a divide independently. Compare two boundaries along a ridge, test a disputed drop and revise.',
            },
            probe: {
              'zh-HK': '若按直線距離選下游，追問「沿途每一段都有下降嗎？中間有山脊嗎？」',
              en: 'If proximity is used, ask whether every step descends and whether a ridge intervenes.',
            },
            exit: {
              'zh-HK': '指出一處令水流分開的地形，並說明模型遺漏的一個現實因素。',
              en: 'Locate a divide and name one real-world factor omitted by the model.',
            },
          },
        },
      },
    },
  },
}
export const dd365Files = {
  main_primary_1: {
    'zh-HK': '學生工作紙與課堂題號',
    en: 'Worksheet and task number',
  },
}
