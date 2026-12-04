// oxlint-disable-next-line vue/prefer-import-from-vue
import { isHTMLTag } from '@vue/shared'
import type { AnyNode } from 'domhandler'
import type { App, Page } from 'vuepress/core'

import { isArray } from '../../shared/index.js'
import { cheerio } from '../utils/index.js'

const MEDIA_WITH_ALT = new Set(['img'])

const REMOVED_TAGS = new Set([
  // non content
  'title',
  'base',
  'meta',
  'template',
  'script',
  'style',
  'canvas',
  'slot',

  // not main content
  'nav',
  'aside',
  'footer',

  // deleted
  'del',
  's',

  // rich media
  'audio',
  'video',
  'canvas',
  'iframe',
  'map',
  'area',
  'track',
  'object',

  // input
  'input',
  'textarea',
  'select',
  'option',
  'optgroup',
  'datalist',
])

interface NodeOptions {
  base: string
  removedTags: string[]
}

const handleNode = (
  node: AnyNode,
  { base, removedTags }: NodeOptions,
): string => {
  // oxlint-disable-next-line typescript/no-unsafe-enum-comparison
  if (node.type === 'tag') {
    // toc should be dropped
    if (
      [node.attribs.class, node.attribs.id].some((item) =>
        ['table-of-contents', 'toc'].includes(item),
      )
    )
      return ''

    // return alt text
    if (MEDIA_WITH_ALT.has(node.tagName)) return node.attribs.alt || ''

    // html tags can be returned
    if (
      !REMOVED_TAGS.has(node.tagName) &&
      !removedTags.includes(node.tagName) &&
      isHTMLTag(node.tagName)
    ) {
      // oxlint-disable-next-line no-use-before-define
      return handleNodes(node.children, { base, removedTags })
    }

    return ''
  }

  // oxlint-disable-next-line typescript/no-unsafe-enum-comparison
  if (node.type === 'text') return node.data

  return ''
}

const handleNodes = (
  nodes: AnyNode[] | null,
  { base, removedTags }: NodeOptions,
): string =>
  isArray(nodes)
    ? nodes.map((node) => handleNode(node, { base, removedTags })).join('')
    : ''

export interface PageTextOptions {
  /**
   * Whether convert text to single line content
   *
   * 是否将文字转换成单行内容
   *
   * @default false
   */
  singleLine?: boolean

  /**
   * Length of text
   *
   * Text length will be the minimal possible length reaching this value
   *
   * 文字的长度
   *
   * 文字的长度会尽可能的接近这个值
   *
   * @default 300
   */
  length?: number

  /**
   * Tags to be removed
   *
   * Table and code blocks are removed by default.
   *
   * 需要移除的标签
   *
   * 默认情况下表格和代码块会被移除
   *
   * @default ['table', 'pre']
   */
  removedTags?: string[]
}

const resolveText = (text: string, singleLine?: boolean): string =>
  (singleLine
    ? text.replaceAll('\n', ' ').replaceAll(/\s+/gu, ' ')
    : text
  ).trim()

/**
 * Get plain text from html content
 *
 * 从 HTML 内容中获取纯文本
 *
 * @param html - HTML content / HTML 内容
 * @param base - Base url of site / 站点的基础 URL
 * @param options - Options for getting text / 获取文本的选项
 * @returns Plain text content / 纯文本内容
 */
export const getText = (
  html: string,
  base: string,
  {
    length = 300,
    singleLine,
    removedTags = ['table', 'pre'],
  }: PageTextOptions = {},
): string => {
  let result = ''
  const rootNodes = html ? cheerio.parseHTML(html) : []

  for (const node of rootNodes) {
    const text = handleNode(node, { base, removedTags })

    if (text) {
      result += text
      // the resolved text is compared, as trimming and converting to single
      // line shorten the text, and the resolved text should reach the length
      if (resolveText(result, singleLine).length >= length) break
    }
  }

  return resolveText(result, singleLine)
}

/**
 * Get plain text of page content
 *
 * 获取页面内容的纯文本
 *
 * @param app - VuePress App / VuePress 应用
 * @param page - VuePress Page / VuePress 页面
 * @param options - Options for getting text / 获取文本的选项
 * @returns Plain text of page content / 页面内容的纯文本
 */
export const getPageText = (
  { options: { base } }: App,
  { contentRendered }: Page,
  options: PageTextOptions = {},
): string => getText(contentRendered, base, options)
