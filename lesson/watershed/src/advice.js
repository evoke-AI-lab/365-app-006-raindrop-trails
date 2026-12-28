import { labText } from '../../text.js'
import { canDraw, reasonLimit } from './practice.js'

// Grid index zero is a valid junction. A single-cell route has no other stop.
export function gaugeTargets({ p, active, index }) {
  const end = p.legs[active].cells.length - 1
  const junction = p.meet ? p.joins[active] : null
  return { junction: junction === index ? null : junction, end: end === index ? null : end }
}

export function smallCatchment(s) {
  const other = 1 - s.active
  const hint = canDraw(s.regions[s.active])
    ? labText('labMoveP')
    : canDraw(s.regions[other])
      ? labText('labOtherPath', { other: 'AB'[other] })
      : labText('labOtherSite')
  return labText('labSmall') + hint
}

export function reasonCount(reason) {
  const max = String(reasonLimit)
  return reason.length >= reasonLimit
    ? labText('labLimit', { max })
    : labText('labCount', { count: String(reason.length), max })
}
