export const design = {
  main: {
    head: '#app > header.mast',
    guide: 'w:learn',
    demo: 'w:stage',
    nav: ['d:locate', 'd:out'],
    undo: 'd:undo',
    redo: 'd:redo',
    files: [
      { action: 'd:out', caption: { 'zh-HK': '地圖、剖面與工作紙', en: 'Map, profile and worksheets' } },
      { action: 'd:files', caption: { 'zh-HK': '練習檔、題目與解答', en: 'Exercises and solutions' } },
    ],
    save: 'd:files>d:save',
    open: 'd:files>d:read',
    alternate: {
      when: 'body.rain',
      nav: ['a:challenge', 'a:outputs'],
      undo: null,
      redo: null,
      save: null,
      open: null,
      files: [{ action: 'a:outputs', caption: { 'zh-HK': '學生工作紙與課堂題號', en: 'Worksheet and task number' } }],
    },
  },
}
