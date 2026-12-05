import { createTwoslashTransformer } from '@vuepress/shiki-twoslash'
import type { ShikiTransformer } from 'shiki'
import { createHighlighter } from 'shiki'
import { describe, expect, it } from 'vitest'

import { getTransformers } from '../src/node/transformers/getTransformers.js'

const highlight = async (meta: string): Promise<string> => {
  const highlighter = await createHighlighter({
    langs: ['python'],
    themes: ['nord'],
  })
  const twoslashTransformer = (await createTwoslashTransformer()) as
    | ShikiTransformer
    | undefined

  try {
    return highlighter.codeToHtml('print("hello")', {
      lang: 'python',
      theme: 'nord',
      meta: { __raw: meta },
      transformers: [...getTransformers({}), twoslashTransformer!],
    })
  } finally {
    highlighter.dispose()
  }
}

describe('the twoslash transformer', () => {
  it('removes the tabindex of plain code blocks', async () => {
    await expect(highlight('')).resolves.not.toContain('tabindex')
  })

  it('keeps the tabindex of twoslash-triggered blocks', async () => {
    await expect(highlight('twoslash')).resolves.toContain('tabindex="0"')
  })
})
