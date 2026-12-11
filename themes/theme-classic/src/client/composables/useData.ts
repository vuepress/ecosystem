import type {
  ThemeDataRef,
  ThemeLocaleDataRef,
} from '@vuepress/plugin-theme-data/client'
import {
  useThemeData,
  useThemeLocaleData,
} from '@vuepress/plugin-theme-data/client'
import type { ClientData } from 'vuepress/client'
import { useData as _useData } from 'vuepress/client'

import type {
  ClassicThemeData,
  ClassicThemeNormalPageFrontmatter,
  ClassicThemePageData,
} from '../../shared/index.js'

/**
 * Data of the classic theme
 *
 * 经典主题的数据
 */
export interface Data<
  PageFrontmatter extends Record<string, unknown> =
    ClassicThemeNormalPageFrontmatter,
  PageData extends Record<string, unknown> = ClassicThemePageData,
> extends Pick<
  ClientData<PageFrontmatter, PageData>,
  | 'frontmatter'
  | 'head'
  | 'headTitle'
  | 'lang'
  | 'layouts'
  | 'page'
  | 'pageComponent'
  | 'pageLayout'
  | 'redirects'
  | 'routeLocale'
  | 'routePath'
  | 'routes'
  | 'site'
  | 'siteLocale'
> {
  /** Theme data / 主题数据 */
  theme: ThemeDataRef<ClassicThemeData>

  /** Theme locale data / 主题多语言配置 */
  themeLocale: ThemeLocaleDataRef<ClassicThemeData>
}

/**
 * Inject the data of the classic theme
 *
 * 注入经典主题的数据
 *
 * @example
 *   import { useData } from '@vuepress/theme-classic/client'
 *
 *   const { page, themeLocale } = useData()
 *
 * @returns The theme data / 主题数据
 */
export const useData = <
  PageFrontmatter extends Record<string, unknown> =
    ClassicThemeNormalPageFrontmatter,
  PageData extends Record<string, unknown> = ClassicThemePageData,
>(): Data<PageFrontmatter, PageData> => ({
  ..._useData<PageFrontmatter, PageData>(),
  theme: useThemeData<ClassicThemeData>(),
  themeLocale: useThemeLocaleData<ClassicThemeData>(),
})
