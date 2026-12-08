import markdownIt from 'markdown-it'
import type { MarkdownIt } from 'markdown-it'
import { describe, expect, it } from 'vitest'

import { highlightLinePlugin } from '../src/node/markdown/highlightLinesPlugin.js'

/**
 * Create a markdown-it instance that records the info string passed to the
 * fence renderer.
 *
 * `@mdit/plugin-attrs` converts a trailing `{ ... }` of a code fence into token
 * attributes before the fence renderer runs, so the core rule mimics it for the
 * cases used here.
 *
 * @returns Markdown-it instance and a function returning the fence info string
 */
const createMarkdown = (): {
  md: MarkdownIt
  getInfo: (input: string) => string
} => {
  const md = markdownIt({ html: true })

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

  it('should append line numbers from the first attribute', () => {
    const { getInfo } = createMarkdown()

    expect(getInfo('```ts {1,4-6}\nconst a = 1\n```\n')).toBe('ts 1,4-6')
  })

  it('should append spaced line numbers', () => {
    const { getInfo } = createMarkdown()

    expect(getInfo('```ts { 1,4-6 }\nconst a = 1\n```\n')).toBe('ts 1,4-6')
  })
})
