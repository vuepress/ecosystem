import { stubClientDefines } from '@vuepress/test-utils'
import type { ClientConfig } from 'vuepress/client'

import { resolveThemeLocaleText } from '../../src/shared/locales/index.js'

/**
 * Create the client configs of the plugins and of the theme
 *
 * 创建插件与主题的客户端配置
 *
 * @returns The client configs / 客户端配置
 */
export const createClientConfigs = async (): Promise<ClientConfig[]> => {
  const [{ default: themeDataClientConfig }, { default: themeClientConfig }] =
    await Promise.all([
      import('../../../../plugins/development/plugin-theme-data/src/client/config.js'),
      import('../../src/client/config.js'),
    ])

  return [themeDataClientConfig, themeClientConfig]
}

/**
 * Stub the texts that the theme injects at build time
 *
 * 伪造主题在构建期注入的文案
 *
 * The theme resolves the built-in texts only for the languages of the site
 * locales and injects them with `define`, which a unit test does not run. Pass
 * every language that the test renders, the texts are keyed by language code.
 *
 * 主题只为站点语言解析内置文案并通过 `define` 注入，单元测试不会执行这一过程。传入用例会渲染到的所有语言即可，文案以语言代码为键。
 *
 * @param langs - Languages of the rendered site locales / 用例渲染的站点语言
 */
export const stubThemeTexts = (langs: readonly string[] = ['en-US']): void => {
  stubClientDefines({
    __THEME_TEXTS__: Object.fromEntries(
      langs.map((lang) => [lang, resolveThemeLocaleText(lang)]),
    ),
  })
}
