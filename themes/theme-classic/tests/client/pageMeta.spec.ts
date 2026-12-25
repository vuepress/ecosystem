// @vitest-environment happy-dom
import {
  collectClientDefines,
  createTestApp,
  stubClientDefines,
} from '@vuepress/test-utils'
import type { TestClientOptions } from '@vuepress/test-utils/client'
import { renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import type { Component } from 'vue'

import { gitPlugin } from '../../../../plugins/development/plugin-git/src/node/index.js'

// The git composables read their defines at module scope, so the defines of a
// real plugin are stubbed before the tested component is imported
const app = await createTestApp({ plugins: [gitPlugin()] })
const restoreDefines = stubClientDefines(await collectClientDefines(app))

const [
  { default: VPPageMeta },
  { default: themeClassicClientConfig },
  { default: themeDataClientConfig },
] = await Promise.all([
  import('../../src/client/components/VPPageMeta.vue'),
  import('../../src/client/config.js'),
  import('../../../../plugins/development/plugin-theme-data/src/client/config.js'),
])

// oxlint-disable-next-line vitest/require-hook -- the defines are only needed while the component is imported
restoreDefines()
// oxlint-disable-next-line vitest/require-hook -- the temporary test app is no longer needed
app.cleanup()

const clientConfigs: TestClientOptions['clientConfigs'] = [
  themeDataClientConfig,
  themeClassicClientConfig,
]

const updatedTime = Date.parse('2024-01-02T03:04:05Z')

/**
 * Render the page meta of a page with git information
 *
 * @returns The rendered HTML / 渲染结果
 */
const renderPageMeta = (): Promise<string> =>
  renderVuePress({
    clientConfigs,
    rootComponent: VPPageMeta as Component,
    site: { title: 'My Site' },
    page: {
      path: '/guide/',
      title: 'Guide',
      data: {
        filePathRelative: 'guide/README.md',
        git: {
          contributors: [
            { commits: 1, email: 'alice@example.com', name: 'Alice' },
          ],
          updatedTime,
        },
      },
    },
    themeData: {
      repo: 'vuepress/ecosystem',
      locales: {
        '/': {
          contributorsText: 'Contributors',
          editLinkText: 'Edit this page',
          lastUpdatedText: 'Last Updated',
        },
      },
    },
  })

describe('page meta', () => {
  it('should use the class names that its styles target', async () => {
    const html = await renderPageMeta()
    const footer = document.createElement('div')

    footer.innerHTML = html

    const editLink = footer.querySelector('.edit-link .vp-meta-label')

    expect(editLink?.tagName).toBe('A')

    expect(editLink?.textContent).toContain('Edit this page')

    const lastUpdated = footer.querySelector('.last-updated')

    expect(lastUpdated?.querySelector('.vp-meta-label')?.textContent).toContain(
      'Last Updated',
    )

    const lastUpdatedInfo = lastUpdated?.querySelector('.vp-meta-info')

    expect(lastUpdatedInfo?.tagName).toBe('TIME')

    expect(lastUpdatedInfo?.getAttribute('datetime')).toBe(
      new Date(updatedTime).toISOString(),
    )

    const contributors = footer.querySelector('.contributors')

    expect(
      contributors?.querySelector('.vp-meta-label')?.textContent,
    ).toContain('Contributors')

    expect(contributors?.querySelector('.vp-meta-info')?.textContent).toContain(
      'Alice',
    )
  })
})
