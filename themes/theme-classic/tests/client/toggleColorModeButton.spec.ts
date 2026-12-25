// @vitest-environment happy-dom

import { mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import type { VNode } from 'vue'
import { defineComponent, h } from 'vue'

import themeDataClientConfig from '../../../../plugins/development/plugin-theme-data/src/client/config.js'
import VPToggleColorModeButton from '../../src/client/components/VPToggleColorModeButton.vue'
import themeClassicClientConfig from '../../src/client/config.js'

// the theme data provider is required by `useThemeLocaleData()`
const clientConfigs = [themeDataClientConfig, themeClassicClientConfig]

const renderButton = (): ReturnType<typeof mountVuePress> =>
  mountVuePress({
    clientConfigs,
    page: { path: '/', title: 'Home' },
    rootComponent: defineComponent({
      setup: () => (): VNode => h(VPToggleColorModeButton),
    }),
    themeData: { toggleColorMode: 'Switch theme' },
  })

describe('toggle color mode button', () => {
  it('should be named for assistive technologies', async () => {
    const wrapper = await renderButton()

    try {
      const button = wrapper.find('button.vp-toggle-color-mode-button')

      expect(button.attributes('aria-label')).toBe('Switch theme')
      expect(button.attributes('title')).toBe('Switch theme')
    } finally {
      wrapper.unmount()
    }
  })

  it('should hide both mode icons from assistive technologies', async () => {
    const wrapper = await renderButton()

    try {
      const icons = wrapper.findAll('.light-icon, .dark-icon')

      expect(icons).toHaveLength(2)
      expect(icons.map((icon) => icon.attributes('aria-hidden'))).toStrictEqual(
        ['true', 'true'],
      )
    } finally {
      wrapper.unmount()
    }
  })
})
