import { describe, expect, it } from 'vitest'
import type { App } from 'vuepress/core'

import { getPageElements } from '../src/node/getPageElements.js'
import { getUsedIcons } from '../src/node/getUsedIcons.js'

const createApp = (
  pages: {
    contentRendered?: string
    template?: string
  }[],
): App =>
  ({
    pages: pages.map(({ contentRendered = '', template }) => ({
      contentRendered,
      sfcBlocks: { template: template ? { content: template } : null },
    })),
  }) as unknown as App

const getIcons = (app: App, component?: string): string[] =>
  getUsedIcons(
    app.pages.map((page) => getPageElements(page)),
    component,
  )

describe(getUsedIcons, () => {
  it('should detect the icons of the icon syntax and of the component', () => {
    const app = createApp([
      {
        contentRendered: `\
<p>Text</p>
<p><VPIcon icon="fa-solid fa-house" /></p>
<p><VPIcon icon='brands:apple'></VPIcon></p>`,
      },
    ])

    expect(getIcons(app)).toStrictEqual(['fa-solid fa-house', 'brands:apple'])
  })

  it('should detect the icons in the template block of markdown', () => {
    const app = createApp([
      {
        contentRendered: '<p>Text</p>',
        template: '<VPIcon icon="solid:user" />',
      },
    ])

    expect(getIcons(app)).toStrictEqual(['solid:user'])
  })

  it('should keep the order of the rendered content and the template block', () => {
    const app = createApp([
      {
        contentRendered: '<VPIcon icon="rendered" />',
        template: '<VPIcon icon="template" />',
      },
    ])

    expect(getIcons(app)).toStrictEqual(['rendered', 'template'])
  })

  it('should detect the icons nested in other elements', () => {
    const app = createApp([
      {
        contentRendered:
          '<ul><li><span><VPIcon icon="deep" /></span></li></ul>',
      },
    ])

    expect(getIcons(app)).toStrictEqual(['deep'])
  })

  it('should ignore the icons in HTML comments', () => {
    const app = createApp([
      {
        contentRendered: `\
<!-- <VPIcon icon="commented" /> -->
<p><VPIcon icon="real" /></p>`,
      },
    ])

    expect(getIcons(app)).toStrictEqual(['real'])
  })

  it('should ignore the bound props and the other elements', () => {
    const app = createApp([
      {
        contentRendered: `\
<VPIcon :icon="icon" />
<VPIcon data-icon="house" />
<VPIconX icon="house" />
<Icon icon="house" />`,
      },
    ])

    expect(getIcons(app)).toStrictEqual([])
  })

  it('should keep the attribute value as it is written', () => {
    const app = createApp([
      { contentRendered: '<VPIcon icon="mdi:a&amp;b" />' },
    ])

    expect(getIcons(app)).toStrictEqual(['mdi:a&amp;b'])
  })

  it('should support a custom component name', () => {
    const app = createApp([{ contentRendered: '<MyIcon icon="house" />' }])

    expect(getIcons(app, 'MyIcon')).toStrictEqual(['house'])
    expect(getIcons(app)).toStrictEqual([])
  })

  it('should detect the kebab-case form of the component', () => {
    const app = createApp([{ contentRendered: '<my-icon icon="house" />' }])

    expect(getIcons(app, 'MyIcon')).toStrictEqual(['house'])
  })

  it('should deduplicate the icons of all pages', () => {
    const app = createApp([
      { contentRendered: '<VPIcon icon="house" />' },
      { contentRendered: '<VPIcon icon="house" /><VPIcon icon="user" />' },
    ])

    expect(getIcons(app)).toStrictEqual(['house', 'user'])
  })
})
