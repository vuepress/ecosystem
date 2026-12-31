// oxlint-disable typescript/no-deprecated -- the test covers the classic syntax used by the docs site
import { describe, expect, it } from 'vitest'

import { navbarEn } from '../../docs/.vuepress/configs/navbar/en.js'
import { navbarZh } from '../../docs/.vuepress/configs/navbar/zh.js'
import { getNavIcons } from '../../docs/.vuepress/configs/navIcons.js'
import { sidebarEn } from '../../docs/.vuepress/configs/sidebar/en.js'
import { sidebarZh } from '../../docs/.vuepress/configs/sidebar/zh.js'

describe('getNavIcons()', () => {
  it('collects the icons from the classic docs navbar configs', () => {
    const icons = getNavIcons([navbarEn, navbarZh], [sidebarEn, sidebarZh])

    expect(icons.get('/themes/')).toBe('palette')
    expect(icons.get('/plugins/')).toBe('unplug')
    expect(icons.get('/tools/')).toBe('hammer')
    expect(icons.get('/zh/themes/')).toBe('palette')
    expect(icons.get('/zh/plugins/')).toBe('unplug')
    expect(icons.get('/zh/tools/')).toBe('hammer')
  })

  it('collects the icons from the classic docs sidebar configs', () => {
    const icons = getNavIcons([navbarEn, navbarZh], [sidebarEn, sidebarZh])

    expect(icons.get('/tools/helper/node/')).toBe('nonicons:node-16')
    expect(icons.get('/zh/tools/helper/node/')).toBe('nonicons:node-16')
    expect(icons.get('https://theme-hope.vuejs.press')).toBe(
      'https://theme-hope-assets.vuejs.press/logo.svg',
    )
    expect(icons.get('https://theme-hope.vuejs.press/zh/')).toBe(
      'https://theme-hope-assets.vuejs.press/logo.svg',
    )
  })

  it('resolves both classic prefix/children and normalized base/items groups', () => {
    const icons = getNavIcons(
      [
        [
          {
            text: 'Guide',
            prefix: '/guide/',
            icon: 'guide-icon',
            children: [
              {
                text: 'Nested',
                prefix: 'nested',
                icon: 'nested-icon',
                children: ['page'],
              },
              {
                text: 'Leaf',
                link: 'leaf',
                icon: 'leaf-icon',
              },
            ],
          },
        ],
      ],
      [
        {
          '/reference/': [
            {
              text: 'API',
              base: 'api/',
              icon: 'api-icon',
              items: [{ text: 'Page', link: 'page', icon: 'page-icon' }],
            },
            {
              text: 'Classic',
              prefix: 'classic/',
              icon: 'classic-icon',
              children: [],
            },
          ],
        },
      ],
    )

    expect(icons.get('/guide/')).toBe('guide-icon')
    expect(icons.get('/guide/nested/')).toBe('nested-icon')
    expect(icons.get('/guide/leaf')).toBe('leaf-icon')
    expect(icons.get('/reference/api/')).toBe('api-icon')
    expect(icons.get('/reference/api/page')).toBe('page-icon')
    expect(icons.get('/reference/classic/')).toBe('classic-icon')
  })
})
