// @vitest-environment happy-dom
import { flushPromises } from '@vue/test-utils'
import type PhotoSwipeDefault from 'photoswipe'
import { describe, expect, it, vi } from 'vitest'

import { createPhotoSwipe } from '../../src/client/utils/createPhotoSwipe.js'
import { LOADING_ICON } from '../../src/client/utils/loadingIcon.js'

interface PhotoSwipeInstance {
  options: Record<string, unknown>
  close: () => void
  destroy: () => void
  emit: (event: string, payload?: unknown) => void
  isDestroying: boolean
  refreshSlideContent: (index: number) => void
}

const mocks = vi.hoisted(() => ({ instances: [] as PhotoSwipeInstance[] }))

vi.mock(import('photoswipe'), () => {
  class MockPhotoSwipe {
    close = vi.fn<() => void>()
    destroy = vi.fn<() => void>(() => {
      // PhotoSwipe ignores destroy() until the opening animation ends
      if (!this.isOpened) return

      this.isDestroying = true
    })
    getNumItems = vi.fn<() => number>(() => 0)
    goTo = vi.fn<(index: number) => void>()
    handlers = new Map<string, ((payload?: unknown) => void)[]>()
    init = vi.fn<() => void>()
    isDestroying = false
    isOpened = false
    on = vi.fn<(event: string, handler: (payload?: unknown) => void) => void>(
      (event, handler) => {
        this.handlers.set(event, [...(this.handlers.get(event) ?? []), handler])
      },
    )
    refreshSlideContent = vi.fn<() => void>()
    ui = { registerElement: vi.fn<(element: unknown) => void>() }

    constructor(public options: Record<string, unknown>) {
      mocks.instances.push(this)
    }

    emit(event: string, payload?: unknown): void {
      if (event === 'openingAnimationEnd') this.isOpened = true

      for (const handler of this.handlers.get(event) ?? []) handler(payload)
    }
  }

  return {
    default: MockPhotoSwipe,
  } as unknown as Partial<{ default: typeof PhotoSwipeDefault }>
})

/**
 * Create an instance, open it at the given image and wait for the resolution
 *
 * 创建实例，在指定图片处打开并等待解析完成
 *
 * @param images - Image links to open / 待打开的图片链接
 * @param options - Extra PhotoSwipe options / 额外的 PhotoSwipe 选项
 * @returns The created PhotoSwipe instance / 创建的 PhotoSwipe 实例
 */
const openPhotoSwipe = async (
  images: string[],
  options: Record<string, unknown> = {},
): Promise<PhotoSwipeInstance> => {
  mocks.instances.length = 0

  const state = await createPhotoSwipe(images, {
    download: false,
    fullscreen: false,
    ...options,
  })

  state.open(0)
  await flushPromises()

  return mocks.instances[0]
}

