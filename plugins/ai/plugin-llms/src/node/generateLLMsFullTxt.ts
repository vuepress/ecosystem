import matter from 'gray-matter'
import { millify } from 'millify'
import { estimateTokenCount } from 'tokenx'
import type { PageFrontmatter } from 'vuepress'
import { removeLeadingSlash } from 'vuepress/shared'
import { colors, fs, path } from 'vuepress/utils'

import type { LLMPage, LLMState } from './types.js'
import {
  expandTemplate,
  extractTitle,
  generateLink,
  getSizeOf,
  logger,
} from './utils/index.js'

const PAGE_SEPARATOR = '\n---\n\n'

/**
 * Generate the `llms-full.txt` file with the contents of all pages
 *
 * The pages are joined with a `---` separator, and a `# title` heading is
 * prepended when a page does not start with a title.
 *
 * 生成包含所有页面内容的 `llms-full.txt` 文件
 *
 * 页面之间使用 `---` 分隔；当页面没有以标题开头时，会补上一个 `# title` 标题。
 *
 * @example
 *   await generateLLMsFullTxt(llmPages, state)
 *
 * @param llmPages - LLM pages to include / 要包含的 LLM 页面
 * @param state - LLM generation state / LLM 生成状态
 */
export const generateLLMsFullTxt = async (
  llmPages: LLMPage[],
  state: LLMState,
): Promise<void> => {
  const { app, allLocales, currentLocale } = state
  const llmsFullTxtRelativePath = allLocales
    ? path.join(removeLeadingSlash(currentLocale), 'llms-full.txt')
    : 'llms-full.txt'
  const llmsFullTxtFilePath = app.dir.dest(llmsFullTxtRelativePath)

  const loader = logger.load(`Generating ${llmsFullTxtRelativePath}`)

  try {
    const pageContents = llmPages.map((page) => {
      const metadata: PageFrontmatter = {
        url: generateLink(page.htmlFilePathRelative, state),
      }

      if (page.frontmatter.description && !page.data.autoDesc)
        metadata.description = page.frontmatter.description

      // completion title in markdown content
      const content = extractTitle(page.markdown)
        ? page.markdown
        : `# ${page.title}\n${page.markdown}`

      return matter.stringify(content, metadata)
    })

    const llmsFullTxt = pageContents.join(PAGE_SEPARATOR)

    await fs.mkdir(path.dirname(llmsFullTxtFilePath), { recursive: true })
    await fs.writeFile(llmsFullTxtFilePath, llmsFullTxt, 'utf-8')

    loader.succeed(
      expandTemplate(
        'Generated {file} (~{tokens} tokens, {size}) with {pageCount} documentation links',
        {
          file: colors.cyan(llmsFullTxtRelativePath),
          tokens: colors.bold(millify(estimateTokenCount(llmsFullTxt))),
          size: colors.bold(getSizeOf(llmsFullTxt)),
          pageCount: colors.bold(llmPages.length),
        },
      ),
    )
  } catch (err) {
    loader.fail(
      `Failed to generate ${llmsFullTxtRelativePath}: ${(err as Error).message}`,
    )
    throw err
  }
}
