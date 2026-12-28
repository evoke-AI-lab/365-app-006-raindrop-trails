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
      { action: 'd:files', caption: { 'zh-HK': '練習檔與解說', en: 'Exercises and solutions' } },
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
      files: [{ action: 'a:outputs', caption: { 'zh-HK': '練習紙與結果', en: 'Practice sheet and results' } }],
    },
  },
}
