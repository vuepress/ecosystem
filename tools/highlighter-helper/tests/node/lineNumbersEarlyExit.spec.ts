import { lineNumbers } from '@vuepress/highlighter-helper'
import { createTestMarkdown } from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'
import type { Markdown } from 'vuepress/markdown'

import type { resolveRenderedCodeLines as resolveRenderedCodeLinesFn } from '../../src/node/utils/resolveRenderedCodeLines.js'
import { resolveRenderedCodeLines } from '../../src/node/utils/resolveRenderedCodeLines.js'

vi.mock(
  import('../../src/node/utils/resolveRenderedCodeLines.js'),
  async (importOriginal) => {
    const actual = await importOriginal<{
      resolveRenderedCodeLines: typeof resolveRenderedCodeLinesFn
    }>()

    return {
      ...actual,
      resolveRenderedCodeLines: vi.fn<typeof resolveRenderedCodeLinesFn>(
        actual.resolveRenderedCodeLines,
      ),
    }
  },
)

const createHighlighterMarkdown = (): Markdown => {
  const md = createTestMarkdown()

  md.renderer.rules.fence = (tokens, index): string => {
    const token = tokens[index]
    const lang = token.info.trim().split(/\s+/u)[0] || 'text'

    return `<div class="language-${lang}"><pre><code class="language-${lang}">${md.utils.escapeHtml(token.content)}</code></pre></div>`
  }

  return md
}

describe(lineNumbers, () => {
  it('skips rendered line resolution when the block disables line numbers', () => {
    const resolveLines = vi.mocked(resolveRenderedCodeLines)

    resolveLines.mockClear()

    const md = createHighlighterMarkdown()

    md.use(lineNumbers)

    const html = md.render('```js :no-line-numbers\nconst a = 1\n```', {})

    expect(html).not.toContain('line-numbers-mode')
    expect(resolveLines).not.toHaveBeenCalled()
  })

  it('skips rendered line resolution when line numbers are globally disabled', () => {
    const resolveLines = vi.mocked(resolveRenderedCodeLines)

    resolveLines.mockClear()

    const md = createHighlighterMarkdown()

    md.use(lineNumbers, { lineNumbers: false })

    const html = md.render('```js\nconst a = 1\n```', {})

    expect(html).not.toContain('line-numbers-mode')
    expect(resolveLines).not.toHaveBeenCalled()
  })

  it('resolves rendered lines when the block enables line numbers', () => {
    const resolveLines = vi.mocked(resolveRenderedCodeLines)

    resolveLines.mockClear()

    const md = createHighlighterMarkdown()

    md.use(lineNumbers, { lineNumbers: false })

    const html = md.render('```js :line-numbers\nconst a = 1\n```', {})

    expect(html).toContain('line-numbers-mode')
    expect(resolveLines).toHaveBeenCalledTimes(1)
  })
})
