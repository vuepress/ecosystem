import { isLinkAbsolute } from '@vuepress/helper/client'
import { watchImmediate } from '@vueuse/core'
import type { MaybeRef, Ref } from 'vue'
import { isRef, onScopeDispose, toValue } from 'vue'
import { useSiteLocale, withBase } from 'vuepress/client'
import { Watermark } from 'watermark-js-plus'

import type { WatermarkOptions } from '../helpers/index.js'

/**
 * Setup watermark functionality
 *
 * 设置水印功能
 *
 * The watermark is re-created when the options or the enabled state change, and
 * destroyed when the effect scope is disposed.
 *
 * 当选项或启用状态变化时会重新创建水印，并在副作用作用域销毁时销毁水印。
 *
 * @example
 *   import { setupWatermark } from '@vuepress/plugin-watermark/client'
 *   import { ref } from 'vue'
 *
 *   const enabled = ref(true)
 *   setupWatermark({ content: 'VuePress' }, enabled)
 *
 * @param options - Watermark options / 水印选项
 * @param enabled - Whether watermark is enabled / 是否启用水印
 */
export const setupWatermark = (
  options: MaybeRef<WatermarkOptions>,
  enabled: Ref<boolean>,
): void => {
  if (__VUEPRESS_SSR__) return

  const siteLocale = useSiteLocale()

  const watermark = new Watermark()

  let disposed = false

  const updateWaterMark = async (): Promise<void> => {
    if (toValue(enabled)) {
      const watermarkOptions = {
        // set default text to site title
        content: siteLocale.value.title,
        // set font color to make it readable both lightmode and darkmode
        fontColor: '#76747f',
        // default alpha of blind mode is 0.005 while default mode is 0.165
        globalAlpha: toValue(options).mode === 'blind' ? 0.005 : 0.165,
        ...toValue(options),
      }

      // `isLinkAbsolute` excludes protocol-relative urls like `//cdn.example.com`,
      // which must not be prefixed with the site base
      if (watermarkOptions.image && isLinkAbsolute(watermarkOptions.image))
        watermarkOptions.image = withBase(watermarkOptions.image)

      // The layer is inserted only after the watermark image has been loaded,
      // so the watermark may have been disabled or the scope disposed while
      // the options were still being applied. In that case the layer that has
      // just been inserted must be removed again.
      await watermark.changeOptions(watermarkOptions)

      if (disposed || !toValue(enabled)) watermark.destroy()
    } else {
      watermark.destroy()
    }
  }

  watchImmediate(
    [
      enabled,
      isRef(options) ? options : null,
      // the default content falls back to the site title, which changes with
      // the locale of the current route
      (): string => siteLocale.value.title,
    ],
    updateWaterMark,
    { flush: 'post' },
  )

  onScopeDispose(() => {
    disposed = true
    watermark.destroy()
  })
}
