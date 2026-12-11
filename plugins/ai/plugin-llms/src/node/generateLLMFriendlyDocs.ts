import matter from 'gray-matter'
import type { PageFrontmatter } from 'vuepress'
import { colors, fs, path } from 'vuepress/utils'

import type { LLMPage, LLMState } from './types.js'
import { generateLink, logger } from './utils/index.js'

/**
 * Generate LLM-friendly documentation files for each page
 *
 * A Markdown file is written next to the HTML file of every page, with the page
 * `url` and description stored as frontmatter.
 *
 * 为每个页面生成 LLM 友好的文档文件
 *
 * 会在每个页面的 HTML 文件旁写入一个 Markdown 文件，并将页面的 `url` 和描述作为 frontmatter 保存。
 *
 * @example
 *   await generateLLMFriendlyDocs(llmPages, state)
 *
 * @param llmPages - LLM pages to process / 要处理的 LLM 页面
 * @param state - LLM generation state / LLM 生成状态
 */
export const generateLLMFriendlyDocs = async (
  llmPages: LLMPage[],
  state: LLMState,
): Promise<void> => {
  const loader = logger.load(`Generating llm friendly docs`)

  const results = await Promise.all(
    llmPages.map(async (page): Promise<boolean> => {
      const markdownFilePathRelative = page.htmlFilePathRelative.replace(
        /\.html$/u,
        '.md',
      )
      const markdownFilePath = state.app.dir.dest(markdownFilePathRelative)
      const fileLoader = logger.load(
        `Generating ${colors.cyan(markdownFilePathRelative)}`,
      )

      try {
        const metadata: PageFrontmatter = {
          url: generateLink(page.htmlFilePathRelative, {
            ...state,
            linkExtension: '.md',
          }),
        }

        if (page.frontmatter.description && !page.data.autoDesc)
          metadata.description = page.frontmatter.description

        const markdownContent = matter.stringify(page.markdown, metadata)

        await fs.mkdir(path.dirname(markdownFilePath), { recursive: true })
        await fs.writeFile(markdownFilePath, markdownContent, 'utf-8')

        fileLoader.succeed(
          `Generated llm friendly docs - ${colors.cyan(markdownFilePathRelative)}`,
        )

        return true
      } catch (err) {
        fileLoader.fail(
          `Failed to process ${colors.cyan(markdownFilePathRelative)}: ${(err as Error).message}`,
        )

        return false
      }
    }),
  )

  const failedCount = results.filter((success) => !success).length

  if (failedCount > 0) {
    loader.fail(
      `Failed to generate LLM-friendly docs for ${failedCount} of ${llmPages.length} documentation links`,
    )
  } else {
    loader.succeed(
      `Generated LLM-friendly docs for ${llmPages.length} documentation links`,
    )
  }
}
