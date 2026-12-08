import { describe, expect, it } from 'vitest'

import { resolveHighlighter, resolveLanguage } from '../src/node/index.js'

const PROTOTYPE_KEYS = [
  'constructor',
  'toString',
  '__proto__',
  'hasOwnProperty',
  'valueOf',
]

describe('@vuepress/plugin-prismjs > resolveLanguage', () => {
  it('resolves known aliases', () => {
    expect(resolveLanguage('js').name).toBe('javascript')
    expect(resolveLanguage('ts {1,3}').name).toBe('typescript')
  })

  it('falls back to the alias itself for unknown languages', () => {
    expect(resolveLanguage('not-a-language')).toStrictEqual({
      name: 'not-a-language',
      ext: 'not-a-language',
      aliases: ['not-a-language'],
    })
  })

  it('does not resolve prototype keys', () => {
    for (const key of PROTOTYPE_KEYS) {
      expect(resolveLanguage(key)).toStrictEqual({
        name: key,
        ext: key,
        aliases: [key],
      })
    }
  })
})

describe('@vuepress/plugin-prismjs > resolveHighlighter', () => {
  it('resolves known languages', () => {
    expect(resolveHighlighter('javascript')).toBeTypeOf('function')
    expect(resolveHighlighter('html')).toBeTypeOf('function')
  })

  it('returns null for unknown languages', () => {
    expect(resolveHighlighter('not-a-language')).toBeNull()
  })

  it('returns null for prototype keys instead of a broken highlighter', () => {
    for (const key of PROTOTYPE_KEYS) expect(resolveHighlighter(key)).toBeNull()
  })

  it('returns null for helper properties of `Prism.languages`', () => {
    for (const key of ['extend', 'insertBefore', 'DFS'])
      expect(resolveHighlighter(key)).toBeNull()
  })
})
