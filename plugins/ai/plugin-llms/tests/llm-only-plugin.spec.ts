import markdownIt from 'markdown-it'
import { describe, expect, it } from 'vitest'
import { createMarkdown } from 'vuepress/markdown'

import { llmOnlyPlugin } from '../src/node/markdown-it-plugins/llm-only.js'

// VuePress enables `html` by default, so the plugin has to handle both the
// `html_block` and the `html_inline` rules of markdown-it.
const md = markdownIt({ html: true }).use(llmOnlyPlugin)

describe('@vuepress/plugin-llms > llmOnlyPlugin > html enabled', () => {
  it('should render inline empty content', () => {
    expect(md.render('<llm-only></llm-only>')).toBe('')
  })

  it('should render inline content', () => {
    expect(md.render(`<llm-only>foo</llm-only>\n\nbar`)).toBe('<p>bar</p>\n')
    expect(md.render(`foo\n\n<llm-only>bar</llm-only>`)).toBe('<p>foo</p>\n')
  })

  it('should remove inline content inside a paragraph', () => {
    expect(md.render('Some text <llm-only>LLM note</llm-only> more')).toBe(
      '<p>Some text  more</p>\n',
    )
    expect(
      md.render('A <llm-only>b</llm-only> C <llm-only>d</llm-only> E'),
    ).toBe('<p>A  C  E</p>\n')
  })

  it('should render block content', () => {
    expect(md.render(`<llm-only>\n</llm-only>`)).toBe('')
    expect(md.render(`foo\n\n<llm-only>\nbar\n</llm-only>`)).toBe(
      '<p>foo</p>\n',
    )
    expect(md.render(`<llm-only>\nbar\n</llm-only>\n\nfoo`)).toBe(
      '<p>foo</p>\n',
    )
  })

  it('should remove block content separated by blank lines', () => {
    expect(
      md.render(
        '<llm-only>\n\n## Section for LLMs\n\nText\n\n</llm-only>\n\nfoo',
      ),
    ).toBe('<p>foo</p>\n')
  })
})

describe('@vuepress/plugin-llms > llmOnlyPlugin > html disabled', () => {
  const mdWithoutHtml = markdownIt().use(llmOnlyPlugin)

  it('should render inline content', () => {
    expect(mdWithoutHtml.render(`<llm-only>foo</llm-only>\n\nbar`)).toBe(
      '<p>bar</p>\n',
    )
    expect(
      mdWithoutHtml.render('Some text <llm-only>LLM note</llm-only> more'),
    ).toBe('<p>Some text  more</p>\n')
  })

  it('should render block content', () => {
    expect(mdWithoutHtml.render(`<llm-only>\nbar\n</llm-only>`)).toBe('')
  })
})

describe('@vuepress/plugin-llms > llmOnlyPlugin > VuePress markdown pipeline', () => {
  const vuepressMd = createMarkdown().use(llmOnlyPlugin)

  it('should remove a standalone inline tag', () => {
    expect(
      vuepressMd.render(
        'Check the plugin API guide.\n\n<llm-only>For LLMs only</llm-only>',
      ),
    ).toBe('<p>Check the plugin API guide.</p>\n')
  })

  it('should handle multiple inline tags on the same line', () => {
    expect(
      vuepressMd.render(
        'Check the plugin API guide.\n\n<llm-only>For LLMs only</llm-only> <llm-only>Another note</llm-only>',
      ),
    ).toBe('<p>Check the plugin API guide.</p>\n')
  })

  it('should keep the text after the closing tag', () => {
    expect(vuepressMd.render('<llm-only>hidden</llm-only> visible')).toBe(
      '<p>visible</p>\n',
    )
  })

  it('should not glue content in a tight list', () => {
    expect(
      vuepressMd.render('- foo\n  <llm-only>\n  hidden\n  </llm-only>\n  bar'),
    ).toBe('<ul>\n<li>foo\nbar</li>\n</ul>\n')
  })

  it('should not glue a line-start inline tag to the next line in a tight list', () => {
    expect(
      vuepressMd.render('- foo\n  <llm-only>hidden</llm-only> tail\n  bar'),
    ).toBe('<ul>\n<li>foo\ntail\nbar</li>\n</ul>\n')
  })

  it('should not glue trailing text to the next line after a block tag', () => {
    expect(
      vuepressMd.render('- <llm-only>\n  hidden\n  </llm-only> tail\n  more'),
    ).toBe('<ul>\n<li>\n\ntail\nmore</li>\n</ul>\n')
  })

  it('should keep tags inside inline code visible', () => {
    expect(
      vuepressMd.render(
        '<llm-only>hidden</llm-only> use `<llm-only>x</llm-only>` in code',
      ),
    ).toBe(
      '<p>use <code v-pre>&lt;llm-only&gt;x&lt;/llm-only&gt;</code> in code</p>\n',
    )
  })
})
