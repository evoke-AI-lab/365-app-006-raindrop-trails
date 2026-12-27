// Release dates are presentation metadata. Preserve the original classroom codes in each lab.
export const week = [
  [
    'goals',
    '年度目標設定',
    '成長與創作',
    '今年，你想完成甚麼目標？',
    '寫下目標，貼一張圖，約好七日後再見。',
    '學生、家長及教師',
    '10–20',
    'G01',
  ],
  [
    'ridge',
    '香港地形實驗室',
    '地理及科學',
    '同一條山脊怎樣遮擋視線和分隔水流？',
    '觀察立體地形，繪畫剖面，追蹤雨滴和圈出集水區。',
    '高小至高中',
    '12–20',
    'R01',
  ],
  [
    'blocks',
    '三面砌圖',
    '數學',
    '移除兩塊積木，三面仍然相同嗎？',
    '試扭兩種大小的扭計骰，再從同一個模型移除積木，核對三幅投影。',
    '高小至初中',
    '10–15',
    'B01',
  ],
  [
    'found',
    '收買佬！',
    '生活與語文',
    '小貓去野餐，要帶甚麼？',
    '逐件拖放材料，裝好小車。再試試拉動橡筋，把小球送進杯裏。',
    '幼稚園至小學',
    '3–10',
    'L01',
  ],
  [
    'puppet',
    '手繪紙偶片場',
    '語文及視藝',
    '金魚怎樣追上最後一班電車？',
    '拖動金魚，畫一條路線，再為短片加上音樂和對白。',
    '小學至初中',
    '15–25',
    'P01',
  ],
  [
    'rain',
    '一滴雨流向哪裏？',
    '地理及科學',
    '兩滴雨只差一個山脊，會再相遇嗎？',
    '沿着真實地形追蹤水流，看看移動一格會帶來多大變化。',
    '高小至高中',
    '12–20',
    'M018',
  ],
  [
    'figures',
    '數理插圖工作室',
    '數學及物理',
    '移動直線，弦長會怎樣改變？',
    '先做一組對照，再把題圖和講解分開出版。',
    '中一至中六',
    '10–20',
    'F01',
  ],
].map(([id, name, area, title, desc, grade, time, code], i) => {
  // The two terrain activities share January 6. January 2 awaits its own new project.
  const number = id === 'ridge' ? 6 : i + 1
  return {
    id, name, area, title, desc, grade, time, code,
    no: String(number).padStart(3, '0'),
    day: '五六日一二三四'[number - 1],
    date: '2027-01-0' + number,
  }
})
export const home = { id: 'index', name: '第一週 · 2027 年 1 月 1 至 7 日' }
export const page = (id) => week.find((x) => x.id === id) || home
// Shared first-five UI uses this export. It must read this week's labels.
export { page as nameOf }
export const route = (id, key = page(id).code) => (id === 'rain' ? 'ridge' : id) + '.html?week=1' + (key ? '#' + key : '')
