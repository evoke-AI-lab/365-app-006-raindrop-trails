import { inlineMaps } from './harbour.mjs'
// Copied into the editable project's scripts folder by terrain-edition.mjs.
// Assemble a standalone, menu-first file from the same app-local lesson as Next.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('..', import.meta.url)))
execFileSync(process.execPath, ['scripts/prepare.mjs'], {
  env: { ...process.env, PORTAL_URL: '', NEXT_PUBLIC_BASE_PATH: '' },
  stdio: 'inherit',
})
const text = (path) => readFileSync(path, 'utf8')
const {
  views: [main],
} = JSON.parse(text('lesson/course.json'))
const { day: id } = JSON.parse(text('lesson/release.json'))
assert(/^\d{3}$/.test(id))
const mark = readFileSync('public/work/mark.svg').toString('base64')
const appIcon = readFileSync('lesson/resources/app-icon.svg').toString('base64')
const style = text('app/globals.css') + '\n' + text('public/work/main.css')
const js = inlineMaps(text('public/work/main.js')).replaceAll(
  '/work/resources/app-icon.svg',
  'data:image/svg+xml;base64,' + appIcon,
)
const notes = [
  'week-one/LICENSE',
  'week-one/TERRAIN.md',
  'week-one/NOTICES.txt',
  'watershed/NOTICES.txt',
  'first-five/NOTICES.txt',
  'dd365-kit/QR-LICENSE.txt',
]
  .map((f) => text('notices/' + f))
  .join('\n')
  .replaceAll('--', '- -')
assert(!/<\/style\b/i.test(style) && !/<\/script\b/i.test(js))
assert(js.includes('data-terrain-menu') && js.includes('山峰偵探'))
const digest = createHash('sha256').update(js.replaceAll('\r\n', '\n')).digest('base64')
const csp =
  "default-src 'none'; script-src 'sha256-" +
  digest +
  "'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; connect-src 'none'; font-src data:; form-action 'none'; base-uri 'none'; object-src 'none'"
const html = `<!DOCTYPE html>
<html lang="zh-HK" data-terrain-menu><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="referrer" content="no-referrer"><meta name="robots" content="noindex,nofollow">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<title>香港地形實驗室 · DD365 ${id}</title>
<link rel="icon" href="data:image/svg+xml;base64,${mark}"><style>${style}</style>
</head><body class="${main.className}"><div data-dd365-shell="standalone"><div data-dd365-work="" aria-busy="false" data-ready="${main.key}" lang="zh-HK">${main.markup}</div></div>
<noscript>請啟用 JavaScript 以使用課堂工具。</noscript>
<!--
${notes}
-->
<script>${js}</script></body></html>`
mkdirSync('dist', { recursive: true })
// Keep locally generated classroom files out of version control. Preserve a
// school's existing dist rules and the shared template's root .gitignore.
try {
  writeFileSync('dist/.gitignore', '*\n', {flag:'wx'})
} catch (error) {
  if (error.code !== 'EEXIST') throw error
}
writeFileSync('dist/香港地形實驗室.html', html)
console.log('dist/香港地形實驗室.html', Buffer.byteLength(html), 'bytes')
