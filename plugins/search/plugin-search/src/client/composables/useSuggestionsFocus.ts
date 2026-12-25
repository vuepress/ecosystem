import type { Ref } from 'vue'
import { ref, watch } from 'vue'

/**
 * Control the focused suggestion of the search box
 *
 * The focus is reset to the first suggestion whenever the suggestion list
 * changes, so that the index never points to a removed suggestion.
 *
 * 控制搜索框中获得焦点的建议项
 *
 * 当建议列表发生变化时，焦点会重置到第一个建议项，因此索引永远不会指向已被移除的建议项。
 *
 * @example
 *   import { useSuggestionsFocus } from '@vuepress/plugin-search/client'
 *   import { ref, computed } from 'vue'
 *
 *   const suggestions = ref([])
 *   const { focusIndex, focusNext, focusPrev } =
 *     useSuggestionsFocus(suggestions)
 *
 * @param suggestions - Reference of the suggestion list / 建议列表的引用
 * @returns Focused index and the functions to move the focus / 获得焦点的索引以及移动焦点的函数
 */
export const useSuggestionsFocus = (
  suggestions: Ref<unknown[]>,
): {
  focusIndex: Ref<number>
  focusNext: () => void
  focusPrev: () => void
} => {
  const focusIndex = ref(0)
  const focusNext = (): void => {
    if (focusIndex.value < suggestions.value.length - 1) focusIndex.value += 1
    else focusIndex.value = 0
  }
  const focusPrev = (): void => {
    if (focusIndex.value > 0) focusIndex.value -= 1
    else focusIndex.value = suggestions.value.length - 1
  }

  // reset the focus when the suggestion list changes, otherwise the index may
  // point to a suggestion that no longer exists
  watch(suggestions, () => {
    focusIndex.value = 0
  })

  return {
    focusIndex,
    focusNext,
    focusPrev,
  }
}
