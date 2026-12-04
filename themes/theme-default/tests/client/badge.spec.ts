import { renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import type { Component, VNode } from 'vue'
import { defineComponent, h, resolveComponent } from 'vue'
import type { ClientConfig } from 'vuepress/client'

import { createClientConfigs, stubThemeI18n } from './utils.js'

const UserBadge = defineComponent({
  name: 'UserBadge',
  setup: (): (() => VNode) => () =>
    h('span', { 'data-user-badge': '' }, 'user'),
})

const BadgeProbe = defineComponent({
  name: 'BadgeProbe',
  setup(): () => VNode {
    const Badge = resolveComponent('Badge') as Component

    return () => h(Badge)
  },
})

const userBadgeConfig: ClientConfig = {
  enhance: ({ app }) => {
    app.component('Badge', UserBadge)
  },
}

const renderBadge = async (clientConfigs: ClientConfig[]): Promise<string> =>
  renderVuePress({ clientConfigs, rootComponent: BadgeProbe })

describe('badge', () => {
  it('should win over the theme badge when registered before the theme', async () => {
    stubThemeI18n()

    const html = await renderBadge([
      userBadgeConfig,
      ...(await createClientConfigs()),
    ])

    expect(html).toContain('data-user-badge')
    expect(html).not.toContain('vp-badge')
  })

  it('should be registered by the theme when missing', async () => {
    stubThemeI18n()

    const html = await renderBadge(await createClientConfigs())

    expect(html).toContain('vp-badge')
  })
})
