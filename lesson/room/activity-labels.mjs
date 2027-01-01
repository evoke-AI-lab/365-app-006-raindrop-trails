import { activityText } from '../../lib/i18n.ts'

// The legacy lab updates labels in place (some several times a second).
// Keep the original label with its node so switching back never reloads a
// project or changes a learner's input. Only known display strings translate.
export function bindActivityLabels(root, host) {
  const authored = new WeakMap()
  const attrs = ['title', 'aria-label', 'aria-description', 'placeholder']
  const skip = 'script, style, textarea, [contenteditable], [translate=no], [data-learner-text], dd365-bar, dd365-desk'
  const enabled = (el) => el.closest('#app, #notice, #wAlert, dialog') && !el.closest(skip)
  function set(node, key, value) {
    if (!value) return
    const memo = authored.get(node)
    const old = memo?.[key]
    const source = value === old?.display ? old.source : value
    const display = activityText(host.lang, source)
    if (display === value) return
    const record = memo || {}
    record[key] = { source, display }
    authored.set(node, record)
    if (key === '#text') node.data = display
    else node.setAttribute(key, display)
  }
  function label(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if ((authored.has(node) || /[\u3400-\u9fff]/u.test(node.data)) && node.parentElement && enabled(node.parentElement))
        set(node, '#text', node.data)
    } else if (node.nodeType === Node.ELEMENT_NODE && enabled(node)) {
      for (const key of attrs) set(node, key, node.getAttribute(key))
    }
  }
  function walk(start) {
    label(start)
    if (start.nodeType !== Node.ELEMENT_NODE) return
    const iter = document.createTreeWalker(start, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT)
    while (iter.nextNode()) label(iter.currentNode)
  }
  const watch = new MutationObserver((records) => {
    for (const row of records) {
      if (row.type === 'childList') {
        for (const child of row.addedNodes) if (child.isConnected) walk(child)
      } else label(row.target)
    }
  })
  function refresh() {
    for (const area of root.querySelectorAll('#app')) {
      area.lang = host.lang
      area.setAttribute('data-dd365-follow-language', '')
    }
    walk(root)
  }
  refresh()
  watch.observe(root, { subtree: true, characterData: true, childList: true, attributeFilter: attrs })
  return refresh
}
