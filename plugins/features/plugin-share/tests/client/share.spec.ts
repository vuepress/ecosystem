// @vitest-environment happy-dom
import { flushPromises } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import {
  collectClientDefines,
  createTestApp,
  stubClientDefines,
} from '@vuepress/test-utils'
import type { mountVuePress as mountVuePressType } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'
import type { Mock } from 'vitest'
import type { Component, VNode, h as hType } from 'vue'

import { resolveShareLink } from '../../src/client/utils/resolveShareLink.js'
import { sharePlugin } from '../../src/node/index.js'

// oxlint-disable-next-line vitest/prefer-import-in-mock
vi.mock('qrcode', () => ({
  toDataURL: vi
    .fn<(text: string) => Promise<string>>()
    .mockResolvedValue('data:image/png;base64,qrcode'),
}))

describe('resolve share link', () => {
  it('should replace variables with data', () => {
    expect(
      resolveShareLink(
        'https://example.com/share?url=[url]&title=[title]&tags=[tags]',
        {
          url: 'https://example.com/post/',
          title: 'Hello world',
          tags: ['vue', 'vuepress'],
        },
      ),
    ).toBe(
      'https://example.com/share?url=https%3A%2F%2Fexample.com%2Fpost%2F&title=Hello%20world&tags=vue,vuepress',
    )
  })

  it('should encode characters that would break a query string', () => {
    expect(
      resolveShareLink('https://example.com/share?title=[title]', {
        title: 'Q&A #1',
      }),
    ).toBe('https://example.com/share?title=Q%26A%20%231')
  })

  it('should keep values raw when encoding is disabled', () => {
    expect(
      resolveShareLink(
        'https://example.com/[url]',
        { url: 'https://example.com/post/?a=1&b=2' },
        { encode: false },
      ),
    ).toBe('https://example.com/https://example.com/post/?a=1&b=2')
  })

  it('should use the first available alternative', () => {
    expect(
      resolveShareLink('[description|summary]', {
        summary: 'Summary',
      }),
    ).toBe('Summary')
  })

  it('should replace a missing variable with an empty string', () => {
    expect(resolveShareLink('[title]-[unknown]', {})).toBe('-')
  })

  it('should keep brackets without a variable untouched', () => {
    expect(resolveShareLink('[title', { title: 'Hello' })).toBe('[title')
    expect(resolveShareLink('[]', {})).toBe('[]')
  })
})

let Share: Component
let mountVuePress: typeof mountVuePressType
let h: typeof hType
let setupPromise: Promise<void> | undefined
// oxlint-disable-next-line vitest/require-hook
let mounted: VueWrapper[] = []

const setup = async (): Promise<void> => {
  setupPromise ??= (async (): Promise<void> => {
    const app = await createTestApp({ plugins: [sharePlugin()] })

    stubClientDefines(await collectClientDefines(app))

    vi.resetModules()

    const [shareModule, testUtils, vue] = await Promise.all([
      import('../../src/client/components/Share.js'),
      import('@vuepress/test-utils/client'),
      import('vue'),
    ])
    const { default: shareComponent } = shareModule
    const { mountVuePress: mount } = testUtils
    const { h: createElement } = vue

    Share = shareComponent
    mountVuePress = mount
    h = createElement

    app.cleanup()
  })()

  await setupPromise
}

const mountShare = async (
  props: Record<string, unknown> = {},
  frontmatter: Record<string, unknown> = {},
): Promise<VueWrapper> => {
  await setup()

  for (const wrapper of mounted) wrapper.unmount()

  mounted = []
  document.body.innerHTML = ''

  const wrapper = await mountVuePress({
    rootComponent: {
      name: 'ShareTestRoot',
      render: (): VNode => h(Share, props),
    },
    page: { title: 'Hello', path: '/', frontmatter },
  })

  mounted.push(wrapper)

  await flushPromises()

  return wrapper
}

