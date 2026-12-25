import { keys } from '@vuepress/helper'
import type { Plugin } from 'vuepress/core'
import { removeEndingSlash } from 'vuepress/shared'

import { DEFAULT_LLMSTXT_TEMPLATE, PLUGIN_NAME } from './constants.js'
import { generateLLMFriendlyDocs } from './generateLLMFriendlyDocs.js'
import { generateLLMsFullTxt } from './generateLLMsFullTxt.js'
import { generateLLMsTxt } from './generateLLMsTxt.js'
import { llmExcludePlugin, llmOnlyPlugin } from './markdown-it-plugins/index.js'
import type { LlmsPluginOptions } from './options.js'
import { resolveLLMPagesForLocales } from './resolveLLMPages.js'
import type { LLMPage, LLMState } from './types.js'
import { logger } from './utils/index.js'

/**
 * Plugin to generate LLM-friendly documentation files
 *
 * It generates `llms.txt`, `llms-full.txt` and LLM-friendly Markdown pages
 * during the build.
 *
 * 用于生成 LLM 友好文档文件的插件
 *
 * 它会在构建期间生成 `llms.txt`、`llms-full.txt` 以及 LLM 友好的 Markdown 页面。
 *
 * @example
 *   import { llmsPlugin } from '@vuepress/plugin-llms'
 *
 *   export default defineUserConfig({
 *     plugins: [
 *       llmsPlugin({
 *         domain: 'https://example.com',
 *         llmsTxt: true,
 *         llmsFullTxt: true,
 *       }),
 *     ],
 *   })
 *
 * @param options - Plugin options, `{}` by default / 插件选项，默认为 `{}`
 * @returns VuePress plugin object / VuePress 插件对象
 */
export const llmsPlugin =
  (options: LlmsPluginOptions = {}): Plugin =>
  (app) => {
    if (app.env.isDebug) logger.info('Options: ', options)

    return {
      name: PLUGIN_NAME,

      extendsMarkdown: (md) => {
        md.use(llmOnlyPlugin)
        md.use(llmExcludePlugin)
      },

      onGenerated: async () => {
        const {
          domain,
          llmsTxt = true,
          llmsFullTxt = true,
          llmsPageTxt = true,
          filter = (): boolean => true,
          stripHTML = true,
          transformMarkdown = (content: string): string => content,
          llmsTxtTemplate = DEFAULT_LLMSTXT_TEMPLATE,
          llmsTxtTemplateGetter = {},
          locale = '/',
        } = options

        const linkExtension = llmsPageTxt ? '.md' : '.html'
        const { locales, ...base } = app.siteData
        const targetLocales =
          locale === 'all'
            ? // Generate llms for all locales
              keys(app.siteData.locales)
            : // Generate llms for the specified locale
              [locale]

        // Resolve pages once for every requested locale
        const pagesByLocale = await resolveLLMPagesForLocales(app, {
          locales: targetLocales,
          stripHTML,
          filter,
          transformMarkdown,
        })

        const generateLLM = async (
          localePath: string,
          llmPages: LLMPage[],
        ): Promise<void> => {
          const llmState: LLMState = {
            app,
            base: app.options.base,
            domain: domain ? removeEndingSlash(domain) : undefined,
            linkExtension,
            currentLocale: localePath,
            siteLocale: {
              ...base,
              ...locales[localePath],
            },
            allLocales: locale === 'all',
          }

          if (llmsTxt) {
            await generateLLMsTxt(llmPages, llmState, {
              llmsTxtTemplate,
              llmsTxtTemplateGetter,
            })
          }

          if (llmsFullTxt) await generateLLMsFullTxt(llmPages, llmState)

          if (llmsPageTxt) await generateLLMFriendlyDocs(llmPages, llmState)
        }

        await Promise.all(
          targetLocales.map((localePath) =>
            generateLLM(localePath, pagesByLocale.get(localePath) ?? []),
          ),
        )
      },
    }
  }
