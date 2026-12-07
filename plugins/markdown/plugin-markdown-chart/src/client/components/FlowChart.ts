import { LoadingIcon, decodeData } from '@vuepress/helper/client'
import { useDebounceFn, useEventListener } from '@vueuse/core'
import type { Chart } from 'flowchart.ts'
import type { PropType, VNode } from 'vue'
import {
  defineComponent,
  h,
  nextTick,
  onMounted,
  onUnmounted,
  ref,
  toRefs,
  useId,
  watch,
} from 'vue'
import { onContentUpdated } from 'vuepress/client'

import { flowchartPresets } from '../utils/index.js'

import '../styles/flowchart.scss'

const getScale = (width: number): number =>
  width < 419 ? 0.8 : width > 1280 ? 1 : 0.9

export default defineComponent({
  name: 'FlowChart',

  props: {
    /**
     * Flowchart code content
     *
     * 流程图代码内容
     */
    code: { type: String, required: true },

    /**
     * Flowchart preset
     *
     * 流程图预设
     */
    preset: {
      type: String as PropType<'ant' | 'pie' | 'vue'>,
      default: 'vue',
    },
  },

  setup(props) {
    const id = useId()
    const { code, preset } = toRefs(props)

    const loaded = ref(false)
    const scale = ref(1)

    let flowchart: Chart | null = null

    let isUnmounted = false
    let latestRenderId = 0

    useEventListener(
      'resize',
      useDebounceFn(() => {
        if (flowchart) {
          const newScale = getScale(window.innerWidth)

          if (scale.value !== newScale) {
            scale.value = newScale

            flowchart.draw(id, {
              ...flowchartPresets[props.preset],
              scale: newScale,
            })
          }
        }
      }, 100),
    )

    const destroyFlowChart = (): void => {
      // Invalidate the in-flight renders: the chart instance they parsed no
      // longer exists, so they must not draw afterwards.
      latestRenderId += 1
      flowchart?.clean()
      flowchart = null
    }

    const renderFlowChart = async (): Promise<void> => {
      if (__VUEPRESS_SSR__) return

      latestRenderId += 1
      const renderId = latestRenderId

      const { parse } = await import(
        /* webpackChunkName: "flowchart" */ 'flowchart.ts'
      )

      // The component may have been unmounted, or a newer render may have been
      // requested, while the module was loading.
      if (isUnmounted || renderId !== latestRenderId) return

      flowchart = parse(decodeData(code.value))

      // Update scale
      scale.value = getScale(window.innerWidth)

      loaded.value = true

      // The svg size is calculated from the bounding boxes of the text,
      // so the container must be visible before drawing.
      await nextTick()

      // The component may have been unmounted, or a newer render may have been
      // requested, while waiting for the container.
      if (isUnmounted || renderId !== latestRenderId) return

      // Draw svg to #id
      flowchart.draw(id, {
        ...flowchartPresets[props.preset],
        scale: scale.value,
      })
    }

    onContentUpdated(async (reason) => {
      if (reason === 'mounted') await renderFlowChart()
    })

    onMounted(() => {
      if (!__VUEPRESS_DEV__) return

      watch(
        [code, preset],
        async () => {
          destroyFlowChart()
          await nextTick()
          await renderFlowChart()
        },
        { flush: 'post' },
      )
    })

    onUnmounted(() => {
      isUnmounted = true
      destroyFlowChart()
    })

    return (): (VNode | null)[] => [
      loaded.value
        ? null
        : h(LoadingIcon, { class: 'flowchart-loading', height: 192 }),
      h('div', {
        class: ['flowchart-wrapper', props.preset],
        id,
        style: {
          display: loaded.value ? 'block' : 'none',
        },
      }),
    ]
  },
})
