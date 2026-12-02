import { describe, expect, it } from 'vitest'

import { defaultAlternateLinksGetter } from '../src/node/templateGetter.js'
import { createLLMState } from './helpers.js'

describe(defaultAlternateLinksGetter, () => {
  it('should keep the .txt extension of alternate language links', () => {
    const state = createLLMState({
      allLocales: true,
      base: '/base/',
      domain: 'https://example.com',
      locales: {
        '/': { lang: 'en-US' },
        '/zh/': { lang: 'zh-CN' },
        '/ja/': { lang: 'ja-JP' },
      },
    })

    const links = defaultAlternateLinksGetter([], state)

    expect(links).toContain('- [zh-CN](https://example.com/base/zh/llms.txt)')
    expect(links).toContain('- [ja-JP](https://example.com/base/ja/llms.txt)')
    expect(links).not.toContain('llms.md')
  })

  it('should not add alternate links for a non-root locale', () => {
    const state = createLLMState({
      allLocales: true,
      currentLocale: '/zh/',
    })

    expect(defaultAlternateLinksGetter([], state)).toBe('')
  })
})
