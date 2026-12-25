import { LoadingIcon, decodeData, useDarkMode } from '@vuepress/helper/client'
import { watchImmediate } from '@vueuse/core'
import type { Chart, ChartConfiguration } from 'chart.js'
import type { PropType, VNode } from 'vue'
import { defineComponent, h, onMounted, shallowRef } from 'vue'

import { useAsyncRender } from '../composables/useAsyncRender.js'

import '../styles/chartjs.scss'

const parseChartConfig = (
  config: string,
  type: 'js' | 'json',
): ChartConfiguration => {
  if (type === 'json') return JSON.parse(config) as ChartConfiguration

  // oxlint-disable-next-line no-new-func, typescript/no-implied-eval
  const runner = new Function(
    `\
let config,__chart_js_config__;
{
${config}
__chart_js_config__=config;
}
return __chart_js_config__;\
`,
  ) as () => ChartConfiguration

  return runner()
}

export default defineComponent({
  name: 'ChartJS',

  props: {
    /**
     * Chart config
     *
     * 图表配置
     */
    config: {
      type: String,
      required: true,
    },

    /**
     * Chart title
     *
     * 图表标题
     */
    title: String,

    /**
     * Chart config type
     *
     * 图表配置类型
     */
    type: {
      type: String as PropType<'js' | 'json'>,
      default: 'json',
    },
  },

  setup(props) {
    const isDarkMode = useDarkMode()
    const canvasElement = shallowRef<HTMLCanvasElement>()

    let chartjs: Chart | null = null

    const { loaded, reload: reloadChart } = useAsyncRender(
      async ({ isCurrent }) => {
        const { default: ChartJs } = await import(
          /* webpackChunkName: "chart" */ 'chart.js/auto'
        )

        // The component may have been unmounted, or a newer render may have
        // been requested, while the chart was loading.
        const canvas = canvasElement.value

        if (!isCurrent() || !canvas) return

        const chartConfig = decodeData(props.config)
        const data = parseChartConfig(chartConfig, props.type)

        chartjs = new ChartJs(canvas, {
          ...data,
          options: {
            maintainAspectRatio: false,
            borderColor: isDarkMode.value ? '#ccc' : '#36A2EB',
            color: isDarkMode.value ? '#fff' : '#000',
            ...data.options,
          },
        })
      },
      () => {
        chartjs?.destroy()
        chartjs = null
      },
    )

    onMounted(() => {
      watchImmediate(
        __VUEPRESS_DEV__
          ? // config must be changed if type is changed, so no need to watch type
            [(): string => props.config, isDarkMode]
          : isDarkMode,
        reloadChart,
        { flush: 'post' },
      )
    })

    return (): (VNode | null)[] => [
      props.title
        ? h('div', { class: 'chartjs-title' }, decodeURIComponent(props.title))
        : null,
      loaded.value
        ? null
        : h(LoadingIcon, { class: 'chartjs-loading', height: 192 }),
      h(
        'div',
        {
          class: 'chartjs-wrapper',
          style: {
            display: loaded.value ? 'block' : 'none',
          },
        },
        h('canvas', {
          ref: canvasElement,
          height: 400,
        }),
      ),
    ]
  },
})
