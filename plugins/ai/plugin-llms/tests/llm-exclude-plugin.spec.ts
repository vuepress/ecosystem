import markdownIt from 'markdown-it'
import { describe, expect, it } from 'vitest'
import { createMarkdown } from 'vuepress/markdown'

import { llmExcludePlugin } from '../src/node/markdown-it-plugins/llm-exclude.js'

// VuePress enables `html` by default, so the plugin has to handle both the
// `html_block` and the `html_inline` rules of markdown-it.
const md = markdownIt({ html: true }).use(llmExcludePlugin)

describe('@vuepress/plugin-llms > llmExcludePlugin > html enabled', () => {
  it('should render inline empty content', () => {
    expect(md.render('<llm-exclude></llm-exclude>')).toBe('<p></p>\n')
  })

  it('should render inline content', () => {
    expect(md.render('<llm-exclude>foo</llm-exclude>')).toBe('<p>foo</p>\n')
    expect(md.render('<llm-exclude> **foo** </llm-exclude>')).toBe(
      '<p> <strong>foo</strong> </p>\n',
    )
  })

  it('should render inline content inside a paragraph', () => {
    expect(
      md.render('Some text <llm-exclude>human note</llm-exclude> more'),
    ).toBe('<p>Some text human note more</p>\n')
    expect(
      md.render(
        'A <llm-exclude>b</llm-exclude> C <llm-exclude>d</llm-exclude> E',
      ),
    ).toBe('<p>A b C d E</p>\n')
  })

  it('should render standalone block content without blank lines', () => {
    expect(md.render('foo\n\n<llm-exclude>\nbar\n</llm-exclude>')).toBe(
      '<p>foo</p>\n<p>bar</p>\n',
    )

    expect(md.render('<llm-exclude>\nbar\n</llm-exclude>\n\nfoo')).toBe(
      '<p>bar</p>\n<p>foo</p>\n',
    )
  })

  it('should render block content containing markdown', () => {
    expect(
      md.render(
        '<llm-exclude>\n\n## Section for humans\n\nText\n\n</llm-exclude>',
      ),
    ).toBe('<h2>Section for humans</h2>\n<p>Text</p>\n')
  })
})

describe('@vuepress/plugin-llms > llmExcludePlugin > html disabled', () => {
  const mdWithoutHtml = markdownIt().use(llmExcludePlugin)

  it('should render inline content', () => {
    expect(mdWithoutHtml.render('<llm-exclude>foo</llm-exclude>')).toBe(
      '<p>foo</p>\n',
    )
    expect(
      mdWithoutHtml.render(
        'Some text <llm-exclude>human note</llm-exclude> more',
      ),
    ).toBe('<p>Some text human note more</p>\n')
  })

  it('should render standalone block content without blank lines', () => {
    expect(mdWithoutHtml.render('<llm-exclude>\nbar\n</llm-exclude>')).toBe(
      '<p>bar</p>\n',
    )
  })
})

describe('@vuepress/plugin-llms > llmExcludePlugin > VuePress markdown pipeline', () => {
  const vuepressMd = createMarkdown().use(llmExcludePlugin)

  it('should keep the content of a standalone inline tag', () => {
    expect(
      vuepressMd.render(
        'Check the plugin API guide.\n\n<llm-exclude>For humans only</llm-exclude>',
      ),
    ).toBe('<p>Check the plugin API guide.</p>\n<p>For humans only</p>\n')
  })

  it('should keep the content when the tag line interrupts a paragraph', () => {
    expect(
      vuepressMd.render('Some text\n<llm-exclude>foo</llm-exclude>\nmore'),
    ).toBe('<p>Some text</p>\n<p>foo</p>\n<p>more</p>\n')
  })

  it('should not glue content in a tight list', () => {
    expect(
      vuepressMd.render(
        '- foo\n  <llm-exclude>\n  visible\n  </llm-exclude>\n  bar',
      ),
    ).toBe('<ul>\n<li>foo\nvisible\nbar</li>\n</ul>\n')
  })

  it('should keep empty content as an empty paragraph', () => {
    expect(vuepressMd.render('<llm-exclude></llm-exclude>')).toBe('<p></p>\n')
  })

  it('should keep the text after the closing tag on its own line', () => {
    expect(vuepressMd.render('<llm-exclude>\nnote\n</llm-exclude> tail')).toBe(
      '<p>note</p>\n<p>tail</p>\n',
    )
  })

  it('should not glue a line-start inline tag to the next line in a tight list', () => {
    expect(
      vuepressMd.render('- <llm-exclude>human note</llm-exclude>\n  continued'),
    ).toBe('<ul>\n<li>\n\nhuman note\ncontinued</li>\n</ul>\n')
  })

  it('should not glue an inline tag line to the previous line in a tight list', () => {
    expect(vuepressMd.render('- item\n  <llm-exclude>note</llm-exclude>')).toBe(
      '<ul>\n<li>item\nnote\n</li>\n</ul>\n',
    )
  })

  it('should separate lines around an inline tag in a tight list', () => {
    expect(
      vuepressMd.render('- foo\n  <llm-exclude>bar</llm-exclude>\n  baz'),
    ).toBe('<ul>\n<li>foo\nbar\nbaz</li>\n</ul>\n')
  })

  it('should separate lines around a closing tag with trailing text in a tight list', () => {
    expect(
      vuepressMd.render(
        '- <llm-exclude>\n  note\n  </llm-exclude> tail\n  more',
      ),
    ).toBe('<ul>\n<li>\n\nnote\ntail\nmore</li>\n</ul>\n')
  })

  it('should not glue ordered and nested list items', () => {
    expect(vuepressMd.render('1. <llm-exclude>foo</llm-exclude>\n   bar')).toBe(
      '<ol>\n<li>\n\nfoo\nbar</li>\n</ol>\n',
    )
    expect(
      vuepressMd.render('- a\n  - <llm-exclude>foo</llm-exclude>\n    bar'),
    ).toBe('<ul>\n<li>a\n<ul>\n<li>\n\nfoo\nbar</li>\n</ul>\n</li>\n</ul>\n')
  })

  it('should not glue content in a tight list inside a blockquote', () => {
    expect(
      vuepressMd.render('> - <llm-exclude>note</llm-exclude>\n>   more'),
    ).toBe(
      '<blockquote>\n<ul>\n<li>\n\nnote\nmore</li>\n</ul>\n</blockquote>\n',
    )
  })
})
