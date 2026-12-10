import { addViteOptimizeDepsExclude } from '@vuepress/helper'
import { activeHeaderLinksPlugin } from '@vuepress/plugin-active-header-links'
import { backToTopPlugin } from '@vuepress/plugin-back-to-top'
import { copyCodePlugin } from '@vuepress/plugin-copy-code'
import { gitPlugin } from '@vuepress/plugin-git'
import { linksCheckPlugin } from '@vuepress/plugin-links-check'
import { markdownHintPlugin } from '@vuepress/plugin-markdown-hint'
import { markdownTabPlugin } from '@vuepress/plugin-markdown-tab'
import { mediumZoomPlugin } from '@vuepress/plugin-medium-zoom'
import { nprogressPlugin } from '@vuepress/plugin-nprogress'
import { palettePlugin } from '@vuepress/plugin-palette'
import { prismjsPlugin } from '@vuepress/plugin-prismjs'
import { seoPlugin } from '@vuepress/plugin-seo'
import { sitemapPlugin } from '@vuepress/plugin-sitemap'
import { themeDataPlugin } from '@vuepress/plugin-theme-data'
import {
  createSidebarStructureHelper,
  extendsPageData,
} from '@vuepress/theme-helper'
import type { SidebarSorter } from '@vuepress/theme-helper'
import type { Theme } from 'vuepress/core'
import { isPlainObject, isString } from 'vuepress/shared'
import type { TemplateRenderer } from 'vuepress/utils'
import { fs, getDirname, path, templateRenderer } from 'vuepress/utils'

import type { ClassicThemeLocaleOptions } from '../shared/index.js'
import type { ClassicThemePluginsOptions } from './typings.js'
import {
  assignDefaultLocaleOptions,
  resolveMarkdownHintLocales,
  stripSiteWideLocaleOptions,
} from './utils/index.js'

const __dirname = import.meta.dirname || getDirname(import.meta.url)

// oxlint-disable-next-line node/no-top-level-await
const [componentFiles, composableFiles, utilFiles] = await Promise.all([
  fs.readdir(path.resolve(__dirname, '../client/components')),
  fs.readdir(path.resolve(__dirname, '../client/composables')),
  fs.readdir(path.resolve(__dirname, '../client/utils')),
])

/**
 * Whether the Git plugin should collect a page data option
 *
 * The data is collected only when the root option or any locale enables it,
 * because a page collects its git data once for all locales. A locale falls
 * back to the root value, matching the client which resolves the merged theme
 * locale data with the root data as the fallback.
 *
 * 判断是否需要让 Git 插件收集某个页面数据选项
 *
 * 只有当根配置或任意语言配置启用该选项时才会收集，因为页面的 Git 数据是所有语言共用的。
 * 语言配置会回退到根配置，这与客户端使用合并后的主题语言数据、其中根数据作为回退的行为一致。
 *
 * @param key - Page data option / 页面数据选项
 * @param options - Theme locale options / 主题语言配置项
 * @returns Whether to collect the option / 是否收集该选项
 */
const resolveGitDataOption = (
  key: 'contributors' | 'lastUpdated',
  options: ClassicThemeLocaleOptions,
): boolean => {
  const rootValue = options[key] ?? true

  return (
    rootValue ||
    Object.values(options.locales ?? {}).some(
      (locale) => locale[key] ?? rootValue,
    )
  )
}

/**
 * Create the build template renderer which injects the color mode options
 *
 * The values are baked into the HTML at build time, so the inline script of the
 * template can apply them before the first paint instead of waiting for the
 * client-side hydration.
 *
 * 创建注入色彩模式配置的构建模板渲染器
 *
 * 这些值在构建期写入 HTML，因此模板里的内联脚本可以在首屏渲染前应用它们，而不必等待客户端 hydration。
 *
 * @param options - Theme options / 主题配置项
 * @returns The template renderer / 模板渲染器
 */
const createTemplateBuildRenderer =
  (options: ClassicThemeOptions): TemplateRenderer =>
  (template, context) =>
    templateRenderer(
      template
        .replace(
          'data-color-mode="auto"',
          () => `data-color-mode="${options.colorMode ?? 'auto'}"`,
        )
        .replace(
          'data-color-mode-switch="true"',
          () => `data-color-mode-switch="${options.colorModeSwitch !== false}"`,
        ),
      context,
    )

export interface ClassicThemeOptions extends ClassicThemeLocaleOptions {
  /** Deployed hostname */
  hostname?: string

  /**
   * Sorters of the sidebar generated from the file structure
   *
   * It is a site-wide option, a value in a locale config is ignored.
   *
   * 由文件结构生成的侧边栏的排序器
   *
   * 该配置项为站点级配置，写在语言配置中会被忽略。
   *
   * @default ['readme', 'order', 'title', 'filename']
   */
  sidebarSorter?: SidebarSorter

  /** To avoid confusion with the root `plugins` option, we use `themePlugins` */
  themePlugins?: ClassicThemePluginsOptions
}

/**
 * Create the classic theme, the former default theme of VuePress
 *
 * 创建经典主题，它是 VuePress 之前的默认主题
 *
 * @example
 *   import { classicTheme } from '@vuepress/theme-classic'
 *   import { defineUserConfig } from 'vuepress'
 *
 *   export default defineUserConfig({
 *     theme: classicTheme({}),
 *   })
 *
 * @param options - Theme options / 主题配置项
 * @returns The theme plugin / 主题插件
 */
