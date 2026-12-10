import {
  codeBlockTitle,
  collapsedLines,
  lineNumbers,
} from '@vuepress/highlighter-helper'
import { createTestMarkdown } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'
import type { Markdown } from 'vuepress/markdown'

/**
 * Create a markdown instance whose fence renderer wraps the code in a language
 * div, which is the shape produced by the syntax highlighter plugins.
 *
 * 创建一个 fence 渲染器会把代码包裹在 language div 中的 markdown 实例，这与语法高亮插件产出的结构一致。
 *
 * @returns A markdown-it instance with a highlighter-like fence renderer /
 *   带有类高亮器 fence 渲染器的 markdown-it 实例
 */
const createHighlighterMarkdown = (): Markdown => {
  const md = createTestMarkdown()

  md.renderer.rules.fence = (tokens, index): string => {
    const token = tokens[index]
    const lang = token.info.trim().split(/\s+/u)[0] || 'text'

    return `<div class="language-${lang}"><pre><code class="language-${lang}">${md.utils.escapeHtml(token.content)}</code></pre></div>`
  }

  return md
}

const resolveSkipLine = (info: string): boolean | undefined =>
  info.includes('skip') ? false : undefined

/**
 * Create a markdown instance whose fence renderer renders the code element with
 * a different attribute order and no language class on that element.
 *
 * A custom fence renderer is allowed to emit any shape of markup, so the code
 * helpers must locate the rendered code by the element itself instead of by a
 * fixed attribute prefix.
 *
 * 创建一个 fence 渲染器的 code 元素属性顺序不同、且该元素上没有 language 类的 markdown 实例。
 *
 * 自定义 fence 渲染器可以输出任意结构，因此代码辅助函数必须按元素本身定位渲染后的代码， 而不是按固定的属性前缀定位。
 *
 * @returns A markdown-it instance with a custom fence renderer / 带有自定义 fence
 *   渲染器的 markdown-it 实例
 */
const createCustomRendererMarkdown = (): Markdown => {
  const md = createTestMarkdown()

  md.renderer.rules.fence = (tokens, index): string => {
    const token = tokens[index]
    const lang = token.info.trim().split(/\s+/u)[0] || 'text'
    const content = md.utils.escapeHtml(token.content.replace(/\n$/u, ''))

    return `<div class="language-${lang}"><pre><code data-lang="${lang}" class="hl">${content}</code></pre></div>`
  }

  return md
}

/**
 * Create a markdown instance whose fence renderer does not render a code
 * element at all.
 *
 * 创建一个 fence 渲染器完全不输出 code 元素的 markdown 实例。
 *
 * @returns A markdown-it instance with a fence renderer without code element /
 *   带有不输出 code 元素的 fence 渲染器的 markdown-it 实例
 */
const createCodeElementlessMarkdown = (): Markdown => {
  const md = createTestMarkdown()

  md.renderer.rules.fence = (tokens, index): string => {
    const token = tokens[index]
    const lang = token.info.trim().split(/\s+/u)[0] || 'text'

    return `<div class="language-${lang}"><pre>${md.utils.escapeHtml(token.content)}</pre></div>`
  }

  return md
}

