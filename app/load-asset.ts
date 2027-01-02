// WebKit can reuse a failed preload even after a page reload. Leave the fast
// path unchanged and only vary the URL of the file the teacher elects to retry.
export function loadAsset(
  path: string,
  request: (address: string, failed: () => void) => void,
  onFailure: (retry: () => void) => void,
) {
  let count = 0
  const attempt = () => {
    const address = count === 0 ? path : path + '?retry=' + Date.now() + '-' + count
    request(address, () => {
      let used = false
      onFailure(() => {
        if (used) return
        used = true
        count++
        attempt()
      })
    })
  }
  attempt()
}
