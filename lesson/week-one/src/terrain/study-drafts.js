import { labText } from '../../../text.js'

// Native maxlength counts UTF-16 units, including two for a compass emoji.
export function writingCount(value, limit) {
  const max = String(limit)
  return value.length >= limit
    ? labText('labLimit', { max })
    : labText('labWritingProgress', { max, count: String(value.length) })
}

// Each location owns its drafts for the life of this page. An answer to a
// different map must never appear under the current question, even if the
// rounded distance or numeric answer happens to be the same.
export function studyDraft(session, question, model, route) {
  const drafts = session.drafts ??= new Map()
  const key = JSON.stringify([question, model?.points, route])
  if (!drafts.has(key)) {
    drafts.set(key, { answer: '', checked: false, shown: false, note: '', application: '' })
  }
  return drafts.get(key)
}

function signature(state) {
  const values = state.plot?.values
  if (!state.answer && !state.note.trim() && !state.application.trim() && !values?.some(v => v != null)) return ''
  return JSON.stringify([state.answer, state.note, state.application, values])
}

export function hasPractice(session, unrecordedOnly = false) {
  for (const state of session.drafts?.values() || []) {
    const writing = signature(state)
    if (writing && (!unrecordedOnly || writing !== state.recorded)) return true
  }
  return false
}

export function saveToNotebook(state) {
  state.recorded = signature(state)
}
