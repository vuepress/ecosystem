import path from 'node:path'

import { createHighlighter } from 'shiki'
import { describe, expect, it } from 'vitest'

import { createTwoslashTransformer } from '../../src/node/createTwoslashTransformer.js'

describe('vue twoslash', () => {
  it('supports vue blocks with TypeScript 7 native bridge', async () => {
    const transformer = await createTwoslashTransformer({
      throws: true,
      twoslashOptions: {
        compilerOptions: {
          baseUrl: path.resolve('docs'),
          paths: {
            'vue': ['./node_modules/vue'],
            'vue/*': ['./node_modules/vue/*'],
          },
        },
      },
    })
    const highlighter = await createHighlighter({
      langs: ['vue'],
      themes: ['vitesse-dark'],
    })

    try {
      const html = highlighter.codeToHtml(
        `<script setup lang="ts">
const count: number = 1
</script>

<template><div>{{ count }}</div></template>`,
        {
          lang: 'vue',
          theme: 'vitesse-dark',
          transformers: [transformer],
          meta: { __raw: 'twoslash' },
        },
      )

      expect(html).toContain('count')
    } finally {
      highlighter.dispose()
    }
  })
})
