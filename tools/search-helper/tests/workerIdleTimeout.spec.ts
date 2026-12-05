import { describe, expect, it } from 'vitest'

import { resolveWorkerIdleTimeout } from '../src/node/utils.js'

// `define` values are JSON serialized on the client entry, so `Infinity` can
// not reach the browser and has to be encoded before it is injected
describe(resolveWorkerIdleTimeout, () => {
  it('should default to 60 seconds', () => {
    expect(resolveWorkerIdleTimeout()).toBe(60_000)
  })

  it('should keep a custom timeout', () => {
    expect(resolveWorkerIdleTimeout(0)).toBe(0)
    expect(resolveWorkerIdleTimeout(1500)).toBe(1500)
  })

  it('should encode Infinity as a value that survives JSON', () => {
    const resolved = resolveWorkerIdleTimeout(Number.POSITIVE_INFINITY)

    expect(Number.isFinite(resolved)).toBe(true)
    expect(resolved).toBe(Number.MAX_SAFE_INTEGER)

    const serialized = JSON.stringify(resolved)

    expect(JSON.parse(serialized)).toBe(resolved)
  })

  it('should normalize negative and non-finite timeouts', () => {
    expect(resolveWorkerIdleTimeout(-100)).toBe(0)
    expect(resolveWorkerIdleTimeout(Number.NaN)).toBe(0)
  })
})
