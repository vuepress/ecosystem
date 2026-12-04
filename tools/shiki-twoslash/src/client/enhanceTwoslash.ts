import { isMobile } from '@vuepress/helper/client'
import FloatingVue, { recomputeAllPoppers } from 'floating-vue'
import type { App } from 'vue'

import 'floating-vue/dist/style.css'

// Event dispatched by `VPCodeTabs` of `@vuepress/plugin-markdown-tab` once a code
// tab is switched and its panel is rendered
const CODE_TAB_ACTIVATE_EVENT = 'vuepress:codeTabActivate'

let recomputePoppersRegistered = false

/**
 * Register the listener that recomputes the poppers when a code tab changes
 *
 * A popper is positioned when it is opened, so it keeps a stale position when
 * the panel it is attached to is replaced. Switching a code tab only toggles
 * the classes of the buttons and the panels, which is neither a resize nor a
 * scroll, so the poppers have to be recomputed. The event is dispatched after
 * the new panel is rendered, so the positions are measured against the updated
 * DOM.
 *
 * 注册在代码选项卡变化时重新计算弹窗位置的监听器
 *
 * 弹窗在打开时定位，因此当其依附的面板被替换后会停留在旧位置。切换代码选项卡只会切换按钮与面板的类名，既不是尺寸变化也不是滚动，因此需要重新计算弹窗位置。事件在新面板渲染后才会派发，所以测量的是更新后的
 * DOM。
 */
const registerRecomputePoppers = (): void => {
  if (recomputePoppersRegistered) return

  window.addEventListener(CODE_TAB_ACTIVATE_EVENT, recomputeAllPoppers)

  recomputePoppersRegistered = true
}

/**
 * Enhance Vue app with twoslash support using FloatingVue
 *
 * 使用 FloatingVue 为 Vue 应用增强 twoslash 支持
 *
 * @example
 *   import { enhanceTwoslash } from '@vuepress/shiki-twoslash/client'
 *
 *   export default {
 *     enhance({ app }) {
 *       enhanceTwoslash(app)
 *     },
 *   }
 *
 * @param app - Vue app instance / Vue 应用实例
 */
export const enhanceTwoslash = (app: App): void => {
  const isMobileDevice = !__VUEPRESS_SSR__ && isMobile()

  if (!__VUEPRESS_SSR__) registerRecomputePoppers()

  app.use(FloatingVue, {
    themes: {
      'twoslash': {
        $extend: 'dropdown',
        triggers: isMobileDevice ? ['touch'] : ['hover', 'touch'],
        popperTriggers: isMobileDevice ? ['touch'] : ['hover', 'touch'],
        placement: 'bottom-start',
        overflowPadding: 10,
        delay: 0,
        handleResize: false,
        autoHide: true,
        instantMove: true,
        flip: false,
        arrowPadding: 8,
        autoBoundaryMaxSize: true,
      },
      'twoslash-query': {
        $extend: 'twoslash',
        triggers: ['click'],
        popperTriggers: ['click'],
        autoHide: false,
      },
      'twoslash-completion': {
        $extend: 'twoslash-query',
        triggers: ['click'],
        popperTriggers: ['click'],
        autoHide: false,
        distance: 0,
        arrowOverflow: true,
      },
    },
  })
}
