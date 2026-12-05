import { renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import type { Component } from 'vue'
import { defineComponent, h } from 'vue'

import VPFlyout from '../../src/client/components/VPFlyout.vue'
import VPNavBarAskAiButton from '../../src/client/components/VPNavBarAskAiButton.vue'
import VPSocialLink from '../../src/client/components/VPSocialLink.vue'
import { createClientConfigs, stubThemeI18n } from './utils.js'

// the texts are injected by the build
// oxlint-disable-next-line vitest/require-hook
stubThemeI18n()

/**
 * Render a component through a fixture that passes its props
 *
 * `renderVuePress()` renders the root component without props, so the component
 * is wrapped in one that passes them.
 *
 * @param component - Component to render / 要渲染的组件
 * @param props - Props to pass / 要传入的 props
 * @returns The rendered HTML / 渲染结果
 */
const render = async (
  component: Component,
  props: Record<string, unknown> = {},
): Promise<string> =>
  renderVuePress({
    clientConfigs: await createClientConfigs(),
    rootComponent: defineComponent({
      name: 'AccessibleNameFixture',
      setup: () => (): ReturnType<typeof h> => h(component, { ...props }),
    }),
  })

describe('accessible names of icon-only controls', () => {
  it('should name an svg social link after the host of the link', async () => {
    const html = await render(VPSocialLink, {
      icon: { svg: '<svg viewBox="0 0 24 24"><path d="M0 0h24v24H0z"/></svg>' },
      link: 'https://github.com/vuepress/ecosystem',
      me: false,
    })

    expect(html).toContain('aria-label="github.com"')
  })

  it('should keep the explicit label of a social link', async () => {
    const html = await render(VPSocialLink, {
      ariaLabel: 'GitHub repository',
      icon: 'github',
      link: 'https://github.com/vuepress/ecosystem',
      me: false,
    })

    expect(html).toContain('aria-label="GitHub repository"')
  })

  it('should name the ask ai button from its prop', async () => {
    const html = await render(VPNavBarAskAiButton, { ariaLabel: 'Ask AI' })

    expect(html).toContain('aria-label="Ask AI"')
  })

  it('should name a flyout trigger that has no visible text', async () => {
    const html = await render(VPFlyout, {})

    expect(html).toContain('aria-label="More options"')
  })

  it('should leave the name of a flyout trigger with visible text', async () => {
    const html = await render(VPFlyout, { button: 'More' })

    expect(html).not.toMatch(/<button[^>]*aria-label=/u)
  })
})
