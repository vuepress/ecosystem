import type { App } from 'vuepress/core'

import { parseComponentFields } from './extractIconsFromComponents.js'
import { getComponentFieldsTagNames } from './getComponentFieldsTagNames.js'
import { getComponentTagNames } from './getComponentTagNames.js'
import { getPageElements } from './getPageElements.js'
import { getScannedIcons } from './getScannedIcons.js'
import { getUsedIcons } from './getUsedIcons.js'
import type { IconPluginOptions } from './options.js'

/**
 * Get the icons to bundle for the offline mode
 *
 * 获取离线模式需要打包的图标
 *
 * The content of a page is parsed at most once, and only when it holds one of
 * the icon components, so that the icon syntax and the component props are read
 * from the same tree.
 *
 * 页面内容最多只会解析一次，且仅当页面包含某个图标组件时才会解析，因此图标语法与组件属性读取的是同一棵树。
 *
 * @param app - VuePress app / VuePress 应用
 * @param options - Plugin options / 插件选项
 * @returns Icons to bundle / 需要打包的图标
 */
export const getIconsToBundle = async (
  app: App,
  { component = 'VPIcon', scan }: IconPluginOptions,
): Promise<string[]> => {
  // the elements of the icon syntax and of the component props are read from
  // the same tree, so the tag names of both are merged
  const tags = new Set([
    ...getComponentTagNames(component),
    ...getComponentFieldsTagNames(parseComponentFields(scan?.components ?? [])),
  ])
  const pages = app.pages.map((page) => getPageElements(page, { tags }))

  return [
    ...getUsedIcons(pages, component),
    ...(await getScannedIcons(app, scan, pages)),
  ]
}
