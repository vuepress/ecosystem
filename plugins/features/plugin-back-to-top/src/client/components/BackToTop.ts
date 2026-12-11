import type { ExactLocaleConfig } from '@vuepress/helper/client'
import { useLocale } from '@vuepress/helper/client'
import { useElementSize, useWindowScroll, useWindowSize } from '@vueuse/core'
import {
  Transition,
  computed,
  defineComponent,
  h,
  onMounted,
  shallowRef,
} from 'vue'
import type { VNode } from 'vue'
import { useFrontmatter } from 'vuepress/client'

import type { BackToTopPluginLocaleData } from '../../shared/index.js'

import '@vuepress/helper/transition/fade-in.css'
import '../styles/back-to-top.scss'

declare const __BACK_TO_TOP_LOCALES__: ExactLocaleConfig<BackToTopPluginLocaleData>
declare const __BACK_TO_TOP_PROGRESS__: boolean
declare const __BACK_TO_TOP_THRESHOLD__: number

/**
 * Back to top component
 *
 * 返回顶部组件
 *
 * Render a button that scrolls back to the top of the page, with an optional
 * scroll progress ring, and hide it until the page is scrolled past the
 * threshold.
 *
 * 渲染返回页面顶部的按钮，可选显示滚动进度环，并在页面滚动超过阈值前隐藏。
 */
export const BackToTop = defineComponent({
  name: 'BackToTop',

  setup() {
    const frontmatter = useFrontmatter<{ backToTop?: boolean }>()
    const locale = useLocale(__BACK_TO_TOP_LOCALES__)
    const body = shallowRef<HTMLElement>()
    const { height: bodyHeight } = useElementSize(body)
    const { height: windowHeight } = useWindowSize()

    /** Scroll distance */
    const { y } = useWindowScroll()

    /** Whether to display button */
    const show = computed(
      () =>
        (frontmatter.value.backToTop ?? true) &&
        y.value > __BACK_TO_TOP_THRESHOLD__,
    )

    const progress = computed(() => {
      const total = bodyHeight.value - windowHeight.value

      // guard against an unmeasurable body, which would produce `NaN` progress,
      // and clamp the value, since overscroll (e.g. elastic scrolling) and
      // stale measurements can push it outside of the 0-100 range
      return total > 0 ? Math.max(0, Math.min((y.value / total) * 100, 100)) : 0
    })

    onMounted(() => {
      body.value = document.body
    })

    return (): VNode =>
      h(Transition, { name: 'fade-in' }, () =>
        show.value
          ? h(
              'button',
              {
                'type': 'button',
                'class': 'vp-back-to-top-button',
                'aria-label': locale.value.backToTop,
                'onClick': () => {
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                },
              },
              [
                __BACK_TO_TOP_PROGRESS__
                  ? h(
                      'span',
                      {
                        'class': 'vp-scroll-progress',
                        'role': 'progressbar',
                        'aria-valuenow': progress.value,
                      },
                      h(
                        'svg',
                        { 'aria-hidden': 'true' },
                        h('circle', {
                          'cx': '26',
                          'cy': '26',
                          'r': '24',
                          'fill': 'none',
                          'stroke': 'currentColor',
                          'stroke-width': '4',
                          'stroke-dasharray': `${
                            Math.PI * progress.value * 0.48
                          } ${Math.PI * (100 - progress.value) * 0.48}`,
                        }),
                      ),
                    )
                  : null,
                h('div', { class: 'vp-back-to-top-icon' }),
              ],
            )
          : null,
      )
  },
})
