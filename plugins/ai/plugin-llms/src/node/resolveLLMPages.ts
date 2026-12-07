import matter from 'gray-matter'
import { remark } from 'remark'
import remarkDirective from 'remark-directive'
import type { Plugin } from 'unified'
import { remove as unistRemove } from 'unist-util-remove'
import type { App } from 'vuepress'
import { path } from 'vuepress/utils'

import type { LlmsPluginOptions } from './options.js'
import {
  remarkImportCode,
  remarkInclude,
  remarkLlmDirective,
} from './remark-plugins/index.js'
import type { LLMPage } from './types.js'

/**
 * Remove HTML from markdown AST
 *
 * @returns Unified plugin to remove HTML nodes from markdown AST
 */
export const cleanMarkdown: Plugin = () => (tree) => {
  unistRemove(tree, { type: 'html' })

  return tree
}

type ResolveLLMPagesBaseOptions = Required<
  Pick<LlmsPluginOptions, 'filter' | 'stripHTML' | 'transformMarkdown'>
>

interface ResolveLLMPagesOptions extends ResolveLLMPagesBaseOptions {
  currentLocale: string
}

interface ResolveLLMPagesForLocalesOptions extends ResolveLLMPagesBaseOptions {
  locales: string[]
}

/**
 * Process the content of one page into an LLM page
 *
 * @param app - VuePress app instance
 * @param page - Page to process
 * @param content - Markdown content without frontmatter
 * @param options - Processing options
 * @returns Processed LLM page
 */
const processPage = async (
  app: App,
  page: App['pages'][number],
  content: string,
  {
    stripHTML,
    transformMarkdown,
  }: Required<Pick<LlmsPluginOptions, 'stripHTML' | 'transformMarkdown'>>,
): Promise<LLMPage> => {
  const remarkInstance = remark().use(remarkDirective).use(remarkLlmDirective)

  // Adapt the plugin-markdown-include
  if (app.options.markdown.include) {
    remarkInstance.use(
      remarkInclude(path.dirname(page.filePath!), {
        resolvePath: (filepath) => filepath,
        deep: false,
        resolveLinkPath: true,
        resolveImagePath: true,
        useComment: true,
        ...app.options.markdown.include,
      }),
    )
  }

  // Adapt the built-in plugin markdown-import-code
  if (app.options.markdown.importCode !== false) {
    remarkInstance.use(
      remarkImportCode(
        path.dirname(page.filePath!),
        app.options.markdown.importCode ?? {},
      ),
    )
  }

  if (stripHTML) remarkInstance.use(cleanMarkdown)

  const result = await remarkInstance.process(content)

  page.markdown = transformMarkdown(String(result), page)

  return page as LLMPage
}

/**
 * Resolve and filter pages for a set of locales with a single traversal
 *
 * @param app - VuePress app instance
 * @param options - Locales, filtering and processing options
 * @returns Pages grouped by locale and sorted by path
 */
export const resolveLLMPagesForLocales = async (
  app: App,
  {
    locales,
    stripHTML,
    filter,
    transformMarkdown,
  }: ResolveLLMPagesForLocalesOptions,
): Promise<Map<string, LLMPage[]>> => {
  const localeSet = new Set(locales)
  const candidates: {
    page: App['pages'][number]
    content: string
    localePath: string
  }[] = []

  for (const page of app.pages) {
    if (
      // not in the requested locales
      !localeSet.has(page.pathLocale) ||
      // non-markdown pages
      !page.filePath?.endsWith('.md') ||
      // disabled
      page.frontmatter.llmstxt === false ||
      // filtered
      !filter(page)
    )
      continue

    const { content } = matter(page.content)

    // Ignore empty pages
    if (!content.trim()) continue

    candidates.push({ page, content, localePath: page.pathLocale })
  }

  const pagesByLocale = new Map<string, LLMPage[]>(
    locales.map((localePath) => [localePath, []]),
  )

  const processedPages = await Promise.all(
    candidates.map(async ({ page, content, localePath }) => ({
      localePath,
      page: await processPage(app, page, content, {
        stripHTML,
        transformMarkdown,
      }),
    })),
  )

  for (const { localePath, page } of processedPages)
    pagesByLocale.get(localePath)?.push(page)

  // Sort pages by path for better organization
  for (const pages of pagesByLocale.values())
    pages.sort((a, b) => a.path.localeCompare(b.path))

  return pagesByLocale
}

/**
 * Resolve and filter pages for LLM processing
 *
 * @param app - VuePress app instance
 * @param options - Filtering and processing options
 * @returns Array of LLM pages
 */
export const resolveLLMPages = async (
  app: App,
  options: ResolveLLMPagesOptions,
): Promise<LLMPage[]> =>
  (
    await resolveLLMPagesForLocales(app, {
      ...options,
      locales: [options.currentLocale],
    })
  ).get(options.currentLocale) ?? []
