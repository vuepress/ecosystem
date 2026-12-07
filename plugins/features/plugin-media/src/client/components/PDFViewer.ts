import type { PDFViewerConfig, PluginRegistry } from '@embedpdf/vue-pdf-viewer'
import { LoadingIcon, isPlainObject } from '@vuepress/helper/client'
import type { Component, PropType, VNode } from 'vue'
import {
  computed,
  defineComponent,
  h,
  onMounted,
  onUnmounted,
  ref,
  shallowRef,
  watch,
} from 'vue'
import { usePageLang } from 'vuepress/client'

import type { PDFLocaleData, PDFOptions } from '../../shared/index.js'
import { getPDFLocale } from '../../shared/index.js'
import { useSize } from '../composables/index.js'
import { getLink } from '../utils/getLink.js'

import '../styles/pdf-viewer.scss'

declare const PDF_OPTIONS: PDFOptions
declare const PDF_LOCALES: PDFLocaleData[]

/**
 * Drop fields with `undefined` value
 *
 * 移除值为 `undefined` 的字段
 *
 * EmbedPDF does not validate its config, but fields with `undefined` value may
 * override the built-in defaults with `undefined` and break the viewer.
 *
 * EmbedPDF 不会校验配置，值为 `undefined` 的字段可能把内置默认值覆盖为 `undefined` 并破坏查看器。
 *
 * @param value - Object to prune / 待处理的配置
 * @returns Object without `undefined` fields / 不包含 `undefined` 字段的配置
 */
const pruneUndefined = <T extends object>(value: T): T =>
  Object.fromEntries(
    Object.entries(value).filter(([, item]) => item !== undefined),
  ) as T

/**
 * Copy a config value, so that later mutations can be detected
 *
 * 复制配置值，以便检测之后的修改
 *
 * Plain objects and arrays are copied recursively, every other value (such as a
 * function) is kept by reference.
 *
 * 普通对象与数组会递归复制，其他值（如函数）按引用保留。
 *
 * @param value - Value to copy / 待复制的值
 * @returns The copy / 副本
 */
const cloneValue = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map((item) => cloneValue(item))

  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, cloneValue(item)]),
    )
  }

  return value
}

/**
 * Copy a viewer config
 *
 * 复制查看器配置
 *
 * @param config - Config to copy / 待复制的配置
 * @returns The copy / 副本
 */
const cloneConfig = (config: PDFViewerConfig): PDFViewerConfig =>
  cloneValue(config) as PDFViewerConfig

/**
 * Whether two config values have the same content
 *
 * 两个配置值的内容是否相同
 *
 * @param left - First value / 第一个值
 * @param right - Second value / 第二个值
 * @returns Whether the contents are equal / 内容是否相等
 */
const isSameValue = (left: unknown, right: unknown): boolean => {
  if (Object.is(left, right)) return true

  if (Array.isArray(left) || Array.isArray(right)) {
    return (
      Array.isArray(left) &&
      Array.isArray(right) &&
      left.length === right.length &&
      left.every((item, index) => isSameValue(item, right[index]))
    )
  }

  if (!isPlainObject(left) || !isPlainObject(right)) return false

  const leftKeys = Object.keys(left)

  return (
    leftKeys.length === Object.keys(right).length &&
    leftKeys.every(
      (key) => Object.hasOwn(right, key) && isSameValue(left[key], right[key]),
    )
  )
}

/**
 * EmbedPDF viewer
 *
 * EmbedPDF PDF 查看器
 */
