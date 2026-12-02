// oxlint-disable vitest/max-expects
import {
  codeBlockTitle as codeBlockTitlePlugin,
  collapsedLines as collapsedLinesPlugin,
  lineNumbers as lineNumbersPlugin,
} from '@vuepress/highlighter-helper'
import markdownIt from 'markdown-it'
import type { MarkdownIt } from 'markdown-it'
import type { ShikiTransformer } from 'shiki'
import { describe, expect, it } from 'vitest'
import type { App } from 'vuepress'
import { createMarkdown as createVuePressMarkdown } from 'vuepress/markdown'

import {
  createMarkdownFilePathGetter,
  createShikiHighlighter,
  getHighLightFunction,
  highlightLinePlugin,
  preWrapperPlugin,
} from '../src/node/markdown/index.js'
import type { ShikiPluginOptions } from '../src/node/options.js'

const { highlighter, loadLang, extraTransformers } =
  await createShikiHighlighter({} as App)

const createMarkdown = ({
  preWrapper = true,
  lineNumbers = true,
  collapsedLines = 'disable',
  codeBlockTitle = true,
  ...options
}: ShikiPluginOptions = {}): MarkdownIt => {
  const md = markdownIt()

  const markdownFilePathGetter = createMarkdownFilePathGetter(md)

  md.options.highlight = getHighLightFunction(
    highlighter,
    options,
    [],
    loadLang,
    markdownFilePathGetter,
  )

  md.use(highlightLinePlugin)
  md.use(preWrapperPlugin, { preWrapper })
  if (preWrapper) {
    md.use(lineNumbersPlugin, {
      lineNumbers,
    })
    md.use(collapsedLinesPlugin, {
      collapsedLines,
    })
    md.use(codeBlockTitlePlugin, {
      codeBlockTitle,
    })
  }
  return md
}

const codeFence = '```'

