import { decodeData, entries, fromEntries } from '@vuepress/helper/shared'
import {
  createWorkerResponse,
  getOwnEntry,
} from '@vuepress/search-helper/shared'
import type { IndexObject } from 'slimsearch'
import { loadIndex } from 'slimsearch'

import {
  INDEX_FIELD_CONFIG,
  createIndexTokenizer,
  resolveLocaleLanguage,
} from '../shared/index.js'
import type {
  IndexItem,
  SearchIndexStore,
  WorkerMessageData,
} from '../shared/index.js'
import { getSearchResults, getSuggestions } from './utils/index.js'

declare const __SLIMSEARCH_INDEX__: string
declare const __SLIMSEARCH_SORT_STRATEGY__: 'max' | 'total'
declare const __SLIMSEARCH_LANGUAGES__: Record<string, string> | undefined

const languages = __SLIMSEARCH_LANGUAGES__ ?? {}

const searchIndex: SearchIndexStore = fromEntries(
  entries(JSON.parse(__SLIMSEARCH_INDEX__) as Record<string, string>).map(
    ([localePath, encoded]) => [
      localePath,
      loadIndex<string, IndexItem, IndexItem>(
        JSON.parse(decodeData(encoded)) as IndexObject<IndexItem>,
        {
          ...INDEX_FIELD_CONFIG,
          // The index was built with the tokenizer of the locale language, so
          // the same tokenizer has to be restored with it, otherwise a query
          // would be tokenized differently from the indexed content
          tokenize: createIndexTokenizer(
            resolveLocaleLanguage(languages, localePath),
          ),
        },
      ),
    ],
  ),
)

self.addEventListener(
  'message',
  ({ data }: MessageEvent<WorkerMessageData>) => {
    self.postMessage(
      createWorkerResponse(
        data,
        getOwnEntry(searchIndex, data.locale),
        { getSearchResults, getSuggestions },
        __SLIMSEARCH_SORT_STRATEGY__,
      ),
    )
  },
)
