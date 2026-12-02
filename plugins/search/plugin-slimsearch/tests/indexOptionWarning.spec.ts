import { createTestApp } from '@vuepress/test-utils'
import { afterAll, describe, expect, it, vi } from 'vitest'

import { createLocaleIndex } from '../src/node/generateIndex.js'
import { logger } from '../src/node/utils.js'

const app = await createTestApp({
  locales: { '/fr/': { lang: 'fr-FR' } },
})

describe('index option warning', () => {
  // oxlint-disable-next-line vitest/no-hooks
  afterAll(() => {
    app.cleanup()
  })

  it('should warn once about a custom tokenizer', () => {
    const warn = vi.spyOn(logger, 'warn').mockImplementation(() => {})
    const options = {
      indexOptions: {
        tokenize: (text: string): string[] => [text],
      },
    }

    // The index is built twice to make sure the warning is only printed once
    createLocaleIndex(app, options, '/fr/')
    createLocaleIndex(app, options, '/fr/')

    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0][0]).toContain('`indexOptions.tokenize`')
    expect(warn.mock.calls[0][0]).toContain('"/fr/"')
    expect(warn.mock.calls[0][0]).toContain('"fr-FR"')
  })

  it('should warn about a locale specific option', () => {
    const warn = vi.spyOn(logger, 'warn').mockImplementation(() => {})

    createLocaleIndex(
      app,
      {
        indexLocaleOptions: {
          '/fr/': {
            processTerm: (term: string): string => term,
          },
        },
      },
      '/fr/',
    )

    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0][0]).toContain('`indexLocaleOptions.processTerm`')
  })
})
