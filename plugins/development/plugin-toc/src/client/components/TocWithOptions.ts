import type { GetHeadersOptions } from '@vuepress/helper/client'
import type { DefineComponent, PropType, VNode } from 'vue'
import { computed, defineComponent, h } from 'vue'

import type { TocRenderOptions } from '../../shared/index.js'
import type { TocProps, TocPropsHeaders } from './Toc.js'
import { Toc } from './Toc.js'

declare const __TOC_HEADERS_OPTIONS__: GetHeadersOptions
declare const __TOC_RENDER_OPTIONS__: TocRenderOptions

/**
 * TOC component wrapped with the options defined in Node
 *
 * It declares the props explicitly, so that kebab-case props in templates are
 * resolved to the same options, and merges the options only when they change.
 *
 * 使用 Node 中定义的选项包装的目录组件
 *
 * 它显式声明 props，使模板中的 kebab-case 属性解析为相同的选项，并且仅在选项变化时合并选项。
 */
export const TocWithOptions: DefineComponent<Partial<TocProps>> =
  defineComponent({
    name: 'TocWithOptions',

    props: {
      headers: Array as PropType<TocPropsHeaders>,
      headersOptions: Object as PropType<GetHeadersOptions>,
      renderOptions: Object as PropType<TocRenderOptions>,
    },

    setup(props) {
      const headersOptions = computed<GetHeadersOptions>(() => ({
        ...__TOC_HEADERS_OPTIONS__,
        ...props.headersOptions,
      }))

      const renderOptions = computed<TocRenderOptions>(() => ({
        ...__TOC_RENDER_OPTIONS__,
        ...props.renderOptions,
      }))

      return (): VNode =>
        h(Toc, {
          headers: props.headers,
          headersOptions: headersOptions.value,
          renderOptions: renderOptions.value,
        })
    },
  })
