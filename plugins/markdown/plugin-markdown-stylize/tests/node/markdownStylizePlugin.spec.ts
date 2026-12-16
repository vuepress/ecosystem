import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'

import { markdownStylizePlugin } from '../../src/node/index.js'

describe(markdownStylizePlugin, () => {
  it('can be called without options', async () => {
    const app = await createTestApp({
      plugins: [markdownStylizePlugin()],
    })

    try {
      expect(app.markdown.render('plain text', {})).toBe('<p>plain text</p>\n')
    } finally {
      app.cleanup()
    }
  })
})