export const classicTheme = ({
  hostname,
  themePlugins = {},
  sidebarSorter,
  ...localeOptions
}: ClassicThemeOptions = {}): Theme => {
  assignDefaultLocaleOptions(localeOptions)

  const themeData = stripSiteWideLocaleOptions(localeOptions)

  const sidebarHelper = createSidebarStructureHelper({
    themeData,
    childrenKey: 'children',
    prefixKey: 'prefix',
    sorter: sidebarSorter,
  })

  return {
    name: '@vuepress/theme-classic',

    userStyle: '.vuepress/styles/index.scss',

    templateBuild: path.resolve(__dirname, '../../templates/build.html'),

    templateBuildRenderer: createTemplateBuildRenderer(localeOptions),

    alias: {
      // use alias to make all components replaceable
      ...Object.fromEntries(
        componentFiles
          .filter((file) => file.endsWith('.vue'))
          .map((file) => [
            `@theme/${file}`,
            path.resolve(__dirname, '../client/components', file),
          ]),
      ),
      // use alias to make all composables replaceable
      ...Object.fromEntries(
        composableFiles
          .filter((file) => file.endsWith('.js'))
          .map((file) => [
            `@theme/${file.slice(0, -3)}`,
            path.resolve(__dirname, '../client/composables', file),
          ]),
      ),
      // use alias to make all utils replaceable
      ...Object.fromEntries(
        utilFiles
          .filter((file) => file.endsWith('.js'))
          .map((file) => [
            `@theme/${file.slice(0, -3)}`,
            path.resolve(__dirname, '../client/utils', file),
          ]),
      ),
    },

    clientConfigFile: path.resolve(__dirname, '../client/config.js'),

    extendsBundlerOptions: (bundlerOptions, app) => {
      // ensure theme alias is not optimized by Vite
      addViteOptimizeDepsExclude(bundlerOptions, app, '@theme')
    },

    extendsPage: (page) => {
      extendsPageData(page)

      // save icon into route meta to generate navbar and sidebar
      if (isString(page.frontmatter.icon))
        page.routeMeta.icon = page.frontmatter.icon
    },

    plugins: [
      // @vuepress/plugin-active-header-link
      (themePlugins.activeHeaderLinks ?? true)
        ? activeHeaderLinksPlugin({
            // should greater than page transition duration
            delay: 300,
          })
        : [],

      // @vuepress/plugin-back-to-top
      (themePlugins.backToTop ?? true)
        ? backToTopPlugin(
            isPlainObject(themePlugins.backToTop) ? themePlugins.backToTop : {},
          )
        : [],

      // @vuepress/plugin-copy-code
      (themePlugins.copyCode ?? true)
        ? copyCodePlugin({
            ...(isPlainObject(themePlugins.copyCode)
              ? themePlugins.copyCode
              : {}),
          })
        : [],

      // @vuepress/plugin-markdown-container
      (themePlugins.hint ?? true)
        ? markdownHintPlugin({
            locales: resolveMarkdownHintLocales(localeOptions),
            ...(isPlainObject(themePlugins.hint) ? themePlugins.hint : {}),
          })
        : [],

      // @vuepress/plugin-git
      (themePlugins.git ?? true)
        ? gitPlugin({
            createdTime: false,
            updatedTime: resolveGitDataOption('lastUpdated', localeOptions),
            contributors: resolveGitDataOption('contributors', localeOptions),
            // the theme renders neither the changelog nor its data, so it is
            // only collected when the user explicitly enables it
            changelog: false,
            ...(isPlainObject(themePlugins.git) ? themePlugins.git : {}),
          })
        : [],

      // @vuepress/plugin-links-check
      (themePlugins.linksCheck ?? true)
        ? linksCheckPlugin(
            isPlainObject(themePlugins.linksCheck)
              ? themePlugins.linksCheck
              : {},
          )
        : [],

      // @vuepress/plugin-medium-zoom
      (themePlugins.mediumZoom ?? true) ? mediumZoomPlugin() : [],

      // @vuepress/plugin-nprogress
      (themePlugins.nprogress ?? true) ? nprogressPlugin() : [],

      // @vuepress/plugin-palette
      palettePlugin({ preset: 'sass' }),

      // @vuepress/plugin-prismjs
      (themePlugins.prismjs ?? true)
        ? prismjsPlugin(
            isPlainObject(themePlugins.prismjs) ? themePlugins.prismjs : {},
          )
        : [],

      // @vuepress/plugin-seo
      hostname && (themePlugins.seo ?? true)
        ? seoPlugin({
            hostname,
            ...(isPlainObject(themePlugins.seo) ? themePlugins.seo : {}),
          })
        : [],

      // @vuepress/plugin-sitemap
      hostname && (themePlugins.sitemap ?? true)
        ? sitemapPlugin({
            hostname,
            ...(isPlainObject(themePlugins.sitemap)
              ? themePlugins.sitemap
              : {}),
          })
        : [],

      // @vuepress/plugin-markdown-tab
      (themePlugins.tab ?? true)
        ? markdownTabPlugin(
            isPlainObject(themePlugins.tab)
              ? themePlugins.tab
              : { codeTabs: true, tabs: true },
          )
        : [],

      // @vuepress/plugin-theme-data
      themeDataPlugin({ themeData }),
    ],

    // the client reads the sidebar generated from the file structure from a
    // generated module, which must exist even when no sidebar uses
    // `'structure'`, so the data is always prepared
    onPrepared: (app) => sidebarHelper.prepare(app),

    onWatched: (app, watchers): void => {
      sidebarHelper.watch(app, watchers)
    },
  }
}
