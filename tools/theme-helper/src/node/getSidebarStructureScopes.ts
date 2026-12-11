import { isPlainObject, isString } from '@vuepress/helper'

import { resolveDirectoryScope, resolveGroupScope } from '../shared/index.js'

/**
 * Options of `getSidebarStructureScopes`
 *
 * `getSidebarStructureScopes` 的选项
 */
export interface SidebarStructureScopesOptions {
  /**
   * Theme data, with the root options and the locale options
   *
   * 主题数据，包含根配置与多语言配置
   */
  themeData: object

  /**
   * Key of the children field of a group item, `items` for the default theme
   * and `children` for the classic theme
   *
   * 分组条目中子项的字段名，默认主题为 `items`，经典主题为 `children`
   *
   * @default 'items'
   */
  childrenKey?: string

  /**
   * Key of the prefix field of a group item, `base` for the default theme and
   * `prefix` for the classic theme
   *
   * 分组条目中前缀的字段名，默认主题为 `base`，经典主题为 `prefix`
   *
   * @default 'base'
   */
  prefixKey?: string
}

/**
 * Get the prefix of a group item
 *
 * A prefix of another type is treated as an empty prefix.
 *
 * 获取分组条目的前缀
 *
 * 其它类型的前缀会被视为空前缀。
 *
 * @param value - The prefix value / 前缀值
 * @returns The prefix / 前缀
 */
const getPrefix = (value: unknown): string => (isString(value) ? value : '')

const collectScopes = (
  sidebar: unknown,
  prefix: string,
  scopes: Set<string>,
  {
    childrenKey,
    prefixKey,
  }: Required<Pick<SidebarStructureScopesOptions, 'childrenKey' | 'prefixKey'>>,
): void => {
  if (sidebar === 'structure') {
    scopes.add(prefix)
    return
  }

  if (Array.isArray(sidebar)) {
    for (const item of sidebar) {
      if (!isPlainObject(item)) continue

      const itemPrefix = resolveGroupScope(getPrefix(item[prefixKey]), prefix)
      const children: unknown = (item as Record<string, unknown>)[childrenKey]

      if (children === 'structure') scopes.add(itemPrefix)
      else if (Array.isArray(children))
        collectScopes(children, itemPrefix, scopes, { childrenKey, prefixKey })
    }

    return
  }

  if (isPlainObject(sidebar)) {
    for (const [key, value] of Object.entries(sidebar)) {
      // the keys of the multi-sidebar map are route scopes, so they are
      // resolved from the site root, like the client does
      const keyScope = resolveDirectoryScope(key)

      // a group is a value with a prefix and children, e.g.
      // `{ '/guide/': { base: '/guide/', items: 'structure' } }`
      if (isPlainObject(value)) {
        const groupScope = resolveGroupScope(
          getPrefix((value as Record<string, unknown>)[prefixKey]),
          keyScope,
        )
        const children: unknown = (value as Record<string, unknown>)[
          childrenKey
        ]

        if (children === 'structure') {
          scopes.add(groupScope)
        } else if (Array.isArray(children)) {
          collectScopes(children, groupScope, scopes, {
            childrenKey,
            prefixKey,
          })
        }
      } else if (value === 'structure') {
        scopes.add(keyScope)
      } else if (Array.isArray(value)) {
        collectScopes(value, keyScope, scopes, { childrenKey, prefixKey })
      }
    }
  }
}

/**
 * Get the route scopes whose sidebar should be generated from the file
 * structure
 *
 * The theme data is resolved like the client does: the root options are merged
 * with the matching locale options.
 *
 * 获取需要根据文件结构生成侧边栏的路由范围
 *
 * 主题数据会像客户端一样解析：根配置与匹配的多语言配置合并。
 *
 * @example
 *   import { getSidebarStructureScopes } from '@vuepress/theme-helper'
 *
 *   const scopes = getSidebarStructureScopes({ themeData })
 *
 * @param options - Options of the function / 函数的选项
 * @returns The normalized route scopes, e.g. `['/', '/guide/']` / 规范化后的路由范围，例如
 *   `['/', '/guide/']`
 */
export const getSidebarStructureScopes = ({
  themeData,
  childrenKey = 'items',
  prefixKey = 'base',
}: SidebarStructureScopesOptions): string[] => {
  const { locales, ...rootData } = themeData as {
    sidebar?: unknown
    locales?: Record<string, { sidebar?: unknown } | undefined>
  }
  const scopes = new Set<string>()
  const localeDataMap = new Map<string, { sidebar?: unknown } | undefined>()

  for (const [path, data] of Object.entries(locales ?? {}))
    localeDataMap.set(resolveDirectoryScope(path), data)

  const localePaths = new Set<string>(['/', ...localeDataMap.keys()])

  for (const localePath of localePaths) {
    const localeData = localeDataMap.get(localePath)
    const sidebar = localeData?.sidebar ?? rootData.sidebar

    collectScopes(sidebar, localePath, scopes, { childrenKey, prefixKey })
  }

  return [...scopes]
}
