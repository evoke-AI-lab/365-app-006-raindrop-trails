import { week, route } from './lineup.js'
import { canLink } from './school.js'
import { decode } from '../../first-five/src/solid.js'
import { questionHeader } from '../../watershed/src/practice.js'

// Accept an exercise code only. Never use a URL supplied by a visitor.
// B01 (blocks), B2-22-22-F (custom stack), B01X (a basin) have distinct forms.
export function resolveCode(raw) {
  const value = String(raw)
    .normalize('NFKC')
    .trim()
    .replace(/^[#＃]/, '')
    .toUpperCase()
    .replace(/\s+/g, '')
    .replace(/[—–‑−]/g, '-')
  if (!value || value.length > 34 || /[^A-Z0-9-]/.test(value)) return null
  const exact = week.find((t) => t.id !== 'rain' && canLink(t.id, value))
  if (exact && (exact.id !== 'blocks' || !value.includes('-') || decode(value)))
    return { item: exact, code: value, href: route(exact.id, value) }
  const info = questionHeader(value)
  if (!info) return null
  const code = info.code.match(/.{1,4}/g).join('-')
  return { item: week.find((t) => t.id === 'rain'), code, href: route('rain', code) }
}
