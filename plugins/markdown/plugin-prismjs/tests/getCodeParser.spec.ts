import { describe, expect, it } from 'vitest'

import {
  getCodeParser,
  getHighlightLinesRange,
  highlightCodeLines,
  metaWhitespace,
  metaWordHighlight,
  notationDiff,
  notationErrorLevel,
  notationFocus,
  notationHighlight,
  notationWordHighlight,
} from '../src/node/index.js'

const genCode = (code: string): string => `<pre><code>${code}</code></pre>`
// simulate the trailing newline that markdown-it appends to a rendered fence
const genFence = (code: string): string => `${genCode(code)}\n`

describe('@vuepress/plugin-prismjs > parser', () => {
  it('normal parse', () => {
    const code = genCode(`\
const a = 1
const b = 2
const c = 3
`)
    const parser = getCodeParser(code)

    expect(parser.lines).toHaveLength(4)
    expect(parser.pre.before).toContain('<pre')
    expect(parser.lines.every((line) => line.classList.includes('line'))).toBe(
      true,
    )
    expect(parser.stringify()).toMatchSnapshot()
  })

  it('parse <pre xxxx>', () => {
    const code = `<pre class="test"><code>highlight code</code></pre>`

    const parser = getCodeParser(code)

    expect(parser.pre.classList).toContain('test')
  })

  it('normal parse line node add class', () => {
    const code = genCode(`  const a = 1
  const b = 2
  console.log(a + b)`)
    const parser = getCodeParser(code)

    parser.line((node) => {
      node.classList.push('highlighted')
    })

    expect(parser.stringify()).toMatchSnapshot()
  })

  it('parse highlight lines', () => {
    const code = genCode(`\
const a = 1
const b = 2
const c = 3
console.log(a + b)

function add(a, b) {
  return a + b
}
`)
    const parser = getCodeParser(code)

    highlightCodeLines(parser, getHighlightLinesRange('{1,3,6-8}'))

    const result = parser.stringify()

    expect(parser.lines[0].classList).toContain('highlighted') // line 1
    expect(parser.lines[6].classList).toContain('highlighted') // line 7
    expect(parser.lines[4].classList).not.toContain('highlighted') // line 4

    expect(result).toMatchSnapshot()
  })

  it('parse notation highlight', () => {
    const code = genCode(`\
const a = 1
const b = 2
const c = 3 // [!code highlight]
console.log(a + b) // [!code hl]

function add(a, b) {
  return a + b
}
`)
    const parser = getCodeParser(code)
    notationHighlight(parser)

    const result = parser.stringify()

    expect(parser.lines[2].classList).toContain('highlighted') // line 3
    // magic comment should be removed
    expect(parser.lines[2].content).not.toContain('// [!code highlight]') // line 3
    expect(parser.lines[3].classList).toContain('highlighted') // line 4

    // pre tag should add has-highlighted class
    expect(parser.pre.classList).toContain('has-highlighted')

    expect(result).toMatchSnapshot()
  })

  it('parse notation highlight:number', () => {
    const code = genCode(`\
const a = 1
const b = 2 // [!code highlight:3]
const c = 3
console.log(a + b)

function add(a, b) {
  return a + b
}
`)
    const parser = getCodeParser(code)
    notationHighlight(parser)

    const result = parser.stringify()

    expect(
      parser.lines
        .slice(1, 4)
        .every((line) => line.classList.includes('highlighted')),
    ).toBe(true)

    expect(parser.lines[4].classList).not.toContain('highlighted')

    expect(result).toMatchSnapshot()
  })

  it('parse notation diff', () => {
    const code = genCode(`\
const a = 1
const b = 2 // [!code ++]
const c = 3
console.log(a + b) // [!code --]

function add(a, b) { // [!code ++]
  return a + b
}
`)
    const parser = getCodeParser(code)
    notationDiff(parser)

    const result = parser.stringify()

    expect(parser.lines[1].classList).toContain('diff add') // line 2
    expect(parser.lines[3].classList).toContain('diff remove') // line 4

    expect(parser.lines[5].content).not.toContain('// [!code ++]')

    expect(parser.pre.classList).toContain('has-diff')

    expect(result).toMatchSnapshot()
  })

  it('parse notation diff ++:number', () => {
    const code = genCode(`\
const a = 1
const b = 2 // [!code ++:3]
const c = 3
console.log(a + b)

function add(a, b) {
  return a + b
}
`)
    const parser = getCodeParser(code)
    notationDiff(parser)

    const result = parser.stringify()

    expect(
      parser.lines
        .slice(1, 4)
        .every((line) => line.classList.includes('diff add')),
    ).toBe(true)

    expect(parser.lines[4].classList).not.toContain('diff add')

    expect(result).toMatchSnapshot()
  })

  it('parse notation focus', () => {
    const code = genCode(`\
const a = 1
const b = 2 // [!code focus]
const c = 3
console.log(a + b)

function add(a, b) { // [!code focus]
  return a + b
}
`)
    const parser = getCodeParser(code)
    notationFocus(parser)

    const result = parser.stringify()

    expect(parser.lines[1].classList).toContain('has-focus') // line 2
    expect(parser.lines[5].classList).toContain('has-focus') // line 5

    expect(parser.pre.classList).toContain('has-focused-lines')

    expect(result).toMatchSnapshot()
  })

  it('parse notation focus:number', () => {
    const code = genCode(`\
const a = 1
const b = 2 // [!code focus:3]
const c = 3
console.log(a + b)

function add(a, b) {
  return a + b
}
`)
    const parser = getCodeParser(code)
    notationFocus(parser)

    const result = parser.stringify()

    expect(
      parser.lines
        .slice(1, 4)
        .every((line) => line.classList.includes('has-focus')),
    ).toBe(true)

    expect(parser.lines[4].classList).not.toContain('has-focus')

    expect(result).toMatchSnapshot()
  })

  it('parse notation error level', () => {
    const code = genCode(`\
const a = 1
const b = 2 // [!code warning]
const c = 3
console.log(a + b) // [!code error]

function add(a, b) { // [!code warning]
  return a + b
}
`)
    const parser = getCodeParser(code)
    notationErrorLevel(parser)

    const result = parser.stringify()

    expect(parser.lines[1].classList).toContain('warning') // line 2
    expect(parser.lines[3].classList).toContain('error') // line 4

    expect(parser.lines[5].content).not.toContain('// [!code warning]')

    expect(parser.pre.classList).toContain('has-highlighted')

    expect(result).toMatchSnapshot()
  })

  it('parse notation diff error:number', () => {
    const code = genCode(`\
const a = 1
const b = 2 // [!code error:3]
const c = 3
console.log(a + b)

function add(a, b) {
  return a + b
}
`)
    const parser = getCodeParser(code)
    notationErrorLevel(parser)

    const result = parser.stringify()

    expect(
      parser.lines
        .slice(1, 4)
        .every((line) => line.classList.includes('error')),
    ).toBe(true)

    expect(parser.lines[4].classList).not.toContain('error')

    expect(result).toMatchSnapshot()
  })

  it('parse notation word highlight', () => {
    const code = genCode(`\
// [!code word:Hello]
const message = 'Hello World'
console.log(message) // prints Hello World\
`)
    const parser = getCodeParser(code)
    notationWordHighlight(parser)

    const result = parser.stringify()

    expect(
      parser.lines.every((line) =>
        line.content.includes('class="highlighted-word"'),
      ),
    ).toBe(true)

    expect(result).toMatchSnapshot()
  })

  it('parse notation word highlight :number', () => {
    const code = genCode(`\
// [!code word:Hello:2]
const message = 'Hello World'
console.log(message) // prints Hello World
console.log(message) // prints Hello World\
`)
    const parser = getCodeParser(code)
    notationWordHighlight(parser)

    const result = parser.stringify()

    expect(parser.lines[0].content).toContain('class="highlighted-word"')
    expect(parser.lines[1].content).toContain('class="highlighted-word"')

    expect(parser.lines[2].content).not.toContain('class="highlighted-word"')

    expect(result).toMatchSnapshot()
  })

  it('should support SQL style comments for notation word highlight', () => {
    const code = genCode(`\
-- [!code word:Hello]
const message = 'Hello World'\
`)
    const parser = getCodeParser(code)
    notationWordHighlight(parser)
    parser.stringify()

    expect(parser.lines[0].content).toContain(
      '<span class="highlighted-word">Hello</span>',
    )
  })

  it('parse word highlight within meta', () => {
    const code = genCode(`\
const message = 'Hello World'
console.log(message) // prints Hello World\
`)
    const parser = getCodeParser(code)
    metaWordHighlight(parser, '/Hello/')

    const result = parser.stringify()

    expect(
      parser.lines.every((line) =>
        line.content.includes('class="highlighted-word"'),
      ),
    ).toBe(true)

    expect(result).toMatchSnapshot()
  })

  it('parse multiple words highlight within meta', () => {
    const code = genCode(`\
const message = 'Hello Foo'
console.log(message) // prints Hello Bar\
`)
    const parser = getCodeParser(code)
    metaWordHighlight(parser, '/Foo/ /Bar/')

    const result = parser.stringify()

    expect(parser.lines[0].content).toContain('class="highlighted-word"')
    expect(parser.lines[1].content).toContain('class="highlighted-word"')

    expect(result).toMatchSnapshot()
  })

  it('should treat meta highlight words literally', () => {
    const code = genCode(`\
const literal = 'a+b'
const other = 'aab'\
`)
    const parser = getCodeParser(code)
    metaWordHighlight(parser, '/a+b/')
    parser.stringify()

    expect(parser.lines[0].content).toContain(
      '<span class="highlighted-word">a+b</span>',
    )
    expect(parser.lines[1].content).not.toContain('highlighted-word')
  })

  it('should not treat an alternation in a meta word as a pattern', () => {
    const code = genCode(`\
const literal = 'Hello|Hi'
const hello = 'Hello'
const hi = 'Hi'\
`)
    const parser = getCodeParser(code)
    metaWordHighlight(parser, '/Hello|Hi/')
    parser.stringify()

    expect(parser.lines[0].content).toContain(
      '<span class="highlighted-word">Hello|Hi</span>',
    )
    expect(parser.lines[1].content).not.toContain('highlighted-word')
    expect(parser.lines[2].content).not.toContain('highlighted-word')
  })

  describe('multiple notation markers', () => {
    it('should apply all markers of the same type', () => {
      const code = genFence(`\
// [!code highlight]
const a = 1
// [!code highlight]
const b = 2
const c = 3`)

      const parser = getCodeParser(code)
      notationHighlight(parser)

      const result = parser.stringify()

      expect(parser.lines.map(({ content }) => content)).toStrictEqual([
        'const a = 1',
        'const b = 2',
        'const c = 3',
      ])
      expect(parser.lines[0].classList).toContain('highlighted')
      expect(parser.lines[1].classList).toContain('highlighted')
      expect(parser.lines[2].classList).not.toContain('highlighted')
      expect(result).not.toContain('[!code highlight]')

      expect(result).toMatchSnapshot()
    })

    it('should apply line ranges of all markers of the same type', () => {
      const code = genFence(`\
// [!code focus:2]
const a = 1
const b = 2
const c = 3
// [!code focus:2]
const d = 4
const e = 5`)

      const parser = getCodeParser(code)
      notationFocus(parser)

      const result = parser.stringify()

      expect(parser.lines.map(({ content }) => content)).toStrictEqual([
        'const a = 1',
        'const b = 2',
        'const c = 3',
        'const d = 4',
        'const e = 5',
      ])
      expect(parser.lines[0].classList).toContain('has-focus')
      expect(parser.lines[1].classList).toContain('has-focus')
      expect(parser.lines[2].classList).not.toContain('has-focus')
      expect(parser.lines[3].classList).toContain('has-focus')
      expect(parser.lines[4].classList).toContain('has-focus')

      expect(result).toMatchSnapshot()
    })

    it('should count other notation lines within a range', () => {
      const code = genFence(`\
// [!code focus:2]
const a = 1
// [!code highlight]
const b = 2
const c = 3`)

      const parser = getCodeParser(code)
      // the plugin applies focus before highlight
      notationFocus(parser)
      notationHighlight(parser)

      const result = parser.stringify()

      expect(parser.lines.map(({ content }) => content)).toStrictEqual([
        'const a = 1',
        'const b = 2',
        'const c = 3',
      ])
      // `:2` covers the next line and the highlight marker line, which is
      // removed later, so only the next line stays focused
      expect(parser.lines[0].classList).toContain('has-focus')
      expect(parser.lines[1].classList).toContain('highlighted')
      expect(parser.lines[1].classList).not.toContain('has-focus')
      expect(parser.lines[2].classList).not.toContain('has-focus')

      expect(result).toMatchSnapshot()
    })

    it('should apply mixed marker types in the plugin order', () => {
      const code = genFence(`\
// [!code ++]
const a = 1
// [!code focus]
const b = 2
// [!code error]
const c = 3
// [!code highlight]
const d = 4
const e = 5`)

      const parser = getCodeParser(code)
      notationDiff(parser)
      notationErrorLevel(parser)
      notationFocus(parser)
      notationHighlight(parser)

      const result = parser.stringify()

      expect(parser.lines.map(({ content }) => content)).toStrictEqual([
        'const a = 1',
        'const b = 2',
        'const c = 3',
        'const d = 4',
        'const e = 5',
      ])
      expect(parser.lines[0].classList).toContain('diff add')
      expect(parser.lines[1].classList).toContain('has-focus')
      expect(parser.lines[2].classList).toStrictEqual(
        expect.arrayContaining(['highlighted', 'error']),
      )
      expect(parser.lines[3].classList).toContain('highlighted')
      expect(parser.lines[4].classList).not.toContain('highlighted')
      expect(parser.pre.classList).toStrictEqual(
        expect.arrayContaining([
          'has-diff',
          'has-highlighted',
          'has-focused-lines',
        ]),
      )

      expect(result).toMatchSnapshot()
    })
  })

  it(String.raw`should not remove // [\!code xxx]`, () => {
    const code = genCode(`\
const a = 1 // [\\!code focus]`)

    const parser = getCodeParser(code)

    const result = parser.stringify()

    expect(parser.lines[0].content).toContain('// [!code focus]')

    expect(result).toMatchSnapshot()
  })

  it('should remove single line // [!code xxx]', () => {
    const code = genCode(`\
const a = 1
// [!code focus:2]
const b = 2\
`)

    const parser = getCodeParser(code)
    notationFocus(parser)

    const result = parser.stringify()

    expect(parser.lines).toHaveLength(2)

    expect(result).toMatchSnapshot()
  })

  it('should target the line after a standalone marker wrapped in token spans', () => {
    const code = genFence(`\
// [!code focus]
const a = 1
const b = 2`)

    const parser = getCodeParser(code)
    // prismjs wraps the whole comment in a token span
    parser.lines[0].content =
      '<span class="token comment">// [!code focus]</span>'

    notationFocus(parser)
    parser.stringify()

    expect(parser.lines.map(({ content }) => content)).toStrictEqual([
      'const a = 1',
      'const b = 2',
    ])
    expect(parser.lines[0].classList).toContain('has-focus')
    expect(parser.lines[1].classList).not.toContain('has-focus')
  })

  it('should target its own line for an inline marker wrapped in token spans', () => {
    const code = genFence(`\
const a = 1
const b = 2`)

    const parser = getCodeParser(code)
    parser.lines[0].content =
      'const a = 1 <span class="token comment">// [!code focus]</span>'

    notationFocus(parser)
    parser.stringify()

    expect(parser.lines).toHaveLength(2)
    expect(parser.lines[0].content).toBe('const a = 1 ')
    expect(parser.lines[0].classList).toContain('has-focus')
    expect(parser.lines[1].classList).not.toContain('has-focus')
  })

  describe('should work `metaWhitespace` with default `false`', () => {
    const code = genCode(`\
function foo(bar: string, baz: string) {
  console.log('hello world')  \n  console.log('hello world')
\t\tconsole.log('hello world')
console.log('hello world)\t
}\
`)

    it('no render whitespace without meta', () => {
      const parser = getCodeParser(code)
      metaWhitespace(parser, '')
      const result = parser.stringify()

      expect(result).not.toContain('class="space"')
      expect(result).not.toContain('class="tab"')

      expect(parser.stringify()).toMatchSnapshot()
    })

    it(':whitespace / :whitespace=all', () => {
      const parser = getCodeParser(code)
      metaWhitespace(parser, 'js :whitespace')
      const result = parser.stringify()

      expect(parser.lines[0].content).toContain('class="space"')
      expect(parser.lines[1].content).toContain('<span class="space">')
      expect(parser.lines[3].content).toContain('span class="tab"')
      expect(result).toMatchSnapshot()
    })

    it(':whitespace=boundary', () => {
      const parser = getCodeParser(code)
      metaWhitespace(parser, 'js :whitespace=boundary')
      const result = parser.stringify()

      expect(parser.lines[0].content).not.toContain('class="space"')
      expect(
        parser.lines[1].content.match(/<span class="space">/gu)?.length,
      ).toBe(4)
      expect(
        parser.lines[3].content.match(/<span class="tab">/gu)?.length,
      ).toBe(2)
      expect(result).toMatchSnapshot()
    })

    it(':whitespace=trailing', () => {
      const parser = getCodeParser(code)
      metaWhitespace(parser, 'js :whitespace=trailing')
      const result = parser.stringify()

      expect(parser.lines[0].content).not.toContain('class="space"')
      expect(
        parser.lines[1].content.match(/<span class="space">/gu)?.length,
      ).toBe(2)
      expect(parser.lines[3].content).not.toContain('class="space"')
      expect(result).toMatchSnapshot()
    })
  })

  describe('should work `metaWhitespace` with `all` / `true` options', () => {
    const code = genCode(
      `\
function foo(bar: string, baz: string) {
  console.log('hello world')  \n  console.log('hello world')
\t\tconsole.log('hello world')
console.log('hello world)\t
}\
`,
    )

    it('`true` and  `:whitespace`', () => {
      const parser = getCodeParser(code)
      metaWhitespace(parser, 'js :whitespace', true)
      const result = parser.stringify()

      expect(
        parser.lines
          .slice(0, -1)
          .every((line) => line.content.includes('class="space"')),
      ).toBe(true)
      expect(result).toMatchSnapshot()
    })

    it('`true` and  `:whitespace=boundary`', () => {
      const parser = getCodeParser(code)
      metaWhitespace(parser, 'js :whitespace=boundary', true)
      const result = parser.stringify()

      expect(parser.lines[0].content).not.toContain('class="space"')
      expect(parser.lines[1].content).toContain('class="space"')
      expect(parser.lines[2].content).toContain('class="space"')
      expect(parser.lines[3].content).toContain('class="tab"')
      expect(parser.lines[4].content).toContain('class="tab"')
      expect(result).toMatchSnapshot()
    })

    it('`true` and `:whitespace=trailing`', () => {
      const parser = getCodeParser(code)
      metaWhitespace(parser, 'js :whitespace=trailing', true)
      const result = parser.stringify()

      expect(parser.lines[0].content).not.toContain('class="space"')
      expect(parser.lines[1].content).toContain('class="space"')
      expect(parser.lines[2].content).not.toContain('class="space"')
      expect(parser.lines[4].content).toContain('class="tab"')

      expect(result).toMatchSnapshot()
    })

    it('`all` and  `:whitespace`', () => {
      const parser = getCodeParser(code)
      metaWhitespace(parser, 'js :whitespace', 'all')
      const result = parser.stringify()

      expect(
        parser.lines
          .slice(0, -1)
          .every((line) => line.content.includes('class="space"')),
      ).toBe(true)
      expect(result).toMatchSnapshot()
    })
  })

  describe('should work `metaWhitespace` with `boundary` options', () => {
    const code = genCode(`\
<span class="line">function foo(bar: string, baz: string) {</span>
<span class="line">  console</span><span>.</span>log('hello world'<span>)  </span></span>\n  console.log('hello world')
\t\tconsole.log('hello world')
console.log('hello world)\t
}\
`)

    it('`boundary` and `:whitespace`', () => {
      const parser = getCodeParser(code)
      metaWhitespace(parser, 'js :whitespace', 'boundary')
      const result = parser.stringify()

      expect(parser.lines[0].content).not.toContain('class="space"')
      expect(parser.lines[1].content).toContain('class="space"')
      expect(parser.lines[2].content).toContain('class="space"')
      expect(parser.lines[3].content).toContain('class="tab"')
      expect(parser.lines[4].content).toContain('class="tab"')
      expect(result).toMatchSnapshot()
    })

    it('`boundary` and `:whitespace=all', () => {
      const parser = getCodeParser(code)
      metaWhitespace(parser, 'js :whitespace=all', 'boundary')
      const result = parser.stringify()

      expect(
        parser.lines
          .slice(0, -1)
          .every((line) => line.content.includes('class="space"')),
      ).toBe(true)
      expect(result).toMatchSnapshot()
    })

    it('`boundary` and `:whitespace=trailing`', () => {
      const parser = getCodeParser(code)
      metaWhitespace(parser, 'js :whitespace=trailing', 'boundary')
      const result = parser.stringify()

      expect(parser.lines[0].content).not.toContain('class="space"')
      expect(parser.lines[1].content).toContain('class="space"')
      expect(parser.lines[2].content).not.toContain('class="space"')
      expect(parser.lines[4].content).toContain('class="tab"')
      expect(result).toMatchSnapshot()
    })

    it('`boundary` and `:whitespace=leading`', () => {
      const parser = getCodeParser(code)
      metaWhitespace(parser, 'js :whitespace=leading', 'boundary')
      const result = parser.stringify()

      expect(parser.lines[0].content).not.toContain('class="space"')
      expect(parser.lines[1].content).toContain('class="space"')
      expect(parser.lines[3].content).toContain('class="tab"')
      expect(result).toMatchSnapshot()
    })
  })

  describe('should render only ASCII spaces and tabs as whitespace', () => {
    const spaceCode = genFence(`\
const a = 1\u00A0+ 2
const b = 'x'\u3000\u0020`)

    it(':whitespace=all keeps non-ASCII whitespace characters', () => {
      const parser = getCodeParser(spaceCode)
      metaWhitespace(parser, 'js :whitespace')
      const result = parser.stringify()

      expect(result).not.toContain('class="undefined"')
      expect(parser.lines[0].content).toContain('\u00A0')
      expect(parser.lines[0].content).toContain('<span class="space">')
      expect(parser.lines[1].content).toContain('\u3000')
      expect(parser.lines[1].content).toContain('<span class="space"> </span>')
      expect(result).toMatchSnapshot()
    })

    it(':whitespace=trailing keeps non-ASCII whitespace characters', () => {
      const parser = getCodeParser(spaceCode)
      metaWhitespace(parser, 'js :whitespace=trailing')
      const result = parser.stringify()

      expect(result).not.toContain('class="undefined"')
      expect(parser.lines[0].content).not.toContain('class="space"')
      expect(parser.lines[1].content).toContain('\u3000')
      expect(parser.lines[1].content).toContain('<span class="space"> </span>')
      expect(result).toMatchSnapshot()
    })
  })
})
