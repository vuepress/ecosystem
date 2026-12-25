import markdownIt from 'markdown-it'
import type { MarkdownIt } from 'markdown-it'
import { describe, expect, it } from 'vitest'

import { highlightLinePlugin } from '../src/node/markdown/highlightLinesPlugin.js'
import { attrsToLines } from '../src/node/utils.js'

// Mimics `@mdit/plugin-attrs`, which converts a trailing `{ ... }` of a code
// fence into token attributes before the fence renderer runs.
const useAttrsRule = (md: MarkdownIt): void => {
  md.core.ruler.push('highlight-lines-attrs', (state) => {
    for (const token of state.tokens) {
      if (token.type !== 'fence') continue

      const match = /\s*\{(?<attrs>[^}]+)\}\s*$/u.exec(token.info)

      if (!match) continue

      token.info = token.info.slice(0, match.index).trim()
      token.attrs = match
        .groups!.attrs.trim()
        .split(/\s+/u)
        .map((part) => {
          const [name, value = ''] = part.split('=')

          return [name, value]
        })
    }
  })
}

/**
 * Create a markdown-it instance that records the info string passed to the
 * fence renderer.
 *
 * @returns Markdown-it instance and a function returning the fence info string
 */
const createMarkdown = (): {
  md: MarkdownIt
  getInfo: (input: string) => string
} => {
  const md = markdownIt({ html: true })

  useAttrsRule(md)

  let info = ''

  md.renderer.rules.fence = (tokens, idx): string => {
    ;({ info } = tokens[idx])

    return ''
  }

  md.use(highlightLinePlugin)

  return {
    md,
    getInfo: (input: string): string => {
      info = ''
      md.render(input)

      return info
    },
  }
}

/**
 * Create a markdown-it instance without markdown-it-attrs.
 *
 * @returns Markdown-it instance and a function returning the fence info string
 */
const createPlainMarkdown = (): {
  md: MarkdownIt
  getInfo: (input: string) => string
} => {
  const md = markdownIt()
  let info = ''

  md.renderer.rules.fence = (tokens, idx): string => {
    ;({ info } = tokens[idx])

    return ''
  }
  md.use(highlightLinePlugin)

  return {
    md,
    getInfo: (input: string): string => {
      info = ''
      md.render(input)

      return info
    },
  }
}

/**
 * Create a markdown-it instance that renders fences with a highlight callback
 * and returns the attrs passed to it.
 *
 * @param withAttrs - Whether to enable the markdown-it-attrs mimic
 * @returns Markdown-it instance and a function returning the highlighted attrs
 */
const createHighlightMarkdown = (
  withAttrs = true,
): {
  md: MarkdownIt
  getAttrs: (input: string) => string
} => {
  let attrs = ''
  const md = markdownIt({
    highlight: (_content, _language, langAttrs): string => {
      attrs = langAttrs

      return ''
    },
  })

  if (withAttrs) useAttrsRule(md)
  md.use(highlightLinePlugin)

  return {
    md,
    getAttrs: (input: string): string => {
      attrs = ''
      md.render(input)

      return attrs
    },
  }
}

describe('fence line attributes', () => {
  it('should not append an attribute name containing a dash', () => {
    const { getInfo } = createMarkdown()

    expect(getInfo('```ts {data-testid=code}\nconst a = 1\n```\n')).toBe('ts')
  })

  it('should not append an attribute name ending with a digit', () => {
    const { getInfo } = createMarkdown()

    expect(getInfo('```ts {step3}\nconst a = 1\n```\n')).toBe('ts')
  })

  it('should not append an attribute name without a value', () => {
    const { getInfo } = createMarkdown()

    expect(getInfo('```ts {data-testid}\nconst a = 1\n```\n')).toBe('ts')
  })

  it('should append line numbers parsed from the fence attributes', () => {
    const { getInfo } = createMarkdown()

    expect(getInfo('```ts {1,4-6}\nconst a = 1\n```\n')).toBe('ts 1,4-6')
  })

  it('should append spaced line numbers', () => {
    const { getInfo } = createMarkdown()

    expect(getInfo('```ts { 1,4-6 }\nconst a = 1\n```\n')).toBe('ts 1,4-6')
  })

  it('should find line numbers after other attributes', () => {
    const { getInfo } = createMarkdown()

    expect(
      getInfo('```ts {.my-class title="foo" 1,4-6}\nconst a = 1\n```\n'),
    ).toBe('ts 1,4-6')
  })

  it('should prefer the parsed line attribute over braces in a quoted value', () => {
    const { getInfo } = createMarkdown()

    expect(getInfo('```ts title="{1,2}" {1,4-6}\nconst a = 1\n```\n')).toBe(
      'ts title="{1,2}" 1,4-6',
    )
  })

  it('should prefer the parsed line attribute over an earlier brace range', () => {
    const { getInfo } = createMarkdown()

    expect(getInfo('```ts {1,2} {3,4}\nconst a = 1\n```\n')).toBe(
      'ts {1,2} 3,4',
    )
  })

  it('should not read line numbers from braces in a quoted value', () => {
    const { getInfo } = createMarkdown()

    expect(getInfo('```ts title="{1,2}" {.my-class}\nconst a = 1\n```\n')).toBe(
      'ts title="{1,2}"',
    )
  })

  it('should preserve a single-quoted value containing braces', () => {
    const { getInfo } = createMarkdown()

    expect(getInfo("```ts title='see {1,2}' {3}\nconst a = 1\n```\n")).toBe(
      "ts title='see {1,2}' 3",
    )
  })

  it('should not read line numbers from another attribute value', () => {
    const { getInfo } = createMarkdown()

    expect(getInfo('```ts {title="v1-2"}\nconst a = 1\n```\n')).toBe('ts')
  })

  it('should normalize line numbers when markdown-it-attrs is disabled', () => {
    const { getInfo } = createPlainMarkdown()

    expect(getInfo('```ts{1,4-6}\nconst a = 1\n```\n')).toBe('ts 1,4-6')
  })

  it('should ignore braces in quoted attribute values when markdown-it-attrs is disabled', () => {
    const { getInfo } = createPlainMarkdown()

    expect(getInfo('```ts title="{1,2}"\nconst a = 1\n```\n')).toBe(
      'ts title="{1,2}"',
    )
  })

  it('should ignore braces in single-quoted attribute values when markdown-it-attrs is disabled', () => {
    const { getInfo } = createPlainMarkdown()

    expect(getInfo("```ts title='see {1,2}'\nconst a = 1\n```\n")).toBe(
      "ts title='see {1,2}'",
    )
  })

  it('should ignore braces in unquoted attribute values when markdown-it-attrs is disabled', () => {
    const { getInfo } = createPlainMarkdown()

    expect(getInfo('```ts title={1,2}\nconst a = 1\n```\n')).toBe(
      'ts title={1,2}',
    )
  })

  it('should read line numbers after a quoted attribute value when markdown-it-attrs is disabled', () => {
    const { getInfo } = createPlainMarkdown()

    expect(getInfo('```ts title="{1,2}" {1,4-6}\nconst a = 1\n```\n')).toBe(
      'ts title="{1,2}" 1,4-6',
    )
  })

  it('should keep line numbers after an escaped quote in an attribute value', () => {
    const { getInfo } = createPlainMarkdown()

    expect(getInfo('```ts title="a\\"{1,2}" {3}\nconst a = 1\n```\n')).toBe(
      String.raw`ts title="a\"{1,2}" 3`,
    )
  })
})

