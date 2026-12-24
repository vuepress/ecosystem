import { addAll, createIndex } from 'slimsearch'
import { describe, expect, it } from 'vitest'

import {
  INDEX_FIELD_CONFIG,
  createIndexTokenizer,
} from '../src/shared/index.js'
import type { SearchIndex } from '../src/shared/index.js'
import { getSearchResults } from '../src/worker/utils/getSearchResults.js'

describe('search with the index tokenizer', () => {
  it('should search Turkish content containing `İ`', () => {
    const index: SearchIndex = createIndex({
      tokenize: createIndexTokenizer('tr-TR'),
      ...INDEX_FIELD_CONFIG,
    })

    addAll(index, [
      { id: '0', heading: 'İptal işlemi', text: ['İptal edildi'] },
    ])

    for (const query of ['İptal', 'iptal']) {
      const results = getSearchResults(query, index)

      expect(results).toHaveLength(1)
      expect(results[0].title).toBe('İptal işlemi')
      expect(results[0].contents).toContainEqual({
        type: 'title',
        id: 0,
        display: [{ text: 'İptal işlemi', highlights: [0, 5] }],
      })
    }
  })
})
