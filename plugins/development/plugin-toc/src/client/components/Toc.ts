import type { GetHeadersOptions } from '@vuepress/helper/client'
import { getHeaders, useHeaders } from '@vuepress/helper/client'
import type { DefineComponent, PropType, VNode } from 'vue'
import { computed, defineComponent, h, onMounted, toRef, toRefs } from 'vue'
import type { RouteLocationNormalizedLoaded } from 'vue-router'
import { RouterLink } from 'vue-router'
import type { PageHeader } from 'vuepress/client'
import { RouteLink, useRoute } from 'vuepress/client'

import type { TocRenderOptions } from '../../shared/index.js'

/**
 * Headers for TOC component
 *
 * 目录组件的标题
 */
export type TocPropsHeaders = PageHeader[]

/**
 * TOC component props
 *
 * 目录组件属性
 */
export interface TocProps {
  /**
   * Headers to render
   *
   * 要渲染的标题
   */
  headers: TocPropsHeaders

  /**
   * Headers options
   *
   * 标题选项
   */
  headersOptions: GetHeadersOptions

  /**
   * Render options
   *
   * 渲染选项
   */
  renderOptions: TocRenderOptions
}

/**
 * Check whether a hash matches any descendant header
 *
 * 检查哈希是否匹配任一后代标题
 *
 * @param headers - Headers to check / 要检查的标题
 * @param hash - Route hash to match / 要匹配的路由哈希
 * @returns Whether a descendant header matches / 是否有后代标题匹配
 */
const hasActiveDescendant = (headers: PageHeader[], hash: string): boolean =>
  headers.some(
    (header) =>
      `#${header.slug}` === hash || hasActiveDescendant(header.children, hash),
  )

const renderLink = (
  header: PageHeader,
  options: Required<TocRenderOptions>,
  route: RouteLocationNormalizedLoaded,
): VNode => {
  const hash = `#${header.slug}`
  const linkClass = [options.linkClass]

  // add active class if the header hash is matched
  if (options.linkActiveClass && route.hash === hash)
    linkClass.push(options.linkActiveClass)

  // add active class if any sub-header hash is matched
  if (
    options.linkChildrenActiveClass &&
    hasActiveDescendant(header.children, route.hash)
  )
    linkClass.push(options.linkChildrenActiveClass)

  if (options.linkTag === 'RouteLink') {
    return h(
      RouteLink,
      {
        'to': hash,
        'class': linkClass,
        'aria-label': header.title,
      },
      () => header.title,
    )
  }

  if (options.linkTag === 'RouterLink') {
    return h(
      RouterLink,
      {
        'to': hash,
        'class': linkClass,
        'aria-label': header.title,
      },
      () => header.title,
    )
  }

  return h(
    'a',
    {
      'href': hash,
      'class': linkClass,
      'aria-label': header.title,
    },
    header.title,
  )
}

const renderHeaders = (
  headers: PageHeader[],
  options: Required<TocRenderOptions>,
  route: RouteLocationNormalizedLoaded,
): VNode[] => {
  if (headers.length === 0) return []

  return [
    h(
      'ul',
      {
        class: options.listClass,
      },
      headers.map((header) =>
        h(
          'li',
          {
            class: options.itemClass,
          },
          [
            renderLink(header, options, route),
            renderHeaders(header.children, options, route),
          ],
        ),
      ),
    ),
  ]
}

const resolveTocOptions = (
  renderOptions?: TocRenderOptions,
): Required<TocRenderOptions> => ({
  containerTag: 'nav',
  containerClass: 'vp-toc',
  listClass: 'vp-toc-list',
  itemClass: 'vp-toc-item',
  linkTag: 'RouteLink',
  linkClass: 'vp-toc-link',
  linkActiveClass: 'active',
  linkChildrenActiveClass: 'active',
  ...renderOptions,
})

const renderToc = (
  headers: PageHeader[],
  options: Required<TocRenderOptions>,
  route: RouteLocationNormalizedLoaded,
): VNode | VNode[] => {
  const renderedHeaders = renderHeaders(headers, options, route)

  if (options.containerTag) {
    return h(
      options.containerTag,
      {
        class: options.containerClass,
      },
      renderedHeaders,
    )
  }

  return renderedHeaders
}

/**
 * TOC component that renders the headers of the current page
 *
 * 渲染当前页面标题的目录组件
 */
const TocFromPageHeaders = defineComponent({
  name: 'TocFromPageHeaders',

  props: {
    headersOptions: Object as PropType<GetHeadersOptions>,
    renderOptions: Object as PropType<TocRenderOptions>,
  },

  setup(props) {
    const pageHeaders = useHeaders(toRef(props, 'headersOptions'))
    const route = useRoute()
    const options = computed<Required<TocRenderOptions>>(() =>
      resolveTocOptions(props.renderOptions),
    )

    // `useHeaders` only refreshes the headers on content updates, read the
    // current headers once too, so that a TOC mounted after the content has
    // been rendered (e.g. when the `headers` prop is removed later) has them.
    onMounted(() => {
      pageHeaders.value = getHeaders(props.headersOptions)
    })

    return (): VNode | VNode[] =>
      renderToc(pageHeaders.value, options.value, route)
  },
})

/**
 * Table of Contents component
 *
 * 目录组件
 */
export const Toc: DefineComponent<Partial<TocProps>> = defineComponent({
  name: 'Toc',

  props: {
    /**
     * Headers to render the table of contents
     *
     * 渲染目录的标题
     */
    headers: Array as PropType<TocPropsHeaders>,

    /**
     * Get headers options
     *
     * 获取标题的选项
     */
    headersOptions: Object as PropType<GetHeadersOptions>,

    /**
     * TOC prop options
     *
     * 目录属性选项
     */
    renderOptions: Object as PropType<TocRenderOptions>,
  },

  setup(props) {
    const { headers, renderOptions } = toRefs(props)
    const route = useRoute()

    const options = computed<Required<TocRenderOptions>>(() =>
      resolveTocOptions(renderOptions.value),
    )

    return (): VNode | VNode[] => {
      // Query the page headers only when the caller does not pass them, so
      // that a TOC with explicit headers does not register a redundant DOM
      // observer. The header source is switched reactively: when the prop is
      // removed later, the fallback component takes over the page headers.
      if (headers.value) return renderToc(headers.value, options.value, route)

      return h(TocFromPageHeaders, {
        headersOptions: props.headersOptions,
        renderOptions: props.renderOptions,
      })
    }
  },
})
