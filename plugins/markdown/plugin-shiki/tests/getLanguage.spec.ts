import markdownIt from 'markdown-it'
import type { MarkdownIt } from 'markdown-it'
import { describe, expect, it, vi } from 'vitest'
import type { App } from 'vuepress'

import {
  createMarkdownFilePathGetter,
  createShikiHighlighter,
  getHighLightFunction,
} from '../src/node/markdown/index.js'
import { logger } from '../src/node/utils.js'

/**
 * Create a markdown instance with a real Shiki highlighter
 *
 * @returns Markdown-it instance / markdown-it 实例
 */
const createMarkdown = async (): Promise<MarkdownIt> => {
  const { highlighter, loadLang } = await createShikiHighlighter({} as App)
  const md = markdownIt()

  md.options.highlight = getHighLightFunction(
    highlighter,
    {},
    [],
    loadLang,
    createMarkdownFilePathGetter(md),
  )

  return md
}

const unknownLanguageFence = '```not-a-language\nconst a = 1\n```\n'

describe('unknown language warnings', () => {
  it('should warn once for each markdown instance', async () => {
    const warn = vi.spyOn(logger, 'warn').mockImplementation(() => {})

    const firstMarkdown = await createMarkdown()
    const secondMarkdown = await createMarkdown()

    firstMarkdown.render(unknownLanguageFence)
    firstMarkdown.render(unknownLanguageFence)
    secondMarkdown.render(unknownLanguageFence)

    // A single markdown instance warns once for the same language, but a new
    // instance must warn again instead of inheriting the state of the process.
    expect(warn).toHaveBeenCalledTimes(2)

    vi.restoreAllMocks()
  })
})

describe('loadLang', () => {
  it('should load a grammar that becomes available through a parent language', async () => {
    const { loadLang } = await createShikiHighlighter({} as App)

    expect(loadLang('vue-directives')).toBe(false)
    expect(loadLang('vue')).toBe(true)
    expect(loadLang('vue-directives')).toBe(true)
  })
})