describe('create photo swipe', () => {
  it('should show the loading icon until the images are resolved', async () => {
    mocks.instances.length = 0
    vi.spyOn(HTMLImageElement.prototype, 'decode').mockResolvedValue(undefined)

    const state = await createPhotoSwipe(['https://example.com/a.png'], {
      download: false,
      fullscreen: false,
    })

    state.open(0)

    const [instance] = mocks.instances
    const dataSource = instance.options.dataSource as {
      html?: string
      src?: string
    }[]

    expect(dataSource[0]).toStrictEqual({
      html: LOADING_ICON,
      msrc: 'https://example.com/a.png',
    })

    await flushPromises()

    expect(dataSource[0]).toMatchObject({
      type: 'image',
      src: 'https://example.com/a.png',
      msrc: 'https://example.com/a.png',
    })
    expect(instance.refreshSlideContent).toHaveBeenCalledWith(0)
  })

  it('should keep the working images when another image fails to load', async () => {
    vi.spyOn(HTMLImageElement.prototype, 'decode')
      .mockRejectedValueOnce(new Error('broken'))
      .mockResolvedValue(undefined)

    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    try {
      const instance = await openPhotoSwipe(
        ['https://example.com/broken.png', 'https://example.com/b.png'],
        { errorMsg: 'The image is broken' },
      )
      const dataSource = instance.options.dataSource as {
        html?: string
        src?: string
      }[]

      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining('Image decoding failed'),
      )
      expect(dataSource[0].html).toBe(
        '<div class="vp-photo-swipe-error"><div class="pswp__error-msg">The image is broken</div></div>',
      )
      // the second image is only resolved when PhotoSwipe asks for it
      expect(dataSource[1]).toStrictEqual({
        html: LOADING_ICON,
        msrc: 'https://example.com/b.png',
      })

      instance.emit('gettingData', { index: 1 })

      await flushPromises()

      expect(dataSource[1].src).toBe('https://example.com/b.png')
      expect(instance.refreshSlideContent).toHaveBeenCalledWith(0)
      expect(instance.refreshSlideContent).toHaveBeenCalledWith(1)
    } finally {
      warn.mockRestore()
    }
  })

  it('should only resolve the opened image until another one is requested', async () => {
    mocks.instances.length = 0

    const resolvers: (() => void)[] = []
    const decode = vi
      .spyOn(HTMLImageElement.prototype, 'decode')
      .mockImplementation(() => {
        const promise = new Promise<void>((resolve) => {
          resolvers.push(resolve)
        })

        return promise
      })

    try {
      const instance = await openPhotoSwipe([
        'https://example.com/a.png',
        'https://example.com/b.png',
      ])
      const dataSource = instance.options.dataSource as {
        html?: string
        src?: string
      }[]

      // only the opened image is being resolved
      expect(decode).toHaveBeenCalledTimes(1)
      expect(resolvers).toHaveLength(1)

      // PhotoSwipe asks for the data of a slide when it is created
      instance.emit('gettingData', { index: 1 })

      expect(decode).toHaveBeenCalledTimes(2)

      for (const resolve of resolvers) resolve()

      await flushPromises()

      expect(dataSource[0]).toMatchObject({
        src: 'https://example.com/a.png',
      })
      expect(dataSource[1]).toMatchObject({
        src: 'https://example.com/b.png',
      })
    } finally {
      decode.mockRestore()
    }
  })

  it('should destroy the previous instance when it is opened again', async () => {
    mocks.instances.length = 0
    vi.spyOn(HTMLImageElement.prototype, 'decode').mockResolvedValue(undefined)

    const state = await createPhotoSwipe(['https://example.com/a.png'], {
      download: false,
      fullscreen: false,
    })

    state.open(0)
    await flushPromises()

    state.open(0)
    await flushPromises()

    expect(mocks.instances).toHaveLength(2)
    expect(mocks.instances[0].destroy).toHaveBeenCalledTimes(1)
    expect(mocks.instances[1].destroy).not.toHaveBeenCalled()
  })

  it('should ignore the resolved images of a replaced instance', async () => {
    mocks.instances.length = 0

    const resolvers: (() => void)[] = []

    vi.spyOn(HTMLImageElement.prototype, 'decode').mockImplementation(() => {
      const promise = new Promise<void>((resolve) => {
        resolvers.push(resolve)
      })

      return promise
    })

    const state = await createPhotoSwipe(['https://example.com/a.png'], {
      download: false,
      fullscreen: false,
    })

    state.open(0)
    state.open(0)

    // both instances started to resolve the same image
    expect(resolvers).toHaveLength(2)

    for (const resolve of resolvers) resolve()

    await flushPromises()

    expect(mocks.instances).toHaveLength(2)
    expect(mocks.instances[0].refreshSlideContent).not.toHaveBeenCalled()
    expect(mocks.instances[1].refreshSlideContent).toHaveBeenCalledWith(0)
  })

  it('should destroy a replaced instance when its opening animation ends', async () => {
    mocks.instances.length = 0
    vi.spyOn(HTMLImageElement.prototype, 'decode').mockResolvedValue(undefined)

    const state = await createPhotoSwipe(['https://example.com/a.png'], {
      download: false,
      fullscreen: false,
    })

    state.open(0)
    await flushPromises()

    state.open(0)
    await flushPromises()

    const [replaced, current] = mocks.instances

    // the instance is still opening, so PhotoSwipe ignores the destroy call
    expect(replaced.isDestroying).toBe(false)

    replaced.emit('openingAnimationEnd')

    expect(replaced.isDestroying).toBe(true)
    expect(current.isDestroying).toBe(false)
  })

  it('should destroy the created instance', async () => {
    mocks.instances.length = 0
    vi.spyOn(HTMLImageElement.prototype, 'decode').mockResolvedValue(undefined)

    const state = await createPhotoSwipe(['https://example.com/a.png'], {
      download: false,
      fullscreen: false,
    })

    state.open(0)
    await flushPromises()

    const [instance] = mocks.instances

    state.close()

    expect(instance.close).toHaveBeenCalledTimes(1)

    state.destroy()

    expect(instance.destroy).toHaveBeenCalledTimes(1)

    // the instance is still opening, so the destroy is deferred
    expect(instance.isDestroying).toBe(false)

    instance.emit('openingAnimationEnd')

    expect(instance.isDestroying).toBe(true)

    // the instance is gone, so closing again does nothing
    state.close()

    expect(instance.close).toHaveBeenCalledTimes(1)
  })
})
