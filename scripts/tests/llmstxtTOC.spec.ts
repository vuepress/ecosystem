import { describe, expect, it } from 'vitest'

import { tocGetter } from '../../docs/.vuepress/configs/llmstxtTOC.js'
import type {
  LLMPage,
  LLMState,
} from '../../plugins/ai/plugin-llms/src/node/types.js'

const state = {
  base: '/',
  linkExtension: '.md',
} as LLMState

/**
 * Create a minimal LLM page with the paths that VuePress resolves
 *
 * A `README.md` page ends with `/` (its html file is `<path>index.html`), while
 * any other page ends with `.html`.
 *
 * @param pagePath - The VuePress page path
 * @param title - The page title
 * @returns A minimal LLM page
 */
const createPage = (pagePath: string, title: string): LLMPage => {
  const relativePath = pagePath.slice(1)

  return {
    path: pagePath,
    title,
    frontmatter: {},
    data: { autoDesc: false },
    htmlFilePathRelative: pagePath.endsWith('/')
      ? `${relativePath}index.html`
      : relativePath,
  } as unknown as LLMPage
}

/**
 * Extract one section of the generated TOC
 *
 * @param toc - The generated TOC
 * @param title - The section title
 * @returns The matching section, or an empty string when it is missing
 */
const getSection = (toc: string, title: string): string => {
  const heading = `### ${title}\n`
  const start = toc.indexOf(heading)

  if (start === -1) return ''

  const end = toc.indexOf('\n### ', start + heading.length)

  return toc.slice(start, end === -1 ? undefined : end)
}

/**
 * Count the occurrences of a literal text
 *
 * @param text - The text to search
 * @param literal - The literal to count
 * @returns The number of occurrences
 */
const countOccurrences = (text: string, literal: string): number =>
  text.split(literal).length - 1

const pages = [
  createPage('/themes/guidelines.html', 'Theme Guidelines'),
  createPage('/themes/default/', 'Default Theme'),
  createPage('/themes/default/config.html', 'Config'),
  createPage('/themes/classic/', 'Classic Theme'),
  createPage('/themes/classic/config.html', 'Config'),
  createPage('/plugins/blog/comment/waline/', 'Waline'),
  createPage('/plugins/blog/comment/waline/config.html', 'Waline Options'),
  createPage('/plugins/markdown/markdown-chart/', 'markdown-chart'),
  createPage('/plugins/markdown/markdown-chart/chartjs.html', 'Chart.js'),
  createPage('/plugins/markdown/revealjs/', 'revealjs'),
  createPage('/plugins/markdown/revealjs/demo.html', 'Slide Demo'),
  createPage('/tools/helper/', '@vuepress/helper'),
  createPage('/tools/helper/client.html', 'Client Related'),
  createPage('/plugins/supported-locales.html', 'Locales'),
]

describe(tocGetter, () => {
  it('places README index pages under themes', () => {
    const themes = getSection(tocGetter(pages, state), 'Themes')

    expect(themes).toContain('- [Default Theme](/themes/default/index.md)')
    expect(themes).toContain('- [Config](/themes/default/config.md)')
    expect(themes).toContain('- [Classic Theme](/themes/classic/index.md)')
    expect(themes.indexOf('/themes/default/index.md')).toBeLessThan(
      themes.indexOf('/themes/default/config.md'),
    )
    expect(themes.indexOf('/themes/default/config.md')).toBeLessThan(
      themes.indexOf('/themes/classic/index.md'),
    )
  })

  it('places README index pages under tools and leaves unknown pages in Others', () => {
    const toc = tocGetter(pages, state)
    const tools = getSection(toc, 'Tools')
    const others = getSection(toc, 'Others')

    expect(tools).toContain('- [@vuepress/helper](/tools/helper/index.md)')
    expect(tools).toContain('- [Client Related](/tools/helper/client.md)')
    expect(others).toContain('- [Locales](/plugins/supported-locales.md)')
    expect(others).not.toContain('/themes/default/')
    expect(others).not.toContain('/themes/classic/')
    expect(others).not.toContain('/tools/helper/')
  })

  it('lists a sidebar-linked README index page only once', () => {
    const toc = tocGetter(pages, state)
    const blog = getSection(toc, 'Blogging Plugins')
    const markdown = getSection(toc, 'Markdown Plugins')

    expect(blog).toContain('- [Waline](/plugins/blog/comment/waline/index.md)')
    expect(blog).toContain(
      '- [Waline Options](/plugins/blog/comment/waline/config.md)',
    )
    expect(countOccurrences(toc, '/plugins/blog/comment/waline/index.md')).toBe(
      1,
    )

    expect(markdown).toContain(
      '- [markdown-chart](/plugins/markdown/markdown-chart/index.md)',
    )
    expect(markdown).toContain(
      '- [revealjs](/plugins/markdown/revealjs/index.md)',
    )
    expect(
      countOccurrences(toc, '/plugins/markdown/markdown-chart/index.md'),
    ).toBe(1)
    expect(countOccurrences(toc, '/plugins/markdown/revealjs/index.md')).toBe(1)
  })

  it('keeps external links in the TOC across repeated calls', () => {
    const first = tocGetter(pages, state)
    const second = tocGetter(pages, state)
    const themes = getSection(second, 'Themes')

    expect(second).toBe(first)
    expect(
      countOccurrences(
        themes,
        '- [Hope Theme](https://theme-hope.vuepress.dev)',
      ),
    ).toBe(1)
    expect(
      countOccurrences(
        themes,
        '- [Plume Theme](https://theme-plume.vuepress.dev)',
      ),
    ).toBe(1)
    expect(
      countOccurrences(
        themes,
        '- [Reco Theme](https://theme-reco.vuepress.dev/en)',
      ),
    ).toBe(1)
  })
})
