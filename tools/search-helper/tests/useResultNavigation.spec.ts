import { describe, expect, it } from 'vitest'
import { nextTick, ref } from 'vue'

import { useResultNavigation } from '../src/client/composables/useResultNavigation.js'
import type { SearchResult } from '../src/shared/index.js'

const createResult = (title: string, contentCount: number): SearchResult => ({
  title,
  contents: Array.from({ length: contentCount }, (_, index) => ({
    type: 'title',
    id: index,
    display: [],
  })),
})

describe(useResultNavigation, () => {
  it('should cycle through the contents of the active result', () => {
    const results = ref<SearchResult[]>([
      createResult('a', 2),
      createResult('b', 3),
      createResult('c', 1),
    ])
    const {
      activatedResult,
      activatedResultIndex,
      activatedResultContentIndex,
      activeNextResultContent,
      activePreviousResultContent,
    } = useResultNavigation(results)

    expect(activatedResult.value?.title).toBe('a')
    expect(activatedResultContentIndex.value).toBe(0)

    activeNextResultContent()

    expect(activatedResultContentIndex.value).toBe(1)

    // the content wraps to the next result at the end
    activeNextResultContent()

    expect(activatedResultIndex.value).toBe(1)
    expect(activatedResultContentIndex.value).toBe(0)

    activePreviousResultContent()

    expect(activatedResultIndex.value).toBe(0)
    expect(activatedResultContentIndex.value).toBe(1)
  })

  it('should cycle through the results', () => {
    const results = ref<SearchResult[]>([
      createResult('a', 2),
      createResult('b', 3),
      createResult('c', 1),
    ])
    const {
      activatedResultIndex,
      activatedResultContentIndex,
      activeNextResult,
      activePreviousResult,
    } = useResultNavigation(results)

    activeNextResult()
    activeNextResult()

    expect(activatedResultIndex.value).toBe(2)

    // the last result is skipped when going backwards
    activePreviousResult()

    expect(activatedResultIndex.value).toBe(1)
    expect(activatedResultContentIndex.value).toBe(2)

    // the last result wraps to the first one
    activeNextResult()
    activeNextResult()

    expect(activatedResultIndex.value).toBe(0)
    expect(activatedResultContentIndex.value).toBe(0)
  })

  it('should clamp the indexes when the results shrink', async () => {
    const results = ref<SearchResult[]>([
      createResult('a', 2),
      createResult('b', 2),
      createResult('c', 2),
    ])
    const {
      activatedResult,
      activatedContent,
      activatedResultIndex,
      activatedResultContentIndex,
      activeNextResult,
      activePreviousResultContent,
    } = useResultNavigation(results)

    activeNextResult()
    activeNextResult()

    expect(activatedResultIndex.value).toBe(2)

    // move to a non-zero content index of the previous result
    activePreviousResultContent()

    expect(activatedResultIndex.value).toBe(1)
    expect(activatedResultContentIndex.value).toBe(1)

    results.value = [createResult('a', 1)]
    await nextTick()

    expect(activatedResultIndex.value).toBe(0)
    expect(activatedResultContentIndex.value).toBe(0)
    expect(activatedResult.value?.title).toBe('a')
    expect(activatedContent.value?.id).toBe(0)

    expect(() => {
      activePreviousResultContent()
    }).not.toThrow()
  })

  it('should clamp a content index that is larger than the contents', async () => {
    const results = ref<SearchResult[]>([
      createResult('a', 3),
      createResult('b', 1),
    ])
    const {
      activatedResultContentIndex,
      activeNextResult,
      activeNextResultContent,
    } = useResultNavigation(results)

    activeNextResultContent()
    activeNextResultContent()

    expect(activatedResultContentIndex.value).toBe(2)

    activeNextResult()
    results.value = [createResult('a', 1), createResult('b', 1)]
    await nextTick()

    expect(activatedResultContentIndex.value).toBe(0)
  })

  it('should not throw when the results become empty', async () => {
    const results = ref<SearchResult[]>([
      createResult('a', 2),
      createResult('b', 2),
      createResult('c', 2),
    ])
    const {
      activatedResult,
      activatedContent,
      activatedResultIndex,
      activatedResultContentIndex,
      activeNextResult,
      activePreviousResult,
      activeNextResultContent,
      activePreviousResultContent,
    } = useResultNavigation(results)

    activeNextResult()
    activeNextResult()

    expect(activatedResultIndex.value).toBe(2)

    results.value = []
    await nextTick()

    expect(activatedResultIndex.value).toBe(0)
    expect(activatedResultContentIndex.value).toBe(0)
    expect(activatedResult.value).toBeNull()
    expect(activatedContent.value).toBeNull()

    // keyboard navigation on an empty list is a no-op
    expect(() => {
      activePreviousResult()
      activeNextResult()
      activeNextResultContent()
      activePreviousResultContent()
    }).not.toThrow()
    expect(activatedResultIndex.value).toBe(0)
    expect(activatedResultContentIndex.value).toBe(0)
  })

  it('should tolerate reading the active result before the watcher is flushed', () => {
    const results = ref<SearchResult[]>([
      createResult('a', 1),
      createResult('b', 1),
      createResult('c', 1),
    ])
    const {
      activatedResult,
      activatedContent,
      activeNextResult,
      activeNextResultContent,
    } = useResultNavigation(results)

    activeNextResult()
    activeNextResult()

    expect(activatedResult.value?.title).toBe('c')

    // the indexes are not clamped yet, because the watcher has not run
    results.value = []

    expect(activatedResult.value).toBeNull()
    expect(activatedContent.value).toBeNull()
    expect(() => {
      activeNextResultContent()
    }).not.toThrow()
  })

  it('should clamp a stale index before navigating results', () => {
    const results = ref<SearchResult[]>([
      createResult('a', 2),
      createResult('b', 2),
      createResult('c', 2),
    ])
    const {
      activatedResultIndex,
      activatedResultContentIndex,
      activeNextResult,
      activePreviousResult,
    } = useResultNavigation(results)

    activeNextResult()
    activeNextResult()

    expect(activatedResultIndex.value).toBe(2)

    // the watcher has not clamped the index yet
    results.value = [createResult('a', 2)]

    activePreviousResult()

    expect(activatedResultIndex.value).toBe(0)
    expect(activatedResultContentIndex.value).toBe(1)
  })

  it('should clamp a stale index before navigating contents', () => {
    const results = ref<SearchResult[]>([
      createResult('a', 2),
      createResult('b', 2),
      createResult('c', 2),
    ])
    const {
      activatedResultIndex,
      activatedResultContentIndex,
      activeNextResult,
      activeNextResultContent,
    } = useResultNavigation(results)

    activeNextResult()
    activeNextResult()

    expect(activatedResultIndex.value).toBe(2)

    // the watcher has not clamped the index yet
    results.value = [createResult('a', 2)]

    activeNextResultContent()

    expect(activatedResultIndex.value).toBe(0)
    expect(activatedResultContentIndex.value).toBe(1)
  })
})
