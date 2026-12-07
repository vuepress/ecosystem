import type { App } from 'vuepress/core'

import { getPageElements } from './getPageElements.js'
import { getScannedIcons } from './getScannedIcons.js'
import { getUsedIcons } from './getUsedIcons.js'
import type { IconPluginOptions } from './options.js'

/**
 * Get the icons to bundle for the offline mode
 *
 * 获取离线模式需要打包的图标
 *
 * The contents of every page are parsed once, so that the icon syntax and the
 * component props are read from the same tree.
 *
 * 每个页面的内容只会解析一次，因此图标语法与组件属性读取的是同一棵树。
 *
 * @param app - VuePress app / VuePress 应用
 * @param options - Plugin options / 插件选项
 * @returns Icons to bundle / 需要打包的图标
 */
export const getIconsToBundle = async (
  app: App,
  { component = 'VPIcon', scan }: IconPluginOptions,
): Promise<string[]> => {
  const pages = app.pages.map(getPageElements)

  return [
    ...getUsedIcons(pages, component),
    ...(await getScannedIcons(app, scan, pages)),
  ]
}
