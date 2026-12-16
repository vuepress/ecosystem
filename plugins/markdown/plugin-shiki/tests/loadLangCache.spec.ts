import type { LanguageRegistration } from 'shiki'
import { describe, expect, it, vi } from 'vitest'
import type { App } from 'vuepress'

import { createShikiHighlighter } from '../src/node/markdown/highlighter/createShikiHighlighter.js'

const mocks = vi.hoisted(() => ({
  resolveLangSync: vi.fn<(lang: string) => LanguageRegistration[]>(() => []),
}))

vi.mock(import('synckit'), () => ({
  createSyncFn: (() => mocks.resolveLangSync) as never,
}))

describe('loadLang', () => {
  it('should resolve an unknown language only once', async () => {
    mocks.resolveLangSync.mockReturnValue([])

    const { loadLang } = await createShikiHighlighter({} as App)

    expect(loadLang('not-a-language')).toBe(false)
    expect(loadLang('not-a-language')).toBe(false)
    expect(mocks.resolveLangSync).toHaveBeenCalledTimes(1)
  })
})
