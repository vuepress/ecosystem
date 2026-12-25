/* oxlint-disable typescript/no-unsafe-enum-comparison */
// oxlint-disable-next-line vue/prefer-import-from-vue
import { isHTMLTag, isMathMLTag, isSVGTag } from '@vue/shared'
import type { AnyNode, Element } from 'domhandler'
import matter from 'gray-matter'
import type { App, Page } from 'vuepress/core'
import {
  isLinkHttp,
  normalizeRoutePath,
  removeEndingSlash,
  splitPath,
} from 'vuepress/shared'

import { isArray, isLinkAbsolute } from '../../shared/index.js'
import { cheerio } from '../utils/index.js'
import { isTocElement } from './isTocElement.js'

const HEADING_TAGS = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6'])

const isRouterLink = (node: Element): boolean =>
  (node.tagName === 'routelink' || node.tagName === 'routerlink') &&
  Boolean(node.attribs.to)

const hasLanguageClass = (node: Element): boolean =>
  node.attribs.class
    ?.split(/\s+/u)
    .some((className) => className.startsWith('language-')) ?? false

/** Classes added to a code fence wrapper for line numbers and collapsing */
const CODE_FENCE_EXTRA_CLASSES = new Set([
  'line-numbers-mode',
  'has-collapsed-lines',
  'collapsed',
])

interface NodeOptions extends Required<
  Pick<PageExcerptOptions, 'isCustomElement' | 'keepFenceDom'>
> {
  base: string
  currentPath?: string
}

/**
 * Resolve the `href` of a static router link.
 *
 * Absolute targets are prefixed with the site base, relative targets are
 * resolved against the current page route, and targets that cannot be resolved
 * are dropped.
 *
 * @param to - Static `to` attribute of the router link / 路由链接的静态 `to` 属性
 * @param base - Site base / 站点基础路径
 * @param currentPath - Route path of the current page / 当前页面的路由路径
 * @returns Resolved `href`, or `null` when the target cannot be resolved / 解析后的
 *   `href`，无法解析目标时为 `null`
 */
const resolveRouterLinkHref = (
  to: string,
  base: string,
  currentPath?: string,
): string | null => {
  // absolute route paths are prefixed with the site base as is
  if (to.startsWith('/')) return `${removeEndingSlash(base)}${to}`

  // hash and query only targets stay on the current page
  if (to.startsWith('#') || to.startsWith('?')) return to

  // relative route paths require an absolute page route to resolve against
  if (!currentPath?.startsWith('/')) return null

  const { pathname, hashAndQueries } = splitPath(to)

  try {
    const resolvedPath = normalizeRoutePath(pathname, currentPath)

    return resolvedPath.startsWith('/')
      ? `${removeEndingSlash(base)}${resolvedPath}${hashAndQueries}`
      : null
  } catch {
    return null
  }
}

/**
 * Resolve the content of a heading from its header anchor.
 *
 * The heading content is wrapped in a single `<span>` by default, so the span
 * is unwrapped to keep the original heading content. When the anchor does not
 * wrap its content in a single `<span>`, the children of the anchor are kept as
 * they are.
 *
 * @param heading - Heading element / 标题元素
 * @returns Heading content, or `null` when the heading has no header anchor
 */
const resolveHeadingContent = (heading: Element): AnyNode[] | null => {
  const [anchor] = heading.children

  if (
    heading.children.length !== 1 ||
    anchor.type !== 'tag' ||
    anchor.tagName !== 'a' ||
    anchor.attribs.class !== 'header-anchor'
  )
    return null

  const [content] = anchor.children

  return anchor.children.length === 1 &&
    content.type === 'tag' &&
    content.tagName === 'span'
    ? content.children
    : anchor.children
}

