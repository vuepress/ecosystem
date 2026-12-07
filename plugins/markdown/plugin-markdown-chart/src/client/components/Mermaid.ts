import {
  LoadingIcon,
  decodeData,
  encodeSVG,
  isFunction,
  useDarkMode,
} from '@vuepress/helper/client'
import { watchImmediate } from '@vueuse/core'
import type { VNode } from 'vue'
import {
  computed,
  defineComponent,
  h,
  onMounted,
  onUnmounted,
  ref,
  useId,
} from 'vue'

import { useMermaidOptions } from '../helpers/index.js'
import { DOWNLOAD_ICON, PREVIEW_ICON } from '../utils/index.js'

import '../styles/mermaid.scss'

const DEFAULT_CHART_OPTIONS = { useMaxWidth: false }

export default defineComponent({
  name: 'Mermaid',

  props: {
    /**
     * Mermaid config
     *
     * Mermaid 配置
     */
    code: {
      type: String,
      required: true,
    },

    /**
     * Mermaid title
     *
     * Mermaid 标题
     */
    title: String,
  },

  setup(props) {
    const id = useId()
    const isDarkMode = useDarkMode()
    const { themeVariables, ...mermaidOptions } = useMermaidOptions()

    const code = computed(() => decodeData(props.code))

    const svgCode = ref('')

    let isUnmounted = false
    let latestRenderId = 0
    let previewElement: HTMLDivElement | null = null

    const renderMermaid = async (): Promise<void> => {
      if (__VUEPRESS_SSR__) return

      latestRenderId += 1
      const renderId = latestRenderId

      const { default: mermaid } = await import(
        /* webpackChunkName: "mermaid" */ 'mermaid'
      )

      // The component may have been unmounted, or a newer render may have been
      // requested, while the module was loading.
      if (isUnmounted || renderId !== latestRenderId) return

      mermaid.initialize({
        theme: isDarkMode.value ? 'dark' : 'default',
        themeVariables: {
          dark: isDarkMode.value,
          ...(isFunction(themeVariables)
            ? themeVariables(isDarkMode.value)
            : themeVariables),
        },
        flowchart: DEFAULT_CHART_OPTIONS,
        sequence: DEFAULT_CHART_OPTIONS,
        journey: DEFAULT_CHART_OPTIONS,
        gantt: DEFAULT_CHART_OPTIONS,
        er: DEFAULT_CHART_OPTIONS,
        pie: DEFAULT_CHART_OPTIONS,
        ...mermaidOptions,
        startOnLoad: false,
      })

      const { svg } = await mermaid.render(id, code.value)

      // The component may have been unmounted, or a newer render may have been
      // requested, while the diagram was rendering.
      if (isUnmounted || renderId !== latestRenderId) return

      svgCode.value = svg
    }

    const closePreview = (): void => {
      previewElement?.remove()
      previewElement = null
    }

    const preview = (): void => {
      closePreview()

      const div = document.createElement('div')

      div.classList.add('mermaid-preview')
      div.innerHTML = svgCode.value

      div.addEventListener('click', closePreview, { once: true })

      document.body.append(div)
      previewElement = div
    }

    const download = (): void => {
      const dataURI = encodeSVG(svgCode.value)

      const a = document.createElement('a')

      a.setAttribute('href', dataURI)
      a.setAttribute(
        'download',
        `${props.title ? decodeData(props.title) : id}.svg`,
      )
      a.click()
    }

    onMounted(() => {
      // The code only changes in development, but watching it unconditionally
      // keeps the render behavior the same in every environment.
      watchImmediate([code, isDarkMode], renderMermaid, {
        flush: 'post',
      })
    })

    onUnmounted(() => {
      isUnmounted = true
      closePreview()
    })

    return (): VNode[] => [
      h('div', { class: 'mermaid-actions' }, [
        h('button', {
          class: 'preview-button',
          title: 'preview',
          innerHTML: PREVIEW_ICON,
          onClick: preview,
        }),
        h('button', {
          class: 'download-button',
          title: 'download',
          innerHTML: DOWNLOAD_ICON,
          onClick: download,
        }),
      ]),
      h(
        'div',
        {
          class: 'mermaid-wrapper',
        },
        svgCode.value
          ? // Mermaid
            h('div', { class: 'mermaid-content', innerHTML: svgCode.value })
          : // Loading
            h(LoadingIcon, { class: 'mermaid-loading', height: 96 }),
      ),
    ]
  },
})
