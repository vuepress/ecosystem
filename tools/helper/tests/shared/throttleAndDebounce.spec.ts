import { describe, expect, it, vi } from 'vitest'

import { throttleAndDebounce } from '../../src/shared/throttleAndDebounce.js'

describe(throttleAndDebounce, () => {
  it('should call the function immediately and debounce the following calls', () => {
    vi.useFakeTimers()

    const fn = vi.fn<(value: string) => void>()
    const throttled = throttleAndDebounce(fn, 100)

    throttled('first')
    throttled('second')
    throttled('third')

    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn).toHaveBeenLastCalledWith('first')

    vi.advanceTimersByTime(100)

    expect(fn).toHaveBeenCalledTimes(2)
    expect(fn).toHaveBeenLastCalledWith('third')

    vi.useRealTimers()
  })

  it('should call the function immediately after the delay window', () => {
    vi.useFakeTimers()
    const fn = vi.fn<(value: number) => void>()
    const throttled = throttleAndDebounce(fn, 100)

    throttled(1)
    vi.advanceTimersByTime(100)

    throttled(2)

    expect(fn).toHaveBeenCalledTimes(2)
    expect(fn).toHaveBeenLastCalledWith(2)

    vi.useRealTimers()
  })

  it('should drop the pending trailing call when a call runs immediately', () => {
    vi.useFakeTimers()
    const fn = vi.fn<(value: number) => void>()
    const throttled = throttleAndDebounce(fn, 100)

    throttled(0)
    vi.advanceTimersByTime(50)
    throttled(50)
    vi.advanceTimersByTime(50)
    throttled(100)
    vi.advanceTimersByTime(50)
    throttled(150)
    vi.advanceTimersByTime(250)

    // the trailing call scheduled by `throttled(50)` must be dropped, so the
    // stale `50` never reaches the function
    expect(fn.mock.calls.map(([value]) => value)).toStrictEqual([0, 100, 150])

    vi.useRealTimers()
  })
})
