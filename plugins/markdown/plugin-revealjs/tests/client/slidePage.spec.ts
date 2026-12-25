// @vitest-environment happy-dom
import {
  collectClientDefines,
  createTestApp,
  stubClientDefines,
} from '@vuepress/test-utils'
import { mountVuePress, renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'

import { SlidePage } from '../../src/client/layouts/SlidePage.js'
import type { RevealJsPluginOptions } from '../../src/node/options.js'
import { revealJsPlugin } from '../../src/node/revealJsPlugin.js'

/**
 * Stub the client defines of the plugin
 *
 * @param options - Plugin options / 插件选项
 * @returns A function to restore the previous defines / 还原先前 define 的函数
 */
const stubDefines = async (
  options: RevealJsPluginOptions = {},
): Promise<() => void> => {
  const app = await createTestApp({
    locales: { '/': { lang: 'en-US' } },
    plugins: [revealJsPlugin(options)],
  })

  try {
    return stubClientDefines(await collectClientDefines(app))
  } finally {
    app.cleanup()
  }
}

describe('slide page layout', () => {
  it('should render the menu with the navigation buttons during SSR', async () => {
    const restore = await stubDefines()

    try {
      const html = await renderVuePress({ rootComponent: SlidePage })

      expect(html).toContain('class="vp-reveal-page"')
      expect(html).toContain('class="menu-button"')
      expect(html).toContain('class="back-button"')
      expect(html).toContain('class="home-button"')
      expect(html).toContain('aria-label="Toggle navigation menu"')
      expect(html).toContain('aria-label="Go back"')
      expect(html).toContain('aria-label="Go home"')
      expect(html).toContain('aria-expanded="false"')
    } finally {
      restore()
    }
  })

  it('should open the menu on the toggle button', async () => {
    const restore = await stubDefines()

    try {
      const wrapper = await mountVuePress({ rootComponent: SlidePage })
      const menuButton = wrapper.find('.menu-button')

      expect(wrapper.find('.vp-reveal-menu').classes()).not.toContain('active')
      expect(menuButton.attributes('aria-expanded')).toBe('false')

      await menuButton.trigger('click')

      expect(wrapper.find('.vp-reveal-menu').classes()).toContain('active')
      expect(menuButton.attributes('aria-expanded')).toBe('true')
    } finally {
      restore()
    }
  })

  it('should use the navigation labels from the locales option', async () => {
    const restore = await stubDefines({
      locales: {
        '/': { menu: 'Open menu', back: 'Back', home: 'Start' },
      },
    })

    try {
      const html = await renderVuePress({ rootComponent: SlidePage })

      expect(html).toContain('aria-label="Open menu"')
      expect(html).toContain('aria-label="Back"')
      expect(html).toContain('aria-label="Start"')
    } finally {
      restore()
    }
  })
})
