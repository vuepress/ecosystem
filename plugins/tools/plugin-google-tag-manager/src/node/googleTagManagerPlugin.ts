import type { Plugin, PluginObject } from 'vuepress/core'
import { logger } from 'vuepress/utils'

/**
 * The valid pattern of a Google Tag Manager container ID
 *
 * Google 跟踪代码管理器容器 ID 的合法格式
 */
const GTM_ID_PATTERN = /^GTM-[A-Z0-9]+$/u

/**
 * Serialize a value as a JavaScript string literal for an inline script
 *
 * 将值序列化为内联脚本可用的 JavaScript 字符串字面量
 *
 * @param value - The value to serialize / 要序列化的值
 * @returns The string literal, with `<` escaped / 转义 `<` 后的字符串字面量
 */
const stringifyInlineScript = (value: string): string =>
  JSON.stringify(value).replaceAll('<', String.raw`\u003c`)

/**
 * Options for `@vuepress/plugin-google-tag-manager`
 *
 * `@vuepress/plugin-google-tag-manager` 插件选项
 */
export interface GoogleTagManagerPluginOptions {
  /**
   * The container ID of Google Tag Manager, which must match `GTM-[A-Z0-9]+`
   *
   * Google 跟踪代码管理器容器 ID，必须匹配 `GTM-[A-Z0-9]+`
   */
  id: string
}

/**
 * Google Tag Manager plugin
 *
 * Google 跟踪代码管理器插件
 *
 * Inject the Google Tag Manager container script into the site
 *
 * 将 Google 跟踪代码管理器容器脚本注入站点
 *
 * @example
 *   import { googleTagManagerPlugin } from '@vuepress/plugin-google-tag-manager'
 *
 *   export default {
 *     plugins: [
 *       googleTagManagerPlugin({
 *         id: 'GTM-XXXXXXXXXX',
 *       }),
 *     ],
 *   }
 */
export const googleTagManagerPlugin =
  (options: GoogleTagManagerPluginOptions): Plugin =>
  (app) => {
    const plugin: PluginObject = {
      name: '@vuepress/plugin-google-tag-manager',
    }

    if (!options.id) {
      logger.warn(`[${plugin.name}] 'id' is required`)
      return plugin
    }

    if (!GTM_ID_PATTERN.test(options.id)) {
      logger.warn(
        `[${plugin.name}] 'id' should be a Google Tag Manager container ID matching 'GTM-[A-Z0-9]+', but received ${JSON.stringify(options.id)}`,
      )
      return plugin
    }

    // enable plugin in build mode or debug mode
    if (app.env.isBuild || app.env.isDebug) {
      return {
        ...plugin,

        onInitialized: () => {
          app.siteData.head.push([
            'script',
            {},
            `\
((w,d,s,l,i)=>{\
w[l]=w[l]||[];\
w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});\
var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';\
j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;\
f.parentNode.insertBefore(j,f);\
})(window,document,'script','dataLayer',${stringifyInlineScript(options.id)});\
`,
          ])
        },
      }
    }

    return plugin
  }
