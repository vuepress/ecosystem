import {
  generateSearchWorker,
  getLocaleLanguage,
} from '@vuepress/search-helper'
import { createTestApp } from '@vuepress/test-utils'
import { createIndex } from 'slimsearch'
import { afterAll, describe, expect, it } from 'vitest'
import { fs } from 'vuepress/utils'

import { getLocaleLanguages } from '../src/node/generateWorker.js'
import type { IndexItem } from '../src/shared/index.js'

const app = await createTestApp({
  locales: { '/fr/': { lang: 'fr-FR' } },
})

describe('generateWorker', () => {
  // oxlint-disable-next-line vitest/no-hooks
  afterAll(() => {
    app.cleanup()
  })

  it('should resolve the language of every locale', () => {
    expect(getLocaleLanguages(app, ['/', '/fr/'])).toStrictEqual({
      '/': getLocaleLanguage(app, '/'),
      '/fr/': 'fr-FR',
    })
  })

  it('should write the language map into the generated worker', async () => {
    const template = app.dir.temp('languages-template.js')

    fs.ensureDirSync(app.dir.temp())
    fs.writeFileSync(
      template,
      'const languages = __SLIMSEARCH_LANGUAGES__;const index = __SLIMSEARCH_INDEX__;const sortStrategy = __SLIMSEARCH_SORT_STRATEGY__;',
    )

    await generateSearchWorker(app, {
      workerFile: template,
      outputFile: 'languages.worker.js',
      indexPlaceholder: '__SLIMSEARCH_INDEX__',
      sortPlaceholder: '__SLIMSEARCH_SORT_STRATEGY__',
      extraPlaceholders: {
        __SLIMSEARCH_LANGUAGES__: getLocaleLanguages(app, ['/fr/']),
      },
      encode: () => 'encoded',
      searchIndexStore: {
        '/fr/': createIndex<string, IndexItem, IndexItem>({
          fields: [],
          storeFields: [],
        }),
      },
    })

    const content = fs.readFileSync(
      app.dir.dest('languages.worker.js'),
      'utf-8',
    )

    expect(content).not.toContain('__SLIMSEARCH_LANGUAGES__')
    expect(content).toContain('"/fr/":"fr-FR"')
  })
})
