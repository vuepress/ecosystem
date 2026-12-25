// @vitest-environment happy-dom
import type PhotoSwipe from 'photoswipe'
import type { Mock } from 'vitest'
import { describe, expect, it, vi } from 'vitest'

import { destroyPhotoSwipe } from '../../src/client/utils/destroyPhotoSwipe.js'

interface PhotoSwipeStub {
  isDestroying: boolean
  destroy: Mock<() => void>
  emit: (event: string) => void
  on: Mock<(event: string, handler: () => void) => void>
}

/**
 * Create a stub whose destroy only works once the gallery is open
 *
 * @param initialOpening - Whether the opening animation is still running
 * @returns The stub instance
 */
const createPhotoSwipeStub = (initialOpening = false): PhotoSwipeStub => {
  const handlers = new Map<string, (() => void)[]>()
  let opening = initialOpening

  const stub: PhotoSwipeStub = {
    isDestroying: false,
    destroy: vi.fn<() => void>(() => {
      // PhotoSwipe ignores destroy while the opening animation is running
      if (opening) return

      stub.isDestroying = true
    }),
    emit: (event: string): void => {
      if (event === 'openingAnimationEnd') opening = false

      for (const handler of handlers.get(event) ?? []) handler()
    },
    on: vi.fn<(event: string, handler: () => void) => void>(
      (event, handler) => {
        handlers.set(event, [...(handlers.get(event) ?? []), handler])
      },
    ),
  }

  return stub
}

describe('destroy photo swipe', () => {
  it('should destroy an open instance without retrying', () => {
    const photoSwipe = createPhotoSwipeStub()

    destroyPhotoSwipe(photoSwipe as unknown as PhotoSwipe)

    expect(photoSwipe.destroy).toHaveBeenCalledTimes(1)
    expect(photoSwipe.on).not.toHaveBeenCalled()
  })

  it('should destroy the instance when the opening animation ends', () => {
    const photoSwipe = createPhotoSwipeStub(true)

    destroyPhotoSwipe(photoSwipe as unknown as PhotoSwipe)

    // the instance cannot be destroyed yet, so the call is deferred
    expect(photoSwipe.destroy).toHaveBeenCalledTimes(1)
    expect(photoSwipe.isDestroying).toBe(false)

    photoSwipe.emit('openingAnimationEnd')

    expect(photoSwipe.destroy).toHaveBeenCalledTimes(2)
    expect(photoSwipe.isDestroying).toBe(true)
  })
})
