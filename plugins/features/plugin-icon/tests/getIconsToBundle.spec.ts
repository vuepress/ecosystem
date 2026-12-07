import { cheerio } from '@vuepress/helper'
import { describe, expect, it, vi } from 'vitest'
import type { App } from 'vuepress/core'

import { getIconsToBundle } from '../src/node/getIconsToBundle.js'

const createApp = (
  pages: {
    contentRendered?: string
    template?: string
    frontmatter?: Record<string, unknown>
  }[],
): App =>
  ({
    pages: pages.map(
      ({ contentRendered = '', template, frontmatter = {} }) => ({
        contentRendered,
        frontmatter,
        sfcBlocks: { template: template ? { content: template } : null },
      }),
    ),
  }) as unknown as App

describe(getIconsToBundle, () => {
  it('should collect the used icons and the scanned icons', async () => {
    const app = createApp([
      {
        contentRendered:
          '<VPIcon icon="mdi:used" /><VPCustom icon="mdi:prop" />',
        frontmatter: { icon: 'mdi:frontmatter' },
      },
    ])

    await expect(
      getIconsToBundle(app, {
        component: 'VPIcon',
        scan: {
          components: ['VPCustom.icon'],
          scanner: () => ['mdi:scanner'],
        },
      }),
    ).resolves.toStrictEqual([
      'mdi:used',
      'mdi:frontmatter',
      'mdi:prop',
      'mdi:scanner',
    ])
  })

  it('should parse each content of a page once', async () => {
    const parseHTML = vi.spyOn(cheerio, 'parseHTML')
    const app = createApp([
      {
        contentRendered: '<VPIcon icon="mdi:a" />',
        template: '<VPCustom icon="mdi:b" />',
      },
      {
        contentRendered: '<VPIcon icon="mdi:c" />',
        template: '<VPCustom icon="mdi:d" />',
      },
    ])

    await expect(
      getIconsToBundle(app, {
        scan: { components: ['VPCustom.icon'] },
      }),
    ).resolves.toStrictEqual(['mdi:a', 'mdi:c', 'mdi:b', 'mdi:d'])

    // the rendered content and the template block of both pages are parsed
    // once, and shared by the icon syntax and the component props
    expect(parseHTML).toHaveBeenCalledTimes(4)

    parseHTML.mockRestore()
  })
})
