import { describe, expect, it } from 'vitest'
import { nextTick, ref } from 'vue'

import { useHistoryNavigation } from '../src/client/composables/useHistoryNavigation.js'
import type { ResultHistoryItem } from '../src/client/composables/useResultHistory.js'

interface CreateNavigationOptions {
  enableQueryHistory?: boolean
  enableResultHistory?: boolean
  queryCount?: number
  resultCount?: number
}

const createResultHistory = (count: number): ResultHistoryItem[] =>
  Array.from({ length: count }, (_, index) => ({
    link: `/result-${index}`,
    display: [],
  }))

const createNavigation = ({
  enableQueryHistory = true,
  enableResultHistory = true,
  queryCount = 0,
  resultCount = 0,
}: CreateNavigationOptions): {
  navigation: ReturnType<typeof useHistoryNavigation>
  queryHistories: ReturnType<typeof ref<string[]>>
  resultHistories: ReturnType<typeof ref<ResultHistoryItem[]>>
} => {
  const queryHistories = ref<string[]>(
    Array.from({ length: queryCount }, (_, index) => `query-${index}`),
  )
  const resultHistories = ref<ResultHistoryItem[]>(
    createResultHistory(resultCount),
  )

  return {
    navigation: useHistoryNavigation({
      enableQueryHistory,
      enableResultHistory,
      queryHistories,
      resultHistories,
    }),
    queryHistories,
    resultHistories,
  }
}

