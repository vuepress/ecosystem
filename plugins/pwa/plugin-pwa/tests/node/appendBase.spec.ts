import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'

import { appendBase } from '../../src/node/helper.js'
import type { PwaPluginOptions } from '../../src/node/options.js'
import { pwaPlugin } from '../../src/node/pwaPlugin.js'

const createOptions = (): PwaPluginOptions => ({
  appendBase: true,
  favicon: '/favicon.ico',
  apple: {
    icon: '/img/apple-icon.png',
    maskIcon: '/img/safari-pinned-tab.svg',
  },
  manifest: {
    name: 'Test App',
    start_url: '/',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: 'https://cdn.example.com/icon-512.png',
        sizes: '512x512',
      },
      {
        src: 'icons/relative.png',
        sizes: '48x48',
      },
    ],
    screenshots: [
      {
        src: '/screenshots/home.png',
        sizes: '1280x720',
      },
    ],
    shortcuts: [
      {
        name: 'Guide',
        url: '/guide/',
        icons: [{ src: '/icons/shortcut.png', sizes: '96x96' }],
      },
      {
        name: 'External',
        url: 'https://example.com',
      },
    ],
  },
})

const createAppendedOptions = (): PwaPluginOptions => ({
  appendBase: true,
  favicon: '/docs/favicon.ico',
  apple: {
    icon: '/docs/img/apple-icon.png',
    maskIcon: '/docs/img/safari-pinned-tab.svg',
  },
  manifest: {
    name: 'Test App',
    start_url: '/',
    icons: [
      {
        src: '/docs/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: 'https://cdn.example.com/icon-512.png',
        sizes: '512x512',
      },
      {
        src: 'icons/relative.png',
        sizes: '48x48',
      },
    ],
    screenshots: [
      {
        src: '/docs/screenshots/home.png',
        sizes: '1280x720',
      },
    ],
    shortcuts: [
      {
        name: 'Guide',
        url: '/docs/guide/',
        icons: [{ src: '/docs/icons/shortcut.png', sizes: '96x96' }],
      },
      {
        name: 'External',
        url: 'https://example.com',
        icons: [],
      },
    ],
  },
})

describe('the appendBase helper', () => {
  it('does not mutate the options it receives', () => {
    const options = createOptions()

    appendBase('/docs/', options)

    expect(options).toStrictEqual(createOptions())
  })

  it('returns the same result when called repeatedly', () => {
    const options = createOptions()

    const once = appendBase('/docs/', options)
    const twice = appendBase('/docs/', once)

    expect(twice).toStrictEqual(once)
    expect(appendBase('/docs/', options)).toStrictEqual(once)
  })

  it('does not share nested objects or arrays with the input', () => {
    const options = createOptions()

    const result = appendBase('/docs/', options)
    const icons = result.manifest!.icons!
    const screenshots = result.manifest!.screenshots!
    const shortcutIcons = result.manifest!.shortcuts![0].icons!

    icons[0].src = '/mutated.png'
    screenshots[0].src = '/mutated.png'
    shortcutIcons[0].src = '/mutated.png'

    expect(result).not.toBe(options)
    expect(result.apple).not.toBe(options.apple)
    expect(result.manifest?.icons).not.toBe(options.manifest?.icons)
    expect(options).toStrictEqual(createOptions())
  })

  it('appends a non-root base to links under it and keeps other links', () => {
    const result = appendBase('/docs/', createOptions())

    expect(result).toStrictEqual(createAppendedOptions())
  })

  it('keeps links unchanged for the root base', () => {
    const result = appendBase('/', createOptions())

    expect(result).toStrictEqual({
      ...createOptions(),
      manifest: {
        ...createOptions().manifest,
        shortcuts: [
          {
            name: 'Guide',
            url: '/guide/',
            icons: [{ src: '/icons/shortcut.png', sizes: '96x96' }],
          },
          {
            name: 'External',
            url: 'https://example.com',
            icons: [],
          },
        ],
      },
    })
  })

  it('does not prefix links that already start with the base', () => {
    const result = appendBase('/docs/', appendBase('/docs/', createOptions()))

    expect(result.favicon).toBe('/docs/favicon.ico')
    expect(result.manifest?.icons?.[0].src).toBe('/docs/icons/icon-192.png')
    expect(result.manifest?.shortcuts?.[0].url).toBe('/docs/guide/')
  })
})

describe('pwaPlugin with appendBase', () => {
  it('injects base-prefixed links without mutating the user options', async () => {
    const options = createOptions()
    const app = await createTestApp({ init: false, base: '/docs/' })

    try {
      pwaPlugin(options)(app)

      expect(options).toStrictEqual(createOptions())
      expect(app.siteData.head).toContainEqual([
        'link',
        { rel: 'icon', href: '/docs/favicon.ico' },
      ])
      expect(app.siteData.head).toContainEqual([
        'link',
        {
          rel: 'icon',
          href: '/docs/icons/icon-192.png',
          sizes: '192x192',
          type: 'image/png',
        },
      ])
      expect(app.siteData.head).toContainEqual([
        'link',
        { rel: 'apple-touch-icon', href: '/docs/img/apple-icon.png' },
      ])
    } finally {
      app.cleanup()
    }
  })
})