describe(codeBlockTitle, () => {
  it('wraps a titled code block with a title bar', () => {
    const md = createTestMarkdown()

    md.use(codeBlockTitle)

    const html = md.render('```js title="a.js"\nconst a = 1\n```', {})

    expect(html).toContain('class="vp-code-block-with-title"')
    expect(html).toContain('data-title="a.js"')
    expect(html).toContain('<span>a.js</span>')
  })

  it('escapes the title taken from the fence info', () => {
    const md = createTestMarkdown()

    md.use(codeBlockTitle)

    const title = '</span><img src=x onerror=alert(1)>'
    const html = md.render(`\`\`\`js title="${title}"\nconst a = 1\n\`\`\``, {})

    expect(html).not.toContain('<img')
    expect(html).toContain(
      'data-title="&lt;/span&gt;&lt;img src=x onerror=alert(1)&gt;"',
    )
    expect(html).toContain(
      '<span>&lt;/span&gt;&lt;img src=x onerror=alert(1)&gt;</span>',
    )
  })

  it('escapes an entity-encoded title from the fence info', () => {
    const md = createTestMarkdown()

    md.use(codeBlockTitle)

    const html = md.render(
      '```js title="&quot;&gt;&lt;img src=x onerror=alert(1)&gt;"\nconst a = 1\n```',
      {},
    )

    expect(html).not.toContain('<img')
    expect(html).toContain(
      'data-title="&quot;&gt;&lt;img src=x onerror=alert(1)&gt;"',
    )
  })

  it('does not treat an empty title as the following attributes', () => {
    const md = createTestMarkdown()

    md.use(codeBlockTitle)

    const html = md.render('```js title="" other="foo"\nconst a = 1\n```', {})

    expect(html).not.toContain('vp-code-block-with-title')
  })

  it('leaves a code block without a title untouched', () => {
    const md = createTestMarkdown()

    md.use(codeBlockTitle)

    const html = md.render('```js\nconst a = 1\n```', {})

    expect(html).not.toContain('vp-code-block-with-title')
    expect(html).not.toContain('vp-code-block-title-bar')
  })

  it('does nothing when the option is disabled', () => {
    const md = createTestMarkdown()

    md.use(codeBlockTitle, { codeBlockTitle: false })

    const html = md.render('```js title="a.js"\nconst a = 1\n```', {})

    expect(html).not.toContain('vp-code-block-with-title')
  })

  it('uses a custom title render function', () => {
    const md = createTestMarkdown()

    md.use(codeBlockTitle, {
      codeBlockTitle: (title): string => `<header>${title}</header>`,
    })

    const html = md.render('```js title="a.js"\nconst a = 1\n```', {})

    expect(html).toContain('<header>a.js</header>')
    expect(html).not.toContain('vp-code-block-with-title')
  })
})

describe(lineNumbers, () => {
  it('adds a line numbers wrapper to every code block by default', () => {
    const md = createHighlighterMarkdown()

    md.use(lineNumbers)

    const html = md.render('```js\nconst a = 1\nconst b = 2\n```', {})

    expect(html).toContain('line-numbers-mode')
    expect(html).toContain('<div class="vp-line-numbers" aria-hidden="true"')
    expect(html).toContain('counter-reset:line-number 0')
    expect(html).toContain('<div class="line-number"></div>')
  })

  it('starts the counter from the value of the mark', () => {
    const md = createHighlighterMarkdown()

    md.use(lineNumbers)

    const html = md.render('```js :line-numbers=10\nconst a = 1\n```', {})

    expect(html).toContain('counter-reset:line-number 9')
  })

  it('skips a code block marked with no-line-numbers', () => {
    const md = createHighlighterMarkdown()

    md.use(lineNumbers)

    const html = md.render('```js :no-line-numbers\nconst a = 1\n```', {})

    expect(html).not.toContain('line-numbers-mode')
  })

  it('does nothing when the option is disabled', () => {
    const md = createHighlighterMarkdown()

    md.use(lineNumbers, { lineNumbers: false })

    const html = md.render('```js\nconst a = 1\n```', {})

    expect(html).not.toContain('line-numbers-mode')
  })

  it('completely disables line numbers when the option is `disable`', () => {
    const md = createHighlighterMarkdown()

    md.use(lineNumbers, { lineNumbers: 'disable' })

    // even a code block that explicitly asks for line numbers is left untouched
    const html = md.render('```js :line-numbers\nconst a = 1\n```', {})

    expect(html).not.toContain('line-numbers-mode')
    expect(html).not.toContain('line-numbers')
  })

  it('supports a custom fence renderer without inline language class', () => {
    const md = createCustomRendererMarkdown()

    md.use(lineNumbers, { lineNumbers: true })

    const html = md.render(
      '```js\nconst a = 1\nconst b = 2\nconst c = 3\n```',
      {},
    )

    expect(html.match(/<div class="line-number"><\/div>/gu)?.length).toBe(3)
  })

  it('honors a custom resolve function', () => {
    const md = createHighlighterMarkdown()

    md.use(lineNumbers, {
      lineNumbers: true,
      resolveLineNumbers: resolveSkipLine,
    })

    expect(md.render('```js skip\nconst a = 1\n```', {})).not.toContain(
      'line-numbers-mode',
    )
    expect(md.render('```js\nconst a = 1\n```', {})).toContain(
      'line-numbers-mode',
    )
  })
})

