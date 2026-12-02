import type { ComputedRef, Ref } from 'vue'
import { computed, ref, watch } from 'vue'

import type { MatchedItem, SearchResult } from '../../shared/index.js'

export interface ResultNavigation {
  activatedResultIndex: Ref<number>
  activatedResultContentIndex: Ref<number>
  activatedResult: ComputedRef<SearchResult | null>
  activatedContent: ComputedRef<MatchedItem | null>
  activePreviousResult: () => void
  activeNextResult: () => void
  activeNextResultContent: () => void
  activePreviousResultContent: () => void
  resetResultNavigation: () => void
}

const clamp = (value: number, max: number): number =>
  Math.min(Math.max(value, 0), max)

export const useResultNavigation = (
  results: Ref<SearchResult[]>,
): ResultNavigation => {
  const activatedResultIndex = ref(0)
  const activatedResultContentIndex = ref(0)

  // The index may still point past the end before the watcher below is
  // flushed, so reading the active result must tolerate a missing item
  const activatedResult = computed<SearchResult | null>(
    () => results.value[activatedResultIndex.value] ?? null,
  )
  const activatedContent = computed<MatchedItem | null>(
    () =>
      activatedResult.value?.contents[activatedResultContentIndex.value] ??
      null,
  )

  const clampIndexes = (): void => {
    if (!results.value.length) {
      activatedResultIndex.value = 0
      activatedResultContentIndex.value = 0
      return
    }

    activatedResultIndex.value = clamp(
      activatedResultIndex.value,
      results.value.length - 1,
    )

    const contentsLength =
      results.value[activatedResultIndex.value].contents.length

    activatedResultContentIndex.value = contentsLength
      ? clamp(activatedResultContentIndex.value, contentsLength - 1)
      : 0
  }

  // Results may shrink or become empty after the index has moved, so the
  // indexes must be clamped whenever the list changes
  watch(results, clampIndexes)

  const activePreviousResult = (): void => {
    // A stale index may still be out of range before the watcher flushes, so
    // it must be clamped before the navigation step uses it
    clampIndexes()

    if (!results.value.length) return

    activatedResultIndex.value =
      activatedResultIndex.value > 0
        ? activatedResultIndex.value - 1
        : results.value.length - 1
    activatedResultContentIndex.value = Math.max(
      (activatedResult.value?.contents.length ?? 0) - 1,
      0,
    )
  }

  const activeNextResult = (): void => {
    clampIndexes()

    if (!results.value.length) return

    activatedResultIndex.value =
      activatedResultIndex.value < results.value.length - 1
        ? activatedResultIndex.value + 1
        : 0
    activatedResultContentIndex.value = 0
  }

  const activeNextResultContent = (): void => {
    clampIndexes()

    const contentsLength = activatedResult.value?.contents.length ?? 0

    if (!contentsLength) return

    if (activatedResultContentIndex.value < contentsLength - 1)
      activatedResultContentIndex.value += 1
    else activeNextResult()
  }

  const activePreviousResultContent = (): void => {
    clampIndexes()

    if (!activatedResult.value?.contents.length) return

    if (activatedResultContentIndex.value > 0)
      activatedResultContentIndex.value -= 1
    else activePreviousResult()
  }

  const resetResultNavigation = (): void => {
    activatedResultIndex.value = 0
    activatedResultContentIndex.value = 0
  }

  return {
    activatedResultIndex,
    activatedResultContentIndex,
    activatedResult,
    activatedContent,
    activePreviousResult,
    activeNextResult,
    activeNextResultContent,
    activePreviousResultContent,
    resetResultNavigation,
  }
}
