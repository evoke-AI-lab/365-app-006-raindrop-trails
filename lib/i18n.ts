import type { KeptButton, KeptState } from './kept-work'

// Every string the app shows, in both languages. Add a key to both; TypeScript reports one that is missing.

export type Locale = 'zh-HK' | 'en'

const zhHK = {
  labDragPreview: '拖動中，放開後才會確定塔位和達標結果。',
  labTowerGap: '兩座塔要相隔至少 100 米。已保留原來的塔位。',
  labTowerLand: '請在陸地放塔。已保留原來的塔位。',
  labTowerMin: '已用最低塔高達標。試比較其他位置的盲區。',
  labRayQuestion: 'X 是沿線取樣點中淨空最小的一點，不計兩個端點。P 能看見塔頂嗎？',
  labRayMid: '中途最小淨空',
  labRayEnds: '只比較中途取樣點，不計兩個端點。接收點 P 離地 1.6 m。',
  labPostHelp: '按地圖放塔。拖動圓點或編號可移動塔位，亦可先選塔號再按新位置。標籤顯示地面高程。圓點代表單塔覆蓋，十字代表重疊，短橫線代表盲區。',
  labSignalGoal: '先從等高線預測山脊會否遮擋視線，再用「通視剖面」核對。',
  labSignalProfile: '通視剖面',
  labWritingProgress: '已輸入 {count} / {max} 字',
  labPlotOmitted: '請填寫第 {points} 點。',
  labPlotOutside: '請修正第 {points} 點的數值。',
  labPlotRule: '請輸入 {lo} 至 {hi} 米的整數。',
  labInspectRay: '樣點 X',
  labRayCompare: '比較同一位置的地面高程和視線高度',
  labSunCompare: '先看太陽高度角，再與地形仰角比較',
  labSectionAdvice: '在地圖選另一個樣點 P，或用「通視剖面」查看沿途地勢。',
  labDateCheck: '請核對日期',
  labDateError: '請輸入 2027 年內的有效日期。地圖暫用 {date}，已暫停評分和記錄。',
  labRestoreDate: '還原日期',
  labSunHorizon: '日出、日落取自天文台曆表。模型只在太陽高度角高於 0° 且高於地形仰角時才算直射，兩者在晨昏可相差數分鐘。',
  labSunLow: '模型高度角未越過 0°',
  labConfirmDate: '已更新日期和讀數。請核對後再記錄。',
  labZoom: '地圖倍率',
  labProfileRounding: '圖上高程取整至米，誤差按未取整的高程計算。',
  labDseReset: '重設會清除這個地點的 DSE 練習作答，包括文字和剖面。觀察簿內的記錄會保留。確定重設？',
  labDseSession: '作答只暫存於本頁的同一道題。離頁前請按「記錄」並下載觀察簿。',
  labRouteUndo: '「上一步」還原路線。回到相同路線後，開啟 DSE 練習可取回作答。',
  labUndoMap: '上一步還原路線',
  labRetryFullscreen: '已放大示範。這部裝置未能切換全螢幕。',
  labNewBase: '新基點',
  labNewBaseHint: '以現時的 B 為新基點，沿這條剖面比較水路。按「還原原題」可回到原來的位置。',
  labMissProbe: '漏圈 · 經過 P',
  labExtraProbe: '多圈 · 繞過 P',
  labOnDetour: '第 {num} 站暫停',
  labBackStage: '回到原題',
  labMapMismatch: '目前地圖與「{site}」原題的觀察條件不同。可繼續探索，或回到原題再作答。',
  labRecover: '重開「{site}」的原題地圖？目前地圖上未儲存的操作會消失，過關紀錄會保留。',
  labShortfall: '請減少供水承諾，並預留最後 10 單位。',
  labReserve: '請減少供水量，讓第三個月結束時仍有 10 單位。',
  labSupply: '還要多供應 {need} 單位。可增加部分月份的供水量。',
  labEarlierSuccess: '先前已通過此站。以下評語只適用於這次調度。',
  labDownloadAll: '下載全部 CSV（{count} 項）',
  labDownloadRows: '下載 {task} CSV（{count} 項）',
  labCsvReminder: '請先在下載項目核對全部 {count} 項記錄。只下載篩選結果會保留離頁提示。',
  labCsvSaved: '已取得全部記錄',
  labCsvDone: '已確認保存全部 {count} 項記錄。',
  labCsvDescription: '記錄只留在這個分頁。離開前請下載全部記錄，或另存目前篩選的任務。',
  labCustomRidge: '自選地形與視線',
  labCustomRain: '自選水路',
  labCustomMeet: '判斷匯流',
  labCustomFlow: '比較水路',
  labCustomBasin: '集水區 {leg} · 觀察點 P',
  labCustomAsk: '雨滴 A 和 B 會經過同一個陸地方格嗎？',
  labCustomDraw: '哪些山坡的雨水會流經水路 {leg} 上的觀察點 P？',
  labCustomRidgeAsk: '沿這條剖面線，從 A 能看見 B 嗎？',
  labCoach: '先在題圖上指出較高和較低的位置，再沿等高線找出山脊和河谷。',
  labExploreOnly: '集水區觀察',
  labExploreAsk: '沿水路移動 P，上游面積怎樣改變？',
  labExploreDo: '比較相鄰兩格的上游格數。兩個位置之間有沒有支流匯入？',
  labExploreExplain: '用格數乘以每格 225 平方米，解釋面積的變化。',
  labNoRidge: "這條剖面只供本頁練習。",
  labTarget: '調至 {height} m',
  labDelta: '與原來的 {start} 米相比，B 高了 {rise} 米。原本受阻最嚴重的位置，視線升高了 {lift} 米。',
  labLower: 'B 現在比原來的 {start} 米低了 {drop} 米。請比較視線與地面。',
  labSea: '沿線格網沒有高於海面的地形。請在「找地點」選擇有陸地的範圍，再比較視線。',
  labClear: '模型中的視線沒有穿過地面。試調低 B，或在平面圖上拖動兩點，再作預測。',
  labSeeLine: '比較剖面圖上的地面和視線。',
  labNoLand: '此範圍沒有可放置 C 的陸地樣本。',
  labLandTip: '請在「找地點」選擇有陸地的範圍。',
  labPickLand: '找地點',
  labQuestTarget: '預測後按「核對視線」，再試「調至 196.6 m」和「試通視臨界值」。',
  labNoEntry: "已開啟龍脊與石澳示例。請自行選擇練習。",
  labBadSwitch: '未能識別題號，已保留目前練習。',
  labNoPupil: "這個觀察點只供探索。請先選擇最少有 8 格的集水區，再練習圈圖。",
  labGaugeKeys: '集水區。方向鍵逐格移動 P，Shift 加方向鍵轉向或平移，加減鍵縮放，Home 回到全景。',
  labSketchKeys: '畫邊界。方向鍵移動十字，Enter 落筆，Backspace 撤銷。Shift 加方向鍵平移，加減鍵縮放，Home 回到全景。',
  labPanKeys: '方向鍵轉向或平移，加減鍵縮放，Home 回到全景。',
  labDropKeys: '雨滴地圖。方向鍵逐格移動已選雨滴，Shift 加方向鍵轉向或平移，加減鍵縮放，Home 回到全景。',
  labNoMotion: '沒有可跟隨的下游水路。',
  labLeave: '地圖上的作答尚未儲存。繼續會清除答案、理由或圈圖。要放棄這次作答嗎？',
  labReason: '你發現哪些地形線索？',
  labCount: '選填 · {count} / {max} 字',
  labLimit: '已達 {max} 字上限，超出的內容不會保留。',
  labTransient: '作答只保留在本頁。核對後可按「儲存結果」下載圖卡。',
  labBack: '返回原題',
  labSmall: 'P 的上游少於 8 格，未能出圈圖題。',
  labMoveP: '沿水路把 P 移向下游，再試畫。',
  labOtherPath: '這條水路到終點仍不足 8 格。請改選 {other}，或在「比較水路」移動雨滴。',
  labOtherSite: '兩條水路到終點都不足 8 格。請在「比較水路」移動雨滴，或換地點。',
  labExplore: '已在原來的 P 開啟觀察模式。',
  labNoPrint: '此處只供觀察。請先在地圖上選取合適的集水區，然後再列印。',
  labAttention: '上游範圍太小',
  labInkHint: '在地圖上點選橙色或紅色方格，或按下方按鈕，查看水路是否經過 P。',
  labTryCell: '請選擇橙色的漏圈格或紅色的多圈格。',
  labLocation: '東距 {x} · 北距 {y}',
  labGridNote: '座標為地名標記的香港 1980 方格網東距和北距，單位為米。',
  labRainReport: '雨水作答圖卡',
  labMapGuard: "地圖作答未儲存。核對後請在地圖按「儲存結果」。",
  labRainConfirm: '請在下載項目確認已取得這次作答的 PNG 圖卡。',
  labRainReceipt: '已取得圖卡',
  labRainSaved: '已確認取得這次作答的圖卡。',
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
  aiPausedWhy: '本網站這個月的 AI 預算已經用完，下個月會恢復。',
  rateLimited: '太頻密，請稍後再試',
  usageUnavailable: '用量服務暫時未能使用，請稍後再試。',
  accountInactive: '這個帳戶已停用。',
  reload: '登入已過期，請重新載入頁面。',
  invalidPrompt: '請輸入 1 至 4000 字。',
  error: '出現問題，請再試一次。',
  aiCheck: 'AI 可能會出錯，使用前請先核對。',
  noCredit: '你現在沒有可用的 AI 額度',
  creditPage: '查看你的額度和原因',
  aiOff: '這裏尚未開通 AI。',
  answerUnusable: 'AI 的回應不完整或不合用，請再試一次。',
  checkInput: '請檢查你輸入的內容：可能沒有填寫，或者太長。',
  filesLabel: '附加檔案（可以不加）',
  filesKinds: '圖片、PDF、Word、PowerPoint 和 Excel（新舊版本）、RTF、OpenDocument、Pages、Keynote、Numbers、影片、文字檔，或整個資料夾。大小和數目不限。影片只看畫面，不聽聲音。',
  filesPrivacy: '檔案內容會傳送到 AI 服務。請先遮蓋學生的姓名和其他個人資料。',
  chooseFiles: '選擇檔案',
  chooseFolder: '選擇資料夾',
  dropFiles: '也可以把檔案或資料夾拖到這裏。',
  filesChosen: '已選 {count} 個檔案。AI 只知道編號，不知道檔案名稱，除非你在問題中寫出名稱。',
  removeFile: '移除 {name}',
  removeAllFiles: '全部移除',
  readingFiles: '正在讀第 {file} 個檔案，共 {files} 個。',
  notesOnFiles: '檔案較多，AI 會分開閱讀，已讀完 {notes} 部分。',
  filesUnreadable: '所選的檔案全部未能讀取，所以沒有問 AI。原因寫在每個檔案旁邊。',
  whyEmpty: '在這個檔案裏找不到可以讀取的文字或圖片。',
  whyUnsupported: '不支援這種檔案。如果是文件，請先存成 PDF；如果是壓縮檔，請先解壓，再加入裏面的檔案。',
  whyOldOffice: '這個檔案用了 1997 年之前的 Office 格式。請先用 Word、Excel 或 PowerPoint 開啟，再另存為新的格式或 PDF。',
  whyPassword: '這個檔案有密碼。請先移除密碼。',
  whyDamaged: '檔案損壞，或未能讀完。',
  whyPicture: '這個瀏覽器打不開這種圖片。請先存成 JPEG 或 PNG。',
  whyVideo: '這個瀏覽器播放不到這段影片。請先轉成 MP4（H.264）。',
  openFrom: '請由 {brand} 進入',
  openLink: '前往 {brand} 打開這個 App',
  notConfigured: '這個 App 尚未完成設定',
  whyNoText: '在這個檔案裏找不到文字，而這種檔案裏的圖片不會讀。如果有圖片，請先存成 PDF。',
  whyOldIwork: '這個檔案用了 2013 年之前的 Pages、Keynote 或 Numbers 格式。請先用較新的版本開啟並儲存，或者存成 PDF。',
  whySound: '這是錄音或音樂。這裏的 AI 只會讀和看，不會聽。',
  whyGoogle: '這只是 Google 文件的連結，裏面沒有內容。請先在 Google 下載為 Word、Excel、PowerPoint 或 PDF。',
  whyGoogleLink: '這只是 Google 服務的連結，裏面沒有內容。請先在 Google 開啟，再把需要的內容存成 PDF 或截圖。',
  whyTooLong: '這個檔案的文字太多，未能讀完。請先分成幾個較小的檔案。',
}

