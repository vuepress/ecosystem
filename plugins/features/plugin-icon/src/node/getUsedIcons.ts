import { getComponentTagNames } from './getComponentTagNames.js'
import type { PageElements } from './getPageElements.js'

/**
 * Get the icons used by the site
 *
 * 获取站点使用的图标
 *
 * Icons are searched in the elements of the rendered content and of the
 * `<template>` block of markdown, both of which hold the `icon` prop of the
 * icon component, either from the icon syntax or from the component being used
 * directly.
 *
 * 图标会在渲染后的内容与 Markdown 的 `<template>` 块的元素中搜索，两者都包含图标组件的 `icon`
 * 属性，它可能来自图标语法，也可能来自直接使用的组件。
 *
 * The elements are returned by `getPageElements`, which parses the content once
 * and shares the tree with the scanner of the component props.
 *
 * 元素由 `getPageElements` 返回，它只解析一次内容，并与组件属性的扫描共用同一棵树。
 *
 * @param pages - Elements of the pages / 页面的元素
 * @param component - Name of the icon component, `'VPIcon'` by default /
 *   图标组件的名称，默认为 `'VPIcon'`
 * @returns Icons in use / 使用中的图标
 */
export const getUsedIcons = (
  pages: PageElements[],
  component = 'VPIcon',
): string[] => {
  const names = getComponentTagNames(component)
  const icons = new Set<string>()

  for (const page of pages) {
    for (const elements of [page.contentRendered, page.template]) {
      for (const { tagName, attribs } of elements) {
        if (!names.has(tagName)) continue

        const { icon } = attribs

        if (icon) icons.add(icon)
      }
    }
  }

  return [...icons]
}
