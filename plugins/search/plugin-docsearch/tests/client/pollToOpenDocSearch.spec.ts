// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { pollToOpenDocSearch } from '../../src/client/utils/pollToOpenDocSearch.js'

// oxlint-disable vitest/no-hooks -- fake timers are restored after each test

describe('poll to open DocSearch', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('should stop after the maximum number of attempts', () => {
    const dispatchSpy = vi.spyOn(window, 'dispatchEvent')

    pollToOpenDocSearch({ maxAttempts: 3 })

    expect(dispatchSpy).toHaveBeenCalledTimes(1)

    vi.advanceTimersByTime(16)

    expect(dispatchSpy).toHaveBeenCalledTimes(2)

    vi.advanceTimersByTime(16)

    expect(dispatchSpy).toHaveBeenCalledTimes(3)

    // No more synthetic keydown events or pending timers after the limit
    vi.advanceTimersByTime(1000)

    expect(dispatchSpy).toHaveBeenCalledTimes(3)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('should stop when the modal already exists', () => {
    const dispatchSpy = vi.spyOn(window, 'dispatchEvent')

    document.body.append(
      Object.assign(document.createElement('div'), {
        className: 'DocSearch-Modal',
      }),
    )

    pollToOpenDocSearch()

    expect(dispatchSpy).not.toHaveBeenCalled()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('should stop when the modal appears between attempts', () => {
    const dispatchSpy = vi.spyOn(window, 'dispatchEvent')

    pollToOpenDocSearch()

    vi.advanceTimersByTime(16)

    expect(dispatchSpy).toHaveBeenCalledTimes(2)

    document.body.append(
      Object.assign(document.createElement('div'), {
        className: 'DocSearch-Modal',
      }),
    )

    vi.advanceTimersByTime(1000)

    expect(dispatchSpy).toHaveBeenCalledTimes(2)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('should stop when the returned cleanup function is called', () => {
    const dispatchSpy = vi.spyOn(window, 'dispatchEvent')

    const stop = pollToOpenDocSearch()

    expect(dispatchSpy).toHaveBeenCalledTimes(1)

    stop()

    vi.advanceTimersByTime(1000)

    expect(dispatchSpy).toHaveBeenCalledTimes(1)
    expect(vi.getTimerCount()).toBe(0)
  })
})
