import { isMobile } from '@vuepress/helper/client'
import { useSupported } from '@vueuse/core'
import type { ComputedRef } from 'vue'
import { computed } from 'vue'

/**
 * Check whether the current device is a mobile device
 *
 * 判断当前设备是否为移动设备
 *
 * @example
 *   import { useMobile } from '@vuepress/search-helper/client'
 *
 *   const isMobile = useMobile()
 *
 * @returns Whether the device is mobile / 是否为移动设备
 */
export const useMobile = (): ComputedRef<boolean> => {
  const supportUserAgent = useSupported(
    () => typeof window !== 'undefined' && 'userAgent' in window.navigator,
  )

  return computed(() => supportUserAgent.value && isMobile())
}