describe('line attribute parsing', () => {
  it('should read bare trailing line numbers', () => {
    expect(
      attrsToLines('title="v1" 2,4').map(({ line }) => line),
    ).toStrictEqual([2, 4])
  })

  it('should not read digits from another attribute value', () => {
    expect(attrsToLines('title="v1-2"')).toStrictEqual([])
  })

  it('should not read digits from an unquoted attribute value', () => {
    expect(attrsToLines('title=1-2')).toStrictEqual([])
  })

  it('should not read line numbers from braces in a quoted attribute value', () => {
    expect(attrsToLines('title="{1,2}"')).toStrictEqual([])
  })

  it('should not read line numbers from braces in an unquoted attribute value', () => {
    expect(attrsToLines('title={1,2}')).toStrictEqual([])
  })

  it('should read bare trailing line numbers after a quoted attribute value', () => {
    expect(
      attrsToLines('title="{1,2}" 1,4-6').map(({ line }) => line),
    ).toStrictEqual([1, 4, 5, 6])
  })

  it('should not read line numbers from braces in a single-quoted attribute value', () => {
    expect(attrsToLines("title='see {1,2}'")).toStrictEqual([])
  })

  it('should read line numbers after a single-quoted attribute value', () => {
    expect(
      attrsToLines("title='see {1,2}' 3").map(({ line }) => line),
    ).toStrictEqual([3])
  })

  it('should not strip directives from within a quoted attribute value', () => {
    expect(attrsToLines('title="foo {1,2}:bar"')).toStrictEqual([])
  })

  it('should prefer trailing line numbers after an earlier brace range', () => {
    expect(attrsToLines('{1,2} 3,4').map(({ line }) => line)).toStrictEqual([
      3, 4,
    ])
  })

  it('should read trailing line numbers after an unescaped quote', () => {
    expect(
      attrsToLines('title="a"{1,2}" 3').map(({ line }) => line),
    ).toStrictEqual([3])
  })

  it('should read trailing line numbers after a decoded entity quote', () => {
    expect(
      attrsToLines('title=""{1,2}"" 3').map(({ line }) => line),
    ).toStrictEqual([3])
  })

  it('should ignore decoded entity quotes without line numbers', () => {
    expect(attrsToLines('title=""{1,2}""')).toStrictEqual([])
  })
})

describe('highlight callback arguments', () => {
  it('should resolve line numbers after markdown-it unescapes a quoted value', () => {
    const { getAttrs } = createHighlightMarkdown()

    expect(
      attrsToLines(
        getAttrs('```ts title="a\\"{1,2}" {3}\nconst a = 1\n```\n'),
      ).map(({ line }) => line),
    ).toStrictEqual([3])
  })

  it('should resolve line numbers after markdown-it decodes an entity in a quoted value', () => {
    const { getAttrs } = createHighlightMarkdown()

    expect(
      attrsToLines(
        getAttrs('```ts title="&quot;{1,2}&quot;" {3}\nconst a = 1\n```\n'),
      ).map(({ line }) => line),
    ).toStrictEqual([3])
  })

  it('should resolve line numbers after unescaping without markdown-it-attrs', () => {
    const { getAttrs } = createHighlightMarkdown(false)

    expect(
      attrsToLines(
        getAttrs('```ts title="a\\"{1,2}" {3}\nconst a = 1\n```\n'),
      ).map(({ line }) => line),
    ).toStrictEqual([3])
  })
})
