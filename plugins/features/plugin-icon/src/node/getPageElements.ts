import { cheerio } from '@vuepress/helper'
import type { Page } from 'vuepress/core'

/**
 * Element of a parsed HTML content
 *
 * 解析后的 HTML 内容中的元素
 */
export interface HtmlElement {
  /** Node type / 节点类型 */
  type: string
  /** Tag name, lowercased / 标签名，已转为小写 */
  tagName: string
  /** Attributes / 属性 */
  attribs: Record<string, string>
  /** Child nodes / 子节点 */
  children?: HtmlElement[]
}

/**
 * Elements of the contents of a page that may hold icons
 *
 * 可能包含图标的页面内容中的元素
 */
export interface PageElements {
  /** Elements of the rendered content / 渲染内容的元素 */
  contentRendered: HtmlElement[]
  /**
   * Elements of the `<template>` block of markdown / Markdown 的 `<template>`
   * 块中的元素
   */
  template: HtmlElement[]
}

/**
 * Options of `getPageElements`
 *
 * `getPageElements` 的选项
 */
export interface PageElementsOptions {
  /**
   * Tag names to keep, lowercased
   *
   * 需要保留的标签名，已转为小写
   */
  tags?: ReadonlySet<string>
}

/**
 * Whether an HTML content may hold any of the tag names
 *
 * 判断 HTML 内容是否可能包含任意一个标签名
 *
 * The check is done on the lowercased content, as the tag names are lowercased
 * by the parser while the content keeps them as they are written.
 *
 * 检查针对转为小写的内容进行，因为解析器会将标签名转为小写，而内容中保留原样。
 *
 * @param content - HTML content / HTML 内容
 * @param tags - Tag names, lowercased / 标签名，已转为小写
 * @returns Whether the content may hold any of the tags / 内容是否可能包含任意一个标签
 */
const mayContainTag = (content: string, tags: ReadonlySet<string>): boolean => {
  const lowercased = content.toLowerCase()

  for (const tag of tags) if (lowercased.includes(tag)) return true

  return false
}

/**
 * Get the elements of an HTML content
 *
 * 获取 HTML 内容中的元素
 *
 * The nodes are traversed here instead of using a Cheerio selector, as the
 * elements are shared by the scanner of the icon syntax and the scanner of the
 * component props, and the latter reads every attribute of an element.
 *
 * 这里遍历节点而非使用 Cheerio 选择器，因为元素会同时用于图标语法与组件属性的扫描，而后者需要读取元素的全部属性。
 *
 * When the tag names are given, the elements of the other tags are dropped, as
 * the consumers of the elements only read the elements of the icon components.
 * The matched elements keep the document order, and the children of every node
 * are still traversed.
 *
 * 传入标签名时，其它标签的元素会被丢弃，因为元素的消费者只读取图标组件的元素。匹配的元素保持文档顺序，每个节点的子节点仍会被遍历。
 *
 * @param content - HTML content / HTML 内容
 * @param tags - Tag names to keep, lowercased; every tag is kept when it is not
 *   given / 需要保留的标签名，已转为小写；未传入时保留全部标签
 * @returns Elements / 元素
 */
const getContentElements = (
  content: string,
  tags?: ReadonlySet<string>,
): HtmlElement[] => {
  if (!content) return []

  if (tags && !mayContainTag(content, tags)) return []

  const elements: HtmlElement[] = []

  const walk = (nodes: unknown[]): void => {
    for (const node of nodes) {
      const element = node as Partial<HtmlElement>

      if (element.type !== 'tag' || !element.tagName) continue

      if (!tags || tags.has(element.tagName))
        elements.push(element as HtmlElement)

      if (element.children) walk(element.children)
    }
  }

  walk(cheerio.parseHTML(content))

  return elements
}

/**
 * Get the elements of the contents of a page
 *
 * 获取页面内容中的元素
 *
 * The rendered content and the `<template>` block are parsed once, so that the
 * icon syntax and the component props are read from the same tree.
 *
 * 渲染后的内容与 `<template>` 块只会解析一次，因此图标语法与组件属性读取的是同一棵树。
 *
 * The content is parsed as HTML, so that the icons in the HTML comments are not
 * collected, and the attributes are read as they are, no matter how they are
 * quoted or wrapped.
 *
 * 内容会按 HTML 解析，因此 HTML 注释中的图标不会被采集，属性也按原样读取，与引号形式 或换行无关。
 *
 * A tag is written literally in the content, so the content is not parsed at
 * all when none of the given tag names appears in it, e.g. when a page does not
 * use any icon component.
 *
 * 标签会以字面形式出现在内容中，因此内容不包含任何给定标签名时完全不会被解析，例如页面没有使用任何图标组件时。
 *
 * @param page - VuePress page / VuePress 页面
 * @param options - Options / 选项
 * @returns Elements of the contents / 内容中的元素
 */
export const getPageElements = (
  page: Page,
  { tags }: PageElementsOptions = {},
): PageElements => ({
  contentRendered: getContentElements(page.contentRendered, tags),
  template: getContentElements(page.sfcBlocks.template?.content ?? '', tags),
})
