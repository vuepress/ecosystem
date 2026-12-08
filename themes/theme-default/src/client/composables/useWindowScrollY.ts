import { createSharedComposable, useWindowScroll } from '@vueuse/core'
import type { Ref } from 'vue'

// the shared composable is created lazily by the first consumer and disposed
// with the last one, so the local nav and the nav bar share a single window
// scroll listener instead of each registering their own
const useSharedWindowScroll = createSharedComposable(() => useWindowScroll())

/**
 * Get the vertical scroll offset of the window
 *
 * The window scroll listener is shared by every consumer of this composable.
 *
 * 获取窗口的垂直滚动距离
 *
 * 该 composable 的所有消费者共享同一个 window scroll 监听器。
 *
 * @returns The vertical scroll offset of the window / 窗口的垂直滚动距离
 */
export const useWindowScrollY = (): Readonly<Ref<number>> =>
  useSharedWindowScroll().y