describe('share component', () => {
  it('should render the default services', async () => {
    const wrapper = await mountShare()
    const buttons = wrapper.findAll('.vp-share-button')

    expect(buttons).toHaveLength(6)
    expect(
      buttons.map((button) => button.attributes('aria-label')),
    ).toStrictEqual([
      'X',
      'facebook',
      'reddit',
      'telegram',
      'whatsapp',
      'email',
    ])
  })

  it('should render services selected by a comma separated string', async () => {
    const wrapper = await mountShare({ services: 'qq, weibo' })
    const buttons = wrapper.findAll('.vp-share-button')

    expect(buttons).toHaveLength(2)
    expect(
      buttons.map((button) => button.attributes('aria-label')),
    ).toStrictEqual(['qq', 'weibo'])
  })

  it('should render a service that is not in the defaults', async () => {
    const wrapper = await mountShare({ services: 'qrcode' })

    expect(wrapper.findAll('.vp-share-button')).toHaveLength(1)
    expect(wrapper.find('.vp-share-button').attributes('aria-label')).toBe(
      'qrcode',
    )
  })

  it('should render a custom service', async () => {
    const wrapper = await mountShare({
      services: [
        {
          name: 'custom',
          label: 'Mastodon',
          link: 'https://example.com/share?url=[url]',
          shape: '<svg></svg>',
        },
      ],
    })

    expect(wrapper.findAll('.vp-share-button')).toHaveLength(1)
    expect(wrapper.find('.vp-share-button').attributes('aria-label')).toBe(
      'Mastodon',
    )
  })

  it('should ignore unknown services', async () => {
    const wrapper = await mountShare({ services: 'unknown' })

    expect(wrapper.findAll('.vp-share-button')).toHaveLength(0)
  })

  it('should add the inline class', async () => {
    const wrapper = await mountShare({ inline: true })

    expect(wrapper.find('.vp-share-buttons').classes()).toContain(
      'vp-share-buttons-inline',
    )
    expect(wrapper.find('.vp-share-buttons').element.tagName).toBe('SPAN')
  })

  it('should render colorful icons', async () => {
    const wrapper = await mountShare({ colorful: true })

    expect(wrapper.find('.vp-share-buttons').exists()).toBe(true)
    expect(wrapper.find('.vp-share-icon.colorful').exists()).toBe(true)
  })

  it('should open the share link of the clicked service', async () => {
    const open = vi
      .spyOn(window, 'open')
      .mockReturnValue({ focus: vi.fn<() => void>() } as unknown as Window)
    const wrapper = await mountShare({}, { tag: ['vue', 'vuepress'] })

    await wrapper.find('.vp-share-button').trigger('click')

    expect(open).toHaveBeenCalledTimes(1)
    expect(open.mock.calls[0][0]).toMatch(/^https:\/\/x\.com\/intent\/tweet\?/u)
    expect(open.mock.calls[0][0]).toContain('text=Hello')
    expect(open.mock.calls[0][0]).toContain('hashtags=vue,vuepress')

    open.mockRestore()
  })

  it('should use the Open Graph meta tags as a fallback', async () => {
    const open = vi
      .spyOn(window, 'open')
      .mockReturnValue({ focus: vi.fn<() => void>() } as unknown as Window)
    const initialHead = document.head.innerHTML
    const wrapper = await mountShare({ services: 'qq' })

    document.head.innerHTML = [
      '<meta property="og:description" content="Open Graph description" />',
      '<meta property="og:image" content="https://example.com/og-image.png" />',
    ].join('')

    try {
      await wrapper.find('.vp-share-button').trigger('click')

      expect(open.mock.calls[0][0]).toContain('desc=Open%20Graph%20description')
      expect(open.mock.calls[0][0]).toContain(
        'pics=https%3A%2F%2Fexample.com%2Fog-image.png',
      )
    } finally {
      document.head.innerHTML = initialHead
      open.mockRestore()
    }
  })

  it('should open the share link without a window opener', async () => {
    const open = vi
      .spyOn(window, 'open')
      .mockReturnValue({ focus: vi.fn<() => void>() } as unknown as Window)
    const wrapper = await mountShare({ services: 'email' })

    await wrapper.find('.vp-share-button').trigger('click')

    expect(open).toHaveBeenCalledWith(
      expect.stringMatching(/^mailto:/u),
      '_blank',
      'noopener,noreferrer',
    )

    open.mockRestore()
  })

  it('should use the getters for the share link', async () => {
    const open = vi
      .spyOn(window, 'open')
      .mockReturnValue({ focus: vi.fn<() => void>() } as unknown as Window)
    const wrapper = await mountShare({
      titleGetter: () => 'Custom title',
      tagGetter: () => 'custom-tag',
    })

    await wrapper.find('.vp-share-button').trigger('click')

    expect(open.mock.calls[0][0]).toContain('text=Custom%20title')
    expect(open.mock.calls[0][0]).toContain('hashtags=custom-tag')

    open.mockRestore()
  })

  it('should show a QR code for the qrcode service', async () => {
    const wrapper = await mountShare({ services: 'qrcode' })

    await wrapper.find('.vp-share-button').trigger('click')
    await flushPromises()
    await flushPromises()

    const image = document.querySelector<HTMLImageElement>(
      '.vp-share-popup-content img.vp-share-qrcode',
    )

    expect(image).not.toBeNull()
    expect(image?.src).toBe('data:image/png;base64,qrcode')

    const { toDataURL } = await import('qrcode')

    expect(toDataURL).toHaveBeenCalledWith(
      expect.stringMatching(/^https?:\/\//u),
      expect.objectContaining({ errorCorrectionLevel: 'H' }),
    )

    const content = document.querySelector('.vp-share-popup-content')

    expect(content).not.toBeNull()
    expect(content?.getAttribute('role')).toBe('dialog')
    expect(content?.getAttribute('aria-modal')).toBe('true')

    // Clicking the content should not close the popup
    content?.dispatchEvent(new MouseEvent('click', { bubbles: true }))

    expect(document.querySelector('.vp-share-popup-content')).not.toBeNull()

    // Escape closes the popup
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))

    expect(
      document
        .querySelector('.vp-share-popup-wrapper')
        ?.classList.contains('vp-share-popup-leave'),
    ).toBe(true)
  })

  it('should keep a single popup when the QR code button is clicked twice', async () => {
    const wrapper = await mountShare({ services: 'qrcode' })
    const button = wrapper.find('.vp-share-button')

    await button.trigger('click')
    await button.trigger('click')
    await flushPromises()
    await flushPromises()

    expect(document.querySelectorAll('.vp-share-popup-wrapper')).toHaveLength(1)
    expect(document.querySelectorAll('#vp-share-popup-container')).toHaveLength(
      1,
    )
  })

  it('should close the popup when unmounting', async () => {
    const wrapper = await mountShare({ services: 'qrcode' })

    // Open the popup
    await wrapper.find('.vp-share-button').trigger('click')
    await flushPromises()
    await flushPromises()

    const popupWrapper = document.querySelector<HTMLElement>(
      '.vp-share-popup-wrapper',
    )

    expect(popupWrapper).not.toBeNull()
    expect(popupWrapper?.querySelector('img.vp-share-qrcode')).not.toBeNull()

    wrapper.unmount()
    mounted = []

    // Closing on unmount starts the leave animation
    expect(popupWrapper?.classList.contains('vp-share-popup-leave')).toBe(true)

    popupWrapper?.dispatchEvent(new Event('animationend', { bubbles: true }))

    expect(document.querySelector('#vp-share-popup-container')).toBeNull()
  })

  it('should ignore a late QR code after unmounting', async () => {
    const wrapper = await mountShare({ services: 'qrcode' })
    const { toDataURL } = await import('qrcode')

    // Open the popup
    await wrapper.find('.vp-share-button').trigger('click')
    await flushPromises()
    await flushPromises()

    expect(document.querySelector('.vp-share-popup-wrapper')).not.toBeNull()

    // Request another QR code that resolves after the unmount
    let resolveQrCode!: (dataURL: string) => void

    const toDataURLMock = vi.mocked(toDataURL) as unknown as Mock<
      (text: string) => Promise<string>
    >

    toDataURLMock.mockReturnValueOnce(
      new Promise<string>((resolve) => {
        resolveQrCode = resolve
      }),
    )

    await wrapper.find('.vp-share-button').trigger('click')

    // Let the dynamic import resolve and call the pending `toDataURL`
    await flushPromises()

    wrapper.unmount()
    mounted = []

    // Remove the popup directly, so that the assertion below only covers the
    // late `emit` and not the closing on unmount
    document.querySelector('#vp-share-popup-container')?.remove()

    // The QR code resolves after the unmount and must not recreate the popup
    resolveQrCode('data:image/png;base64,late-qrcode')
    await flushPromises()
    await flushPromises()

    expect(document.querySelector('#vp-share-popup-container')).toBeNull()
    expect(document.querySelector('img.vp-share-qrcode')).toBeNull()
  })

  it('should not open a fallback window when the QR code fails after unmounting', async () => {
    const wrapper = await mountShare({ services: 'qrcode' })
    const { toDataURL } = await import('qrcode')
    let rejectQrCode!: (error: Error) => void

    const toDataURLMock = vi.mocked(toDataURL) as unknown as Mock<
      (text: string) => Promise<string>
    >

    toDataURLMock.mockReturnValueOnce(
      new Promise<string>((_resolve, reject) => {
        rejectQrCode = reject
      }),
    )

    const open = vi
      .spyOn(window, 'open')
      .mockReturnValue({ focus: vi.fn<() => void>() } as unknown as Window)

    await wrapper.find('.vp-share-button').trigger('click')

    // Let the dynamic import resolve and call the pending `toDataURL`
    await flushPromises()

    wrapper.unmount()
    mounted = []

    rejectQrCode(new Error('QR code error'))
    await flushPromises()
    await flushPromises()

    expect(open).not.toHaveBeenCalled()

    open.mockRestore()
  })

  it('should open the share link without a window opener when the QR code fails', async () => {
    const { toDataURL } = await import('qrcode')

    vi.mocked(toDataURL).mockRejectedValueOnce(new Error('QR code error'))

    const open = vi
      .spyOn(window, 'open')
      .mockReturnValue({ focus: vi.fn<() => void>() } as unknown as Window)
    const wrapper = await mountShare({ services: 'qrcode' })

    await wrapper.find('.vp-share-button').trigger('click')
    await flushPromises()
    await flushPromises()

    expect(open).toHaveBeenCalledWith(
      expect.stringMatching(/^https?:\/\//u),
      '_blank',
      'noopener,noreferrer',
    )

    open.mockRestore()
  })
})
