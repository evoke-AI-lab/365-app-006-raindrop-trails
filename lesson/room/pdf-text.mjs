// The JPEG preserves the exact offline classroom typography. Add a second,
// non-painting, tagged layer from the same measured lines (no OCR). Type 3
// spaces carry measured advances and selection bounds. No font files or network
// access are required. Arbitrary pupil text is emitted as hex, never syntax.
const hex = (n, length) => n.toString(16).toUpperCase().padStart(length, '0')
function unicode(value) {
  let out = ''
  for (let k = 0; k < value.length; k++) out += hex(value.charCodeAt(k), 4)
  return out
}
const round = (n) => Number(n.toFixed(3))
const ref = (id) => id + ' 0 R'
const dictionary = (list) => '<< ' + list.join(' ') + ' >>'

function cmap(glyphs) {
  const parts = [
    '/CIDInit /ProcSet findresource begin', '12 dict begin', 'begincmap',
    '/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def',
    '/CMapName /DD365Unicode def', '/CMapType 2 def',
    '1 begincodespacerange', '<00> <FF>', 'endcodespacerange',
  ]
  for (let k = 0; k < glyphs.length; k += 100) {
    const group = glyphs.slice(k, k + 100)
    parts.push(group.length + ' beginbfchar')
    for (const glyph of group) parts.push('<' + glyph.code + '> <' + unicode(glyph.char) + '>')
    parts.push('endbfchar')
  }
  parts.push('endcmap', 'CMapName currentdict /CMap defineresource pop', 'end', 'end')
  return parts.join('\n') + '\n'
}

export function textLayer(pages, height, firstId, lang) {
  const objects = []
  function reserve() {
    return firstId + objects.push(null) - 1
  }
  function put(id, data, contents) {
    objects[id - firstId] = [id, data, contents === undefined ? undefined : new Blob([contents])]
    return id
  }
  const root = reserve(), doc = reserve(), parents = reserve(), info = reserve()
  const families = [], letters = new Map(), space = new Map()
  function letter(char, advance) {
    const width = Math.round(advance)
    const key = width + ':' + char
    if (letters.has(key)) return letters.get(key)
    if (!families.length || families.at(-1).length === 255) families.push([])
    const family = families.at(-1)
    const code = hex(family.length + 1, 2)
    const glyph = { char, width, code, font: 'F' + families.length }
    family.push(glyph)
    letters.set(key, glyph)
    return glyph
  }
  const structure = [], parentNums = []
  const streams = pages.map((rows, page) => {
    const commands = [], pageTags = []
    for (const row of rows) {
      if (!row.value) continue
      const role = ['H1', 'H2', 'H3'].includes(row.role) ? row.role : 'P'
      const mcid = pageTags.length
      const item = put(reserve(), '/Type /StructElem /S /' + role + ' /P ' + ref(doc) +
        ' /Pg ' + ref(3 + 3 * page) + ' /K ' + mcid)
      pageTags.push(ref(item))
      structure.push(ref(item))
      const glyphs = Array.from(row.value, (char, k) => letter(char, row.advances[k]))
      const width = glyphs.reduce((sum, g) => sum + g.width, 0) * row.size / 1000
      const stretch = width > 0 && row.width > 0 ? row.width / width : 1
      commands.push('/' + role + ' << /MCID ' + mcid + ' >> BDC', 'BT 3 Tr',
        round(stretch) + ' 0 0 1 ' + round(row.x) + ' ' + round(height - row.top - row.size * 0.86) + ' Tm')
      let font, chunk = ''
      for (const glyph of glyphs) {
        if (font !== glyph.font) {
          if (chunk) commands.push('<' + chunk + '> Tj')
          font = glyph.font
          commands.push('/' + font + ' ' + row.size + ' Tf')
          chunk = ''
        }
        chunk += glyph.code
      }
      commands.push('<' + chunk + '> Tj', 'ET', 'EMC')
    }
    parentNums.push(page + ' [' + pageTags.join(' ') + ']')
    return commands.join('\n') + '\n'
  })

  const fontRefs = families.map((glyphs, index) => {
    const chars = [], encoding = []
    for (const { width, code } of glyphs) {
      // A zero-height text box makes some viewers discard repeated lines as
      // overlapping copies. d1 gives each non-painting glyph a selectable box.
      if (!space.has(width))
        space.set(width, put(reserve(), '', width + ' 0 0 -185 ' + Math.max(1, width) + ' 820 d1\n'))
      const name = '/g' + code
      chars.push(name + ' ' + ref(space.get(width)))
      encoding.push(name)
    }
    const map = put(reserve(), '', cmap(glyphs))
    const font = put(reserve(),
      '/Type /Font /Subtype /Type3 /FontBBox [0 -210 ' + Math.max(1200, ...glyphs.map((g) => g.width)) +
      ' 890] /FontMatrix [0.001 0 0 0.001 0 0]' +
      ' /CharProcs ' + dictionary(chars) + ' /Encoding << /Type /Encoding /Differences [1 ' +
      encoding.join(' ') + '] >> /FirstChar 1 /LastChar ' + glyphs.length + ' /Widths [' +
      glyphs.map((g) => g.width).join(' ') + '] /Resources << >> /ToUnicode ' + ref(map))
    return '/F' + (index + 1) + ' ' + ref(font)
  })
  put(parents, '/Nums [' + parentNums.join(' ') + ']')
  put(doc, '/Type /StructElem /S /Document /P ' + ref(root) + ' /K [' + structure.join(' ') + ']')
  put(root, '/Type /StructTreeRoot /K ' + ref(doc) + ' /ParentTree ' + ref(parents) +
    ' /ParentTreeNextKey ' + pages.length)
  const heading = pages[0]?.find((r) => r.role === 'H1')?.value || 'Open Starling 365'
  put(info, '/Title <FEFF' + unicode(heading) + '>')
  return {
    catalog: ' /MarkInfo << /Marked true >> /StructTreeRoot ' + ref(root) +
      ' /ViewerPreferences << /DisplayDocTitle true >> /Lang (' + (lang === 'en' ? 'en' : 'zh-HK') + ')',
    info: ' /Info ' + ref(info),
    resources: ' /Font ' + dictionary(fontRefs),
    streams, objects,
  }
}