const handleNode = (
  node: AnyNode,
  { base, currentPath, isCustomElement, keepFenceDom }: NodeOptions,
): AnyNode | null => {
  if (node.type === 'tag') {
    // image using relative urls shall be dropped
    if (node.tagName === 'img') {
      const { src } = node.attribs

      // this is not a resolvable image link
      if (!isLinkHttp(src) && !isLinkAbsolute(src)) return null
    }

    // toc should be dropped
    if (isTocElement(node.attribs)) return null

    // standard tags can be returned
    if (
      isHTMLTag(node.tagName) ||
      isSVGTag(node.tagName) ||
      isMathMLTag(node.tagName)
    ) {
      // handing heading tags
      if (HEADING_TAGS.has(node.tagName)) {
        // remove heading id tabindex
        delete node.attribs.id
        delete node.attribs.tabindex

        // extract heading tags and remove anchor
        node.children = resolveHeadingContent(node) ?? node.children
      }

      if (node.tagName === 'div' && hasLanguageClass(node)) {
        const pre = node.children.find(
          (childNode): childNode is Element =>
            childNode.type === 'tag' && childNode.tagName === 'pre',
        )

        if (
          // we are sure this is a code fence
          pre &&
          !keepFenceDom
        ) {
          node.attribs.class = node.attribs.class
            .split(/\s+/u)
            .filter((className) => !CODE_FENCE_EXTRA_CLASSES.has(className))
            .join(' ')
          node.children = [pre]
        }
      }

      // remove `v-pre` attribute on code
      if (node.tagName === 'code' || node.tagName === 'pre')
        delete node.attribs['v-pre']

      // oxlint-disable-next-line no-use-before-define
      node.children = handleNodes(node.children, {
        base,
        currentPath,
        isCustomElement,
        keepFenceDom,
      })

      return node
    }

    // we shall convert `<RouteLink>` and `<RouterLink>` to `<a>` tag, while a
    // link without a static `to` cannot be resolved in the excerpt
    if (isRouterLink(node)) {
      // oxlint-disable-next-line no-use-before-define
      return convertRouterLink(node, {
        base,
        currentPath,
        isCustomElement,
        keepFenceDom,
      })
    }

    // keep custom element as is
    if (isCustomElement(node.tagName)) {
      // oxlint-disable-next-line no-use-before-define
      node.children = handleNodes(node.children, {
        base,
        currentPath,
        isCustomElement,
        keepFenceDom,
      })

      return node
    }

    // other tags are considered as vue components and dropped
    return null
  }

  return node
}

const handleNodes = (
  nodes: AnyNode[] | null,
  { base, currentPath, isCustomElement, keepFenceDom }: NodeOptions,
): AnyNode[] =>
  isArray(nodes)
    ? nodes
        .map((node) =>
          handleNode(node, {
            base,
            currentPath,
            isCustomElement,
            keepFenceDom,
          }),
        )
        .filter((node): node is AnyNode => node != null)
    : []

const convertRouterLink = (
  node: Element,
  options: NodeOptions,
): AnyNode | null => {
  const href = resolveRouterLinkHref(
    node.attribs.to,
    options.base,
    options.currentPath,
  )

  if (href == null) return null

  node.tagName = 'a'
  node.attribs.href = href
  node.attribs.target = '_blank'
  delete node.attribs.to
  node.children = handleNodes(node.children, options)

  return node
}

const isH1Tag = (node: AnyNode): boolean =>
  node.type === 'tag' && node.tagName === 'h1'

/**
 * Get raw content of excerpt from page content
 *
 * The content is parsed by `gray-matter` only when it contains the separator,
 * so a page without an excerpt is not parsed again.
 *
 * 从页面内容中获取摘要的原始内容
 *
 * 只有内容包含分隔符时才会用 `gray-matter` 解析，因此没有摘要的页面不会被重复解析。
 *
 * @example
 *   const rawExcerpt = getPageRawExcerpt(pageContent)
 *
 * @param content - Raw content of page / 页面的原始内容
 * @param separator - Excerpt separator / 摘要分隔符
 * @returns Raw content of excerpt, or `undefined` when the separator is absent
 *   / 摘要的原始内容，缺少分隔符时为 `undefined`
 */
