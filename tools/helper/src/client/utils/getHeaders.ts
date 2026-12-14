import type { PageHeader } from 'vuepress/shared'

import type { GetHeadersOptions, HeaderLevels } from '../../shared/index.js'

const DEFAULT_HEADER_SELECTOR = Array.from(
  { length: 6 },
  (_, i) => `[vp-content] h${i + 1}`,
).join(',')

/**
 * A header item of the current page
 *
 * 当前页面的标题项
 */
export type HeaderItem = Omit<PageHeader, 'children'> & {
  /**
   * The heading element
   *
   * 标题元素
   */
  element: HTMLHeadingElement
  /**
   * The headers nested under this one
   *
   * 嵌套在该标题下的标题
   */
  children: HeaderItem[]
}

/**
 * Resolve the headers into a tree by their levels
 *
 * 根据层级将标题解析为树形结构
 *
 * @example
 *   const headers = resolveHeaders(rawHeaders, 2)
 *
 * @param headers - The headers to resolve / 要解析的标题
 * @param levels - The levels to keep / 要保留的层级
 * @returns The resolved header tree / 解析后的标题树
 */
export const resolveHeaders = (
  headers: HeaderItem[],
  levels: HeaderLevels = 2,
): HeaderItem[] => {
  if (levels === false) return []

  const [high, low]: [number, number] =
    typeof levels === 'number'
      ? [levels, levels]
      : levels === 'deep'
        ? [2, 6]
        : levels
  const cloneHeader = (header: HeaderItem): HeaderItem => ({
    ...header,
    children: [],
  })
  const allowedHeaders = headers
    .filter((header) => header.level >= high && header.level <= low)
    .map((header) => cloneHeader(header))

  const result: HeaderItem[] = []

  // oxlint-disable-next-line no-labels
  outer: for (let i = 0; i < allowedHeaders.length; i++) {
    const current = allowedHeaders[i]

    if (i !== 0) {
      for (let j = i - 1; j >= 0; j--) {
        const prev = allowedHeaders[j]
        if (prev.level < current.level) {
          prev.children.push(current)
          // oxlint-disable-next-line no-labels
          continue outer
        }
      }
    }
    result.push(current)
  }

  return result
}

const serializeHeader = (
  headerEl: Element,
  ignoreSelectors: string[] = [],
): string => {
  let text: string

  if (ignoreSelectors.length > 0) {
    const clone = headerEl.cloneNode(true) as Element

    clone.querySelectorAll(ignoreSelectors.join(',')).forEach((el) => {
      el.remove()
    })

    text = clone.textContent || ''
  } else {
    text = headerEl.textContent || ''
  }

  return text.trim()
}

/**
 * Get the headers from the DOM
 *
 * 从 DOM 中获取标题
 *
 * @example
 *   const headers = getHeadersFromDom('.vp-page')
 *
 * @param selector - The selector of the headers / 标题的选择器
 * @param ignore - The selectors to ignore within the headers / 标题中要忽略的选择器
 * @returns The headers in the DOM / DOM 中的标题
 */
export const getHeadersFromDom = (
  selector = DEFAULT_HEADER_SELECTOR,
  ignore: string[] = [],
): HeaderItem[] =>
  [...document.querySelectorAll(selector)]
    .filter((el) => el.id && el.hasChildNodes())
    .map((el) => ({
      element: el as HTMLHeadingElement,
      title: serializeHeader(el, ignore),
      link: `#${el.id}`,
      slug: el.id,
      level: Number(el.tagName[1]),
      children: [],
    }))

/**
 * Get headers of current page.
 *
 * 获取当前页面的标题
 *
 * @example
 *   const headers = getHeaders({ levels: 2 })
 *
 * @param {GetHeadersOptions} options - Options for getting headers / 获取标题的选项
 * @returns Array of header items / 标题项数组
 */
export const getHeaders = ({
  selector = DEFAULT_HEADER_SELECTOR,
  levels = 2,
  ignore = [],
}: GetHeadersOptions = {}): HeaderItem[] =>
  resolveHeaders(getHeadersFromDom(selector, ignore), levels)
