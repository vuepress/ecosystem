import type { Ref } from 'vue'
import { ref } from 'vue'

import { NOTICE_OPTIONS } from '@internal/noticeOptions'

import type { NoticeAttrOptions } from '../../shared/index.js'

declare const __VUE_HMR_RUNTIME__: Record<string, unknown>

/**
 * Ref of the notice options
 *
 * 通知选项的引用
 */
export type NoticeOptionsRef = Ref<NoticeAttrOptions[]>

/**
 * Notice options of the client app
 *
 * 客户端应用的通知选项
 */
export const noticeOptions: NoticeOptionsRef = ref(
  NOTICE_OPTIONS,
) as NoticeOptionsRef

/**
 * Use notice options
 *
 * 使用通知选项
 *
 * @example
 *   import { useNoticeOptions } from '@vuepress/plugin-notice/client'
 *
 *   const options = useNoticeOptions()
 *
 * @returns Notice options ref / 通知选项引用
 */
export const useNoticeOptions = (): NoticeOptionsRef => noticeOptions

if (__VUEPRESS_DEV__ && (import.meta.webpackHot || import.meta.hot)) {
  __VUE_HMR_RUNTIME__.updateNoticeOptions = (
    data: NoticeAttrOptions[],
  ): void => {
    noticeOptions.value = data
  }
}
