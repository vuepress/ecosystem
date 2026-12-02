import matter from 'gray-matter'
import type { PageFrontmatter } from 'vuepress'
import { colors, fs, path } from 'vuepress/utils'

import type { LLMPage, LLMState } from './types.js'
import { generateLink, logger } from './utils/index.js'

/**
 * Generate LLM-friendly documentation files for each page
 *
 * @param llmPages - Array of LLM pages to process
 * @param state - State object containing generation options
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