export type Key = keyof typeof zhHK

const en: Record<Key, string> = {
  labDragPreview: 'Preview only. Release to confirm the tower position and check the target.',
  labTowerGap: 'Keep the towers at least 100 m apart. The previous positions have been kept.',
  labTowerLand: 'Place the tower on land. The previous positions have been kept.',
  labTowerMin: 'This layout meets the target at the minimum height. Compare its blind spots with another layout.',
  labRayQuestion: 'X has the smallest clearance among the sampled points, excluding both endpoints. Can P see the top of the tower?',
  labRayMid: 'Least interior clearance',
  labRayEnds: 'Only interior samples are compared, excluding both endpoints. The receiver at P is 1.6 m above ground.',
  labPostHelp: 'Click to place towers. Drag the dot or number to move a tower, or select a tower and click its new position. Labels show ground elevation. Dots indicate single coverage, crosses indicate overlap and dashes indicate blind spots.',
  labSignalGoal: 'Predict whether a ridge blocks the view from its contours, then check the sightline profile.',
  labSignalProfile: 'Sightline profile',
  labWritingProgress: '{count} / {max} characters',
  labPlotOmitted: 'Complete the heights at positions {points}.',
  labPlotOutside: 'Correct the heights at positions {points}.',
  labPlotRule: 'Enter whole metres from {lo} to {hi}, inclusive.',
  labInspectRay: 'Sample X',
  labRayCompare: 'Compare ground and sightline heights at the same position',
  labSunCompare: 'Check the solar altitude before comparing it with the terrain angle',
  labSectionAdvice: 'Choose another sample P on the map or open the line-of-sight profile to inspect the terrain.',
  labDateCheck: 'Check date',
  labDateError: 'Enter a valid date in 2027. The map still shows {date}. Scoring and recording are paused.',
  labRestoreDate: 'Restore date',
  labSunHorizon: 'Rise and set times come from the Observatory calendar. The model counts direct sunlight only when solar altitude exceeds both 0° and the terrain angle. The times can differ by several minutes near dawn and dusk.',
  labSunLow: 'Model altitude at or below 0°',
  labConfirmDate: 'The date and readings were updated. Check them before recording.',
  labZoom: 'Map zoom',
  labProfileRounding: 'Elevations are shown to the nearest metre. Errors use the unrounded values.',
  labDseReset: 'Reset this location and clear its DSE answers, explanations and sketches? Notebook entries will stay.',
  labDseSession: 'This page keeps your work with the same question. Record it and download the notebook before leaving.',
  labRouteUndo: 'Undo restores the route. Open DSE practice again on the same route to recover your answers.',
  labUndoMap: 'Undo route change',
  labRetryFullscreen: 'The demonstration is open. This device could not switch to full screen.',
  labNewBase: 'New origin',
  labNewBaseHint: 'This transect starts at the new B. Compare the two paths or restore the original starting points.',
  labMissProbe: 'Missed · passes through P',
  labExtraProbe: 'Extra · bypasses P',
  labOnDetour: 'Station {num} paused',
  labBackStage: 'Restore map',
  labMapMismatch: 'The current map differs from the setup for {site}. Keep exploring or restore the map before answering.',
  labRecover: 'Restore the original map for {site}? Unsaved changes to that map will be lost. Completed stations will be kept.',
  labShortfall: 'Promise less water and keep 10 units in reserve at the end.',
  labReserve: 'Reduce supply so at least 10 units remain after the third month.',
  labSupply: 'Supply {need} more units by increasing the allocation in one or more months.',
  labEarlierSuccess: 'You previously completed this station. This feedback is for your current plan.',
  labDownloadAll: 'All records as CSV ({count})',
  labDownloadRows: '{task} as CSV ({count})',
  labCsvReminder: 'Check your downloads for all {count} records. A filtered download keeps the reminder active.',
  labCsvSaved: 'All records received',
  labCsvDone: 'All {count} records confirmed.',
  labCsvDescription: 'Records last for this tab only. Download all records or save an extra copy of the filtered task.',
  labCustomRidge: 'Custom sightline',
  labCustomRain: 'Custom flow paths',
  labCustomMeet: 'Will the paths meet?',
  labCustomFlow: 'Compare routes',
  labCustomBasin: 'Catchment {leg} · gauge P',
  labCustomAsk: 'Will drops A and B pass through the same land cell?',
  labCustomDraw: 'Which slopes drain through point P on route {leg}?',
  labCustomRidgeAsk: 'Can you see B from A along this profile?',
  labCoach: 'Identify high and low ground, then use contours to locate ridges and valleys.',
  labExploreOnly: 'Catchment exploration',
  labExploreAsk: 'Move P along the route. How does its upstream area change?',
  labExploreDo: 'Compare upstream cell counts at adjacent positions. Does another stream join in between?',
  labExploreExplain: 'Multiply the number of cells by 225 m² to explain the change in area.',
  labNoRidge: "Practise with this profile on the current page.",
  labTarget: 'Set to {height} m',
  labDelta: 'Compared with the initial {start} m, B is {rise} m higher. At the original point of greatest obstruction, the sightline rises by {lift} m.',
  labLower: 'B is {drop} m below the starting height of {start} m. Compare the sightline with ground level.',
  labSea: 'The grid shows no terrain above sea level along this line. Choose an area with land to compare sightlines.',
  labClear: 'The sightline clears the ground in the model. Lower B or move the endpoints in plan view and try again.',
  labSeeLine: 'Compare the ground and the sightline in the profile.',
  labNoLand: 'This area has no land samples for point C.',
  labLandTip: 'Use Find a place to choose an area with land.',
  labPickLand: 'Find a place',
  labQuestTarget: 'Make a prediction and check the sightline. Try setting B to 196.6 m and then finding its clearance threshold.',
  labNoEntry: "Opened the Dragon’s Back and Shek O example. Choose an exercise.",
  labBadSwitch: 'Unrecognised code. Your current work has been kept.',
  labNoPupil: "Explore this point or select a catchment with at least eight cells to practise drawing.",
  labGaugeKeys: 'Catchment. Arrow keys move P by one cell. Shift and arrows turn or pan. Plus and minus zoom. Home resets.',
  labSketchKeys: 'Draw the boundary. Move the crosshair with arrows, mark with Enter and undo with Backspace. Shift and arrows pan. Plus and minus zoom. Home resets.',
  labPanKeys: 'Use arrows to turn or pan, plus and minus to zoom, and Home to reset.',
  labDropKeys: 'Rain map. Arrow keys move the selected drop. Shift and arrows turn or pan. Plus and minus zoom. Home resets.',
  labNoMotion: 'There is no downstream path to follow.',
  labLeave: 'Your work on the map is unsaved. Discard the answer, reason or drawing and continue?',
  labReason: 'What clues did you find in the terrain?',
  labCount: 'Optional · {count} / {max} characters',
  labLimit: 'Limit reached. Only the first {max} characters are retained.',
  labTransient: 'Work stays on this page. After checking, use Save result to download a snapshot.',
  labBack: 'Return to your task',
  labSmall: 'Fewer than 8 cells drain through P. A drawing task needs at least 8.',
  labMoveP: 'Move P farther downstream to try drawing.',
  labOtherPath: 'Even at its end this route has fewer than 8 cells. Choose {other} or move a drop in Compare routes.',
  labOtherSite: 'Both routes end with fewer than 8 cells. Move a drop in Compare routes or choose another location.',
  labExplore: 'Opened the original P for exploration.',
  labNoPrint: 'This location is for exploration. Select an eligible catchment on the map before printing.',
  labAttention: 'Catchment too small',
  labInkHint: 'Select an orange or red cell or use the buttons below to trace the flow past P.',
  labTryCell: 'Select an orange missed cell or a red extra cell.',
  labLocation: 'E {x} · N {y}',
  labGridNote: 'Coordinates refer to the place label in the Hong Kong 1980 Grid, in metres.',
  labRainReport: 'Rain answer snapshot',
  labMapGuard: "Your map work is unsaved. After checking it, choose Save result on the map.",
  labRainConfirm: 'Check your downloads for this PNG snapshot of your work.',
  labRainReceipt: 'I have the PNG',
  labRainSaved: 'Snapshot confirmed.',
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
  aiPausedWhy: 'This site\'s AI budget for this month is used up; it comes back next month.',
  rateLimited: 'Too many requests. Please try again shortly.',
  usageUnavailable: 'The usage service is not available at the moment. Please try again shortly.',
  accountInactive: 'This account is not active.',
  reload: 'Your session has expired. Please reload the page.',
  invalidPrompt: 'Please type between 1 and 4000 characters.',
  error: 'Something went wrong. Please try again.',
  aiCheck: 'AI can be wrong. Check the answer before you use it.',
  noCredit: 'You have no AI credit to use at the moment',
  creditPage: 'See your credit, and why',
  aiOff: 'AI is not switched on here yet.',
  answerUnusable: 'The AI\'s answer was incomplete or could not be used. Please try again.',
  checkInput: 'Please check what you entered: something is missing or too long.',
  filesLabel: 'Add files (optional)',
  filesKinds: 'Pictures, PDF, Word, PowerPoint and Excel (old and new), RTF, OpenDocument, Pages, Keynote, Numbers, videos, text files, or a whole folder. Any size and any number. A video is watched, not listened to.',
  filesPrivacy: 'What is in the files is sent to the AI service. Cover the names and other personal details of pupils first.',
  chooseFiles: 'Choose files',
  chooseFolder: 'Choose a folder',
  dropFiles: 'You can also drop files or a folder here.',
  filesChosen: 'Files chosen: {count}. The AI knows them by their numbers, and by name only if you write the name in your question.',
  removeFile: 'Remove {name}',
  removeAllFiles: 'Remove all',
  readingFiles: 'Reading file {file} of {files}.',
  notesOnFiles: 'There is a lot to read, so the AI reads it in parts. Parts read so far: {notes}.',
  filesUnreadable: 'None of the files could be read, so the AI was not asked. The reason is beside each file.',
  whyEmpty: 'No text or picture that can be read was found in this file.',
  whyUnsupported: 'This kind of file cannot be read. If it is a document, save it as a PDF first. If it is a zip or another archive, unpack it first and add the files in it.',
  whyOldOffice: 'This file is in a format of Office from before 1997. Open it in Word, Excel or PowerPoint first, and save it in the new format or as a PDF.',
  whyPassword: 'This file has a password. Remove the password first.',
  whyDamaged: 'The file is damaged, or could not be read to its end.',
  whyPicture: 'This browser cannot open this kind of picture. Save it as JPEG or PNG first.',
  whyVideo: 'This browser cannot play this video. Convert it to MP4 (H.264) first.',
  openFrom: 'Please open this app from {brand}',
  openLink: 'Open this app from {brand}',
  notConfigured: 'This app is not set up yet',
  whyNoText: 'No text was found in this file, and pictures in this kind of file are not read. If it has some, save it as a PDF first.',
  whyOldIwork: 'This file is in a format of Pages, Keynote or Numbers from before 2013. Open and save it in a newer version first, or save it as a PDF.',
  whySound: 'This is a sound recording or music. The AI here reads and looks, but does not listen.',
  whyGoogle: 'This is only a link to a Google file, with nothing in it. Download it from Google as Word, Excel, PowerPoint or PDF first.',
  whyGoogleLink: 'This is only a link to something at Google, with nothing in it. Open it there first, and save what you need as a PDF or a screenshot.',
  whyTooLong: 'There is more text in this file than can be read. Split it into smaller files first.',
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

/**
 * What an app that keeps work (lib/kept-work.ts) says of it: each state, each button with what it asks first, and the two of the choice
 * in `two`. The button is the one that `button()` gives.
 */
export const keptWords: Record<KeptState | KeptButton | `${KeptButton}Ask` | 'elsewhereAsk' | 'chooseHere' | 'chooseAccount', Record<Locale, string>> = {
  off: { 'zh-HK': '作品只留在本頁。離開前請儲存作品檔。', en: 'Work stays on this page. Save a file before leaving.' },
  unseen: {
    'zh-HK': '你的 365 帳戶內有這個 App 的作品，但暫時未能載入，本頁會再嘗試。如已在本頁開始寫，請先儲存作品檔。',
    en: 'Your 365 account has work from this app, but it could not be loaded yet. This page will try again. If you have already started writing here, save a file first.',
  },
  left: {
    'zh-HK': '你的 365 帳戶內仍有這個 App 的作品。本頁之後的更改不再保留，離開前請儲存作品檔。',
    en: 'Your 365 account still has work from this app. Changes on this page are no longer kept. Save a file before leaving.',
  },
  saving: { 'zh-HK': '正在保留…', en: 'Keeping…' },
  kept: { 'zh-HK': '已保留在這部裝置。請不時儲存作品檔作備份。', en: 'Kept on this device. Save a file now and then as a backup.' },
  both: { 'zh-HK': '已保留在這部裝置和你的 365 帳戶。請不時儲存作品檔作備份。', en: 'Kept on this device and in your 365 account. Save a file now and then as a backup.' },
  account: { 'zh-HK': '已保留在你的 365 帳戶，這部裝置沒有副本。', en: 'Kept in your 365 account, with no copy on this device.' },
  two: {
    'zh-HK': '這裏的作品與 365 帳戶內的不同。請選擇繼續使用哪一份；另一份會被取代，請先儲存作品檔。',
    en: 'The work here and the work in your 365 account differ. Choose which one to go on with. It replaces the other, so save a file first.',
  },
  failed: { 'zh-HK': '未能保留。離開前請儲存作品檔。', en: 'Your work could not be kept. Save a file before leaving.' },
  elsewhere: {
    'zh-HK': '保留的作品已在另一個分頁改動，本頁不再自動保留。請儲存作品檔，或重新載入。',
    en: 'The kept work was changed in another tab, so this page keeps no more. Save a file, or reload.',
  },
  elsewhereAsk: {
    'zh-HK': '這個瀏覽器保留的可能是另一分頁較新的作品。要刪除那份作品嗎？請先儲存本頁的作品檔。',
    en: 'This browser may have newer work from another tab. Delete that copy? Save a file of this page first.',
  },
  unreadable: {
    'zh-HK': '未能讀取之前保留的作品。如要重新保留，請先刪除它。',
    en: 'The work that was kept cannot be read. To start again, delete it first.',
  },
  keep: { 'zh-HK': '在這部裝置保留', en: 'Keep on this device' },
  keepAsk: {
    'zh-HK': '請只在自己的裝置上保留。下次在這個瀏覽器開啟時，作品會自動出現。使用同一帳戶的人會看到它，這個網站的其他 App 亦可讀取，所以不要寫下私人資料。瀏覽器可能會清除作品，請另存作品檔作備份。',
    en: 'Only on your own device. Your work will be here the next time you open this page in this browser. Anyone who uses the same account will see it, and other apps on this website can read it, so write nothing private. The browser may clear it: save a file as a backup.',
  },
  keepBoth: { 'zh-HK': '在這部裝置及 365 帳戶保留', en: 'Keep here and in my 365 account' },
  keepBothAsk: {
    'zh-HK': '作品會保留在這部裝置，並存入你的 365 帳戶，讓你在其他裝置繼續。請只在自己的裝置上這樣做。使用同一帳戶的人會看到並可更改它，這個網站的其他 App 亦可讀取，營運 365 的人員技術上亦能讀取，所以不要寫下私人資料。作品會一直保留，直至你在這裏或 365 的「設定」刪除。請另存作品檔作備份。',
    en: 'Your work is kept on this device and in your 365 account, so that you can go on with it on another one. Only on your own device. Anyone who uses the same account can see and change it, other apps on this website can read it, and so can the people who run 365, so write nothing private. It stays until you delete it here or in the settings of 365. Save a file as a backup.',
  },
  forget: { 'zh-HK': '不再保留', en: 'Stop keeping' },
  forgetAsk: {
    'zh-HK': '要刪除這部裝置上保留的作品嗎？本頁的作品不受影響，離開前請儲存作品檔。',
    en: 'Delete the work kept on this device? What is on this page stays. Save a file before leaving.',
  },
  forgetHere: { 'zh-HK': '從這部裝置移除', en: 'Remove from this device' },
  forgetHereAsk: {
    'zh-HK': '要移除這部裝置上的副本嗎？365 帳戶內的作品會保留。',
    en: 'Remove the copy on this device? The work in your 365 account stays.',
  },
  forgetAccount: { 'zh-HK': '從 365 帳戶刪除', en: 'Delete from my 365 account' },
  forgetAccountAsk: {
    'zh-HK': '要刪除 365 帳戶內的作品嗎？本頁的作品不受影響，離開前請儲存作品檔。',
    en: 'Delete the work in your 365 account? What is on this page stays. Save a file before leaving.',
  },
  chooseHere: { 'zh-HK': '用這裏的作品', en: 'Use the work here' },
  chooseAccount: { 'zh-HK': '用 365 帳戶的作品', en: 'Use the one in my account' },
}

// The two languages of the shared desk and the authored task prompts.
// The 12 sample sites and 17 reservoir pairs use the local gazetteer and reservoir names.
export const rainPlaceEN: Record<string, string> = {
  '西灣山': 'Sai Wan Shan',
  '鳳凰山': 'Lantau Peak',
  '八仙嶺': 'Pat Sin Leng',
  '蚺蛇尖': 'Sharp Peak',
  '針山': 'Needle Hill',
  '大帽山': 'Tai Mo Shan',
  '紫羅蘭山': 'Violet Hill',
  '孖崗山': 'The Twins',
  '大東山': 'Sunset Peak',
  '龍脊': 'Dragon\'s Back',
  '仙姑峰一帶': 'Hsien Ku Fung area',
  '薄扶林水塘': 'Pok Fu Lam Reservoir',
  '大潭上水塘': 'Tai Tam Upper Reservoir',
  '大潭副水塘': 'Tai Tam Byewash Reservoir',
  '大潭中水塘': 'Tai Tam Intermediate Reservoir',
  '九龍水塘': 'Kowloon Reservoir',
  '大潭篤水塘': 'Tai Tam Tuk Reservoir',
  '石梨貝水塘': 'Shek Lei Pui Reservoir',
  '九龍接收水塘': 'Kowloon Reception Reservoir',
  '香港仔下水塘': 'Aberdeen Lower Reservoir',
  '香港仔上水塘': 'Aberdeen Upper Reservoir',
  '九龍副水塘': 'Kowloon Byewash Reservoir',
  '城門水塘': 'Shing Mun Reservoir',
  '大欖涌水塘': 'Tai Lam Chung Reservoir',
  '石壁水塘': 'Shek Pik Reservoir',
  '下城門水塘': 'Lower Shing Mun Reservoir',
  '船灣淡水湖': 'Plover Cove Reservoir',
  '萬宜水庫': 'High Island Reservoir',
}

export const dd365Texts = {
  'zh-HK': {
    leadIn: "課堂安排",
    clarify: "學生卡住時",
    exitCheck: "離堂前",
    planExtra: "按時長帶領、追問及評估",
    overlayTrial: "開啟疊圖實驗",
    notebookName: "我的練習",
    bookName: "插圖冊",
    practiceHint: "插圖冊與練習答案分開儲存。請在「我的練習」重開練習檔。",
    storyName: "紙偶故事",
    filmName: "剪接室電影",
    storySeparate: "故事和電影分開儲存。請返回相應的片場開啟作品。",
    alsoOpen: "還有另一份作品未儲存",
    lab: "探究",
    labTitle: "我的探究",
    lessonPlan: "教師教案",
    planPrint: "預覽及下載教案",
    coaching: "帶領方法",
    checkProject: "請到「下載項目」查看最新的作品檔。若已取消，請重新儲存。",
    confirmed: "已找到作品檔",
    stillWorking: "尚未儲存",
    checked: "已確認保留這個版本。",
    noAuto: "離開前請儲存進度。下次按「開啟舊作」選取作品檔。",
    startHere: "開始試驗",
    typeGame: "遊戲",
    typeStudio: "創作實驗",
    typeTool: "學習工具",
    typeLab: "探究實驗室",
    again: "稍後確認",
    previewTitle: "列印預覽",
    printBack: "返回",
    saveHTML: "下載 HTML",
    noPrint: "未能開啟列印視窗。請直接下載 PDF。",
    printHint: "可直接下載圖像版 PDF。如需選取文字，請下載 HTML 或使用系統列印。",
    systemPrint: "系統列印",
    savePDF: "下載 PDF",
    pdfError: "未能建立 PDF。請下載 HTML，以瀏覽器開啟後列印。",
    moveHere: "轉至本頁",
    moveHint: "將投影移至本頁，保留步驟、計時及筆畫。",
    graphics: "繪圖方式",
    flat: "另開輕量版",
    depth: "另開立體版",
    alternate: "從示例開始，本頁保留。立體效果視裝置的圖像處理能力而定。",
    flatOn: "正在使用輕量繪圖。學習任務及計算方式維持不變。",
    chapters: "章節",
    back: "返回作品目錄",
    about: "作品資料",
    common: "課堂工具",
    actions: "學科操作",
    undo: "復原",
    redo: "重做",
    restart: "另開一次活動",
    retry: "重新開始",
    retryBody: "另開一頁由示例開始，本頁的進度會保留至關閉為止。",
    fresh: "開啟新分頁",
    files: "檔案",
    tutorial: "操作教學",
    planForTeachers: "供老師備課、列印教案及投影示範。",
    close: "關閉",
    lang: "切換課堂工具語言至英文",
    language: "EN",
    frameOnly: "課堂工具已切換為繁體中文，原有教材保留原文。",
    room: "教案與示範",
    team1: "個人",
    team2: "二人一組",
    team3: "小組",
    length: "課堂時間",
    minutes: "分鐘",
    step0: "想一想",
    step1: "動手做",
    step2: "說明發現",
    next: "下一步",
    prev: "上一步",
    board: "本頁投影",
    boardNow: "在本頁投影",
    second: "另開投影視窗",
    otherWindow: "已在本機開啟投影視窗。",
    focus: "顯示投影視窗",
    end: "結束投影",
    hide: "遮蓋題目",
    reveal: "顯示題目",
    covered: "已暫停投影",
    start: "開始計時",
    pause: "暫停計時",
    clearTime: "重新計時",
    pen: "畫筆",
    rubber: "清除筆畫",
    penHint: "在題目上畫線，或點選起點和終點。切換步驟後可返回查看。",
    presentHint: "可直接投影本頁，或在這部電腦另開視窗示範。",
    blocked: "未能開啟新視窗。請選「本頁投影」。",
    showWorkHint: "這會顯示作品現有內容。請先檢查姓名、相片和答案。",
    nativeGuide: "活動指引",
    more: "教學提示與資料",
    expected: "學習成果",
    check: "課前留意",
    invalidTask: "未能開啟題目",
    invalidTaskHelp: "請在本頁選擇另一個練習。",
    exploreInstead: "自行練習",
    filesTitle: "我的作品",
    work: "匯出作品",
    continue: "留給自己，下次繼續",
    save: "儲存進度",
    open: "開啟舊作",
    fileHint: "要繼續編輯，請保留最新的作品檔。",
    tip: "離開前請匯出想保留的內容。",
    ready: "已建立下載，請檢查下載資料夾。",
    error: "暫時未能執行此操作，請稍後再試。",
    demo: "放大示範",
    status: "投影中",
    shortcuts: "投影時可用左右鍵轉頁、空白鍵計時、P 鍵畫線、Esc 鍵離開。",
    localHint: "各人在自己的裝置操作。投影只顯示這部裝置的示範。",
    exploreHint: "按自己的進度試一試，再比較結果。",
  },
  en: {
    leadIn: "How to run it",
    clarify: "If pupils get stuck",
    exitCheck: "Before pupils leave",
    planExtra: "Pacing, prompts and assessment",
    overlayTrial: "Open overlay experiment",
    notebookName: "My practice",
    bookName: "Diagram book",
    practiceHint: "Save diagrams and practice separately. Reopen practice files in My practice.",
    storyName: "Puppet story",
    filmName: "Edited film",
    storySeparate: "Save the story and edited film separately. Open each in the studio where you made it.",
    alsoOpen: "Another project still needs saving",
    lab: "Explore",
    labTitle: "My investigation",
    lessonPlan: "Teaching plan",
    planPrint: "Preview lesson plan",
    coaching: "How to lead",
    checkProject: "Check Downloads for the latest project. Save again if you cancelled.",
    confirmed: "I found the file",
    stillWorking: "Unsaved",
    checked: "This copy is confirmed.",
    noAuto: "Save before leaving. Use Open project next time.",
    startHere: "Try it",
    typeGame: "Game",
    typeStudio: "Creative studio",
    typeTool: "Learning tool",
    typeLab: "Learning lab",
    again: "Later",
    previewTitle: "Print preview",
    printBack: "Back",
    saveHTML: "Save HTML",
    noPrint: "Could not open a print dialog. Save the PDF instead.",
    printHint: "The PDF is an image. For selectable text, save HTML or use system print.",
    systemPrint: "Print",
    savePDF: "Save PDF",
    pdfError: "Could not create a PDF. Open the saved HTML in a browser to print it.",
    moveHere: "Move here",
    moveHint: "Move the board here with its step, timer and marks.",
    graphics: "Rendering",
    flat: "Open a lighter view",
    depth: "Open the 3D view",
    alternate: "The example opens in a new tab. The current tab stays open. 3D depends on device support.",
    flatOn: "The lighter view keeps the same task and calculations.",
    chapters: "Chapters",
    back: "Back to the collection",
    about: "About this activity",
    common: "Class tools",
    actions: "Activity controls",
    undo: "Undo",
    redo: "Redo",
    restart: "Open a fresh activity",
    retry: "Start over",
    retryBody: "A fresh example will open in a new tab. Work in this tab stays here until you close it.",
    fresh: "Open in a new tab",
    files: "Files",
    tutorial: "Tutorial",
    planForTeachers: "For teachers to plan, print and present a lesson.",
    close: "Close",
    lang: "Switch class tools to Traditional Chinese",
    language: "繁",
    frameOnly: "Class tools are now in English. The lesson retains its original language.",
    room: "Lesson plan and demonstration",
    team1: "Individual",
    team2: "Pairs",
    team3: "Groups",
    length: "Lesson time",
    minutes: "min",
    step0: "Think",
    step1: "Try",
    step2: "Explain",
    next: "Next",
    prev: "Back",
    board: "Project here",
    boardNow: "Present here",
    second: "New projection window",
    otherWindow: "The projection window is open on this computer.",
    focus: "Show board window",
    end: "End presentation",
    hide: "Cover",
    reveal: "Reveal",
    covered: "Screen covered",
    start: "Start timer",
    pause: "Pause timer",
    clearTime: "Restart timer",
    pen: "Pen",
    rubber: "Clear marks",
    penHint: "Draw, or tap two endpoints. Your marks stay with this step.",
    presentHint: "Present here or open another window on this computer.",
    blocked: "The window could not open. Choose Project here.",
    showWorkHint: "The current work will be visible. Check names, photos and answers first.",
    nativeGuide: "Activity guide",
    more: "Notes and sources",
    expected: "Outcome",
    check: "Before class",
    invalidTask: "Question unavailable",
    invalidTaskHelp: "Choose another exercise here.",
    exploreInstead: "Practise on my own",
    filesTitle: "My work",
    work: "Export work",
    continue: "Continue later",
    save: "Save progress",
    open: "Open project",
    fileHint: "Keep the latest project file to continue editing.",
    tip: "Export what you want to keep before leaving.",
    ready: "Download started. Check your Downloads.",
    error: "This action is unavailable. Please try again later.",
    demo: "Enlarge activity",
    status: "Presenting",
    shortcuts: "On the board, use arrows to step, Space for the timer, P to mark and Esc to exit.",
    localHint: "Everyone works on their own device. Projection shows the demonstration on this device.",
    exploreHint: "Try each step at your own pace and compare the results.",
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
    'zh-HK': '練習紙與結果',
    en: 'Practice sheet and results',
  },
}

// Only authored interface instructions. The guide stores no form values.
export const dd365Tutorial = {
  "zh-HK": {
    "name": "操作教學",
    "next": "下一步",
    "prev": "上一步",
    "locate": "定位",
    "locateLabel": "移至提示所指的位置",
    "finish": "完成",
    "exit": "退出操作教學",
    "fold": "收起操作教學",
    "resume": "繼續教學",
    "unavailable": [
      "回到操作畫面",
      "如果已轉到其他工具，可先返回作品，或按「下一步」繼續。"
    ],
    "tips": {
      "map": [
        "找出 A 和 B",
        "拖動 A 或 B 改變剖面線，或保留目前位置。先猜一猜，兩點之間能否互相看見？"
      ],
      "sketch": [
        "畫出預測的山形",
        "在剖面圖由左向右拖動。左端是 A，右端是 B。覺得山坡較高，就把線畫高一點。"
      ],
      "compareLine": [
        "沿剖面查看地形",
        "在剖面圖上移動，對照地圖上的位置。看看地面和視線在哪裏最接近。"
      ],
      "vote": [
        "先作判斷",
        "如果山坡高過連接兩雙眼睛的直線，視線便受阻。選出你的預測。"
      ],
      "reveal": [
        "核對視線",
        "按「核對視線」，對照預測和實際剖面。紅色線段表示地形高於視線。"
      ],
      "peak": [
        "找出最高點",
        "按「剖面最高點」，對照地圖和剖面，看看最高點是否也擋住視線。"
      ],
      "check": [
        "讀取結果",
        "看看兩點能否互相看見。視線受阻時，找出由 A 起首次受阻的位置。"
      ],
      "height": [
        "改變 B 的高度",
        "拖動滑桿調整 B 離地的高度。觀察回應，看看視線會否由受阻變成暢通。"
      ],
      "scope": [
        "換個角度看山形",
        "選「立體」再拖動地形改變視角。核對視線後，也可以試「剖開」或「現場」。"
      ],
      "menu": [
        "切換地圖工具",
        "在這排工具中選擇要看的地圖。回到剛才的工具可繼續原有操作。"
      ],
      "switch": [
        "再試雨水地圖",
        "按「雨水與集水區」可跟著另一組提示看水路。想留在這裏，按教學的「完成」。"
      ],
      "water": [
        "移動一滴雨",
        "在地圖找出 A 和 B。拖動雨滴，或者用方向鍵逐格移動，觀察水路怎樣變。"
      ],
      "wet": [
        "認識水路",
        "先找出兩個雨滴的位置，再沿地勢向下追蹤水流方向。"
      ],
      "shift": [
        "逐格移動 B",
        "慢慢拖動滑桿。比較 B 移動前後，兩條水路是否仍然匯合。"
      ],
      "follow": [
        "跟著水滴走",
        "按「跟隨 B」看看沿途的轉彎。需要時可暫停，或回到全景。"
      ],
      "compare": [
        "比較兩條水路",
        "按「比較水路」看 A 和 B 的路線，留意兩條線有沒有經過同一格。"
      ],
      "basin": [
        "打開集水區",
        "按「集水區」，找出觀察點 P 和地圖上圈出的上游範圍。"
      ],
      "point": [
        "沿河移動觀察點",
        "拖動滑桿移動 P，看看上游面積怎樣改變。試找出面積突然增加的位置。"
      ],
      "catchment": [
        "移動觀察點",
        "先按「集水區」，再拖動剖面下方的滑桿，觀察 P 的上游面積。"
      ],
      "practice": [
        "試做地圖練習",
        "按「地圖練習」，選擇預測匯流或圈出集水區。關閉選單也可繼續探索。"
      ],
      "practiceMenu": [
        "打開地圖練習",
        "按作品名稱打開工具選單，再選「地圖練習」。"
      ],
      "backMap": [
        "回到地形剖面",
        "按「地形與視線」可繼續原來的地圖，或按「完成」留在雨水地圖。"
      ],
      "meet": [
        "先看地形",
        "沿等高線找山脊和山谷。想一想 A 和 B 會向哪一邊流。"
      ],
      "guess": [
        "選擇預測",
        "選「會匯合」或「不會匯合」。兩滴雨流經同一個陸地方格便算匯合。"
      ],
      "why": [
        "記下理由",
        "可以寫下你從地形讀到的線索，例如兩點之間有沒有山脊。"
      ],
      "open": [
        "揭開水路",
        "選好預測後按「揭開水路」，沿線找出兩滴雨有沒有經過同一格。"
      ],
      "trace": [
        "開始畫邊界",
        "選「畫邊界」。要先移動地圖，可暫時切換至「移動地圖」。"
      ],
      "draw": [
        "圈出集水區",
        "先找出 P，沿山脊圈出它的上游範圍。需要更多空間時，可收起教學。"
      ],
      "grade": [
        "比對邊界",
        "畫好後按「比對集水區」，看看哪些地方漏圈或多圈了。"
      ],
      "feedback": [
        "對照結果",
        "沿著地圖上的路線或色塊，找出結果和原來預測不同的地方。"
      ],
      "repeat": [
        "再試一次",
        "想更改預測或邊界，可按重試按鈕再做一次。"
      ],
      "record": [
        "保留結果",
        "需要保留本次結果時，可按「儲存結果」下載到自己的裝置。"
      ],
      "leave": [
        "返回探索",
        "按「返回探索」繼續操作地圖。如果想先保留結果，請在離開前儲存。"
      ],
      "planFirst": [
        "先切換至平面圖",
        "按「平面」找出 A 和 B。立體圖可以轉動視角，平面圖可以移動端點。"
      ],
      "gauge": [
        "找出觀察點 P",
        "找出 P 和着色的範圍。想一想，雨落在哪些地方，水才會流經 P？"
      ],
      "upstream": [
        "看看上游面積",
        "讀取上游面積，猜一猜 P 移到下一格時，面積會怎樣改變。"
      ],
      "observeP": [
        "移動觀察點",
        "沿河移動滑桿，看看 P 的位置和上游面積有甚麼變化。找出面積突然增加的位置。"
      ],
      "drawSmall": [
        "尋找較大的集水區",
        "這裏的範圍太小。把 P 沿河移到下游，直至「自己圈一次」可以使用。"
      ],
      "drawReady": [
        "試圈集水區",
        "按「自己圈一次」嘗試畫出邊界，或按教學的「下一步」繼續探索。"
      ]
    }
  },
  "en": {
    "name": "Tutorial",
    "next": "Next",
    "prev": "Back",
    "locate": "Locate",
    "locateLabel": "Go to the highlighted control",
    "finish": "Finish",
    "exit": "Exit tutorial",
    "fold": "Collapse tutorial",
    "resume": "Resume",
    "unavailable": [
      "Return to the activity",
      "Go back to the activity to see this control, or choose Next to continue."
    ],
    "tips": {
      "map": [
        "Find A and B",
        "Drag either endpoint to change the line, or keep this pair. Can the two points see each other?"
      ],
      "sketch": [
        "Sketch the profile",
        "Drag from A on the left to B on the right. Draw higher where you expect the land to rise."
      ],
      "compareLine": [
        "Trace the section",
        "Move along the profile and follow the point on the map. Look for where the ground approaches the sightline."
      ],
      "vote": [
        "Make a prediction",
        "A hill above the line between the two observers blocks the view. Choose your prediction."
      ],
      "reveal": [
        "Check the sightline",
        "Reveal the profile and compare it with your prediction. Red sections mark terrain above the sightline."
      ],
      "peak": [
        "Find the peak",
        "Select the highest point. Compare the map with the profile to see whether that point also blocks the view."
      ],
      "check": [
        "Read the result",
        "Check whether the two points can see each other. If the view is blocked, find the first obstruction from A."
      ],
      "height": [
        "Change the height of B",
        "Use the slider to vary the height above ground at B. Watch for a change in visibility."
      ],
      "scope": [
        "Change your viewpoint",
        "Choose the 3D view and drag to rotate the terrain. After revealing the result, try a section or observer view."
      ],
      "menu": [
        "Switch map tools",
        "Use this row to choose another map tool. Switch back to continue where you left off."
      ],
      "switch": [
        "Explore the water map",
        "Choose the rain and catchment tab for a water tutorial. Choose Finish to stay here."
      ],
      "water": [
        "Move a raindrop",
        "Find A and B. Drag a drop or move it with the arrow keys. Watch how its path changes."
      ],
      "wet": [
        "Follow the water",
        "Locate the two drops and follow each path downhill."
      ],
      "shift": [
        "Nudge B across the grid",
        "Move the slider slowly. Check whether the two paths still meet after B moves."
      ],
      "follow": [
        "Follow drop B",
        "Follow B along the bends in its path. Pause or return to the full view at any time."
      ],
      "compare": [
        "Compare the routes",
        "Open the route comparison. Look for a grid cell that both paths cross."
      ],
      "basin": [
        "Open the catchment",
        "Choose the catchment tab and locate point P and the upstream area."
      ],
      "point": [
        "Move the gauge",
        "Slide P along the stream. Look for a point where the upstream area increases sharply."
      ],
      "catchment": [
        "Move the gauge",
        "Open the catchment tab and move the slider below the profile. Watch the area upstream of P."
      ],
      "practice": [
        "Try a map exercise",
        "Open map practice to predict whether paths meet or trace a catchment. Close the menu to keep exploring."
      ],
      "practiceMenu": [
        "Open map practice",
        "Open the activity title menu and choose the map exercise."
      ],
      "backMap": [
        "Return to sightlines",
        "Choose the terrain and sightlines tab to return, or choose Finish to stay on the water map."
      ],
      "meet": [
        "Read the contours",
        "Find ridges and valleys. Predict which way drops A and B will travel."
      ],
      "guess": [
        "Choose a prediction",
        "Choose whether the drops meet. Crossing a common land cell counts as meeting."
      ],
      "why": [
        "Note a reason",
        "Optionally record a clue from the map, such as a ridge between the two drops."
      ],
      "open": [
        "Reveal the routes",
        "After predicting, reveal the paths and look for a cell they share."
      ],
      "trace": [
        "Choose the drawing tool",
        "Choose the boundary tool. Switch to panning if you need to reposition the map."
      ],
      "draw": [
        "Trace the catchment",
        "Find P and trace the ridges around its upstream area. Collapse the guide if you need more room."
      ],
      "grade": [
        "Compare the boundaries",
        "Choose the comparison button to find missed or extra areas."
      ],
      "feedback": [
        "Inspect the result",
        "Follow the paths or coloured regions to find differences from your prediction."
      ],
      "repeat": [
        "Try it again",
        "Use the retry control to make another prediction or trace the boundary again."
      ],
      "record": [
        "Keep the result",
        "Choose Save result to download a copy to your device if you want to keep it."
      ],
      "leave": [
        "Return to exploration",
        "Use the back button to explore again. Save a result before leaving if you want to keep it."
      ],
      "planFirst": [
        "Switch to the plan view",
        "Choose Plan to locate A and B. Drag in 3D to rotate the view or use the plan to move the endpoints."
      ],
      "gauge": [
        "Find observation point P",
        "Find P and the shaded area. Where could rain fall and then flow through P?"
      ],
      "upstream": [
        "Check the upstream area",
        "Read the upstream area and predict what will happen if P moves one cell downstream."
      ],
      "observeP": [
        "Move the observation point",
        "Move the slider along the stream. Find a place where the upstream area increases sharply."
      ],
      "drawSmall": [
        "Find a larger catchment",
        "The current area is too small. Move P downstream until the drawing control becomes available."
      ],
      "drawReady": [
        "Try drawing a catchment",
        "Choose the drawing activity to trace the boundary, or choose Next in the guide to keep exploring."
      ]
    }
  }
} as const

// Built-in controls for the launch activity. Numbered fields keep measurements
// and counters live without duplicating any of the model's calculations.
const activityLabels: Record<string, string> = {
  "地形任務": "Field tasks",
  "地形與視線": "Terrain and sightlines",
  "雨水與集水區": "Rain and catchments",
  "龍脊・石澳": "Dragon’s Back · Shek O",
  "隔着山脊，從 A 能看見 B 嗎？": "Can A see B across the ridge?",
  "圖解教學": "Guide",
  "平面": "Map",
  "立體": "3D",
  "剖開": "Cutaway",
  "現場": "From A",
  "可見區": "Visible area",
  "重設視角": "Reset view",
  "高度及等高線": "Heights and contours",
  "調整觀察高度": "Eye heights",
  "會受阻": "Blocked",
  "看得見": "Visible",
  "視線": "Sightline",
  "地形剖面": "Terrain profile",
  "地面": "Ground",
  "視線受阻": "Blocked",
  "未見地形遮擋": "Clear",
  "受阻": "Blocked",
  "清除": "Clear",
  "預測": "Sketch",
  "你的預測": "Your prediction",
  "從 A 能看見 B 嗎？": "Can A see B?",
  "把 A 和 B 的眼睛連成一直線。中間有山坡高於這條線嗎？": "Join the two eye positions. Is any ground above the line?",
  "核對視線": "Check sightline",
  "核對結果": "Results",
  "最先受阻": "First obstruction",
  "剖面最高點": "Highest point",
  "高於視線最多": "Largest gap above line",
  "試通視臨界值": "Find threshold",
  "還原": "Reset",
  "B 離地": "Height of B",
  "B 離地高度，米": "Height of B above the ground in metres",
  "地面 {0} m": "Ground {0} m",
  "距 A {0} km": "{0} km from A",
  "視線 {0} m": "Sightline {0} m",
  "坡度 +{0}°": "Slope +{0}°",
  "坡度 -{0}°": "Slope −{0}°",
  "高於視線 {0} m": "{0} m above line",
  "低於視線 不足 {0} m": "Under {0} m below line",
  "高於視線 不足 {0} m": "Under {0} m above line",
  "低於視線 {0} m": "{0} m below line",
  "離地 {0} m": "Eye height {0} m",
  "加 {0} m": "Add {0} m",
  "減 {0} m": "Lower by {0} m",
  "調至 {0} m": "Set to {0} m",
  "找地點": "Locations",
  "匯出": "Export",
  "重新預測": "Try again",
  "換一道題": "Another route",
  "對調 A、B": "Swap A and B",
  "放大": "Zoom in",
  "縮小": "Zoom out",
  "拖動 A、B 或畫新線。等高距 {0} 米。": "Move A or B or draw a line. Contour interval {0} m.",
  "沿 A、B 連線切開山地，從側面看地面的起伏。": "Cut along AB to see a side view of the land.",
  "向右看距離，向上看高度。拖動或用方向鍵畫山形。": "Distance runs across, height goes up. Drag or use the arrow keys to sketch the land.",
  "紫線是你的預測。可局部重畫，或核對視線。": "The purple line is yours. Redraw a section or check the sightline.",
  "先選一個答案，或直接核對視線。": "Make a prediction or check the line straight away.",
  "已選「看得見」，核對後可比較結果。": "You chose Visible. Check your prediction.",
  "已選「會受阻」，核對後可比較結果。": "You chose Blocked. Check your prediction.",
  "剖面怎樣看？": "Reading the profile",
  "示例 {0} / {1}": "Example {0} / {1}",
  "側面": "Side view",
  "沿線切開山地": "Cut along the line",
  "從上面看，黃線穿過一圈圈等高線。沿黃線切開山地，下圖就是側面看到的山形。": "Follow the yellow line across the contours. The profile shows the land along this cut.",
  "上一步": "Back",
  "連起兩端的視線": "Join the eye positions",
  "原始高程及地名資料源自香港特別行政區政府地政總署，經 DATA.GOV.HK 及空間數據共享平台提供。相關知識產權屬政府及有關機構。": "Elevation and place names from the Lands Department, HKSAR Government, via DATA.GOV.HK and CSDI. Rights belong to the Government and relevant organisations.",
  "15 米抽樣 · 香港主水平基準 · 僅供讀圖練習，請勿用作導航。": "15 m sampling · Hong Kong Principal Datum · For map exercises only. Do not use for navigation.",
  "資料來源": "Sources",
  "原本地形最多高出視線 {0} m。只升 B，這裏的視線會升高多少？": "The ground was {0} m above the line. If only B rises, how far does the line rise here?",
  "紅點是最先受阻的位置。紅線表示山坡高於視線的路段。": "The red dot marks the first obstruction. Red segments show the line below ground.",
  "沿剖面移動，對照地圖上的位置和視線高度。": "Move along the profile to match the map to the sightline.",
  "由 A 起約 {0} km，地形開始高於視線。": "The ground first rises above the line about {0} km from A.",
  "由 A 起約 {0} m，地形開始高於視線。": "The ground first rises above the line about {0} m from A.",
  "從紅點開始，看看哪一段山坡高於視線。": "Start at the red dot. Where is the ground above the line?",
  "與原來的 {0} 米相比，B 高了 {1} 米。原本受阻最嚴重的位置，視線升高了 {2} 米。": "B rose {1} m from {0} m. At the original worst point, the line rose {2} m.",
  "固定 A，按 {0} 米格網試算，B 最低離地 {1} 米便通視。{2} 米是調節幅度，換用較細格網可得不同結果。": "With A fixed, B clears the ridge at {1} m above ground on this {0} m grid. The control step is {2} m. A finer grid may give another result.",
  "視線全程沒有穿過地面，所以從 A 能看見 B。": "The sightline stays above the ground. A can see B in the model.",
  "按模型推算，兩個觀察點之間沒有地形遮擋。": "The terrain model shows no obstruction between the two points.",
  "匯出這條剖面": "Export profile",
  "保留我的預測線和判斷": "Include sketch and prediction",
  "目前地圖及剖面 PNG": "Map and profile PNG",
  "剖面數據 CSV": "Profile data CSV",
  "列印練習紙": "Print worksheet",
  "列印練習及解說": "Print worksheet and notes",
  "練習檔可在「檔案」重新開啟。練習紙會隱藏剖面答案。": "Reopen the exercise via Files. The worksheet hides the answer.",
  "關閉": "Close",
  "取消": "Cancel",
  "重設": "Reset",
  "練習檔案": "Exercise files",
  "資料與限制": "Data and limitations",
  "儲存": "Save",
  "返回": "Back",
  "距 A {0} m": "{0} m from A",
  "坡度 −{0}°": "Slope −{0}°",
  "坡度 {0}°": "Slope {0}°",
  "不足 {0} m": "Under {0} m",
  "地形圖。立體模式用方向鍵轉動，平面模式用方向鍵移動 A，按住 Shift 移動 B。": "Terrain map. Use arrows to turn the 3D view. On the map, use arrows to move A or Shift and arrows to move B.",
  "找出預測與模型相差最大的位置": "Find the largest sketch error",
  "從 A 望": "Look from A",
  "從 B 望": "Look from B",
  "比較山形和視線": "Compare the ground and sightline",
  "虛線連接 A 和 B 的眼睛。山坡高於視線，紅色的一段穿過山坡，所以看不見 B。": "The dashed line joins the two eye positions. Where the ground is higher, the red section passes through the hillside. B is hidden.",
  "試試升高 B": "Try raising B",
  "山形不變，視線升高": "Same ground, higher sightline",
  "把 B 升高，視線就越過了這座山。換你試試，看看山形是否高於虛線。": "Raising B lets the sightline clear the ridge. Your turn. Is any part of the ground above the dashed line?",
  "開始練習": "Start exercise",
  "選擇地區或練習": "Choose a location or exercise",
  "獅子山": "Lion Rock",
  "由九龍向北望，哪一段最陡峭？": "Look north from Kowloon. Which section is steepest?",
  "鳳凰山・大東山": "Lantau Peak · Sunset Peak",
  "兩個山頂之間，最低點在哪裏？": "Where is the lowest point between the peaks?",
  "西貢・蚺蛇尖": "Sai Kung · Sharp Peak",
  "比較主峰兩側的坡度。": "Compare slopes on either side of the peak.",
  "大帽山・獅子山": "Tai Mo Shan · Lion Rock",
  "相距這麼遠，兩地仍能互相看見嗎？": "Can you see from peak to peak at this distance?",
  "昂坪・塘福": "Ngong Ping · Tong Fuk",
  "由高處望向海邊，中途有多少個山咀？": "How many spurs are there on the way to the coast?",
  "港島・扯旗山": "Hong Kong Island · Victoria Peak",
  "比較海港一側和南坡的山勢。": "Compare the harbour side with the southern slope.",
  "馬鞍山": "Ma On Shan",
  "為甚麼這一側的等高線較密？": "Why are the contours closer on this side?",
  "或在全港地圖上選擇中心點": "Or set the centre on the Hong Kong map",
  "圖闊": "Map width",
  "中心東距 {0}，北距 {1}": "Centre easting {0}, northing {1}",
  "使用這個範圍": "Use this area",
  "地政總署地名庫 · 2,706 個位置。山名、村名等均以參考點標示，未必對應最高點。原始高程及地名資料源自香港特別行政區政府地政總署，經 DATA.GOV.HK 及空間數據共享平台提供。相關知識產權屬政府及有關機構。": "Lands Department gazetteer · 2,706 locations. Reference points may differ from actual summits. Elevation and names from the Lands Department, HKSAR Government via DATA.GOV.HK and CSDI. Rights belong to the Government and relevant organisations.",
  "試最低設定": "Try lowest setting",
  "模型中的視線沒有穿過地面。試調低 B，或在平面圖上拖動兩點，再作預測。": "The line clears the terrain. Lower B or move the two points on the map, then predict again.",
  "套用剖面端點": "Use profile ends",
  "剖面端點": "Profile ends",
  "等高線": "Contours",
  "重播": "Replay",
  "比較水路": "Compare flows",
  "集水區": "Catchments",
  "起點相距": "Start distance",
  "終點相距": "End distance",
  "兩條水路分開流動": "Paths stay separate",
  "水路長度": "Path length",
  "點選地圖移動 B，或者直接拖動雨滴。": "Tap to move B or drag a raindrop.",
  "九格看坡向 · 水路詳情": "Flow details",
  "移動 B": "Move B",
  "東西向": "East–west",
  "原位": "Origin",
  "西": "W",
  "東": "E",
  "地形剖面 · 每格 {0} m": "Profile · {0} m grid",
  "從剖面兩端出發，兩滴雨會在哪裏相遇？": "Will drops from the profile ends meet?",
  "一格之差": "One cell apart",
  "還原原題": "Reset",
  "換地點": "Locations",
  "模型與限制": "Model limits",
  "地圖練習": "Map exercise",
  "判斷匯流": "Will paths join?",
  "圈集水區": "Mark catchment",
  "放大地圖": "Enlarge map",
  "開始挑戰": "Start challenge",
  "近大潭港": "Near Tai Tam Harbour",
  "近石澳灣": "Near Shek O Wan",
  "示例": "Example",
  "距 A": "From A",
  "坡度": "Slope",
  "高於視線": "Above line",
  "低於視線": "Below line",
  "高度 (m)": "Height (m)",
  "立體高度 × {0}": "Relief × {0}",
  "等高距 {0} m": "Contour interval {0} m",
  "從 A 畫山形到 B": "Sketch from A to B",
  "從 A 向右畫出你預想的山形": "Sketch the land from A to B",
  "已要求下載，請核對檔案。": "Check your downloads for the file.",
  "已開啟工作檔": "Project opened",
  "高度 ×{0}": "Relief ×{0}",
  "地圖視角": "Map views",
  "立體地形，拖動轉向，雙擊回正。選「剖開」查看視線與山勢。": "Drag to rotate the terrain. Double-click to reset. Select Cutaway to check the line against the ground.",
  "A 至 B 剖面圖。可拖動畫線或用左右鍵畫線、上下鍵調高低，按住 Shift 微調。核對後可用左右鍵讀高。": "Profile from A to B. Drag to sketch or use the left and right arrows to move and the up and down arrows to change height. Hold Shift for fine adjustments. After checking, use left and right to read heights.",
  "黃線是剖面線。拖動轉向，選「平面」改位置。": "The yellow line marks the section. Drag to turn the model. Choose Map to move a point.",
  "高出 {0} m": "{0} m above",
  "高出 不足 {0} m": "Under {0} m",
  "A 離地 {0} 米，B 離地 {1} 米，視線受阻。": "A is {0} m and B is {1} m above ground. The line is blocked.",
  "A 離地 {0} 米，B 離地 {1} 米，未見地形遮擋。": "A is {0} m and B is {1} m above ground. The line is clear.",
  "可見區。點選陸地放置 C，方向鍵移動 C。黃金色疏線表示看得見，深藍色表示受阻。": "Visible area. Choose a point on land for C. Use the arrow keys to move it. Gold hatching means visible and dark blue means blocked."
}

export function activityText(locale: Locale, value: string): string {
  if (locale !== 'en' || !value || !/[\u3400-\u9fff]/u.test(value)) return value
  const key = value.trim()
  const numbers: string[] = []
  const pattern = key.replace(/[0-9]+(?:\.[0-9]+)?/g, n => '{' + (numbers.push(n) - 1) + '}')
  const format = activityLabels[key] ?? activityLabels[pattern]
  if (typeof format !== 'string') return value
  return value.replace(key, () => format.replace(/\{(\d+)\}/g, (_, i) => numbers[Number(i)] || ''))
}

export const keepPanel = {
  title: { 'zh-HK': '保留作品', en: 'Keep work' },
  cancel: { 'zh-HK': '取消', en: 'Cancel' },
  restored: { 'zh-HK': '已取回上次保留的作品。', en: 'Restored your work from last time.' },
  scope: { 'zh-HK': "只保留「地形與視線」的剖面練習。雨水實驗及其他活動請另存。", en: "Only the sightline profile is kept. Save the rain experiment and other activities separately." },
}
