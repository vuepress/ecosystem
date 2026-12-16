import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'

import { markdownExtPlugin } from '../../src/node/index.js'

describe(markdownExtPlugin, () => {
  it('can be called without options', async () => {
    const app = await createTestApp({
      plugins: [markdownExtPlugin()],
    })

    try {
      expect(app.markdown.render('plain text', {})).toBe('<p>plain text</p>\n')
    } finally {
      app.cleanup()
    }
  })
})
