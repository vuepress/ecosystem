import type { App, LocaleConfig } from 'vuepress/core'

import type {
  RedirectBehaviorOptions,
  RedirectPluginLocaleData,
} from '../../shared/index.js'

/**
 * Options of `@vuepress/plugin-redirect`
 *
 * The redirect map is built from the `redirectFrom` frontmatter of every page
 * and from the `config` option.
 *
 * `@vuepress/plugin-redirect` 的选项
 *
 * 重定向映射由每个页面的 `redirectFrom` frontmatter 与 `config` 选项共同构建。
 */
export interface RedirectPluginOptions extends RedirectBehaviorOptions {
  /**
   * Redirect mapping
   *
   * Additional redirects from a path or URL to its target.
   *
   * 重定向映射
   *
   * 从路径或 URL 到目标地址的额外重定向。
   *
   * @default {}
   */
  config?: Record<string, string> | ((app: App) => Record<string, string>)

  /**
   * How to switch to the visitor's preferred locale
   *
   * `direct` redirects immediately, while `modal` and `popup` ask the visitor
   * before switching.
   *
   * 如何切换到访问者的首选语言
   *
   * `direct` 会立即重定向，`modal` 和 `popup` 会在切换前询问访问者。
   *
   * @default false
   */
  switchLocale?: 'direct' | 'modal' | 'popup' | false

  /**
   * Locale paths and the languages they serve
   *
   * This overrides the `lang` of the site locales when matching the visitor's
   * preferred languages.
   *
   * 语言路径及其服务的语言
   *
   * 在匹配访问者的首选语言时，它会覆盖站点多语言配置中的 `lang`。
   */
  localeConfig?: Record<string, string[] | string>

  /**
   * Locale data of the redirect component
   *
   * The built-in locale data is used when this option is omitted.
   *
   * 重定向组件的多语言数据
   *
   * 省略该选项时使用内置的多语言数据。
   *
   * @default The built-in locale data
   */
  locales?: LocaleConfig<RedirectPluginLocaleData>
}
