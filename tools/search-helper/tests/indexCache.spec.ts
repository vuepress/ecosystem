import { describe, expect, it, vi } from 'vitest'

import { createSearchIndexCache } from '../src/shared/indexCache.js'

const createDeferred = (): {
  promise: Promise<void>
  resolve: () => void
} => {
  let settle!: () => void
  const promise = new Promise<void>((resolve) => {
    settle = resolve
  })

  return { promise, resolve: settle }
}

describe(createSearchIndexCache, () => {
  it('should load and decode a locale only once for repeated requests', async () => {
    const cache = createSearchIndexCache<{ text: string }>()
    const loader = vi.fn<() => Promise<{ default: string }>>(() =>
      Promise.resolve({ default: 'v1' }),
    )
    const decode = vi.fn<(encoded: string) => { text: string }>((encoded) => ({
      text: encoded,
    }))

    const first = await cache.get('/', loader, decode)
    const second = await cache.get('/', loader, decode)
    const third = await cache.get('/', loader, decode)

    expect(first).toStrictEqual({ text: 'v1' })
    expect(second).toBe(first)
    expect(third).toBe(first)
    expect(loader).toHaveBeenCalledTimes(1)
    expect(decode).toHaveBeenCalledTimes(1)
  })

  it('should share a pending load between simultaneous requests', async () => {
    const cache = createSearchIndexCache<{ text: string }>()
    const gate = createDeferred()
    const loader = vi.fn<() => Promise<{ default: string }>>(async () => {
      await gate.promise

      return { default: 'v1' }
    })
    const decode = vi.fn<(encoded: string) => { text: string }>((encoded) => ({
      text: encoded,
    }))

    const first = cache.get('/', loader, decode)
    const second = cache.get('/', loader, decode)

    gate.resolve()
    const [firstIndex, secondIndex] = await Promise.all([first, second])

    expect(firstIndex).toStrictEqual({ text: 'v1' })
    expect(secondIndex).toBe(firstIndex)
    expect(loader).toHaveBeenCalledTimes(1)
    expect(decode).toHaveBeenCalledTimes(1)
  })

  it('should decode again when a new loader supplies changed data', async () => {
    const cache = createSearchIndexCache<{ text: string }>()
    const decode = vi.fn<(encoded: string) => { text: string }>((encoded) => ({
      text: encoded,
    }))
    const firstLoader = (): Promise<{ default: string }> =>
      Promise.resolve({ default: 'v1' })
    const secondLoader = (): Promise<{ default: string }> =>
      Promise.resolve({ default: 'v2' })

    const first = await cache.get('/', firstLoader, decode)
    const second = await cache.get('/', secondLoader, decode)

    expect(first).toStrictEqual({ text: 'v1' })
    expect(second).toStrictEqual({ text: 'v2' })
    expect(decode).toHaveBeenCalledTimes(2)
    expect(decode).toHaveBeenNthCalledWith(1, 'v1')
    expect(decode).toHaveBeenNthCalledWith(2, 'v2')
  })

  it('should reuse the decoded index when a new loader returns the same data', async () => {
    const cache = createSearchIndexCache<{ text: string }>()
    const decode = vi.fn<(encoded: string) => { text: string }>((encoded) => ({
      text: encoded,
    }))
    const firstLoader = (): Promise<{ default: string }> =>
      Promise.resolve({ default: 'v1' })
    const secondLoader = (): Promise<{ default: string }> =>
      Promise.resolve({ default: 'v1' })

    const first = await cache.get('/', firstLoader, decode)
    const second = await cache.get('/', secondLoader, decode)

    expect(second).toBe(first)
    expect(decode).toHaveBeenCalledTimes(1)
  })

  it('should return undefined and drop the cached index for a locale without a loader', async () => {
    const cache = createSearchIndexCache<{ text: string }>()
    const loader = vi.fn<() => Promise<{ default: string }>>(() =>
      Promise.resolve({ default: 'v1' }),
    )
    const decode = vi.fn<(encoded: string) => { text: string }>((encoded) => ({
      text: encoded,
    }))

    await cache.get('/', loader, decode)

    await expect(cache.get('/', undefined, decode)).resolves.toBeUndefined()

    await cache.get('/', loader, decode)

    expect(loader).toHaveBeenCalledTimes(2)
    expect(decode).toHaveBeenCalledTimes(2)
  })

  it('should retry a failed load instead of caching the failure', async () => {
    const cache = createSearchIndexCache<{ text: string }>()
    const decode = vi.fn<(encoded: string) => { text: string }>((encoded) => ({
      text: encoded,
    }))
    const failingLoader = (): Promise<{ default: string }> =>
      Promise.reject(new Error('chunk failed'))
    const workingLoader = (): Promise<{ default: string }> =>
      Promise.resolve({ default: 'v1' })

    await expect(cache.get('/', failingLoader, decode)).rejects.toThrow(
      'chunk failed',
    )

    const index = await cache.get('/', workingLoader, decode)

    expect(index).toStrictEqual({ text: 'v1' })
    expect(decode).toHaveBeenCalledTimes(1)
  })

  it('should retry a failed decode instead of caching the failure', async () => {
    const cache = createSearchIndexCache<{ text: string }>()
    const loader = (): Promise<{ default: string }> =>
      Promise.resolve({ default: 'v1' })
    const failingDecode = (): { text: string } => {
      throw new Error('decode failed')
    }
    const workingDecode = (encoded: string): { text: string } => ({
      text: encoded,
    })

    await expect(cache.get('/', loader, failingDecode)).rejects.toThrow(
      'decode failed',
    )

    const index = await cache.get('/', loader, workingDecode)

    expect(index).toStrictEqual({ text: 'v1' })
  })

  it('should start empty in a new cache after a worker restart', async () => {
    const firstCache = createSearchIndexCache<{ text: string }>()
    const secondCache = createSearchIndexCache<{ text: string }>()
    const firstDecode = vi.fn<(encoded: string) => { text: string }>(
      (encoded) => ({ text: `first-${encoded}` }),
    )
    const secondDecode = vi.fn<(encoded: string) => { text: string }>(
      (encoded) => ({ text: `second-${encoded}` }),
    )
    const firstLoader = (): Promise<{ default: string }> =>
      Promise.resolve({ default: 'v1' })
    const secondLoader = (): Promise<{ default: string }> =>
      Promise.resolve({ default: 'v2' })

    const first = await firstCache.get('/', firstLoader, firstDecode)
    const second = await secondCache.get('/', secondLoader, secondDecode)

    expect(first).toStrictEqual({ text: 'first-v1' })
    expect(second).toStrictEqual({ text: 'second-v2' })
    expect(firstDecode).toHaveBeenCalledTimes(1)
    expect(secondDecode).toHaveBeenCalledTimes(1)
  })
})
