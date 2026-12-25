import {
  codeBlockTitle as codeBlockTitlePlugin,
  collapsedLines as collapsedLinesPlugin,
  lineNumbers as lineNumbersPlugin,
} from '@vuepress/highlighter-helper'
import markdownIt from 'markdown-it'
import type { MarkdownIt } from 'markdown-it'
import { describe, expect, it, vi } from 'vitest'

import type { PrismjsPluginOptions } from '../src/node/index.js'
import { highlightPlugin, preWrapperPlugin } from '../src/node/index.js'
import { resolveHighlighter } from '../src/node/resolveHighlighter.js'

const codeFence = '```'

const createMarkdown = ({
  preWrapper = true,
  lineNumbers = true,
  collapsedLines = false,
  codeBlockTitle = true,
  ...options
}: PrismjsPluginOptions = {}): MarkdownIt => {
  const md = markdownIt()

  md.options.highlight = (code, lang): string => {
    const highlighter = resolveHighlighter(lang)
    return highlighter?.(code) || ''
  }
  md.use(highlightPlugin, options)
  md.use(preWrapperPlugin, { preWrapper })
  if (preWrapper) {
    md.use(lineNumbersPlugin, {
      lineNumbers,
      removeLastLine: true,
    })
    md.use(collapsedLinesPlugin, {
      collapsedLines,
      removeLastLine: true,
    })
    md.use(codeBlockTitlePlugin, {
      codeBlockTitle,
    })
  }
  return md
}

