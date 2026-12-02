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
 * Generate `llms.txt` file with table of contents
 *
 * @param pages - Array of LLM pages to include
 * @param state - State object containing generation options
 * @param options - Template and template getter options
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
