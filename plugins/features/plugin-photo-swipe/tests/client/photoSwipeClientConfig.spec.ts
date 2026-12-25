// @vitest-environment happy-dom
import { flushPromises } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import {
  collectClientDefines,
  createTestApp,
  stubClientDefines,
} from '@vuepress/test-utils'
import type { mountVuePress as mountVuePressFn } from '@vuepress/test-utils/client'
import type PhotoSwipeDefault from 'photoswipe'
import { describe, expect, it, vi } from 'vitest'
import type { ClientConfig } from 'vuepress/client'

import type { definePhotoSwipeConfig as definePhotoSwipeConfigFn } from '../../src/client/helpers/index.js'
import { LOADING_ICON } from '../../src/client/utils/loadingIcon.js'
import { photoSwipePlugin } from '../../src/node/index.js'

interface PhotoSwipeInstance {
  options: Record<string, unknown>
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

const content = `
  <img class="zoomable" src="/a.png" alt="A">
  <img class="zoomable" src="/b.png" alt="B">
  <img class="plain" src="/c.png" alt="C">
`

let clientConfig: ClientConfig
let definePhotoSwipeConfig: typeof definePhotoSwipeConfigFn
let mountVuePress: typeof mountVuePressFn
let wrapper: VueWrapper | undefined

let setupPromise: Promise<void> | undefined

/** Create the test app and load the client modules once for the suite */
const setup = async (): Promise<void> => {
  setupPromise ??= (async (): Promise<void> => {
    const app = await createTestApp({
      plugins: [
        photoSwipePlugin({
          selector: 'img.zoomable',
          download: false,
          fullscreen: false,
          scrollToClose: true,
        }),
      ],
    })

    stubClientDefines(await collectClientDefines(app))

    // The client config reads the defines at module scope, so everything that
    // depends on it must be imported after the defines are stubbed.
    vi.resetModules()

    const testUtils = await import('@vuepress/test-utils/client')

    ;({ mountVuePress } = testUtils)
    clientConfig = (await import('../../src/client/config.js')).default
    ;({ definePhotoSwipeConfig } =
      await import('../../src/client/helpers/index.js'))

    vi.spyOn(HTMLImageElement.prototype, 'decode').mockResolvedValue(undefined)
  })()

  await setupPromise
}

/** Reset the state left over by the previous test */
const resetState = (): void => {
  wrapper?.unmount()
  wrapper = undefined
  mocks.instances.length = 0
  document.body.innerHTML = ''
  definePhotoSwipeConfig({})
}

/**
 * Mount the client and wait for PhotoSwipe to be loaded
 *
 * @param frontmatter - The frontmatter of the page
 * @returns The mounted VuePress app
 */
const mountClient = async (
  frontmatter: Record<string, unknown> = {},
): Promise<VueWrapper> => {
  await setup()

  const mounted = await mountVuePress({
    attachTo: document.body,
    clientConfigs: [clientConfig],
    content,
    page: { frontmatter, path: '/' },
  })

  wrapper = mounted

  await flushPromises()
  // The composable loads PhotoSwipe in an idle callback
  await new Promise((resolve) => {
    setTimeout(resolve, 0)
  })

  return mounted
}

/**
 * Mount the client, wait for PhotoSwipe to be loaded and click an image
 *
 * @param options - The frontmatter of the page and the index of the clicked
 *   image
 */
const openPhotoSwipe = async (
  options: {
    frontmatter?: Record<string, unknown>
    index?: number
  } = {},
): Promise<void> => {
  const mounted = await mountClient(options.frontmatter)

  await mounted.findAll('img')[options.index ?? 1].trigger('click')
  await flushPromises()
}

describe('photo swipe client config', () => {
  it('should open PhotoSwipe with the images matched by the selector', async () => {
    await setup()
    resetState()

    await openPhotoSwipe()

    expect(mocks.instances).toHaveLength(1)

    const [{ options }] = mocks.instances
    const dataSource = options.dataSource as { msrc: string }[]

    expect(dataSource).toHaveLength(2)
    expect(dataSource.map(({ msrc }) => new URL(msrc).pathname)).toStrictEqual([
      '/a.png',
      '/b.png',
    ])
    expect(options.index).toBe(1)
  })

  it('should pass the behavior options defined in Node', async () => {
    await setup()
    resetState()

    await openPhotoSwipe()

    const [{ options }] = mocks.instances

    expect(options.download).toBe(false)
    expect(options.fullscreen).toBe(false)
    expect(options.closeOnVerticalDrag).toBe(true)
    expect(options.wheelToZoom).toBe(false)
  })

  it('should merge the options defined on the client', async () => {
    await setup()
    resetState()

    definePhotoSwipeConfig({ bgOpacity: 0.8 })

    await openPhotoSwipe()

    expect(mocks.instances[0].options.bgOpacity).toBe(0.8)
  })

  it('should use a painted image without decoding it again', async () => {
    await setup()
    resetState()

    const decode = vi.spyOn(HTMLImageElement.prototype, 'decode')
    decode.mockClear()

    const mounted = await mountClient()
    const [, image] = mounted.findAll('img')
    const element = image.element as HTMLImageElement

    // simulate an image that the browser has painted already
    Object.defineProperty(element, 'naturalWidth', {
      configurable: true,
      value: 800,
    })
    Object.defineProperty(element, 'naturalHeight', {
      configurable: true,
      value: 600,
    })

    await image.trigger('click')
    await flushPromises()

    const [instance] = mocks.instances
    const dataSource = instance.options.dataSource as {
      type?: string
      width?: number
      height?: number
      html?: string
    }[]

    // the initial slide data carries the size, so the opening zoom animation
    // can start from the thumbnail
    expect(dataSource[1]).toMatchObject({
      type: 'image',
      src: new URL('/b.png', window.location.href).href,
      width: 800,
      height: 600,
    })
    expect(dataSource[1].html).toBeUndefined()
    expect(decode).not.toHaveBeenCalled()
  })

  it('should only decode the clicked image until another one is needed', async () => {
    await setup()
    resetState()

    const decode = vi.spyOn(HTMLImageElement.prototype, 'decode')
    decode.mockClear()
    decode.mockResolvedValue(undefined)

    await openPhotoSwipe()

    // only the clicked image is decoded, not every image on the page
    expect(decode).toHaveBeenCalledTimes(1)

    const [instance] = mocks.instances

    // PhotoSwipe asks for the data of a slide when it is created
    instance.emit('gettingData', { index: 0 })

    await flushPromises()

    expect(decode).toHaveBeenCalledTimes(2)
  })

  it('should show the localized error message when an image cannot be decoded', async () => {
    await setup()
    resetState()

    const decode = vi.spyOn(HTMLImageElement.prototype, 'decode')
    decode.mockRejectedValue(new Error('broken'))

    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    try {
      await openPhotoSwipe()

      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining('Image decoding failed'),
      )

      const [instance] = mocks.instances
      const dataSource = instance.options.dataSource as {
        html?: string
        msrc?: string
      }[]

      // the failed images are replaced with the error placeholder, using the
      // message of the resolved locale
      expect(instance.options.errorMsg).toBe('The image cannot be loaded')
      expect(dataSource[1].html).toBe(
        '<div class="vp-photo-swipe-error"><div class="pswp__error-msg">The image cannot be loaded</div></div>',
      )

      // the other image is only resolved when PhotoSwipe asks for it
      expect(dataSource[0].html).toBe(LOADING_ICON)
      expect(dataSource[0].msrc).toBe(
        new URL('/a.png', window.location.href).href,
      )

      instance.emit('gettingData', { index: 0 })

      await flushPromises()

      expect(dataSource[0].html).toBe(
        '<div class="vp-photo-swipe-error"><div class="pswp__error-msg">The image cannot be loaded</div></div>',
      )
      expect(instance.refreshSlideContent).toHaveBeenCalledWith(0)
      expect(instance.refreshSlideContent).toHaveBeenCalledWith(1)
    } finally {
      decode.mockResolvedValue(undefined)
      warn.mockRestore()
    }
  })

  it('should prefer the error message defined on the client', async () => {
    await setup()
    resetState()

    definePhotoSwipeConfig({ errorMsg: 'The image is broken' })

    const decode = vi.spyOn(HTMLImageElement.prototype, 'decode')
    decode.mockRejectedValue(new Error('broken'))

    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    try {
      await openPhotoSwipe()

      const [instance] = mocks.instances
      const dataSource = instance.options.dataSource as { html?: string }[]

      expect(instance.options.errorMsg).toBe('The image is broken')
      expect(dataSource[1].html).toBe(
        '<div class="vp-photo-swipe-error"><div class="pswp__error-msg">The image is broken</div></div>',
      )
    } finally {
      decode.mockResolvedValue(undefined)
      warn.mockRestore()
    }
  })

  it('should create a single instance when an image is clicked twice quickly', async () => {
    await setup()
    resetState()

    const mounted = await mountClient()
    const image = mounted.findAll('img')[1].element

    image.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    image.dispatchEvent(new MouseEvent('click', { bubbles: true }))

    await flushPromises()

    expect(mocks.instances).toHaveLength(1)
  })

  it('should destroy the instance when it is unmounted before the opening animation ends', async () => {
    await setup()
    resetState()

    const mounted = await mountClient()

    await mounted.findAll('img')[1].trigger('click')
    await flushPromises()

    const [instance] = mocks.instances

    mounted.unmount()
    wrapper = undefined

    // the gallery is still opening, so PhotoSwipe ignores the destroy call
    expect(instance.isDestroying).toBe(false)

    instance.emit('openingAnimationEnd')

    expect(instance.isDestroying).toBe(true)
  })

  it('should destroy the previous instance when another image is clicked', async () => {
    await setup()
    resetState()

    const mounted = await mountClient()
    const [first, second] = mounted.findAll('img')

    await first.trigger('click')
    await flushPromises()

    await second.trigger('click')
    await flushPromises()

    expect(mocks.instances).toHaveLength(2)

    const [replaced, current] = mocks.instances

    // the gallery is still opening, so PhotoSwipe ignores the destroy call
    expect(replaced.isDestroying).toBe(false)

    replaced.emit('openingAnimationEnd')

    expect(replaced.isDestroying).toBe(true)
    expect(current.isDestroying).toBe(false)
  })

  it('should ignore the resolved images of a replaced instance', async () => {
    await setup()
    resetState()

    const mounted = await mountClient()
    const [first, second] = mounted.findAll('img')
    const resolvers: (() => void)[] = []
    const decode = vi.spyOn(HTMLImageElement.prototype, 'decode')

    decode.mockImplementation(() => {
      const promise = new Promise<void>((resolve) => {
        resolvers.push(resolve)
      })

      return promise
    })

    try {
      await first.trigger('click')
      await flushPromises()

      const [replaced] = mocks.instances

      await second.trigger('click')
      await flushPromises()

      const [, current] = mocks.instances

      for (const resolve of resolvers) resolve()

      await flushPromises()

      expect(replaced.refreshSlideContent).not.toHaveBeenCalled()
      // only the clicked image of the current instance is resolved eagerly
      expect(current.refreshSlideContent).toHaveBeenCalledTimes(1)
      expect(current.refreshSlideContent).toHaveBeenCalledWith(1)
    } finally {
      decode.mockResolvedValue(undefined)
    }
  })

  it('should not create an instance after the component is unmounted', async () => {
    await setup()
    resetState()

    const mounted = await mountClient()
    const image = mounted.findAll('img')[1].element

    // the click is handled, but the instance is created after the loader
    // resolves
    image.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    mounted.unmount()
    wrapper = undefined

    await flushPromises()

    expect(mocks.instances).toHaveLength(0)
  })

  it('should keep the new instance when a replaced one is destroyed late', async () => {
    await setup()
    resetState()

    const mounted = await mountClient()
    const [first, second] = mounted.findAll('img')

    await first.trigger('click')
    await flushPromises()

    await second.trigger('click')
    await flushPromises()

    const [replaced, current] = mocks.instances

    // PhotoSwipe destroys the replaced instance after its closing animation
    replaced.emit('destroy')

    mounted.unmount()
    wrapper = undefined

    expect(current.destroy).toHaveBeenCalledTimes(1)
  })

  it('should not open PhotoSwipe when the frontmatter disables it', async () => {
    await setup()
    resetState()

    await openPhotoSwipe({ frontmatter: { photoSwipe: false } })

    expect(mocks.instances).toHaveLength(0)
  })

  it('should use the selector given in the frontmatter', async () => {
    await setup()
    resetState()

    await openPhotoSwipe({ frontmatter: { photoSwipe: 'img.plain' }, index: 2 })

    const [{ options }] = mocks.instances
    const dataSource = options.dataSource as { msrc: string }[]

    expect(dataSource).toHaveLength(1)
    expect(new URL(dataSource[0].msrc).pathname).toBe('/c.png')
  })
})
