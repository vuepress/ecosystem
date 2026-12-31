import { useToggle } from '@vueuse/core'
import type { Ref } from 'vue'

/**
 * The active state of the search modal
 *
 * 搜索弹窗的激活状态
 */
export type ActiveState = [
  isActive: Ref<boolean>,
  toggleActive: (value?: boolean) => void,
]

let activeState: ActiveState | null = null

/**
 * Get the shared active state of the search modal
 *
 * The state is shared by every caller, so opening the modal from one component
 * is visible to all of them.
 *
 * 获取搜索弹窗的共享激活状态
 *
 * 该状态由所有调用方共享，因此从某个组件打开弹窗会对所有组件可见。
 *
 * @example
 *   import { useActiveState } from '@vuepress/search-helper/client'
 *
 *   const [isActive, toggleActive] = useActiveState()
 *   toggleActive(true)
 *
 * @returns The active state / 激活状态
 */
export const useActiveState = (): ActiveState => (activeState ??= useToggle())
