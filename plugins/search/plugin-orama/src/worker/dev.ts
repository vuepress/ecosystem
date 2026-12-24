import {
  createSearchIndexCache,
  createWorkerResponse,
  getOwnEntry,
} from '@vuepress/search-helper/shared'

import database from '@temp/orama/index.js'
import { sortStrategy } from '@temp/orama/worker-options.js'

import {
  decodeIndex,
  getIndexLanguage,
  preloadTokenizers,
} from '../shared/index.js'
import type { SearchIndex, WorkerMessageData } from '../shared/index.js'
import { getSearchResults, getSuggestions } from './utils/index.js'

const indexCache = createSearchIndexCache<SearchIndex>()

const decodeLocaleIndex = async (encoded: string): Promise<SearchIndex> => {
  // The official tokenizers are loaded lazily, so they have to be loaded
  // before the index is decoded
  await preloadTokenizers([getIndexLanguage(encoded)])

  return decodeIndex(encoded)
}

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
    decodeLocaleIndex,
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