describe(useHistoryNavigation, () => {
  it('should not report a history when both lists are empty', () => {
    const {
      navigation: { hasHistory },
    } = createNavigation({})

    expect(hasHistory.value).toBe(false)
  })

  it('should ignore the entries of a disabled history', () => {
    const {
      navigation: { hasHistory },
    } = createNavigation({
      enableResultHistory: false,
      queryCount: 1,
      resultCount: 3,
    })

    expect(hasHistory.value).toBe(true)

    // the query history has no entry, so the disabled result history must not
    // be reported as a navigable history either
    const {
      navigation: { hasHistory: hasOnlyDisabledHistory },
    } = createNavigation({
      enableResultHistory: false,
      queryCount: 0,
      resultCount: 3,
    })

    expect(hasOnlyDisabledHistory.value).toBe(false)

    const {
      navigation: { hasHistory: hasDisabledHistory },
    } = createNavigation({
      enableQueryHistory: false,
      enableResultHistory: false,
      queryCount: 1,
      resultCount: 3,
    })

    expect(hasDisabledHistory.value).toBe(false)
  })

  it('should stay on the first entry when both lists are empty', () => {
    const {
      navigation: {
        activatedHistoryStatus,
        activeNextHistory,
        activePreviousHistory,
      },
    } = createNavigation({})

    activePreviousHistory()

    // an empty history must never be activated by the keyboard
    expect(activatedHistoryStatus).toStrictEqual({ isQuery: true, index: 0 })

    activeNextHistory()

    expect(activatedHistoryStatus).toStrictEqual({ isQuery: true, index: 0 })
  })

  it('should wrap inside the query history when the result history is empty', () => {
    const {
      navigation: {
        activatedHistoryStatus,
        activeNextHistory,
        activePreviousHistory,
      },
    } = createNavigation({ queryCount: 2 })

    activeNextHistory()

    expect(activatedHistoryStatus).toStrictEqual({ isQuery: true, index: 1 })

    // the empty result history is skipped, the query history wraps instead
    activeNextHistory()

    expect(activatedHistoryStatus).toStrictEqual({ isQuery: true, index: 0 })

    activePreviousHistory()

    expect(activatedHistoryStatus).toStrictEqual({ isQuery: true, index: 1 })
  })

  it('should wrap inside the result history when the query history is empty', () => {
    const {
      navigation: {
        activatedHistoryStatus,
        activeNextHistory,
        activePreviousHistory,
      },
    } = createNavigation({ resultCount: 3 })

    // the first entry of the rendered history is activated
    expect(activatedHistoryStatus).toStrictEqual({ isQuery: false, index: 0 })

    activeNextHistory()

    expect(activatedHistoryStatus).toStrictEqual({ isQuery: false, index: 1 })

    activeNextHistory()
    activeNextHistory()

    expect(activatedHistoryStatus).toStrictEqual({ isQuery: false, index: 0 })

    activePreviousHistory()

    expect(activatedHistoryStatus).toStrictEqual({ isQuery: false, index: 2 })
  })

  it('should move between the two lists when both are rendered', () => {
    const {
      navigation: {
        activatedHistoryStatus,
        activeNextHistory,
        activePreviousHistory,
      },
    } = createNavigation({ queryCount: 1, resultCount: 2 })

    expect(activatedHistoryStatus).toStrictEqual({ isQuery: true, index: 0 })

    activeNextHistory()

    expect(activatedHistoryStatus).toStrictEqual({ isQuery: false, index: 0 })

    activeNextHistory()

    expect(activatedHistoryStatus).toStrictEqual({ isQuery: false, index: 1 })

    activeNextHistory()

    expect(activatedHistoryStatus).toStrictEqual({ isQuery: true, index: 0 })

    activePreviousHistory()

    expect(activatedHistoryStatus).toStrictEqual({ isQuery: false, index: 1 })
  })

  it('should fall back to the query history when the result history is emptied', async () => {
    const { navigation, resultHistories } = createNavigation({
      queryCount: 1,
      resultCount: 1,
    })

    navigation.activeNextHistory()

    expect(navigation.activatedHistoryStatus).toStrictEqual({
      isQuery: false,
      index: 0,
    })

    resultHistories.value = []
    await nextTick()

    expect(navigation.activatedHistoryStatus).toStrictEqual({
      isQuery: true,
      index: 0,
    })

    expect(navigation.hasHistory.value).toBe(true)
  })

  it('should repair the activation when every history is emptied', async () => {
    const { navigation, queryHistories, resultHistories } = createNavigation({
      queryCount: 1,
      resultCount: 1,
    })

    navigation.activeNextHistory()

    expect(navigation.activatedHistoryStatus).toStrictEqual({
      isQuery: false,
      index: 0,
    })

    queryHistories.value = []
    resultHistories.value = []
    await nextTick()

    expect(navigation.hasHistory.value).toBe(false)

    expect(navigation.activatedHistoryStatus).toStrictEqual({
      isQuery: true,
      index: 0,
    })

    // navigating an emptied history is a no-op
    navigation.activeNextHistory()

    expect(navigation.activatedHistoryStatus).toStrictEqual({
      isQuery: true,
      index: 0,
    })
  })

  it('should clamp a stale index before navigating', () => {
    const { navigation, queryHistories } = createNavigation({ queryCount: 3 })

    navigation.activeNextHistory()
    navigation.activeNextHistory()

    expect(navigation.activatedHistoryStatus).toStrictEqual({
      isQuery: true,
      index: 2,
    })

    // the watcher has not clamped the index yet
    queryHistories.value = ['query-0']

    navigation.activePreviousHistory()

    expect(navigation.activatedHistoryStatus).toStrictEqual({
      isQuery: true,
      index: 0,
    })

    navigation.activeNextHistory()

    expect(navigation.activatedHistoryStatus).toStrictEqual({
      isQuery: true,
      index: 0,
    })
  })

  it('should not activate a disabled history while navigating', () => {
    const {
      navigation: { activatedHistoryStatus, activeNextHistory },
    } = createNavigation({
      enableResultHistory: false,
      queryCount: 2,
      resultCount: 3,
    })

    activeNextHistory()

    expect(activatedHistoryStatus).toStrictEqual({ isQuery: true, index: 1 })

    // the disabled result history is not rendered, so the query history wraps
    activeNextHistory()

    expect(activatedHistoryStatus).toStrictEqual({ isQuery: true, index: 0 })
  })

  it('should clamp the activation when the lists changed before the watcher ran', () => {
    const { navigation, queryHistories } = createNavigation({ queryCount: 3 })

    navigation.activeNextHistory()
    navigation.activeNextHistory()

    expect(navigation.activatedHistoryStatus).toStrictEqual({
      isQuery: true,
      index: 2,
    })

    // the watcher has not clamped the index yet
    queryHistories.value = ['query-0']

    navigation.syncActivatedHistory()

    expect(navigation.activatedHistoryStatus).toStrictEqual({
      isQuery: true,
      index: 0,
    })
  })
})
