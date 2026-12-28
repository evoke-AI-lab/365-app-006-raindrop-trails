// Compare the inputs on which the answer depends. Reframing the camera,
// moving P downstream or toggling the whole reservoir must not lose a station.
function same(a, b) {
  return a[0] === b[0] && a[1] === b[1]
}

export function stationMatches(index, original, now) {
  if (!same(original.a, now.a)) return false
  if (now.mode === 'ridge') {
    if (!same(original.b, now.b)) return false
    // The fourth station explicitly asks for a range of B heights.
    if (index === 3) return now.eyeA === original.eyeA
    return (index === 1 || index === 2) && now.eyeA === 1.6 && now.eyeB === 1.6
  }
  if (original.mode !== 'rain' || original.task !== now.task) return false
  // The first station asks learners to move B along the original E–W line.
  if (index === 0) return now.axis === 'ew' && same(original.b, now.origin)
  return same(original.b, now.b)
}