export const PDFViewer = defineComponent({
  name: 'PDFViewer',

  inheritAttrs: false,

  props: {
    /**
     * PDF Source URL
     *
     * PDF 源文件地址
     */
    src: {
      type: String,
      required: true,
    },

    /**
     * Component width
     *
     * 组件宽度
     */
    width: {
      type: [String, Number],
      default: '100%',
    },

    /**
     * Component height
     *
     * 组件高度
     */
    height: [String, Number],

    /**
     * Component width / height ratio
     *
     * 组件长宽比
     */
    ratio: {
      type: [String, Number],
      default: 16 / 9,
    },

    /**
     * EmbedPDF config
     *
     * EmbedPDF 配置
     */
    config: Object as PropType<Omit<PDFOptions, 'src'>>,

    /**
     * Customize the EmbedPDF viewer when it is ready
     *
     * EmbedPDF 查看器就绪后进行自定义
     */
    customViewer: Function as PropType<(registry: PluginRegistry) => void>,
  },

  setup(props, { attrs }) {
    const lang = usePageLang()
    const { el, width, height, resize } = useSize<HTMLDivElement>(props, 0)

    const loaded = ref(false)
    const viewerComponent = shallowRef<Component | null>(null)

    /**
     * Version of the viewer instance
     *
     * The EmbedPDF viewer reads its config once on mount and ignores later
     * changes, so a content change unmounts the previous instance and mounts a
     * new one with the current config.
     *
     * 查看器实例的版本
     *
     * EmbedPDF 查看器只在挂载时读取一次配置，忽略之后的变更，因此内容变化会卸载旧实例并按当前配置挂载新实例。
     */
    const viewerKey = ref(0)

    let destroyed = false

    const getConfig = (): PDFViewerConfig => {
      const { i18n: optionsI18n, ...options } = PDF_OPTIONS
      const { i18n: configI18n, ...config } = props.config ?? {}

      return {
        ...pruneUndefined(options),
        ...pruneUndefined(config),
        i18n: pruneUndefined({
          ...optionsI18n,
          defaultLocale: getPDFLocale(lang.value),
          // EmbedPDF replaces its built-in locales with the given ones
          ...(PDF_LOCALES.length > 0 ? { locales: PDF_LOCALES } : {}),
          ...configI18n,
        }),
        src: getLink(props.src),
      }
    }

    // The config is recomputed whenever the source, the options or the page
    // language change, including a change of a nested option
    const viewerConfig = computed(getConfig)

    /**
     * Config that the current viewer was created with
     *
     * The viewer receives a copy instead of the reactive objects of the parent,
     * so the EmbedPDF viewer can normalize its own config without mutating the
     * parent state and retriggering the watcher.
     *
     * 当前查看器创建时使用的配置
     *
     * 查看器接收的是副本而非父组件的响应式对象，因此 EmbedPDF 查看器可以规范化自身配置，而不会修改父组件状态并再次触发监听。
     */
    const appliedConfig = shallowRef<PDFViewerConfig>()

    onMounted(async () => {
      // The config is only resolved on the client, where the viewer is loaded
      appliedConfig.value = cloneConfig(viewerConfig.value)

      watch(
        viewerConfig,
        () => {
          const nextConfig = viewerConfig.value

          // Before the viewer is loaded the first mount already uses the latest
          // config
          if (!loaded.value) {
            appliedConfig.value = cloneConfig(nextConfig)

            return
          }

          // A parent may pass a new config object with the same content on
          // every render, which must not rebuild the viewer and reset its state
          if (isSameValue(appliedConfig.value, nextConfig)) return

          appliedConfig.value = cloneConfig(nextConfig)
          viewerKey.value += 1
        },
        { deep: true },
      )

      // EmbedPDF relies on Canvas, WASM and web worker, which are client only
      const { PDFViewer: EmbedPDFViewer } = await import(
        /* webpackChunkName: "embedpdf" */ '@embedpdf/vue-pdf-viewer'
      )

      if (destroyed) return

      viewerComponent.value = EmbedPDFViewer
      loaded.value = true
      resize()
    })

    onUnmounted(() => {
      destroyed = true
    })

    return (): (VNode | null)[] => {
      const viewer = viewerComponent.value

      return [
        h(
          'div',
          { ...attrs, ref: el, class: ['vp-pdf-viewer', attrs.class] },
          viewer
            ? [
                h(viewer, {
                  key: viewerKey.value,
                  config: appliedConfig.value ?? {},
                  style: {
                    width: width.value,
                    height: height.value,
                  },
                  onReady: (registry: PluginRegistry) =>
                    props.customViewer?.(registry),
                }),
              ]
            : [],
        ),
        loaded.value ? null : h(LoadingIcon),
      ]
    }
  },
})
