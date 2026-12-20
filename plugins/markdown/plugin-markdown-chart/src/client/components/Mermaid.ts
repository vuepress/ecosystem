import type { Mermaid } from '@mermaid-js/mermaid-base'
import {
  LoadingIcon,
  decodeData,
  encodeSVG,
  isFunction,
  useDarkMode,
} from '@vuepress/helper/client'
import { watchImmediate } from '@vueuse/core'
import type { InjectionKey, VNode } from 'vue'
import {
  computed,
  defineComponent,
  h,
  inject,
  nextTick,
  onMounted,
  ref,
  useId,
} from 'vue'

import type { MermaidDiagramId } from '../../shared/mermaid.js'
import {
  MERMAID_DIAGRAM_PACKAGES,
  MERMAID_DIAGRAM_TYPE_IDS,
} from '../../shared/mermaid.js'
import { useAsyncRender } from '../composables/useAsyncRender.js'
import { useMermaidOptions } from '../helpers/index.js'
import { DOWNLOAD_ICON, PREVIEW_ICON } from '../utils/index.js'

import '../styles/mermaid.scss'

const DEFAULT_CHART_OPTIONS = { useMaxWidth: false }

/**
 * Mermaid runtime loaded on the client
 *
 * 在客户端加载的 Mermaid 运行时
 */
export interface MermaidRuntime {
  /**
   * Mermaid API
   *
   * Mermaid API
   */
  mermaid: Pick<Mermaid, 'initialize' | 'detectType'> & {
    render: (
      id: string,
      code: string,
    ) => Promise<{
      svg: string
      bindFunctions?: (element: Element) => void
    }>
  }

  /**
   * Installed diagram ids, or `undefined` when the full package is installed
   *
   * 已安装的图表 ID；当安装了完整包时为 `undefined`
   */
  diagrams?: readonly MermaidDiagramId[]
}

/**
 * Load the Mermaid runtime
 *
 * 加载 Mermaid 运行时
 */
export type MermaidLoader = () => Promise<MermaidRuntime>

/**
 * Injection key of the Mermaid loader
 *
 * The generated client config provides the loader because the installed Mermaid
 * packages are unknown when this component is bundled.
 *
 * Mermaid 加载器的注入键
 *
 * 已安装的 Mermaid 包在组件打包时未知，因此由生成的客户端配置提供加载器。
 */
export const mermaidLoaderKey: InjectionKey<MermaidLoader> =
  Symbol('mermaid-loader')

const warnedDiagramTypes = new Set<string>()

/**
 * Warn once that a diagram type cannot be rendered
 *
 * @param diagramType - The detected diagram type / 检测到的图表类型
 * @param message - The warning message / 警告信息
 */
const warnDiagramType = (diagramType: string, message: string): void => {
  if (warnedDiagramTypes.has(diagramType)) return

  warnedDiagramTypes.add(diagramType)
  // oxlint-disable-next-line no-console
  console.warn(`[mermaid]: ${message}`)
}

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
    const loadMermaid = inject(mermaidLoaderKey, null)

    const code = computed(() => decodeData(props.code))

    const svgCode = ref('')
    const mermaidContent = ref<HTMLDivElement | null>(null)

    let previewElement: HTMLDivElement | null = null

    const closePreview = (): void => {
      previewElement?.remove()
      previewElement = null
    }

    const { render: renderMermaid } = useAsyncRender(async ({ isCurrent }) => {
      if (!loadMermaid) return

      const { mermaid, diagrams } = await loadMermaid()

      // The component may have been unmounted, or a newer render may have
      // been requested, while the module was loading.
      if (!isCurrent()) return

      const { themeVariables, ...mermaidOptions } = useMermaidOptions()

      if (diagrams) {
        let diagramType: string

        try {
          diagramType = mermaid.detectType(code.value)
        } catch {
          warnDiagramType(
            `unsupported:${code.value}`,
            'Unable to detect the diagram type.',
          )
          svgCode.value = ''
          return
        }

        const diagramId = MERMAID_DIAGRAM_TYPE_IDS[diagramType]

        if (!diagramId) {
          warnDiagramType(
            `unsupported:${diagramType}`,
            `Unsupported diagram type "${diagramType}".`,
          )
          svgCode.value = ''
          return
        }

        if (!diagrams.includes(diagramId)) {
          warnDiagramType(
            diagramType,
            `Diagram type "${diagramType}" requires ${MERMAID_DIAGRAM_PACKAGES[diagramId]}. Install it to render this diagram.`,
          )
          svgCode.value = ''
          return
        }
      }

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

      const { svg, bindFunctions } = await mermaid.render(id, code.value)

      // The component may have been unmounted, or a newer render may have
      // been requested, while the diagram was rendering.
      if (!isCurrent()) return

      svgCode.value = svg
      await nextTick()

      if (!isCurrent()) return

      if (mermaidContent.value) bindFunctions?.(mermaidContent.value)
    }, closePreview)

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

    return (): (VNode | null)[] => [
      svgCode.value
        ? h('div', { class: 'mermaid-actions' }, [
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
          ])
        : null,
      h(
        'div',
        {
          class: 'mermaid-wrapper',
        },
        svgCode.value
          ? // Mermaid
            h('div', {
              ref: mermaidContent,
              class: 'mermaid-content',
              innerHTML: svgCode.value,
            })
          : // Loading
            h(LoadingIcon, { class: 'mermaid-loading', height: 96 }),
      ),
    ]
  },
})
