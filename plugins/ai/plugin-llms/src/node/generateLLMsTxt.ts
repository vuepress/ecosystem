import { entries, fromEntries } from '@vuepress/helper'
import { millify } from 'millify'
import { estimateTokenCount } from 'tokenx'
import { isFunction, removeLeadingSlash } from 'vuepress/shared'
import { colors, fs, path } from 'vuepress/utils'

import type { LlmsPluginOptions } from './options.js'
import { defaultTemplateGetter } from './templateGetter.js'
import type { LLMPage, LLMState } from './types.js'
import { expandTemplate, getSizeOf, logger } from './utils/index.js'

type GenerateLLMsTxtOptions = Required<
  Pick<LlmsPluginOptions, 'llmsTxtTemplate' | 'llmsTxtTemplateGetter'>
>

/**
 * Generate the `llms.txt` file with the table of contents
 *
 * The template is expanded with the variables provided by the template getters,
 * and the file is written to the locale directory when generating for all
 * locales.
 *
 * 生成包含目录的 `llms.txt` 文件
 *
 * 使用模板取值函数提供的变量展开模板；当为所有语言环境生成时，文件会写入对应的语言环境目录。
 *
 * @example
 *   await generateLLMsTxt(llmPages, state, {
 *     llmsTxtTemplate: DEFAULT_LLMSTXT_TEMPLATE,
 *     llmsTxtTemplateGetter: {},
 *   })
 *
 * @param pages - LLM pages to include / 要包含的 LLM 页面
 * @param state - LLM generation state / LLM 生成状态
 * @param options - Template and template getter options / 模板与模板取值函数配置项
 */
export const generateLLMsTxt = async (
  pages: LLMPage[],
  state: LLMState,
  { llmsTxtTemplate, llmsTxtTemplateGetter }: GenerateLLMsTxtOptions,
): Promise<void> => {
  const { app, allLocales, currentLocale } = state
  const llmsTxtRelativePath = allLocales
    ? path.join(removeLeadingSlash(currentLocale), 'llms.txt')
    : 'llms.txt'
  const llmsTxtFilePath = app.dir.dest(llmsTxtRelativePath)

  const loader = logger.load(`Generating ${llmsTxtRelativePath}`)

  try {
    const llmsTxtTemplateData = fromEntries(
      entries({
        ...defaultTemplateGetter,
        ...llmsTxtTemplateGetter,
      }).map(([key, value]) => [
        key,
        isFunction(value) ? value(pages, state) : value,
      ]),
    )
    const llmsTxt = expandTemplate(llmsTxtTemplate, llmsTxtTemplateData)

    await fs.mkdir(path.dirname(llmsTxtFilePath), { recursive: true })
    await fs.writeFile(llmsTxtFilePath, llmsTxt, 'utf-8')

    loader.succeed(
      expandTemplate(
        'Generated {file} (~{tokens} tokens, {size}) with {pageCount} documentation links',
        {
          file: colors.cyan(llmsTxtRelativePath),
          tokens: colors.bold(millify(estimateTokenCount(llmsTxt))),
          size: colors.bold(getSizeOf(llmsTxt)),
          pageCount: colors.bold(pages.length),
        },
      ),
    )
  } catch (err) {
    loader.fail(
      `Failed to generate ${llmsTxtRelativePath}: ${(err as Error).message}`,
    )
    throw err
  }
}