describe('@vuepress/plugin-prismjs > markdown fence preWrapper', () => {
  describe('plugin options', () => {
    const source = `\
${codeFence}
Raw text
${codeFence}

${codeFence}ts
const foo = 'foo'

function bar () {
  return 1024
}
${codeFence}

${codeFence}ts{1,2}
const foo = 'foo'

function bar () {
  return 1024
}
${codeFence}

${codeFence}ts title="config/foo.ts" foo="foo" {1,2-4,5-5}
const foo = 'foo'

function bar () {
  return 1024
}

const baz = () => {
  return 2048
}
${codeFence}

${codeFence}{{ inlineCode }}${codeFence}
`

    it('should process code fences with default options', () => {
      const md = createMarkdown()

      expect(md.render(source)).toMatchSnapshot()
    })

    it('should disable `highlightLines`', () => {
      const md = createMarkdown({
        highlightLines: false,
      })

      expect(md.render(source)).toMatchSnapshot()
    })

    it('should disable `lineNumbers`', () => {
      const md = createMarkdown({
        lineNumbers: false,
      })

      expect(md.render(source)).toMatchSnapshot()
    })

    it('should enable `lineNumbers` according to number of code lines', () => {
      const md = createMarkdown({
        lineNumbers: 4,
      })

      expect(md.render(source)).toMatchSnapshot()
    })

    it('should disable `preWrapper`', () => {
      const md = createMarkdown({
        preWrapper: false,
      })

      expect(md.render(source)).toMatchSnapshot()
    })

    it('should always disable `lineNumbers` if `preWrapper` is disabled', () => {
      const mdWithLineNumbers = createMarkdown({
        lineNumbers: true,
        preWrapper: false,
      })
      const mdWithoutLineNumbers = createMarkdown({
        lineNumbers: false,
        preWrapper: false,
      })

      expect(mdWithLineNumbers.render(source)).toBe(
        mdWithoutLineNumbers.render(source),
      )
    })

    it('should always disable `collapsedLines` if `preWrapper` is disabled', () => {
      const mdWithCollapsedLines = createMarkdown({
        collapsedLines: 3,
        preWrapper: false,
      })
      const mdWithoutCollapsedLines = createMarkdown({
        collapsedLines: false,
        preWrapper: false,
      })

      expect(mdWithCollapsedLines.render(source)).toBe(
        mdWithoutCollapsedLines.render(source),
      )
    })
  })

  describe(':line-numbers / :no-line-numbers', () => {
    const source = `\
${codeFence}
Raw text
${codeFence}

${codeFence}:line-numbers
Raw text
${codeFence}

${codeFence}:no-line-numbers
Raw text
${codeFence}

${codeFence}ts
const foo = 'foo'

function bar () {
  return 1024
}
${codeFence}

${codeFence}ts:line-numbers
const foo = 'foo'

function bar () {
  return 1024
}
${codeFence}

${codeFence}ts:no-line-numbers
const foo = 'foo'

function bar () {
  return 1024
}
${codeFence}

${codeFence}ts{1,2}
const foo = 'foo'

function bar () {
  return 1024
}
${codeFence}

${codeFence}ts{1,2}:line-numbers
const foo = 'foo'

function bar () {
  return 1024
}
${codeFence}

${codeFence}ts title="config/foo.ts" foo="foo" {1,2}:no-line-numbers
const foo = 'foo'

function bar () {
  return 1024
}
${codeFence}
`

    it('should work properly if `lineNumbers` is enabled by default', () => {
      const md = createMarkdown({
        lineNumbers: true,
      })

      expect(md.render(source)).toMatchSnapshot()
    })

    it('should work properly if `lineNumbers` is disabled by default', () => {
      const md = createMarkdown({
        lineNumbers: false,
      })

      expect(md.render(source)).toMatchSnapshot()
    })

    it('should work properly if `lineNumbers` is set to a number by default', () => {
      const md = createMarkdown({
        lineNumbers: 4,
      })

      expect(md.render(source)).toMatchSnapshot()
    })
  })

  describe(':line-numbers=number', () => {
    const source = `\
${codeFence}ts:line-numbers=2
const line2 = 'line 2'
const line3 = 'line 3'
${codeFence}

${codeFence}ts{2,3}:line-numbers=3
const line3 = 'line 3'
const line4 = 'line 4'
const line5 = 'line 5'
${codeFence}

${codeFence}ts title="config/foo.ts" foo="foo" {1,2}:line-numbers=10
const line10 = 'line 10'
const line11 = 'line 11'
${codeFence}
`

    it('should work properly if `lineNumbers` is enabled by default', () => {
      const md = createMarkdown({
        lineNumbers: true,
      })

      expect(md.render(source)).toMatchSnapshot()
    })

    it('should work properly if `lineNumbers` is disabled by default', () => {
      const md = createMarkdown({
        lineNumbers: false,
      })

      expect(md.render(source)).toMatchSnapshot()
    })

    it('should work properly if `lineNumbers` is set to a number by default', () => {
      const md = createMarkdown({
        lineNumbers: 4,
      })

      expect(md.render(source)).toMatchSnapshot()
    })
  })

  describe('syntax highlighting', () => {
    const source = `\
${codeFence}
Raw text
${codeFence}

${codeFence}js
const foo = 'foo'

function bar () {
  return 1024
}
${codeFence}

${codeFence}ts
const foo: string = 'foo'

function bar (): number {
  return 1024
}
${codeFence}

${codeFence}vue-html
<template>
  <div>msg: {{msg}}</div>
</template>
<script setup lang="ts">
const msg = 'hello world';
</script>
${codeFence}
`

    it('should work if highlighted code is wrapped with `<pre>`', () => {
      const highlight = vi.fn<(code: string, lang: string) => string>(
        (code, lang) =>
          `<pre><code>highlighted code: ${code}, lang: ${lang}</code></pre>`,
      )
      const md = createMarkdown()

      md.options.highlight = highlight

      expect(md.render(source)).toMatchSnapshot()
      expect(highlight).toHaveBeenCalledTimes(4)
    })

    it('should work if highlighted code is not wrapped with `<pre>`', () => {
      const highlight = vi.fn<(code: string, lang: string) => string>(
        (code, lang) => `highlighted code: ${code}, lang: ${lang}`,
      )
      const md = createMarkdown()

      md.options.highlight = highlight

      expect(md.render(source)).toMatchSnapshot()
      expect(highlight).toHaveBeenCalledTimes(4)
    })
  })

  describe('highlight notation', () => {
    it('should highlight notation', () => {
      const source = `\
${codeFence}js /grault/
const foo = 'foo' // [!code hl]
const bar = 'bar' // [!code focus]
const baz = 'baz' // [!code ++]
const qux = 'qux' // [!code --]
const quux = 'quux' // [!code error]
const corge = 'corge' // [!code warning]
// [!code word:foo]
const grault = 'foo'
${codeFence}
`
      const md = createMarkdown({
        notationDiff: true,
        notationErrorLevel: true,
        notationFocus: true,
        notationHighlight: true,
        notationWordHighlight: true,
      })

      expect(md.render(source)).toMatchSnapshot()
    })

    it('should focus lines with inline markers in diff blocks', () => {
      const source = `\
${codeFence}diff
 const a = 1
-const b = 2 // [!code focus]
+const b = 3 // [!code focus]
 const c = 4
${codeFence}
`
      const md = createMarkdown({ notationFocus: true })
      const result = md.render(source)
      const lineChunk = (text: string): string => {
        const index = result.indexOf(text)

        return result.slice(
          result.lastIndexOf('<span class="line', index),
          index,
        )
      }

      expect(lineChunk('const a = 1')).not.toContain('has-focus')
      // the focus class must be injected into the token spans of the line
      expect(lineChunk('const b = 2')).toContain('has-focus token line">')
      expect(lineChunk('const b = 3')).toContain('has-focus token line">')
      expect(lineChunk('const c = 4')).not.toContain('has-focus')
    })

    it('should focus the line after a standalone marker in diff blocks', () => {
      const source = `\
${codeFence}diff
 const a = 1
-const b = 2
+const b = 3
// [!code focus]
 const c = 4
${codeFence}
`
      const md = createMarkdown({ notationFocus: true })
      const result = md.render(source)
      const lineChunk = (text: string): string => {
        const index = result.indexOf(text)

        return result.slice(
          result.lastIndexOf('<span class="line', index),
          index,
        )
      }

      expect(result).not.toContain('[!code focus]')
      expect(lineChunk('const a = 1')).not.toContain('has-focus')
      expect(lineChunk('const c = 4')).toContain('has-focus token line">')
    })

    it('should focus lines after a removed marker before inline markers', () => {
      const source = `\
${codeFence}diff
// [!code focus]
 const a = 1
-const b = 2 // [!code focus]
+const b = 3 // [!code focus]
 const c = 4
${codeFence}
`
      const md = createMarkdown({ notationFocus: true })
      const result = md.render(source)
      const lineChunk = (text: string): string => {
        const index = result.indexOf(text)

        return result.slice(
          result.lastIndexOf('<span class="line', index),
          index,
        )
      }

      expect(lineChunk('const a = 1')).toContain('has-focus token line">')
      expect(lineChunk('const b = 2')).toContain('has-focus token line">')
      expect(lineChunk('const b = 3')).toContain('has-focus token line">')
      expect(lineChunk('const c = 4')).not.toContain('has-focus')
    })

    it('should not duplicate the focus class in diff blocks', () => {
      const source = `\
${codeFence}diff
// [!code focus:2]
-const b = 2 // [!code focus]
 const c = 4
${codeFence}
`
      const md = createMarkdown({ notationFocus: true })
      const result = md.render(source)
      const index = result.indexOf('const b = 2')

      expect(result).not.toContain('has-focus has-focus')
      expect(
        result.slice(result.lastIndexOf('<span class="line', index), index),
      ).toContain('has-focus token line">')
    })

    it('should focus lines containing markers of disabled notations', () => {
      const source = `\
${codeFence}js
// [!code focus:2]
// [!code highlight]
const a = 1
${codeFence}
`
      const md = createMarkdown({ notationFocus: true })
      const result = md.render(source)

      // the disabled highlight marker stays visible, and it is a line of the
      // focus range so it must be focused as well
      expect(result).toContain('[!code highlight]')
      expect([
        ...result.matchAll(/<span class="line has-focus">/gu),
      ]).toHaveLength(2)
    })
  })

  describe('render whitespace', () => {
    const source = `\
${codeFence}
function foo () {  return 'foo'  \n}
${codeFence}
${codeFence}js :whitespace
function foo () {
\tconst foo = 'foo'
\tif (foo === 'foo') {
\t\treturn 'bar'
\t}
\treturn 'foo'
}
${codeFence}
${codeFence}js :whitespace=boundary
function foo () {
  const foo = 'foo'  \n  return 'foo'  \n}
${codeFence}
${codeFence}js :whitespace=trailing
function foo () {
  const foo = 'foo'  \n  return 'foo'  \n}
}
${codeFence}
${codeFence}js :whitespace=all
function foo () {
  const foo = 'foo'  \n  return 'foo'
}
`

    it('should work whitespace with default options', () => {
      const md = createMarkdown()

      expect(md.render(source)).toMatchSnapshot()
    })

    it('should work whitespace with `all` option', () => {
      const md = createMarkdown({ whitespace: 'all' })

      expect(md.render(source)).toMatchSnapshot()
    })

    it('should work whitespace with `boundary` option', () => {
      const md = createMarkdown({ whitespace: 'boundary' })

      expect(md.render(source)).toMatchSnapshot()
    })

    it('should work whitespace with `trailing` option', () => {
      const md = createMarkdown({ whitespace: 'trailing' })

      expect(md.render(source)).toMatchSnapshot()
    })

    it('should work whitespace with `false` option', () => {
      const md = createMarkdown({ whitespace: false })

      expect(md.render(source)).toMatchSnapshot()
    })
  })

  describe(':collapsed-lines / :no-collapsed-lines / :collapsed-lines=[number]', () => {
    const genLines = (length: number): string =>
      Array.from({ length })
        .map((_, i) => `const line${i + 1} = 'line ${i + 1}`)
        .join('\n')

    const source = `\
${codeFence}ts
${genLines(10)}
${codeFence}

${codeFence}ts
${genLines(20)}
${codeFence}

${codeFence}ts :collapsed-lines
${genLines(20)}
${codeFence}

${codeFence}ts :no-collapsed-lines
${genLines(20)}
${codeFence}

${codeFence}ts :no-collapsed-lines=12
${genLines(20)}
${codeFence}
`

    it('should work properly if `collapsedLines` is disabled by default', () => {
      const md = createMarkdown({ collapsedLines: false })

      expect(md.render(source)).toMatchSnapshot()
    })

    it('should work properly if `collapsedLines` is enabled', () => {
      const md = createMarkdown({ collapsedLines: true })

      expect(md.render(source)).toMatchSnapshot()
    })

    it('should work properly if `collapsedLines` is set to a number', () => {
      const md = createMarkdown({ collapsedLines: 10 })

      expect(md.render(source)).toMatchSnapshot()
    })
  })

  describe('fence info escaping', () => {
    // The fence info is author input: it must not break out of the generated
    // attributes.
    const payloads = [
      {
        name: 'tag',
        payload: 'ts"><svg/onload=alert(1)>',
        escaped: 'ts&quot;&gt;&lt;svg/onload=alert(1)&gt;',
      },
      {
        name: 'quote',
        payload: 'ts"onmouseover="alert(1)',
        escaped: 'ts&quot;onmouseover=&quot;alert(1)',
      },
    ]

    it.each(payloads)(
      'should escape the language class of a $name payload when `preWrapper` is enabled',
      ({ escaped, payload }) => {
        const md = createMarkdown()
        const result = md.render(
          `${codeFence}${payload}\nRaw text\n${codeFence}\n`,
        )

        expect(result).not.toContain('<svg')
        expect(result).toContain(
          `<div class="language-${escaped} line-numbers-mode" data-highlighter="prismjs"`,
        )
        expect(result).toContain(`data-ext="${escaped}"`)
        expect(result).toContain(`<code class="language-${escaped}">`)
      },
    )

    it.each(payloads)(
      'should escape the language class of a $name payload when `preWrapper` is disabled',
      ({ escaped, payload }) => {
        const md = createMarkdown({ preWrapper: false })
        const result = md.render(
          `${codeFence}${payload}\nRaw text\n${codeFence}\n`,
        )

        expect(result).not.toContain('<svg')
        expect(result).toContain(`<pre class="language-${escaped}">`)
        expect(result).toContain(`<code class="language-${escaped}">`)
      },
    )
  })

  describe('language lookup', () => {
    it('should fall back to the fence info for prototype keys', () => {
      const md = createMarkdown()
      const result = md.render(
        `${codeFence}constructor\nRaw text\n${codeFence}\n`,
      )

      expect(result).toContain(
        '<div class="language-constructor line-numbers-mode" data-highlighter="prismjs"',
      )
      expect(result).toContain('data-ext="constructor"')
      expect(result).toContain('<code class="language-constructor">')
    })
  })
})
