// @vitest-environment happy-dom

import { renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import type { Component } from 'vue'
import { defineComponent, h } from 'vue'

import VPSwitchAppearance from '../../src/client/components/VPSwitchAppearance.vue'
import { createClientConfigs, stubThemeI18n } from './utils.js'

const renderSwitch = async (
  themeData: Record<string, unknown> = {},
): Promise<HTMLButtonElement> => {
  const html = await renderVuePress({
    clientConfigs: await createClientConfigs(),
    page: { path: '/', title: 'Home' },
    themeData,
    rootComponent: defineComponent({
      name: 'AppearanceSwitchFixture',
      setup: () => (): ReturnType<typeof h> =>
        h(VPSwitchAppearance as Component),
    }),
  })
  const container = document.createElement('div')

  container.innerHTML = html

  const button = container.querySelector<HTMLButtonElement>(
    'button.vp-switch-appearance',
  )

  expect(button).not.toBeNull()

  return button!
}

// the texts are injected by the build
// oxlint-disable-next-line vitest/require-hook
stubThemeI18n()

describe('appearance switch', () => {
  it('should render the action title in the server rendered markup', async () => {
    const button = await renderSwitch()

    expect(button.getAttribute('aria-checked')).toBe('false')
    expect(button.getAttribute('title')).toBe('Switch to dark theme')
  })

  it('should render the opposite action title in dark mode', async () => {
    const button = await renderSwitch({ appearance: 'force-dark' })

    expect(button.getAttribute('aria-checked')).toBe('true')
    expect(button.getAttribute('title')).toBe('Switch to light theme')
  })

  it('should describe the actions of both modes with different titles', async () => {
    const light = await renderSwitch()
    const dark = await renderSwitch({ appearance: 'force-dark' })

    expect(light.getAttribute('title')).toBe('Switch to dark theme')
    expect(dark.getAttribute('title')).toBe('Switch to light theme')
  })
})
