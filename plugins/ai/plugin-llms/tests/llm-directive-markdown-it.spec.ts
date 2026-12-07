import markdownIt from 'markdown-it'
import { describe, expect, it } from 'vitest'
import { createMarkdown } from 'vuepress/markdown'

import { llmDirectivePlugin } from '../src/node/markdown-it-plugins/llmDirective.js'

const md = markdownIt({ html: true }).use(llmDirectivePlugin)

describe('@vuepress/plugin-llms > llmDirectivePlugin', () => {
  it('should hide llm-only blocks', () => {
    expect(md.render(':::llm-only\nOnly for LLMs.\n:::\n')).toBe('')
  })

  it('should keep llm-exclude blocks without the markers', () => {
    expect(md.render(':::llm-exclude\nOnly for humans.\n:::\n')).toBe(
      '<p>Only for humans.</p>\n',
    )
  })

  it('should hide inline llm-only content', () => {
    expect(md.render('Human :llm-only[LLM note] text.\n')).toBe(
      '<p>Human  text.</p>\n',
    )
  })

  it('should keep inline llm-exclude content', () => {
    expect(md.render('Human :llm-exclude[visible note] text.\n')).toBe(
      '<p>Human visible note text.</p>\n',
    )
  })

  it('should keep inline markdown inside inline llm-exclude', () => {
    expect(md.render(':llm-exclude[**bold**] tail\n')).toBe(
      '<p><strong>bold</strong> tail</p>\n',
    )
  })

  it('should keep the content around directives', () => {
    expect(
      md.render(
        'Before\n\n:::llm-only\nHidden\n:::\n\n:::llm-exclude\nShown\n:::\n\nAfter\n',
      ),
    ).toBe('<p>Before</p>\n<p>Shown</p>\n<p>After</p>\n')
  })

  it('should hide nested content inside llm-only', () => {
    expect(
      md.render('::::llm-only\nHidden\n\n::: tip\nTip\n:::\n::::\n\nVisible\n'),
    ).toBe('<p>Visible</p>\n')
  })

  it('should keep lists intact around directives', () => {
    expect(md.render('- item\n  :llm-only[hidden] tail\n- next\n')).toBe(
      '<ul>\n<li>item\n tail</li>\n<li>next</li>\n</ul>\n',
    )
  })
})

describe('@vuepress/plugin-llms > llmDirectivePlugin > VuePress markdown pipeline', () => {
  const vuepressMd = createMarkdown().use(llmDirectivePlugin)

  it('should hide llm-only blocks', () => {
    expect(vuepressMd.render(':::llm-only\nOnly for LLMs.\n:::\n')).toBe('')
  })

  it('should keep llm-exclude blocks without the markers', () => {
    expect(vuepressMd.render(':::llm-exclude\nOnly for humans.\n:::\n')).toBe(
      '<p>Only for humans.</p>\n',
    )
  })

  it('should support inline directives', () => {
    expect(
      vuepressMd.render('Human :llm-only[hidden] :llm-exclude[shown] text.\n'),
    ).toBe('<p>Human  shown text.</p>\n')
  })
})
