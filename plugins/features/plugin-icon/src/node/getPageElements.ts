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
 * @param content - HTML content / HTML 内容
 * @returns Elements / 元素
 */
const getContentElements = (content: string): HtmlElement[] => {
  if (!content) return []

  const elements: HtmlElement[] = []

  const walk = (nodes: unknown[]): void => {
    for (const node of nodes) {
      const element = node as Partial<HtmlElement>

      if (element.type !== 'tag' || !element.tagName) continue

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
 * @param page - VuePress page / VuePress 页面
 * @returns Elements of the contents / 内容中的元素
 */
export const getPageElements = (page: Page): PageElements => ({
  contentRendered: getContentElements(page.contentRendered),
  template: getContentElements(page.sfcBlocks.template?.content ?? ''),
})
