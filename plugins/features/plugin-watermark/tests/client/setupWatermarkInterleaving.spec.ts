// @vitest-environment happy-dom
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import type { Ref } from 'vue'
import { effectScope, nextTick, ref } from 'vue'

import { setupWatermark } from '../../src/client/composables/setupWatermark.js'
import type { WatermarkOptions } from '../../src/client/helpers/index.js'

const state = vi.hoisted(() => ({
  locale: undefined as Ref<{ title: string }> | undefined,
}))

// The site locale data is provided by the VuePress client app. The composable
// only reads it, so the test provides a controllable reactive value instead of
// mounting a whole client.
// oxlint-disable-next-line vitest/prefer-import-in-mock
vi.mock('vuepress/client', () => ({
  useSiteLocale: (): Ref<{ title: string }> | undefined => state.locale,
  withBase: (url: string): string => url,
}))

// The layer that `watermark-js-plus` inserts uses the data url of the canvas it
// has drawn the watermark into as its background image. happy-dom does not
// implement the canvas API, so a minimal 2D context is provided, and the data
// url reports the image that has actually been drawn into the canvas. This is
// what makes an undrawn canvas distinguishable from a rendered watermark.
const drawnImages = new WeakMap<HTMLCanvasElement, string>()

const createCanvasContext = (
  canvas: HTMLCanvasElement,
): CanvasRenderingContext2D => {
  const target: Record<string | symbol, unknown> = {}
  const drawImage = (source: unknown): void => {
    const { src } = source as { src?: unknown }

    if (typeof src === 'string') drawnImages.set(canvas, src)
  }

  return new Proxy(target, {
    get: (source, property): unknown => {
      if (property in source) return source[property]

      switch (property) {
        case 'drawImage': {
          return drawImage
        }
        case 'measureText': {
          return () => ({ width: 100 })
        }
        case 'createPattern': {
          return () => ({})
        }
        case 'createLinearGradient':
        case 'createRadialGradient': {
          return () => ({ addColorStop: (): void => {} })
        }
        case 'createImageData':
        case 'getImageData': {
          return () => ({ data: new Uint8ClampedArray(4) })
        }
        case 'getLineDash': {
          return () => []
        }
        case 'getTransform': {
          return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 })
        }
        case 'isPointInPath':
        case 'isPointInStroke': {
          return () => false
        }
        default: {
          return () => undefined
        }
      }
    },
    set: (source, property, value): boolean => {
      source[property] = value

      return true
    },
  }) as unknown as CanvasRenderingContext2D
}

HTMLCanvasElement.prototype.getContext = function getContext(
  this: HTMLCanvasElement,
): CanvasRenderingContext2D {
  return createCanvasContext(this)
} as unknown as typeof HTMLCanvasElement.prototype.getContext

HTMLCanvasElement.prototype.toDataURL = function toDataURL(
  this: HTMLCanvasElement,
): string {
  return `data:image/png;base64,${drawnImages.get(this) ?? 'BLANK'}`
}

interface PendingImage {
  src: string
  load: () => void
}

// Every image that has been requested but not loaded yet, in request order.
const pendingImages: PendingImage[] = []

// `watermark-js-plus` loads the watermark image with `new Image()` and inserts
// the layer only after `onload`, which is the point where `changeOptions`
// suspends. The mock keeps every image unloaded until the test loads it, so that
// two updates can be kept in flight at the same time.
class MockImage {
  width = 100
  height = 100
  onload: (() => void) | null = null
  onerror: (() => void) | null = null
  // the library calls `image.setAttribute('crossOrigin', 'anonymous')`
  // oxlint-disable-next-line eslint/class-methods-use-this
  setAttribute = (): void => {}
  private source = ''

  set src(value: string) {
    this.source = value
    pendingImages.push({
      src: value,
      load: (): void => {
        this.onload?.()
      },
    })
  }

  get src(): string {
    return this.source
  }
}

const hasPendingImage = (src: string): boolean =>
  pendingImages.some((image) => image.src === src)

const loadPendingImage = (src: string): void => {
  const index = pendingImages.findIndex((image) => image.src === src)

  if (index === -1) throw new Error(`the image ${src} was never requested`)

  const [image] = pendingImages.splice(index, 1)

  image.load()
}

vi.stubGlobal('Image', MockImage)

// The inner layer that `watermark-js-plus` creates inside its parent.
const getWatermarkLayer = (parent: HTMLElement): HTMLElement | null =>
  parent.querySelector<HTMLElement>('[style*="background-image"]')

// The inline style of the layer, or an empty string when there is no layer.
const getLayerStyle = (parent: HTMLElement): string =>
  getWatermarkLayer(parent)?.getAttribute('style') ?? ''

interface WatermarkHarness {
  options: Ref<WatermarkOptions>
  stop: () => void
}

/**
 * Start the watermark composable on a dedicated parent element
 *
 * @param options - The initial watermark options / 初始水印选项
 * @returns The reactive options and the stop handler of the scope
 */
const startWatermark = (options: WatermarkOptions): WatermarkHarness => {
  ;(globalThis as Record<string, unknown>).__VUEPRESS_SSR__ = false
  state.locale = ref({ title: 'Test Site' })
  pendingImages.length = 0

  const optionsRef = ref<WatermarkOptions>(options)
  const scope = effectScope()

  scope.run(() => {
    setupWatermark(optionsRef, ref(true))
  })

  return {
    options: optionsRef,
    stop: (): void => {
      scope.stop()
      delete (globalThis as Record<string, unknown>).__VUEPRESS_SSR__
    },
  }
}

const createParent = (): HTMLDivElement => {
  const parent = document.createElement('div')

  parent.id = 'wm-root'
  document.body.append(parent)

  return parent
}

describe('watermark update interleaving', () => {
  it('should render the newest options after the pending run settles', async () => {
    const parent = createParent()
    const harness = startWatermark({
      parent: '#wm-root',
      contentType: 'image',
      content: '',
      image: '/watermark-a.png',
    })

    try {
      await flushPromises()

      // the layer is not inserted yet: the first run is suspended while the
      // image is loading, which is the window in which a second update can
      // interleave with it
      expect(getWatermarkLayer(parent)).toBeNull()
      expect(hasPendingImage('/watermark-a.png')).toBe(true)

      // request newer options while the first run is still loading its image
      harness.options.value = {
        parent: '#wm-root',
        contentType: 'image',
        content: '',
        image: '/watermark-b.png',
        zIndex: 4321,
      }
      await nextTick()
      await flushPromises()

      // the newest update waits for the pending one instead of replacing the
      // canvas and the options of the running `changeOptions` call
      expect(hasPendingImage('/watermark-b.png')).toBe(false)

      loadPendingImage('/watermark-a.png')
      await flushPromises()

      // The stale run has settled, so the newest request is the one drawing now:
      // the layer must already be removed for the redraw or already be built
      // from the newest image, and must never be the transparent layer that a
      // stale run produces from a canvas it never drew into.
      expect(getLayerStyle(parent)).not.toContain('BLANK')

      // the newest options are the ones being applied now
      expect(hasPendingImage('/watermark-b.png')).toBe(true)

      loadPendingImage('/watermark-b.png')
      await flushPromises()

      const layer = getWatermarkLayer(parent)

      expect(layer).not.toBeNull()
      expect(layer!.style.getPropertyValue('z-index')).toBe('4321')
      // the layer must be rendered from the image of the newest options, not
      // from the canvas of the newer request, which the stale run never drew
      expect(layer!.getAttribute('style')).toContain('/watermark-b.png')
    } finally {
      harness.stop()
      parent.remove()
    }
  })
})
