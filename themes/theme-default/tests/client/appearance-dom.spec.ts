// @vitest-environment happy-dom

import { mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'

import { createClientConfigs } from './utils.js'

const mountWithAppearance = async (
  appearance: 'force-dark' | 'force-light',
  localeAppearance: 'force-dark' | 'force-light' | false,
): Promise<Awaited<ReturnType<typeof mountVuePress>>> =>
  mountVuePress({
    clientConfigs: await createClientConfigs(),
    content: '<p>Appearance</p>',
    page: { path: '/zh/', title: '中文' },
    site: { locales: { '/zh/': { lang: 'zh-CN', title: '中文' } } },
    themeData: {
      appearance,
      locales: { '/zh/': { appearance: localeAppearance, label: '简体中文' } },
    },
  })

describe('theme appearance', () => {
  it('should apply the appearance of the root config to every language', async () => {
    let wrapper: Awaited<ReturnType<typeof mountVuePress>> | undefined

    try {
      wrapper = await mountWithAppearance('force-dark', false)

      expect(document.documentElement.dataset.theme).toBe('dark')
    } finally {
      wrapper?.unmount()
      document.documentElement.dataset.theme = ''
      localStorage.clear()
    }
  })

  it('should not let a locale config change the appearance', async () => {
    let wrapper: Awaited<ReturnType<typeof mountVuePress>> | undefined

    try {
      wrapper = await mountWithAppearance('force-light', 'force-dark')

      expect(document.documentElement.dataset.theme).toBe('light')
    } finally {
      wrapper?.unmount()
      document.documentElement.dataset.theme = ''
      localStorage.clear()
    }
  })
})
