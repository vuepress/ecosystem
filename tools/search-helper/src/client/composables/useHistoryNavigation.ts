import type { ComputedRef, Ref } from 'vue'
import { computed, reactive, watch } from 'vue'

import type { ResultHistoryItem } from './useResultHistory.js'

export interface HistoryNavigationStatus {
  isQuery: boolean
  index: number
}

export interface HistoryNavigationOptions {
  enableQueryHistory: boolean
  enableResultHistory: boolean
  queryHistories: Ref<string[]>
  resultHistories: Ref<ResultHistoryItem[]>
}

export interface HistoryNavigation {
  activatedHistoryStatus: HistoryNavigationStatus
  hasHistory: ComputedRef<boolean>
  activePreviousHistory: () => void
  activeNextHistory: () => void
  syncActivatedHistory: () => void
}

const clamp = (value: number, max: number): number =>
  Math.min(Math.max(value, 0), max)

export const useHistoryNavigation = ({
  enableQueryHistory,
  enableResultHistory,
  queryHistories,
  resultHistories,
}: HistoryNavigationOptions): HistoryNavigation => {
  // A disabled history keeps its stored entries, but the entries are not
  // rendered, so they must not be reachable by the keyboard
  const queryHistoryCount = computed(() =>
    enableQueryHistory ? queryHistories.value.length : 0,
  )
  const resultHistoryCount = computed(() =>
    enableResultHistory ? resultHistories.value.length : 0,
  )

  const hasHistory = computed(
    () => queryHistoryCount.value > 0 || resultHistoryCount.value > 0,
  )

  const activatedHistoryStatus = reactive<HistoryNavigationStatus>({
    isQuery: true,
    index: 0,
  })

  const getHistoryCount = (isQuery: boolean): number =>
    isQuery ? queryHistoryCount.value : resultHistoryCount.value

  // Either list may become empty while the other one is still rendered, so the
  // activated status must be repaired whenever the counts change
  const syncActivatedHistory = (): void => {
    if (!hasHistory.value) {
      activatedHistoryStatus.isQuery = true
      activatedHistoryStatus.index = 0
      return
    }

    if (!getHistoryCount(activatedHistoryStatus.isQuery))
      activatedHistoryStatus.isQuery = !activatedHistoryStatus.isQuery

    activatedHistoryStatus.index = clamp(
      activatedHistoryStatus.index,
      getHistoryCount(activatedHistoryStatus.isQuery) - 1,
    )
  }

  watch([queryHistoryCount, resultHistoryCount], syncActivatedHistory, {
    immediate: true,
  })

  const activePreviousHistory = (): void => {
    // The lists may have changed before the watcher is flushed, so the status
    // must be repaired before the navigation step uses it
    syncActivatedHistory()

    if (!hasHistory.value) return

    const { isQuery, index } = activatedHistoryStatus

    if (index > 0) {
      activatedHistoryStatus.index = index - 1
      return
    }

    const previousIsQuery = !isQuery
    const previousCount = getHistoryCount(previousIsQuery)

    if (previousCount > 0) {
      activatedHistoryStatus.isQuery = previousIsQuery
      activatedHistoryStatus.index = previousCount - 1
    } else {
      // the other list is empty, so the current one wraps instead of
      // activating a list that renders nothing
      activatedHistoryStatus.index = getHistoryCount(isQuery) - 1
    }
  }

  const activeNextHistory = (): void => {
    syncActivatedHistory()

    if (!hasHistory.value) return

    const { isQuery, index } = activatedHistoryStatus

    if (index < getHistoryCount(isQuery) - 1) {
      activatedHistoryStatus.index = index + 1
      return
    }

    const nextIsQuery = !isQuery

    if (getHistoryCount(nextIsQuery) > 0)
      activatedHistoryStatus.isQuery = nextIsQuery

    activatedHistoryStatus.index = 0
  }

  return {
    activatedHistoryStatus,
    hasHistory,
    activePreviousHistory,
    activeNextHistory,
    syncActivatedHistory,
  }
}
