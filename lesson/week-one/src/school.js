import { diagramFrom, mappedFrom } from './preset.js'

const keys = {
  goals: /^G0[1-5]$/,
  ridge: /^(?:[RT]0[1-8]|Q0[1-7]|DSE(?:-T0[1-8])?)$/,
  blocks: /^B(?:0[1-9]|1[0-9]|2[0-4]|[1-5]-[0-5]{1,5}-[0-5]{1,5}-[0-9A-Z]{1,6})$/,
  found: /^(?:L(?:0[1-9]|[1-9][0-9]|100)|LAB|MAP)$/,
  puppet: /^P0[1-3]$/,
  rain: /^[DMAB][0-9A-HJKMNP-TV-Z-]{3,17}$/,
  figures: /^(?:F0[1-5]|E(?:0[1-9]|1[0-9]|20)B?)$/,
}
export function canLink(id, k) {
  if (typeof k !== 'string') return false
  if (id === 'ridge' && k.startsWith('R-')) return !!mappedFrom(k)
  if (id === 'figures' && k.includes('-')) return /^F0[1-5]-/.test(k) && !!diagramFrom(k)
  return typeof k === 'string' && Object.hasOwn(keys, id) && keys[id].test(k)
}
