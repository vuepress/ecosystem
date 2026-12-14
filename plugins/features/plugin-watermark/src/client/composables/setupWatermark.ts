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
  // Id of the newest update request. `changeOptions` replaces the canvas and the
  // options synchronously, but skips `create()` when another creation is
  // running, so a run that resumes after a newer request would insert a layer
  // that was built from the newer canvas before it has been drawn. Only the
  // request that is still the newest one may therefore leave a layer in place.
  let requestId = 0
  // Whether a run is already applying the options. A request that arrives in
  // the meantime only claims a new id, and the running update replays the newest
  // options before it stops, so the calls never overlap.
  let updating = false

  const createWatermarkOptions = (): WatermarkOptions => {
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

    return watermarkOptions
  }

  const applyWaterMark = async (): Promise<void> => {
    try {
      for (;;) {
        // claim the request before the options are read, so that a request that
        // arrives while `changeOptions` is loading the image is noticed below
        const id = requestId

        try {
          // oxlint-disable-next-line eslint/no-await-in-loop -- updates are serialized on purpose
          await watermark.changeOptions(createWatermarkOptions())
        } catch (err) {
          // The watermark image of this request could not be loaded. When a
          // newer request arrived meanwhile, the layer that was just removed by
          // the library must be restored with the newest options; a run that is
          // still the newest one surfaces the error so the watcher reports it.
          if (id === requestId) {
            watermark.destroy()

            throw err
          }

          if (!disposed && toValue(enabled)) continue

          watermark.destroy()

          return
        }

        if (id === requestId) {
          // The layer is inserted only after the watermark image has been
          // loaded, so the watermark may have been disabled or the scope
          // disposed while the options were still being applied. In that case
          // the layer that has just been inserted must be removed again, and
          // this run is the one that inserted it.
          if (disposed || !toValue(enabled)) watermark.destroy()

          return
        }

        // A newer request arrived while the image was loading, so this run is
        // outdated. The newest request owns the instance: when the watermark is
        // still wanted, its options replace the layer that has just been
        // inserted. Otherwise the newest request is a disable (or a dispose)
        // that has already removed the layer, and no newer run can have inserted
        // another one while this one is running, so removing it here only drops
        // the layer that this stale run has just inserted.
        if (!disposed && toValue(enabled)) continue

        watermark.destroy()

        return
      }
    } finally {
      updating = false
    }
  }

  // Returning the pending update lets Vue attach its error handler to it, the
  // same way it does for an async watcher callback
  const updateWaterMark = (): Promise<void> | void => {
    requestId += 1

    if (!toValue(enabled)) {
      // Disabling takes effect immediately, even while `changeOptions` is still
      // loading the watermark image. This request is the newest one, so it is
      // the one that is allowed to remove the layer.
      watermark.destroy()

      return
    }

    // a run is already applying the options, it picks up this request when it
    // finishes instead of overlapping it
    if (updating) return

    updating = true

    return applyWaterMark()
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
    // invalidate a run that is still waiting for its image, so that it does not
    // apply its stale options after the scope is gone
    requestId += 1
    watermark.destroy()
  })
}
