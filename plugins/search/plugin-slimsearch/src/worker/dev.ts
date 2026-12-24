import { decodeData } from '@vuepress/helper/shared'
import {
  createSearchIndexCache,
  createWorkerResponse,
  getOwnEntry,
} from '@vuepress/search-helper/shared'
import { loadIndex } from 'slimsearch'
import type { IndexObject } from 'slimsearch'

import database from '@temp/slimsearch/index.js'
import { languages, sortStrategy } from '@temp/slimsearch/worker-options.js'

import {
  INDEX_FIELD_CONFIG,
  createIndexTokenizer,
  resolveLocaleLanguage,
} from '../shared/index.js'
import type {
  IndexItem,
  SearchIndex,
  WorkerMessageData,
} from '../shared/index.js'
import { getSearchResults, getSuggestions } from './utils/index.js'

const indexCache = createSearchIndexCache<SearchIndex>()

const decodeLocaleIndex = (locale: string, encoded: string): SearchIndex =>
  loadIndex<string, IndexItem, IndexItem>(
    JSON.parse(decodeData(encoded)) as IndexObject<IndexItem>,
    {
      ...INDEX_FIELD_CONFIG,
      // The index was built with the tokenizer of the locale language, so
      // the same tokenizer has to be restored with it, otherwise a query
      // would be tokenized differently from the indexed content
      tokenize: createIndexTokenizer(resolveLocaleLanguage(languages, locale)),
    },
  )

// oxlint-disable-next-line unicorn/prefer-add-event-listener
globalThis.onmessage = async ({
  data,
}: MessageEvent<WorkerMessageData>): Promise<void> => {
  // The cache loads and decodes the locale index once, then reuses it for
  // every following search and suggestion request
  const searchLocaleIndex = await indexCache.get(
    data.locale,
    // Guard against locales without an index chunk, so that an unknown locale
    // returns empty results instead of throwing
    getOwnEntry(database, data.locale),
    (encoded) => decodeLocaleIndex(data.locale, encoded),
  )

  globalThis.postMessage(
    createWorkerResponse(
      data,
      searchLocaleIndex,
      { getSearchResults, getSuggestions },
      sortStrategy,
    ),
  )
}
