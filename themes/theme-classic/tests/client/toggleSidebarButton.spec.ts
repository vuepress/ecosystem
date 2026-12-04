// @vitest-environment happy-dom
import { renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import type { Component, VNode } from 'vue'
import { defineComponent, h } from 'vue'

import themeDataClientConfig from '../../../../plugins/development/plugin-theme-data/src/client/config.js'
import VPToggleSidebarButton from '../../src/client/components/VPToggleSidebarButton.vue'
import themeClassicClientConfig from '../../src/client/config.js'

/**
 * The client configs that a theme-classic site applies
 *
 * They provide the theme locale data the component reads.
 */
const clientConfigs = [themeDataClientConfig, themeClassicClientConfig]

const renderButton = async (open: boolean): Promise<HTMLElement> => {
  const html = await renderVuePress({
    clientConfigs,
    rootComponent: defineComponent({
      name: 'ToggleSidebarButtonFixture',
      setup: () => (): VNode => h(VPToggleSidebarButton as Component, { open }),
    }),
    page: { path: '/guide/', title: 'Guide' },
    site: { title: 'My Site' },
    themeData: { toggleSidebar: 'Toggle sidebar' },
  })
  const container = document.createElement('div')

  container.innerHTML = html

  return container
}

describe('toggle sidebar button', () => {
  it('should render an accessible button that is collapsed', async () => {
    const container = await renderButton(false)
    const button = container.querySelector<HTMLButtonElement>(
      'button.vp-toggle-sidebar-button',
    )

    expect(button).not.toBeNull()
    expect(button!.type).toBe('button')
    expect(button!.getAttribute('aria-expanded')).toBe('false')
    expect(button!.getAttribute('aria-label')).toBe('Toggle sidebar')
  })

  it('should expose the open state of the sidebar', async () => {
    const container = await renderButton(true)
    const button = container.querySelector<HTMLButtonElement>(
      'button.vp-toggle-sidebar-button',
    )

    expect(button).not.toBeNull()
    expect(button!.getAttribute('aria-expanded')).toBe('true')
  })
})
