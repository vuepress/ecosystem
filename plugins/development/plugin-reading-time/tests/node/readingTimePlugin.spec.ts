import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'
import type { Page } from 'vuepress/core'

import type { ReadingTimePluginOptions } from '../../src/node/options.js'
import { readingTimePlugin } from '../../src/node/readingTimePlugin.js'
import type { ReadingTime } from '../../src/shared/index.js'

interface TestPage {
  content: string
  data: {
    readingTime?: ReadingTime
  }
}

const runExtendsPage = async (
  options: ReadingTimePluginOptions,
): Promise<TestPage> => {
  const app = await createTestApp()
  const plugin = readingTimePlugin(options)(app)
  const page: TestPage = { content: 'one two three', data: {} }

  ;(plugin.extendsPage as unknown as (page: Page) => void)(
    page as unknown as Page,
  )

  return page
}

describe(readingTimePlugin, () => {
  it('should use wordsPerMinute without warnings', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    try {
      const page = await runExtendsPage({ wordsPerMinute: 60 })

      expect(warn).not.toHaveBeenCalled()
      expect(page.data.readingTime).toStrictEqual({
        minutes: 0.05,
        words: 3,
      })
    } finally {
      warn.mockRestore()
    }
  })

  it('should still honor the deprecated wordPerMinute option and warn once', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    try {
      const page = await runExtendsPage({
        // oxlint-disable-next-line typescript/no-deprecated
        wordPerMinute: 60,
      })

      expect(warn).toHaveBeenCalledTimes(1)
      expect(warn.mock.calls[0]?.[0]).toBe(
        '[@vuepress/plugin-reading-time] The `wordPerMinute` option is deprecated and will be removed in 2.0.0 stable; it stays compatible during the 2.0 rc series. Use `wordsPerMinute` instead.',
      )
      expect(page.data.readingTime).toStrictEqual({
        minutes: 0.05,
        words: 3,
      })
    } finally {
      warn.mockRestore()
    }
  })

  it('should prefer wordsPerMinute when both options are passed', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    try {
      const page = await runExtendsPage({
        wordsPerMinute: 300,
        // oxlint-disable-next-line typescript/no-deprecated
        wordPerMinute: 60,
      })

      expect(warn).toHaveBeenCalledTimes(1)
      expect(page.data.readingTime).toStrictEqual({
        minutes: 0.01,
        words: 3,
      })
    } finally {
      warn.mockRestore()
    }
  })
})
