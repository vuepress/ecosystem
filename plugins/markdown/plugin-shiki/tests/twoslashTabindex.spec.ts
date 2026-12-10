import { createTwoslashTransformer } from '@vuepress/shiki-twoslash'
import type { ShikiTransformer } from 'shiki'
import { createHighlighter } from 'shiki'
import { describe, expect, it } from 'vitest'

import { getTransformers } from '../src/node/transformers/getTransformers.js'

const highlight = async (
  code: string,
  lang: string,
  meta: string,
): Promise<string> => {
  const highlighter = await createHighlighter({
    langs: [lang],
    themes: ['nord'],
  })
  const twoslashTransformer =
    (await createTwoslashTransformer()) as ShikiTransformer

  try {
    return highlighter.codeToHtml(code, {
      lang,
      theme: 'nord',
      meta: { __raw: meta },
      transformers: [...getTransformers({}), twoslashTransformer],
    })
  } finally {
    highlighter.dispose()
  }
}

describe('the twoslash transformer', () => {
  it('removes the tabindex of plain code blocks', async () => {
    await expect(
      highlight('print("hello")', 'python', ''),
    ).resolves.not.toContain('tabindex')
  })

  it('removes the tabindex of blocks with unsupported languages', async () => {
    await expect(
      highlight('print("hello")', 'python', 'twoslash'),
    ).resolves.not.toContain('tabindex')
  })

  it('keeps the tabindex of blocks processed by twoslash', async () => {
    await expect(
      highlight('const a: number = 1', 'ts', 'twoslash'),
    ).resolves.toContain('tabindex="0"')
  })
})