describe('@vuepress/plugin-shiki > fence preWrapper', () => {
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

${codeFence}ts
console.log('1 + 2 + 3 =' + {{ 1 + 2 + 3 }})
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
        collapsedLines: 'disable',
        preWrapper: false,
      })

      expect(mdWithCollapsedLines.render(source)).toBe(
        mdWithoutCollapsedLines.render(source),
      )
    })
  })

  describe('`v-pre` with `preWrapper: false`', () => {
    // Build markdown-it with the real transformer list that the plugin passes
    // in production, instead of the empty list used above.
    const createMarkdownWithRealTransformers = (
      options: ShikiPluginOptions = {},
      enableVPre = false,
    ): MarkdownIt => {
      const md = enableVPre
        ? createVuePressMarkdown({ vPre: { block: false } })
        : markdownIt()
      const markdownFilePathGetter = createMarkdownFilePathGetter(md)

      md.options.highlight = getHighLightFunction(
        highlighter,
        options,
        extraTransformers,
        loadLang,
        markdownFilePathGetter,
      )

      md.use(preWrapperPlugin, { preWrapper: false })

      return md
    }

    const PRE_OPENING_TAG_REGEXP = /^<pre [^>]*>/u
    const V_PRE_REGEXP = /^<pre [^>]*\bv-pre\b/u
    const CLASS_ATTR_REGEXP = /^<pre [^>]*\bclass="(?<classes>[^"]*)"[^>]*>/u

    it('should keep `v-pre` and the class attribute intact', () => {
      const md = createMarkdownWithRealTransformers({}, true)
      const result = md.render(
        `${codeFence}ts :v-pre\nconst foo = 'foo'\n${codeFence}\n`,
      )

      // The class attribute must not be cut as before.
      expect(result).not.toContain('language-ts lass=')

      const classes = CLASS_ATTR_REGEXP.exec(result)?.groups?.classes

      expect(result).toMatch(V_PRE_REGEXP)
      expect(classes).toContain('language-ts')
      expect(classes).toContain('shiki')
      expect(PRE_OPENING_TAG_REGEXP.test(result)).toBe(true)
    })

    it('should keep both `v-pre` and the class attribute of a plain fence', () => {
      const md = createMarkdownWithRealTransformers()
      const result = md.render(
        `${codeFence}ts\nconst foo = 'foo'\n${codeFence}\n`,
      )

      expect(result).toMatch(
        /^<pre class="language-ts shiki nord vp-code" [^>]*v-pre=""[^>]*>/u,
      )
    })

    it('should keep the class attribute of a fence without `v-pre`', () => {
      const md = createMarkdown({ preWrapper: false })
      const result = md.render(
        `${codeFence}ts\nconst foo = 'foo'\n${codeFence}\n`,
      )

      expect(result).not.toContain('v-pre')
      expect(
        result.startsWith('<pre class="language-ts shiki nord vp-code" '),
      ).toBe(true)
    })

    it('should add the class attribute when it is missing', () => {
      const removeClassTransformer: ShikiTransformer = {
        name: 'remove-class',
        pre: (node): void => {
          Reflect.deleteProperty(node.properties, 'class')
        },
      }
      const md = createMarkdownWithRealTransformers({
        transformers: [removeClassTransformer],
      })
      const result = md.render(
        `${codeFence}ts\nconst foo = 'foo'\n${codeFence}\n`,
      )

      expect(result).toMatch(
        /^<pre class="language-ts" [^>]*style="background-color:#2e3440ff;color:#d8dee9ff"[^>]*v-pre=""[^>]*>/u,
      )
    })
  })

  describe('attribute handling with `preWrapper: false`', () => {
    // Render a fixed `<pre>` tag, so the attribute handling can be checked
    // against markup that the highlighter itself never emits.
    const renderPre = (pre: string): string => {
      const md = markdownIt()

      md.renderer.rules.fence = (): string => pre
      md.use(preWrapperPlugin, { preWrapper: false })

      return md.render(`${codeFence}ts\nRaw text\n${codeFence}\n`)
    }

    it.each([
      {
        description: 'keep every other attribute intact',
        pre: '<pre v-pre class="shiki nord vp-code" style="color:#fff"></pre>',
        expected:
          '<pre v-pre class="language-ts shiki nord vp-code" style="color:#fff"></pre>',
      },
      {
        description: 'keep the quote style of the class attribute',
        pre: "<pre class='shiki vp-code'></pre>",
        expected: "<pre class='language-ts shiki vp-code'></pre>",
      },
      {
        description: 'quote an unquoted class value',
        pre: '<pre class=shiki tabindex="0"></pre>',
        expected: '<pre class="language-ts shiki" tabindex="0"></pre>',
      },
      {
        description: 'fill in an empty class value',
        pre: '<pre class=""></pre>',
        expected: '<pre class="language-ts"></pre>',
      },
      {
        description: 'fill in a class attribute without a value',
        pre: '<pre v-pre class style="color:#fff"></pre>',
        expected: '<pre v-pre class="language-ts" style="color:#fff"></pre>',
      },
      {
        description: 'lowercase an uppercase attribute name',
        pre: '<pre CLASS="vp-code"></pre>',
        expected: '<pre class="language-ts vp-code"></pre>',
      },
      {
        description: 'ignore `class=` inside another attribute value',
        pre: '<pre data-note="class=shiki" class="vp-code"></pre>',
        expected:
          '<pre data-note="class=shiki" class="language-ts vp-code"></pre>',
      },
    ])('should $description', ({ pre, expected }) => {
      expect(renderPre(pre)).toBe(expected)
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

  describe('notation transformers', () => {
    const source = `\
${codeFence}ts
const foo = 'foo' // [!code highlight]
const bar = 'bar' // [!code ++]
const baz = 'baz' // [!code --]
const bax = 'bax' // [!code warning]
const buz = 'buz' // [!code error]
const qux = 'qux' // [!code focus]
${codeFence}

${codeFence}ts
// [!code highlight:3]
const foo = 'foo'
const bar = 'bar'
${codeFence}

${codeFence}ts
// [!code word:Hello]
const message = 'Hello World'
console.log(message) // prints Hello World
${codeFence}

${codeFence}ts /Hello/
const msg = 'Hello World'
console.log(msg)
console.log(msg) // prints Hello World
${codeFence}
`

    it('should work notation enabled', () => {
      const md = createMarkdown({
        notationDiff: true,
        notationErrorLevel: true,
        notationFocus: true,
        notationHighlight: true,
        notationWordHighlight: true,
      })

      expect(md.render(source)).toMatchSnapshot()
    })
  })

  describe('remove comments', () => {
    const source = `\
${codeFence}ts
// This is a line comment
const foo = 'foo'
const bar = 'bar' // inline comment
/* block comment */
const baz = 'baz'
${codeFence}

${codeFence}js
// Another line comment
function hello() {
  /* multi-line
     block comment */
  return 'world'
}
${codeFence}
`

    it('should remove comments when `removeComments` is enabled', () => {
      const md = createMarkdown({ removeComments: true })
      const result = md.render(source)

      expect(result).toMatchSnapshot()
      expect(result).toContain('foo')
      expect(result).toContain('bar')
      expect(result).toContain('baz')
      expect(result).toContain('hello')
      expect(result).toContain('world')
      expect(result).not.toContain('This is a line comment')
      expect(result).not.toContain('inline comment')
      expect(result).not.toContain('block comment')
      expect(result).not.toContain('Another line comment')
      expect(result).not.toContain('multi-line')
    })

    it('should keep comments when `removeComments` is not set', () => {
      const md = createMarkdown()
      const result = md.render(source)

      expect(result).toMatchSnapshot()
      expect(result).toContain('line comment')
      expect(result).toContain('inline comment')
      expect(result).toContain('block comment')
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
${codeFence}js :whitespace=leading
function foo () {
  const foo = 'foo'  \n  return 'foo'  \n}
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

    it('should work whitespace with `leading` option', () => {
      const md = createMarkdown({ whitespace: 'leading' })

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

${codeFence}ts :no-line-numbers :collapsed-lines=12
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
          `<div class="language-${escaped} line-numbers-mode" data-highlighter="shiki"`,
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
        expect(result).toContain(
          `<pre class="language-${escaped} shiki nord vp-code" style="`,
        )
        expect(result).toContain(`<code class="language-${escaped}">`)
      },
    )
  })
})
