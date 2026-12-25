// oxlint-disable-next-line vue/prefer-import-from-vue
import { isHTMLTag } from '@vue/shared'
import type { AnyNode } from 'domhandler'
import type { Page } from 'vuepress/core'

import { isArray } from '../../shared/index.js'
import { cheerio } from '../utils/index.js'
import { isTocElement } from './isTocElement.js'

const MEDIA_WITH_ALT = new Set(['img'])

const BLOCK_TAGS = new Set([
  'address',
  'article',
  'aside',
  'blockquote',
  'dd',
  'details',
  'div',
  'dl',
  'dt',
  'fieldset',
  'figcaption',
  'figure',
  'footer',
  'form',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'header',
  'hgroup',
  'hr',
  'li',
  'main',
  'nav',
  'ol',
  'p',
  'pre',
  'section',
  'table',
  'tbody',
  'td',
  'tfoot',
  'th',
  'thead',
  'tr',
  'ul',
])

const REMOVED_TAGS = new Set([
  // non content
  'title',
  'base',
  'meta',
  'template',
  'script',
  'style',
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
  removedTags: Set<string>
}

const handleNode = (node: AnyNode, { removedTags }: NodeOptions): string => {
  // oxlint-disable-next-line typescript/no-unsafe-enum-comparison
  if (node.type === 'tag') {
    // toc should be dropped
    if (isTocElement(node.attribs)) return ''

    // return alt text
    if (MEDIA_WITH_ALT.has(node.tagName)) return node.attribs.alt || ''

    // html tags can be returned
    if (
      !REMOVED_TAGS.has(node.tagName) &&
      !removedTags.has(node.tagName) &&
      isHTMLTag(node.tagName)
    ) {
      // oxlint-disable-next-line no-use-before-define
      return handleNodes(node.children, { removedTags })
    }

    return ''
  }

  // oxlint-disable-next-line typescript/no-unsafe-enum-comparison
  if (node.type === 'text') return node.data

  return ''
}

const isBlockNode = (node: AnyNode): boolean =>
  'tagName' in node && BLOCK_TAGS.has(node.tagName)

const handleNodes = (
  nodes: AnyNode[] | null,
  { removedTags }: NodeOptions,
): string => {
  if (!isArray(nodes)) return ''

  let result = ''
  let previousIsBlock = false

  for (const node of nodes) {
    const text = handleNode(node, { removedTags })

    if (!text) continue

    // Adjacent block elements are separated by a newline when the markup does
    // not already contain whitespace between them, so that their texts are not
    // concatenated into a single word.
    const isBlock = isBlockNode(node)

    if (
      result &&
      (previousIsBlock || isBlock) &&
      !/\s$/u.test(result) &&
      !/^\s/u.test(text)
    )
      result += '\n'

    result += text
    previousIsBlock = isBlock
  }

  return result
}

/**
 * Options for `getText`
 *
 * `getText` 的选项
 */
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
 * @example
 *   const text = getText('<p>Hello VuePress</p>')
 *
 * @param html - HTML content / HTML 内容
 * @param options - Options for getting text / 获取文本的选项
 * @returns Plain text content / 纯文本内容
 */
export const getText = (
  html: string,
  {
    length = 300,
    singleLine,
    removedTags = ['table', 'pre'],
  }: PageTextOptions = {},
): string => {
  let result = ''
  const rootNodes = html ? cheerio.parseHTML(html) : []
  // Build the lookup set once per call instead of checking an array for every
  // node, which keeps the behavior identical but avoids a linear scan.
  const removedTagSet = new Set(removedTags)

  let previousIsBlock = false

  for (const node of rootNodes) {
    const text = handleNode(node, { removedTags: removedTagSet })

    if (!text) continue

    const isBlock = isBlockNode(node)

    if (
      result &&
      (previousIsBlock || isBlock) &&
      !/\s$/u.test(result) &&
      !/^\s/u.test(text)
    )
      result += '\n'

    result += text
    previousIsBlock = isBlock

    // the resolved text is compared, as trimming and converting to single
    // line shorten the text, and the resolved text should reach the length
    if (resolveText(result, singleLine).length >= length) break
  }

  return resolveText(result, singleLine)
}

/**
 * Get plain text of page content
 *
 * 获取页面内容的纯文本
 *
 * @example
 *   const text = getPageText(page, { singleLine: true })
 *
 * @param page - VuePress Page / VuePress 页面
 * @param options - Options for getting text / 获取文本的选项
 * @returns Plain text of page content / 页面内容的纯文本
 */
export const getPageText = (
  { contentRendered }: Page,
  options: PageTextOptions = {},
): string => getText(contentRendered, options)