export const getPageRawExcerpt = (
  content: string,
  separator = '<!-- more -->',
): string | undefined =>
  content.includes(separator)
    ? matter(content, {
        excerpt: true,
        excerpt_separator: separator,
      }).excerpt
    : undefined

/**
 * Options for `getPageExcerpt`
 *
 * `getPageExcerpt` 的选项
 */
export interface PageExcerptOptions {
  /**
   * Excerpt separator
   *
   * 摘要分隔符
   *
   * @default '<!-- more -->'
   */
  separator?: string

  /**
   * Length of excerpt
   *
   * Excerpt length will be the minimal possible length reaching this value
   *
   * 摘要的长度
   *
   * 摘要的长度会尽可能的接近这个值
   *
   * @default 300
   */
  length?: number

  /**
   * Tags which is considered as custom elements
   *
   * This is used to determine whether a tag is a custom element since all
   * unknown tags are removed in excerpt.
   *
   * 被认为是自定义元素的标签
   *
   * 用于判断一个标签是否是自定义元素，因为在摘要中，所有的未知标签都会被移除。
   *
   * @default () => false
   */
  isCustomElement?: (tagName: string) => boolean

  /**
   * Whether keep page title (first h1) in excerpt
   *
   * 是否保留页面标题 (第一个 h1)
   *
   * @default false
   */
  keepPageTitle?: boolean

  /**
   * Whether preserve tags like line numbers and highlight lines for code blocks
   *
   * 是否保留代码块的标签，诸如行号和高亮行
   *
   * @default false
   */
  keepFenceDom?: boolean
}

/**
 * Get excerpt content of a page
 *
 * 获取页面的摘要内容
 *
 * @example
 *   const excerpt = getPageExcerpt(app, page, { length: 200 })
 *
 * @param app - VuePress App / VuePress 应用
 * @param page - VuePress Page / VuePress 页面
 * @param excerptOptions - Excerpt behavior options / 摘要行为选项
 * @returns Page excerpt / 页面摘要
 */
export const getPageExcerpt = (
  { markdown, options: { base } }: App,
  {
    content,
    contentRendered,
    filePath,
    filePathRelative,
    frontmatter,
    path: currentPath,
  }: Page,
  {
    isCustomElement = (): boolean => false,
    separator = '<!-- more -->',
    length = 300,
    keepPageTitle = false,
    keepFenceDom = false,
  }: PageExcerptOptions = {},
): string => {
  // get page content
  const rawExcerpt = getPageRawExcerpt(content, separator)

  if (rawExcerpt) {
    const renderedContent = markdown.render(
      rawExcerpt,
      // markdown env
      {
        base,
        filePath,
        filePathRelative,
        frontmatter: { ...frontmatter },
      },
    )

    const rootNodes = renderedContent ? cheerio.parseHTML(renderedContent) : []

    if (rootNodes[0] && !keepPageTitle && isH1Tag(rootNodes[0]))
      rootNodes.shift()

    return cheerio.html(
      handleNodes(rootNodes, {
        base,
        currentPath,
        isCustomElement,
        keepFenceDom,
      }),
    )
  }

  if (length > 0) {
    let autoExcerpt = ''

    const rootNodes = contentRendered ? cheerio.parseHTML(contentRendered) : []

    if (rootNodes[0] && !keepPageTitle && isH1Tag(rootNodes[0]))
      rootNodes.shift()

    for (const node of rootNodes) {
      const resolvedNode = handleNode(node, {
        base,
        currentPath,
        isCustomElement,
        keepFenceDom,
      })

      if (resolvedNode) {
        autoExcerpt += cheerio.html(resolvedNode)
        if (autoExcerpt.length >= length) break
      }
    }

    return autoExcerpt
  }

  return ''
}
