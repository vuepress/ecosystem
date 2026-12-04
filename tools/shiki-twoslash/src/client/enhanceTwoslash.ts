import { isMobile } from '@vuepress/helper/client'
import FloatingVue, { recomputeAllPoppers } from 'floating-vue'
import { nextTick } from 'vue'
import type { App } from 'vue'

import 'floating-vue/dist/style.css'

// Class of the buttons that switch a code tab, see `VPCodeTabs` of
// `@vuepress/plugin-markdown-tab`
const CODE_TAB_BUTTON_CLASS = 'vp-code-tab-nav'

// Keys that activate or switch a code tab button
const CODE_TAB_KEYS = new Set([' ', 'ArrowLeft', 'ArrowRight', 'Enter'])

// Whether an element of the event path has the class
const pathHasClass = (event: Event, className: string): boolean =>
  event
    .composedPath()
    .some((element) => (element as HTMLElement)?.classList?.contains(className))

let recomputePoppersRegistered = false

/**
 * Register the listeners that recompute the poppers when a code tab changes
 *
 * A popper is positioned when it is opened, so it keeps a stale position when
 * the element it is attached to moves. Switching a code tab only toggles the
 * classes of the buttons and the panels, so it is not a resize and the poppers
 * have to be recomputed after Vue has patched the DOM.
 *
 * 注册在代码选项卡变化时重新计算弹窗位置的监听器
 *
 * 弹窗在打开时定位，因此当其依附的元素移动后会停留在旧位置。切换代码选项卡只会切换按钮与面板的类名，并不会触发尺寸变化，因此需要等 Vue 更新 DOM
 * 后再重新计算弹窗位置。
 */
const registerRecomputePoppers = (): void => {
  if (recomputePoppersRegistered) return

  // Switching a tab moves the poppers, so they are recomputed once Vue has
  // patched the DOM
  window.addEventListener(
    'click',
    (event) => {
      if (pathHasClass(event, CODE_TAB_BUTTON_CLASS))
        void nextTick(recomputeAllPoppers)
    },
    { passive: true },
  )

  // A code tab button prevents the default action of these keys, so it never
  // dispatches a click event when it is activated or switched with a keyboard
  window.addEventListener(
    'keydown',
    (event) => {
      if (
        CODE_TAB_KEYS.has(event.key) &&
        pathHasClass(event, CODE_TAB_BUTTON_CLASS)
      )
        void nextTick(recomputeAllPoppers)
    },
    { passive: true },
  )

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