describe(collapsedLines, () => {
  it('collapses a code block that reaches the threshold', () => {
    const md = createHighlighterMarkdown()

    md.use(collapsedLines, { collapsedLines: 2 })

    const html = md.render(
      '```js\nconst a = 1\nconst b = 2\nconst c = 3\n```',
      {},
    )

    expect(html).toContain('has-collapsed-lines collapsed')
    expect(html).toContain('--vp-collapsed-lines:2;')
    expect(html).toContain(
      '<div class="vp-collapsed-lines" role="button" tabindex="0" aria-expanded="false" aria-label="Expand code block"></div>',
    )
  })

  it('renders the collapsed lines toggle as a button', () => {
    const md = createHighlighterMarkdown()

    md.use(collapsedLines, { collapsedLines: 2 })

    const html = md.render(
      '```js\nconst a = 1\nconst b = 2\nconst c = 3\n```',
      {},
    )

    expect(html).toContain('role="button"')
    expect(html).toContain('tabindex="0"')
    expect(html).toContain('aria-expanded="false"')
    expect(html).toContain('aria-label="Expand code block"')
  })

  it('supports a custom fence renderer without inline language class', () => {
    const md = createCustomRendererMarkdown()

    md.use(collapsedLines, { collapsedLines: 3 })

    const html = md.render(
      '```js\nconst a = 1\nconst b = 2\nconst c = 3\nconst d = 4\nconst e = 5\n```',
      {},
    )

    expect(html).toContain('has-collapsed-lines collapsed')
    expect(html).toContain('--vp-collapsed-lines:3;')
  })

  it('falls back to the raw code when no code element is rendered', () => {
    const md = createCodeElementlessMarkdown()

    md.use(collapsedLines, { collapsedLines: 3 })

    const html = md.render(
      '```js\nconst a = 1\nconst b = 2\nconst c = 3\nconst d = 4\nconst e = 5\n```',
      {},
    )

    expect(html).toContain('has-collapsed-lines collapsed')
  })

  it('leaves a short code block untouched', () => {
    const md = createHighlighterMarkdown()

    md.use(collapsedLines, { collapsedLines: 20 })

    const html = md.render('```js\nconst a = 1\n```', {})

    expect(html).not.toContain('has-collapsed-lines')
  })

  it('uses the threshold from the mark', () => {
    const md = createHighlighterMarkdown()

    md.use(collapsedLines, { collapsedLines: true })

    const html = md.render('```js :collapsed-lines=2\nconst a = 1\n```', {})

    expect(html).toContain('--vp-collapsed-lines:2;')
  })

  it('skips a code block marked with no-collapsed-lines', () => {
    const md = createHighlighterMarkdown()

    md.use(collapsedLines, { collapsedLines: 2 })

    const html = md.render(
      '```js :no-collapsed-lines\nconst a = 1\nconst b = 2\nconst c = 3\n```',
      {},
    )

    expect(html).not.toContain('has-collapsed-lines')
  })

  it('does nothing when the option is disabled', () => {
    const md = createHighlighterMarkdown()

    md.use(collapsedLines, { collapsedLines: 'disable' })

    const html = md.render(
      '```js\nconst a = 1\nconst b = 2\nconst c = 3\n```',
      {},
    )

    expect(html).not.toContain('has-collapsed-lines')
  })
})
