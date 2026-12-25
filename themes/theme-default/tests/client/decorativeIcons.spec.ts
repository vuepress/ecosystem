// @vitest-environment happy-dom

import { renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import type { Component, VNode } from 'vue'
import { defineComponent, h } from 'vue'

import VPFeature from '../../src/client/components/VPFeature.vue'
import VPHomeSponsors from '../../src/client/components/VPHomeSponsors.vue'
import VPTeamMembersItem from '../../src/client/components/VPTeamMembersItem.vue'
import type { TeamMember } from '../../src/shared/index.js'
import { createClientConfigs, stubThemeI18n } from './utils.js'

// the texts are injected by the build, so stub them for the whole file
// oxlint-disable-next-line vitest/require-hook
stubThemeI18n()

const renderComponent = (
  component: Component,
  props: Record<string, unknown>,
): Promise<string> =>
  renderVuePress({
    content: '<p>Fixture</p>',
    page: { path: '/', title: 'Home' },
    rootComponent: defineComponent({
      setup: () => (): VNode => h(component, props),
    }),
  })

/**
 * Read the opening tag of the first element matching a selector
 *
 * @param html - The rendered markup / 渲染出的标记
 * @param selector - The CSS selector / CSS 选择器
 * @returns The opening tag of the element / 元素的开始标签
 */
const getOpeningTag = (html: string, selector: string): string => {
  const container = document.createElement('div')

  container.innerHTML = html

  const element = container.querySelector(selector)

  expect(element).not.toBeNull()

  return element!.outerHTML.slice(0, element!.outerHTML.indexOf('>') + 1)
}

describe('decorative icons', () => {
  it('should hide the icon of the feature link from assistive technologies', async () => {
    const html = await renderComponent(VPFeature as Component, {
      link: '/guide/',
      linkText: 'Read more',
      title: 'Feature',
    })

    expect(getOpeningTag(html, '.link-text-icon')).toContain(
      'aria-hidden="true"',
    )
  })

  it('should hide the heart of the sponsors section from assistive technologies', async () => {
    const html = await renderComponent(VPHomeSponsors as Component, {
      data: [],
      message: 'Sponsors',
    })

    expect(getOpeningTag(html, '.love .vpi-heart')).toContain(
      'aria-hidden="true"',
    )
  })

  it('should hide the heart of the sponsor link from assistive technologies', async () => {
    const member: TeamMember = {
      avatar: '/avatar.png',
      name: 'Member',
      sponsor: '/sponsor',
    }
    const html = await renderComponent(VPTeamMembersItem as Component, {
      member,
    })

    expect(getOpeningTag(html, '.sp-icon')).toContain('aria-hidden="true"')
  })

  it('should hide the edit icon of the doc footer from assistive technologies', async () => {
    const html = await renderVuePress({
      clientConfigs: await createClientConfigs(),
      content: '<h1 id="title">Guide</h1>',
      page: {
        data: { filePathRelative: 'guide/README.md' },
        path: '/guide/',
        title: 'Guide',
      },
      themeData: {
        editLink: {
          pattern: 'https://github.com/vuepress/ecosystem/edit/main/:path',
        },
      },
    })

    expect(getOpeningTag(html, '.edit-link-icon')).toContain(
      'aria-hidden="true"',
    )
  })
})
