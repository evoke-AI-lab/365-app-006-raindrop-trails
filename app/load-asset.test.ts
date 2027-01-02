import { expect, it, vi } from 'vitest'
import { loadAsset } from './load-asset'

it.each(['/work/main.js', '/raindrop-trails/work/main.css'])('only the failed asset gets a fresh address on each manual retry for %s', url => {
  const request = vi.fn<(address: string, failed: () => void) => void>()
  const notify = vi.fn<(retry: () => void) => void>()
  loadAsset(url, request, notify)
  expect(request.mock.calls[0][0]).toBe(url)
  for (let attempt = 0; attempt < 2; attempt++) {
    request.mock.calls[attempt][1]()
    expect(request).toHaveBeenCalledTimes(attempt + 1)
    const retry = notify.mock.calls[attempt][0]
    retry()
    retry()
    expect(request).toHaveBeenCalledTimes(attempt + 2)
    expect(request.mock.calls[attempt + 1][0].split('?')[0]).toBe(url)
  }
  expect(new Set(request.mock.calls.map(([address]) => address)).size).toBe(3)
})
